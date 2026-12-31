import {birdsOfPort} from './koriko-birds.mjs.js'
import {neighbors} from './locals.mjs.js'
import {fleet} from './boats.mjs.js'
import {signal} from './koriko-signal.mjs.js'
import {smooth,easeTo} from './animal.mjs.js'
import {person} from './people.mjs.js'
import {clockAndShutters} from './koriko-window.mjs.js'
import {yardLife} from './koriko-life.mjs.js'
import {stairGoal,upper,landingHint,insideBakery,onStairs} from './koriko-house.mjs.js'
const {sin,cos,min,max,PI,hypot,atan2,abs}=Math
const X=5140,Z=4510
export function harbor(T,scene){
 const neighborsHere=neighbors(T,scene),boats=fleet(T,scene),baker=person(T,scene,true),yard=yardLife(T,scene),clock=clockAndShutters(T,scene),gulls=birdsOfPort(T,scene),flag=signal(T,scene,boats.steamship)
 baker.root.position.set(X+18.147,18.08,Z+9.42);baker.root.scale.setScalar(1.085);baker.root.rotation.y=-.31
 let seen=false,greet=0,launch=-1,raised=false,lift=0,birds=0,home=true
 let loft=false,open=false,opening=0,close=0
 const inside=p=>p&&insideBakery(p.x-X,p.z-Z)
 const counter=p=>p.y>=17.78&&p.y<18.33&&hypot(p.x-X-16.35,p.z-Z-10.86)<4.12&&p.x>X+11.75&&p.z>Z+10.92
 const indoor=p=>inside(p)&&p.y>=17.7&&p.y<24.49
 const attic=p=>inside(p)&&p.y>=upper-.04&&p.y<=upper+.62
 const windowReach=p=>attic(p)&&hypot(p.x-X-14.137,p.z-Z-18.1)<3.337
 const dock=p=>p.y<4&&p.y>0&&hypot(p.x-X+4,p.z-Z-132)<6.5
 const visit=p=>loft&&indoor(p)?stairGoal:null
 function hint(p){
  if(!p||abs(p.x-X)>170||abs(p.z-Z)>170)return ''
  if(windowReach(p))return open?'E　掩上海窗　·　Q + W 下樓　·　C + W 回堡':'E　推開海窗'
  if(onStairs(p))return loft?'Q + W 往閣樓海窗　·　C + W 原路回堡':'Q + W 下樓　·　C + W 回堡'
  if(landingHint(p))return loft?'Q + W 上閣樓　·　E 取消':'E　沿樓梯看海'
  if(dock(p))return raised?'E 再次升旗　·　M 可選走回梯口':'E　升旗，看看外海的船怎麼回應'
  const pet=yard.hint(p)
  if(pet)return pet
  if(counter(p))return home?(yard.petHere()?'E　向麵包師和黑貓打招呼':'E　和麵包師聊聊'):'右手樓梯往閣樓　·　Q + W 去旗台'
  return neighborsHere.hint(p)
 }
 function action(p){
  if(!p||abs(p.x-X)>167||abs(p.z-Z)>163)return
  if(windowReach(p)){
   loft=false;open=!open
   return open?'走上窗前木階，按 P 拍海口。鐘樓旁的長坡通往旗台。':'窗扇回到原位了。'
  }
  if(landingHint(p)){
   loft=!loft
   return loft?'按住 Q + W 沿樓梯走到海窗。':'沿原路回到店裡。'
  }
  if(onStairs(p))return
  if(dock(p)){
   if(launch>=0&&launch<4.5)return '再等一會兒，看桅杆上的旗子'
   launch=0;flag.hoist();raised=true;home=true
   return '旗繩升起來了。看向海面，等遠方的船回應。'
  }
  const pet=yard.action(p)
  if(pet)return pet
  if(counter(p)){
   const old=seen;seen=true;greet=3.14;home=false
   if(!yard.greet())return '麵包師說，黑貓常去海窗對面的矮牆找朋友。'
   return old?'牠還記得你的腳步聲。窗外的矮牆上，也許還有朋友。':'黑貓抬起了耳朵。右手邊的樓梯可以上樓看海。'
  }
  return neighborsHere.action(p)
 }
 function draw(t,p){
  neighborsHere.draw(t,p)
  boats(p,t,flag.age)
  const d=hypot(p.x-X,p.z-Z)
  baker.root.visible=d<77
  if(baker.root.visible)baker.animate(t,0,sin(greet))
  yard.draw(t,p);clock.draw(t,p,opening)
  gulls.draw(t,birds,p)
  flag.draw(t,p)
 }
 function tick(dt,p,castle,observer=p){
  neighborsHere.tick(dt,p,castle);yard.tick(dt,p);gulls.tick(dt,observer,flag.age)
  if(!indoor(p))loft=false
  opening=easeTo(opening,+open,3.16,dt)
  flag.tick(dt,p)
  greet=max(0,greet-dt);if(launch>=0)launch+=dt
  lift=abs(p.z-Z-131)<13&&abs(p.x-X)<19||flag.age>=0&&flag.age<5?1:0
  birds=easeTo(birds,lift,lift?1.8:.58,dt)
 }
 function restore(q){
  neighborsHere.restore(q?.locals);seen=!!q?.bread;raised=!!q?.signal;greet=0;launch=-1;home=true;birds=0
  flag.restore(raised);gulls.reset()
  loft=false;open=q?.seaWindow===true;opening=Number(open);yard.load(q?.yard,seen)
 }
 const contact=(x,y,z,r,h)=>neighborsHere.contact(x,y,z,r,h)||yard.contact(x,y,z,r,h)
 function peek(p,yaw,dt,first){
  // The opened casement only changes eye relief in first person. It never
  // moves the player, aims for them or substitutes a panorama for the sea.
  const near=first&&windowReach(p)&&open
  const target=near?opening*(1-smooth(.087,.4,abs(atan2(sin(yaw+.066),cos(yaw+.066)))))*smooth(15.41,16.7,p.z-Z):0
  close=near?easeTo(close,target,6.4,dt):0
  return 35.4*close
 }
 return {contact,draw,tick,shutter:yard.shutter,listening:yard.listening,hint,indoor,action,restore,visit,peek,gesture:yard.gesture,stoopEye:yard.stoopEye,petFrame:yard.petFrame,touch:yard.touch,takeBirdCall:gulls.takeBirdCall,
  save:()=>({bread:seen,signal:raised,locals:neighborsHere.save(),seaWindow:open,yard:yard.save()}),
  toPier:()=>!home,info:()=>({seen,greet,launch:flag.age,daybreak:flag.auto,hoist:flag.levels,raised,birds,home,residents:neighborsHere.info(),
   loft,open,opening,hour:clock.hour,...yard.info()})}
}
