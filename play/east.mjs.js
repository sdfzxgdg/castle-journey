import {driftRoute} from './sea-route104.mjs.js'
import {hall,quietSea,tide} from './echo-sea.mjs.js'
import {slip,buoy} from './landings.mjs.js'
import {path,gap} from './paths.mjs.js'
const {atan2,abs,sin,cos,min,max,hypot}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
const wrap=x=>atan2(sin(x),cos(x))
export const gate={x:8040,z:4644,label:'北側水門'},court={x:8040,z:4672,label:'潮庭'}
export {buoy}
export const channel=path([[slip.x,slip.z],[8352,4220],[8349,4253],[8332,4298],[8280,4351],[8220,4385],[8130,4410],[8082,4417],[8057,4430],[8043,4450],[8040,4464],[buoy.x,buoy.z]])
export function onChannel(p){
 if(p.x<8000||p.x>8404||p.z<4136||p.z>4512)return null
 const edge=channel.near(p)
 if(edge.offset>(edge.k<119?18:43))return null
 return edge
}
// Dry feet, the shore carry, drift, and safe braking all go through the
// original pilot. Do not write a new pose or call the launch control.
export function steerShip(p,back,input){
 if(p.mini||!['land','swim'].includes(p.mode))return null
 const spot=onChannel(p)
 if(!spot)return null
 const {k,offset}=spot,left=back?k:channel.end-k,goal=back?slip:buoy
 const dist=gap(p,goal),lake=p.mode==='swim'
 if(dist<(lake?1.66:.87))return {drive:0,moor:true,boost:false,arrived:true}
 const ahead=min(max(2.3,abs(p.v)*.85+3.8),max(3,15-offset))
 const q=channel.at(k+(back?-1:1)*ahead)
 const angle=atan2(q.x-p.x,q.z-p.z)
 const straight=k>115&&k<channel.end-77&&offset<13
 const push=!!input.boost&&(!lake||straight)&&dist>11
 const drive=clamp(dist/(lake?14:5.4),.19,push&&lake?.65:1)
 return {travelYaw:angle,yaw:angle,drive,boost:push,pitch:lake?.185:.21}
}
export const inDeepRoute=s=>gap(s,buoy)<40
export function subLine(port){
 // A launch from any bearing near the twin lights converges to the open
 // meridian outside the reef. Only the voluntary return uses the bow socket.
 return path([[port.x,port.z],[8040,4560],[8040,4612],[8040,gate.z],[court.x,court.z]])
}
export function trimDepth(length){
 return min(46,max(0,length-7)*.37+.75)
}
export function steerSub(p,data,line,back,input,route=null){
 const {yaw,dy,speed,turn,port,homeYaw,aligning}=data
 if(aligning)return null
 const {offset,k}=line.near(p)
 const dist=gap(p,back?port:route?.target??court)
 const q=line.at(k+(back?-1:1)*clamp(7+abs(speed)*1.5-offset*.33,3,route?.look??15))
 const slow=dist<19
 const stop=dist<(back?1.8:1.65)
 const angle=stop?(back?homeYaw:route?.bearing??0):atan2(q.x-p.x,q.z-p.z)
 const error=wrap(angle-yaw)
 const steer=clamp(-1.94*error+.92*turn,-1,1)
 // Ease into the last metres, then feather the fins. The only automatic
 // latching is the existing, player-initiated E capture at the bow.
 const trimError=route?.look?abs(p.y+route.trim(k+(back?-1:1)*7)):0
 const target=stop?0:min(input.boost?6.42:4.84,dist*.39)*clamp((9-trimError)*.18,0,1)*clamp((1.36-abs(error))/.76,0,1)
 const drive=clamp((target-speed)*.91+target*(.27+.061*target)/(input.boost?4.25:2.8),-1,1)
 const depth=back&&dist<15?.75:(route?.trim||trimDepth)(k+(back?-1:1)*8)
 const rise=back&&dist<20&&p.y<-.96?1:clamp((-depth-p.y)*.43-dy*.22,-1,1)
 const landing=back&&dist<18
 return {drive,strafe:steer,rise,boost:!slow&&!!input.boost,yaw:landing?homeYaw+Math.PI:yaw,pitch:landing?.27:back&&k<120?-.13:route?.tilt??(k<110?.214:.045),arrived:stop&&abs(speed)<.22&&(!back||abs(p.y-port.y)<.5&&abs(dy)<.68)}
}

