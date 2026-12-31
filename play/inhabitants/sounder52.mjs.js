// Ordinary adult Boar mesh from the private references. The northern
// bank bends around old roots and lets the sounder walk alongside
// the elder. The litter has its own trail beyond the gap to the south.
import * as T from '../vendor/three.module.min.js'
import {height,waterY,landscapeCollision} from '../atlas.mjs.js'
import {herdAnimal} from '../art/herd.mjs.js'
import {fitKin52} from './kin52-pelt.mjs.js'
import {groundLip} from './kin52.mjs.js'
import {stand,gait,seat} from './kin52-footing.mjs.js'
const {PI,sin,cos,hypot,abs,min,max,atan2,exp,sqrt}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const toward=(x,y,step)=>x+clamp(y-x,-step,step)
const turn=x=>atan2(sin(x),cos(x))
const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const profiles=[
 // scale, lower and upper station, drift, pace, stagger
 [1.421,7.447,12.49, .198,1.339,0],
 [1.224,3.756,8.836,-.266,1.176,.879],
 [1.337, .138,5.189,.287,1.244,1.983]
]
const path52=[[5975.28,2614.334],[5976.383,2615.59],[5978.524,2616.581],[5979.597,2618.341],[5980.663,2620.072],[5982.107,2621.073],[5983.779,2621.931],[5985.572,2622.7]]
const lane=new T.CatmullRomCurve3(path52.map(([x,z])=>new T.Vector3(x,0,z)))
const project=(m,d)=>{
 const u=clamp(d/profiles[0][2],0,1)
 const p=lane.getPointAt(u),s=lane.getTangentAt(u)
 const w=m.side*sin(.83+d*.433)
 return {x:p.x+s.z*w,z:p.z-s.x*w,a:atan2(s.x,s.z)+.433*m.side*cos(.83+d*.433)}
}
// Ground sweeps and moving bodies must be tested separately. In particular
// landscapeCollision excludes the callback that returns this same group.
const pads=[[-.507,.326],[.067,.379],[.513,.333],[1.014,.167]]
function passable(m,d,a,p,kin,elder){
 const q=project(m,d),k=m.size,C=cos(a),S=sin(a),Y=height(q.x,q.z)
 for(const [z,r] of pads){
  const x=q.x+k*z*S,v=q.z+k*z*C,y=height(x,v),R=r*k+.031
  if(y<=waterY(x,v)+.159||abs(Y-y)>.273*k||landscapeCollision(x,y+.096,v,R,k*1.077))return false
  if(hypot(x-p.x,v-p.z)<R+.697||kin.contact(x,y+.124,v,R+.129,k*1.08))return false
  if(elder?.active){
   const u=elder.m.root.position,c=cos(elder.m.angle),s=sin(elder.m.angle)
   const X=x-u.x,V=v-u.z,t=X*s+V*c
   if(hypot(X*c-V*s,t-clamp(t,-1.871,1.89))<2.071+R)return false
   for(const h of elder.m.head)if(hypot(x-h.at.x,v-h.at.z)<h.r+R+.209)return false
  }
 }
 return true
}
const muzzle=[[.678,.744,.209],[.517,1.07,.149]]
function make(scene,i){
 const [size,low,high,side,speed,delay]=profiles[i]
 const m={...herdAnimal(scene,false,false,size,37+i),size,low,high,side,cruise:speed,delay,
  slot:i,index:0,deer:false,slowBeat:.739}
 fitKin52(m)
 // All three share the adult geometry. Keep opacity and tint local to
 // each skeleton, including when the family is still on the trail.
 const material=m.mesh.material.clone()
 material.onBeforeCompile=m.mesh.material.onBeforeCompile
 material.customProgramCacheKey=m.mesh.material.customProgramCacheKey
 material.color.setRGB(...[[.789,.862,.91],[1.134,.952,.754],[.736,.789,.793]][i])
 material.alphaHash=true
 m.mesh.material=material
 m.mesh.castShadow=false
 m.root.name='豬徑・同行'+(i+1)
 m.face=muzzle.map(([Y,Z,r])=>({bind:new T.Vector3(0,Y,Z).sub(m.joints.Poll.userData.rest),at:new T.Vector3(),radius:size*r}))
 init(m)
 return m
}
function init(m){
 const q=project(m,m.low)
 m.d=m.low;m.speed=m.swing=m.watch=m.gaze=m.opacity=m.hold=0
 m.active=m.root.visible=false
 m.angle=m.root.rotation.y=q.a
 m.root.position.set(q.x,height(q.x,q.z),q.z)
 stand(m)
 m.step=.237*m.slot
}
function pose(m,t){
 const s=t+2.214*m.slot
 m.pose(s,m.watch,m.swing,m.step,m.gaze,true)
 seat(m)
 const {Poll,Neck,Mandible,Brush,EarL,EarR}=m.joints
 const feed=(1-m.watch)*(1-m.swing)
 // Scent, shoulder and bristle responses are deliberately not in phase.
 Poll.rotation.y+=.17*feed*sin(2.158*s)
 Poll.rotation.x+=.039*feed*cos(3.84*s)
 Neck.rotation.x+=.024*feed
 Mandible.rotation.set(.066*feed*(.531+.469*sin(s*7.762)),.011*cos(5.133*s),0)
 Brush.rotation.y+=.113*cos(s*4.047)
 EarL.rotation.y+=m.watch*.21
 EarR.rotation.z+=.111*sin(s*3.423)
 groundLip(m)
 for(const h of m.face){
  h.at.copy(h.bind).applyQuaternion(Poll.quaternion).add(Poll.position)
  h.at.applyQuaternion(Neck.quaternion).add(Neck.position).add(m.joints.Chest.position)
  h.at.applyQuaternion(m.root.quaternion).multiplyScalar(m.size).add(m.root.position)
 }
}
function march(m,idx,all,dt,clock,age,p,kin,chief,dir,boost){
 const q=m.root.position,D=hypot(q.x-p.x,q.z-p.z)
 const neighbor=all[idx-dir]
 const first=!neighbor
 const onDuty=age>(dir>0?m.delay:1.983-m.delay)
 const gap=(first?20:dir*(neighbor.d-m.d))
 const target=dir>0?m.high:m.low
 const left=(target-m.d)*dir
 // No follower pushes the one ahead of it. If the visitor waits on
 // the track the leader yields, then checks the way before starting.
 const sentry=D<(boost?6.4:3.98),go=onDuty&&left>.015
 m.hold=sentry?.63:max(0,m.hold-dt)
 const aim=project(m,m.d).a+(dir<0?PI:0)
 const a=m.angle+clamp(turn(aim-m.angle),-dt*.98,dt*.98)
 const az=onDuty?a:m.angle
 const stride=go&&abs(turn(aim-az))<.346&&!m.hold
 const targetSpeed=stride?min(m.cruise*(1+.078*sin(clock*1.676+idx)),sqrt(2*1.469*left),max(0,(gap-3.134)*2.416)):0
 m.speed=toward(m.speed,targetSpeed,dt*(targetSpeed>m.speed?1.038:1.639))
 const d=m.d+dir*min(max(0,left),onDuty&&abs(turn(aim-az))<.49?dt*m.speed:0,max(0,gap-3.009))
 const moving=d!==m.d||abs(az-m.angle)>1.e-8
 const free=!moving||passable(m,d,az,p,kin,chief)
 let dx=0,dz=0,da=0
 if(moving&&free){
  const to=project(m,d)
  dx=to.x-q.x;dz=to.z-q.z;da=az-m.angle
  q.set(to.x,height(to.x,to.z),to.z)
  m.d=d;m.angle=m.root.rotation.y=az
 }else if(!free)m.speed=0
 gait(m,dt,dx,dz,da)
 const attentive=go||sentry||!free||abs(turn(aim-az))>.336||cos(.836*clock+idx*1.785)>.579
 m.swing=toward(m.swing,m.pace,dt*2.93)
 m.watch+=((attentive?1:.064)-m.watch)*(1-exp(-dt*3.87))
 const other=chief?.m?.root.position||q
 const leader=neighbor?.root.position||other
 const look=D<7.5?p:leader
 const glance=turn(atan2(look.x-q.x,look.z-q.z)-m.angle)
 m.gaze+=(clamp(glance,-.59,.59)*(1-.638*m.swing)-m.gaze)*(1-exp(-dt*3.51))
 m.act=m.swing>.109?'walk':m.hold||!free?'yield':m.watch>.36?'scent':'root'
 pose(m,clock)
}
export function sounder52(scene,kin){
 const all=[]
 let dir=0,age=0,clock=0,fade=0,turned=false
 const reset=()=>{
  for(const m of all)init(m)
  dir=age=clock=fade=0;turned=false
 }
 function update(dt,p,foot,boost,chief){
  const horizontal=hypot(p.x-5981,p.z-2621)
  const close=foot&&abs(p.y-180)<13
  const expected=close?smooth((49-horizontal)/12):0
  fade=toward(fade,expected,dt*(expected>fade?1.87:1.94))
  if(!close||horizontal>58){
   for(const m of all)m.active=m.root.visible=false
   if(horizontal>143&&clock)reset()
   return
  }
  // Wake one at a time behind the far vegetation. Pausing on a menu or
  // lowering the camera at the lip never synchronises the three walkers.
  if(all.length<3)all.push(make(scene,all.length))
  if(all.length<3||fade<=.001)return
  if(!all[0].active&&all.some(m=>hypot(p.x-m.root.position.x,p.z-m.root.position.z)<1.27*m.size+.513)){
   fade=0;return
  }
  clock+=dt
  if(horizontal<27.42&&!turned&&chief?.attentive>.544){
   dir=1;age=0;turned=true
  }else if(horizontal>32.868&&turned){
   dir=-1;age=0;turned=false
  }
  if(dir)age+=dt
  for(let k=0;k<all.length;k++){
   const idx=dir<0?all.length-1-k:k,m=all[idx]
   m.opacity=fade;m.active=true
   march(m,idx,all,dt,clock,age,p,kin,chief,dir||1,boost)
   m.mesh.material.opacity=fade
   m.mesh.castShadow=horizontal<26&&fade>.93
  }
 }
 function draw(p,foot){
  for(const m of all)m.root.visible=foot&&m.active&&fade>.001
 }
 function contact(x,y,z,r,h){
  if(x<5972-r||x>5989+r||z<2611-r||z>2626+r||fade<.25)return false
  for(const m of all)if(m.active){
   const q=m.root.position
   if(y+h<=q.y||y>=q.y+m.size*1.197)continue
   const C=cos(m.angle),S=sin(m.angle),X=x-q.x,Z=z-q.z
   const t=X*S+Z*C
   if(hypot(X*C-Z*S,t-clamp(t,-.518*m.size,.559*m.size))<r+.374*m.size)return true
   for(const a of m.face)if(y<a.at.y+a.radius&&y+h>a.at.y-a.radius&&hypot(x-a.at.x,z-a.at.z)<r+a.radius)return true
  }
  return false
 }
 function info(){return all.filter(m=>m.root.visible).map(m=>({x:m.root.position.x,z:m.root.position.z,act:m.act,station:m.d}))}
 return {reset,update,draw,contact,info}
}
