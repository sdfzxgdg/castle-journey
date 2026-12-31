// Farm time comes from the same 112-day calendar as the mobile house.
// All positions here are relative to the crossing, except API pedestrian p.
import {daylight} from './almanac.mjs.js'
import {smooth} from './animal.mjs.js'
const {min,max,abs,hypot,exp,floor}=Math
export const X=3640,Y=114,Z=4710
export const villageState={}
export const cropNames=['插秧','抽穗','收稻','休耕']
export function riceYear(day=daylight.day,phase=0){
 const age=((day+16+phase)%112+112)%112
 const reaped=smooth(54,68,age)
 const ripe=smooth(30,54,age)
 const green=smooth(0,31,age)
 const winter=smooth(69,91,age)
 const high=(.189+.775*green)*(1-reaped)+.139*reaped
 const water=1-smooth(39,61,age)+smooth(94,112,age)*.86
 const season=floor(age/28)
 return {age,season,name:cropNames[season],height:high,ripe,reaped,green,winter,water}
}
const v=villageState
export function restoreFarm(m){
 const gates=m?.gates
 const gate=[0,1].map(i=>Array.isArray(gates)&&gates[i]===true)
 Object.assign(v,{visit:-1,water:0,rain:false,override:false,
  lantern:m?.lantern===true,lamp:m?.lamp===true,loft:m?.loft===true,opened:m?.opened===true,
  blanket:m?.sprout===true?1:0,sprout:m?.sprout===true,bath:m?.bath===true,journal:m?.journal===true,filled:m?.filled===true,
  tea:0,gate,lift:gate.map(Number),pool:gate.map(a=>a?1:0),bucket:m?.filled===true?1:0,
  latch:m?.opened===true?1:0,last:'',since:60,spritz:0,
  album:m?.journal===true?1:0,light:m?.lantern===true?1:0,desk:m?.lamp===true?1:0})
}
restoreFarm()
export const saveFarm=()=>({lantern:v.lantern,lamp:v.lamp,loft:v.loft,opened:v.opened,sprout:v.sprout,bath:v.bath,
 journal:v.journal,filled:v.filled,gates:v.gate.slice()})
export function stepFarm(dt,p,walking){
 const d=1-exp(-3.8*dt)
 v.since+=dt
 for(let i=0;i<2;i++){
  v.lift[i]+=(Number(v.gate[i])-v.lift[i])*(1-exp(-1.95*dt))
  v.pool[i]+=(v.lift[i]-v.pool[i])*(1-exp(-.68*dt))
 }
 if(walking&&p.y>114&&p.y<116.17&&abs(p.x-X+31)<1.82&&abs(p.z-Z+51.98)<1.93)v.opened=true
 if(walking&&p.y>117.2&&p.x<X-22&&p.x>X-28&&p.z<Z-52&&p.z>Z-62)v.loft=true
 v.latch+=(Number(v.opened)-v.latch)*d
 v.blanket+=(Number(v.sprout)-v.blanket)*d
 v.album+=(Number(v.journal)-v.album)*d
 v.light+=(Number(v.lantern)-v.light)*d
 v.desk+=(Number(v.lamp)-v.desk)*d
 v.tea=max(0,v.tea-dt)
 v.spritz=max(0,v.spritz-dt)
 if(v.water>0){
  v.water=max(0,v.water-dt)
  if(v.water<3.86)v.bucket=min(1,v.bucket+dt*.329)
  v.filled=v.bucket>.93
 }
}
const places=[
 ['pump',-36.27,-50.43,2.211,1.79],['tea',-33.94,-56.822,2.343,1.76],['stove',-38.288,-61.139,1.951,1.74],['desk',-24.83,-55.021,2.247,1.79],
 ['album',-24.789,-53.687,2.928,4.07],['mat',-23.314,-57.794,1.779,4.056],
 ['orchard',-9.05,-104.001,2.792,8.21],['left',-6.4,-19.42,2.655,.912],['right',6.4,-19.42,2.655,.912]]
export function farmHere(p){
 if(!p||abs(p.x-X)>44||abs(p.z-Z)>110)return ''
 const x=p.x-X,y=p.y-Y,z=p.z-Z
 let best=Infinity,key=''
 for(const [tag,u,w,r,base] of places){
  if(tag==='orchard'?y<5:base>3?y<3.218||y>4.817:y>2.22||y<-.306)continue
  const d=hypot(x-u,z-w)
  if(d<r&&d<best){best=d;key=tag}
 }
 return key
}
const labels={pump:'壓井水',tea:'在暖桌邊沏茶',desk:'調整書桌燈',stove:'掀鍋看看',album:'翻開田野筆記',mat:'掀開閣樓的舊布',orchard:'看看乾燥架的收成'}
export function farmHint(p){
 const k=farmHere(p)
 if(!k)return ''
 const i=k==='left'?0:1
 if(k==='left'||k==='right')return 'E　'+(v.gate[i]?'放下':'提起')+'水閘　·　'+riceYear().name
 return 'E　'+(k==='album'&&v.journal?'合上田野筆記':labels[k])
}
export function noteFarm(k){
 v.last=k;v.since=0
}
export function performFarm(k,walk=false){
 if(!k)return ''
 noteFarm(k)
 const c=riceYear()
 if(k==='left'||k==='right'){
  const i=k==='left'?0:1
  v.gate[i]=!v.gate[i]
  return v.gate[i]?'水從閘下湧進支渠，'+['田裡剛插下秧。','稻葉開始抽穗。','金黃的稻穗等人收割。','休耕的田裡留著短茬。'][c.season]:'水閘落下，支渠漸漸退水。'
 }
 if(k==='pump'){v.water=4.3;v.bucket=0;v.filled=false;return '井水流進木桶，旁邊的石階通往前廊。'}
 if(k==='tea'){v.lantern=true;v.tea=22;return '茶香飄進灶間。書櫃後方的木梯通往閣樓。'}
 if(k==='desk'){v.lamp=walk||!v.lamp;return v.lamp?'桌燈照著標本。側門外有兩行小小的腳印。':'桌燈熄了，風從竹林裡吹進來。'}
 if(k==='stove'){v.bath=true;v.spritz=3.4;return '鍋裡還有熱湯，兩隻杯子晾在架子上。'}
 if(k==='mat'){v.sprout=true;return '布被角冒出一對眼睛，嗖地鑽進樑縫。'}
 if(k==='album'){v.journal=!v.journal
  return v.journal?['水照見了天，插秧時留兩掌寬。','抽穗的日子，早晚到田邊看水。','收割後把稻把搬上山坡，風吹得到。','天冷了。把稻草墊在樹根的小窩裡。'][c.season]:'收好筆記。沿來時的木梯下樓。'}
 if(k==='orchard')return ['曬架下搭了竹簾，春天還要等一陣。','架上是去年的稻草，今年還在田裡。','新收的稻束正掛在架上。','風裡有曬乾的稻草味。'][c.season]
 return ''
}
export const farmAction=p=>performFarm(farmHere(p))
export const farmGesture=()=>v.since>.345?'':['sprout','mat','acorn','small','tea'].includes(v.last)?'stoop':['pump','left','right','desk','album','stove'].includes(v.last)?'reach':''
export function farmInfo(){
 return {...saveFarm(),opening:v.lift.map(u=>+u.toFixed(3)),bucket:+v.bucket.toFixed(3),last:v.last,season:riceYear().name}
}
