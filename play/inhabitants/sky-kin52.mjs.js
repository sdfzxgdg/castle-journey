// Moon court, sheet 28. Reuse the valley animal without altering its
// skin, bind pose or materials. Lengths are metres in the flower bed's frame.
import {brushTail} from '../dune/brush-tail.mjs.js'
import {soft,sweep} from '../art/anatomy.mjs.js'
import {batch,random} from '../sculpt.mjs.js'
const {abs,atan2,sin,cos,hypot,PI,min,max,sqrt,exp}=Math
const tau=PI*2,between=(a,b,f)=>a+(b-a)*f,bound=(x,a,b)=>min(b,max(a,x))
const delta=a=>atan2(sin(a),cos(a))
const GRAVITY=9.81

// An old split root has a broad strip of exposed sapwood. The four
// resting places are actual sections of that same mesh. All four pads
// sit inside the crown, even when the animal faces diagonally. The
// outer bark still twists and tapers down into the flower bed.
export function sunningRoot(T,bed,floor,perch){
 const bark=batch(),moss=batch(),rng=random(78135)
 const stop=(x,z,h,yaw)=>({x,y:h+floor(x,z),z,yaw})
 const a=stop(-2.302,.868,.402,.32),b=stop(-2.239,.298,.536,.85)
 const c=stop(-2.344,-.265,.407,1.27),d=stop(-2.465,-.794,.238,.86)
 const paths=[[a,b,stop(-3.223,.989,0,1.21),stop(-1.251,1.756,0,-1.47)],
              [c,d,stop(-3.242,-.845,0,1.08),stop(-1.404,-1.074,0,-.66)]]
 const sections=[],S=(x,y,z,w)=>sections.push([x,y,z,w])
 S(-2.523,-.045,1.58,.048);S(-2.397,.164,1.342,.137);S(-2.327,.314,1.176,.196)
 for(const [j,q] of [a,b,c,d].entries()){
  for(let k=-2;k<=2;k++)S(q.x,q.y,q.z-.096*k,.228+.021*sin(j*3.114-.534*k))
  if(j!==3){
   const p=[b,c,d][j]
   S((p.x+q.x)*.5-.021,(p.y+q.y)*.5-.023,(p.z+q.z)*.5,.189+.016*rng())
  }
 }
 S(-2.427,.119,-1.107,.176);S(-2.278,-.044,-1.266,.059)
 let last
 const rings=[]
 for(let k=0;k<sections.length;k++){
  const [x,y,z,w]=sections[k],row=[],rim=[],phase=k*.559
  const put=(u,v,col,f,d=0)=>{
   const p=[x+u*w,y+v*w,z+d]
   rim.push(p);row.push(bark.pt(...p,col,f))
  }
  for(let i=0;i<=16;i++){
   const u=1-i*.125,f=sin(3.41*i+sin(.91*phase)+.13*k)
   const hue=abs(u)>.875?0x6a682e:abs(u)>.69?0x6b5531:0x926539
   put(u,(abs(u)>.775?-.085*(abs(u)-.775):.002)*(.567+rng()),hue,.791+.168*f+.08*sin(i*.74+k*.421))
  }
  for(let i=1;i<16;i++){
   const t=i*PI/16,flute=sin(2.75*i+.51*sin(phase)),wobble=sin(phase*1.157+i*.815)
   const u=-cos(t)*(1+.143*flute+.096*wobble)+.06*sin(phase)
   const v=-1.33*sin(t)*(.94+.041*flute)-.21
   put(u,v,i===1||i===15?0x594530:flute<-.24?0x4c3522:0x815032,.72+.23*flute+.093*wobble,.034*sin(i*2.49+phase))
  }
  rings.push(rim)
  if(last)bark.band(last,row)
  last=row
  if(k===0||k===sections.length-1){
   const h=bark.pt(x,y-w*.48,z,0x624734)
   for(let j=0;j<row.length;j++)bark.idx.push(h,row[j],row[(j+1)%row.length])
  }
 }
 for(const i of [0,16,18,30]){
  const line=rings.map(row=>row[i])
  sweep(bark,line,t=>.004+.009*sin(PI*t),i===0||i===16?0x77643b:0x52391e,6,34,1,[1,0,0])
 }
 for(const [j,side,len,slope] of [[2,1,.42,-.12],[5,-1,.61,-.28],[9,-1,.44,-.48],[13,1,.393,.38],[17,-1,.54,-.18],[22,1,.431,.21],[24,-1,.39,-.21]]){
  const [x,y,z,w]=sections[j],X=x+len*side,Z=z+slope
  sweep(bark,[[x+.53*w*side,y-.114,z],[x+w*side,y-.083,z+.12*slope],
   [X-.071*side,y*.34,Z-.143*slope],[X,floor(X,Z)-.029,Z]],
   [.086,.058,.034,.017],0x704729,9,12,1,[0,0,1],.126)
 }
 for(let j=0;j<31;j++){
  const k=2+Math.floor(rng()*(rings.length-5)),v=rng()>.5?0:16
  const [x,y,z]=rings[k][v],s=v?-1:1
  if(hypot(x-perch[0],z-perch[2])<.14)continue
  const n=2+Math.floor(5*rng())
  for(let i=0;i<n;i++){
   const X=x+s*(rng()*.051-.009),Z=z+.102*(rng()-.5),Y=y+.018*rng()-.014
   const f=.59+.91*rng()
   moss.ell(X,Y,Z,.028*f,.027*f,.037*f,i%3?0x798641:0x586831,6,4,rng(),.16)
   const base=[X,Y+.013,Z]
   for(let t=0;t<3;t++){
    const u=s*(.014+.045*rng()),v=.024+.064*rng(),w=.065*(rng()-.5)
    moss.quad(base,[X+.008,Y+.018,Z+.006],[X+u,Y+v,Z+w],[X+u*.35,Y+v*.68,Z+w*.28-.006],0x90a74b)
   }
  }
 }
 // Keep the narrow spur and the original white bird's landing.
 sweep(bark,[[-2.35,b.y-.149,.216],[perch[0]+.073,perch[1]-.036,perch[2]],[perch[0]-.191,perch[1]-.029,perch[2]+.042]],
  [.052,.033,.012],0x745838,7,7)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 bark.attach(bed,mat,'園丁旁的攀附根',true);moss.attach(bed,mat,'根上苔團')
 return paths
}

