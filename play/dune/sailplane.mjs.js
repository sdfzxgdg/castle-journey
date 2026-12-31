// An unpiloted test wing from the valley workshop. Releases off a cradle,
// rides a coastal thermal and is caught from the north. After docking the
// whole turntable slews back, rather than resetting to a new heading.
import * as T from '../vendor/three.module.min.js'
import {ivoryWing92} from './ivory-wing92.mjs.js'
import {cradle92} from './cradle92.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {X,Z} from './village-plan.mjs.js'
const {PI,cos,sin,min,max,hypot,atan2}=Math
const curve=()=>new T.CatmullRomCurve3([
 [26,154,-45],[26,154,-50],[26,155,-57],[26,159,-69],[27,168,-86],
 [30,174,-106],[37,180,-134],[53,186,-176],[65,188,-211],
 [52,188,-246],[9,182,-268],[-32,169,-243],[-34,167,-206],
 [-14,170,-165],[15,170,-131],[23,165,-102],[26,158,-72],
 [26,154.41,-57],[26,154,-50],[26,154,-45]
].map(a=>new T.Vector3(...a)))
const clamp=t=>max(0,min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export const flightTime=29.4,cycle=flightTime+4.7
export function glider(parent,noise){
 const plane=new T.Group(),at=[26,154,-45]
 const H=(x,z)=>height(X+x,Z+z)
 const dock=cradle92(parent,at,H,noise)
 parent.add(plane)
 plane.name='風車谷・回流滑翔翼'
 block(X+26,Z-45,2.28,151,153.54)
 const setFoils=ivoryWing92(plane)
 function controls(speed,t,pitch,roll,turn=0,range=0){
  dock(turn,range);setFoils(speed,t,pitch,roll)
 }
 plane.userData.sailControls77=controls
 const path=curve();path.arcLengthDivisions=460;path.updateArcLengths()
 const facing=u=>{const f=path.getTangentAt(clamp(u));return atan2(f.x,f.z)}
 let resting=false
 return (age,t)=>{
  if(plane.userData.piloted77){resting=false;return}
  const elapsed=age>=cycle?0:max(0,age),a=clamp(elapsed/flightTime)
  if(!elapsed&&resting)return
  resting=!elapsed
  // Smooth acceleration on the first and last 12 percent of the rail run.
  const ramp=.122
  const u=a<ramp?a*a/(2*ramp*(1-ramp)):a>1-ramp?1-(1-a)**2/(2*ramp*(1-ramp)):(a-ramp*.5)/(1-ramp)
  const v=path.getTangentAt(u),yaw=atan2(v.x,v.z)
  const delta=facing(u+.022)-facing(u-.022)
  plane.position.copy(path.getPointAt(u))
  // The spline's tangent can dip under the bed near an end point.
  // Both skids ride on the shoe until it runs out of stroke.
  const d=hypot(plane.position.x-at[0],plane.position.z-at[2])
  const free=smooth((d-1.82)/5.33)
  plane.position.y=at[1]+max(0,plane.position.y-at[1])*free
  const speed=smooth(a/.086)*smooth((1-a)/.093)*free
  const roll=-.75*atan2(sin(delta),cos(delta))*speed
  const pitch=-atan2(v.y,hypot(v.x,v.z))*speed
  const turn=PI*smooth((elapsed-flightTime-.23)/(cycle-flightTime-.38))
  plane.rotation.set(pitch,yaw+turn,roll,'YXZ')
  controls(speed,t,pitch,roll,turn,d)
 }
}

