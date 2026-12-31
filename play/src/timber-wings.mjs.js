// Flight-only clearance. The broad phase is an index, NOT support or a
// collider. Only the triangles of the emitted timber spars can trim a wing.
const range=8,eps=1.e-7;
// This local bearing stop protects the upper panel from sweeping into
// its own high aft stabilizer. Do not copy the upper wing into the
// tail's telescoping drive: the high tail and shaft keep their native
// movement and pin seat. Unclear branch steps still use the exact
// timber test and the existing held-instance recovery path.
const LOCAL_TRIM_STOP=.34;
// Study only: take a small, continuous shoulder-side sweep around real
// timber while arriving. Retain the existing fold stop and other joints.
const SHOULDER_STOP=.19;
const SIDESTEP_SECONDS=.52;
const cell=n=>Math.floor(n/range),key=(x,z)=>x+65536*z;
const lo=Math.min,hi=Math.max;
export function sparTimber(T,g,instances){
 const grid=new Map(),bounds=new T.Box3(),p=g.attributes.position,I=g.index.array;
 const v=new T.Vector3();
 function each(b,visit){
  for(let i=cell(b.min.x);i<=cell(b.max.x);i++)
   for(let j=cell(b.min.z);j<=cell(b.max.z);j++)visit(key(i,j));
 }
 for(const m of instances){
  const b=new T.Box3();
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m);
   v.set(Math.fround(v.x),Math.fround(v.y),Math.fround(v.z));b.expandByPoint(v);
  }
  bounds.union(b);
  const segment={m,b,faces:null};
  each(b,k=>{if(!grid.has(k))grid.set(k,[]);grid.get(k).push(segment);});
 }
 function hydrate(d){
  if(d.faces)return d.faces;
  // Same float32 rounding and indices as vertexBatch; no proxy caps,
  // leaves, invisible expanded trunks or geometry readback from the GPU.
  const a=Array.from({length:p.count},(_,i)=>v.fromBufferAttribute(p,i).applyMatrix4(d.m).toArray().map(Math.fround));
  const q=a.map(n=>new T.Vector3(...n)),faces=[];
  for(let i=0;i<I.length;i+=3){
   const t=new T.Triangle(q[I[i]],q[I[i+1]],q[I[i+2]]);
   if(t.getArea()<1.e-12)continue;
   faces.push({t,b:new T.Box3().setFromPoints([t.a,t.b,t.c])});
  }
  return d.faces=faces;
 }
 return function timber(b,retrieve=true){
  if(!grid.size||!bounds.intersectsBox(b))return retrieve?[]:false;
  const found=new Set();
  each(b,k=>{for(const d of grid.get(k)??[])if(d.b.intersectsBox(b))found.add(d)});
  if(!retrieve)return !!found.size;
  const out=[];
  for(const d of found)for(const q of hydrate(d))if(q.b.intersectsBox(b))out.push(q);
  return out;
 };
}

