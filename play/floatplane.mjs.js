// The white bay flying club. All dimensions are metres and all rates per second.
// The castle and its explorer remain where the player boarded the plane.
import {height} from './atlas.mjs.js'
import {wharfs} from './inlets.mjs.js'
const {hypot,max,min,sin,cos,abs,PI,atan2,tan,exp}=Math
const clamp=(v,a,b)=>max(a,min(b,v)),wrap=t=>atan2(sin(t),cos(t))
const step=(v,to,d)=>v+clamp(to-v,-d,d)
const ease=(v,to,gain,dt)=>v+(to-v)*(1-exp(-gain*dt))
const surface=1.82,X=6985,Z=5677
function envelope(x,z){
 // Keep wing clearance as well as fuselage clearance around the stacks.
 let safe=max(0,height(x,z))
 if(hypot(x-6900,z-5668)<388)safe=max(safe,111)
 if(hypot(x-6090,z-5214)<151)safe=max(safe,64)
 if(hypot(x-4000,z-6250)<188)safe=max(safe,59)
 if(hypot(x-5420,z-6510)<250)safe=max(safe,35)
 if(z>5450&&z<5830&&abs(x-6108)<83)safe=max(safe,69)
 if(z>5110&&z<5390&&abs(x-6530)<109)safe=max(safe,49)
 return safe>0?safe+38:12
}
export function createTrial(){
 let f=null
 function start(inFlight){
  if(inFlight?.phase&&!inFlight.completed){
   f={...inFlight}
   if(f.phase==='air')f.returning=false
   return
  }
  f={x:X,y:surface,z:Z,yaw:PI,bank:0,pitch:0,vy:0,v:0,prop:0,phase:'water',
    returning:false,elapsed:0,assist:false,water:true,completed:false}
 }
 function leave(){f=null}
 function home(){
  if(!f||f.phase==='park'||f.phase==='roll'||f.phase==='final')return
  f.returning=!f.returning
 }
 function tick(dt,input){
  if(!f)return
  const {drive=0,strafe=0,rise=0,boost=false}=input
  f.elapsed+=dt
  f.prop+=(3.3+min(1,f.v*.052)*64)*dt
  if(f.phase==='park')return
  const dx=X-f.x
  let heading=f.yaw,goalSpeed=0,goalVy=0,bank=0
  if(f.phase==='water'||f.phase==='launch'){
   // Shallow planing angle and directional stability on the open water strip.
   goalSpeed=drive>0||f.returning||!f.water||f.z<5605?39:0
   if(f.v>20){f.phase='launch';f.water=false}
   heading=PI
   if(!f.water)goalVy=clamp((f.v-16)*.44,2,10.7)
   if(f.z<5426&&!f.water){f.phase='air';f.water=false}
  }else if(f.phase==='roll'){
   goalSpeed=clamp((Z-f.z)*.51,0,18)
   heading=atan2(dx,25)
   if(f.v<.41&&f.z>Z-1){
    f.phase='park';f.completed=true;f.v=0;f.bank=0;f.vy=0;f.pitch=0;return
   }
  }else if(f.phase==='final'){
   // Runway centreline through the notch. Abort high or off-axis arrivals.
   const left=5523-f.z
   goalSpeed=25
   heading=atan2(dx,clamp(left*.34,32,90))
   goalVy=-min(15,max(.8,(f.y-surface)*f.v/max(6,left)))
   if(f.z>5350&&(abs(dx)>24||abs(wrap(f.yaw))>.49||f.y>116)){
    f.phase='air';goalVy=13
   }else if(f.y<surface+.09&&f.z>5450){
    f.phase='roll';f.water=true;f.vy=0;goalVy=0;bank=0
   }
  }else{
   // Regional overflight. Avoid an invisible wall at the edge of the trial.
   if(f.x<3550||f.x>7590||f.z<4570||f.z>7020)f.returning=true
   if(f.returning){
    goalSpeed=clamp(hypot(dx,f.z-4880)*.119,27,57)
    heading=atan2(dx,4880-f.z)
    if(f.z<5000&&abs(dx)<185){
     heading=atan2(dx,112)
     goalSpeed=27
     if(f.z<5030&&abs(dx)<52&&abs(wrap(f.yaw))<.58)f.phase='final'
    }
    // An approach from the side first lines up over open water.
    if(f.z>=5000&&f.z<5220&&abs(dx)<112&&cos(f.yaw)>.2)heading=atan2(dx,81)
    if(f.z>4999&&f.z<5200&&abs(dx)<32&&abs(wrap(f.yaw))<.39)f.phase='final'
    goalVy=clamp((127-f.y)*.62,-15,14)
   }else{
    goalSpeed=drive>0?(boost?64:47):drive<0?23:36.5
    goalVy=rise>0?16:rise<0?-14:0
    // Coordinated turn, faster at lower airspeed.
    bank=strafe*.91
   }
   let floor=12
   for(let j=0;j<=14;j++){
    const dist=j*31,a=f.yaw-f.bank*j*.113
    const u=f.x+sin(a)*dist,v=f.z+cos(a)*dist
    floor=max(floor,envelope(u,v)-max(0,dist-174)*.16)
   }
   f.assist=f.y<floor+3&&goalVy<0
   goalVy=clamp(max(goalVy,(floor-f.y)*.71),-16,18)
   if(f.y>297)goalVy=min(goalVy,(319-f.y)*.6)
  }
  if(f.returning||f.phase!=='air'){
   const diff=wrap(heading-f.yaw)
   bank=clamp(-diff*1.88,-1.04,1.04)
  }
  f.bank=ease(f.bank,bank,3.18,dt)
  f.v=step(f.v,goalSpeed,(f.v>goalSpeed?8.7:7.31)*dt)
  const rate=f.water?clamp(wrap(heading-f.yaw)*2,-.28,.28):-9.81*tan(f.bank)/max(20,f.v)
  f.yaw=wrap(f.yaw+rate*dt)
  f.vy=ease(f.vy,goalVy,f.phase==='final'?4.4:2.23,dt)
  f.pitch=ease(f.pitch,atan2(f.vy,max(18,f.v))+.064*min(1,f.v*.071),3.1,dt)
  f.x+=sin(f.yaw)*dt*f.v;f.z+=cos(f.yaw)*dt*f.v
  f.y=f.water?surface+.072*sin(f.elapsed*2.11):max(surface,f.y+f.vy*dt)
 }
 return {tick,start,home,leave,get state(){return f}}
}
export const trial=createTrial()
export function instructions(f){
 if(f.phase==='water')return '按住 W 滑跑起飛　·　越過灣口後可自行轉向　·　E 結束試飛'
 if(f.phase==='launch')return '正在越過灣口　·　離開白岩後可自由飛行　·　V 換視角'
 if(f.phase==='final'||f.phase==='roll')return '沿白岩進場，自動降落滑回碼頭　·　V 換視角　·　E 結束'
 if(f.phase==='park')return '已停靠　·　E 回到登機處'
 if(f.returning)return '循海面回航　·　Q 或移動鍵接手　·　V 換視角　·　E 結束'
 return (f.assist?'地形保護　·　':'')+'W S 變速　A D 轉彎　空白上升　X 下降　V 換視角　W + Q 回航　E 結束'
}

