// A dry exterior's optional parked body frame. The driver still owns root,
// eligibility and the four real shoe poses. This only samples the old hatch.
export function makeParkedBowFrame(T,actor,{floor,collision,outdoor,slopeOutdoor=outdoor,slopeSurface=()=>true,slopeMesh=()=>NaN}){
 const {group,rig}=actor,{model}=rig;
 const door=new Set([rig.jaw,rig.roll,rig.seal,...rig.shoes.flatMap(p=>[p.pad,p.stem.m]),
   ...rig.rams.flatMap(p=>[p.jaw.m,p.car.m,p.tilt.m]),rig.extraTread,...rig.lastTreadLinks.map(l=>l.m)]);
 let stamp=null,body=null,nodes=[],legs=[],locked=false,slopeToken=null;
 const hCache=new Map(),toeCache=new Map(),vec=new T.Vector3();
 const refresh=()=>{hCache.clear();toeCache.clear();};
 const save=o=>({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});
 const world=(u,h,z)=>new T.Vector3(u,h,z).applyMatrix4(body);
 const allowed=(x,y,z)=>(slopeToken?slopeOutdoor:outdoor)(x,y,z);
 const dryFoot=q=>q?.water===null&&(q.kind==='ground'||!!slopeToken&&q.kind==='native-city');
 const clear=()=>{locked=false;slopeToken=null;stamp=body=null;nodes=[];legs=[];refresh();};
 function capture(checkedSlope=false){
  clear();group.updateMatrixWorld(true);body=model.matrixWorld.clone();
  const n=vec.setFromMatrixColumn(body,1);
  // The original flat lease keeps its limit. The separately certified
  // exterior pocket still has a hard body limit and independent pad fit.
  if(n.y<Math.cos(checkedSlope?22*Math.PI/180:Math.PI/120))return false;
  if(checkedSlope)slopeToken={};
  stamp=group.matrixWorld.clone();nodes=[save(model)];
  const keep=o=>{if(door.has(o))return;nodes.push(save(o));for(const k of o.children)keep(k);};
  for(const k of model.children)keep(k);
  legs=rig.legs.map(l=>({l,k:l.knee.clone(),a:l.ankle.clone(),s:l.shoe.matrixWorld.clone(),
    a0:l.damper.a.clone(),b0:l.damper.b.clone(),axis:l.damper.axis.clone(),len:l.damper.length}));
  locked=true;return true;
 }
 function restore(){
  if(!locked)return;
  for(const {o,p,q,s} of nodes){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);}
  for(const {l,k,a,a0,b0,axis,len} of legs){
   l.knee.copy(k);l.ankle.copy(a);l.damper.a.copy(a0);l.damper.b.copy(b0);l.damper.axis.copy(axis);l.damper.length=len;
  }
  group.updateMatrixWorld(true);
  if(!group.matrixWorld.equals(stamp)||!model.matrixWorld.equals(body)||
    legs.some(({l,s})=>!l.shoe.matrixWorld.equals(s)))throw Error('parked support lost its anchor');
 }
 function groundAt(u,z){
  const key=u+';'+z;
  if(hCache.has(key))return hCache.get(key);
  // The optional capture is scoped to immutable dry ground. Never retain an
  // indoor/scene-walk sample or use a water-plane surrogate for contact.
  const f=h=>{
   const p=world(u,h,z),q=floor(p.x,p.z,p.y+.14);
   return dryFoot(q)&&allowed(p.x,p.y,p.z)&&(!slopeToken||slopeSurface(p.x,q.y,p.z))?p.y-q.y:NaN;
  };
  let lo=-.9,hi=.9,low=f(lo),high=f(hi);
  if(!(low<=0&&high>=0)){hCache.set(key,NaN);return NaN;}
  if(slopeToken)for(let i=0;i<5&&high-low>1e-12;i++){
   // Heightfield is actual planar triangles locally. This accelerated
   // solve still brackets the same physical ray and falls back on folds.
   const p=(lo*high-hi*low)/(high-low);
   if(p<lo||p>hi||!Number.isFinite(p))break;
   const d=f(p);if(!Number.isFinite(d))return NaN;
   if(Math.abs(d)<=1e-9){hCache.set(key,p);return p;}
   if(d<0){lo=p;low=d;}else{hi=p;high=d;}
  }
  for(let i=0;i<23;i++){const mid=(lo+hi)*.5,d=f(mid);if(!Number.isFinite(d))return NaN;if(d<0)lo=mid;else hi=mid;}
  const h=(lo+hi)*.5;hCache.set(key,h);return h;
 }
 function blockAt(u,z,h,over){
  const a=world(u,h,z),b=world(u,over,z);
  // Keep original .30 m query dispatch. Cover the modest slanted column by
  // probing its 2 ends, middle and quarter points, each with a same-radius
  // 3x3 lattice. A broad single radius would choose other regional rules.
  const samples=slopeToken?Math.max(4,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.09)):4;
  for(let i=0;i<=samples;i++){
   const t=i/samples,x=a.x+(b.x-a.x)*t,Z=a.z+(b.z-a.z)*t;
   for(const dx of [-.055,0,.055])for(const dz of [-.055,0,.055]){
    const X=x+dx,Z0=Z+dz;
    if(!allowed(X,a.y,Z0)||collision(X,a.y,Z0,.30,over-h))return true;
   }
  }
  return false;
 }
 // The shorter hinge arc is certified against BOTH existing collision support
 // and the real visible triangle in world Y, not a body-local approximation.
 function raisedClearance(u,h,z){
  if(!slopeToken)return NaN;
  const key=u+';'+h+';'+z;
  if(toeCache.has(key))return toeCache.get(key);
  const p=world(u,h,z),m=slopeMesh(p.x,p.y,p.z);
  let clear=NaN;
  if(Number.isFinite(m)&&allowed(p.x,p.y,p.z)){
   const gap=p.y-m;
   // Every point still tests the exact triangle. The existing corridor
   // also checks real dry support and the complete obstacle volume.
   // Only the points near the ground need a duplicate signed floor ray:
   // keep a 20 mm buffer beyond the 50 mm toe / 25 mm surface contract.
   if(gap>=.095)clear=gap-.025;
   else{
    const q=floor(p.x,p.z,p.y+.14,'top');
    if(dryFoot(q)&&Math.abs(m-q.y)<=.025)clear=p.y-Math.max(m,q.y);
   }
  }
  toeCache.set(key,clear);return clear;
 }
 // Confirm space to stand AND take the first step, not just narrow ladder shoes.
 function apronFits(z){
  const h=groundAt(0,z);if(!Number.isFinite(h))return false;
  const o=world(0,h,z),v=world(0,h,z+1).sub(o),n=Math.hypot(v.x,v.z);
  if(n<=1e-6)return false;
  const ax=v.x/n,az=v.z/n,check=(x,Z)=>{
   const q=floor(x,Z,o.y+.32,'top');
   return dryFoot(q)&&Number.isFinite(q.y)&&
    Math.abs(q.y-o.y)<=.20&&slopeSurface(x,q.y,Z)&&allowed(x,q.y,Z)&&!collision(x,q.y,Z,.30,1.74);
  };
  for(const d of [0,.20,.40]){
   const x=o.x+d*ax,Z=o.z+d*az;
   if(!check(x,Z))return false;
   for(let i=0;i<8;i++){const a=i*Math.PI/4;
    if(!check(x+.29*Math.cos(a),Z+.29*Math.sin(a)))return false;
   }
  }return true;
 }
 function sample(t,plan,verified){
  const s=actor.setPose(t,plan,verified);restore();
  if(locked&&s.ladderPath){
   // The older actor samples treads before its model pose is restored.
   // Re-read their actual meshes in the same retained frame as the camera.
   const landing=s.ladderPath.at(-1).clone();
   if(slopeToken)landing.y=groundAt(landing.x,landing.z);
   s.ladderPath=[...s.ladderPath.slice(0,3),...rig.leaves.flatMap(l=>l.steps.map(m=>m.localToWorld(new T.Vector3(0,.044,0)))),
     ...(s.permit?.foldedToe?[rig.extraTread.localToWorld(new T.Vector3(0,.044,0))]:[]),landing];
  }
  return s;
 }
 return {capture,restore,clear,refresh,apronFits,raisedClearance,groundAt,blockAt,sample,get active(){return locked},get slopeToken(){return slopeToken}};
}
