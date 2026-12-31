// World metres. Surveyed on dry faces with the actual vegetation and collision.
// The old hollow is shared with the small castle, including its bends on the way home.
import {path,bankWalk} from './paths.mjs.js'
import {lakeBank,woodWay} from './landings.mjs.js'
import {assisted} from './street.mjs.js'
export const saddle=[[6453,2915],[6448,2918.45],[6425,2918.45],[6360,2917],[6366,2893],[6364,2884],[6368,2878],[6368,2856],[6348,2860],[6352,2848],[6348,2844],[6344,2844],[6334,2842],[6316,2820],[6314,2812],[6298,2808],[6282,2808],[6266,2820],[6250,2824],[6180,2750],[6110,2703],[6064,2680],[6025,2678]]
export const line=path([...saddle,...woodWay.slice(3)])
export const start=saddle[0]
const {hypot,atan2,min}=Math
// Only the forest's own encounters determine which clearing to visit.
// Optional camera, cabin and riding lessons can be finished much later.
const encounters=['wolf','elder','deer','lake']
export function forestTrack(learned){
 return encounters.find(k=>!learned.includes(k))
}
export function pendingGlade(learned){
 const k=forestTrack(learned)
 return k==='elder'||k==='deer'?k:null
}
const glades={
 elder:{x:5995,z:2631,r:1.55,look:-1.83,label:'巨獸的蹄印',hint:'樹影裡有巨大的蹄印。停一下，再輕聲呼喚。'},
 deer:{x:5973,z:2604,r:1.26,look:-1.56,label:'林坡的鹿',hint:'草叢動了一下。等牠抬頭，再輕聲招呼。'}
}
export function gladeAim(key){
 return glades[key]||lakeBank
}
export const atRoots=p=>hypot(p.x-start[0],p.z-start[1])<8
export const fromCreek=s=>!s.mini&&hypot(s.x-6450,s.z-2980)<32
export function direction(p,back,key=null){
 const {k,offset}=line.near(p)
 const aim=glades[key]
 if(aim){
  const delta=calls[key]-k,distance=hypot(delta,offset)
  return {...(distance<4?aim:line.at(k+Math.sign(delta)*4)),distance,label:aim.label}
 }
 const distance=back?k:line.end-k
 if(distance<3)return null
 return {...line.at(k+(back?-4:4)),distance,label:back?'白狼溪岸':k<142?'穿過苔岩隘口':k<370?'越過風稜':'林心湖水際'}
}
export function stride(guide,p,s,back,input){
 const {k,offset}=line.near(p),left=back?k:line.end-k
 if(left<.94&&offset<1.18)return {drive:0,strafe:0,arrived:true,yaw:back?0:lakeBank.look,pitch:.048}
 const bank=bankWalk(guide,p,s,back,input,offset)
 if(bank)return bank
 // The nearest point on the saddle can be across the den wall.
 // Round the projecting lip before rejoining, even when the nearest
 // segment points in the opposite direction. Never override free input.
 if(p.x>6416.47&&p.x<6428.16&&p.z>2911.03&&p.z<2917.91){
  let turn
  if(p.x<6426.33&&p.z<2915.16)turn={x:Math.min(6426.71,p.x+2.7),z:2913.55}
  else if(p.x>6425.42&&p.z<2917.87)turn={x:6426.53,z:2918.62}
  else if(p.z>2917.07)turn={x:p.x+(back?.4:-.4),z:2918.66}
  if(turn){
   const yaw=atan2(turn.x-p.x,turn.z-p.z)
   return {footYaw:yaw,yaw,boost:input.boost&&hypot(p.x-turn.x,p.z-turn.z)>2.16,pitch:.08}
  }
 }
 const sign=back?-1:1,q=line.at(k+sign*min(left,offset>2?1.25:1.6))
 if(offset>2.6)return {...assisted(guide,p,q,s,false,false,input),pitch:.082}
 const angle=atan2(q.x-p.x,q.z-p.z)
 return {footYaw:angle,yaw:angle,boost:input.boost&&left>5.2,pitch:.094}
}
// Call only during automatic travel. A manual walk is never interrupted.
export function clearing(p,key){
 const q=glades[key]
 if(q&&hypot(p.x-q.x,p.z-q.z)<q.r)return {key,hint:q.hint}
 return null
}
export function onRidge(p){
 const {k,offset}=line.near(p)
 return k>12&&offset<12
}

// Distance along the actual trail avoids pointing through the rock wall.
const calls={elder:line.near(glades.elder).k,deer:line.near(glades.deer).k,wolf:0}
export function missedClearing(p,key){
 if(!Object.hasOwn(calls,key))return false
 const spot=line.near(p)
 return spot.offset<16&&spot.k>calls[key]+(key==='wolf'?10:0)
}
