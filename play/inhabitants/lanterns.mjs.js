import {batch,random} from '../sculpt.mjs.js'
import {haloes} from '../art/lamplight.mjs.js'
import {bathOperator} from './bath-operator.mjs.js'
import {coalLine} from './coal-line.mjs.js'
import {mountServiceProps} from './service-props.mjs.js'
import {createModel as carriers} from '../assets/actors/soot-r46/model.mjs.js'

// The coal lane and the operator use the original room sockets, below the bridge.
export function evening(T,inn,scene){
 const desk=bathOperator(T,inn),coal=mountServiceProps(T,inn,carriers,coalLine)
 const timber=batch(),glow=batch(),r=random(19492),{sin,cos,PI}=Math
 const warm=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Continuous banks of old inns behind the abutments and workers' galleries.
 for(const s of [-1,1])for(let k=0;k<10;k++){
  const z=66-k*11,x=4+s*(44+14*r()+Math.max(0,3-k)*4),base=-11-r()*5,n=3+Math.floor(r()*5),w=12+6*r()
  timber.box(x,base-10,z,w,20,11.3,0x453741)
  for(let j=0;j<n;j++){
   const y=base+3.4*j,X=x-s*w/2
   timber.box(x,y+1.7,z,w,3.42,10.9,j%3?0x613939:0x9c4635)
   timber.box(x,y+3.25,z,w+2.1,.38,11.6,0x293541)
   for(let l=-2;l<=2;l++){
    const Z=z+l*2
    glow.box(X-s*.04,y+1.74,Z,.09,1.77,1.65,r()<.26?0x3b3544:r()<.44?0xfcad57:0xffd88d)
    timber.box(X-s*.11,y+1.74,Z,.12,1.86,.075,0x5c3022)
   }
   for(let Y of [.66,1.04,2.25])timber.box(X-s*.19,y+Y,z,.17,.094,10.85,0x582322)
  }
 }
 // Paired bridge lights sit outboard of the existing railing, away from walking limits.
 for(let s of [-1,1])for(let k=0;k<4;k++){
  let x=4+s*3.1,z=31+k*9.4,y=inn.ground(4,z)
  timber.beam([x,y-.3,z],[x,y+3.91,z],.092,0x542b24)
  timber.box(x+s*.24,y+3.79,z,.97,.097,.12,0x312723)
  x+=s*.5
  glow.ell(x,y+3.12,z,.308,.53,.308,0xffc269,14,10)
  for(let j of [-1,1])timber.beam([x,y+3.12+j*.46,z],[x,y+3.12+j*.63,z],.19,0x3e2829,9)
  for(let j=-4;j<=4;j++){
   let Y=y+3.12+j*.087
   timber.beam([x,Y,z],[x,Y+.016,z],.315*Math.sqrt(1-(j*.17)**2),0xb25632,14)
  }
 }
 timber.attach(scene,mat,'溫泉街・木造廊屋');glow.attach(scene,warm,'河谷燈火與紙燈')
 const vapor=haloes(scene,Array.from({length:54},()=>[0,0,0,1,1,0xffd6c9]),{value:.259},true)
 const steam=vapor.m
 steam.frustumCulled=false
 const fire=new T.PointLight(0xff752b,1,6,1.7)
 fire.position.set(-2.92,inn.ground(-2,2)+1.09,1.92);scene.add(fire)
 let t=0,last=-1,busy=0
 return {tick(dt,p,effects){
  t+=dt;busy+=dt*(1+effects.feed*.64+effects.desk*.25)
  const visitor={foot:{...p,y:p.y-1.56}}
  desk.update(busy,visitor,effects)
  if(t-last<1/30)return
  last=t
  coal.update(t,visitor)
  fire.visible=coal.root.visible;fire.intensity=2+(12+1.9*sin(13*t)+1.3*sin(18*t))*effects.feed
  steam.visible=p.z>14&&p.y>0
  if(steam.visible){
   for(let i=0;i<54;i++){
    const u=(t*.065+i*.618)%1,k=i%3,R=(k?1.08:.61)*(1+u*3)*Math.pow(1-u,.38)
    const [x,h,z]=k===0?[24.66,29,-17.35]:[21.84,36.7,-13.05]
    const x1=x-20*u*u+sin(i*4+u*6)*u*2,z1=z+cos(i*7+u*5)*u*4
    vapor.move(i,x1,h+u*27,z1,R*6.31,R*5.22)
   }
   steam.instanceMatrix.needsUpdate=true
  }
 },state:()=>({operator:desk.pivot.visible,controls:desk.pivot.visible?desk.rig?.read():undefined,carriers:coal.root.visible,haul:coal.read(),fire:effectsLevel(),clock:busy})}
 function effectsLevel(){return fire.visible?fire.intensity:0}
}

// Follow the authored turns in both directions, always using inn.move().
// Project onto each segment rather than selecting the nearest interactive object.
export function corridor(p){
 const path=[[4,62],[4,27],[4,17.96],[12,17.96],[26.2,17.96],[26.2,15],[26.2,.90],[9.04,.9],[4.4,.94],[1.42,1.87],[-.537,2.072],[-.86,.39]]
 return function next(back=false){
  // Rejoin the centre lane before cutting past the columns from either
  // side of the porch. The east return rail begins at z=18.89.
  if(p.x>5.73&&p.x<9.87&&p.z>18.32){
   const around=p.x>8.91&&(Math.abs(p.z-20.94)<1||p.z>24.63)
   const across=!around&&p.x>7.86&&p.z>=19.94
   const x=across?7.67:p.x,z=across?p.z:around&&p.z>20.94?23.34:17.96
   const facing=Math.atan2(x-p.x,z-p.z)
   return {facing,az:facing,tilt:.016,label:back?'紅橋出口':'拉鈴迴廊'}
  }
  let best=Infinity,idx=0
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[x,z]=path[i],u=x-a,v=z-b
   const t=Math.max(0,Math.min(1,((p.x-a)*u+(p.z-b)*v)/(u*u+v*v)))
   const d=Math.hypot(a+t*u-p.x,b+t*v-p.z)
   if(d<best){best=d;idx=back?i-1:i}
  }
  while(path[idx]&&Math.hypot(path[idx][0]-p.x,path[idx][1]-p.z)<.048)idx+=back?-1:1
  if(!path[idx])return null
  const [x,z]=path[idx],facing=Math.atan2(x-p.x,z-p.z)
  const atDesk=!back&&idx===11
  return {facing,az:atDesk?Math.PI:facing,tilt:back?0:p.z>29?-.24:idx===6?.5:idx===10?.31:atDesk?-.055:.016,label:back?'紅橋出口':idx<=2?'燈影湯屋大廳':idx<=4?'拉鈴迴廊':idx<=6?'臨谷外梯':idx<=10?'投煤口':'藥櫃工作臺'}
 }
}
