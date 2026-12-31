// Supplied V3 sheet 17. Resting birds share the survey's actual pier posts.
// Low-tide feeding uses a second, long-legged rig on measured wet sand.
import * as T from '../vendor/three.module.min.js'
import {birdFlight} from '../art/flight.mjs.js'
import {soft,sweep} from '../art/anatomy.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {batch,sin,cos,PI,tau,hypot,max,min,abs} from '../sculpt.mjs.js'
import {shoals,shoalRange} from './pelagic.mjs.js'
const V=(...v)=>new T.Vector3(...v)
function roost(o){
 const pier=wharfs.find(a=>a.id===o.id)
 if(!pier)return
 const group=new T.Group(),dummy=new T.Group(),rig=birdFlight(dummy)
 const m=new T.Matrix4(),flip=new T.Matrix4().makeScale(-1,1,1)
 const onPier=o.id===5?8:5,cnt=onPier+(o.ledges?.length||0),parts=[]
 group.name='乘風鷗群';group.visible=false;o.frame.add(group)
 dummy.updateMatrixWorld()
 rig.o.traverse(q=>{
  if(!q.isMesh)return
  const left=q.matrixWorld.determinant()<0
  let g=q.geometry
  if(left){
   g=g.clone();g.scale(-1,1,1)
   const a=g.index.array
   for(let j=0;j<a.length;j+=3)[a[j],a[j+1]]=[a[j+1],a[j]]
  }
  const h=new T.InstancedMesh(g,q.material,cnt)
  h.frustumCulled=false;h.name='銀背鷗';h.castShadow=false
  h.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(h);parts.push([q,h,left])
 })
 const birds=[]
 for(let i=0;i<onPier;i++){
  const side=i%2===0?1:-1,d=1+4.2*(Math.floor((pier.length-1)/4.2)-i)
  const x=pier.u+side*(pier.width*.5-.28),z=pier.v+d*pier.dir,k=.826+.021*i
  // The freighter is moored on the port side of berth 17. Leave
  // both rows of perches intact and bank over the clear channel.
  birds.push({x,z,y:pier.at(d)+.908+.256*k,side:o.id===17?1:side,k,dur:15.4+1.17*i,start:-i*4.1})
 }
 for(const [j,{x,y,z}] of (o.ledges||[]).entries()){
  const k=.963-.037*j
  birds.push({x,y:y+.256*k,z,k,side:j?1:-1,dur:23.7+2.3*j,start:-7.82-j*5.39,rock:true})
 }
 o.plans.push(d2=>{if(d2>526**2)group.visible=false})
 o.motions.push((a,t,p,d2)=>{
  group.visible=d2<524**2&&p.y> -3
  if(!group.visible)return
  for(let i=0;i<cnt;i++){
   const s=birds[i],b=rig.o
   const approaching=hypot(p.x-o.X-s.x,p.z-o.Z-s.z,p.y-s.y)<5.16
   const waiting=t>s.start+s.dur+(s.rock?1.35:0)
   if(waiting&&(t>s.start+s.dur+7.03+1.26*(i%4)||approaching||a<1.2))s.start=t
   const u=max(0,min(1,(t-s.start)/s.dur)),q=tau*u
   const fly=soft(0,.053,u)*soft(1,.944,u),glide=soft(.126,.234,u)*soft(.895,.717,u)
   const turn=.426*sin(q)*s.side,span=7.56+.89*i,rise=sin(q*.5)
   const x=s.x+s.side*(span*(1-cos(q))+rise*2.1)
   const z=s.z+(s.rock?rise*67+11.13*sin(q):pier.dir*(14*sin(q)+5.31*rise))
   const y=s.y+rise*(5.61+2.41*sin(q*2.4+i))+glide*(s.rock?-22.6:3.4+i*.46)
   let yaw=Math.atan2(s.side*(span*sin(q)+1.05*cos(.5*q)),s.rock?33.5*cos(.5*q)+11.13*cos(q):pier.dir*(14*cos(q)+2.65*cos(.5*q)))
   // The incoming tangent at the rock points back into the cliff.
   // Set both feet down, look out to sea and pivot before taking off.
   if(s.rock&&u===1){
    const angle=Math.atan2(s.side*1.05,44.63)-yaw
    yaw+=Math.atan2(sin(angle),cos(angle))*soft(.11,1.29,t-s.start-s.dur)
   }
   b.scale.setScalar(s.k)
   b.position.set(x,y,z);b.rotation.set(-.11*fly*cos(q),yaw,turn,'YXZ')
   rig.pose(t*(13.8+.19*i)+i,fly,glide,turn)
   dummy.updateMatrixWorld(true)
   for(const [q,h,left] of parts)h.setMatrixAt(i,left?m.multiplyMatrices(q.matrixWorld,flip):q.matrixWorld)
  }
  for(const [,mesh] of parts)mesh.instanceMatrix.needsUpdate=true
 })
}
// The bill, crown and cheek markings turn together; the tapering throat
// is a continuously bent surface rather than a row of visible joints.
function wader(o,home,t0){
 const body=new T.Group(),b=batch(),h=batch(),foot=batch()
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const gray=0x8d9ba7,feather=0xe8e3d9,coal=0x2f4352,ochre=0xd68d3c
 body.name='淺灘覓食';body.visible=false;o.frame.add(body)
 sweep(b,[[0,.09,-.49],[0,.044,-.329],[0,-.014,-.026],[0,.045,.213],[0,.133,.227]],[.008,.103,.171,.134,.083],
  k=>k<.41?coal:k<.7?gray:feather,14,17,.86,[1,0,0])
 for(const s of [-1,1]){
  sweep(b,[[.071*s,.056,.141],[.095*s,.068,-.06],[.094*s,.05,-.219],[.071*s,.077,-.436]],
   [.021,.113,.083,.007],k=>k>.67?coal:gray,10,10,.477,[1,0,0])
  for(let j=0;j<8;j++){
   const q=.095*s+.006*j*s
   b.quad([q,.115,-.07],[q+.018*s,.106,-.066],[q-.015*s,-.047,-.35],[q-.037*s,-.061,-.327],j%3?0xabb6b9:0x687f8f)
  }
  h.ell(.066*s,.031,.079,.014,.016,.014,0xf6c347,10,6)
  h.ell(.077*s,.031,.079,.008,.011,.009,0x20222b,8,5)
  h.ell(.081*s,.036,.082,.004,.004,.004,0xffffff,6,4)
  sweep(h,[[.054*s,.06,.103],[.047*s,.062,-.007],[.021*s,.058,-.142],[.042*s,.006,-.263]],
   [.003,.027,.01,.001],coal,8,7,.54,[1,0,0])
 }
 h.ell(0,.009,.02,.084,.076,.129,feather,16,9)
 h.beam([0,.012,.103],[0,.001,.413],.032,ochre,9,.001)
 h.beam([0,-.013,.122],[0,-.003,.369],.017,0xaf5c29,8,.001)
 for(let i=-1;i<=1;i++)foot.beam([0,0,0],[.065*i,-.004,.092-.016*abs(i)],.009,ochre,5,.002)
 foot.beam([0,0,0],[0,-.004,-.062],.008,ochre,5,.002)
 const head=h.attach(body,mat,'探喙');b.attach(body,mat,'蒼背')
 const g=new T.BufferGeometry(),A=13,B=11,n=A*B,v=new T.BufferAttribute(new Float32Array(n*3),3)
 const idx=[],C=[],tangent=V(),axis=V(1,0,0),offset=V(),p=V()
 const curve=new T.CatmullRomCurve3([V(0,.051,.207),V(),V(),V()])
 for(let j=0;j<A;j++)for(let i=0;i<B;i++){
  const a=j*B+i,q=j*B+(i+1)%B
  if(j>0)idx.push(a-B,q-B,a,a,q-B,q)
  const c=new T.Color((i===3||i===4)&&j<9?0x847765:feather)
  C.push(c.r,c.g,c.b)
 }
 g.setIndex(idx);g.setAttribute('position',v);g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.boundingSphere=new T.Sphere(V(0,.18,.22),1.34)
 const neck=new T.Mesh(g,mat);neck.name='曲頸';body.add(neck)
 const shin=batch();shin.beam([0,0,0],[0,1,0],.015,0xb58040,7,.012)
 const legs=[],joint=V(),hip=V()
 for(const side of [-1,1]){
  const thigh=shin.attach(body,mat,'上脛'),lower=shin.attach(body,mat,'下脛'),pad=foot.attach(body,mat,'趾')
  legs.push({side,thigh,lower,pad,step:1,x:NaN,z:NaN,to:0,from:0,toZ:0,fromZ:0})
 }
 const segment=(m,a,b)=>{
  const d=offset.subVectors(b,a)
  m.position.copy(a);m.scale.y=d.length();m.quaternion.setFromUnitVectors(axis.set(0,1,0),d.normalize())
 }
 // Sample the actual waterline once, not arbitrary offsets from a marker.
 const coast=[]
 for(let i=-16;i<=16;i++){
  let a=-93,b=3
  for(let j=0;j<12;j++){const m=(a+b)/2;if(o.y(home+i,m)>-.044)b=m;else a=m}
  coast.push((a+b)/2)
 }
 const waterline=x=>{
  const u=min(31.99,max(.01,16+x-home)),i=Math.floor(u)
  return coast[i]+(coast[i+1]-coast[i])*(u-i)
 }
 let X=home,tick=NaN,vx=0,which=0
 o.plans.push(d=>{if(d>185**2)body.visible=false})
 o.motions.push((a,t,q,d)=>{
  body.visible=d<182**2&&q.y> -3
  if(!body.visible)return
  const dt=max(0,min(.125,t-tick||0));tick=t
  const u=t+t0,dx=X+o.X-q.x,Y0=waterline(X),gap=hypot(dx,Y0+o.Z-q.z)
  const leave=soft(6.6,2.9,gap)
  const goal=home+2.1*sin(.22*u)+(dx>0?1:-1)*leave*4.6
  vx+=(max(-.72,min(.72,(goal-X)*.45))-vx)*(1-Math.exp(-2.83*dt))
  X+=vx*dt
  const z=waterline(X)+.24*sin(u*.643),Y=o.y(X,z)+.646+.013*sin(u*2.1)
  body.position.set(X,Y,z);body.rotation.y=PI-.41*vx
  const dip=soft(.59,.994,cos(u*1.104))*(1-leave)
  head.position.set(0,.555-.801*dip+.052*sin(.76*u),.32+.274*dip)
  head.rotation.set(.147+.887*dip,.217*cos(.63*u),.11*sin(.78*u))
  curve.points[1].set(0,.227-.23*dip,.162+.206*dip)
  curve.points[2].set(0,.445-.404*dip,.072+.37*dip)
  curve.points[3].copy(head.position)
  for(let j=0;j<A;j++){
   const k=j/(A-1),r=.084-.039*k+.015*sin(2*PI*k)
   curve.getPoint(k,p);curve.getTangent(k,tangent)
   for(let i=0;i<B;i++){
    const a=tau*i/B
    v.setXYZ(j*B+i,p.x+r*cos(a),p.y-r*tangent.z*sin(a),p.z+r*tangent.y*sin(a))
   }
  }
  v.needsUpdate=true;g.computeVertexNormals()
  for(const [index,l] of legs.entries()){
   if(!Number.isFinite(l.x)){l.x=X;l.z=z}
   // One foot bears the weight at a fixed point on the wet sand while
   // the other reaches the next bit of shoreline, including its retreat.
   if(index===which&&l.step===1&&(abs(X-l.x)>.116||abs(z-l.z)>.089)){
    l.from=l.x;l.to=X+.21*vx;l.step=0
    l.fromZ=l.z;l.toZ=waterline(l.to)+.24*sin((u+.21)*.643)
   }
   if(l.step<1){
    l.step=min(1,l.step+dt*4.73)
    const k=soft(0,1,l.step)
    l.x=l.from+(l.to-l.from)*k;l.z=l.fromZ+(l.toZ-l.fromZ)*k
    if(l.step===1)which=1-which
   }
   const x=l.x-.072*l.side,Z=l.z+.06*l.side
   const h=o.y(x,Z)-Y+.016+.088*sin(PI*l.step)
   const yaw=body.rotation.y
   l.pad.position.set((x-X)*cos(yaw)-(Z-z)*sin(yaw),h,(x-X)*sin(yaw)+(Z-z)*cos(yaw))
   hip.set(.061*l.side,-.059,0)
   const reach=hip.distanceTo(l.pad.position)
   joint.lerpVectors(hip,l.pad.position,.49)
   joint.z-=Math.sqrt(max(.001,.352**2-.25*reach**2))
   segment(l.thigh,hip,joint);segment(l.lower,joint,l.pad.position)
  }
 })
}

