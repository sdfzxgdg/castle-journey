import {liftArt92,galleryArt92,decks,LX,LZ,W,START,END,N} from './art/lift92.mjs.js'
import {herbRoom92} from './art/herb-room92.mjs.js'
import {innRooms92} from './art/inn-rooms92.mjs.js'
import {innStaff92} from './inhabitants/inn-staff92.mjs.js'
const {abs,min,max,hypot,ceil,floor,atan2,PI}=Math
const clamp=x=>max(0,min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const title=['一樓・花燈大堂','二樓・栗飯膳所','三樓・月見茶寮','四樓・百草藥房']
const mouth=i=>i?-3.54:1.46
const treads=(j,z)=>decks[j]+Math.min(N,Math.max(0,1+floor(N*(START-z)/(START-END))))*3.52/N
const straight=(p,x,z)=>atan2(x-p.x,z-p.z)
const distance=(p,x,z)=>hypot(x-p.x,z-p.z)
const inStair=(x,z)=>x<-4.959&&z<START&&z>END
const countKey=['','meal','tea','herbs']
// The two arms and front bridge make a U around the atrium. Every floor
// has two exits. The public lift never needs a stamp or a solved room.
export function innFloors92(T,scene,p,afterSend=()=>{}){
 const root=new T.Group();scene.add(root);root.name='燈井、膳所、茶寮、百草與送湯小徑'
 const drawLift=liftArt92(root),rooms=innRooms92(root),herb=herbRoom92(root),staff=innStaff92(root)
 galleryArt92(root)
 const spots=[null,rooms.spots[1],rooms.spots[2],herb.spot]
 const activity={level:0,meal:0,tea:0,herbs:0,east:0,ticket:false,served:false}
 let level=0,stair=0,deck=0,gate=1,cy=decks[0],job=null,face=null,visit=false
 let floorGoal=0,push=false,lookout=-1,infusion=0,blend=0
 const atDoor=()=>p.y>1.3&&!stair&&abs(p.z-LZ)<.907&&
  (level?p.x>-4.194&&p.x<LX+.934:p.x<LX+3.078&&p.x>LX-.95)
 const within=(x,z)=>abs(x-LX)<1.579&&z>LZ-1.463&&z<LZ+1.695
 const present=()=>deck===level&&gate>.91&&(!job||job.phase==='enter'||job.phase==='exit')
 function shaft(x,z){
  if(!within(x,z))return false
  if(!present()||abs(z-LZ)>.792)return true
  return level?x>LX+.83:x<LX-.83
 }
 function valid(i,x,z){
  if(!i)return !shaft(x,z)
  if(z>10.131||z< -11.916||x< -7.224||x>15.192)return false
  if(within(x,z))return !shaft(x,z)
  if(inStair(x,z))return false
  // Walk over the brass sill in both directions when the cage is here.
  if(x>=-2.88&&x<=LX-1.57&&abs(z-LZ)<.78)return present()
  if(z<9.059&&x> -2.876&&x<10.876)return false
  if(z>8.21&&z<9.064&&abs(abs(x-4)-6.37)<.41)return false
  if(z< -10.184&&abs(x-4)<7.241)return false
  if(x>10.7)return !herb.blocked(i,x,z)
  if(x<-4.95&&i===1&&z<=END&&z>END-.25)return false
  if(x<-4.95&&i===3&&z>=START&&z<START+.25)return false
  if(x> -2.88)return true
  return i===3?!herb.blocked(i,x,z):!rooms.blocked(i,x,z)
 }
 function allow(x,z){
  if(stair){
   if(z>=START||z<=END)return valid(z>=START?stair:stair+1,x,z)
   return abs(x-W)<.807
  }
  if(inStair(x,z)){
   if(abs(x-W)>.8)return false
   const j=p.z>=START?level:p.z<=END?level-1:0
   if(j!==1&&j!==2)return false
   stair=j;return true
  }
  return valid(level,x,z)
 }
 const owns=()=>level>0||!!job
 function move(dx,dz){
  if(job)return true
  if(!level)return false
  const n=max(1,ceil(hypot(dx,dz)/.046))
  for(let i=0;i<n;i++){
   if(allow(p.x+dx/n,p.z))p.x+=dx/n
   if(allow(p.x,p.z+dz/n))p.z+=dz/n
   if(stair&&(p.z>=START||p.z<=END)){
    level=stair+(p.z<=END?1:0);stair=0;floorGoal=level
   }
  }
  p.y=1.56+(stair?treads(stair,p.z):decks[level])
  return true
 }
 const nearSpot=()=>{const h=spots[level];return !!(h&&!stair&&distance(p,h.x,h.z)<1.12)}
 const nearView=()=>level&&p.z>=9.05&&abs(p.x-4)<2.7
 function menu(){
  if(!atDoor()||job)return null
  return [1,2,3,0].filter(j=>j!==level).map(j=>({id:'lift'+j,level:j,name:'往'+title[j],
   note:j===0?'回櫃臺、浴池和紅橋':j===1?'揭蓋盛飯':j===2?'看茶湯與燈影':'送藥包到東湯'}))
 }
 function ride(dest){
  if(job||!atDoor()||!Number.isInteger(dest)||dest<0||dest>3||dest===level)return ''
  job={dest,phase:deck===level?'enter':'call',time:0,from:cy,x:p.x,z:p.z}
  face=null
  return (job.phase==='call'?'拉鈴候梯':'門柵將合上')+'　·　'+title[dest]
 }
 function roll(dt){
  if(!job)return
  const j=job
  const phase=(name)=>{j.phase=name;j.time=0;j.x=p.x;j.z=p.z;j.from=cy}
  const walk=(x,z)=>{
   const u=j.time/max(.18,hypot(j.x-x,j.z-z)/2.01)
   p.x=j.x+(x-j.x)*min(1,u);p.z=j.z+(z-j.z)*min(1,u)
   return u>=1
  }
  const travel=(i,occupied)=>{
   const u=j.time/(.68+abs(j.from-decks[i])*.354)
   cy=j.from+(decks[i]-j.from)*ease(u)
   if(occupied)p.y=cy+1.56
   return u>=1
  }
  j.time+=dt
  switch(j.phase){
   case 'call':
    gate=1-ease(j.time/.36)
    if(!gate)phase('summon')
    break
   case 'summon':
    if(travel(level,false)){deck=level;phase('wait')}
    break
   case 'wait':
    gate=ease(j.time/.43)
    if(gate===1)phase('enter')
    break
   case 'enter':
    if(walk(LX,LZ))phase('close')
    break
   case 'close':
    gate=1-ease(j.time/.528)
    if(!gate)phase('lift')
    break
   case 'lift':
    if(travel(j.dest,true)){deck=level=j.dest;floorGoal=level;phase('open')}
    break
   case 'open':
    gate=ease(j.time/.55);if(gate===1)phase('exit')
    break
   case 'exit':
    if(walk(mouth(level),LZ)){push=level===0;visit=false;job=null}
    break
  }
 }
 function restoreBrew126(value){
  if(value!==1&&value!==2)return
  infusion=value;blend=1;afterSend(value)
 }
 function sendInfusion(){
  infusion=infusion===1?2:1;blend=0
  herb.send(infusion);afterSend(infusion)
  return (infusion===1?'松葉':'柚花')+'湯牌滑進送藥管，去東湯看看。'
 }
 function action(){
  face=null
  if(job)return '升降機正往'+title[job.dest]
  if(atDoor())return ride((level+1)%4)
  if(!level)return null
  if(nearSpot()){
   const h=spots[level];face={yaw:straight(p,h.tx,h.tz),pitch:level===3?-.092:-.067}
   activity[countKey[level]]++
   floorGoal=level===3?0:level+1
   if(level===3)return sendInfusion()
   return rooms.use(level)
  }
  if(nearView()){
   face={yaw:straight(p,4,-9.76),pitch:.34+level*.075};lookout=level
   return ['','樓下的湯牌輕輕響。東廊那排白巾還沒晾乾。','風從東廊來，沿著燈籠走就聽得見。','從這裡望下去，偶爾有紙燕從東廊飛過。'][level]
  }
  if(herb.near(level,p)){
   face=herb.face(level,p)
   return herb.use(level,()=>{activity.east++})
  }
  return '沿黃銅扶手找升降機，走木梯也能上樓。'
 }
 function beeline(x,z,label,tilt=.114,az=null){
  const f=straight(p,x,z)
  return {az:az??f,facing:f,label,tilt,x,z}
 }
 function nearest(x,z,label,u,v){
  if(distance(p,x,z)<.13)return null
  return beeline(x,z,label,.13,Number.isFinite(u)&&distance(p,x,z)<1.77?straight(p,u,v):null)
 }
 // Openings between the three screens are narrower than a straight return
 // to the aisle. Route round the table first, then through the moon frame.
 function leaveSalon(){
  if(level===3||p.z< -4.47||p.z>.081||p.x> -4.39)return
  const side=p.z<-2.17?-1:1
  if(p.x< -5.29&&level===1){
   // Stay west of the table (centre -6.051, half-width .729) until past
   // its south edge. The vase leaves no diagonal exit at the north corner.
   if(p.x<= -6.78&&p.z< -.89)return beeline(-6.985,-.69,'繞過膳桌')
   return beeline(-5.149,p.z< -2.17?-3.563:-.724,'繞過膳桌')
  }
  if(p.x< -5.428&&level===2)return beeline(-5.181,p.z< -2.17?-3.531:-.794,'沿茶席走')
  if(p.x< -4.988&&Math.abs(p.z+2.17)>1.057)return beeline(-5.151,-2.17+side*.748,'穿過月洞門')
  return beeline(-3.68,p.z,'回到走廊')
 }
 function guide(back){
  if(job)return null
  if(!level){
   if(p.y<1.32||p.z>12)return
   if(visit&&!back){
    if(p.z< -2.21)return beeline(4,-1.82,'回大堂找升降機',.193)
    if(abs(p.z-LZ)>.131){
     if(abs(p.x-4)>.23&&abs(p.z-LZ)>1.67&&p.x>1.1)return beeline(4,p.z,'大堂中道')
     return beeline(4,LZ,'左側升降機')
    }
    return nearest(mouth(0),LZ,'升降機',LX,LZ)
   }
   if(p.x<2.64&&p.z>3.62&&p.z<8.81){
    if(p.x<-.23&&abs(p.z-LZ)>1.233){
     if(p.x< -2.414)return beeline(p.x,p.z>LZ?8.96:3.04,'繞過燈井')
     if(abs(p.x+2.33)<.2)return beeline(-3.14,p.z,'繞過燈井')
     return beeline(1.54,p.z,'繞過燈井')
    }
    if(p.x< -2.414)return beeline(-3.24,2.047,'沿燈井外側走')
    if(p.x<.72&&abs(p.z-LZ)>.78)return beeline(1.54,p.z,'繞過燈井')
    return beeline(4,p.z,'花燈大堂')
   }
   if(push&&!back&&p.z>4.03&&p.z<7.41&&p.x<3.87)return beeline(4,LZ,'回櫃臺')
   return
  }
  if(stair){
   const up=back?p.z<(START+END)*.5:floorGoal>stair
   return beeline(W,up?END-.58:START+.58,up?'上樓梯':'下樓梯',up?-.279:.445)
  }
  const next=leaveSalon()
  if(next)return next
  const x=-3.68
  // The outer wall of the light well is solid. Cross at the south bridge.
  if(p.x>-2.853){
   if(p.z<9.192&&p.x>9.8){
    if(p.x>12.47)return beeline(11.59,p.z,'東廊')
    return beeline(11.59,9.57,'南側連橋')
   }
   if(p.x<LX+.94&&abs(p.z-LZ)<1.14)return beeline(x,LZ,'西廊')
   return beeline(x,9.57,'橫越燈井')
  }
  if(p.x<-4.83&&p.z<END)return beeline(-3.91,END-.874,'北側轉臺')
  if(p.z< -9.74&&p.x<-4.33)return beeline(-3.91,END-.874,'北側轉臺')
  if(!back&&floorGoal>level&&level<3){
   if(abs(p.x-W)<.222&&p.z>=START&&p.z<=START+.85)return beeline(W,END-.562,'上樓梯',-.238)
   if(p.z<START+.38||p.z>START+1.023){
    if(p.x<-4.184||p.z< -9.79)return beeline(-3.91,p.z< -9.79?-8.89:p.z,'西廊')
    return beeline(-3.84,START+.69,'員工通道')
   }
   if(abs(p.x-W)>.15)return beeline(W,START+.69,'員工梯',-.221)
   return beeline(W,END-.562,'上樓梯',-.238)
  }
  if(abs(p.x-x)>.34&&p.z>END+.1&&abs(p.z-LZ)>.32)return beeline(x,p.z,'沿西廊走')
  if(back||!floorGoal)return nearest(mouth(level),LZ,'升降機回大堂',LX,LZ)
  const h=spots[level]
  return nearest(h.x,h.z,h.label,h.tx,h.tz)
 }
 function read(){
  const floor92={level,stair,deck,height:cy,gate,phase:job?.phase||'',dest:job?.dest,visit,lookout,infusion,blend,meal:activity.meal,tea:activity.tea,herbs:activity.herbs,east:activity.east,staff:staff.read()}
  const part={floor92,canExit:false}
  if(job)return {...part,name:'油屋・升降機',hint:(['call','summon','wait'].includes(job.phase)?'候梯':'前往')+'　·　'+title[job.dest]}
  if(atDoor()){
   const next=floorGoal>level?'員工梯':floorGoal?spots[level].label:''
   const route=next?'Q + W 往'+next+'　·　':''
   return {...part,name:'升降機・'+title[level],hint:'E 選樓層　·　'+(level?route+'C + W 回大堂':'二樓膳所、三樓茶寮、四樓藥房')}
  }
  if(!level)return part
  if(stair)return {...part,name:'油屋・員工梯',hint:'沿木梯至下一層　·　C + W 找升降機'}
  const h=spots[level],next=guide(false),line=nearSpot()?'E '+h.verb:nearView()?'E 俯看燈井':herb.near(level,p)?'E '+herb.label(level):''
  return {...part,name:nearView()?'油屋・燈井連橋':p.x>10.48?herb.eastName(level):title[level],hint:(line?line+'　·　':'')+(next?'Q + W '+next.label+'　·　':'')+'C + W 回大堂'}
 }
 function tick(dt,dusk,status){
  roll(dt)
  activity.level=level;activity.ticket=status.ticket;activity.served=status.served
  if(infusion)blend=min(1,blend+dt/4.2)
  root.visible=p.y>1.22&&p.x<18&&p.z<32
  if(push&&(p.x>3.86||p.z>8.1||p.z<4.1))push=false
  if(p.z>14.62||p.y<1.2)visit=false
  if(!root.visible)return
  drawLift(cy,deck,gate);staff.tick(dt,p,dusk,activity);rooms.tick(dt,p,dusk)
  herb.tick(dt,p,dusk,infusion,blend)
 }
 function blocks(x,y,z){
  if(within(p.x,p.z)&&abs(p.z-LZ)<.95&&(!present()||job&&job.phase!=='exit'&&job.phase!=='enter')){
   return abs(x-LX)>.984||abs(z-LZ)>.979||y>cy+2.036||y<cy+.113
  }
  if(!level)return shaft(x,z)
  if(stair)return abs(x-W)>1.034||z>START+1.214||z<END-1.309||y<treads(stair,z)+.121||y>treads(stair,z)+2.727
  const y0=decks[level]
  if(y<y0+.172||y>y0+2.73||z>10.321||z< -12.628||x<-7.368||x>15.324)return true
  if(within(x,z))return shaft(x,z)
  // Boot clearance includes the player's radius. A shoulder camera can
  // cross the open space *above* that rail. Match the real pillars on
  // both sides and the ceiling braces, even in portrait orientation.
  // The brass rack and paper screens project above shoulder height.
  if(x>12.792&&abs(z-1.047)<2.921){
   if(x>13.134||abs(z-1.047)>2.229||y>y0+2.469||y<y0+1.759)return true
   return false
  }
  if(x>-2.883&&x<10.883&&z<9.068){
   if(y<y0+1.18)return true
   const inset=abs(x-4)-6.31
   if(abs(inset)<.622){
    const nearest=max(0,min(4,Math.round((8-z)/4.45)))
    const dz=z-8+4.45*nearest
    const radius=y>y0+2.25?.612:.49
    if(inset*inset+dz*dz<radius*radius)return true
   }
   return false
  }
  return !valid(level,x,z)&&!inStair(x,z)&&y<y0+1.953
 }
 return {tick,read,move,menu,ride,guide,action,sendInfusion,restoreBrew126,owns,blocks,shaft,valid,spots,
  level:()=>level,infusion:()=>[infusion,blend],subject:()=>face,
  fromTop(){visit=true;push=false},
  returning(){if(level&&!job&&atDoor()&&distance(p,mouth(level),LZ)<.314)ride(0)},
  floor:(x,z)=>stair?treads(stair,z):job&&job.phase==='lift'?cy:decks[level],
  landingAz(){
   if(job?.phase!=='open'&&job?.phase!=='exit')return null
   return level?Math.atan2(-3.68-p.x,1.27-p.z):Math.atan2(4-p.x,9.4-p.z)
  },
  busy:()=>!!job,staff:()=>staff.read()}
}
