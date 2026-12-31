// The same tailored residents and animated fingers as the harbour. Work
// surfaces and hand targets are measured in metres in the worker's frame.
import * as T from '../vendor/three.module.min.js'
import {person} from '../people.mjs.js'
import {batch,tau} from '../sculpt.mjs.js'
import {cutters} from '../art/tailoring.mjs.js'
import {haloes} from '../art/lamplight.mjs.js'
const {sin,cos,atan2,abs,min,max,PI,exp,hypot,sqrt}=Math
const ease=v=>{v=min(1,max(0,v));return v*v*(3-2*v)}
const pulse=(age,span)=>ease(age/.48)*ease((span-age)/.65)
const turn=(angle,maxTurn)=>min(maxTurn,max(-maxTurn,atan2(sin(angle),cos(angle))))
const down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0)
const gold=0xd99d43,cedar=0x884929,ink=0x35282a,lacquer=0xaa3928,linen=0xf4deb0,teal=0x2d6c6a
// Solve both arm segments, with an outward elbow pole. The shaft of the
// pestle passes through the grip morph's local axis. Never scale a limb.
function armsOf(actor){
 const q=new T.Quaternion(),base=new T.Vector3(),d=new T.Vector3(),bend=new T.Vector3()
 const a=new T.Vector3(),b=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),axes=new T.Matrix4()
 return (i,across,height,forward,shaft=null)=>{
  const {s,arm,elbow,palm}=actor.arms[i],c=actor.chest
  base.copy(arm.position).applyQuaternion(c.quaternion).add(c.position)
  d.set(across,height,forward).sub(base)
  const r=max(.035,min(.51699,d.length())),u=-elbow.position.y,v=.268
  const reach=(u*u-v*v+r*r)/(2*r)
  d.normalize()
  bend.set(.61*s,-.95,-.43);bend.addScaledVector(d,-bend.dot(d)).normalize()
  a.copy(d).multiplyScalar(reach).addScaledVector(bend,sqrt(max(0,u*u-reach*reach)))
  b.copy(d).multiplyScalar(r).sub(a).normalize()
  q.setFromUnitVectors(down,a.normalize())
  arm.quaternion.copy(c.quaternion).invert().multiply(q)
  elbow.quaternion.copy(q).invert()
  if(shaft){
   const k=b.dot(shaft)
   y.copy(b).negate();z.copy(shaft).addScaledVector(b,-k).normalize();x.crossVectors(y,z)
   q.setFromRotationMatrix(axes.makeBasis(x,y,z))
   palm(0,0,0,Math.asin(min(1,max(-1,k))),1)
  }else{
   q.setFromUnitVectors(down,b)
   palm(.4,0,.19,0,0)
  }
  elbow.quaternion.multiply(q)
 }
}
function duty(parent,role,name,x,y,z){
 const actor=person(T,parent,role===0,role)
 const {root,chest}=actor
 root.name=name;root.position.set(x,y,z);root.rotation.y=role===6?-PI/2:PI/2
 if(actor.tool)actor.tool.removeFromParent()
 const b=batch(),{sweep,seam}=cutters(b)
 if(role===6){
  sweep([[0,.012,0,.169,.141],[0,.021,0,.181,.151],[0,.079,0,.18,.15],[0,.087,0,.173,.14]],teal,24,1,.91,.029)
  for(const h of [.025,.07])sweep([[0,h,0,.182,.152],[0,h+.005,0,.182,.152]],gold,24,1,.91)
  sweep([[.11,-.26,.185,.045,.009],[.12,-.256,.183,.059,.012],[.117,-.162,.178,.054,.012],[.112,-.02,.15,.051,.012],[.113,.07,.131,.045,.012]],linen,16,2,.43,.129)
  for(const h of [-.24,-.228])seam([[.066,h,.19],[.118,h,.199],[.168,h,.19]],.003,teal)
 }
 const px=role===6?.064:0,py=role===6?.252:.213,pz=role===6?.134:.168
 b.beam([px,py,pz-.009],[px,py,pz+.01],.035,gold,24)
 b.beam([px,py,pz+.01],[px,py,pz+.013],.03,role===4?teal:lacquer,24)
 for(const i of [-1,0,1])seam([[px+i*.011,py-.014,pz+.015],[px+i*.011-.004,py,pz+.015],[px+i*.011+.003,py+.015,pz+.015]],.0019,linen)
 b.attach(chest,actor.eyes.material,'湯守・三縷泉煙紋')
 const hands=armsOf(actor)
 function pose(t,p,distance,nod,look){
  actor.animate(t,distance)
  const lean=sin(1.72*t)
  chest.rotation.x=.031+.009*lean+nod
  chest.rotation.y*=.32
  const bearing=atan2(p.x-root.position.x,p.z-root.position.z)-root.rotation.y
  actor.head.rotation.y+=turn(bearing,.48)*look
  actor.head.rotation.x=.12+.05*lean+.57*nod-.08*look
 }
 return {root,pose,hands}
}
function counter(room,material){
 const {root,pose,hands}=duty(room,6,'湯番・核對松牌',8.34,.038,6.05)
 const b=batch(),{seam}=cutters(b)
 b.box(0,0,0,.349,.102,.023,cedar)
 b.box(0,0,.012,.297,.086,.006,0xcf9351)
 for(const s of [-1,1])b.box(.137*s,0,.016,.007,.095,.009,gold)
 for(const i of [-1,0,1]){
  const x=i*.082,h=i?.013:.026
  for(const s of [-1,1])seam([[x+s*.029,-.017,.021],[x+s*.012,.002,.021],[x,h,.021]],.004,teal)
  seam([[x,-.027,.021],[x,h,.021]],.003,ink)
 }
 const tag=b.attach(root,material,'松葉湯・印牌',true)
 let phase=0
 return (t,dt,p,night,a)=>{
  const guest=ease((5.8-hypot(p.x-7.28,p.z-6.05))/3.4)
  const offer=pulse(a.ticket,3.35),bow=pulse(a.served,1.9)
  phase+=dt*(night?.78:.47)
  const inspect=.5-.5*cos(phase)
  pose(t,p,0,.112*offer+.196*bow+.127*inspect*(1-guest),guest)
  const h=1.119+.068*offer+(.024+.059*(1-guest))*inspect+.006*sin(t*2.23),z=.292+.187*offer+.023*guest
  tag.position.set(0,h,z)
  tag.rotation.x=-.13-.29*(1-guest)*inspect
  for(let i=0;i<2;i++)hands(i,(2*i-1)*.19,h,z-.011)
  return offer>.01?'雙手遞松牌':bow>.01?'向浴客回禮':guest>.45?'迎客':night?'核對夜牌':'清點湯牌'
 }
}
function crock(b,x,y,z,r,h,body,liquid){
 const {sweep}=cutters(b)
 const line=(a,d)=>[x,y+a*h,z,r*d,r*d]
 sweep([line(0,.58),line(.15,.59),line(.39,.84),line(.91,1),line(1,.991),line(.996,.887),line(.67,.8)],body,24,2)
 sweep([line(.92,1.007),line(.974,1.009)],gold,24,1)
 b.beam([x,y+h*.744,z],[x,y+h*.781,z],r*.882,liquid,26)
}
function supper(room,material){
 const {root,pose,hands}=duty(room,0,'膳番・一汁二菜',-6.23,4.29,.98)
 const b=batch(),{sweep}=cutters(b)
 sweep([[0,-.012,0,.166,.112],[0,-.006,0,.182,.118],[0,.018,0,.189,.123],[0,.025,0,.187,.122],[0,.024,0,.179,.114],[0,.002,0,.173,.107]],lacquer,32,1,.4)
 b.box(0,-.005,0,.325,.013,.211,ink)
 crock(b,-.072,.002,-.01,.066,.067,teal,0xab5c22)
 crock(b,.054,.002,-.052,.044,.041,linen,0x576d33)
 crock(b,.084,.002,.043,.056,.049,0x526883,linen)
 b.ell(.082,.05,.043,.049,.021,.05,linen,14,7)
 for(let j=0;j<6;j++){
  const a=j*tau/6
  b.ell(-.072+.032*cos(a),.057,-.01+.022*sin(a),.011,.002,.004,j%2?0xa4ae43:linen,8,4,a)
 }
 for(let j=0;j<2;j++)b.beam([-.132,.026,.085+j*.009],[.132,.026,.085+j*.009],.0024,0xe9b26c,7,.004)
 const tray=b.attach(root,material,'漆盤・熱湯與白飯',true)
 const steam=haloes(tray,Array.from({length:9},()=>[-.072,.19,0,.28,.4,0xffebc8]),{value:.112},true)
 let u=0,dir=1,wait=1.15,speed=0,service=0
 const dx=.54,dz=1.87,path=hypot(dx,dz),heading=atan2(dx,dz)
 root.rotation.y=heading
 return (t,dt,p,night,a)=>{
  const called=a.meal<4.8
  if(called&&u<1&&dir<0){wait=0;dir=1}
  if(wait>0)wait-=dt
  if(wait<=0&&!called&&u===1&&dir>0)dir=-1
  if(wait<=0&&u===0&&dir<0)dir=1
  const serve=u===1&&dir>0
  const target=serve?PI/2:u===0&&dir<0?PI:heading+(dir<0?PI:0)
  const angle=turn(target-root.rotation.y,3.35*dt)
  root.rotation.y+=angle
  const remaining=path*(dir>0?1-u:u)
  const pace=(called?1.34:night?1.09:.89)*ease(remaining/.24+.22)*max(0,cos(target-root.rotation.y))**4
  speed+=((wait>0?0:pace)-speed)*(1-exp(-dt*7))
  const distance=min(remaining,speed*dt)
  if(remaining>0&&distance>=remaining){u=dir>0?1:0;wait=u?(night?2.7:4.2):(night?1.7:3.4);speed=0}
  else u+=dir*distance/path
  root.position.set(-6.23+dx*u,4.29,.98+dz*u)
  const offer=serve?ease(1-abs(turn(PI/2-root.rotation.y,PI))):0
  service+=(offer-service)*(1-exp(-dt*5.5))
  pose(t,p,distance,(.09+.104*pulse(a.meal,4.8))*service,service)
  const h=1.039-.094*service+.005*sin(t*2.13),z=.347+.105*service
  tray.position.set(0,h,z)
  for(let i=0;i<2;i++)hands(i,(i*2-1)*.202,h+.007,z-.013)
  for(let j=0;j<9;j++){
   const f=(t*.74+j*.313)%1,d=.119*sin(f*PI)
   steam.move(j,-.072+.025*sin(t*2+j*3.6)+f*f*.023,.069+f*.226,.018*cos(j*2.51),d,d*1.6)
  }
  steam.m.instanceMatrix.needsUpdate=true
  return service>.5?night?'奉上晚膳':'送出熱湯':dir>0?'端湯出膳':'回廚備膳'
 }
}
function apothecary(room,material){
 const {root,pose,hands}=duty(room,4,'茶番・臼邊理葉',-5.63,7.81,2.64)
 const b=batch(),cx=-.052,cz=.534
 crock(b,cx,.821,cz,.137,.135,0x63736c,0x687236)
 for(let j=0;j<14;j++){
  const a=j*tau/14
  b.ell(cx+.087*cos(a),.929,cz+.086*sin(a),.024,.005,.011,[0x909b51,0x475c38,0xac9853][j%3],8,4,-a+.48)
 }
 for(let i=0;i<3;i++){
  const x=.072+.036*i
  b.beam([x,.826,.626],[x+.039,.829,.725],.005,0x57622f)
  b.ell(x+.012,.83,.675,.019,.006,.057,i===1?0x586c2a:0x9e9c48,12,4,.48,.093)
 }
 b.attach(root,material,'青釉研缽・藥葉',true)
 const rod=batch(),{sweep}=cutters(rod)
 sweep([[0,-.004,0,.005,.005],[0,.01,0,.037,.037],[0,.046,0,.039,.039],[0,.11,0,.024,.024],
  [0,.189,0,.018,.018],[0,.313,0,.019,.019],[0,.359,0,.024,.024],[0,.368,0,.004,.004]],0xbc7d41,16,2,1,.039)
 sweep([[0,.322,0,.021,.021],[0,.344,0,.024,.024]],ink,14,1)
 const pestle=rod.attach(root,material,'木杵',true),shaft=new T.Vector3()
 let phase=.46
 return (t,dt,p,night,a)=>{
  const asked=pulse(a.herbs,4.7),pour=pulse(a.tea,2.93)
  const working=max(asked,ease((sin(t*.57)+(night?.12:.56))/.57))*(1-pour)
  phase+=dt*working*(night?3.12:4.02)
  const angle=phase,upstroke=.5-.5*cos(2*angle)
  pose(t,p,0,.19+.031*working*upstroke-.052*pour,pour)
  const dx=.04*cos(angle),dz=.046*sin(angle)
  pestle.position.set(cx+dx,.904+.022*upstroke+.034*pour,cz+dz)
  const x=-.157+.022*cos(angle),h=1.151+.019*upstroke+.046*pour,z=.473+.032*sin(angle)
  shaft.set(x,h,z).sub(pestle.position).normalize()
  pestle.quaternion.setFromUnitVectors(up,shaft)
  hands(0,x,h,z,shaft)
  hands(1,.084,.955+.002*sin(t*1.46),.495)
  return pour>.25?'停杵看茶色':working>.26?'研磨茶葉':night?'守著夜茶':'揀除葉梗'
 }
}
const activities=['ticket','served','meal','tea','herbs']
export function innStaff92(group){
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.56,metalness:.036})
 const shifts=[counter,supper,apothecary].map((create,i)=>{
  const room=new T.Group()
  room.name=['櫃臺值勤','食堂值勤','茶寮值勤'][i]
  group.add(room);room.visible=false
  return {room,create,run:null,state:null}
 })
 const age={},last={}
 for(const key of activities){age[key]=Infinity;last[key]=0}
 let t=0,night=false
 function tick(dt,p,dusk,activity={}){
  t+=dt
  if(dusk>.61)night=true
  else if(dusk<.44)night=false
  for(const key of activities){
   const v=Number(activity[key])||0
   age[key]=v>last[key]?0:age[key]+dt
   last[key]=v
  }
  // Keep the greeting visible from the stair. Avoid building, animating
  // or drawing both upstairs teams while the guest is still on the street.
  const inside=p.y>1.2&&p.z<25&&p.x<19&&p.x> -13
  const across=p.y>5.2&&p.z>7.61&&Math.abs(p.x-4)<7.6
  for(let i=0;i<shifts.length;i++){
   const item=shifts[i]
   item.room.visible=inside&&(across||(i===0?p.y<6.1:i===1?p.y>3.74&&p.y<8.55:p.y>7.2&&p.y<11.38))
   if(!item.room.visible){item.state=null;continue}
   if(!item.run)item.run=item.create(item.room,material)
   item.state=item.run(t,dt,p,night,age)
  }
 }
 return {tick,read:()=>({night,desk:shifts[0].state,supper:shifts[1].state,herbs:shifts[2].state})}
}