// The same banked school is visible through calm water from the beach
// and below the surface. Turns travel down the line, not all at once.
function scatterFry(o,deep=false){
 const clock={value:0},N=deep?52:38,b=shoals(o.frame,clock,N),draw=shoalRange(o.frame,b)
 b.name=deep?'船肋間的礁魚':'潮線銀魚'
 const X=deep?76.8:o.id===5?22:-30
 const Z=deep?-126:o.id===5?-52:-49
 const unit=new T.Object3D()
 o.plans.push(d=>{if(d>247**2)draw(null,false)})
 o.motions.push((age,t,p,d2)=>{
  if(d2>244**2||p.y>24||deep&&p.y>5){draw(null,false);return}
  clock.value=t
  for(let i=0;i<N;i++){
   const phase=i*2.3912,u=t*(deep?.203:.313)+.014*i+.064*sin(phase*1.61)
   const r=deep?3.07+1.26*cos(phase):8.64+1.32*cos(phase),length=deep?9.6:3.22
   let x=X+sin(u)*r+1.14*cos(i*3.73),z=Z+length*cos(u)+1.75*sin(i*1.172)
   let y=deep?-17.9+1.37*sin(1.38*u)+1.73*sin(phase):-.882+.31*cos(u*2.4+phase)+.204*sin(1.84*t+i)
   const dx=x+o.X-p.x,dz=z+o.Z-p.z,dy=y-p.y
   const fleck=soft(9,2,hypot(dx,dy,dz))
   x+=Math.tanh(dx/3+sin(phase))*fleck*3.31
   z+=Math.tanh(dz/3+cos(phase))*fleck*2.16
   y=max(o.y(x,z)+.26,y-2.26*fleck)
   unit.position.set(x,min(-.22,y),z)
   unit.rotation.set(.137*sin(i+t*.54),Math.atan2(r*cos(u),-length*sin(u))+.16*cos(i+t*4.91)+.61*fleck*sin(phase),-.14+.26*cos(u),'YXZ')
   unit.scale.setScalar((deep?.296:.201)*(1+.24*sin(phase)))
   unit.updateMatrix();b.setMatrixAt(i,unit.matrix)
  }
  draw(p,true,true)
 })
}
export function strandLife(o){
 roost(o)
 if(o.id===5||o.id===12){
  wader(o,o.id===5?24:-34,o.id===5?3.42:6.36)
  if(o.id===5)wader(o,-37.11,1.67)
  scatterFry(o)
 }
 if(o.id===12)scatterFry(o,true)
}