// Last twelve metres of timber. Reject anyone on the water below the deck.
const pier77=wharfs.find(a=>a.id===5)
export function atSlip77(p){
 if(!p||Math.abs(p.x-pier77.X)>pier77.width*.5||!pier77.at)return false
 const u=(p.z-pier77.Z)*pier77.dir
 return u>=pier77.length-12&&u<=pier77.length&&Math.abs(p.y-pier77.at(u))<.27
}

// The demonstration uses the playable flight model. Observing it, walking
// to the pier and taking the controls do not spawn another aircraft.
export const lap77=68
const demo=createTrial()
let ticks=-1
const fly={drive:1,rise:1},curve={drive:1,rise:1,strafe:-.83},rest={}
export function demonstration77(elapsed){
 if(!Number.isFinite(elapsed)||elapsed>=lap77||elapsed<0){ticks=-1;return null}
 const end=Math.floor(elapsed*60+.00001)
 if(ticks<0||end<ticks){ticks=0;demo.start()}
 while(ticks<end&&!demo.state.completed){
  if(ticks===840)demo.home()
  demo.tick(1/60,ticks>=840?rest:ticks>660?curve:fly)
  ticks++
 }
 if(!demo.state.completed)return demo.state
 // After slowing to a stop, round up at the buoy ready for the next run.
 const b=demo.state,v=clamp((elapsed-b.elapsed)/max(.1,lap77-b.elapsed),0,1)
 const a=v*v*(3-2*v)
 return {...b,x:b.x+(X-b.x)*a,z:b.z+(Z-b.z)*a,y:b.y+(surface-b.y)*a,
   yaw:b.yaw+(PI-b.yaw)*a,bank:0,pitch:0,prop:b.prop+4.2*(1-(1-v)**3)}
}
