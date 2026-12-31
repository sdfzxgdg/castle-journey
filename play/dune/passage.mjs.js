import {inside,gap,step,shelf} from './basin.mjs.js'
const {hypot,atan2,min,max,abs}=Math
const range=(s,x,z)=>hypot(s.x-x,s.z-z)
const point=(x,z,label,y)=>({x,z,label,y})
const shaft=point(3900,1176,'白沙井・天窗',shelf),gate=point(4160,1150,'岩拱入口',142)
const coast=point(2960,1110,'西岸・吊索飛艇',51)
const sky=point(1603,3370,'雲根浮城・外環',892)
export const places=[
 [5380,1514,142,'風車谷磨坊群'],[4920,1350,208,'乾河床'],[4485,1220,206,'孢霧林邊緣'],[4156,1152,67,'白沙井岩口'],[4056,1176,54,'落沙迴廊'],[3977,1176,42,'地下淨林'],[3900,1176,49,'白沙井天窗'],[3490,1120,310,'沙海'],[2980,1110,200,'潮甲獸海岬'],[2580,1152,108,'佩吉特飛艇']]
const resetRescue=()=>({call:null,from:null,drop:null,cargo:'unseen',settled:0,herd:0,approachAge:0,rods:0})
export const wind={phase:'',released:false,entered:false,...resetRescue(),age:0,reveals:0,stop:false,around:false}
// A map change replaces the steering suggestion only. A returning player
// must still find the same herd, the same airship and a running rescue clock.
export function chartWind(s,aim){
 const under=inside(s.x,s.z)&&s.y<181
 wind.phase=under?'cave':aim===23?'approach':aim===8?'village':''
 wind.entered=under&&gap(s.x,s.z)<67
 wind.stop=false;wind.around=false
}
export function resetWind(q={}){
 Object.assign(wind,{released:false,...resetRescue(),age:0,reveals:0})
 chartWind(q,q.aim)
 if(q.mode==='land'&&range(q,4160,1150)<53)wind.phase='cave'
}
export function windTick(s,dt,aim,otherRoute=false){
 if(wind.released)wind.age+=dt
 // A direct approach has its own clock and never counts as a shaft reveal.
 else if(s.x<3812&&range(s,3370,1120)<930)wind.approachAge+=dt
 if(wind.phase==='ring'&&s.mode==='air'&&range(s,sky.x,sky.z)>80)wind.phase=''
 const shore=range(s,coast.x,coast.z)
 if(wind.stop&&(shore>43||s.y>116||s.mode!=='air'||abs(s.v)>12))wind.stop=false
 if(inside(s.x,s.z)&&s.y<178&&s.x<4074){
  wind.phase='cave'
  if(gap(s.x,s.z)<67){wind.released=false;wind.entered=true}
 }
 if(wind.phase==='cave'&&s.x>4106&&s.mode==='land')wind.entered=false
 if(s.mode==='land'&&!otherRoute){
  if(range(s,5480,1550)<31&&(aim===8||aim===23))wind.phase='launch'
  if(range(s,4160,1150)<53&&(!wind.phase||aim===23||wind.phase==='approach'))wind.phase='cave'
 }
 if(s.mode==='air'){
  if(wind.phase==='launch'||wind.phase==='cave'&&s.x>4106&&s.y>199){wind.phase=otherRoute?'':'approach';wind.entered=false}
  // Air over the roof is not enough. Visit the chamber, then cross the rim.
  if(wind.phase==='cave'&&wind.entered&&gap(s.x,s.z)<49&&s.y>242&&!wind.released){
   Object.assign(wind,resetRescue());wind.phase=otherRoute?'':'coast';wind.age=0;wind.entered=false;wind.released=true;wind.reveals++;return '紅眼群潮　·　往西看，牠們正奔向海岸'
  }
  // Manual pilots need a visible stretch of beach to pause over, not a
  // one-metre invisible switch. Keep precision braking for guided arrivals.
  if(!otherRoute&&shore<32&&abs(s.v)<4.8&&s.y>29&&s.y<104){
   if(!wind.phase){wind.phase='coast';if(!wind.released){wind.age=wind.approachAge;wind.released=true}}
   if(wind.phase==='coast')wind.stop=true
  }
  if(wind.phase==='sky'&&range(s,2200,4140)<35)wind.around=true
  if(wind.phase==='sky'&&wind.around&&range(s,sky.x,sky.z)<1.45&&abs(s.v)<1.5)wind.phase='ring'
 }
}
export function windTarget(s,back=false){
 if(!wind.phase)return null
 const p=wind.phase
 if(p==='launch')return gate
 if(p==='approach')return gate
 if(p==='coast')return coast
 if(p==='sky'&&!wind.around)return point(2200,4140,'外環東南側',948)
 if(p==='sky'||p==='ring')return sky
 if(p!=='cave')return null
 if(s.x<3770||s.x>4260||s.z<1030||s.z>1290)return null
 if(back)return s.x<4121?point(4140,1178,'岩口'):gate
 if(gap(s.x,s.z)<34&&s.mode!=='land')return point(3900,1176,'向上穿出天窗',274)
 if(s.x>4127&&abs(s.z-1176)>5)return point(4130,1176,'白沙岩拱')
 if(s.x>4040)return point(4020,1176,'流沙坡')
 return shaft
}
export function followWind(s,back,boost){
 const a=windTarget(s,back)
 if(!a||!['air','land'].includes(s.mode))return null
 const p=wind.phase,air=s.mode==='air'
 if(p==='launch'||!air&&p!=='cave'||back&&p!=='cave')return null
 let angle=atan2(a.x-s.x,a.z-s.z),d=range(s,a.x,a.z)
 if(!air){
  const v=d<1.25?0:min(1,d/3.8)
  return {travelYaw:angle,yaw:v?angle:back?1.57:-1.57,drive:v,boost:d>7,pitch:s.x>4100?.105:back?-.24*step(3930,3980,s.x):
    .685*step(3952,3992,s.x)*step(4110,4065,s.x)-.37*step(3960,3900,s.x)}
 }
 if(p==='ring')return {drive:0,rise:0,yaw:-2.645,pitch:-.23}
 let y=p==='approach'?321:p==='sky'?948:p==='cave'?302:51
 let speed=d<1?0:min(1,d/(boost?36:16))
 if(p==='cave'&&gap(s.x,s.z)>24&&s.y<205){
  // Centre a pilot who took off early before climbing. Stay below the
  // lowest side window rather than pushing against the rock.
  y=min(157,Math.max(103,s.y))
  if(s.x>4096)y=159
 }else if(p==='cave'||p==='approach'&&s.y<263||p==='sky'&&s.y<900&&d<1150)speed=0
 if(p==='coast'&&s.x>3820&&s.y<283){speed=0;y=301}
 if(p==='coast'){
  // Keep clearance over the lip, then settle parallel to the falling
  // dunes instead of a second climb followed by a steep dive.
  const u=max(0,min(1,(s.x-2960)/868))
  y=51+249*u*(.701+.299*u)
 }
 let rise=abs(y-s.y)<2?0:Math.sign(y-s.y)
 if(p==='coast'&&wind.stop&&d<1.5&&abs(s.v)<1.5&&abs(s.y-y)<2)return {drive:0,rise:0}
 if(p==='approach'){
  const u=step(260,80,d)
  // Frame the arch beside the castle instead of pointing straight at its feet.
  const gateYaw=atan2(4090-s.x,1176-s.z)
  const pitch=atan2(max(0,s.y-177),range(s,4090,1176)+28)
  return {travelYaw:angle,yaw:gateYaw+.265*u,drive:speed,rise,boost,pitch:max(.2,min(.95,pitch))+.068}
 }
 if(p==='coast'){
  // During guided descent, follow the shoreline into a three-quarter
  // view of the oncoming front. Leave steering and the offshore scope
  // independent of this orbit. Once stopped, do not reclaim a free look.
  if(wind.stop)return {travelYaw:angle,drive:speed,rise,boost}
  const onRim=step(3754,3890,s.x),along=step(3570,3210,s.x),front=step(3300,2988,s.x)
  return {travelYaw:angle,yaw:-1.62+.31*onRim+1.35*along+.89*front,drive:speed,rise,boost,
   pitch:.382-.063*onRim-.066*along-.066*front}
 }
 const west=p==='cave'
 return {travelYaw:angle,yaw:p==='sky'&&!wind.around&&s.z<3260&&s.z>1930?atan2(1240-s.x,2700-s.z):p==='sky'&&wind.around&&d<55?-2.645:west?-1.56:angle,drive:speed,rise,boost,pitch:west?-.45+.8*step(157,243,s.y):p==='sky'?(wind.around&&d<150?.42:-.13):.34}
}
export function windCue(s){
 const p=wind.phase
 if(p==='launch')return 'G 下堡看滑翔翼　·　F 起飛後按住 Q + W 飛往白沙井'
 if(p==='approach')return range(s,4160,1150)<7?'F 降落　·　兩面風旗之間是岩口':range(s,4160,1150)<360?'風旗後方有落沙　·　Q + W 靠近岩口':'Q + W 循乾河床前進　·　T 三倍速'
 if(p==='cave')return s.mode==='air'?'空白鍵上升出井　·　或 Q 鎖定後按 W':gap(s.x,s.z)<29?'F 起飛　·　按住空白鍵穿出天窗，向西看潮甲獸群':s.x<3980?'左側地下河　·　Q 鎖定方向，W 到大天井':s.x<4086?'流沙坡　·　沿石化樹根下行':'G 下堡　·　按 Z 讓城堡跟你走進岩拱'
 if(p==='coast')return wind.stop?(wind.call==null?'E 引導幼蟲返岸　·　N 望遠鏡　·　J 續往雲根浮城':wind.cargo==='resting'?'幼蟲已著地，紅潮漸歇　·　V 離開望遠鏡　·　J 續航':'吊索緩降中　·　V 自由觀察　·　J 續航'):'順路看看　·　W + Q 隨蟲潮去西岸　·　再按 Q 解鎖'
 if(p==='sky')return 'Q + W 爬升飛往西海　·　T 三倍速'
 if(p==='ring')return s.mode==='land'?'G 下堡　·　Q + W 往月泉升降口':'停穩按 F 降落　·　G 下堡進庭園'
}

