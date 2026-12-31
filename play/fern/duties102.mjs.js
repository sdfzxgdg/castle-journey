// Station coordinates are metres in the moving room. Keep the centre aisle,
// the service side of the galley and both stair mouths free. Rotations face +Z.
import {deckHeight,galleryZ} from '../cabin-plan.mjs.js'
import {pose,span,settle} from './friends76.mjs.js'
import {trayFacing77} from './tray77.mjs.js'
import {skinHands77} from './hand-skin77.mjs.js'
const {sin,cos,min,max,hypot,atan2,exp}=Math
function duty(id,level,x,z,yaw,zone,job,line,seconds,offset,pitch,look){
 const floor=level===1?.057:level===-1?.0565:.055
 return Object.freeze({id,level,x,z,y:deckHeight(level)+floor,yaw,zone,job,line,
  radius:id===7||id===10?.73:.67,seconds,offset,pitch,look})
}
export const duties102=Object.freeze([
 duty(1,-1,-.81,.44,2.62,'機械間','聽鍋爐回汽','噓，等第二聲。聽見了嗎？那是回汽閥在換氣，今天沒有雜音。',6.4,.29,-.18,-.17),
 duty(2,1,1.92,-6.92,3.04,'臥室','補披肩','把袖口借我一下。這個線頭再跑兩步，就會一路鬆到肩膀啦。',5.9,.06,.24,-.09),
 duty(3,0,.80,1.016,-.25,'駕駛室','看風向與航向','看前面那片雲的邊。風快轉了，我先替你看著羅盤。',7.3,.55,-.15,.16),
 duty(4,1,-1.96,.065,.72,'工作室','替圖桌掌燈','先別吹熄。你把手放這裡，燈影就不會蓋住回家的路。',8.6,.15,.10,.23),
 duty(5,0,1.22,-5.96,1.31,'廚房旁','算明早的麵包','嗯，還差一份……啊，剛才把我自己漏掉了！',8.1,.43,.18,-.19),
 duty(6,0,4.91,galleryZ-1.04,2.29,'觀景台','巡查斜索','這一股要繞兩圈才牢。欸，剛才晃的是甲板，我可沒腿軟。',7.6,.34,.24,-.15),
 duty(7,-1,1.30,1.01,1.86,'機械間','聽冷卻水管','噓，這邊有一串小泡泡。等它們走完再開閥，好不好？',7.1,.19,.33,.10),
 duty(8,0,-.86,-6.31,2.22,'壁爐','挑爐石','這顆裂了一道縫。先挑起來，免得一受熱就碎到你腳邊。',7.9,.61,.23,.27),
 duty(9,0,5.76,galleryZ+.99,1.54,'觀景台','看護窗邊的種子','你看，有一粒長出了小白根。今天讓它待在背風的花盆裡。',8.7,.24,.13,-.12),
 duty(10,1,-1.39,1.38,.49,'工作室','在海圖上找水路','水往這邊流……咦？我把海圖拿反了。難怪又繞回起點。',6.8,.51,.21,.19)
])
// Use the existing prop sockets, shoulder IK, blinks and cloth for each
// individual. Quiet intervals separate gestures. Poses run in local space;
// the caller owns the model placement, including when reusing the lead rig.
const states=new WeakMap()
const stationary={walk:0,run:0,phase:0}
export function work102(a,job,t,dt,near){
 let state=states.get(a)
 const {root}=a
 if(!state){
  state={angle:0,interest:0,p:root.position.clone(),r:root.quaternion.clone(),last:-Infinity}
  states.set(a,state)
 }
 const dx=near?.x-job.x,dz=near?.z-job.z
 const d=Number.isFinite(dx+dz)?hypot(dx,dz):near?1:4
 const elapsed=max(0,min(.25,Number.isFinite(state.last)&&t>state.last?t-state.last:dt||0))
 state.last=t
 const yaw=Number.isFinite(dx+dz)?atan2(dx,dz)-job.yaw:0
 const delta=atan2(sin(yaw),cos(yaw))
 const w=max(0,min(1,(2.02-d)*1.73,(2.55-Math.abs(delta))*1.2))
 const damp=1-exp(-elapsed*5.2)
 state.interest+=(w-state.interest)*damp
 state.angle+=(max(-.61,min(.61,delta))*w-state.angle)*damp
 const time=(t+job.offset*job.seconds)%job.seconds
 const active=time<span[1],q=active?time/span[1]:(time-span[1])/(job.seconds-span[1])
 // A greeting is reserved for a real visitor. When alone, the baker
 // checks the bag instead of waving to an empty galley.
 if(time<state.clock||state.clock==null)state.greet=d<2.5
 state.clock=time
 const baking=job.id===5&&!state.greet
 const m=active&&!baking?1:0
 const u=m?time:baking?time*span[0]/job.seconds:q*span[0]
 a.atBerth=false
 for(const arm of a.arms){arm.el.position.set(0,-.451,0);arm.palm.position.set(0,-.406,0)}
 for(const {s,leg,len,knee,foot} of a.legs){
  leg.position.set(s*.165,0,0);knee.position.set(0,-len,0);foot.position.set(0,-len,0)
 }
 state.p.copy(root.position);state.r.copy(root.quaternion)
 pose(a,m,u,0,stationary)
 root.position.copy(state.p);root.quaternion.copy(state.r)
 const idle=baking?1:m?0:sin(Math.PI*q)**2
 const lean=idle*(1-state.interest)
 const glance=(a.lookFree77??1)*(m?.31:1)
 a.head.rotation.x+=job.pitch*lean+.04*idle*sin(t*1.43+job.id)
 a.head.rotation.y+=job.look*lean+state.angle*glance
 if(baking)a.head.rotation.x+=.068*sin(t*4.7)*lean
 settle(a,0,0,0,0)
 if(a.trayFold77)trayFacing77(a,false)
 skinHands77(a)
}
