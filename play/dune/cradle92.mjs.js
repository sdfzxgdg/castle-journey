// The sliding shoe and the rotating deck have separate axes. Both ends
// accept the same skids so the 180 degree hand-off is continuous.
import * as T from '../vendor/three.module.min.js'
import {airSurface} from '../art/air-surface89.mjs.js'
import {batch,naturalMaterial} from '../sculpt.mjs.js'
const {PI,sin,cos,hypot,min,max}=Math
const iron=0x414952,steel=0x7c8687,rust=0x70412b,brass=0xba8243,reed=0xd4ad71
export const padHeight=-.541
export function shoeTravel92(d){
 // Carry the wing with the shoe, then brake that shoe against its buffers.
 const u=min(1,max(0,(d-1.63)/.6))
 return -min(1.63,d)-.60*u*(1-.5*u)
}
export function cradle92(parent,at,H,noise){
 const floor=new T.Group(),turn=new T.Group(),slide=new T.Group()
 floor.name='風車村・轉台樁基';turn.name='回收轉台';slide.name='雙向滑座'
 floor.position.set(...at);parent.add(floor);floor.add(turn);turn.add(slide)
 const fixed=batch(),timber=batch(),shoe=batch()
 const pole=(b,x,z,a,c,r,col,n=12)=>b.beam([x,a,z],[x,c,z],r,col,n)
 const spoke=(b,t,r,y,w,h,d,c)=>b.box(sin(t)*r,y,cos(t)*r,w,h,d,c,t)
 const ring=(b,R,y,w,h,c,n=48)=>{
  const p=(i,s,v)=>[sin(i*2*PI/n)*(R+w*s),y+h*v,cos(i*2*PI/n)*(R+w*s)]
  for(let j=0;j<n;j++){
   b.quad(p(j,0,1),p(j+1,0,1),p(j+1,1,1),p(j,1,1),c,1.16)
   for(const s of [0,1])b.quad(p(j,s,0),p(j+1,s,0),p(j+1,s,1),p(j,s,1),c,s?.77:.61)
  }
 }
 const count=8,radius=hypot(1.88,.525),tread=-1.152
 for(let j=0;j<count;j++){
  const a=(j+.5)*PI*2/count,x=sin(a)*radius,z=cos(a)*radius
  const ground=H(at[0]+x,at[2]+z)-at[1]
  pole(fixed,x,z,ground-.19,ground+.111,.206,0x736554,8)
  pole(fixed,x,z,ground+.094,-1.291,.139,j%2?0x775031:0x895736,9)
  for(const h of [ground+.134,-1.415])pole(fixed,x,z,h,h+.066,.146,iron,9)
  fixed.beam([x,ground+.204,z],[x*.57,-1.33,z*.57],.066,rust,7)
  spoke(fixed,a,1.04,-1.313,.211,.132,2.121,0x804c2f)
  spoke(fixed,a,1.948,-1.313,.471,.144,.373,rust)
 }
 ring(fixed,radius-.124,-1.254,.248,.074,iron)
 ring(fixed,radius-.049,-1.18,.098,tread+1.18,steel)
 pole(fixed,0,0,-2.1,-1.21,.48,0x5c4737,16)
 pole(fixed,0,0,-1.254,-1.083,.647,iron,22)
 pole(fixed,0,0,-1.11,-1.001,.456,brass,22)
 // Taper the decking to the iron turning band. Boards have distinct
 // end grain and a small optical seam, instead of a solid circular puck.
 const boards=[0x96643a,0x885331,0xa16a3e,0x895936,0xa06a40,0x86532f,0x8d5934]
 for(let j=-8;j<=8;j++){
  const x=j*.196,len=Math.sqrt(1.714**2-x*x)
  timber.box(x,-1.022,0,.192,.083,len*2,boards[Math.abs(j)%boards.length])
  for(const s of [-1,1])pole(timber,x,len*s*.89,-.984,-.974,.015,iron,6)
 }
 ring(timber,1.659,-1.089,.106,.106,iron)
 ring(timber,1.71,-1.038,.061,.019,brass)
 for(const s of [-1,1]){
  const x=s*.525
  // Rollers actually touch the rim. Axles sit directly beneath the rails.
  for(const d of [-1,1]){
   const z=d*1.88
   timber.beam([x-.078,-1.068,z],[x+.078,-1.068,z],.084,steel,16)
   timber.beam([x-.132,-1.068,z],[x+.132,-1.068,z],.037,brass,9)
   for(const side of [-1,1])timber.box(x+side*.092,-1.006,z,.022,.214,.183,iron)
   timber.box(0,-.996,d*2.29,1.31,.092,.137,rust)
   timber.box(x,-.846,d*2.51,.184,.224,.147,iron)
   timber.box(x,-.817,d*2.406,.164,.142,.071,0x873d2b)
  }
  timber.box(x,-.924,0,.136,.128,5.17,0x70432b)
  timber.box(x,-.856,0,.098,.073,5.116,iron)
  timber.box(x,-.817,0,.077,.015,5.09,steel)
  for(let j=-5;j<=5;j++){
   const z=j*.438
   timber.box(x,-.939,z,.155,.103,.071,0x544740)
   timber.beam([x+s*.074,-.94,z],[x+s*.092,-.94,z],.022,brass,6)
  }
  for(const d of [-1,1]){
   const z=d*.283
   shoe.beam([x-.048,-.753,z],[x+.048,-.753,z],.058,iron,12)
   shoe.beam([x-.098,-.753,z],[x+.098,-.753,z],.023,brass,8)
   shoe.box(x+s*.072,-.721,z,.031,.109,.137,iron)
   shoe.beam([x,-.694,z],[s*.319,-.604,d*.254],.046,iron,8)
  }
  shoe.box(x,-.684,0,.157,.045,.81,0x715135)
  shoe.box(s*.319,-.606,0,.174,.067,.688,0x805435)
  shoe.box(s*.319,padHeight-.017,0,.149,.034,.647,0x432d29)
  for(const d of [-1,1]){
   shoe.box(s*.319,-.596,d*.225,.181,.059,.039,brass)
   if(s===1)shoe.box(0,-.681,d*.242,1.033,.044,.066,iron)
  }
 }
 // Slow radial ties break up the rim without showing a jump at half-turn.
 for(let j=0;j<16;j++){
  const a=j*PI/8
  spoke(fixed,a,radius-.09,-1.169,.035,.027,.039,j%2?brass:reed)
 }
 fixed.attach(floor,naturalMaterial(noise,'town'),'木樁、輪道與地錨',true)
 const metal=airSurface()
 timber.attach(turn,metal,'承重輪與雙導軌',true)
 shoe.attach(slide,metal,'皮墊、止擋與滾輪',true)
 return (yaw,d)=>{turn.rotation.y=yaw;slide.position.z=shoeTravel92(d)}
}
