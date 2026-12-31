// Garden companions share the same fur and wing meshes as the valley.
// The keeper's shoulders are actual animated torso joints in the supplied rig.
import {moss,tending} from './caretaker.mjs.js'
import {birdFlight} from '../art/flight.mjs.js'
import {brushTail} from '../dune/brush-tail.mjs.js'
import {soft} from '../art/anatomy.mjs.js'
import {sunningRoot,sunningPair,wakeful} from './sky-kin52.mjs.js'
const {sin,cos,PI,atan2,hypot,abs,min,max,exp}=Math
const clamp=(u,k)=>min(k,max(-k,u))
function reserve(o){
 o.traverse(p=>{
  if(p.geometry)p.geometry.userData.shared47=true
  if(p.material)p.material.userData.shared47=true
 })
}
export function rookery(T,gardener,bed,ground,duration){
 const torso=gardener.group.getObjectByName('胸腰 / 整體配重'),head=gardener.parts.head
 moss(T,torso)
 const flower=tending(T,bed,gardener,ground)
 const roost=brushTail(torso)
 roost.root.userData.subject104='狐松鼠'
 roost.root.scale.setScalar(.905);roost.root.position.set(-.514,2.956,-.01)
 roost.root.rotation.y=-.52;reserve(roost.root)
 const birds=[0,1].map((_,i)=>{
  const b=birdFlight(bed);b.o.scale.set(.346,.43,.341)
  const feet=b.o.children[2]
  feet.geometry.computeBoundingBox()
  b.sole=-(feet.geometry.boundingBox.min.y+feet.position.y)*b.o.scale.y
  reserve(b.o);b.o.name=i?'穿過花叢的白鳥':'右肩棲鳥'
  return b
 })
 const floor=(x,z)=>{const h=ground(x,z);return Number.isFinite(h)&&abs(h)<.56?h:0}
 const perch=[-2.667,.431+floor(-2.667,.172),.172]
 const paths=sunningRoot(T,bed,floor,perch)
 const hand=torso.getObjectByName('左臂曲節 3').children.find(n=>n.isMesh)
 const pair=sunningPair(T,bed,paths,reserve,hand)
 const visitor=new T.Vector3(),roostEye=new T.Vector3(),attend=wakeful(T,roost)
 let elapsed=0,look=0,greet=-60,yaw=.012,tilt=.009,roll=.008
 const shoulder=new T.Vector3(),target=new T.Vector3(),foot=new T.Vector3()
 const roostAngle=new T.Quaternion(),arm=[0,1,2,3].map(i=>torso.getObjectByName('右臂曲節 '+i))
 const tray=[.348,.546,.633,.734],reach=[.073,.089,.1,.103],open=[.025,.092,.108,.437]
 function salute(age){
  // The unoccupied arm rises from the shoulder first. The hand follows,
  // opens out to the side (clear of the visitor) and lingers on return.
  if(age<.07||age>4.58)return
  for(let j=0;j<arm.length;j++){
   const a=age-.128*j
   const w=soft(.073,.981,a)*soft(4.177,2.729,a)
   const wave=soft(.809,1.223,a)*soft(3.157,2.269,a)*sin((a-.872)*4.96)
   const r=arm[j].rotation
   r.z+=w*tray[j]+wave*(j===3?.225:j===2?.059:0)
   r.x-=w*reach[j]+wave*.041
   r.y+=w*open[j]+wave*(j===3?.231:.021)
  }
 }
 const query=([x,y,z])=>Math.abs(y-bed.position.y)<1.92&&hypot(x-bed.position.x,z-bed.position.z)<6.53
 let subject=null,seeFlower=false,visited=false
 const observe=()=>elapsed>7.047&&visited&&!seeFlower
 function focus(p,target){
  const [x,y,z]=p
  bed.updateMatrix();foot.copy(target).applyMatrix4(bed.matrix)
  const dx=foot.x-x,dz=foot.z-z
  return {yaw:atan2(dx,dz),pitch:-atan2(foot.y-(y+1.64),hypot(dx,dz))}
 }
 function hello(p){
  subject=null
  if(!query(p))return null
  const [x,y,z]=p
  if(observe()){
   seeFlower=true;subject=focus(p,flower.bud.position)
   return '園丁彎下身，扶起路邊的小花'
  }
  visited=true;seeFlower=false
  if(elapsed-greet>4.88)greet=elapsed
  // Keep both the raised hand and the face inside the greeting. Fade
  // the lateral lead at arm's reach, and when behind the keeper.
  const lead=soft(1.64,3.55,hypot(x-bed.position.x,z-bed.position.z))*soft(.07,1.12,z-bed.position.z)
  const dx=bed.position.x+.12+lead*1.069-x,dz=bed.position.z+.766-lead*.392-z
  subject={yaw:atan2(dx,dz),pitch:-atan2(bed.position.y+2.262-(y+1.64),hypot(dx,dz))}
  return '園丁抬起頭，肩上的小鳥飛了起來'
 }
 function tick(dt,t,p,d){
  if(d>27)return
  if(d<16)elapsed+=dt
  const age=elapsed-greet
  // Keep the original planted steps. Once the keeper reaches its flowers
  // let the upper body settle in and out of a slow watering bend.
  const motion=min(duration,elapsed)-max(0,1-cos(.438*max(0,elapsed-duration)))*1.994
  const follow=soft(6.41,4.09,d)*soft(11.3,13.1,elapsed)*soft(.23,.81,sin(t*.383))
  const answer=soft(0,.77,age)*soft(5.06,3.53,age)
  const engage=max(answer,follow)
  look+=(engage-look)*(1-exp(-dt*4.15))
  if(d<16){
   gardener.pose(motion)
   salute(age)
   flower.tick(t)
   const {x:rx,y:ry,z:rz}=head.rotation
   const a=bed.rotation.y,u=p[0]-bed.position.x,v=p[2]-bed.position.z
   const forward=cos(a)*v+sin(a)*u-.91,side=cos(a)*u-sin(a)*v
   const eye=clamp(atan2(side,forward),1.042),dip=clamp(atan2(1.622,hypot(side,forward)),.545)
   const r=1-exp(-dt*5.13)
   yaw+=r*(ry+(eye-ry)*look-yaw)
   tilt+=r*(rx+(dip-rx)*look+.091*answer*max(0,sin(3.39*age))*soft(2.6,1.38,age)-tilt)
   roll+=r*(rz+.09*look-roll)
   const hold=flower.read().pressure*(1-look)
   head.rotation.set(tilt+.122*hold,yaw-.155*hold,roll,'YXZ')
  }
  roost.pose(t,{alert:.28+.72*look,look:.53*sin(1.62*t),crouch:.71-.44*look})
  // Visitor, paw anchors and hand all use the same moving frame.
  if(d<16){
   const ca=cos(bed.rotation.y),sa=sin(bed.rotation.y)
   const x=p[0]-bed.position.x,z=p[2]-bed.position.z
   visitor.set(ca*x-sa*z,p[1]+1.64-bed.position.y,ca*z+sa*x)
   pair(dt,visitor,answer)
   bed.localToWorld(roostEye.copy(visitor))
   attend(dt,roostEye,max(.97*look,soft(6.63,2.34,d)),t)
  }
  // Work in the garden's local coordinates even as the chest rotates.
  torso.localToWorld(shoulder.set(.515,2.941+birds[0].sole,-.013));bed.worldToLocal(shoulder)
  for(let i=0;i<2;i++){
   const {o,pose}=birds[i],flight=i===0?age:t%17-10.31
   const u=soft(.065,4.549,flight)
   const wing=soft(.023,.446,flight)*soft(4.53,4.023,flight)
   const a=PI*u,s=sin(a),c=cos(a),dir=i?-1:1
   if(i===0)foot.copy(shoulder)
   else foot.set(perch[0],perch[1]+.109,perch[2])
   // Both arcs stay on the free side of the shoulder. On the old
   // circle the returning bird cut directly through the head at u=.965.
   const side=dir*3.216*s,high=(i?1.812:2.694)*s
   const rear=-2.614*s*s*c-1.743*s*s
   target.set(foot.x+side,foot.y+high,foot.z+rear)
   o.position.copy(target)
   const dx=dir*3.216*c,dz=-2.614*(2*s*c*c-s*s*s)-3.486*s*c
   const heading=atan2(dx,dz),rest=i?1.18:.51
   const facing=rest+wing*atan2(sin(heading-rest),cos(heading-rest))
   o.rotation.set(-.192*wing*c,facing,-dir*wing*s*.381,'YXZ')
   if(!i&&wing<1){
    roostAngle.copy(o.quaternion).premultiply(torso.quaternion)
    o.quaternion.slerp(roostAngle,1-wing)
   }
   pose(t*(i?19:23),wing,.18*wing,.34*sin(t*.7+i))
  }

 }
 return {tick,query,hello,subject:()=>subject,
  hint:()=>observe()?'E 看園丁扶花':'E 向園丁打招呼',
  read:()=>({watching:seeFlower,...flower.read()})}
}
