import {landing52} from './src/rig/loggia.mjs.js'
// Metres in the moving castle frame. +Z points forward and deck 0 is home.
// Furniture footprints, rail openings and tread dimensions also drive the mesh.
export const hearth={x:.19,z:-8.33}, door={x:-2.28,z:-8.59}
export const table={x:-2.08,z:-4.72}, galleryZ=landing52.z
export const stair={x:3.264, width:1.252,start:-2.12, end:1.935, count:17,upper:3.16,lower:2.88}
export const tub={x:-2.674,z:-3.61},bed={x:-1.57,z:-7.095}
export const stops50=[
 {name:'草原',label:'湖畔草原',x:1515,z:6521,yaw:1.835,color:0x538762},
 {name:'港城',label:'鐘坡港',x:5142,z:4528,yaw:-.17453,color:0x3877a8},
 {name:'里山',label:'樟樹里山',x:3635,z:4693,yaw:Math.PI,color:0xbd4731},
 {name:'跑道',label:'迎風跑道',x:1995,z:6391,yaw:1.835,color:0x282331}]
export const stops52=[...stops50,{name:'林徑',label:'石燈林徑',x:2988,z:5636,yaw:-2.646,color:0xbb8746}]
const {sin,cos,abs,hypot,min,max}=Math
export function landing(g,terrain,blocked){
 if(!g||![g.x,g.z,g.yaw].every(Number.isFinite))return
 const x=g.x+1.35*sin(g.yaw),z=g.z+1.35*cos(g.yaw)
 const p=terrain(x,z,0,'top')
 if(!p||p.water!=null||!Number.isFinite(p.y)||blocked(x,p.y,z,.36,1.83))return
 for(let k=0;k<8;k++){
  const X=x+.47*sin(k*Math.PI/4),Z=z+.47*cos(k*Math.PI/4)
  const q=terrain(X,Z,p.y+.12,'top')
  if(!q||q.water!=null||!Number.isFinite(q.y)||abs(q.y-p.y)>.18||blocked(X,q.y,Z,.36,1.83))return
 }
 return {x,z,y:p.y,yaw:g.yaw}
}
const onSteps=(x,z)=>abs(x-stair.x)<.249&&z>=-2.47&&z<=2.67
export const deckHeight=level=>level>0?stair.upper:level<0?-stair.lower:0
export function elevation(x,z,level){
 if(!level||level*x<2.67)return deckHeight(level)
 return deckHeight(level)*min(1,max(0,(z-stair.start)/(stair.end-stair.start)))
}
export function walkable(x,z,level=0){
 if(!Number.isFinite(x+z)||![-1,0,1].includes(level))return false
 if(level){
  // The rails only open onto the main deck at the foot and onto the
  // corresponding landing at the head. No invisible ramp across either room.
  if(onSteps(level*x,z))return true
  if(z>2.593)return false
  if(level>0&&z>2.464&&x<1.718)return false
  if(z>=2.253&&level*x>1.568)return level*x<3.512
  if(level<0){
   if(z<.18||x< -2.192||x>2.196)return false
   if(abs(x)>1.63&&z<1.724)return false
   return true
  }
  if(x< -3.04||x>2.31||z< -8.033)return false
  if(z>1.764&&x<.871||x< -2.266&&z> -1.187)return false
  if((abs(z+1.88)<.304||abs(z+5.15)<.304)&&(x<.316||x>1.42))return false
  if(z< -1.88&&z> -5.15){
   if(abs(x+.72)<.285&&abs(z+3.46)>.49)return false
   if(abs(x-tub.x)<.791&&abs(z-tub.z)<1.287)return false
   if(x< -.861&&z> -2.796||x< -.896&&z< -4.511)return false
   if(x>1.877&&z< -3.974)return false
  }
  if(z<= -5.15){
   if(abs(x-bed.x)<1.022&&abs(z-bed.z)<1.412)return false
   if(x>1.04&&z< -7.382||x< -2.445&&z< -7.13)return false
  }
  return true
 }
 if(z>-1.79)return abs(x)<2.25&&z<1.32&&(abs(x)>1.49||z<1.055)
 if(z>-2.576)return abs(x)<.745||z< -2.47&&abs(abs(x)-stair.x)<.249
 if(z> -3.206&&abs(x)>2.79)return x<3.434&&x> -3.588
 if(x>3.15)return x<landing52.front-.318&&abs(z-galleryZ)<(x<4.144?.58:1.318)
 if(x< -3.11||z< -7.979)return false
 if(z< -7.11&&abs(x-hearth.x)<1.59)return false
 if(x>1.66&&z< -7.534||x>2.347&&z< -5.295||x>2.106&&z< -7.277)return false
 if(abs(x-table.x)<1.07&&abs(z-table.z)<1.54)return false
 return true
}
function space(x,z,level){
 if(level){
  if(x*level>2.67&&z<1.97)return level>0?'閣樓梯':'機房梯'
  if(level<0)return '機械間'
  if(z< -5.15)return '臥室'
  if(z< -1.88)return x<-.72?'浴室':'上層走廊'
  return '工作室'
 }
 if(z> -2.1)return '駕駛室'
 if(z> -3.215&&abs(x)>2.52)return x>0?'閣樓梯':'機房梯'
 if(x>3.5)return '觀景台'
 if(hypot(x-door.x,z-door.z)<1.94)return '轉盤門'
 if(x>1.68&&z< -5.44)return '廚房'
 if(hypot(x-hearth.x,z-hearth.z)<2.74)return '壁爐'
 if(x< -.18&&abs(z-table.z)<1.33)return '餐桌'
 return '起居室'
}
function use(x,z,zone){
 switch(zone){
  case '廚房':return 'pot'
  case '餐桌':return 'table'
  case '觀景台':if(x>landing52.front-.981&&abs(z-galleryZ)<.735)return 'scope';break
  case '臥室':
   if(x>-.453&&z< -7.306)return 'shade'
   if(hypot(x-bed.x,z-bed.z)<2.03)return 'bed'
   break
  case '浴室':if(hypot(x-tub.x,z-tub.z)<1.714)return 'tub';break
  case '工作室':if(x<1&&z>.48)return 'lamp';break
  case '機械間':if(z<1.6&&abs(x)<1.34)return 'valve';break
 }
 return ''
}
// The same marker drives the guest model and collision. During a crew
// change, use the spare spot if the walker is standing at the usual one.
export const guestSpot=Object.freeze({x:1.04,z:-3.80})
const spareSpot=Object.freeze({x:-.53,z:-5.84})
export function walking(companion,occupants){
 let x=0,z=.28,level=0,bob=0,guest=0,spot=null
 function berth(){
  const id=companion?.()||0
  if(id!==guest){
   guest=id
   spot=!guest?null:!level&&hypot(x-guestSpot.x,z-guestSpot.z)<.83?spareSpot:guestSpot
  }
  return spot
 }
 function move(a,b){
  let deck=level
  if(level===0&&b>=-2.47&&onSteps(abs(a),b))deck=Math.sign(a)
  else if(level!==0&&a*level>2.67&&b< -2.47)deck=0
  if(occupants){
   const h=elevation(a,b,deck)
   for(const o of occupants()){
    if(abs(h-o.y)>.72)continue
    const d=(a-o.x)**2+(b-o.z)**2
    if(d<(o.radius??.65)**2&&d<(x-o.x)**2+(z-o.z)**2)return
   }
  }
  const f=deck===0&&berth()
  if(f&&hypot(a-f.x,b-f.z)<.71&&hypot(a-f.x,b-f.z)<hypot(x-f.x,z-f.z))return
  if(walkable(a,b,deck)){x=a;z=b;level=deck}
 }
 return {
  reset(atDoor){guest=0;spot=null;x=atDoor?door.x:0;z=atDoor?-7.5:.28;bob=level=0},
  step(dt,az,u,v){
   if(!Number.isFinite(dt+az+u+v)||dt<=0)return
   const dx=sin(az)*u-cos(az)*v,dz=cos(az)*u+sin(az)*v
   const stride=dt*2.06/max(1,hypot(u,v)),n=max(1,Math.ceil(stride/.034))
   const x0=x,z0=z
   for(let i=0;i<n;i++){
    // The same gait travels less horizontal distance going up a real flight.
    const k=level*x>2.67&&z>stair.start&&z<stair.end?.788:1
    move(x+k*stride*dx/n,z);move(x,z+k*stride*dz/n)
   }
   bob+=hypot(x-x0,z-z0)*3.88
  },
  read(){
   const zone=space(x,z,level)
   return {x,z,y:elevation(x,z,level),level,bob,zone,guestSpot:berth(),action:use(x,z,zone)}
  }
 }
}
