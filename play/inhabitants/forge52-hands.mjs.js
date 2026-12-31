// No task states are introduced here. Two walking shifts and the
// crane tender use the existing settlement bodies and delivery age.
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {person} from '../people.mjs.js'
import {ramparts52} from '../art/forge52-hall.mjs.js'
const {cos,sin,atan2,acos,min,max,PI,hypot}=Math
const clamp=x=>max(0,min(1,x)),ramp=x=>clamp(x)**2*(3-2*clamp(x))
const approach=(d,t)=>atan2(sin(t-d),cos(t-d))
export const lines52=[
 [[-18.655,-11.038],[-20.617,-8.588],[-25.213,-7.516],[-31.691,-8.231],[-39.661,-8.331],[-42.491,-9.322]],
 [[-8.695,-29.198],[-6.09,-28.86],[-2.571,-29.337],[.69,-30.731]]
]
function pannier(worker){
 const b=batch()
 b.beam([0,.086,-.282],[0,.532,-.307],.158,0x9b6940,11,.239)
 for(let j=0;j<6;j++){
  const y=.107+.079*j
  b.beam([0,y,-.282],[0,y+.021,-.282],.162+j*.017,0x4c3426,11)
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6
  b.ell(.142*cos(a),.531+.038*sin(i*4.16),-.299+.142*sin(a),.086,.067,.091,0x352e2a,5,3,a,.211)
 }
 for(const s of [-1,1]){
  b.beam([s*.13,.432,-.243],[s*.129,.369,.033],.017,0x805d38,5)
  b.beam([s*.129,.369,.033],[s*.124,.067,.131],.018,0x825736,5)
 }
 b.attach(worker.chest,new T.MeshLambertMaterial({vertexColors:true}),'背炭簍',true)
}
function errand(root,k,id){
 const points=lines52[id],end=points.at(-1),start=points[0],speed=id?.868:1.143
 const list=[]
 let L=0
 for(let j=1;j<points.length;j++){
  const [x,z]=points[j-1],[u,v]=points[j],l=hypot(u-x,v-z)
  list.push({x,z,dx:u-x,dz:v-z,a:L,b:L+l,l});L+=l
 }
 const pause=id?6.203:3.731
 let clock=id?7.17:5.27,actor,last=null,heading=0
 return (t,dt,p)=>{
  const u=(start[0]+end[0])*.5,v=(start[1]+end[1])*.5
  if(hypot(p.x-k.X-u,p.z-k.Z-v,p.y-89)>56){
   if(actor)actor.root.visible=false
   last=null;return
  }
  if(!actor){
   actor=person(T,root,false,id?5:2)
   actor.root.name=id?'炭場・洗衣人':'炭場・背炭工'
   if(!id)pannier(actor)
  }
  actor.root.visible=true
  const close=last&&hypot(p.x-k.X-last.x,p.z-k.Z-last.z,p.y-last.y)<1.57
  if(!close)clock+=dt
  const step=L/speed,phase=clock%(2*(pause+step)),back=phase>pause+step
  const leg=phase-(back?pause+step:0),wait=leg<pause
  const walk=clamp((leg-pause)/step)
  const dist=L*(back?1-walk:walk)
  let a=list.find(j=>j.b>=dist)||list.at(-1)
  const f=(dist-a.a)/a.l
  const x=a.x+a.dx*f,z=a.z+a.dz*f,y=k.ground(x,z)
  const heading0=wait?(id?PI:back?-1.735:-2.52):atan2(a.dx,a.dz)+(back?PI:0)
  heading=last?heading+approach(heading,heading0)*(1-Math.exp(-dt*8.71)):heading0
  const stride=last?hypot(last.x-x,last.z-z):0
  const task=ramp((leg-.622)*1.58)*(1-ramp((leg-pause+.671)*1.48))
  actor.root.position.set(x,y,z);actor.root.rotation.y=heading
  actor.animate(t,stride,close?.69:0,false,id?task:.526*task)
  last={x,y,z}
 }
}
// A fixed-length two-segment arm rides the rotating handle. The
// crank runs backwards on payout and stops with the hook stationary.
function craneHand(root,k){
 const x=68.618,z=-20.81,ground=k.ground(x,z),y=ground+1.153
 const metal=new T.MeshLambertMaterial({vertexColors:true})
 const wheel=batch()
 wheel.beam([0,0,.751],[0,.151,.801],.036,0x483f39,7)
 wheel.beam([0,.151,.781],[0,.151,.967],.031,0x795237,8)
 const bar=wheel.attach(root,metal,'運坯・手搖曲柄',true)
 bar.position.set(x,y,z)
 let man
 return (t,p,age)=>{
  const cycle=(a,b)=>ramp((age-a)/b)
  bar.visible=hypot(p.x-k.X-x,p.z-k.Z-z,p.y-y)<98
  bar.rotation.z=2*PI*(cycle(12.665,2.121)*-2+cycle(14.9,2.134)*2+cycle(17.22,3.792)*3-cycle(21.267,1.983)*2+cycle(23.665,2.127)*2-cycle(26.089,3.775)*3)
  if(hypot(p.x-k.X-x,p.z-k.Z-z,p.y-y)>47){
   if(man)man.root.visible=false
   return
  }
  if(!man){
   man=person(T,root,false,6)
   man.root.name='炭場・河埠吊運工'
   const u=x+.324,v=z+.887-man.arms[0].arm.position.x
   man.root.position.set(u,k.ground(u,v),v);man.root.rotation.y=-PI/2
  }
  man.root.visible=true
  man.animate(t,0,0,true)
  const {chest,arms,head}=man,{arm,elbow}=arms[0]
  chest.position.set(0,.866,0);chest.rotation.set(0,0,0)
  head.rotation.y=.487+.213*sin(t*.866)
  const forward=.324+.151*sin(bar.rotation.z)
  const down=man.root.position.y+.866+arm.position.y-y-.151*cos(bar.rotation.z)
  const a=.249,b=.268,l=(forward*forward+down*down-a*a-b*b)/(2*a*b)
  const bend=-acos(max(-1,min(1,l)))
  arm.rotation.set(-atan2(forward,down)-atan2(b*sin(bend),a+b*cos(bend)),0,0)
  elbow.rotation.set(bend,0,0)
 }
}
function lookout(root,k){
 const [x,z,a]=ramparts52[1],y=max(104,k.ground(x,z)+15.71)+1.487
 let guard,last
 return (t,p,age)=>{
  if(hypot(p.x-k.X-x,p.z-k.Z-z,p.y-y)>67){
   if(guard)guard.root.visible=false
   last=null;return
  }
  if(!guard){
   guard=person(T,root,false,1)
   guard.root.name='炭場・北門當值'
  }
  guard.root.visible=true
  const phase=t*.147,walk=cos(phase)
  const u=7.11*sin(phase),v=1.891
  guard.root.position.set(x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a))
  guard.root.rotation.y=a+1.48*Math.tanh(4.2*walk)
  guard.animate(t,last==null?0:Math.abs(u-last),ramp(age-3)*(1-ramp(age-4.93)))
  last=u
 }
}
export function villageHands(root,k){
 let last
 const coal=errand(root,k,0),linen=errand(root,k,1)
 const lift=craneHand(root,k),watch=lookout(root,k)
 return (t,p,age)=>{
  const dt=last==null?0:min(.104,max(0,t-last));last=t
  coal(t,dt,p);linen(t,dt,p);lift(t,p,age);watch(t,p,age)
 }
}

