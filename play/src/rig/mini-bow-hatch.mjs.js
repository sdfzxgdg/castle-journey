import {viewVector} from '../view-motion.mjs.js';
import {footTravelSpeed} from '../native-boost.mjs.js';
const ss=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)};
const clip=(p,field,z,high)=>{
 const next=[];
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],da=a.m[field]-z,db=b.m[field]-z;
  const r=high?da>=0:da<=0,s=high?db>=0:db<=0;
  if(r)next.push(a);
  if(r!==s){const t=da/(da-db);next.push({m:a.m.map((v,j)=>v+t*(b.m[j]-v)),buf:a.buf.map((v,j)=>v+t*(b.buf[j]-v))});}
 }
 return next;
};
// Partition the *original* plates at the two slide rails and the centre
// seam. Every triangle contributes to exactly one surface per fragment,
// with the original colour, patina, normals and UVs interpolated at cuts.
function leaves(T,o,M,low,high){
 const g=o.geometry,old=Object.entries(g.attributes),i0=g.index;
 let stride=0;
 const attrs=old.map(([key,a])=>{const out={key,a,start:stride,result:[[],[],[]]};stride+=a.itemSize;return out});
 const p=g.attributes.position,sourceCount=i0?i0.count:p.count;
 const map=new Map(),v=new T.Vector3();
 const vertex=i=>{
  if(map.has(i))return map.get(i);
  const m=v.fromBufferAttribute(p,i).applyMatrix4(M).toArray();
  const buf=attrs.flatMap(({a})=>Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j]));
  const d={m,buf};map.set(i,d);return d;
 };
 const emit=(p0,slot=0)=>{
  for(let j=1;j+1<p0.length;j++)for(const x of [p0[0],p0[j],p0[j+1]])for(const q of attrs)
    for(let k=0;k<q.a.itemSize;k++)q.result[slot].push(x.buf[q.start+k]);
 };
 for(let i=0;i+2<sourceCount;i+=3){
  let a=[0,1,2].map(j=>vertex(i0?i0.array[i+j]:i+j));

  for(let j=0;j<3&&a.length>=3;j++){
   if(a.some(p=>p.m[j]<low[j])){emit(clip(a,j,low[j],false));a=clip(a,j,low[j],true)}
   if(a.some(p=>p.m[j]>high[j])){emit(clip(a,j,high[j],true));a=clip(a,j,high[j],false)}
  }
  if(a.length>=3){
   if(a.some(p=>p.m[0]<0))emit(clip(a,0,0,false),1)
   if(a.some(p=>p.m[0]>0))emit(clip(a,0,0,true),2)
   else if(a.every(p=>p.m[0]===0))emit(a,1)
  }
 }
 return [0,-1,1].map((side,k)=>{
  const G=new T.BufferGeometry();
  for(const a of attrs)G.setAttribute(a.key,new T.Float32BufferAttribute(a.result[k],a.a.itemSize));
  G.computeBoundingBox();G.computeBoundingSphere();
  const leaf=new T.Mesh(G,o.material);
  leaf.name=o.name+' / '+['fixed','port','starboard'][k];
  leaf.castShadow=o.castShadow;leaf.receiveShadow=o.receiveShadow;leaf.matrixAutoUpdate=false;
  return {leaf,side};
 });
}
// Follow the three original nested runs. Blend the two risers for the eye.
const upperFloor=z=>.722-.109*ss((z-.23)/.245)-.109*ss((z-1.13)/.245);
const hullCrouch=.280,tailZ=-.385,lipZ=2.193,landingZ=2.630,bootEye=1.585,duckEye=.949;
const stepStations=[tailZ,-.109,.167,.506,.782,1.058,1.395,1.671,1.947,lipZ,landingZ];
const apronStations=[-.46,.02,.48,.96,1.42,1.86,2.23,2.34],apronHalfWidth=.59;
const square=x=>x*x;
export function mountMiniBowHatch(T,castle,approach,motion,{externalSupport=null,externalBlocked=null}={}){
 const {group,rig:{model}}=castle,{terrain,rig}=approach,s=rig.state;
 const V=(...x)=>new T.Vector3(...x);
 const root=new T.Group();root.name='Mini bow · sliding stock';root.visible=false;
 const vec=V(),look=V(),footV=V(),conv=V(),invG=new T.Matrix4(),neutralMat=new T.Matrix4();
 let stage='stowed',clock=0,visual=0,conflict='',walk=null,cam=null,park=null,path=null,last=null,fall=null,idx=-1,route=null;
 let pendingDrop=0, lastYaw=0, feet=null, walkingWitness=false;
 const panels=[],slides=[],tmp=new T.Matrix4(),pivot=new T.Matrix4();
 // In transit the solver renders its own unmodified stock. Bind only
 // after a successful park, before the first opening stroke.
 function bind(){
  group.updateMatrixWorld(true);
  const inv=model.matrixWorld.clone().invert();
  if(!panels.length){
   for(const [name,lo,hi,jaw] of [
    ['02F · dished base',[-.541,0,-.71],[.541,1.86,2],false],
    ['01J · scoop and pivots',[-.541,0,1.26],[.541,1.89,2.6],true]
   ]){
    const o=model.getObjectByName(name);
    const parts=leaves(T,o,inv.clone().multiply(o.matrixWorld),lo,hi);
    for(const {leaf} of parts)root.add(leaf);
    panels.push({o,parts,jaw});
   }
  }
  model.add(root);
  for(const p of panels){p.was=p.o.visible;p.o.visible=false}
  // Snapshot only local matrices we actually drive. No duplicate boards,
  // new belly housing or substitute rear panel, even while boarding.
  function slide(name,dy,dz,from,to,tip=false){
   const o=model.getObjectByName(name);
   slides.push({o,dy,dz,from,to,tip,base:o.matrix.clone(),auto:o.matrixAutoUpdate});
   o.matrixAutoUpdate=false;
  }
  slide('Curved mouth compression joint',.603,-.09,0,.36);
  slide('13 · Recessed throat lining',-.48,-.855,.05,.48);
  slide('12 · Fixed sill and recessed stair well',-.93,-1.46,.14,.59);
  slide('Inside chin: stair axle and sliding bearings',-.764,-.719,.28,.69);
  for(const d of [-1,1]){
   slide('Slide cylinder '+d,-.764,-.719,.28,.69);
   for(const id of ['Articulated footpad ','Landing adjuster ']){
    // Shoe and adjuster move with the tip, in hull space.
    slide(id+d,-.764,-.719,.28,.69,true);
   }
  }
  slide('ramp.1',-.015,.889,.59,.91);
  slide('ramp.2',-.030,1.78,.61,1);
  root.visible=true;
 }
 function release(){
  for(const p of panels)p.o.visible=p.was;
  for(const {o,auto,base} of slides){
   o.matrix.copy(base);o.matrixAutoUpdate=auto;o.matrixWorldNeedsUpdate=true;
  }
  slides.length=0;root.visible=false;root.removeFromParent();
 }
 function deploy(t){
  visual=Math.max(0,Math.min(1,t));walkingWitness=visual>=.999;
  for(const {o,parts,jaw} of panels){
   o.updateMatrix();
   for(const {leaf,side} of parts){
    const m=leaf.matrix.copy(o.matrix);
    if(side){
     const u=ss(visual/.51);
     if(jaw){
      pivot.makeTranslation(0,0,-.5);
      m.premultiply(pivot).premultiply(tmp.makeRotationY(side*.396*u))
       .premultiply(tmp.makeTranslation(side*.087*u,0,.5-.105*u));
     }else{
      m.premultiply(tmp.makeTranslation(side*.565*u,.36*u,0));
     }
    }
    leaf.matrixWorldNeedsUpdate=true;
   }
  }
  for(const {o,base,dy,dz,from,to,tip} of slides){
   const u=ss((visual-from)/(to-from)),v=tip?ss((visual-.61)/.39):0;
   o.matrix.copy(base);o.matrix.elements[13]+=dy*u-.03*v;o.matrix.elements[14]+=dz*u+1.78*v;
   o.matrixWorldNeedsUpdate=true;
  }
 }
 const point=(x,y,z)=>V(x,y,z).applyMatrix4(model.matrixWorld);
 function obstacles(x,y,z,h=.18,r=.095){
  if(externalBlocked?.(x,y,z,r,h))return true;
  vec.set(x,y,z).applyMatrix4(invG);
  return rig.boxes.some(o=>vec.x+r>o.min.x&&vec.x-r<o.max.x&&vec.z+r>o.min.z&&vec.z-r<o.max.z&&vec.y+h>o.min.y&&vec.y-.022<o.max.y);
 }
 function floor(p,fromY=p.y,h=.08){
  if(externalSupport){
   const q=externalSupport(p.x,p.z,fromY);
   if(q&&q.water===null&&Number.isFinite(q.y))return q.y;
   return NaN;
  }
  vec.copy(p).applyMatrix4(invG);
  if(terrain.wet(vec.x,vec.z)>.005||!terrain.onMap(vec.x,vec.z))return NaN;
  return group.localToWorld(look.set(vec.x,terrain.height(vec.x,vec.z),vec.z)).y;
 }
 function scanLegacy(home){
  const landing=point(0,0,landingZ),ground=floor(landing,home+.18);
  if(!Number.isFinite(ground)||ground-home>.150||home-ground>.095)return '前方沒有可站的乾地';
  // Guard the real mouth and raised ground under its lowest moving ends.
  // Do not substitute the general driving collider for a pedestrian.
  let gap=Infinity;
  for(const z of [.68,.84,.94,1.10,1.30,1.49,1.72,1.95,2.12,2.23])for(const x of [-.55,-.32,0,.32,.55]){
   const P=point(x,.457,z);P.y-=hullCrouch;
   const g=floor(P,home+.16);
   if(!Number.isFinite(g)||P.y-g<.038||obstacles(P.x,P.y,P.z,.22,.11))return '城堡嘴下是坡沿、牆或散件';
   gap=Math.min(gap,P.y-g);
  }
  // The two landing shoes are the lowest points in the swept path.
  for(const z of apronStations)for(const x of [-apronHalfWidth,0,apronHalfWidth]){
   const r=point(x,.378,z);r.y-=hullCrouch;
   const g=floor(r,home+.11);
   if(!Number.isFinite(g)||r.y-g<.013||obstacles(r.x,r.y,r.z,.093,.051))
    return '小堡前方的踏板會撞到地面或散件';
   gap=Math.min(gap,r.y-g);
  }
  for(const z of [2.39,2.57,2.74,2.84])for(const x of [-.278,0,.278]){
   const P=point(x,0,z),g=floor(P,ground+.14);
   if(!Number.isFinite(g)||Math.abs(g-ground)>.085||obstacles(P.x,g,P.z,1.72,.248))return '嘴外的落腳點被擋住';
  }
  landing.y=ground;neutralMat.copy(model.matrixWorld);
  return {landing,home,ground,gap,drop:hullCrouch};
 }
 // Work in the native sill frame, not a single horizontal plane through
 // the castle's pivot. Negative world altitude is irrelevant to dry land.
 function localMouthExit(home){
  const samples=[];
  // A grass shelf is indexed relative to Sophie's ground, not to the
  // lifted shell. A high exploratory ray can miss that same storey.
  // Only the real, nearby meadow surface can answer this second probe.
  const groundNear=(p,ref)=>{
   const high=floor(p,ref);
   if(Number.isFinite(high)||!externalSupport)return high;
   const q=externalSupport(p.x,p.z,Math.max(home-.12,Math.min(home+.22,ref)));
   return q?.kind==='laputa-meadow'&&q.water===null&&
    Number.isFinite(q.y)&&Math.abs(q.y-home)<=.26?q.y:NaN;
  };
  const include=(x,y,z,margin,h,r)=>{
   const p=point(x,y,z),g=groundNear(p,Math.max(p.y+.15,home+.17));
   if(!Number.isFinite(g)||p.y-g<margin)return false;
   samples.push({p,g,margin,h,r});return true;
  };
  for(const z of [.68,.84,.94,1.10,1.30,1.49,1.72,1.95,2.12,2.23])for(const x of [-.55,-.32,0,.32,.55])
   if(!include(x,.457,z,.038,.22,.11))return null;
  for(const z of apronStations)for(const x of [-apronHalfWidth,0,apronHalfWidth])
   if(!include(x,.378,z,.013,.093,.051))return null;
  const maxDrop=Math.min(hullCrouch,...samples.map(({p,g,margin})=>p.y-g-margin));
  const depths=[...new Set([hullCrouch,maxDrop,maxDrop-.045,maxDrop-.095,maxDrop-.145,.085])]
   .filter(d=>d>=.085&&d<=maxDrop+1e-7);
  const fit=(p,ref)=>{
   const g=groundNear(p,ref+.24);return Number.isFinite(g)?g:null;
  };
  let best=null;
  for(const drop of depths){
   const lip=point(0,.504,lipZ);lip.y-=drop;
   if(samples.some(({p,h,r})=>obstacles(p.x,p.y-drop,p.z,h+drop,r)))continue;
   const started=fit(lip,lip.y);
   if(started===null||lip.y-started<.016||lip.y-started>.47)continue;
   for(const x of [0,-.23,.23,-.42,.42,-.52,.52])for(const z of [landingZ,2.52,2.82,3.04,3.18]){
    const end=point(x,0,z),length=Math.hypot(end.x-lip.x,end.z-lip.z);
    const score=length+Math.abs(x)*.62+Math.abs(z-landingZ)*.40+(hullCrouch-drop)*.82;
    if(best&&score>=best.score)continue;
    const g=fit(end,lip.y);
    // 24 cm is Sophie's existing ordinary boot step, not a free fall.
    if(g===null||Math.abs(g-lip.y)>.241||obstacles(end.x,g,end.z,1.74,.278))continue;
    if(![-.17,0,.17].every(a=>[-.16,.16].every(b=>{
     const u=point(x+a,0,z+b),r=fit(u,g);
     return r!==null&&Math.abs(r-g)<=.10&&!obstacles(u.x,r,u.z,1.71,.165);
    })))continue;
    end.y=g;
    const parts=Math.ceil(length/.045),points=[];
    let above=started,clear=true;
    for(let i=0;i<=parts;i++){
     const t=i/parts,p=lip.clone().lerp(end,t);
     const y=fit(p,above);
     if(y===null||Math.abs(y-above)>.08){clear=false;break;}
     // Start lifting the toe before it crosses the real rolled oak edge.
     // A late symmetric rise can graze the moving edge even if the final
     // foot is clear. Keep that front-loaded lift reversible for boarding.
     const toe=.046*Math.sin(Math.PI*Math.sqrt(t))**2;
     const base=p.y+.058*Math.sin(Math.PI*t)**2+toe;
     if(y>base+.018&&t<.93){clear=false;break;}
     p.y=i===0?lip.y:i===parts?g:Math.max(base,y+.013*(1-ss((t-.91)/.09)));
     if(i>=2&&obstacles(p.x,p.y,p.z,duckEye+(.78*ss((t-.38)/.62)),.238)){clear=false;break;}
     above=y;points.push(p);
    }
    if(!clear)continue;
    best={landing:end,home,ground:g,drop,score,exitPoints:points,
     gap:Math.min(...samples.map(({p,g})=>p.y-drop-g))};
   }
  }
  return best;
 }
 function scan(){
  if(s.mode!=='mini'||motion.diag.airMode!=='ground'||s.wet>.005||motion.hop?.live)return '先駛回乾地再下堡';
  if(s.walking||Math.abs(s.speed)>.005||Math.abs(s.spin)>.005||motion.diag.contactCount<4)return '等四腳踩穩再下堡';
  group.updateMatrixWorld(true);invG.copy(group.matrixWorld).invert();
  const mid=point(0,0,0),home=floor(mid,mid.y+.05);
  if(!Number.isFinite(home)||Math.abs(home-mid.y)>.12)return '先駛回乾地再下堡';
  const legacy=scanLegacy(home);
  if(typeof legacy!=='string')return legacy;
  return localMouthExit(home)??'嘴邊沒有安全落腳處。轉向旁邊的乾地再下堡';
 }
 function clearance(){const r=scan();return typeof r==='string'?{why:r}:{why:'',minGroundGap:r.gap};}
 function go(){
  if(stage!=='stowed')return false;
  const r=scan();
  conflict=typeof r==='string'?r:'';
  if(conflict)return false;
  park={...r,x:s.x,z:s.z,yaw:s.yaw};path=park.landing.clone();
  const P=point(0,0,1);const O=point(0,0,0);
  lastYaw=Math.atan2(P.x-O.x,P.z-O.z);
  clock=0;idx=-1;stage='crouch';
  return true;
 }
 const onFoot=()=>stage==='foot';
 const lock=()=>stage!=='stowed';
 function boardable(){return onFoot()&&walk&&walk.distanceTo(path)<.74&&Math.abs(walk.y-path.y)<.14}
 function safeAt(p,ref=walk?.y){
  group.updateMatrixWorld(true);invG.copy(group.matrixWorld).invert();
  const m=model.worldToLocal(p.clone());
  if(m.z<2.288&&m.z>-2.40&&Math.abs(m.x)<1.82)return null;
  const y=floor(p,ref??p.y+.1);
  if(!Number.isFinite(y)||Math.abs(y-(ref??p.y))>.194||obstacles(p.x,y,p.z,1.74,.275))return null;
  return y;
 }
 // A mount can travel to a different elevation. Verify at the new dry
 // ground, never against the altitude saved at the start of the ride.
 function disembark(p,yaw){
  if(!onFoot()||!walk||![p?.x,p?.y,p?.z,yaw].every(Number.isFinite))return false;
  const y=safeAt(V(p.x,p.y,p.z),p.y);
  if(!Number.isFinite(y))return false;
  walk.set(p.x,y,p.z);lastYaw=yaw;fall=last=null;eye(walk,bootEye);
  return true;
 }
 function board(){
  if(!boardable())return false;
  const list=[];const steps=Math.max(1,Math.ceil(walk.distanceTo(path)/.042));
  for(let j=0;j<=steps;j++){
   const p=walk.clone().lerp(path,j/steps),y=safeAt(p);
   if(!Number.isFinite(y)){conflict='回到嘴前的乾地再登堡';return false;}
   p.y=y;list.push(p);
  }
  route={segments:list,yaw:lastYaw,duration:Math.max(.32,walk.distanceTo(path)/1.1),rollback:walk.clone()};
  walk=null;clock=0;stage='board-walk';conflict='';idx=-1;return true;
 }
 function eye(p,e,yaw=lastYaw,pitch=.0,b=1){
  feet=[p.x,p.y,p.z];cam={x:p.x,y:p.y+e,z:p.z,blend:b,yaw,pitch};
 }
 function poseFromTravel(time,back){
  const u=ss(time),v=back?1-u:u,z=tailZ+v*(landingZ-tailZ);
  const along=point(0,(z>lipZ?.504:upperFloor(z)),z);
  const fade=ss((z-lipZ)/(landingZ-lipZ));
  const stride=Math.max(0,Math.min(1,(z-lipZ)/(landingZ-lipZ)));
  // The fallback exits on a measured continuous segment. The reverse
  // uses those identical physical points while the hatch remains open.
  if(park.exitPoints&&z>lipZ){
   const path=park.exitPoints,n=stride*(path.length-1),i=Math.min(path.length-2,Math.floor(n));
   along.copy(path[i]).lerp(path[i+1],n-i);
  }else if(!park.exitPoints){
   along.y=along.y*(1-fade)+park.ground*fade;
   along.y+=.063*Math.sin(Math.PI*stride)**2;
  }
  const eyeH=duckEye+(bootEye-duckEye)*ss((z-2.3)/(landingZ-2.3));
  const h0=point(0,0,1),h1=point(0,0,0),heading=Math.atan2(h0.x-h1.x,h0.z-h1.z);
  eye(along,eyeH,heading+(back?Math.PI:0),-.125+.095*fade);
  const atOrAfter=stepStations.findIndex(s=>back?s>=z-1e-8:s>z+1e-8);
  const step=atOrAfter<0?stepStations.length-1:Math.max(0,atOrAfter-(back?0:1));
  if(idx!==-1&&step!==idx){
   // Emit a contact at its real tread/sill, not anywhere in the lifted
   // interval between the last step and the ground. Reverse uses the
   // other edge of the same station; the reboard starts on real terrain.
   const contactIndex=step,at=stepStations[contactIndex];
   if(Number.isFinite(at)){
    const p=point(0,at>lipZ?.504:upperFloor(at),at);
    if(contactIndex===stepStations.length-1)p.copy(park.landing);
    fall={footfall:true,stepIndex:contactIndex,point:p.toArray()};
   }
  }
  idx=step;
 }
 function inBerth(){
  if(!feet)return false;
  conv.fromArray(feet);model.worldToLocal(conv);
  return Math.abs(conv.x)<.026&&Math.abs(conv.z-tailZ)<.021&&
   Math.abs(conv.y-upperFloor(tailZ))<.022;
 }
 function localEye(offset=1,b=1,back=false){
  const p=point(0,upperFloor(tailZ),tailZ);
  const a=point(0,0,1),o=point(0,0,0);
  eye(p,duckEye,Math.atan2(a.x-o.x,a.z-o.z)+(back?Math.PI:0),-.14-.04*(1-offset),b);
 }
 function tick(dt,input={}){
  fall=last=null;
  if(stage==='stowed'){pendingDrop=0;motion.setHatchDrop(0);return null;}
  if(!root.visible){bind();deploy(0)}
  if(Math.hypot(s.x-park.x,s.z-park.z)>.003)throw Error('The mini bow changed parking while occupied');
  clock+=dt;
  if(stage==='crouch'){
   motion.setHatchDrop(pendingDrop=park.drop*ss(clock/.46));localEye(.84,1); 
   if(clock>=.49&&motion.diag.hatchDrop>=park.drop-.006){clock=0;stage='opening';}
  }else if(stage==='opening'){
   deploy(clock/1.42);localEye(.78,1);if(clock>=1.42&&walkingWitness){stage='down';clock=0;}
  }else if(stage==='down'){
   poseFromTravel(Math.min(1,clock/2.62),false);
   if(clock>=2.62){walk=path.clone();stage='foot';last='outside';clock=0;lastYaw=cam.yaw;}
  }else if(stage==='foot'){
   lastYaw=Number.isFinite(input.yaw)?input.yaw:lastYaw;
   const d=viewVector(lastYaw,input.forward,input.strafe),speed=dt*footTravelSpeed(input.run);
   const nx=walk.x+d.x*speed,nz=walk.z+d.z*speed;
   const guard=(x,y,z)=>Number.isFinite(safeAt(V(x,y,z)));
   const q=input.footMove?.({x:walk.x,y:walk.y,z:walk.z,view:lastYaw},nx-walk.x,nz-walk.z,lastYaw,guard);
   if(q){walk.set(q.foot.x,q.foot.y,q.foot.z);lastYaw=q.foot.view??lastYaw;last=q.last??null;}
   else{
    const y=safeAt(footV.set(nx,walk.y,nz));if(Number.isFinite(y))walk.set(nx,y,nz);
   }
   eye(walk,bootEye,lastYaw,input.pitch??-.05);
  }else if(stage==='board-walk'){
   const t=ss(clock/route.duration),l=route.segments,n=t*(l.length-1),i=Math.min(l.length-2,Math.floor(n));
   const p=l[i].clone().lerp(l[i+1],n-i),y=safeAt(p);
   if(!Number.isFinite(y)){walk=route.rollback;stage='foot';clock=0;conflict='回到安全地面再登堡';eye(walk,bootEye);return cam;}
   p.y=y;eye(p,bootEye,route.yaw);
   if(t>=1){clock=0;stage='up';}
  }else if(stage==='up'){
   poseFromTravel(Math.min(1,clock/2.73),true);
   if(clock>=2.73&&walkingWitness&&inBerth()){clock=0;stage='closing';}
  }else if(stage==='closing'){
   deploy(1-clock/1.42);localEye(.8,1,true);
   if(clock>=1.42){clock=0;stage='rise';}
  }else if(stage==='rise'){
   motion.setHatchDrop(pendingDrop=park.drop*(1-ss(clock/.46)));localEye(.9,1,true);
   if(clock>=.49&&motion.diag.hatchDrop<.007){motion.setHatchDrop(0);release();stage='stowed';last='closed';cam=null;}
  }
  return cam;
 }
 const snapshot=()=>({stage,clock,mode:s.mode,locked:lock(),eye:cam&&{...cam},feet:cam&&feet?feet.slice():null,
   foot:walk?.toArray()??null,landing:path?.toArray()??null,canBoard:boardable(),aperture:visual,contact:null,fall,last,
   footRebase:null,mouth:true,measuredGroundGap:park?.gap??null,dropActual:motion.diag.hatchDrop??0,
   optics:stage==='crouch'||stage==='opening'&&clock<.20||stage==='closing'||stage==='rise'||stage==='stowed'?'chase':'inside'});
 return {root,go,tick,lock,onFoot,boardable,board,disembark,clearance,snapshot,
   get phase(){return stage},get conflict(){return conflict},get foot(){return walk?.toArray()},get camera(){return cam},
   get landing(){return path?.toArray()},get proof(){return {minGroundGap:park?.gap}}};
}
