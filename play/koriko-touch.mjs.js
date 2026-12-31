// Only the short voluntary greeting on the bakery rug owns a contact frame.
// The hand aims at the actual moving brow. No scene lookups or bone work when idle.
import {smooth} from './animal.mjs.js'
const {abs,sin,cos,hypot,max,min,sqrt}=Math
export function atTheCounter(T,cat){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion()
 const S=V(),E=V(),W=V(),pole=V(),dir=V(),tmp=V()
 const X=V(),Y=V(),Z=V(),skull=Q(),palm=Q(),goal=Q(),basis=new T.Matrix4()
 const finger=V().set(.001,-.135,.01),desired=V(),home=V(),hint=V()
 // The walk cycle only sets the components it animates. Restore the rest
 // before its next fixed step, including when a visit is interrupted.
 let posed=null,curl=0
 const qs=Q(),qe=Q(),qh=Q()
 function reset(){
  if(!posed)return
  posed.shoulder.quaternion.copy(qs)
  posed.elbow.quaternion.copy(qe)
  posed.hand.quaternion.copy(qh)
  posed.hand.morphTargetInfluences[0]=curl
  posed=null
 }
 const ready=()=>cat.nuzzle&&cat.active&&cat.state==='visit'&&cat.art.root.visible?cat.nuzzle:null
 function align(bone,from,to){
  const parent=bone.parent.getWorldQuaternion(goal).invert()
  tmp.subVectors(to,from).normalize().applyQuaternion(parent)
  dir.set(0,-1,0).applyQuaternion(bone.quaternion)
  goal.setFromUnitVectors(dir,tmp).multiply(bone.quaternion)
  bone.quaternion.copy(goal)
 }
 function arm(avatar,weight,stroke,lift,away){
  const {shoulder,elbow,hand}=avatar.rig.limbs[0]
  const head=cat.art.head
  head.getWorldQuaternion(skull)
  // The fingers brush back from the forehead between the ear bases.
  const angle=.55-.318*stroke,side=1.274,arc=.503+.07*stroke
  X.set(sin(side)*sin(arc),-cos(arc),cos(side)*sin(arc))
  Y.set(sin(side)*cos(arc),sin(arc),cos(side)*cos(arc))
  Z.crossVectors(X,Y)
  palm.setFromRotationMatrix(basis.makeBasis(X,Y,Z)).premultiply(skull)
  head.localToWorld(W.set(.022-.015*stroke+.22*lift,.0114+.115*cos(angle),-.006+.108*sin(angle)+.082*lift+.112*away))
  W.y+=.124*lift+.064*away
  // Interpolate the destination in space before solving. Blending just
  // the two joint angles sweeps the cuff through the face on a fast turn.
  shoulder.getWorldPosition(S)
  const a=elbow.position.length(),b=hand.position.length()
  const far=tmp.copy(W).sub(desired.copy(finger).applyQuaternion(palm)).distanceTo(S)
  const w=weight*(1-smooth(a+b+.03,a+b+.245,far))
  if(w<.001)return
  avatar.touch70?.(W,w)
  desired.copy(W)
  hand.localToWorld(home.copy(finger))
  palm.slerp(hand.getWorldQuaternion(goal),1-w)
  W.lerpVectors(home,desired,w).sub(tmp.copy(finger).applyQuaternion(palm))
  const dist=dir.subVectors(W,S).length(),d=min(a+b-.001,max(abs(a-b)+.002,dist))
  if(dist<.001)return
  dir.normalize();W.copy(S).addScaledVector(dir,d)
  // Keep the elbow below and to the outside of the glove with fixed bones.
  pole.set(-.69,-1,-.11).applyQuaternion(avatar.root.quaternion)
  hint.copy(elbow.getWorldPosition(tmp)).sub(S)
  hint.addScaledVector(dir,-hint.dot(dir)).normalize()
  pole.addScaledVector(dir,-pole.dot(dir)).normalize().lerp(hint,1-w).normalize()
  const u=(a*a-b*b+d*d)/(2*d)
  E.copy(S).addScaledVector(dir,u).addScaledVector(pole,sqrt(max(0,a*a-u*u)))
  posed=avatar.rig.limbs[0]
  qs.copy(shoulder.quaternion);qe.copy(elbow.quaternion);qh.copy(hand.quaternion)
  curl=hand.morphTargetInfluences[0]
  align(shoulder,S,E);align(elbow,E,W)
  hand.quaternion.copy(elbow.getWorldQuaternion(goal).invert().multiply(palm))
  hand.morphTargetInfluences[0]+=(.063-hand.morphTargetInfluences[0])*w
  return w
 }
 // The close-up already has the identical sleeve, forearm and gloves.
 // Keep the wrist on the same real-world point in both perspectives.
 function mirror(avatar,w){
  const source=avatar.rig.limbs[0],fore=avatar.fore
  const sleeve=fore.children[0],arm=sleeve.children[0],glove=arm.children[0]
  sleeve.position.lerp(fore.worldToLocal(source.shoulder.getWorldPosition(tmp)),w)
  sleeve.quaternion.slerp(fore.getWorldQuaternion(goal).invert().multiply(source.shoulder.getWorldQuaternion(skull)),w)
  arm.quaternion.slerp(source.elbow.quaternion,w)
  glove.quaternion.slerp(source.hand.quaternion,w)
  glove.morphTargetInfluences[0]=source.hand.morphTargetInfluences[0]
 }
 function stoopEye(camera,p,az,el,still){
  const a=ready()
  if(!a)return
  const dx=cat.x-p.x,dz=cat.z-p.z
  const ahead=(dx*sin(az)+dz*cos(az))/max(.01,hypot(dx,dz))
  if(a.look===null)a.look=smooth(.31,.87,ahead)*smooth(-.37,.16,el)
  if((ahead<.872||el<-.37)&&a.age>.24)a.released=true
  if(!still)camera.position.y-=.394*a.lean*a.look
 }
 function touch(avatar,first,camera){
  const a=ready()
  if(!a||!a.lean||first&&!avatar.fore.visible)return
  const p=avatar.root.position
  const dx=cat.x-p.x,dz=cat.z-p.z,r=hypot(dx,dz)
  const az=avatar.root.rotation.y,ahead=(dx*sin(az)+dz*cos(az))/max(.01,r)
  if(ahead<.84&&a.age>.31)a.released=true
  const facing=smooth(.285,.885,ahead)*(first?a.look:1)
  if(!avatar.rig||abs(p.y-cat.y)>.31)return
  const motion=facing*a.lean
  const w=motion*smooth(.214,.565,a.age)*(1-smooth(.904,1.199,r))*smooth(.58,.74,r)
  const lift=1-smooth(.561,.814,a.age)*(1-smooth(1.472,1.711,a.age))
  const away=(1-lift)*(1-smooth(.827,.997,ahead)*(1-smooth(.808,1.065,r))*smooth(.28,.99,a.cancel))
  if(w>0&&a.draw!==a.age){arm(avatar,w,a.sweep,lift,away);a.draw=a.age}
  if(first&&avatar.fore.visible)mirror(avatar,a.lean*(a.look??1)*(.27+.73*smooth(.06,.709,ahead)))
 }
 // Keep the backpack out of the short greeting in the shop. The existing
 // swept camera still owns the entire move. Never write to the player's aim.
 const view=[0,0],wrap=x=>Math.atan2(sin(x),cos(x))
 function petFrame(p,az,el){
  view[0]=az;view[1]=el
  const a=ready()
  if(!a||a.look!==null||!a.lean)return view
  if(!a.frame){
   const side=wrap(az-Math.atan2(cat.x-p.x,cat.z-p.z))
   const near=1-smooth(.335,.559,abs(side))
   a.frame={az,el,swing:near*min(.674,.507-side),lower:near*min(0,max(-.309,.015-el))}
  }
  const f=a.frame
  if(f.manual===undefined&&(abs(wrap(az-f.az))>.012||abs(el-f.el)>.012)){
   f.manual=a.age;f.blend=a.lean
  }
  const weight=f.manual===undefined?a.lean:min(a.lean,f.blend)*(1-smooth(0,.372,a.age-f.manual))
  view[0]+=f.swing*weight;view[1]+=f.lower*weight
  return view
 }
 return {stoopEye,touch,petFrame,reset}
}