export function crossing(){
 let line=null,socket=null,lastWay=false,inside=false
 let tour=null,outbound=false,station='',selected=false
 function excursion(fish){
  const p=fish.position
  if(fish.phase!=='sailing')return null
  if(tour?.leaveHall)return null
  if(!tour&&(p.z<4656||p.z>4729||Math.abs(p.x-8040)>9||p.y> -20||!inDeepRoute(fish.helmData().port)))return null
  return {label:!tour?'繞東礁回母堡':outbound?'轉往母堡':'循外礁折返潮庭',select(){
   if(!tour){
    tour=driftRoute(track(fish).port,court,true)
    tour.leaveHall=p.z>4684
    inside=false;line=null
    outbound=false
   }else outbound=!outbound
   station=tour.station(p,!outbound).label
   lastWay=false
   return station+'　·　W + Q 循海流航行'
  }}
 }
 function reset(){tour=null;line=socket=null;lastWay=inside=selected=false;quietSea()}
 function invite(p){
  if(p.z<4656||p.z>4735||Math.abs(p.x-8040)>21||p.y> -20)return false
  tour=null;inside=!inside;lastWay=false;selected=true;line=null;return true
 }
 function track(fish){
  const f=fish.helmData()
  if(socket!==f.port||!line||gap(line.at(0),f.port)>.01){socket=f.port;line=inside?path([[f.port.x,f.port.z],[8040,4560],[8040,gate.z],[8040,hall.z]]):subLine(f.port)}
  return f
 }
 function steer(s,fish,back,input){
  if(s.mini||s.mode!=='land'&&s.mode!=='swim')return null
  let data=null
  if(!fish.active)data=steerShip(s,back,input)
  else if(fish.phase==='sailing'&&inDeepRoute(s)){
   const f=track(fish)
   if(tour){
    const p=fish.position
    if(tour.leaveHall){
     station='穿回潮庭'
     data=steerSub(p,f,line,false,input)
     // Exit below the gallery beam before ascending through the eastern slit.
     if(data?.arrived){tour.leaveHall=false;data.arrived=false}
     return data
    }
    data=steerSub(p,f,tour.line,!outbound,input,tour)
    station=tour.station(p,!outbound).label
    lastWay=!outbound&&gap(p,f.port)<28
    if(data?.arrived){
     if(!outbound&&p.y< -1.28)data.arrived=false
     else tour=null
    }
    return data
   }
   if(line.near(fish.position).offset<53){
    data=steerSub(fish.position,f,line,back,input,inside?{target:hall,bearing:0,tilt:-.04}:null)
    if(back||data?.arrived)selected=false
   }
  }
  if(data)lastWay=back
  return data
 }
 function cue(s,fish){
  if(s.mini||s.mode!=='land'&&s.mode!=='swim')return null
  if(fish.active){
   if(fish.phase!=='sailing'||!inDeepRoute(s))return null
   const f=track(fish),p=fish.position,{k,offset}=line.near(p)
   if(tour){
    const heading=tour.leaveHall?court:tour.station(p,!outbound)
    station=heading.label
    return {heading,hint:station+'　·　W + Q 循海流　·　E 回聲或轉向'}
   }
   const close=gap(p,f.port)<3.9,ready=close&&p.y>=-1.28&&abs(f.speed)<1.6&&abs(f.dy)<.9
   const through=p.z>4650,home=lastWay
   const heading=home?{...f.port,label:'母堡船首'}:p.z<4643?gate:inside?hall:court
   let hint='W + Q 循原路回母堡　·　V 換視角'
   if(offset>=53)hint='W + Q 沿來路回船首　·　空白上浮　·　水面停穩 E 召回'
   else if(through&&!home)hint=selected?(inside?'W + Q 進花房':'W + Q 回潮庭'):inside?'琉璃花房　·　N 回聲　·　W + Q 回母堡':'J 標記花房　·　N 回聲　·　W + Q 回母堡'
   else if(!home&&p.y< -4)hint='N 回聲　·　V 換視角　·　W + Q 返航'
   else if(home&&close)hint=ready?'已靠近母堡　·　鬆開方向，按 E 接合':'W + Q 靠近船首浮穩　·　E 接合'
   if(!home&&close&&ready&&p.z<4502&&abs(f.speed)<.21)hint='V 從前窗靜看小魚　·　W + Q 隨魚群下潛　·　E 回裝'
   if(home&&close&&ready&&tide.active)hint='浪群正游過雙燈　·　E 接合後看向外海'
   if(!close&&p.y>=-1.3)hint='水面停穩 E 召回零件　·　W + Q 回母堡'
   else if(!close&&p.y>=-3)hint='空白上浮，停穩 E 回裝　·　W + Q 回母堡'
   if(f.aligning)hint='正在對準母堡船首　·　E 取消'
   return {heading,hint}
  }
  const c=onChannel(s)
  if(!c)return null
  const home=lastWay,atPier=gap(s,slip)<11,atSea=gap(s,buoy)<5
  const target=home?slip:buoy
  const n=home?max(0,c.k-50):min(channel.end,c.k+50)
  const heading=(atPier&&home||atSea&&!home)?target:{...channel.at(n),label:home?'回港航道':c.k<120?'灣口':'往雙燈',distance:home?c.k:channel.end-c.k}
  let hint='W + Q 回坡腳　·　Shift 加速'
  if(home&&atSea&&tide.active)hint='外海有浪群游過　·　V 看海　·　W + Q 沿浮標回港'
  else if(atPier)hint='G 下堡走盤山道　·　Q + W 駕堡出灣'
  else if(atSea)hint=abs(s.v)>.08?'雙燈深水區　·　鬆開方向停穩後按 E':'E 放艇　·　W + Q 駕堡回港'
  else if(home)hint='W + Q 沿浮標回坡腳'
  return {heading,hint}
 }
 // Sit slightly lower at the front window when looking out under the
 // floating waterline. This affects the eye only. W still follows the
 // original yaw and depth input, and an upward glance releases the bias.
 function window(fish,pitch){
  if(fish?.phase!=='sailing')return null
  const p=fish.position
  if(p.y< -2.36||gap(p,buoy)>38)return null
  const f=fish.helmData()
  const smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k)}
  const blend=smooth((p.y+2.31)/1.24)*smooth((38-gap(p,buoy))/14)
    *smooth((2.3-abs(f.speed))/1.83)*smooth((.57-abs(pitch))/.47)
  if(blend<.0001)return null
  return {rise:.19-.493*blend,look:pitch+.317*blend}
 }
 return {steer,cue,reset,invite,window,excursion,get selected(){return selected},get touring(){return !!tour},get station(){return station},get inside(){return inside},get homeView(){return lastWay},aboard(){tour=null;lastWay=true},launched(){reset()}}
}
