// A borrowed town broom. Unlike the ocean aircraft it can hover,
// back up, pivot round a spire and return to the same physical perch.
// +Z is forward in the traveller rig. Y always denotes the saddle.
import {height,waterY,registeredRoof} from './atlas.mjs.js'
import {upperEdge} from './port-map.mjs.js'
const {PI,hypot,sin,cos,abs,exp,max,min,sqrt,atan2}=Math
const clip=(v,a,b)=>v<a?a:v>b?b:v
const step=(v,z,d)=>v+clip(z-v,-d,d)
const wrap=v=>atan2(sin(v),cos(v))
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
const ease=(v,z,g,dt)=>v+(z-v)*(1-exp(-g*dt))
export const post={x:5141.37,z:4533.5,label:'鐘樓下的掃帚',look:.93,pitch:.152}
export const distance=p=>hypot(p.x-post.x,p.z-post.z)
export function atPost(p){return distance(p)<1.97&&abs(p.y-height(post.x,post.z))<.61}
export function flight(maps){
 const floor=height(post.x,post.z),homeY=floor+.785,cruise=homeY+14.25
 let f=null,castle
 function top(x,z,r=1.46){
  let h=max(height(x,z),waterY(x,z),registeredRoof(x,z,r),upperEdge(maps,x,z,r))
  if(castle){
   const reach=castle.mini?4.55:12.4
   if((x-castle.x)**2+(z-castle.z)**2<(reach+r)**2)h=max(h,castle.y+(castle.mini?4.73:16.39))
  }
  return h
 }
 function begin(p,s,az){
  if(f||!atPost(p))return false
  castle=s
  if(top(post.x,post.z,1.35)>floor+.41)return false
  f={...post,y:homeY,phase:'take',time:0,age:0,from:{x:p.x,y:p.y,z:p.z,yaw:az},
   yaw:0,pitch:0,bank:0,turn:0,v:0,rise:0,returning:false,assist:false,windward:false,settle:0,hold:0,
   mounted:0,lead:0,range:0,near:0,walk:0}
  return true
 }
 function home(land=false){
  if(!f||f.phase==='set'||f.phase==='leave')return
  if(f.phase==='take'){
   f.phase='leave';f.time=(1-f.mounted)*1.02
   return
  }
  f.returning=land||!f.returning;f.hold=0
 }
 function phase(name){f.phase=name;f.time=0}
 function dock(){
  phase('set')
  f.to={x:f.x,y:f.y,z:f.z,a:f.yaw,pitch:f.pitch,bank:f.bank}
  f.v=f.turn=f.rise=0;f.returning=true
 }
 function tick(dt,input){
  if(!f)return
  f.age+=dt;f.time+=dt
  if(f.phase==='take'||f.phase==='leave'){
   f.mounted=clip(f.time/1.02,0,1)
   if(f.phase==='leave')f.mounted=1-f.mounted
   if(f.time>=1.02){
    if(f.phase==='leave'){f=null;return 'home'}
    phase('lift')
   }
   return
  }
  if(f.phase==='lift'){
   const u=clip(f.time/2.28,0,1)
   f.y=homeY+(cruise-homeY)*smooth(u)
   f.pitch=.095*sin(PI*u)
   if(u===1){f.pitch=0;phase('fly')}
   return
  }
  if(f.phase==='set'){
   const u=clip(f.time/2.58,0,1),p=smooth(u),q=1-smooth(u*2),m=f.to
   f.x=post.x+(m.x-post.x)*q;f.z=post.z+(m.z-post.z)*q
   f.y=homeY+(m.y-homeY)*(1-p)
   f.yaw=m.a*(1-smooth(u*1.55))
   f.bank=m.bank*q;f.pitch=m.pitch*q-.066*sin(PI*u)
   if(u===1){f.yaw=f.pitch=0;phase('leave')}
   return
  }
  const d=distance(f),homeAngle=atan2(post.x-f.x,post.z-f.z)
  const {drive=0,strafe=0,rise=0,boost=false}=input
  const delta=wrap(homeAngle-f.yaw)
  const rate=f.returning?clip(delta*2.56,-1.93,1.93):-strafe*(2.04-.76*min(1,abs(f.v)/22))
  f.turn=ease(f.turn,rate,7.6,dt)
  f.yaw=wrap(f.yaw+f.turn*dt)
  let speed=drive>0?drive*(boost?24.7:16.2):5.43*drive
  if(f.returning){
   // Brake before turning across the landing alley. Facing the post has
   // priority over speed so the final metre cannot turn into a tight orbit.
   const lined=1-smooth((abs(delta)-.13)/.81)
   speed=lined*min(24.3,4.8*sqrt(d),d*1.62)
   if(d<.35)speed=0
  }
  f.v=step(f.v,speed,dt*(abs(speed)<abs(f.v)?13.9:9.9))
  if(!f.returning&&!drive)f.v=ease(f.v,0,.56,dt)
  let vx=f.v*sin(f.yaw),vz=f.v*cos(f.yaw)
  // Offshore the local breeze loses lift. Progress tapers along the
  // outward normal only. The pilot can still turn or fly along the bay.
  f.windward=false
  if(d>467&&!f.returning){
   const ux=(f.x-post.x)/d,uz=(f.z-post.z)/d
   const drift=max(0,vx*ux+vz*uz)
   const gap=smooth((d-467)/51),back=gap*drift
   vx-=ux*back;vz-=uz*back
   f.windward=drift>.1&&d>471
  }
  if(f.returning&&d<1.19){
   const k=min(3,1.53+d*1.42)
   vx=(post.x-f.x)*k;vz=(post.z-f.z)*k
   if(d<.22)f.turn=ease(f.turn,0,11,dt)
  }
  let x=f.x+vx*dt,z=f.z+vz*dt
  let low=top(x,z)+2.162
  const v=hypot(vx,vz),nx=v>.0001?vx/v:0,nz=v>.0001?vz/v:0
  // Keep speed-dependent look-ahead separate from the hard swept floor:
  // the broom must climb ahead of a spire, never jump onto a rooftop.
  const up=14.2
  let envelope=low
  if(v>.05||f.returning){
   const length=min(43,v*1.42+2,f.returning?d:48)
   for(let i=.71;i<=length;i+=.83){
    const high=top(x+nx*i,z+nz*i)+2.49
    envelope=max(envelope,high-max(0,i-1.97)*.32*up/max(4,v))
   }
  }
  let desire=rise*(boost?up:10.65)
  if(f.returning){
   const targetY=cruise+min(18,d*.427)
   desire=clip((targetY-f.y)*1.39,-15,13)
  }
  f.assist=desire<0&&f.y<envelope+1.24||envelope>f.y+.01
  const climb=clip(max(desire,(envelope-f.y)*3.62),-min(15,max(0,(f.y-low)*3.08)),min(up,max(0,3.3*(239-f.y))))
  f.rise=step(f.rise,climb,dt*(climb>f.rise?34:25))
  let y=min(239,f.y+f.rise*dt)
  if(y<low){
   const here=top(f.x,f.z)+2.162
   if(low>f.y+.0001||low>here+.042&&y<here){
    x=f.x;z=f.z
    low=here
    f.v=step(f.v,0,dt*34)
    f.rise=max(0,f.rise);f.hold=.24
   }
   if(y<low){y=low;f.rise=max(0,f.rise)}
  }
  f.hold=max(0,f.hold-dt);f.near=low-2.162
  f.x=x;f.y=y;f.z=z;f.range=distance(f)
  f.bank=ease(f.bank,clip(-f.turn*(.052+.026*abs(f.v)),-.63,.63),5.76,dt)
  f.pitch=ease(f.pitch,clip(atan2(f.rise,24+abs(f.v))-.09*f.v/19,-.245,.26),5.49,dt)
  f.lead=ease(f.lead,clip(f.v/22,0,1),5.76,dt)
  if(f.returning&&f.range<.22&&abs(f.y-cruise)<.92&&abs(f.rise)<1.8)dock()
 }
 return {begin,home,tick,top,get state(){return f},reset(){f=null;castle=null}}
}
export function broomHelp(f){
 if(f.phase==='take'||f.phase==='lift')return '升過屋簷後，沿石板坡看向港口'
 if(f.phase==='set'||f.phase==='leave')return '收起掃帚　·　原地落腳'
 if(f.returning)return '回鐘樓降落　·　Q 或移動鍵接手'
 if(f.windward)return '離開港灣風帶　·　W + Q 回鐘樓'
 if(f.hold||f.assist)return '前方屋頂，自動抬升　·　W + Q 回鐘樓　·　V 換視角'
 return 'WASD 飛行　·　空白上升　X 下降　·　W + Q 回鐘樓　·　V 換視角'
}
