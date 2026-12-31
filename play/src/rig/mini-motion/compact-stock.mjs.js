// Constrained ground uses the same stock, transforms and metre scale as the
// broad-field take. The connected shell lands as a trestle; loose houses
// peel off only along real dry ground with room for that house. No new hull.
import {sweep} from './gait.mjs.js';
export function compactStock(T,show,layout,exitYaw=0) {
 const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion();
 const all=show.stages,zero=Q(),stockCentre=layout.ground(0,0);
 const plans=new Map(),occupied=[],Y=stockCentre.localY;
 const recovery=layout.recoveryStrip?.(exitYaw);
 function opensLane(x,z,r){
  if(!recovery)return true;
  // The reserve is for where loose stock initially settles. Still test
  // its separate bed, fall sweep and every overlap with other stock.
  return recovery.slice(1).every(([c,d],i)=>{
   const [a,b]=recovery[i],u=c-a,v=d-b;
   const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
   return Math.hypot(x-a-t*u,z-b-t*v)>r+3.18;
  });
 }
 // At the narrowest site the two rigid keel halves keep supporting the
 // superstructure, just as before release, but no longer follow the core.
 let settle=1.48;
 for(const r of all){const box=r.rest;
  for(const u of [box.min.x,0,box.max.x])for(const v of [box.min.z,0,box.max.z]){
   const g=layout.ground(r.center.x+u,r.center.z+v);
   if(g)settle=Math.min(settle, r.center.y+box.min.y-g.localY-.04);
  }
 }
 settle=Math.max(0,settle);
 const startDrop=r=>Math.min(settle,.5*9.81*Math.max(0,r-.09)**2);
 const candidates=show.order.filter(d=>typeof d.id==='number').sort((a,b)=>Math.hypot(b.center.x,b.center.z)-Math.hypot(a.center.x,a.center.z));
 const fit=(x,z,r)=>{const floor=layout.ground(x,z);if(!floor)return null;
   let top=floor.localY,low=top;
   for(let a=0;a<8;a++){const q=layout.ground(x+Math.cos(a*Math.PI/4)*r,z+Math.sin(a*Math.PI/4)*r);
     if(!q)return null;top=Math.max(top,q.localY);low=Math.min(low,q.localY);}
   if(top-low>1.85||layout.solid({...floor,y:floor.y+(top-floor.localY)+.16},r,2.2))return null;
   return top;
 };
 for(const d of candidates){
  const angle=Math.atan2(d.center.x,d.center.z);
  // Pack each loose wall/tile individually at its natural thickness, using
  // its authored post-impact orientation. Respect disjoint landings.
  const layers=d.cells.map(r=>{
   const old=r.box.clone(),oldP=r.p.clone(),oldQ=r.q.clone();
   r.p.set(0,0,0);r.q.copy(r.parked);r.refit();
   const o=r.box.getCenter(V()),size=r.box.getSize(V());
   r.p.copy(oldP);r.q.copy(oldQ);r.box.copy(old);
   return {r,o,size,rot:r.parked.clone()};
  }).sort((a,b)=>a.r.center.y-b.r.center.y);
  const placed=[];let radius=0,tall=0;
  for(const [i,l] of layers.entries()){
   const options=[[0,0],[.68,.33],[-.63,.34],[.03,-.77],[-.79,-.75],[.90,-.75],[.90,1.02],[-.76,1.05]];
   let best=null;
   for(const [a,b] of options){
    const u=a+.11*Math.sin(l.r.id*1.39),v=b+.08*Math.cos(l.r.id*1.53);
    const bed=placed.reduce((m,p)=>Math.abs(u-p.u)<(l.size.x+p.size.x)*.5+.015&&Math.abs(v-p.v)<(l.size.z+p.size.z)*.5+.015?Math.max(m,p.top+.014):m,0);
    const cost=bed+.12*Math.hypot(u,v);
    if(!best||cost<best.cost)best={u,v,bed,cost};
   }
   Object.assign(l,best,{top:best.bed+l.size.y});placed.push(l);tall=Math.max(tall,l.top);
   radius=Math.max(radius,Math.hypot(Math.abs(l.u)+l.size.x*.5,Math.abs(l.v)+l.size.z*.5)+.04);
  }
  if(tall>Math.min(...d.cells.map(r=>r.center.y))-.3)continue;
  let target;
  for(const dist of [5.1+radius*.45,6.45+radius*.36,7.6+radius*.3]){for(const off of [0,.38,-.38,.78,-.78,1.13,-1.13,1.58,-1.58,2.1,-2.1,2.66,-2.66,Math.PI,exitYaw+Math.PI-angle]){
   const x=Math.sin(angle+off)*dist,z=Math.cos(angle+off)*dist;
   // Keep a clear lane in front of the unfolding chassis.
   const forward=x*Math.sin(exitYaw)+z*Math.cos(exitYaw),side=x*Math.cos(exitYaw)-z*Math.sin(exitYaw);
   if((forward>0&&Math.abs(side)<2.5+radius)||!opensLane(x,z,radius))continue;
   if(occupied.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+radius+.15))continue;
   const bed=fit(x,z,radius);if(bed===null)continue;
   let clear=true;
   for(let i=1;i<6;i++){const f=i/6,xp=d.center.x+(x-d.center.x)*f,zp=d.center.z+(z-d.center.z)*f,q=layout.ground(xp,zp);
    if(!q||layout.solid({...q,y:q.y+Math.max(.22,(1-f)*d.center.y)},radius,1.1)){clear=false;break;}}
   if(clear){target={x,z,bed};break;}
  }if(target)break;}
  if(!target)continue;
  const {x,z,bed}=target;occupied.push({x,z,r:radius});
  for(const [i,l] of layers.entries()){
   const dst=V(x+l.u-l.o.x,bed+.035+l.bed+l.size.y*.5-l.o.y,z+l.v-l.o.z);
   plans.set(l.r,{dst,bed,q:l.rot,begin:.19+d.delay+i*.023,depart:d.id*.006+.26});
  }
 }
 // A single-track ledge may have room for some individual boards but
 // not for the entire collapsed cottage. Don't throw it over the edge;
 // leave its frame caught on the parked shell and drop only fitting stock.
 let looseSheets=0;
 if(occupied.length<2)for(const d of candidates){
  for(const r of d.cells){
   if(plans.has(r)||looseSheets===5||!/(tile |eave |ridge)/.test(r.nodes[0].name))continue;
   const old=r.box.clone(),oldP=r.p.clone(),oldQ=r.q.clone();
   r.p.set(0,0,0);r.q.copy(r.parked);r.refit();
   const off=r.box.getCenter(V()),size=r.box.getSize(V()),radius=Math.hypot(size.x,size.z)*.5+.03;
   r.q.copy(oldQ);r.p.copy(oldP);r.box.copy(old);
   for(const a of [exitYaw+Math.PI,exitYaw+2.95,exitYaw-2.95,exitYaw+1.7,exitYaw-1.7]){
    let found=false;
    for(const dist of [4.8,5.7,6.8,7.8,9.0,10.1]){
     const x=Math.sin(a)*dist,z=Math.cos(a)*dist,bed=fit(x,z,radius);
     if(bed===null||occupied.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+radius+.09))continue;
     // Large bodies stay where the player left them. Pull a roof free
     // only along contiguous land, without crossing a neighbouring wall.
     let clear=true;
     for(let i=0;i<=5;i++){const f=i/5,q=layout.ground(r.center.x+(x-r.center.x)*f,r.center.z+(z-r.center.z)*f);
      if(!q||layout.solid({...q,y:q.y+Math.max(.15,(1-f)*r.center.y)},radius,.82)){clear=false;break;}}
     if(!clear)continue;
     occupied.push({x,z,r:radius,sheet:true});plans.set(r,{dst:V(x-off.x,bed+.035+size.y/2-off.y,z-off.z),q:r.parked.clone(),bed,begin:.28+d.delay+.07*looseSheets});
     looseSheets++;found=true;break;
    }
    if(found)break;
   }
  }
 }
 const sounds=[],released=new Set();
 for(const [r,plan] of plans){
  if(!released.has(r.d)){sounds.push([plan.begin,'release',r.d]);released.add(r.d);}
  const dy=Math.max(0,r.center.y-startDrop(plan.begin)-plan.dst.y),v=Math.sqrt(2*9.81*dy);
  const kg=r.d.kg/r.d.cells.length;
  sounds.push([plan.begin+v/9.81,'impact',{kg,speed:v,attack:Math.min(10,v*1.8),impulse:kg*v,ground:r.p,center:r.center,seam:r.d.seam}]);
 }
 const keel=all.find(r=>r.d.id==='keelL');
 if(keel&&settle>.02){const v=Math.sqrt(2*9.81*settle);
  sounds.push([.09,'release',keel.d],[.09+v/9.81,'impact',{kg:keel.d.kg,speed:v,attack:Math.min(10,v*1.8),impulse:keel.d.kg*v,ground:keel.p,center:keel.center}]);
 }
 sounds.sort((a,b)=>a[0]-b[0]);
 const q=Q(),p=V(),final=V(),from=V();
 function fall(t){
  for(const r of all){const plan=plans.get(r);
   if(!plan){r.p.copy(r.center);r.p.y-=startDrop(t);r.q.identity();}
   else{
    const dt=Math.max(0,t-plan.begin),u=sweep(0,1.25,dt);
    // The shell yields under gravity before the hinge slides out. Drop
    // starts from the current cradle height, never from a new staging pose.
    const origin=r.center.y-startDrop(Math.min(t,plan.begin)),distance=Math.max(0,origin-plan.dst.y);
    const fall=distance>0?Math.min(1,4.905*dt*dt/distance):u;
    r.p.copy(r.center).lerp(plan.dst,u);r.p.y=origin+(plan.dst.y-origin)*fall;
    r.q.slerpQuaternions(zero,plan.q,sweep(.04,1.25,dt));
    // Never let a rotating face spear the destination ground on impact.
    if(dt>0&&u>.12&&u<1)r.p.y=Math.max(r.p.y,plan.bed+r.lower());
   }
   r.place();
  }
 }
 const heights=all.map(r=>r.center.y);const lo=Math.min(...heights),hi=Math.max(...heights),span=hi-lo;
 function join(t,frame){
  for(const r of all){
   const plan=plans.get(r),alt=(r.center.y-lo)/span;
   // Connected pieces of each keel stay connected in transit; the separate
   // upper houses latch after the base while the player retains steering.
   const start=plan?1.75+alt*2.5:.03,f=sweep(start,start+(plan?2.16:2.0),t);
   final.copy(r.center).applyQuaternion(frame.quaternion).add(frame.position);
   if(plan){from.copy(r.ground);r.p.lerpVectors(from,final,f);r.p.y+=.6*Math.sin(Math.PI*f)**2;r.q.slerpQuaternions(r.parked,frame.quaternion,f);}
   else{q.slerpQuaternions(zero,frame.quaternion,f);p.copy(frame.position).multiplyScalar(f);p.y-=settle*(1-f);r.p.copy(r.center).applyQuaternion(q).add(p);r.q.copy(q);}
   r.f=f;r.place();
  }
  return t>6.6;
 }
 return {fall,join,sounds,get looseHouseCount(){return occupied.length-looseSheets},get looseSheets(){return looseSheets}};
}
