// The rail lagoon rides twenty metres above the gorge. Its cutout follows
// tideway.twilightWater. Keep the stonework outside the platform and road.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const rafter=0x522e2a,red=0xa93f2c,tile=0x30404a,brass=0xcf8e46,ink=0x382938
const z0=26.86+10*39.14/24,z1=26.86+12*39.14/24,centre=(z0+z1)*.5,tip=-11.54
export const westPier={walkable:(x,z)=>x>=tip+.8&&x<=1.56&&z>=z0+.49&&z<=z1-.49}
function embankment(b){
 const rand=random(931)
 // Continuous masonry behind the battered piers. Sink into the lower river.
 for(const [x,z,w,d] of [[-39,-25,3.6,242],[-39,158,3.6,78],[11,95.3,104,2.6],[11,119.9,104,2.6],[62,107,3.6,27]]){
  const across=w>d
  const bay=(u,y,size,h,t,c)=>b.box(x+(across?u:0),y,z+(across?0:u),across?size:t,h,across?t:size,c)
  const n=Math.ceil(Math.max(w,d)/5.2),step=Math.max(w,d)/n
  bay(0,-13.64,n*step,26.88,Math.min(w,d),0x4d4651)
  for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*step
   bay(u,-.41,step-.03,.41,Math.min(w,d)+.53,0x645358)
   if(across||x>0||z>120)continue
   const h=3+rand()*3
   bay(u,-11.9,1.4,22.6,5.21,0x50404a)
   for(let k=0;k<3;k++)bay(u,-19.7+k*5,2.4-k*.42,5,8-k*.96,0x403946)
   b.ell(-36,-22,u+z,4+rand()*3,h,6,0x393545,7,4,u,.17)
   if(z+u>37&&z+u<83){
    for(const v of [-1.4,0,1.4])b.box(-39,.35,z+u+v,.16,1.32,.16,rafter)
    b.box(-39,.95,z+u,.24,.16,step+.03,red)
   }
  }
 }
}
// Oiled paper grows darker near the hoops and collars. The silhouette,
// ribs and light gradient share one skin in the existing lit-window batch.
function paperShade(lights,x,y,z,h,pier){
 const sides=pier?16:10
 const tiers=pier?[
  [-1,.138,0xb74919],[-.87,.186,0xf18a32],[-.66,.219,0xffb956],
  [-.4,.235,0xffd783],[-.06,.244,0xffe8a3],[.32,.238,0xffda82],
  [.62,.221,0xffb452],[.86,.189,0xf58d34],[1,.138,0xb74919]
 ]:[[-1,.116,0x953414],[-.72,.201,0xf17a25],[-.17,.227,0xffb044],
    [.37,.222,0xff992d],[.77,.185,0xe86821],[1,.116,0x8c3215]]
 let previous
 for(const [v,r,tint] of tiers){
  const row=[]
  for(let k=0;k<sides;k++){
   const a=k*2*Math.PI/sides
   row.push(lights.pt(x+Math.cos(a)*r,y+h*v,z+Math.sin(a)*r,tint,k%2?1:.91))
  }
  if(previous)lights.band(previous,row)
  previous=row
 }
}
function pierLantern(b,lights,x,y,z){
 const collar=(lo,hi,r,top,c)=>b.beam([x,y+lo,z],[x,y+hi,z],r,c,16,top)
 b.box(x,y+.974,z,.186,1.996,.186,rafter)
 collar(1.92,1.979,.147,.213,ink)
 collar(1.979,2.004,.214,.214,brass)
 collar(2.004,2.035,.189,.146,rafter)
 paperShade(lights,x,y+2.28,z,.249,true)
 // Bent hoops are open sleeves, so they don't cast solid discs inside.
 for(const [v,r] of [[-.166,.225],[0,.249],[.155,.227]]){
  b.beam([x,y+2.27+v,z],[x,y+2.29+v,z],r,0xa35527,16,r,false)
 }
 collar(2.524,2.565,.152,.18,rafter)
 collar(2.565,2.587,.189,.189,brass)
 collar(2.587,2.621,.303,.307,ink)
 collar(2.621,2.739,.311,.078,tile)
 collar(2.739,2.802,.069,.031,brass)
}
// A projecting pharmacy on timber bents and a recessed drying house frame
// the sunset. The transport cable connects to the pharmacy's fourth floor.
function house(b,lights,x,z,n,bays){
 const depth=bays*2.16
 b.box(x-4,-16,z,8,16,depth,0x494052)
 for(let j=0;j<n;j++){
  const y=-8+3.36*j
  b.box(x-4,y+1.68,z,8,3.36,depth,j%2?0x854036:0x744038)
  b.box(x+.06,y,z,2.44,.29,depth+.68,rafter)
  for(let k=0;k<=bays;k++){
   const Z=z-depth*.5+k*2.16
   b.box(x+.12,y+1.6,Z,.23,3.4,.21,red)
   b.box(x+1.14,y+.49,Z,.115,1.04,.119,rafter)
   b.beam([x,y-1,Z],[x+1.16,y-.06,Z],.108,rafter)
   if(k===bays)continue
   lights.box(x+.021,y+1.73,Z+1.08,.058,2.24,1.91,(j*17+k)%7===0?0x47394a:j%2?0xffc47e:0xffde9e)
   for(let l=1;l<=3;l++)b.box(x+.095,y+1.73,Z+.54*l,.093,2.32,.074,rafter)
   if((j+k)%3===1){
    const a=x+1.09,c=Z+1.08
    paperShade(lights,a,y+2.59,c,.334,false)
    b.beam([a,y+2.206,c],[a,y+2.26,c],.132,rafter,10)
    b.beam([a,y+2.92,c],[a,y+2.977,c],.132,rafter,10)
    b.beam([a,y+2.977,c],[a,y+3.276,c],.024,ink,5)
   }
  }
  for(const h of [.42,.92])b.box(x+1.15,y+h,z,.153,.117,depth+.18,red)
  for(const h of [1.51,2.48])b.box(x+.092,y+h,z,.115,.112,depth,rafter)
  // Hipped roof with outer corners lifted toward the ridge.
  for(const s of [-1,1])for(let i=0;i<8;i++){
   const at=(k,r)=>[x-4+s*5.67*r,y+3.11+(1-r)*(j===n-1?2.81:.84)+.44*r*((k-4)/4)**4,z+(k-4)/4*(depth*.5-1.32+r*2.45)]
   b.quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),tile)
   b.beam(at(i,1),at(i+1,1),.113,ink)
   if(i===0||i===7){
    const e=i===0?0:8
    b.quad(at(e,0),at(e,1),[x-4,at(e,1)[1],at(e,1)[2]],[x-4,at(e,0)[1],at(e,0)[2]+(e?.6:-.6)],tile)
   }
  }
 }
 const roof=-8+3.36*n+2.62
 b.beam([x-4,roof,z-depth*.5+1],[x-4,roof,z+depth*.5-1],.24,tile,8)
 for(const s of [-1,1]){
  b.beam([x-4,roof-.6,z+s*2.4],[x-4,roof+1.32,z+s*2.4],.42,ink,10)
  b.beam([x-4,roof+1.3,z+s*2.4],[x-4,roof+1.58,z+s*2.4],.56,brass,10)
 }
}
function pier(b,lights,deck){
 const y=deck(centre)
 for(let i=0;i<42;i++){
  const x=tip+(i+.5)*(.41-tip)/42
  b.box(x,y-.117,centre,(.41-tip)/42-.004,.223,z1-z0,i%3?0x84503b:0x925c43)
 }
 b.box((.41+tip)/2,y-.234,centre,.41-tip,.223,z1-z0,rafter)
 for(const z of [z0,z1]){
  for(let j=0;j<=8;j++){
   const x=tip+(.49-tip)*j/8
   if(j<8)b.box(x,y+.487,z,.14,1.16,.135,red)
   for(const h of [.32,.96])if(j<8)b.box(x+.75,y+h,z,1.51,.134,.14,red)
   if(j%4)continue
   b.box(x,-11.85+y,z,.4,23.86,.4,rafter)
   for(const s of [-1,1])if(j+s>=0&&j+s<=8)b.beam([x,y-4,z],[x+s*2.91,y-.31,z],.14,rafter)
   if(j===8)continue
   pierLantern(b,lights,x,y,z)
  }
 }
 b.box(tip,y+.49,centre,.26,1.08,z1-z0,rafter)
 b.box(tip,y+1.05,centre,.5,.12,z1-z0,red)
 for(const s of [-1,1])b.box(tip,y+1.21,centre+s*.84,.206,2.49,.204,red)
 b.box(tip,y+2.46,centre,.34,.18,2.07,rafter)
}
export function bathCoast(scene,p,inn,floors){
 const b=batch(),lamps=batch(),bank=batch(),crate=batch(),herbs=batch()
 embankment(bank)
 house(b,lamps,-19.8,33.5,6,5)
 house(b,lamps,-24.7,62,4,4)
 pier(b,lamps,z=>inn.ground(4,z))
 const cable=u=>[tip-6.43*u,inn.ground(4,centre)+2.46+u*.284-1.4*u*(1-u),centre-7.26*u]
 for(let i=0;i<18;i++)b.beam(cable(i/18),cable((i+1)/18),.035,ink)
 b.beam(cable(1),[-19.64,5.34,37.24],.116,brass)
 crate.beam([0,0,0],[0,-.61,0],.039,ink)
 crate.beam([0,-1.07,0],[0,-.56,0],.32,0xc98a47,12,.41)
 for(let i=0;i<4;i++)crate.beam([0,-1.064+i*.141,0],[0,-1.032+i*.141,0],.336+.025*i,rafter,12)
 crate.box(.395,-.82,0,.053,.419,.26,red)
 crate.box(.43,-.82,0,.026,.134,.13,brass)
 for(let j=0;j<11;j++)herbs.ell(.205*Math.sin(j*2.4),-.522,.209*Math.cos(j*2.4),.12,.177,.107,j%3?0x8ca441:0xffc441,8,4)
 const wood=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town')
 bank.attach(scene,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock'),'潮堤・護岸')
 b.attach(scene,wood,'藥寮・曬坊與懸廊')
 lamps.attach(scene,new T.MeshBasicMaterial({vertexColors:true}),'藥寮・燈籠與紙窗')
 const basket=crate.attach(scene,wood,'藥寮・索籠')
 const cargo=herbs.attach(basket,wood,'藥寮・鮮藥')
 let age=-1,ready=false
 basket.position.set(...cable(0));cargo.visible=false
 function tick(dt){
  if(age<0||ready)return
  age=Math.min(5.6,age+dt)
  const h=Math.min(1,age/2.5,(5.6-age)/2.5),u=h*h*(3-2*h)
  basket.position.set(...cable(u))
  basket.rotation.z=.112*Math.sin(age*5)*Math.sin(h*Math.PI)
  cargo.visible=age>=2.8;ready=age>=5.6
 }
 const near=()=>p.x<tip+2.8&&Math.abs(p.z-centre)<1.35
 function action(){
  if(!near())return
  if(ready){
   age=-1;ready=false;cargo.visible=false
   return floors.sendInfusion()
  }
  if(age>=0)return cargo.visible?'藥籠正沿索道回來':'木牌送往對岸藥寮'
  age=0
  return '木牌送出，等藥籠回來。'
 }
 function read(){
  if(p.x>=1.44||Math.abs(p.z-centre)>1.26)return
  const hint=!near()?'沿棧道走到懸索旁':ready?'E 取藥送往東湯':age<0?'E 放下湯牌，向對岸取藥':'等藥籠回來'
  return {name:'燈影湯屋・藥籠棧道',hint,herbBasket:ready?'ready':age<0?'idle':cargo.visible?'return':'sent'}
 }
 function guide(){
  if(p.x>=1.96||Math.abs(p.z-centre)>1.26)return
  const facing=Math.atan2(3.28-p.x,centre-p.z)
  return {facing,az:facing,tilt:.028,label:'回紅橋'}
 }
 return {read,action,tick,guide}
}