// Soft contact under the belly and four pads. One small transparent
// batch per animal, visible only during support. No extra shadow pass.
function occlusion(T,parent,scale){
 const p=[],tint=[],faces=[]
 function patch(x,z,w,r,k){
  const n=14,center=p.length/3
  p.push(x,0,z);tint.push(.023,.016,.009,k)
  for(let i=0;i<n;i++){
   const a=i*tau/n
   p.push(x+w*cos(a),0,z+r*sin(a));tint.push(.023,.016,.009,0)
   faces.push(center,center+1+(i+1)%n,center+1+i)
  }
 }
 patch(0,.005,.117,.158,.37)
 for(const s of [-1,1])for(const j of [-.081,.12])patch(.049*s,j,.046,.047,.71)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,4));geo.setIndex(faces)
 const o=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
 o.name='倒木上的掌影';o.scale.setScalar(scale);parent.add(o)
 return o
}

// Use the centre of the real head and the parent's orientation to aim the
// shared face. Eye contact is limited by the neck. Rear passers-by are
// heard first rather than making the animal turn its head backwards.
export function wakeful(T,actor){
 const {root,head}=actor,eyes=head.getObjectByName('綠色眼珠')
 const body=root.getObjectByName('腰背')
 const legs=body.children.filter(l=>l.name.startsWith('足')).map(l=>({l,z:l.position.z}))
 const local=new T.Vector3(),base=head.position.clone()
 let pull=0,az=0,elev=0
 return (dt,target,focus,t,leap=0)=>{
  // Anchor the full ankle transform, including the forward drift caused
  // by a rotated spine during breathing and crouching.
  const s=sin(body.rotation.x),c=cos(body.rotation.x),lift=.177-body.position.y
  for(const {l,z} of legs){
   l.position.y=c*lift+s*z+leap*(z>0?.032:.054)
   l.position.z=c*z-s*lift+leap*(z>0?-.033:.026)
   l.rotation.x=-body.rotation.x+leap*(z>0?.29:-.43)
  }
  head.parent.updateWorldMatrix(true,false)
  local.copy(target)
  head.parent.worldToLocal(local);local.sub(head.position)
  const d=hypot(local.x,local.z),w=focus*soft(-.678,.161,local.z/max(.01,d))
  const k=1-exp(-dt*10.3)
  pull+=k*(w-pull)
  const yaw=bound(atan2(local.x,max(-.07,local.z)),-1.115,1.115)
  const pitch=bound(-atan2(local.y-.012,d),-1.087,.521)
  az+=k*(yaw-az);elev+=k*(pitch-elev)
  // Stretch the neck out of its ruff when peering down from above.
  const stretch=soft(.035,.267,elev)*pull
  head.position.copy(base)
  head.position.y+=.017*stretch;head.position.z+=.013*stretch
  head.rotation.set(between(head.rotation.x,elev,pull),
   between(head.rotation.y,az,pull),head.rotation.z*(1-.61*pull),'YXZ')
  // The two neighbours blink out of phase. Leave the pupil geometry
  // and the scale of the eye itself unchanged when the lids reopen.
  eyes.scale.y=1-.957*soft(.9951,.9992,sin(1.097*t-.9))
 }
}
function youngster(T,parent,stops,i,reserve){
 const actor=brushTail(parent),{root,pose,tail}=actor
 root.userData.subject104='狐松鼠'
 const wake=wakeful(T,actor),shade=occlusion(T,parent,i?.872:.954)
 reserve(root);root.scale.setScalar(i?.872:.954)
 const home=stops[0],watch=new T.Vector3(),facing=new T.Vector3()
 let here=home,trip=null,t=0,rest=0,curious=0
 let patience=i?1.63:4.22,detour=false
 root.position.set(here.x,here.y,here.z);root.rotation.y=here.yaw
 function arc(dest){
  const from=here,d=hypot(dest.x-from.x,dest.z-from.z)
  const y=max(from.y,dest.y)+.108+.097*d
  const vz=sqrt(2*GRAVITY*(y-from.y))
  const span=(vz+sqrt(2*GRAVITY*(y-dest.y)))/GRAVITY
  return {from,dest,span,vz,age:0,yaw:atan2(dest.x-from.x,dest.z-from.z)}
 }
 function leap(dest,flee){
  trip=arc(dest);trip.age=flee?-.043:-.137
 }
 function landingScore(q,visitor,vx,vz){
  // Maximise clearance throughout the leap, not only at landing. A
  // diagonal approach from the far side can otherwise cross its path.
  const {span}=arc(q)
  let space=Infinity
  for(let j=0;j<=10;j++){
   const u=j*.1,time=min(.57,.043+span*u)
   const x=between(here.x,q.x,u)-visitor.x-vx*time
   const z=between(here.z,q.z,u)-visitor.z-vz*time
   const a=between(here.yaw,q.yaw,u)
   const head=hypot(x+.148*sin(a),z+.148*cos(a))
   space=min(space,hypot(x,z),head)
  }
  return space-.027*hypot(q.x-here.x,q.z-here.z)
 }
 function next(visitor,vx,vz){
  const x=visitor.x-here.x,z=visitor.z-here.z,d=hypot(x,z)
  const speed=hypot(vx,vz),closing=x*vx+z*vz<-.51
  // Wait for a quiet visitor. Yield sooner if someone keeps running
  // into the root, and never jump back across their immediate approach.
  const ahead=min(.41,max(.03,-(x*vx+z*vz)/max(.01,speed*speed)))
  const lead=min(2.18,.517+.148*speed+.246*max(0,speed-3.3))
  const flee=d<.524||(closing&&d<lead&&hypot(x+vx*ahead,z+vz*ahead)<.465)
  if(flee){
   const cost=q=>landingScore(q,visitor,vx,vz)
      +(speed<.56?.125*min(1.4,hypot(q.x-visitor.x,q.z-visitor.z)):0)
   let best=here
   let score=cost(best)
   for(const q of stops)if(q!==here){
    const value=cost(q)
    if(value>score+.019){best=q;score=value}
   }
   if(best!==here){leap(best,true);detour=best!==home}
   return
  }
  const dh=hypot(visitor.x-home.x,visitor.z-home.z)
  if(detour&&dh>1.085&&rest>.93&&speed<1.73){leap(home,false);detour=false;return}
  if(detour||rest<patience)return
  if(dh<.99||d<.875||speed>3.8)return
  if(here!==home)leap(home,false)
  else if(dh>(i?2.08:3.34))leap(stops[1],false)
 }
 return (dt,visitor,vx,vz,hand,answer)=>{
  t+=dt
  if(!trip)next(visitor,vx,vz)
  let air=0,load=0,stretch=0
  if(trip){
   const {from,dest,span,vz,yaw}=trip,age=trip.age+=dt
   const u=bound(age/span,0,1),s=u*span
   air=sin(PI*u);stretch=air*air
   load=soft(-.14,-.02,age)*(1-soft(0,.073,age))
   root.position.set(between(from.x,dest.x,u),from.y+s*(vz-GRAVITY*s*.5),between(from.z,dest.z,u))
   // A short backward spring is safer than spinning to face the trunk
   // and then spinning back before landing. Turn only while in the air.
   const mid=from.yaw+delta(dest.yaw-from.yaw)*soft(0,1,u)
   root.rotation.y=mid+bound(delta(yaw-(dest.yaw+from.yaw)*.5),-.608,.608)*stretch
   if(age>=span){
    here=dest;trip=null;rest=0
    root.position.set(here.x,here.y,here.z);root.rotation.y=here.yaw
    patience=here===home?(i?4.2:6.6)+.82*sin(t):1.81+.5*cos(t)
   }
  }else{
   rest+=dt
   load=soft(.007,.061,rest)*(1-soft(.061,.29,rest))
  }
  const x=root.position.x,z=root.position.z
  const d=hypot(visitor.x-x,visitor.z-z)
  const interest=soft(4.99,1.67,d)*soft(3.91,1.89,abs(visitor.y-root.position.y))
  curious+=(interest-curious)*(1-exp(-dt*5.79))
  const nearHand=soft(1.49,.514,hypot(hand.x-x,hand.y-root.position.y,hand.z-z))
  const greeting=max(nearHand*.91,answer*.66)*(1-soft(.37,.81,curious))
  const attention=max(curious,greeting)*(1-stretch)
  const clock=t+i*3.474
  const warm=soft(.38,.98,sin(clock*1.29))*(1-attention)
  pose(clock,{alert:.102+.813*attention,look:.578*sin(clock*1.37),
   crouch:(.23+.612*warm)*(1-.86*attention)+.619*load})
  if(stretch>.001){
   const spine=tail.parent,r=trip.yaw-root.rotation.y
   spine.rotation.z=-.137*sin(r)*stretch
   spine.rotation.x-=.183*cos(r)*stretch
  }else tail.parent.rotation.z=0
  tail.rotation.x+=.26*stretch+.094*load
  watch.copy(visitor)
  if(greeting>curious)watch.copy(hand)
  if(stretch>.001){
   facing.set(x+sin(trip.yaw),root.position.y+.28,z+cos(trip.yaw))
   watch.lerp(facing,stretch*.66)
  }
  parent.localToWorld(watch)
  wake(dt,watch,max(attention,.749*stretch),clock,stretch)
  const shelf=trip&&trip.age>trip.span*.5?trip.dest:here
  shade.visible=air<.155
  shade.position.set(shelf.x,shelf.y+.0023,shelf.z)
  shade.rotation.y=root.rotation.y;shade.material.opacity=soft(.155,0,air)
 }
}

export function sunningPair(T,bed,paths,reserve,hand){
 const pair=paths.map((stops,i)=>youngster(T,bed,stops,i,reserve))
 const fingertip=new T.Vector3(),last=new T.Vector3()
 let first=true
 return (dt,visitor,answer)=>{
  const h=bound(dt,0,.1)
  if(h<=0)return
  const dx=visitor.x-last.x,dz=visitor.z-last.z,k=!first&&hypot(dx,dz)<h*8.4?1/h:0
  first=false;last.copy(visitor)
  hand.localToWorld(fingertip.set(-.085,-1.025,.13));bed.worldToLocal(fingertip)
  for(const update of pair)update(h,visitor,dx*k,dz*k,fingertip,answer)
 }
}
