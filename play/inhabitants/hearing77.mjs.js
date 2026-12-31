// An unamplified shutter is a small, local sound. Animals do not know if
// they are in frame. Sight, friendship and spawning remain independent.
const {hypot,abs,sin,cos,atan2,min,max}=Math
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x))
export function hearing77(){
 let timer=0,power=0,side=1,wait=0
 const ear={start:0,turn:0,side:1,close:0}
 function reset(){
  timer=wait=power=ear.start=ear.turn=ear.close=0
 }
 function hear(from,p,yaw,range,delay=.11,closed=false){
  if(timer>0||closed||!p||!from)return false
  const dx=from.x-p.x,dz=from.z-p.z,dy=from.y-p.y
  const d=hypot(dx,dz,dy)
  if(!Number.isFinite(d)||d>range||abs(dy)>2.8)return false
  const angle=atan2(dx,dz)-yaw
  side=sin(angle)<0?-1:1
  power=(1-.73*smooth((d-1.3)/(range-1.3)))*(.91+.09*cos(angle))
  timer=3.3
  wait=delay+d/341
  return true
 }
 function update(dt){
  if(timer<=0)return ear
  timer=max(0,timer-dt)
  const s=3.3-timer-wait
  ear.side=side
  // Near ear first, a quick blink, then a slower head tilt and return.
  ear.start=power*smooth(s/.123)*(1-smooth((s-.161)/.32))
  ear.close=power*smooth((s-.031)/.063)*(1-smooth((s-.095)/.14))
  ear.turn=power*smooth((s-.084)/.42)*(1-smooth((s-1.016)/1.02))
  return ear
 }
 return {hear,reset,update,ear}
}

// Called after the gait and before muzzle clearance. Only ears, eyelids,
// poll and neck move. A quiet click never changes the chosen path or trust.
export function glance77(m,ear,gain=1){
 if(!ear||(!ear.start&&!ear.turn&&!ear.close))return
 const {Poll,Neck,EarL,EarR,LidL,LidR}=m.joints
 const start=ear.start*gain,turn=ear.turn*gain,blink=1-.63*ear.close
 const near=ear.side>0?EarR:EarL,far=ear.side>0?EarL:EarR
 near.rotation.y+=ear.side*.51*start
 near.rotation.z-=ear.side*.38*start
 far.rotation.y+=ear.side*.27*turn
 far.rotation.z+=ear.side*.11*start
 LidL.scale.y*=blink;LidR.scale.y*=blink
 Poll.rotation.z+=ear.side*.078*turn
 Poll.rotation.y+=ear.side*.137*turn
 Poll.rotation.x-=.071*turn
 Neck.rotation.x-=.108*turn
}

