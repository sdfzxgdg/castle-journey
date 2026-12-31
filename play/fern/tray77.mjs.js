// The enamel dish lives in cabin metres. Both characters have the same
// upper/lower arm lengths in traveller bind space, but the shoulders and
// palm axes differ. Build both wrists from the same level dish.
import * as T from '../vendor/three.module.min.js'
import {Motions} from './poses.mjs.js'
const C=Motions.size
const {sin,cos,atan2,min,max,sqrt,PI}=Math
const V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion()
const euler=new T.Euler(),chest=new T.Matrix4(),inverse=new T.Matrix4()
const twist=Q(),base=Q(),a=Q(),b=Q(),grasp=Q()
const left=V(),right=V(),center=V(),axis=V(),pole=V(),elbow=V(),wrist=V(),upper=V(),lower=V()
function turn(out,q){
 euler.setFromQuaternion(q,'XYZ')
 out[0]=euler.x;out[1]=euler.y;out[2]=euler.z
}
function reach(bones,s,anchor,friend){
 const side=s===1?'L':'R'
 // Keep the wrist outside the enamel. The four fingertips extend under
 // the lip, the thumb alongside it. Maintain the authored bone lengths.
 if(friend)wrist.set(.2553*s,-.03425,-.1555)
 else wrist.set(.24348*s,-.04091,-.15594)
 wrist.applyQuaternion(twist).add(center)
 axis.subVectors(wrist,anchor).transformDirection(inverse)
 const len=wrist.distanceTo(anchor)
 upper.set(.06*s,-.183,.018);lower.set(.036*s,-.168,.02)
 const u=upper.length(),v=lower.length(),d=min(u+v-.0001,max(.07,len))
 pole.set(s*1.41,-.91,-.43)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const h=(d*d+u*u-v*v)/(2*d)
 elbow.copy(axis).multiplyScalar(h).addScaledVector(pole,sqrt(max(0,u*u-h*h)))
 a.setFromUnitVectors(upper.normalize(),pole.copy(elbow).normalize())
 b.setFromUnitVectors(lower.normalize(),axis.multiplyScalar(d).sub(elbow).normalize().applyQuaternion(grasp.copy(a).invert()))
 turn(bones['Arm'+side],a);turn(bones['Elbow'+side],b)
 if(friend)grasp.setFromEuler(euler.set(PI/2-.0242,PI-.4344*s,-.3265*s,'YZX'))
 else grasp.setFromEuler(euler.set(-PI/2-.23548,-.52714*s,-1.2588*s,'YZX'))
 grasp.premultiply(twist).premultiply(base).premultiply(a.multiply(b).invert())
 turn(bones['Hand'+side],grasp)
}
export function carryTray77(order,parent,rig,bones,friend,near,pitch,still,z){
 const {plate,tray,scale,foot}=order
 if(friend){
  // The crew's pattern datum is on the pelvis; its shoulder is .25 above
  // it. The green coat instead has a separate, translated chest pivot.
  const r=bones.Chest
  chest.makeRotationFromEuler(euler.set(r[0],r[1],r[2],'XYZ')).premultiply(rig.keyed.Body)
  for(const s of [-1,1])(s<0?right:left).set(s*.139,.25,.00558).applyMatrix4(chest)
 }else{
  chest.copy(rig.keyed.Chest)
  right.setFromMatrixPosition(rig.keyed.ArmR);left.setFromMatrixPosition(rig.keyed.ArmL)
 }
 inverse.copy(chest).invert();base.setFromRotationMatrix(inverse)
 const wave=still?0:z.weight*sin(PI*2*z.phase-.7)
 const heading=atan2(right.z-left.z,left.x-right.x)
 twist.setFromAxisAngle(axis.set(0,1,0),heading)
 const down=near?max(0,min(1,pitch*1.38)):0
 const reachDown=down*down*(3-2*down)
 center.lerpVectors(left,right,.5)
 center.y+=.027-.164*reachDown-.024*order.reach
 center.x+=.409*sin(heading)+.005*wave;center.z+=.409*cos(heading)
 reach(bones,-1,right,friend);reach(bones,1,left,friend)
 tray.position.copy(center).multiplyScalar(C).applyQuaternion(parent.quaternion).add(parent.position)
 tray.quaternion.copy(parent.quaternion).multiply(twist)
 tray.scale.setScalar(scale)
 plate.position.copy(tray.position);plate.quaternion.copy(tray.quaternion);plate.scale.copy(tray.scale)
 plate.translateY(foot*scale)
 plate.visible=tray.visible=true
}
export function trayFingers77(actor){
 for(const {s,fingers,thumb} of actor.arms){
  for(let j=0;j<fingers.length;j++){
   const f=fingers[j]
   f.position.y=-.093
   f.rotation.set(.123+.027*j,0,s*(j-1.5)*.058)
  }
  thumb.position.set(-s*.079,-.064,-.062)
  thumb.rotation.set(.302,-s*.139,-s*.579)
 }
}

// Turn up the folded edges on a loaded wrist. settleSleeve sets the
// length and position every pose. Release the radial gather on put-down.
export function trayFacing77(actor,active){
 if(!active&&!actor.trayFold77)return
 actor.trayFold77=active
 for(const {fore,facing,welt,palm} of actor.arms){
  for(const part of [facing,welt])part.scale.x=part.scale.z=active?.77:1
  if(!active)continue
  facing.position.addScaledVector(palm.position,-.274)
  welt.position.copy(facing.position)
  fore.scale.y-=.238
 }
}

// The wool cuffs are weighted to the elbow. Bunch them towards that seam
// in bind space only while carrying, then put back the original geometry.
export function trayWool77(body){
 let cuffs,held=0,reaching=0
 return (amount,trigger)=>{
  if(held===amount&&reaching===trigger)return
  reaching=trigger
  held=amount
  if(!cuffs)cuffs=body.children.filter(m=>/^(Lantern sleeve|Shearling) /.test(m.name)).map(m=>{
   const g=m.geometry.clone(),p=g.attributes.position,s=m.name.endsWith('R')?-1:1
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(m.name.startsWith('Lantern')){
     const k=max(0,min(1,(.638-y)/.096))
     p.setXYZ(i,x+(.212*s-x)*k*.27,y+.052*k,z+(.032-z)*k*.27)
     continue
    }
    const v=min(1,max(0,(y-.423)/.192)),wide=.56+.25*v
    const rise=.54+.096*v
    const arm=(.658-rise)/.168
    p.setXYZ(i,s*(.199+.036*arm)+wide*(x-s*(.199+.036*(.658-y)/.168)),
     rise,.012+.02*arm+wide*(z-.012-.02*(.658-y)/.168))
   }
   g.computeVertexNormals();g.computeBoundingSphere()
   return {m,rest:m.geometry,rolled:g,positions:p.array.slice(),normals:g.attributes.normal.array.slice()}
  })
  for(const {m,rest,rolled,positions,normals} of cuffs){
   const mix=m.name.endsWith('R')?trigger:amount
   m.geometry=mix?rolled:rest
   if(!mix)continue
   const p=rolled.attributes.position,n=rolled.attributes.normal
   const src=rest.attributes.position.array,normal=rest.attributes.normal.array
   for(let i=0;i<src.length;i++){
    p.array[i]=src[i]+(positions[i]-src[i])*mix
    n.array[i]=normal[i]+(normals[i]-normal[i])*mix
   }
   p.needsUpdate=n.needsUpdate=true
   rolled.computeBoundingSphere()
  }
 }
}
