// The guest and service floors intentionally overlap in plan. Select the
// guest circulation only above the original ceiling of the boiler room.
import {bathGuests} from './inhabitants/hot-springs.mjs.js'
const {sin,cos,floor,abs,hypot,min,max,ceil,atan2,PI}=Math
const springZ=-2.384,X=13.487,W=-5.487
const spine=[[4,17.72],[4,11.14],[4,4.42],[4,springZ]]
const east=[...spine,[X,springZ]],west=[...spine,[W,springZ]],north=[...spine,[4,-9.46]]
const deck=z=>.038+.164*min(12,max(0,1+floor((-3.68-z)/.36)))
const angle=(p,x,z)=>atan2(x-p.x,z-p.z)
const entrance=p=>p.z>=17.286&&p.z<22.628&&p.y>1.11&&abs(p.x-4)<1.87
// The service gallery runs beside the vestibule at the same elevation.
// Only the open throat of the doorway belongs to the hall in this band.
const court=p=>p.y>1.34&&p.z<17.312&&abs(p.x-4)<(p.z>15.837?1.692:11.45)&&p.z> -11.2
const spring=(p,x)=>hypot(p.x-x,p.z-springZ)<1.98
const stair=p=>p.z< -3.104&&abs(p.x-4)<3.11
function valid(x,z){
 const u=abs(x-4)
 if(z>15.837)return u<1.692&&z<24.1
 if(z>10.04)return u<=1.926
 if(z< -10.337)return false
 if(z< -2.907)return u<2.481
 if(u>10.892)return false
 for(let j of [8,3.55,-.9])if(hypot(u-6.31,z-j)<.818)return false
 if(z>8.85&&u>5.12)return false
 return true
}
function spot(p,aim,back){
 // Every turn passes the same central landing. If leaving a side bath,
 // rejoin it first, rather than cutting into the side of the staircase.
 const end=aim==='east'?east:aim==='west'?west:north
 const threshold=.114
 // The galleries flank a row of columns. First step away from their
 // line; aiming towards a far landing from the side can wedge a shoulder.
 const u=abs(p.x-4),s=Math.sign(p.x-4)
 if(p.z>springZ+.114&&p.z<9.96&&u>5.021){
  if(u<7.637)return [4+s*(u<6.31?4.893:7.766),p.z]
  return [p.x,springZ]
 }
 if(!back){
  if(p.z>springZ+threshold){
   if(p.z>10.21&&abs(p.x-4)>.57)return [4,max(9.9,p.z-2.11)]
   return [4,springZ]
  }
  if(p.z<springZ-.163&&aim!=='north')return [4,springZ]
  if(aim==='north'&&abs(p.x-4)>.36&&p.z> -3.087)return [4,springZ]
  const [x,z]=end.at(-1)
  return hypot(p.x-x,p.z-z)>threshold?[x,z]:null
 }
 if(p.z<springZ+.12){
  if(abs(p.x-4)>.193||p.z<springZ-.07)return [4,springZ]
 }
 return [4,18.047]
}
export function springHall(scene,p,shaft=()=>false){
 const baths=bathGuests(scene)
 let chosen=false,aim='east',face=null
 const active=()=>court(p)||chosen&&entrance(p)
 function move(dx,dz){
  if(chosen&&p.z>17.32&&dz>0)chosen=false
  if(!court(p)&&!(entrance(p)&&p.z+dz<17.312))return false
  const n=max(1,ceil(hypot(dx,dz)/.057))
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z)&&!shaft(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n)&&!shaft(p.x,p.z+dz/n))p.z+=dz/n
  }
  p.y=1.56+deck(p.z)
  if(p.z>17.32&&dz>0){chosen=false;aim='east'}
  return true
 }
 function ahead(back){
  const q=spot(p,aim,back)
  if(!q)return null
  const [x,z]=q,facing=angle(p,x,z)
  const target=aim==='east'?X:aim==='west'?W:4
  const near=abs(p.x-target)<4.281&&p.z< -1.85&&!back&&aim!=='north'
  const az=near?angle(p,target,-5.8):facing
  const label=back?'沿大堂回紅橋':p.z>5?'花燈大堂':aim==='east'?'東湯・清水閘':aim==='west'?'西湯・木桶浴池':'高臺藥櫃'
  return {facing,az,tilt:near?.018:back&&stair(p)?.224:p.z>4?-.18:aim==='north'?-.212:.021,label}
 }
 function action(){
  face=null
  if(entrance(p)){
   chosen=!chosen;aim='east'
   face=chosen?{yaw:PI,pitch:-.104}:{yaw:1.625,pitch:.017}
   return chosen?'穿過門簾到東側浴場　·　Q + W':'沿右側木廊到鍋爐房　·　Q + W'
  }
  if(!court(p))return null
  if(spring(p,X)){
   const full=baths.wash()
   aim='west'
   face={yaw:angle(p,X,-5.7),pitch:.056}
   return full?'水門抬起，泉水漸清':'水霧散開了　·　Q + W 去西湯'
  }
  if(spring(p,W)){
   baths.greet()
   aim='north'
   face={yaw:angle(p,W,-5.6),pitch:.092}
   return '水面傳來撲翅聲　·　Q + W 往高臺'
  }
  if(p.z< -8.01){
   face={yaw:angle(p,4,11),pitch:.016}
   return '俯看花燈大堂　·　C + W 回紅橋'
  }
  return null
 }
 function read(){
  if(entrance(p))return {name:'燈影湯屋・迴廊',hint:chosen?'Q + W 往花燈大堂　·　E 改走鍋爐房':'Q + W 往鍋爐房　·　E 改走浴場與高臺'}
  if(!court(p))return null
  const atX=spring(p,X),atW=spring(p,W),top=p.z< -8.01
  const name=atX?'東湯・清水閘':atW?'西湯・木桶浴池':top?'高臺藥櫃':stair(p)?'銅邊階梯':'花燈大堂'
  const hint=atX?aim==='west'?'Q + W 往西湯': 'E 拉水閘　·　看泉水變清':atW?aim==='north'?'Q + W 登高臺':'E 看浴客':top?'E 俯看大堂':('Q + W 往'+(aim==='east'?'東湯':aim==='west'?'西湯':'高臺'))
  return {name,hint:hint+'　·　C + W 回紅橋',springs:baths.read()}
 }
 return {read,move,ahead,action,active,toBath(){aim='east'},fromBath(){aim='west'},plan:{valid,east:east.at(-1),west:west.at(-1),top:north.at(-1)},subject:()=>face,tick:(dt,s)=>baths.tick(dt,p,s)}
}
