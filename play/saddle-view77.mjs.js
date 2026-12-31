// Shared by the field aeroplanes and the two animal saddles. The pilot
// and the eye hang off the real seat. The orbit never steers the mount.
import * as T from './vendor/three.module.min.js'
import {height,waterY,landscapeCollision,clamp} from './atlas.mjs.js'
const {sin,cos,max,min,abs,exp}=Math
export function saddleView(scene){
 const root=new T.Group(),origin=new T.Vector3(),aim=new T.Vector3(),ray=new T.Vector3()
 const cockpitLook=new T.Euler(0,0,0,'YXZ')
 root.name='旅行者・隨行座';root.visible=false;scene.add(root)
 const legacy={visible:false}
 const limbs=[-1,1].map(s=>{
  const hand=new T.Object3D();root.add(hand)
  return {hand,s}
 })
 let reach=0,cut=false,bounce=0,reset=true,hint=''
 function clear(){
  root.visible=false;cut=false;reset=true;reach=0;hint=''
 }
 function update(dt,service,air,fern,camera,lens,az,el,zoom,fp,time,still,alpha=1){
  const fr=service.frame(time,alpha),s=fr.pose??service.state,{eye,radius,seat}=fr
  hint=fr.hint
  seat.getWorldPosition(root.position);seat.getWorldQuaternion(root.quaternion)
  root.visible=true;root.translateY(-.49)
  const grip89=air&&seat.userData.grip89
  for(const {s:side,hand} of limbs){
   if(grip89)hand.position.set(side*(grip89.x??.144),.49+grip89.y+.017,grip89.z-.036)
   else hand.position.set(side*(air?.148:.16),air?.779:.60,air?.424:.296)
  }
  root.updateWorldMatrix(true,true)
  const speed=min(1,abs(s.v)/(air?25:6.2)),yaw=s.yaw+az
  // Dampen gait displacement for the camera alone. Feet, seat and hands
  // stay mechanically coupled even with reduced motion on.
  // A climbing aircraft has no footfalls. A vertical lag that repeatedly
  // crosses the gait reset threshold jerks the camera relative to the seat.
  if(air||reset||abs(bounce-eye.y)>.52)bounce=eye.y
  else bounce+=(eye.y-bounce)*(1-exp(-dt*(still?6:13)))
  const wing=!!grip89?.standing
  origin.set(eye.x,bounce-(wing?.394:air?.52:.421),eye.z)
  ray.set(-sin(yaw)*cos(el),sin(el),-cos(yaw)*cos(el))
  let len=radius*clamp(zoom,.56,2.3)
  if(!air&&!fp){
   for(let d=.35;d<len;d+=.175){
    aim.copy(origin).addScaledVector(ray,d)
    if(landscapeCollision(aim.x,aim.y-.088,aim.z,.103,.19)||
       aim.y<max(height(aim.x,aim.z),waterY(aim.x,aim.z))+.17){
     len=max(.01,d-.16);break
    }
   }
  }
  reach=reset?len:min(len,reach+(len-reach)*(1-exp(-dt*10)))
  cut=!air&&reach<(cut?1.49:1.18)
  const inside=fp||cut
  lens(inside?(wing?78:72):air?58:55,inside?.041:.089,19000)
  if(inside){
   const tilt=clamp(fr.cockpit?el-.267-s.pitch:el+(wing?.123:0)-(air?s.pitch*.75:.025),-1.09,1.38)
   camera.position.copy(eye)
   camera.position.y=.23*eye.y+.77*bounce
   aim.set(sin(yaw)*cos(tilt),-sin(tilt),cos(yaw)*cos(tilt)).add(camera.position)
  }else{
   camera.position.copy(origin).addScaledVector(ray,reach)
   const {x,z}=camera.position
   camera.position.y=max(camera.position.y,height(x,z)+.17,waterY(x,z)+.17)
   aim.copy(origin)
  }
  if(inside&&fr.cockpit&&!still){
   // Look relative to the seat so banking and free look never slide the
   // panel across the frame. In reduced motion keep the horizon level.
   camera.quaternion.setFromEuler(cockpitLook.set(clamp(.267-el,-1.38,1.09),Math.PI+az,0)).premultiply(root.quaternion)
  }else{
   camera.lookAt(aim)
   if(air&&!still)camera.rotateZ(-s.bank*(inside?.5:.085))
  }
  fern.vehicle({grip89,wing,float:fr.float??0,parent:root,legacy,limbs,seat:true,straddle:!air,flight:air,eye:inside,
   time,u:1,bank:s.bank,speed,tilt:(air?.095:.15)+.093*speed})
  reset=false
 }
 return {clear,update,get hint(){return hint},get forced(){return cut}}
}
