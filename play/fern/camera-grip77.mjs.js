// Hand contact for the traveller's rangefinder. Work in the camera's local
// coordinates so the hand, release and wrist share the same moving frame.
import * as T from '../vendor/three.module.min.js'
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion()
const {min,max,sqrt}=Math
const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
import {take77} from './finger77.mjs.js'
const [right,left]=take77
const indexTravel=.0028,takeUp=.00030
const upper=V(),lower=V(),pole=V(),elbow=V(),axis=V(),wrist=V(),anchor=V(),temp=V()
const inv=new T.Matrix4(),a=Q(),b=Q(),q=Q(),e=new T.Euler()
function blend(out,target,w){
 e.set(out[0],out[1],out[2])
 e.setFromQuaternion(q.setFromEuler(e).slerp(target,w))
 out[0]=e.x;out[1]=e.y;out[2]=e.z
}
function wristTo(bones,rig,gear,s,w,prehension,clearance,round){
 const k=s<0?'R':'L',hold=s<0?right:left
 anchor.setFromMatrixPosition(rig.keyed['Arm'+k]).applyMatrix4(inv)
 // Spread the hands first. The index comes down on the release while
 // the supporting fingers approach the body from below.
 wrist.copy(hold.wrist)
 wrist.x+=s*clearance;wrist.y+=(s<0?.94:-.74)*clearance
 wrist.applyMatrix4(gear.matrix)
 // Slide the shoulder blade forward around the ribs before the
 // supporting elbow passes the leather buckles. Solve again to the
 // same wrist using the two original bone lengths.
 const arm=bones['Arm'+k],support=s>0
 const push=round*smooth(w*1.47),wide=s*(support?.042:.018)*push
 const lean=(support?.087:.048)*push,low=(support?-.021:0)*push
 anchor.x+=wide;anchor.y+=low;anchor.z+=lean
 arm[3]+=wide;arm[4]+=low;arm[5]+=lean
 axis.subVectors(wrist,anchor)
 upper.set(.06*s,-.183,.018);lower.set(.036*s,-.168,.02)
 const u=upper.length(),v=lower.length(),distance=axis.length()
 axis.normalize()
 // The shoulder rolls forward as the camera swings clear of the chin.
 // Preserve humerus and forearm length through this brief reach.
 const travel=max(0,distance-(u+v-.002)),d=max(.07,distance-travel)
 arm[3]+=w*axis.x*travel;arm[4]+=w*axis.y*travel;arm[5]+=w*axis.z*travel
 pole.set(s*(.94+push*1.21),-1,-.48+.517*push);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const h=(d*d+u*u-v*v)/(2*d)
 elbow.copy(axis).multiplyScalar(h).addScaledVector(pole,sqrt(max(0,u*u-h*h)))
 a.setFromUnitVectors(upper.normalize(),temp.copy(elbow).normalize())
 b.setFromUnitVectors(lower.normalize(),axis.multiplyScalar(d).sub(elbow).normalize().applyQuaternion(q.copy(a).invert()))
 blend(bones['Arm'+k],a,w);a.copy(q)
 blend(bones['Elbow'+k],b,w);b.copy(q)
 a.multiply(b).invert().multiply(gear.quaternion).multiply(hold.rotation)
 blend(bones['Hand'+k],a,prehension)
}
// The red cylinder was batched with the brass top. Translate just its own
// vertices, retaining the single draw and the original cap and stem.
function findRelease(gear){
 const attr=gear.children[0].geometry.attributes.position,vertices=[]
 for(let i=0;i<attr.count;i++){
  if(Math.abs(Math.abs(attr.getY(i)-.078)-.0025)<.00001&&Math.hypot(attr.getX(i)+.077,attr.getZ(i)-.006)<.0071)
   vertices.push([i,attr.getY(i)])
 }
 return {attr,vertices,amount:0}
}
export function cameraGrip77(gear){
 let release
 return (bones,rig,cue,lift,age)=>{
  const w=smooth(lift/.214)
  const click=w===1&&age>=0&&age<.205
  const contact=click?smooth(age/.01)*(1-smooth((age-.185)/.02)):0
  const press=click?smooth((age-.01)/.034)*(1-smooth((age-.069)/.116)):0
  if(press&&!release)release=findRelease(gear)
  if(release&&release.amount!==press){
   const {attr,vertices}=release
   for(const [i,y] of vertices)attr.setY(i,y-indexTravel*press)
   if(vertices.length&&attr.addUpdateRange){
    attr.clearUpdateRanges()
    attr.addUpdateRange(3*vertices[0][0],3*(vertices[vertices.length-1][0]-vertices[0][0]+1))
   }
   attr.needsUpdate=true;release.amount=press
  }
  if(!w)return
  inv.copy(rig.keyed.Chest).invert()
  const ready=smooth(lift/.205),clearance=.039*smooth((.31-lift)/.123)
  const round=smooth((.901-lift)/.498)
  wristTo(bones,rig,gear,-1,w,ready,clearance,round);wristTo(bones,rig,gear,1,w,ready,clearance,round)
  cue.camera77=ready
  cue.press77=(press*indexTravel+contact*takeUp)/(indexTravel+takeUp)
  cue.grab=0;cue.reach=0
 }
}