function wingSweep(T){
 const cache=new WeakMap(),aBox=new T.Box3(),bBox=new T.Box3(),axis=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
 const q=Array.from({length:6},()=>new T.Vector3());
 // Straight-chord hull of the two exact wing poses vs a real wood face.
 // Broad-phase boxes cannot accept an interference. Add both coplanar edge
 // axes and all hull-face / edge-pair axes in the narrow phase.
 function intersects(t){
  const triangle=[t.a,t.b,t.c];
  const normal=t.getNormal(new T.Vector3());
  function separate(){
   const n=axis.length();if(n<1.e-12)return false;axis.divideScalar(n);
   let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;
   for(const p of triangle){const s=p.dot(axis);a=lo(a,s);b=hi(b,s)}
   for(const p of q){const s=p.dot(axis);c=lo(c,s);d=hi(d,s)}
   return b+eps<c||d+eps<a;
  }
  axis.copy(normal);if(separate())return false;
  for(let j=0;j<3;j++){
   axis.crossVectors(normal,v.subVectors(triangle[(j+1)%3],triangle[j]));
   if(separate())return false;
  }
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
   v.subVectors(q[j],q[i]);axis.crossVectors(v,normal);if(separate())return false;
   for(let k=0;k<3;k++){
    axis.crossVectors(v,w.subVectors(triangle[(k+1)%3],triangle[k]));
    if(separate())return false;
   }
   for(let k=j+1;k<6;k++){
    axis.crossVectors(v,w.subVectors(q[k],q[i]));if(separate())return false;
   }
  }
  return true;
 }
 function local(g){
  if(cache.has(g))return cache.get(g);
  const p=g.attributes.position,I=g.index?.array,points=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i)),faces=[];
  for(let k=0;k<(I?.length??p.count);k+=3){
   const xyz=[0,1,2].map(j=>points[I?I[k+j]:k+j]),b=new T.Box3().setFromPoints(xyz);
   faces.push({xyz,b});
  }
  function tree(items){
   const box=new T.Box3();for(const t of items)box.union(t.b);
   if(items.length<7)return {box,items};
   const level=['x','y','z'].sort((l,r)=>box.max[r]-box.min[r]-box.max[l]+box.min[l])[0];
   items.sort((a,b)=>a.b.min[level]+a.b.max[level]-b.b.min[level]-b.b.max[level]);
   const k=items.length>>1;
   return {box,left:tree(items.slice(0,k)),right:tree(items.slice(k))};
  }
  const root=tree(faces);cache.set(g,root);return root;
 }
 function chord(g,a,b,solids){
  g.boundingBox??g.computeBoundingBox();
  const sweep=box=>aBox.copy(box).applyMatrix4(a).union(bBox.copy(box).applyMatrix4(b)).expandByScalar(eps);
  const main=sweep(g.boundingBox);
  let nearby=null;
  for(const x of solids)if(main.intersectsBox(x.b)&&main.intersectsTriangle(x.t))(nearby??=[]).push(x);
  if(!nearby)return false;
  function visit(part,x){
   const b0=sweep(part.box);
   if(!b0.intersectsBox(x.b)||!b0.intersectsTriangle(x.t))return false;
   if(!part.items)return visit(part.left,x)||visit(part.right,x);
   for(const f of part.items){
    for(let i=0;i<3;i++){q[i].copy(f.xyz[i]).applyMatrix4(a);q[i+3].copy(f.xyz[i]).applyMatrix4(b)}
    if(aBox.setFromPoints(q).expandByScalar(eps).intersectsBox(x.b)&&intersects(x.t))return true;
   }
   return false;
  }
  const root=local(g);
  return nearby.some(x=>visit(root,x));
 }
 return chord;
}
const fade=(value,target,rate,dt)=>value<target?lo(target,value+rate*dt):hi(target,value-rate*dt);
export function clearWingTravel(T,wings,timber,forecastAngles){
 if(!timber)return null;
 const chord=wingSweep(T),frames=wings.map(()=>({fold:0,until:0,history:null,joints:null,held:false,bank:0,bankUntil:0}));
 const clock={v:0},rangeBox=new T.Box3();
 const P=new T.Matrix4(),Q=new T.Matrix4(),R=new T.Matrix4(),one=new T.Vector3(1,1,1),rot=new T.Quaternion();
 const axis=new T.Vector3(0,0,1);
 // Local actor model (including its inertial pitch) composes the same two
 // authored bearings as the actual rig. No piece scales or slides.
 const model=wings[0].shoulder.parent;
 function bearings(w,home,localSpread,wind,phi,amplitude){
  const [shoulder,fold]=forecastAngles(localSpread,wind,phi,amplitude);
  return [home+w.s*(shoulder-1.495),w.s*fold];
 }
 function matrices(w,base,angles,delta){
  const parent=P.copy(base);
  parent.elements[12]+=delta[0];parent.elements[13]+=delta[1];parent.elements[14]+=delta[2];
  Q.compose(w.shoulder.position,rot.setFromAxisAngle(axis,angles[0]),one);
  parent.multiply(Q);
  const main=parent.clone().multiply(w.main.matrix);
  R.compose(w.fold.position,rot.setFromAxisAngle(axis,angles[1]),one);
  return [main,parent.clone().multiply(R).multiply(w.tip.matrix)];
 }
 const motion=s=>s.mode==='air'||s.mode==='arrive'||s.mode==='depart';
 const reset=()=>{for(const k of frames){k.fold=k.until=k.bank=k.bankUntil=0;k.history=k.joints=null;k.held=false}};
 const select=(s,last,dt,{spread,wind,phi,amplitude,rate,launch,launchAt,from})=>{
  clock.v+=dt;
  // The bounds only limit a sparse lookup. They cannot change a control,
  // movement decision or pose without a narrow-phase timber intersection.
  const active=motion(s)||!!last&&motion(last)||frames.some(k=>k.fold>0);
  const mins=rangeBox.min,maxs=rangeBox.max;
  mins.set(s.x-19,lo(s.y,last?.y??s.y)-7,s.z-19);maxs.set(s.x+19,hi(s.y,last?.y??s.y)+22,s.z+19);
  if(!active&&!frames.some(k=>k.held)){reset();return null}
  const wood=timber(rangeBox,false)?timber(rangeBox):[];
  if(!wood.length&&!frames.some(k=>k.fold>0||k.held)){reset();return null}
  model.updateWorldMatrix(true,false);
  const base=model.matrixWorld,origin=[0,0,0],look=[.092,.184,.276,.368,.46,.552];
  for(const w of wings){w.main.updateMatrix();w.tip.updateMatrix();}
  const vx=dt>0?(s.x-last.x)/dt:0,vz=dt>0?(s.z-last.z)/dt:0;
  function at(t){
   const drift=s.mode==='arrive'?(1-Math.exp(-4*t))/4:t;
   const f=s.mode==='depart'?launchAt((s.launchAge??0)+t):null;
   const y=f&&launch?(f.height01-launch.height01)*12:
    s.mode==='arrive'?Math.max(-(s.y-(s.goal??s.y)),s.vy*t):s.vy*t;
   return {phi:f?.angle??phi+rate*t,wind:f?.stroke??wind,spread:f?.spread??spread,
    delta:[vx*drift,y,vz*drift]};
  }
  const safe=[],folds=[],notice=[],joints=[],braced=[],banks=[],bankTimes=[];
  for(const [i,w] of wings.entries()){
   const k=frames[i],home=w.shoulder.rotation.z,parts=[w.main.geometry,w.tip.geometry];
   const demand=u=>bearings(w,home,spread*(1-u),wind,phi,amplitude);
   const stock=matrices(w,base,demand(0),origin),lastJoint=k.joints??from?.[i]?.joints??demand(0);
   const previous=k.history??from?.[i]?.mesh??stock;
   const clipped=(a,b)=>wood.length>0&&parts.some((g,j)=>chord(g,a[j],b[j],wood));
   function moving(u,bank=0,constrain=false){
    const want=demand(u);want[0]+=w.s*bank;
    const actual=k.held||constrain?lastJoint.map((q,j)=>fade(q,want[j],4.4,dt)):want;
    return {angles:actual,held:actual.some((a,j)=>Math.abs(a-want[j])>eps),matrix:matrices(w,base,actual,origin)};
   }
   // Use an existing pad/rig pose, avoiding a new phase of waiting or a
   // coordinate rule. Prior bias releases with a finite angular rate.
   const coming=s.mode==='arrive';
   let bank=fade(k.bank,0,1.8,dt),bankTime=coming?k.bankUntil:0;
   let threat=clipped(previous,stock),before=stock;
   // Short look-ahead brings the outer bearing in before it reaches a
   // branch. Real end poses are additionally certified below; a change
   // in drift or heading is never hidden behind a cached landing result.
   if(!threat)for(const t of look){
    const f=at(t),after=matrices(w,base,bearings(w,home,f.spread,f.wind,f.phi,amplitude),f.delta);
    if(clipped(before,after)){threat=true;break}
    before=after;
   }
   let until=threat?clock.v+.24:k.until;
   const target=until>clock.v?LOCAL_TRIM_STOP:0;
   let fold=fade(k.fold,target,target?3.3:2.6,dt),candidate=moving(fold,bank,!!k.bank);
   let conflict=clipped(previous,candidate.matrix);
   if(conflict&&coming&&fold>=.28&&(!bankTime||bankTime>clock.v)){
    const near=3.25*dt;
    const trial=[bank+near,bank-near,bank+near*.5,bank-near*.5,k.bank,k.bank+near,k.bank-near]
     .filter(q=>Math.abs(q)<=SHOULDER_STOP).sort((a,b)=>Math.abs(a-bank)-Math.abs(b-bank));
    for(const aim of trial){
     const q=moving(fold,aim,true);
     if(clipped(previous,q.matrix))continue;
     bank=aim;candidate=q;conflict=false;bankTime||=clock.v+SIDESTEP_SECONDS;
     break;
    }
   }
   if(conflict){
    // Smaller angular step can be viable even when the requested fold
    // crossed the opposite edge of a branch. Never jump the hinge to
    // the safe side; only accept a tested continuous step.
    const travel=3.3*dt,loU=hi(0,k.fold-travel),hiU=lo(LOCAL_TRIM_STOP,k.fold+travel);
    let choice=null;
    for(const u of [loU,k.fold,hiU,(loU+k.fold)*.5,(hiU+k.fold)*.5]){
     const q=moving(u,bank,!!k.bank);if(!clipped(previous,q.matrix)){choice={u,q};break}
    }
    if(!choice){
     // A working stroke can sweep into timber even with no player
     // movement. Keep the last certified hinge angles so ordinary
     // steering can carry the whole castle away before the stroke resumes.
     const matrix=matrices(w,base,lastJoint,origin);
     if(clipped(previous,matrix)){k.held=true;return {blocked:true,side:w.s};}
     choice={u:k.fold,q:{angles:lastJoint,held:true,matrix}};
    }
    fold=choice.u;candidate=choice.q;until=clock.v+.24;
   }
   safe.push(candidate.matrix);folds.push(fold);notice.push(until);
   joints.push(candidate.angles);braced.push(candidate.held);banks.push(bank);bankTimes.push(bankTime);
  }
  for(const [i,k] of frames.entries()){
   k.history=safe[i];k.fold=folds[i];k.until=notice[i];
   k.joints=joints[i];k.held=braced[i];k.bank=banks[i];k.bankUntil=bankTimes[i];
  }
  return {folds,joints,braced};
 };
 return {reset,select,near(s,last){
  if(!motion(s)&&!motion(last??s)&&!frames.some(k=>k.fold>0||k.held))return false;
  rangeBox.min.set(s.x-19,lo(s.y,last?.y??s.y)-7,s.z-19);
  rangeBox.max.set(s.x+19,hi(s.y,last?.y??s.y)+22,s.z+19);
  return timber(rangeBox,false);
 }};
}
