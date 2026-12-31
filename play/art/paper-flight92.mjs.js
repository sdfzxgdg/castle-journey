// Coordinates on the upper floor of the bathhouse. +X east. The five
// folded birds are launched in a file, not from the player's head.
import * as T from '../vendor/three.module.min.js'
const {sin,cos,PI,min,max,atan2}=Math
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
export const period92=9.7,space92=.637
export const restTag=period92+space92*4
const x0=13.855,z0=1.047
export function paperArc92(j){
 const start=z0+(j-2)*.904
 const home=[13.636,.953,start]
 const line=[
  home,[13.595,1.34,start],[13.303,1.763,start],
  [12.761,1.839,start*.87+.197],[11.746,1.843,start*.49+.867],
  [10.318,1.918,1.72],[9.056,2.079,2.923],
  [7.576,1.98,3.834],[5.876,1.524,3.886],
  [4.683,1.27,3.59],[3.541,1.048,4.003],[3.905,.81,5.101],
  [4.53,.891,6.342],[5.689,1.32,6.107],
  [6.083,1.863,5.172],[6.26,2.401,3.773],[7.22,2.451,2.82],
  [8.893,2.072,2.063],[10.316,1.72,.753],[11.79,1.87,start*.42+.381],
  [12.731,1.856,start*.834+.196],[13.327,1.717,start],
  [13.635,1.386,start],home
 ]
 const curve=new T.CatmullRomCurve3(line.map(a=>new T.Vector3(...a)))
 const ahead=new T.Vector3(),v=new T.Vector3(),before=new T.Vector3(),now=new T.Vector3()
 const delta=.012
 return (m,age)=>{
  const t=(age-j*space92)/period92
  if(t<=0||t>=1){
   m.position.set(home[0]-x0,home[1],home[2]-z0)
   m.rotation.set(0,0,0);return
  }
  const q=t<.04?t*t/.08:t>.96?.96-(1-t)**2/.08:t-.02
  const d=q/.96
  curve.getPoint(d,now)
  curve.getPoint(min(1,d+delta),ahead);curve.getPoint(max(0,d-delta),before)
  v.subVectors(ahead,before)
  const turn=(ahead.x+before.x-now.x*2)*v.z-(ahead.z+before.z-now.z*2)*v.x
  const bank=.43*Math.tanh(turn*7.5)
  const fly=smooth(t*11)*smooth((1-t)*8)
  const yaw=atan2(v.z,-v.x)
  const lift=Math.atan2(v.y,Math.hypot(v.x,v.z))
  m.position.set(now.x-x0,now.y+fly*.044*sin(t*30+j),now.z-z0)
  // Rotate the nose back toward the room before the folded keel settles.
  const weight=smooth((t-.86)/.068)
  const bearing=((t>.805&&yaw<0?yaw+2*PI:yaw)*(1-weight)+PI*weight)
  m.rotation.set(fly*(bank+.046*sin(t*23+j)),bearing*(1-smooth((t-.883)/.106)),-lift*fly*.68,'YZX')
 }
}
