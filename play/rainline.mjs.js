import {tideway,twilightWater,A,B,track,boardZ,porch,deck,ramp,rise} from './art/tideway.mjs.js'
import {railcar} from './art/railcar.mjs.js'
import {soft} from './art/anatomy.mjs.js'
const {max,min,hypot,sin,cos,abs,PI,atan2}=Math
const pace=29.06,runUp=5.32,total=A-B,top=total/(pace-runUp)
const acceleration=u=>u**3*(1-.5*u)
const eye=1.56,threshold=1.71,close=.927,start=threshold+close,end=start+pace
const nearStation=(x,z,s)=>hypot(x-s,z-boardZ)
const home=(p)=>p.x>1.64&&p.x<6.36&&abs(p.z-boardZ)<3.19
const outbound=[[4,boardZ],[1.56,boardZ],[-10.68,boardZ],[A,boardZ]]
const remote=[[B,boardZ],[porch,boardZ],[porch,96.37],[porch,89.51],[porch,78.57],[porch,73.85]]
const clamp=(x,a,b)=>max(a,min(b,x))
const mix=(a,b,u)=>a+(b-a)*u
// Integral of smoothstep with zero acceleration at each coasting join.
// The car never changes direction while passengers are crossing a door.
export function odometer(t){
 t=clamp(t,0,pace)
 if(t<runUp)return top*runUp*acceleration(t/runUp)
 if(t>pace-runUp)return total-top*runUp*acceleration((pace-t)/runUp)
 return top*(t-runUp*.5)
}
function next(p,path,back){
 let index=0,best=Infinity
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z
  const u=clamp(((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz),0,1)
  const d=hypot(x+u*dx-p.x,z+u*dz-p.z)
  if(d<best){index=back?j-1:j;best=d}
 }
 while(path[index]&&hypot(path[index][0]-p.x,path[index][1]-p.z)<.107)index+=back?-1:1
 return path[index]
}
export function rainline(scene,p,twilight){
 const rail=railcar(scene),shore=tideway(scene),water=twilightWater(scene,twilight)
 let state='shore',age=0,t=0,X=A,travel=0,speed=0,open=1,visits=0,away=false,chosen=false,face=null,seat=false
 let footX=0,footZ=0,from,sign=-1
 const riding=()=>state!=='shore'
 const inYard=()=>away||p.x<1.651&&p.z>100
 const key=()=>riding()||inYard()||chosen&&home(p)
 const platform=()=>away?B:A
 const atDoor=()=>nearStation(p.x,p.z,platform())<1.963
 const look=(x,z,pitch)=>({yaw:atan2(x-p.x,z-p.z),pitch})
 function action(){
  face=null
  if(riding()){
   if(state!=='sailing')return state==='boarding'?'先等門關上':'列車靠站了'
   seat=!seat;face={yaw:seat?PI+.321*sign:sign*.601,pitch:.028}
   return seat?'山那邊還亮著燈':'車窗外是海'
  }
  if(away&&p.z<79.78){
   face=look(B,track,.071)
   return '潮線盡頭　·　C + W 循棧道回月台'
  }
  if(atDoor()){
   from={x:p.x,z:p.z,y:p.y};sign=away?1:-1;age=0;state='boarding';chosen=false;seat=false
   face={yaw:sign*.542,pitch:.013}
   return away?'沿著來時的潮汐回渡口':'海上列車　·　等門關上就出發'
  }
  if(home(p)&&!away){
   chosen=true;face=look(A,track,.013)
   return '西岸的舊渡口　·　Q + W 前往月台'
  }
  return null
 }
 function cancelRide(){
  if(!riding())return ''
  // The inn uses the *same* position for the aisle and the footpath.
  // Restore the point actually walked to, not the middle of the track.
  Object.assign(p,from)
  state='shore';age=footX=footZ=speed=0;open=1;seat=false;face=null
  X=platform();travel=X-A
  tick(0,0,0)
  return '已下車　·　回到'+(away?'潮音站':'渡口月台')
 }
 function guide(back){
  if(riding())return {az:sign*.478,facing:0,tilt:.023,label:'海上列車'}
  if(!key())return
  const path=away?remote:outbound,point=next(p,path,back)
  if(!point){
   if(!away&&back){
    const facing=atan2(4-p.x,123-p.z)
    return {facing,az:facing,tilt:0,label:'隧道'}
   }
   return null
  }
  const [x,z]=point,facing=atan2(x-p.x,z-p.z)
  const title=away&&!back?'潮音候車亭':back&&!away?'林間渡口':'月台'
  const near=!away&&!back&&p.x<-13||away&&back&&p.z>104
  const az=near?atan2(platform()-p.x,track-p.z):facing
  return {facing,az,tilt:near?.021:away?.078:-.065,label:title}
 }
 function stairAt(x,z,western=away){
  if(western){
   if(z>=104.44&&z<=107.22&&x>=B-16.88&&x<=B+6.88)return deck
   if(abs(x-porch)<=1.071&&z>=77.131&&z<=105.738)return rise(z)
   if(abs(x-porch)<1.148&&z>=73.079&&z<=77.77)return rise(z)
  }else{
   if(x>=A-22.03&&x<=A+7.54&&z>=104.44&&z<=107.22)return deck
   if(abs(z-boardZ)<=1.006&&x>=A+7.02&&x<1.71)return ramp(x)
   if(abs(z-boardZ)<=1.006&&x>=1.71&&x<6.352)return -.708
  }
  return null
 }
 function move(dx,dz){
  if(riding())return true
  if(!(inYard()||p.x+dx<1.65&&abs(p.z+dz-boardZ)<1.01&&p.z>100))return false
  const steps=max(1,Math.ceil(hypot(dx,dz)/.084))
  for(let n=0;n<steps;n++){
   const x=p.x+dx/steps,z=p.z+dz/steps
   if(stairAt(x,p.z)!=null)p.x=x
   if(stairAt(p.x,z)!=null)p.z=z
   const y=stairAt(p.x,p.z)
   if(y!=null)p.y=eye+y
  }
  if(!away&&p.x>1.65&&dx>0)chosen=false
  return true
 }
 function tick(dt,dx,dz){
  t+=dt
  if(riding()){
   age+=dt
   const before=odometer(age-start-dt),distance=odometer(age-start)
   speed=clamp((distance-before)/max(.00001,dt*top),0,1)
   X=platform()+sign*distance;travel=X-A
   open=1-soft(threshold,start,age)+soft(end,end+close,age)
   if(age<threshold){
    const align=soft(0,.74,age),cross=soft(.437,threshold,age)
    p.x=mix(from.x,X,align)
    p.z=mix(mix(from.z,boardZ,align),track,cross)
    p.y=deck+eye+.045*sin(PI*cross)
   }else if(age<end+close){
    state=age<start?'closing':age<end?'sailing':'opening'
    // Allow a stroll down the moving aisle. Align with the open doorway
    // during the final deceleration instead of snapping back to the step.
    const air=soft(start,start+.5,age)*soft(end-1,end-4.81,age)
    footX=clamp(footX+dx*air,-5.68,5.68)
    footZ=clamp(footZ+dz*air,-.532,.532)
    const centre=soft(end+close,end-4.14,age)
    p.x=X+footX*centre;p.z=track+footZ*centre
    p.y=deck+eye+speed*(.016*sin(travel*.637)+.007*cos(travel*1.5))
   }else{
    state='leaving'
    const v=soft(end+close,end+close+threshold,age)
    p.x=X;p.z=mix(track,boardZ,v);p.y=deck+eye+.047*sin(v*PI)
    if(v>=1){
     away=!away;state='shore';age=0;open=1;footX=footZ=0;visits++
    }
   }
  }else if(!home(p)&&!inYard())chosen=false
  const d=hypot(X-p.x,p.z-track)
  shore(p,t);water(t,X,speed)
  rail.train.visible=d<187
  if(rail.train.visible)rail.sync(X,deck,track,open,travel,speed,d)
 }
 function read(){
  if(!key()&&!home(p))return null
  let name='石灘',hint=''
  if(riding()){
   name='海上列車'
   hint=state==='sailing'?'E 換看另一側　·　沿車廂走動　·　即將抵達'+(away?'舊渡口':'潮音站'):state==='boarding'||state==='closing'?'正在上車，留意月台縫隙':'抵達月台，等車門開啟'
  }else if(inYard()){
   name=away?p.z<79.78?'潮音候車亭':p.z<103?'潮音島・棧道':'潮音站':'渡口月台'
   hint=atDoor()?(away?'E 搭回渡口　·　Q + W 往候車亭':'E 搭海上列車　·　C + W 回隧道'):
    away?(p.z<79.78?'E 看海　·　C + W 循原路回車站':'Q + W 往候車亭　·　C + W 回站搭車'):'Q + W 往車門　·　C + W 回岸'
  }else hint=chosen?'Q + W 走到月台　·　C + W 回隧道':'E 看向海上列車　·　Q + W 往燈火坡街　·　C + W 回隧道'
  return {name,hint,rail:{state,away,x:X,open,speed:speed*top,visits}}
 }
 return {read,tick,action,guide,move,cancelRide,plan:{A,B,boardZ,track,porch,stairAt},subject:()=>face,selected:key,aboard:riding}
}
