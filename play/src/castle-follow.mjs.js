import {entryPermit} from './rig/model.mjs.js'
import {limit} from './pilot.mjs.js'
import {boostCap} from './native-boost.mjs.js'

// All distances are world metres. Keep room for both a full turn and
// a returning runner. The follower never takes over the walker's inputs.
const {abs,atan2,cos,hypot,max,min,sin}=Math
const standOff=12.4, startAt=13.55, turnRoom=10.55, hullRadius=9.65
const run=boostCap(limit.run)*.65
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const dry=q=>q&&Number.isFinite(q.y)&&q.kind==='ground'&&q.water==null
const samples=[[-2.95,-3.7],[2.95,-3.7],[-2.95,3.7],[2.95,3.7],[0,5.65]]

// The actual sand ramp falls 70 m over 120 m. A ladder needs a level landing.
export const inRamp111=p=>p.x>3970&&p.x<4151&&abs(p.z-1176)<32&&p.y<154
export function castleFollow({support,walkSupport,collision,groundTrunks}){
 let enabled=false,moving=false,blocked=false,side=1,routeAge=0,offset=0
 function reset(){
  enabled=moving=blocked=false;routeAge=offset=0;side=1
 }
 function start(){reset();enabled=true}
 function hint(closed){
  if(!enabled)return ''
  if(!closed)return '跟隨已開　·　請走離梯口，等城堡收梯　·　Z 停駐'
  if(blocked)return '城堡在安全處等你　·　繞回寬闊平地　·　Z 停駐'
  return '城堡跟隨中　·　Z 停駐'
 }
 // Sample the centre and the four leg envelopes. Reject a shore or
 // drop even when the player's smaller footprint could continue.
 function ground(x,z,ref,yaw){
  const q=support(x,z,ref+5.8,'top')
  const grade=inRamp111({x,z,y:ref})
  if(!dry(q)||abs(q.y-ref)>(grade?.94:.45)||collision(x,q.y,z,hullRadius,11.7))return null
  const c=cos(yaw),s=sin(yaw)
  for(const [u,w] of samples){
   const f=support(x+c*u+s*w,z-s*u+c*w,q.y+5.8,'top')
   if(!dry(f)||abs(f.y-q.y)>(grade?.2+.71*hypot(u,w):.54))return null
  }
  return q.y
 }
 // A short fan can find room around an isolated obstruction. Never
 // chase into blind hairpins or plot a long route on each frame.
 function choose(p,heading,d){
  const span=min(9.6,max(3,d-standOff+1.9))
  for(const a of [0,.48*side,-.48*side,.89*side,-.89*side,1.24*side,-1.24*side]){
   const yaw=heading+a,dx=sin(yaw),dz=cos(yaw)
   let h=p.y
   for(let i=1,n=Math.ceil(span/1.2);i<=n;i++){
    h=ground(p.x+dx*span*i/n,p.z+dz*span*i/n,h,yaw)
    if(h===null)break
   }
   if(h!==null){if(a)side=Math.sign(a);return a}
  }
  return null
 }
 // The full landing volume must still admit the original ladder if
 // the user presses stop on this very frame. Probe the proposed frame
 // directly, without moving or reopening the rendered mechanism.
 function canPark(q){
  const c=cos(q.yaw),s=sin(q.yaw)
  const worldX=(u,w)=>q.x+c*u+s*w,worldZ=(u,w)=>q.z-s*u+c*w
  const fit=entryPermit({
   groundAt(u,w){
    const h=walkSupport(worldX(u,w),worldZ(u,w),q.y+.09,'top')
    return dry(h)?h.y-q.y:NaN
   },
   blockAt:(u,w,base,over)=>collision(worldX(u,w),q.y+base,worldZ(u,w),.30,over-base)
  })
  if(!fit.ok)return false
  const tip=fit.adaptive?fit.landingZ:fit.contactZ+.069
  const landing=walkSupport(worldX(0,tip),worldZ(0,tip),q.y+.09,'top')
  return dry(landing)&&abs(landing.y-q.y-(fit.adaptive?fit.landingY:fit.goal-.067))<.075
 }
 function step(pilot,p,foot,dt){
  if(dt<=0)return p
  const d=range(p,foot)
  if(!enabled||d<turnRoom||!Number.isFinite(d)){
   moving=blocked=false;routeAge=0
   return pilot.followStep(dt,null)
  }
  if(d>startAt)moving=true
  if(d<=standOff+.14)moving=false
  if(!moving){blocked=false;routeAge=0;return pilot.followStep(dt,null)}
  const well=p.y<155&&p.x>3880&&p.x<4190&&abs(p.z-1176)<51&&foot.x<4160&&foot.x>3830&&foot.y<160
  const ramp=well&&(p.x>=3962||foot.x>3980)&&min(foot.x,p.x)<4146
  const sign=foot.x>p.x?1:-1
  const lead=ramp?(p.x>4134&&sign<0?{x:4128,z:1176}:p.x>4118&&sign>0?foot:{x:p.x+sign*12,z:1176}):foot
  const heading=atan2(lead.x-p.x,lead.z-p.z)
  routeAge-=dt
  if(routeAge<=0){
   offset=choose(p,heading,d);routeAge=offset===null?.36:.19
   blocked=offset===null
  }
  if(blocked)return pilot.followStep(dt,null)
  const wanted=min(5.85,(d-standOff)*1.23),boost=wanted>limit.walk
  const command={travelYaw:heading+offset,drive:wanted/(boost?run:limit.walk),boost}
  const next=pilot.followStep(dt,command,(before,q)=>{
   if(range(q,foot)<turnRoom)return false
   if(q.x===before.x&&q.z===before.z&&q.yaw===before.yaw)return true
   if(ground(q.x,q.z,before.y,q.yaw)===null)return false
   if(groundTrunks?.(before.x,before.y+.17,before.z,q.x,q.y+.17,q.z,1.8,6.8))return false
   return ramp&&inRamp111(q)||canPark(q)
  })
  // Contact can change after the last look-ahead. Keep the previous
  // certified stance and re-evaluate periodically, even at a dead end.
  if(!next){blocked=true;routeAge=.28;return pilot.snapshot()}
  return next
 }
 return {start,reset,step,hint,get enabled(){return enabled}}
}
