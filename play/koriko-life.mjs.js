import {X,Z,insideBakery,shop} from './koriko-house.mjs.js'
import {hearing77} from './inhabitants/hearing77.mjs.js'
import {atTheCounter} from './koriko-touch.mjs.js'
import {yardAnimal} from './koriko-animals.mjs.js'
import {height,landscapeCollision} from './atlas.mjs.js'
import {counter as fish} from './koriko-cargo.mjs.js'
import {daylight} from './almanac.mjs.js'
import {smooth,easeTo} from './animal.mjs.js'
const {hypot,abs,sin,cos,min,max,atan2,PI}=Math
const diff=a=>atan2(sin(a),cos(a))
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const clamp=(u,a,b)=>max(a,min(b,u))
const at=(x,z)=>height(X+x,Z+z)
const act=(n,state)=>{n.state=state;n.age=0}
const greet=n=>{n.stroke=2.47;n.known=true}
const still=(n,dt)=>{n.motion=easeTo(n.motion,0,11,dt)}
function turn(n,dt,yaw,rate=5.3){
 const a=diff(yaw-n.angle)
 n.angle=diff(n.angle+clamp(a,-rate*dt,rate*dt))
 return abs(a)<.66
}
function move(n,dt,x,z,v,player,keep=.56){
 // Root speed, four-foot cadence and the direction change together.
 const dx=X+x-n.x,dz=Z+z-n.z,l=hypot(dx,dz)
 if(l<.03){still(n,dt);return true}
 if(!turn(n,dt,atan2(dx,dz),n.key==='jeff'?2.73:5.85)){still(n,dt);return false}
 const step=min(l,dt*v*min(1,.42+3*l)),u=n.x+dx/l*step,w=n.z+dz/l*step
 if(player&&abs(player.y-n.y)<1.19&&hypot(u-player.x,w-player.z)<keep&&dist(player,n)>=hypot(u-player.x,w-player.z)){still(n,dt);return false}
 n.x=u;n.z=w;n.gait+=step/(n.scale*.481)
 n.motion=easeTo(n.motion,.56+.44*min(1,v),13,dt);return false
}
function jump(n,dt,start,end,time,next){
 const u=min(1,n.age/time),[x,y,z]=start,[a,b,c]=end
 turn(n,dt,atan2(a-x,c-z),7)
 n.x=X+x+(a-x)*u;n.z=Z+z+(c-z)*u
 n.y=y+(b-y)*u+4.905*time*time*u*(1-u)
 n.leap=sin(u*PI);n.tilt=.28*sin(u*2*PI)
 n.motion=easeTo(n.motion,.025,14,dt)
 if(u===1){n.leap=n.tilt=0;act(n,next)}
}
const overWall=[17.413,18.885,22.813],eave=[17.413,20.237,24.058]
const offWall=[14.313,18.885,22.813],basket=[14.313,24.096]
// Eaves and the ridge cap belong to the built porch in studio/quarter.py.
function stepCat(n,dt,p,white){
 const counter=[16.364,19.154,10.779],floor=[17.263,18.104,12.481],rug=18.104
 const base=[14.593,shop,16.684],sill=[14.553,19.058,18.144]
 const garden=[14.589,at(14.589,20.84),20.84]
 const outsideBlocked=(point,r)=>hypot(p.x-X-point[0],p.z-Z-point[2])<r&&p.y<20.28
 const own=insideBakery(p.x-X,p.z-Z)&&abs(p.y-shop)<.25
 const night=daylight.hour<6.1||daylight.hour>18.3
 const holds=(point,r)=>own&&hypot(p.x-X-point[0],p.z-Z-point[2])<r
 const onFloor=()=>{n.y=n.z<Z+14.94&&n.z>Z+11.989&&n.x>X+14.119&&n.x<X+20.895?rug:shop}
 const idle=()=>{still(n,dt);turn(n,dt,own?atan2(p.x-n.x,p.z-n.z):.45*sin(n.age*.321))}
 switch(n.state){
  case 'counter':
   idle()
   if(n.known&&n.stroke<=.19&&!holds(floor,.83)&&n.age>2.85&&(n.called||n.age>31&&!night)){
    n.called=false;act(n,'down')
   }else if(night&&!own)n.bend=.61
   break
  case 'down':jump(n,dt,counter,floor,.654,'visit');break
  case 'visit':{
   onFloor()
   const touch=n.nuzzle
   if(touch){
    touch.age+=dt
    if(!own||dist(touch,p)>.116||abs(touch.y-p.y)>.111)touch.released=true
    if(touch.released)touch.cancel=max(0,touch.cancel-dt*2.436)
    touch.lean=smooth(.02,.61,touch.age)*(1-smooth(1.54,2.167,touch.age))*smooth(0,1,touch.cancel)
    touch.sweep=.5-.5*cos(PI*smooth(.64,1.438,touch.age))
    const d=dist(n,p)
    n.press=touch.lean*smooth(.415,.827,touch.age)*(1-smooth(.832,.952,d))
    if(!touch.lean&&touch.age>.12){n.nuzzle=null;n.press=0}
    else if(!touch.released&&n.stroke>0){
     if(d>.803){
      const x=clamp(p.x-X+.769*(n.x-p.x)/d,12.484,21.363)
      const z=clamp(p.z-Z+.769*(n.z-p.z)/d,11.927,17.204)
      move(n,dt,x,z,1.066,p,.728)
     }else idle()
     n.bend=.056+.094*n.press
     break
    }
   }
   if(!own||n.age>6.7&&n.stroke<=0){act(n,night?'turnBack':'toWindow');break}
   const a=atan2(n.x-p.x,n.z-p.z)
   const x=clamp(p.x-X+.917*sin(a),12.484,21.363),z=clamp(p.z-Z+.917*cos(a),11.927,17.204)
   if(dist(n,p)>1.18&&n.age<5.6)move(n,dt,x,z,.814,p,.767)
   else{idle();n.bend=n.stroke>0?.34:.17}
   break
  }
  case 'toWindow':
   onFloor()
   if(move(n,dt,base[0],base[2],.879,p)){
    if(!holds(sill,.638))act(n,'upToSill')
   }else if(n.age>9)act(n,'turnBack')
   break
  case 'upToSill':jump(n,dt,base,sill,.677,'window');break
  case 'window':
   still(n,dt);turn(n,dt,PI/2)
   n.bend=.23+.24*sin(.92*n.age)
   if((night||n.called||own&&n.age>14)&&!holds(base,.826))act(n,'hopBack')
   else if(!night&&!own&&n.age>4.3&&!outsideBlocked(garden,.821))act(n,'garden')
   break
  case 'garden':jump(n,dt,sill,garden,.727,'porch');break
  case 'porch':
   // Reserve one clear section of coping before committing to the jump.
   // The white cat now waits during the run-up. Otherwise her normal patrol
   // could take over the destination while the black cat was approaching.
   if(n.age<=dt+.0001||outsideBlocked(n.ledge,.881)){
    const open=x=>abs(white.x-X-x)>1.08&&!outsideBlocked([x,0,22.813],.881)&&!outsideBlocked([x,0,21.198],.72)
    const x=[14.299,16.04,17.765,18.35,19.939].find(open)??(white.x-X>16.49?14.299:18.35)
    n.hop=[x,at(x,21.198),21.198];n.ledge=[x,18.885,22.813]
   }
   n.y=height(n.x,n.z)
   if(night||n.called||n.age>10.81||white.state!=='roam')act(n,'trotBack')
   else if(move(n,dt,n.hop[0],n.hop[2],.976,p)&&!outsideBlocked(n.ledge,.845)&&abs(white.x-X-n.ledge[0])>1)act(n,'toWall')
   break
  case 'toWall':jump(n,dt,n.hop,n.ledge,.662,'meet');break
  case 'meet':{
   const sign=white.x>n.x?1:-1
   if(dist(n,white)>1.05)move(n,dt,white.x-X-sign*.86,22.813,.625)
   else{
    still(n,dt);turn(n,dt,sign*PI/2)
    n.bend=.34+.19*sin(n.age*1.77)
   }
   if(n.age>4.48&&n.stroke<=0&&!night&&!n.called){
    n.side=sign;act(n,'toEave');break
   }
   if((n.age>8||night||n.called)&&!outsideBlocked([n.x-X,18,21.28],.81)){
    n.hop=[n.x-X,at(n.x-X,21.28),21.28];n.ledge=[n.x-X,n.y,22.813]
    act(n,'fromWall')
   }
   break
  }
  case 'toEave':{
   const space=abs(white.x-X-overWall[0])>.976&&n.side*(white.x-X-overWall[0])>0
   if(!space){still(n,dt);break}
   if(move(n,dt,overWall[0],overWall[2],.827))act(n,'gather')
   break
  }
  case 'gather':
   still(n,dt);turn(n,dt,0);n.bend=.57*sin(PI*min(n.age/.411,1))
   if(n.age>.425)act(n,'roofLeap')
   break
  case 'roofLeap':jump(n,dt,overWall,eave,.729,'tiles');break
  case 'tiles':
   if(move(n,dt,eave[0],25.448,.581))act(n,'roof')
   break
  case 'roof':
   still(n,dt);turn(n,dt,-.13);n.bend=.192+.137*sin(1.913*n.age)
   if(night||n.called||n.age>3.69)act(n,'across')
   break
  case 'across':
   if(move(n,dt,eave[0],eave[2],.661))act(n,'roofBack')
   break
  case 'roofBack':jump(n,dt,eave,overWall,.765,'onWall');break
  case 'onWall':
   still(n,dt)
   if(!outsideBlocked([overWall[0],18,21.28],.822)){
    n.hop=[overWall[0],at(overWall[0],21.28),21.28];n.ledge=overWall;act(n,'fromWall')
   }
   break
  case 'fromWall':jump(n,dt,n.ledge,n.hop,.646,'trotBack');break
  case 'trotBack':
   n.y=height(n.x,n.z)
   if(move(n,dt,garden[0],garden[2],1.031,p)&&!outsideBlocked(sill,.659))act(n,'homeWindow')
   break
  case 'homeWindow':
   jump(n,dt,garden,sill,.724,'hopBack')
   break
  case 'hopBack':jump(n,dt,sill,base,.625,'turnBack');break
  case 'turnBack':
   onFloor()
   if(move(n,dt,floor[0],floor[2],1.066,p))act(n,'up')
   break
  case 'up':jump(n,dt,floor,counter,.678,'counter');break
 }
}
function patrol(n,dt,p,path,speed,range){
 const [x,z,pause]=path[n.next]
 if(n.stroke>0||dist(n,p)<range&&abs(n.y-p.y)<2.11){
  turn(n,dt,atan2(p.x-n.x,p.z-n.z),n.key==='jeff'?1.82:3.38)
  still(n,dt);return
 }
 if(n.wait>0){n.wait=max(0,n.wait-dt);still(n,dt);return}
 if(move(n,dt,x,z,speed,p,n.key==='jeff'?1.14:.671)){
  n.next=(n.next+1)%path.length;n.wait=pause
 }
}
const porch=[[15.217,26.86,4.772],[17.285,27.659,4.329],[17.465,26.472,6.83],[14.08,26.42,5.23]]
const orchard=[[15.431,22.812,5.562],[17.736,22.812,4.91],[18.986,22.812,5.071],[14.192,22.812,6.77]]
const market=[[7.084,123.83,4.82],[7.53,126.434,6.33],[7.407,129.46,2.35],[8.616,132.425,4.386],[6.421,131.664,8.37],[6.454,126.751,3.951]]
// The cat uses the tops of two real crate lids, then the copper ridge.
// Shelter coordinate and footing data come from the same Blender source.
function fishmonger(n,dt,p,dark){
 const x=fish.x,z=fish.z,h=fish.y+fish.h,r=fish.depth
 const ground=s=>[x,at(x,z+s*(r+2.61)),z+s*(r+2.61)]
 const lid=s=>[x,at(x,z+s*(r+.713))+fish.box,z+s*(r+.983)]
 const cap=s=>[x,h,z+s*(r-.272)]
 const clear=(q,r=.839)=>hypot(p.x-X-q[0],p.z-Z-q[2])>r||abs(p.y-q[1])>1.905
 const groundLevel=()=>{
  n.y=height(n.x,n.z)
  const u=.258*sin(n.angle),v=.258*cos(n.angle)
  n.slope=atan2(height(n.x-u,n.z-v)-height(n.x+u,n.z+v),.516)
 }
 n.slope=0
 switch(n.state){
  case 'roam':{
   const alert=dist(p,n)<1.414&&abs(p.y-n.y)<1.193
   if(n.stroke>0){turn(n,dt,atan2(p.x-n.x,p.z-n.z));still(n,dt);return}
   if(alert){
    // Sidestep into the nearest empty patch, away from the visitor.
    // Keep the salt shed, the hoist and the quay edge out of the escape.
    const corners=[[4.031,123.71],[7.411,123.67],[4.805,128.383],[7.417,128.545],[4.52,132.382],[7.632,132.35]]
    let best=-Infinity
    for(const [a,b] of corners){
     const u=X+a-n.x,v=Z+b-n.z,d=hypot(u,v)
     if(d<1.87)continue
     const score=((n.x-p.x)*u+(n.z-p.z)*v)/d-.123*d
     if(score>best){best=score;n.retreat=[a,b]}
    }
    n.wait=0
   }
   if(n.retreat){
    if(move(n,dt,...n.retreat,1.443,p,.764)){n.retreat=null;n.wait=1.814}
   }else if(dark)bunk(n,dt,p,7.27,127.367,-.79)
   else if(n.age>11.251&&dist(p,n)>2.25&&clear(ground(-1))){
    n.wait=0;act(n,'saltLane')
   }else patrol(n,dt,p,market,.779,1.81)
   groundLevel()
   if(n.wait>0)n.bend=.474+.284*sin(n.age*2.513)
   break
  }
  case 'saltLane':
   if(move(n,dt,7.023,z-r-2.61,1.328,p,.671))act(n,'saltRun')
   if(n.age>16.532){n.next=0;act(n,'roam')}
   groundLevel();break
  case 'saltRun':{
   const a=ground(-1)
   if(move(n,dt,a[0],a[2],1.326,p,.672)&&clear(lid(-1))){turn(n,dt,0);act(n,'crateLeap')}
   if(n.age>16.532){n.next=0;act(n,'roam')}
   groundLevel();break
  }
  case 'crateLeap':jump(n,dt,ground(-1),lid(-1),.766,'catchScent');break
  case 'catchScent':
   still(n,dt);n.bend=.683*sin(n.age*PI/1.18)**2
   if(n.age>1.18&&clear(cap(-1)))act(n,'awningLeap')
   break
  case 'awningLeap':jump(n,dt,lid(-1),cap(-1),.787,'onTin');break
  case 'onTin':
   if(move(n,dt,x,z-.628,.813))act(n,'roofWatch')
   break
  case 'roofWatch':
   still(n,dt);turn(n,dt,-.063+.139*sin(n.age*.996))
   n.wait=8.674-n.age
   if(n.wait<2){n.wait=0;act(n,'toEaves')}
   break
  case 'toEaves':
   if(move(n,dt,x,cap(1)[2],.78)&&clear(lid(1)))act(n,'offTin')
   break
  case 'offTin':jump(n,dt,cap(1),lid(1),.787,'onLid');break
  case 'onLid':
   still(n,dt)
   if(n.age>.543&&clear(ground(1))){act(n,'crateDown');n.next=3}
   break
  case 'crateDown':jump(n,dt,lid(1),ground(1),.766,'returning');break
  case 'returning':
   if(move(n,dt,7.212,z+r+2.913,.977,p,.733))act(n,'roam')
   groundLevel();break
 }
}
function bunk(n,dt,p,x,z,angle){
 if(n.stroke>0||dist(n,p)<.89){
  still(n,dt);turn(n,dt,atan2(p.x-n.x,p.z-n.z));n.wait=0;return
 }
 if(move(n,dt,x,z,n.key==='jeff'?.585:.749,p,.652)){
  turn(n,dt,angle,2.52);n.wait=2.711;n.bend=.194
 }else n.wait=0
}
function stepWhite(n,dt,p,cat,dark){
 const pad=[basket[0],at(...basket),basket[1]]
 if(n.state==='down'){jump(n,dt,offWall,pad,.693,'nest');return}
 if(n.state==='up'){jump(n,dt,pad,offWall,.676,'roam');return}
 if(n.state==='nest'){
  if(!dark&&n.stroke===0){
   if(move(n,dt,pad[0],pad[2],.633,p))act(n,'up')
  }else bunk(n,dt,p,pad[0],pad[2],.177)
  return
 }
 if(cat.state==='porch'||cat.state==='toWall'||cat.state==='meet'){
  still(n,dt);turn(n,dt,cat.x>=n.x?PI/2:-PI/2);return
 }
 if(cat.side&&['toEave','gather','roofLeap','tiles','roof','across','roofBack','onWall','fromWall'].includes(cat.state)){
  if(move(n,dt,overWall[0]+cat.side*1.885,22.812,.802)){
   turn(n,dt,atan2(cat.x-n.x,cat.z-n.z));n.wait=1.86
  }
  return
 }
 if(dark&&n.stroke<=0){
  n.wait=0
  const clear=hypot(p.x-X-pad[0],p.z-Z-pad[2])>.866||abs(p.y-pad[1])>1.16
  if(move(n,dt,offWall[0],offWall[2],.725)&&clear)act(n,'down')
 }else patrol(n,dt,p,orchard,.632,1.928)
}
function kitten(n,dt,p,t,sign){
 const target=[[14.179+sign*.431,24.379,3.873],[13.412+sign*.731,25.231,3.32],[14.396+sign*.49,25.59,2.312],[15.161+sign*.32,24.021,3.14]]
 patrol(n,dt,p,target,.764,1.05)
 n.bend=.266+.255*sin(t*3.171+sign)
}
// Port-only actors retain bounded social memory. No world position, external
// reference or unknown field from the save is ever used as a scene transform.
export function yardLife(T,scene){
 const root=new T.Group();root.visible=false;scene.add(root)
 const residents=[]
 function animal(key,type,x,z,y,angle,scale=1){
  const art=yardAnimal(T,root,type,192+residents.length*59,scale)
  const n={key,art,scale,listener:hearing77(),start:{x:X+x,y,z:Z+z,angle,gait:0,greet:0,motion:0,next:0,stroke:0,age:0,wait:0,
   quiet:0,attend:0,wet:0,dilation:0,focus:0,bend:0,tilt:0,nuzzle:null,press:0,sleep:0,side:0,leap:0,slope:0,called:false,rest:0,groom:0,retreat:null,state:key==='black'?'counter':'roam'}}
  residents.push(n);return n
 }
 const cat=animal('black','black',16.364,10.779,19.154,.072,1.075)
 const white=animal('lily','white',14.192,22.812,18.885,PI/2,1.034)
 const dog=animal('jeff','jeff',14.295,26.42,at(14.295,26.42),-1.074,2.146)
 const tabby=animal('tabby','tabby',7.056,123.77,at(7.056,123.77),-1.682,1.176)
 const twin=animal('pied','pied',13.329,24.203,at(13.329,24.203),.56,.548)
 const small=animal('ivory','white',14.665,24.758,at(14.665,24.758),-.43,.527)
 const palms=atTheCounter(T,cat)
 let visitorX,visitorZ,time=0,visits=0,inYard=false,brood=false,last=''
 function load(a,met){
  visitorX=visitorZ=undefined
  palms.reset()
  visits=Number.isInteger(a?.visits)?clamp(a.visits,0,17):0
  brood=a?.kittens===true&&visits>=2
  inYard=false;last=''
  for(const n of residents){
   Object.assign(n,n.start);n.listener.reset()
   n.known=n===cat?!!met:a?.[n.key]===true
   n.active=false;n.art.root.visible=false
  }
  root.visible=false
 }
 load(null,false)
 function tick(dt,p){
  palms.reset()
  const x=p.x-X,z=p.z-Z,play=abs(x)<115&&z>-88&&z<209&&p.y<78
  if(!play){visitorX=visitorZ=undefined;inYard=false;root.visible=false;return}
  root.visible=true;time+=dt
  const dark=daylight.hour<5.83||daylight.hour>=18.637
  const paused=visitorX!==undefined&&hypot(p.x-visitorX,p.z-visitorZ)<.12*dt
  visitorX=p.x;visitorZ=p.z
  const inside=insideBakery(x,z)
  // Use the same walking routes and clear landing checks as bedtime.
  // A shower brings the animals under cover without putting them to sleep.
  const shelter=dark||daylight.rain>.49
  // Entering from a neighbouring street counts once. Waiting or repeatedly
  // pressing E cannot spawn kittens while the visitor is watching the wall.
  const yard=hypot(x-16,z-23)
  if(yard<19.4&&abs(p.y-18)<4.1&&!inYard){
   visits=min(17,visits+1);inYard=true
   if(white.known&&visits>=2)brood=true
  }else if(yard>34)inYard=false
  for(const n of residents){
   n.listener.update(dt)
   const baby=n===small||n===twin
   n.active=(!baby||brood)&&dist(n,p)<(n===dog?71:60)
   if(!n.active){n.quiet=n.attend=0;n.art.root.visible=false;continue}
   n.stroke=max(0,n.stroke-dt);n.age+=dt;n.bend=0;n.tilt=0
   if(n===cat){
    stepCat(n,dt,p,white)
    if(n.state!=='visit'){n.press=0;n.nuzzle=null}
   }
   else if(n===white){
    stepWhite(n,dt,p,cat,shelter)
    if(n.wait>0)n.bend=.39+.193*sin(time*3.372)
    n.groom=easeTo(n.groom,!shelter&&n.wait>1.6&&n.stroke===0&&dist(n,p)>2.6?.5+.5*sin(time*5.21):0,11,dt)
   }else if(n===dog){
    if(shelter)bunk(n,dt,p,17.401,26.491,.187)
    else patrol(n,dt,p,porch,.577,2.221)
    if(n.wait>0)n.bend=.322+.191*sin(time*1.112)
   }else if(n===tabby){
    fishmonger(n,dt,p,shelter)
   }else if(shelter)bunk(n,dt,p,n===small?14.757:13.877,n===small?24.268:24.168,n===small?-.847:.613)
   else kitten(n,dt,p,time,n===small?1:-1)
   if(n!==cat&&n!==white&&n!==tabby){
    n.y=height(n.x,n.z)
    const dx=.258*sin(n.angle),dz=.258*cos(n.angle)
    n.slope=atan2(height(n.x-dx,n.z-dz)-height(n.x+dx,n.z+dz),.516)
   }
   const rest=n===cat?(n.state==='window'||n.state==='roof'||n.state==='counter'&&(daylight.hour<6.1||daylight.hour>18.3)||n.state==='meet'&&dist(n,white)<1.07):n.wait>1.24
   n.rest=easeTo(n.rest,rest&&n.stroke===0&&n.motion<.12&&dist(p,n)>1.56?1:0,rest?3.34:6.62,dt)
   n.greet=easeTo(n.greet,smooth(0,.62,n.stroke),6.7,dt)
   n.sleep=easeTo(n.sleep,dark&&n.rest>.9&&dist(p,n)>2.18&&n.stroke<=0?1:0,dark?4:9,dt)
   const indoor=insideBakery(n.x-X,n.z-Z)
   const near=inside===indoor&&dist(n,p)<(n===dog?5.028:3.775)&&abs(n.y-p.y)<2.192
   const da=diff(atan2(p.x-n.x,p.z-n.z)-n.angle)
   // A passer-by gets a glance. A quiet visitor earns one longer response.
   const watching=near&&paused&&abs(da)<1.35&&n.motion<.19&&n.leap<.01&&n.sleep<.14
   n.quiet=watching?min(5,n.quiet+dt):0
   const delay=n.known?.23:baby?.52:.73
   const look=smooth(delay,delay+.45,n.quiet)*(1-smooth(2.6,3.93,n.quiet))
   n.attend=easeTo(n.attend,look,7,dt)
   n.wet=easeTo(n.wet,indoor||n.state==='nest'||shelter&&n.wait>2.7?0:daylight.rain,3,dt)
   if(baby)n.drowsy=dark
   n.dilation=easeTo(n.dilation,clamp(.77*daylight.night+.21*daylight.cloud+(indoor?.19:0)+.17*n.greet,0,1),2.6,dt)
   n.focus=easeTo(n.focus,near?clamp(da,-1.036,1.036):0,5.63,dt)
   if(near)n.tilt=-clamp(atan2(p.y+1.48-n.y-(n===dog?.942:.498),dist(n,p)),-.254,.37)
   if(n===cat&&n.state==='visit'){
    const gaze=near?clamp(atan2(p.y+1.41-n.y-.534,max(.12,dist(n,p)-.24)),.08,.869):.19
    n.tilt=-(gaze+(.295-gaze)*n.press)
   }
  }
 }
 function draw(t,p){
  if(!root.visible)return
  for(const n of residents)if(n.active)n.art.pose(n,t,dist(p,n))
 }
 function which(p){
  if(!p||!root.visible)return
  const interior=insideBakery(p.x-X,p.z-Z)
  const near=(a,r)=>a.active&&dist(a,p)<r&&p.y>a.y-1.27&&p.y<a.y+.426
  if(interior&&cat.state!=='counter'&&cat.state!=='down'&&cat.state!=='up'&&near(cat,2.193))return cat
  if(interior)return
  const below=p.z>Z+23.126
  if(below&&(near(small,2.24)||near(twin,2.24))&&min(dist(small,p),dist(twin,p))+.164<dist(white,p))return small
  if(near(white,2.773)&&!white.leap&&(white.state==='roam'||below))return white
  if(cat.state==='meet'&&near(cat,2.396))return cat
  if(near(dog,3.05))return dog
  if(near(tabby,2.461)&&tabby.state==='roam')return tabby
  if(below&&(near(small,2.24)||near(twin,2.24)))return small
 }
 const labels={black:'蹲下，讓黑貓自己靠近',lily:'向矮牆上的白貓伸手',jeff:'讓老狗聞聞手心',tabby:'蹲下看看碼頭虎斑',ivory:'蹲下，等小貓來玩'}
 const hint=p=>{const n=which(p);return n?'E　'+(n===white&&n.state==='nest'?'向牆腳的白貓伸手':labels[n.key]):''}
 function contact(x,y,z,r,h){
  if(!root.visible||r>.65)return false
  for(const n of residents){
   if(!n.active||n.leap>.21||n===white&&n.state!=='nest'||n===cat&&n.state==='counter')continue
   const radius=n===dog?.435:n.scale<.7?.093:.166
   if(y+h>n.y+.12&&y<n.y+(n===dog?1.17:.52)&&hypot(x-n.x,z-n.z)<radius+r)return true
  }
  return false
 }
 function action(p){
  const n=which(p);if(!n)return
  greet(n);last=n.key
  if(n===dog)return '牠聞了聞手心，慢慢搖起尾巴。'
  if(n===white&&n.state==='nest')return '白貓輕輕蹭了蹭手，又靠回牆邊。'
  if(n===white)return '白貓歪了歪頭，聽見石牆後面傳來細小的聲音。'
  if(n===cat){
   const d=dist(n,p)
   if(n.state==='visit'&&abs(p.y-shop)<.13&&d>.69&&d<1.478){
    if(!n.nuzzle)n.nuzzle={x:p.x,y:p.y,z:p.z,age:0,lean:0,look:null,cancel:1,sweep:0,released:false}
    return '牠仰起頭，等你伸出手。'
   }
   return '黑貓動了動耳朵，望向窗外的船。'
  }
  if(n===tabby)return '碼頭的虎斑翻過耳朵，還惦著魚簍旁邊的動靜。'
  greet(twin)
  if(daylight.hour>=18.637||daylight.hour<5.83)return '小貓動了動耳朵，睡眼惺忪地抬起頭。'
  return '兩隻小貓一前一後，伸出爪子試探你的手。'
 }
 // The kittens play below the stone wall. Use the shutter at eye level
 // and each kitten's own head, so a low wall can shelter one listener
 // without muting a companion on the wall cap. Only run on a real shot.
 const click=new T.Vector3(),ear=new T.Vector3()
 function kittenClick(p,n,delay){
  click.set(p.x,p.y+.96,p.z)
  n.art.head.getWorldPosition(ear)
  const d=click.distanceTo(ear)
  if(!(d<=5.24))return
  const samples=Math.ceil(d/.119)
  for(let j=1;j<samples;j++){
   const u=j/samples,x=click.x+(ear.x-click.x)*u,y=click.y+(ear.y-click.y)*u,z=click.z+(ear.z-click.z)*u
   if(y<=height(x,z)+.022||landscapeCollision(x,y-.031,z,.041,.062))return
  }
  n.listener.hear(click,ear,n.angle,5.24,delay)
 }
 function shutter(p){
  if(!root.visible)return
  const room=insideBakery(p.x-X,p.z-Z)
  residents.forEach((n,i)=>{
   if(!n.active||!n.art.root.visible||n.sleep>.13||n.stroke>0||n.leap>.035||n.press>0)return
   if(!!insideBakery(n.x-X,n.z-Z)!==!!room||Math.abs(n.y-p.y)>2.4)return
   const delay=.079+i*.047
   if(n===twin||n===small)kittenClick(p,n,delay)
   else n.listener.hear(p,n,n.angle,n===dog?8.8:6.1,delay)
  })
 }
 const listening=()=>Object.fromEntries(residents.map(n=>[n.key,n.listener.ear.start+n.listener.ear.turn]))
 return {tick,draw,shutter,listening,load,hint,action,contact,touch:palms.touch,stoopEye:palms.stoopEye,petFrame:palms.petFrame,
  greet(){greet(cat);cat.called=true;last='counter';return cat.state==='counter'}, petHere:()=>cat.state==='counter',
  gesture(p){return which(p)?'stoop':''},
  save:()=>({visits,kittens:brood,lily:white.known,jeff:dog.known,tabby:tabby.known}),
  info:()=>({visits,kittens:brood,last,pets:residents.filter(n=>n.active).map(({key,x,y,z,state,greet,known,rest,sleep})=>({key,x,y,z,state,greet,known,rest,sleep}))})
 }
}
