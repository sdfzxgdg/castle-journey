import {profile,sample,latchBounds} from './secondary.mjs.js';
// V2.06 embeds many rigid parts in single indexed draws. These boundaries
// are the existing hull baker's solid islands, never slices across triangles.
// Each mounted node shares typed-array vertex storage with the source model.
// No morph targets, position writes, squashing, added triangles or shader swap.
const {sin,cos,PI,min,max,abs,exp,sqrt}=Math;
// A mounted flue and a hinged sheet-metal cap have different mass and
// return time. Exact damped response to the local moment at this sample.
function pitchFlex(mount,load,dt){
 const stack=mount.kind==='stack',state=mount.fore;
 const limit=stack?.048:.074;
 const moment=load?-.18*load.trim-(stack?.045:.027)*load.rate+(stack?.005:.014)*load.wing:0;
 const target=limit*Math.tanh(moment/limit);
 const frequency=2*PI*(stack?1.26+.127*mount.k:3.30+.24*mount.k);
 const damping=stack?.65:.52,fall=frequency*damping,spin=frequency*sqrt(1-damping*damping);
 const x=state.x-target,v=state.v,f=sin(spin*dt),c=cos(spin*dt),a=exp(-fall*dt);
 state.x=target+a*(x*c+(v+fall*x)*f/spin);
 state.v=a*(v*c-(fall*v+frequency*frequency*x)*f/spin);
 if(!load&&abs(state.x)+abs(state.v)<1e-6)state.x=state.v=0;
}
export function suspension(T,asset){
 const {model,cabins,wings,jaw,rams}=asset.rig,mounts=[],shell=[],pieces=[];
 const V=(...a)=>new T.Vector3(...a),q=new T.Quaternion(),fore=new T.Quaternion(),xAxis=V(1,0,0),tmp=V();
 let fitted=false;
 function add(label,mesh,pivot,axis,k,kind,baseOnly=false){
  const a={label,mesh,axis:axis.clone().normalize(),baseOnly,
   ...profile(label,kind,k,pivot.toArray()),pivot,v:0,angle:0};
  if(kind==='stack'||kind==='cap')a.fore={x:0,v:0};
  mounts.push(a);
 }
 for(const a of cabins)add('cabin.'+(a.i+1),a.mesh,a.base,V(.54+.22*sin(a.i*4.71),.064*cos(a.i),.65*cos(a.i*2.3)),a.i,'room',true);
 const flues=[[1.612,5.606,-1.845],[.954,5.643,-2.382],[.274,5.627,-2.668],[-.409,5.565,-2.504],[1.937,5.53,-1.117]];
 function split(prefix,count,ranges,nested=false){
  const o=model.children.find(x=>x.name.startsWith(prefix)),source=o.geometry;
  if(source.index.count!==count||(!nested&&o.position.lengthSq()>1e-8))throw Error('Unexpected V2.06 assembly: '+prefix);
  let cursor=0;
  const packet={o,source,nested,children:[]};shell.push(packet);
  function make(start,end,config){
   if(end===start)return;
   const idx=source.index.array.subarray(start,end);let low=Infinity,high=-Infinity;
   for(const i of idx){low=min(low,i);high=max(high,i)}
   const g=new T.BufferGeometry();
   for(const [name,attr] of Object.entries(source.attributes)){
    const n=attr.itemSize;g.setAttribute(name,new T.BufferAttribute(attr.array.subarray(low*n,(high+1)*n),n,attr.normalized));
   }
   const rebased=idx.map(v=>v-low);g.setIndex(new T.BufferAttribute(rebased,1));
   g.wear=source.wear;g.computeBoundingBox();g.computeBoundingSphere();
   const m=new T.Mesh(g,o.material);m.name=config?config.label:prefix+' | fixed '+start;
   pieces.push({start,end,low,high,mesh:m,source});
   packet.children.push(m);
   if(config)add(config.label,m,config.pivot,config.axis,config.k,config.kind);
  }
  for(const spec of ranges){
   if(spec.a<cursor||spec.a%3||spec.b%3)throw Error('Range is not a solid');
   make(cursor,spec.a);make(spec.a,spec.b,spec);cursor=spec.b;
  }
  make(cursor,count);
 }
 // Preserve all four complete pressure vessels, including the rivet skirts.
 const hulls=[[-.25,7.38,1.12],[1.745,6.338,.43],[-2.31,6.92,-.15],[.50,6.073,-1.569]];
 split('02 ·',222120,hulls.map((p,k)=>({a:56274*k,b:k===3?222120:56274*(k+1),
   label:'steel dome '+k,pivot:V(...p),axis:V(.78,.064,.55*(k%2?1:-1)),k,kind:'dome'})));
 split('04 ·',33912,[-1,1].map((s,i)=>{
  const mount=V(s*2.157,4.5,.717),end=V(s*2.447,3.061,.24);
  return {a:i*11874,b:i*11874+2484,label:'return pipe '+s,pivot:mount,axis:end.sub(mount),k:i,kind:'pipe'};
 }));
 split('05 ·',16638,flues.map((p,k)=>({a:864+3126*k,b:864+3126*(k+1),label:'stack '+k,pivot:V(...p),axis:V(.232*cos(1.71*k),.026,1),k,kind:'stack'})));
 split('06 ·',6954,[[576,1500,1.079,8.356,.701],[2076,3000,-1.91,7.601,1.428],[3408,3552,.504,10.363,-.604]].map(([a,b,x,y,z],k)=>({a,b,label:'cap '+k,pivot:V(x,y,z),axis:V(.85,.17,.65*(k%2?1:-1)),k,kind:'cap'})));
 // Keep the seven teeth, bolts and brow together. Its pivot is the top rail.
 const brow=model.children.find(o=>o.name.startsWith('11 ·'));
 if(brow.geometry.index.count!==3390)throw Error('Guard rail source changed');
 add('guard rail',brow,V(0,3.377,3.612),V(1,0,0),0,'teeth');
 add('chin latch',jaw,jaw.position.clone(),V(1,0,0),0,'jaw',true);
 // Keep the rear hip mounting strut, cheek bearing and port rigid to the hip.
 // Index 2232 is the first blade sheet; the original post below never wobbles.
 for(const w of wings){
  const g=w.fin.geometry,i=g.index.array[2232],v=g.attributes.position;
  if(Math.abs(v.getX(i)-w.s*.748)>1e-4||Math.abs(v.getY(i)-.502)>1e-4||Math.abs(v.getZ(i)+.683)>1e-4)throw Error('07 leaf boundary');
  split(w.fin.name,6804,[{a:2232,b:6804,label:'aft vane '+w.s,
   pivot:V(w.s*.748,.632,-.683),axis:V(.36,-.81*w.s,.39*w.s),
   k:w.s>0?1:0,kind:'vane'}],true);
 }
 const pinned=[];
 for(const w of wings){
   // The outward card and its nested tip keep the exact folded angle.
   // Their shared large pin carries the whole pack, not an unfastened hinge.
   const k=w.s>0?1:0;
   add('fold pack '+w.s,w.shoulder,w.shoulder.position.clone(),V(0,0,1),k,'folded',true);
   add('trim pack '+w.s,w.tail,w.tail.position.clone(),V(0,0,1),k,'trim',true);
   for(const [arm,link,pin] of [[w.shoulder,w.link,V(w.s*1.058,0,.622)],[w.tail,w.trimLink,V(w.s*.779,0,-.521)]])
     pinned.push({arm,m:link.m,p0:link.a.clone(),pin,up:V(0,1,0)});
 }
 for(const o of mounts)o.home=o.mesh.quaternion.clone();
 const shares=mounts.map(o=>({...profile(o.label,o.kind,o.k,o.pivot.toArray()),axis:o.axis.toArray()}));
 for(const p of shares)if(p.kind==='vane')p.host=wings[p.k].fin.name;
 const relay=profile('stern relay','tail',0,latchBounds.center);
 const secondary=asset.rig.secondary={parts:shares,sample,relay,latchBounds,
  carriers:['01 · keel','03 · frame and balconies','04 · fixed manifold','05 · manifold','06 · beam and stays','10 · sealed vestibule','12 · sill','13 · throat','cheeks and latch pins','folded ladder on both locks','wing bearings and legs at their articulated mounts']};
 const hingeRams=rams.map(r=>({arm:jaw,m:r.jaw.m,p0:r.jaw.a.clone(),pin:V(r.s*1.672,.117,.461),up:V(0,1,0)})).concat(pinned);
 let lastPitch=0,filtPitch=0,twist=0,sway=0;
 function attach(){
  if(fitted)return;fitted=true;
  for(const packet of shell){
   const [head,...tail]=packet.children;
   packet.o.geometry=head.geometry;
   for(const r of mounts)if(r.mesh===head){r.alt=head;r.mesh=packet.o}
   for(const m of tail)(packet.nested?packet.o:model).add(m);
  }
 }
 function remove(){
  if(!fitted)return;
  for(const packet of shell){
   packet.o.geometry=packet.source;if(!packet.nested){packet.o.position.set(0,0,0);packet.o.quaternion.identity()}
   for(const m of packet.children)if(m.parent===(packet.nested?packet.o:model))m.removeFromParent();
  }
  for(const r of mounts){
   if(r.alt){r.mesh=r.alt;r.alt=null}
   r.angle=r.v=0;if(r.fore)r.fore.x=r.fore.v=0;
   if(!r.baseOnly){r.mesh.position.set(0,0,0);r.mesh.quaternion.identity()}
   else r.mesh.quaternion.copy(r.home);
  }
  lastPitch=filtPitch=twist=sway=relay.angle=relay.v=0;fitted=false;
 }
 function beginDry(){
  lastPitch=filtPitch=twist=sway=relay.angle=relay.v=0;
  for(const p of shares)p.v=p.angle=0;
  for(const m of mounts)if(m.fore)m.fore.x=m.fore.v=0;
 }
 function integrate(s,dt){
  let energy=0,rawSide=0;
  for(const f of s.feet)if(f.planted)rawSide+=f.s*f.load;
  sway+=(rawSide*s.blend-sway)*min(1,dt*16);
  const rate=(s.pitch-lastPitch)/dt;lastPitch=s.pitch;
  const oldPitch=filtPitch;
  filtPitch+=(rate-filtPitch)*min(1,dt*14);
  twist+=((filtPitch-oldPitch)/(8*dt)-twist)*min(1,dt*16);
  const drive={accel:s.accel,force:s.force,roll:s.roll,pitch:s.pitch,sway,twist,mode:'dry',
    lateral:(s.gallop??0)*(5.2*s.roll-.29*sway),damping:s.supportDamping??0};
  for(let i=0;i<mounts.length;i++){
   const o=mounts[i];
   // The oscillator's pivot in the public descriptor is an array.
   const p=shares[i];
   o.angle=sample(p,drive,dt);o.v=p.v;
   if(o.fore&&(s.aerial||o.fore.x||o.fore.v))pitchFlex(o,s.aerial,dt);
   energy=max(energy,abs(o.angle),abs(o.v)*.10);
  }
  s.tailLag=sample(relay,drive,dt);secondary.drive=drive;
  energy=max(energy,abs(s.tailLag),abs(relay.v)*.1,abs(sway)*.013,abs(twist)*.011);
  if(!s.active&&energy<.00018){s.tailLag=relay.angle=relay.v=0;for(const p of shares)p.v=p.angle=0}
  return energy;
 }
 function apply(){
  for(const o of mounts){
   q.setFromAxisAngle(o.axis,o.angle);
   if(o.fore?.x)q.premultiply(fore.setFromAxisAngle(xAxis,o.fore.x));
   o.mesh.quaternion.copy(q).multiply(o.home);
   if(!o.baseOnly)o.mesh.position.copy(o.pivot).sub(tmp.copy(o.pivot).applyQuaternion(q));
  }
  // Rigid piston turns about its clevis. Tiny travel is absorbed by the seated
  // end inside each jaw socket: no scale, new geometry or release of the latch.
  for(const u of hingeRams){
   tmp.copy(u.pin).applyQuaternion(u.arm.quaternion).add(u.arm.position).sub(u.p0).normalize();
   u.m.quaternion.setFromUnitVectors(u.up,tmp);
  }
 }
 return {beginDry,hingeRams,mounts,pieces,shell,attach,remove,integrate,apply,get fitted(){return fitted}};
}

