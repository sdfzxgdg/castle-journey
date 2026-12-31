// Fitting in millimetres in the jacket bind space. Never stretch to a
// target. The three phalanges end at the centre of a soft terminal pad.
import * as T from '../vendor/three.module.min.js'
const {sin,cos,atan2,min,max,sqrt,abs}=Math
const V=(...args)=>new T.Vector3(...args)
export const fingers77=[
 [-27.9,-41,-1.65,22,15.9,11.6,8.62],
 [-9.46,-42.4,-.8,23.4,16.8,12,8.84],
 [9.28,-40.8,.54,21.7,15.6,11.3,8.37],
 [26.5,-36.3,2.31,17.7,12.1,9.86,7.52],
 [-19,-9.2,6.7,16.6,15,12.9,10.12]
]
// Frames shared with wrist IK. The film advance and release are coaxial.
// The supporting palm is below the base, distinct from the shutter hand.
function palm(sign,o,d,index,where){
 const forward=V(...d).normalize(),up=forward.clone().negate()
 const inward=up.clone().cross(V(...index)).normalize()
 const north=inward.clone().cross(up)
 const rotation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(inward,up,north))
 const axes=[north.clone().negate(),up,inward.clone().multiplyScalar(-sign)]
 const origin=V(...o),wrist=origin.clone().multiplyScalar(.001)
 const target=where.map(([p,b])=>{
  const local=v=>{const a=V(...v).sub(origin);return V(...axes.map(k=>a.dot(k)))}
  return {point:local(p),pole:local(b)}
 })
 return {sign,origin,axes,wrist,rotation,target}
}
export const take77=[palm(-1,[-130.3,24.3,-29],[.341,.257,.914],[.205,.979,-.335],[
 [[-80.2,88.97,6],[-106,103,14]],
 [[-84.3,25.1,35.31],[-116,37,61]],
 [[-86.1,7.2,34.62],[-107,15,65]],
 [[-94.2,-8.6,31.06],[-119,-8,54]],
 [[-80.1,19,-30.98],[-107,59,-52]]
]),palm(1,[85.1,-85.2,-34.9],[-.359,.207,.913],[.931,.049,.353],[
 [[82.4,-39,34.61],[93,-76,60]],
 [[60.7,-44,34.43],[67,-83,52]],
 [[38,-62.90,22.6],[42,-74,28]],
 [[24,-62.52,8],[30,-75,11]],
 [[102.15,-34.8,-12.6],[123,-70,-24]]
])]
const direct=V(),pole=V()
export function aim77(i,base,center,high,axis){
 const [,,,a,b,c]=fingers77[i]
 const dir=direct.subVectors(center,base),d=dir.length()
 dir.normalize();pole.subVectors(high,base);pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 // Distal flexion follows the middle joint. Solve for their one shared
 // bend angle against the actual reach, never multiplying the lengths.
 let lo=0,hi=i===4?1.62:1.79
 const k=i===4?.816:.64
 if(d>=a+b+c)hi=0
 for(let j=0;j<17&&hi>0;j++){
  const t=(lo+hi)/2
  if(a*a+b*b+c*c+2*(a*b*cos(t)+a*c*cos(t*(1+k))+b*c*cos(k*t))>d*d)lo=t
  else hi=t
 }
 const t=(lo+hi)/2
 const angle=atan2(b*sin(t)+c*sin(t*(1+k)),a+b*cos(t)+c*cos(t*(1+k)))
 for(let j=0;j<3;j++){
  const phase=angle-(j===0?0:j===1?t:t*(1+k))
  axis[j].copy(dir).multiplyScalar(cos(phase)).addScaledVector(pole,sin(phase))
 }
 return d-(a+b+c)
}
export function makeFinger77(i,side){
 const hand=take77[side<0?0:1],{point,pole}=hand.target[i]
 const base=V().fromArray(fingers77[i])
 const cloud=()=>[V(),V(),V()]
 const axis=cloud(),goal=cloud(),tip=V()
 const free=aim77(i,base,point,pole,goal)
 function shape(camera,press){
  if(camera&&i===0&&side<0){
   tip.set(-hand.axes[0].y,-hand.axes[1].y,-hand.axes[2].y).multiplyScalar(3.84*press).add(point)
   aim77(i,base,tip,pole,goal)
  }
  const model=fingers77[i]
  joints[0].copy(base)
  for(let k=0;k<3;k++){
   if(camera)axis[k].lerp(goal[k],camera)
   axis[k].normalize()
   joints[k+1].copy(joints[k]).addScaledVector(axis[k],model[3+k])
  }
 }
 const joints=[base.clone(),V(),V(),V()]
 return {base,free,axis,goal,joints,shape}
}
