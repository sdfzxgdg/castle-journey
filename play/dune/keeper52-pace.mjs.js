import {fitProfile,moveProfile,keeperCollision} from './keeper52-contact.mjs.js'
import {shellRelief} from './shell-relief.mjs.js'
import {height} from '../atlas.mjs.js'
const {min,max,abs}=Math
export function resident(hero){
 // Sample the lower terrace at the keeper. The travel node, rather
 // than an animated material or an offset hull, moves every joint.
 const g=hero.group,Y=height(3963,1148)
 g.position.set(3963,Y,1148);g.rotation.y=-.37
 g.scale.set(2.9,2.43,2.31)
 const low=.127,high=2.866
 const anchor=hero.setPose(.14*hero.duration)
 const at=t=>hero.rig.sample(t).root[2]*g.scale.z
 fitProfile(hero,at(low),at(high))
 const breathe=shellRelief(hero)
 let phase=low,target=low,v=0,last=-1,drawn=-1
 function plant(){
  hero.setPose(phase,anchor)
  moveProfile(hero.rig.travel.position.z*g.scale.z)
 }
 plant()
 return (t,p,near,echo)=>{
  const dt=last>=0?min(.093,max(0,t-last)):0
  last=t
  if(!g.visible||near>124)return
  if(near<74&&p.y<167)target=high
  if(near>91)target=low
  const hold=t-echo.start<5.62||echo.active||keeperCollision(p.x,p.y,p.z,2.34,2.19)
  const delta=target-phase
  const speed=hold?0:max(-.371,min(.643,1.65*delta))
  const dv=dt*(hold?1.94:.764)
  v+=max(-dv,min(dv,speed-v))
  if(v!==0){
   const end=phase+v*dt
   phase=max(low,min(high,end))
   if(abs(target-phase)<.0016){phase=target;v=0}
   plant()
  }
  if(v||t-drawn>.038){
   breathe(t,echo.intensity);drawn=t
  }
 }
}
