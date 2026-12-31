import * as T from './vendor/three.module.min.js'
import {height} from './atlas.mjs.js'
import {batch} from './sculpt.mjs.js'
import {horseclaw} from './dune/steeds.mjs.js'
import {crib} from './dune/paddock.mjs.js'
import {restingShadow} from './art/herd.mjs.js'
import {stand,gait,seat as plantHooves} from './inhabitants/kin52-footing.mjs.js'
const {sin,cos,hypot,abs,min,max,PI}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
const smooth=t=>t*t*(3-2*t)
export const stable={x:crib.x-2.28,z:crib.z+3.9,yaw:-2.94}
function anchor(parent,size){
 const seat=new T.Group()
 seat.name='旅人・鞍座接點';seat.scale.setScalar(1/size);parent.add(seat)
 return seat
}
// Sew the pad to the bird's moving keel, leaving the neck clear. It marks
// the riding bird without changing the two feeding birds in the enclosure.
function tack(torso){
 const b=batch(),leather=0x663e29,brass=0xffcf7c,linen=0xffe7bb
 const surface=(u,v,offset=0)=>{
  const a=(u-.5)*2.71,z=-.411+.545*v
  return [(.387+.012*offset)*sin(a),.117+.396*cos(a)+.025*v+.021*(1-Math.sin(v*PI))+.009*offset,z]
 }
 for(let i=0;i<24;i++)for(let j=0;j<12;j++){
  const pt=(a,b)=>surface((i+a)/24,(j+b)/12)
  const trim=i===0||i===23||j===0||j===11
  const c=trim?leather:i===2||i===21||j===2||j===9?linen:i<5||i>18?0xa74224:0x286660
  b.quad(pt(0,0),pt(1,0),pt(1,1),pt(0,1),c)
 }
 for(const u of [.07,.93]){
  for(const v of [.169,.836])b.ell(...surface(u,v,1),.026,.024,.024,brass,8,4)
  const a=surface(u,.5),s=u>.5?1:-1
  b.beam(a,[s*.371,-.072,-.127],.034,leather,7)
  b.beam([s*.371,-.072,-.127],[s*.266,-.232,-.127],.032,leather,6)
 }
 b.ell(0,.506,-.134,.244,.055,.221,leather,16,6)
 b.ell(0,.541,-.31,.203,.059,.052,0x8e532b,12,6)
 b.beam([-.15,.554,.049],[.15,.554,.049],.035,leather,9)
 b.attach(torso,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'鳥馬・織鞍與束帶',true)
}
export function stableBird(scene){
 const m=horseclaw(scene,true)
 m.root.name='鳥馬・驛前栗額'
 tack(m.torso)
 const shade=restingShadow(m.root,false)
 const seat=anchor(m.torso,1)
 seat.position.set(0,.556,-.133)
 const legs=[-1,1].map(side=>({side,offset:side>0?0:.5,x:0,y:0,z:0}))
 let phase=0,settle=0
 function reset(){
  const {x,z,yaw}=stable
  m.root.position.set(x,height(x,z),z);m.root.rotation.y=yaw
  phase=settle=0
  for(const l of legs){
   l.wx=x+.157*l.side*cos(yaw);l.wz=z-.157*l.side*sin(yaw)
   l.up=false;l.roll=0
  }
 }
 reset()
 function draw(q,dt,t,dx,dz,turn){
  const {x,z,yaw,y,lift,bank,pitch}=q,s=sin(yaw),c=cos(yaw)
  const stretch=hypot(dx,dz)+.41*abs(turn)
  const speed=dt?stretch/dt:0,pace=clamp(speed/6.2,0,1)
  const moving=speed>.018
  const stride=1.01+1.111*pace,stance=.606-.23*pace
  if(moving)settle=1
  const rate=moving?max(.84,speed/stride):1.74
  const delta=rate*dt
  if(settle>0){phase=(phase+delta)%1;settle=max(0,settle-delta)}
  for(const l of legs){
   const f=(phase+l.offset)%1,up=settle>0&&f>=stance
   if(up&&!l.up){l.x0=l.wx;l.z0=l.wz}
   let swing=0
   if(up||l.up){
    swing=up?(f-stance)/(1-stance):1
    const lead=delta?stance*.5/delta:0
    const a=yaw+clamp(turn*lead,-.45,.45)
    const x1=x+dx*lead+.157*l.side*cos(a)
    const z1=z+dz*lead-.157*l.side*sin(a)
    const u=smooth(swing)
    l.wx=l.x0+(x1-l.x0)*u;l.wz=l.z0+(z1-l.z0)*u
   }
   l.up=up
   const u=l.wx-x,v=l.wz-z
   l.x=u*c-v*s;l.z=u*s+v*c
   l.y=height(l.wx,l.wz)-y+.003+sin(PI*swing)*(.127+.098*pace)
   l.roll=sin(PI*2*swing)*.24
   if(lift>0){l.y+=.18*lift;l.z-=.23*lift}
  }
  const bounce=sin(phase*PI*2)**2
  const ridden={feet:legs,lean:pace*.094-pitch*.56,bank:bank*.7,look:q.look,
   bob:-.035*pace-.021*(1-pace)*bounce}
  m.root.position.set(x,y+lift,z);m.root.rotation.y=yaw
  m.pose(t,{travel:phase*1.03,interest:q.interest||0,ridden})
  shade((u,v)=>height(x+u*c+v*s,z-u*s+v*c)-y-lift)
 }
 return {m,root:m.root,seat,draw,reset,legs}
}
export function saddleDeer(h){
 const m=h.m,{root,joints}=m
 const seat=root.getObjectByName('旅人・鞍座接點')||anchor(root,m.size)
 const stride=m.stride
 // FL, FR, HL, HR. Stagger the hind push and opposite fore landing,
 // then let the leading forefoot release into a single suspension.
 // Interpolate angles on the short arc to avoid skipping a stance.
 for(const [i,l] of m.legs.entries())l.runPhase=[-.265,.587,1,-.134][i]-l.offset
 m.bound=0
 stand(m)
 function draw(q,dt,t,dx,dz,turn){
  const {x,y,z,yaw,lift}=q
  root.position.set(x,y,z);root.rotation.y=m.angle=yaw
  const run=smooth(clamp((q.v-1.96)/3.05,0,1))
  m.bound+=clamp(run-m.bound,-dt*2.57,dt*2.31)
  m.stride=stride+.42*min(1,abs(q.v)/4.2)+m.bound*1.07
  gait(m,dt,dx,dz,turn)
  m.pose(t,.89,m.pace,m.step,q.look,true)
  // Lower the withers as the forelegs take the load; unfold the
  // hindquarters into a single light bound instead of a double trot.
  const chest=joints.Chest,u=m.step,runWeight=m.bound*m.pace
  const arc=cos((u-.785)*2*PI),swing=sin((u-.304)*2*PI)
  chest.position.y+=runWeight*(.06*arc-.024*sin(4*PI*u))
  chest.rotation.x=-q.pitch*.63+runWeight*.109*swing
  chest.rotation.z=q.bank*.65+runWeight*.025*sin(2*PI*u)
  joints.Neck.rotation.x+=runWeight*(.071*sin((u-.36)*2*PI)+.054)
  joints.Poll.rotation.x-=runWeight*.086*swing
  joints.Brush.rotation.x-=runWeight*.19*cos((u-.855)*2*PI)
  plantHooves(m,true)
  // The already fitted RedRunner asset has a raised cantle and pommel.
  // Sit in the measured hollow between them, not on top of the pommel.
  seat.position.set(0,1.326,-.079).sub(chest.userData.rest).applyQuaternion(chest.quaternion).add(chest.position)
  seat.rotation.set(chest.rotation.x*.63,0,chest.rotation.z*.88,'YXZ')
  root.position.y+=lift
  if(lift>0){
   const shadow=root.children.find(o=>o.isMesh&&!o.isSkinnedMesh)
   if(shadow)shadow.position.y=-lift/m.size
  }else for(const node of root.children)if(node.isMesh&&!node.isSkinnedMesh)node.position.y=0
 }
 function release(){
  m.bound=0;m.stride=stride;m.speed=0;m.swing=0;m.alarm=.45;m.face=0
  joints.Chest.rotation.set(0,0,0)
  h.previous=null;h.wait=h.flight=h.reply=h.still=h.calm=0
  h.inSaddle=false;h.trust=4.5
  stand(m)
 }
 return {m,root,seat,draw,release}
}
