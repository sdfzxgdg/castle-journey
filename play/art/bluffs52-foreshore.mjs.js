// Tide ramps on the house cove. Work in the actual atlas coordinates for
// both rendered faces and parcel centres. No overlay mesh for the road.
import {slate52} from './bluffs52-beds.mjs.js'
import {random} from '../sculpt.mjs.js'
const {sin,cos,max,min,hypot,atan2,PI}=Math
const wood=0x694932,wall=0xb69b76,net=0x2e5955,ink=0x253f44,iron=0x594534,brick=0x9b4d38,salt=0xe2d7b9
function fishShed({berth:b,trim:t,lot,at}){
 // The casement and the lean-to are measured to the preexisting shed.
 // Its maintenance bench, tubs and spool stay in their original position.
 for(const [x,z,w,d,h,ridge] of [[8330,4148,8,10,5.75,brick],[8369,4152,6.7,13,4.75,net]]){
  const base=at(x,z),F=base+h,m=x-w*.5-.551,M=x+w*.5+.551,a=z+d*.5+.219
  b.beam([x,F+1.68,z-d*.5-.74],[x,F+1.68,a+.51],.147,ridge,7)
  for(const s of [-1,1]){
   const u=x+(w*.5+.768)*s
   t.beam([u,F-.076,a+.58],[x,F+1.724,a+.583],.12,wood,5)
   for(let j=0;j<=16;j++){
    const v=z-d*.5-.72+j*(d+1.33)/16
    t.beam([u,F+.019,v],[x,F+1.69,v],.047,j%3?ridge:iron,4,.031,false)
   }
   for(let k=0;k<=3;k++){
    const U=x+s*(w*.5+.09),V=z-d*.5+.31+(d-.62)*k/3
    b.box(U,base+.49*h,V,.172,h*.986,.168,oldWood(k))
   }
   b.box(u-s*.49,F-.36,z,.672,.131,d+1.37,wood)
   for(let k=-1;k<=1;k++){
    const U=x+(w*.5+.18)*s,v=z+k*d*.28
    for(let i of [-1,1])t.box(U+s*.061,base+.55*h,v+i*d*.052,.058,.46*h,.04,iron)
    t.box(U,base+.497*h,v,.093,.048,d*.218,iron)
    t.box(U+s*.171,base+.277*h,v,.591,.129,d*.231,wood)
    t.box(U+s*.287,base+.842*h,v,.99,.143,d*.248,net)
   }
   // Main members sit on the uphill wall. Only the two drip posts
   // reach the bank, away from the open launch direction.
   const u0=x+s*(w*.5-.38),z0=a+2.38
   const lo=at(u0,z0),hi=base+h*.822-.413
   b.beam([u0,lo-.359,z0],[u0,hi,z0],.117,wood,6)
   b.box(u0,lo+.146,z0,.334,.62,.34,0x72685b)
   b.beam([u0,hi-.721,z0],[u0,hi+.139,z0-.721],.089,iron,4)
   b.beam([u0,hi-.721,z0],[u0-s*.71,hi,z0],.068,wood,4)
   lot(u0,z0,.318,.329,lo-.296,hi)
  }
  const A=base+h*.822,B=A-.43
  for(let i=0;i<14;i++){
   const u=m+i*(M-m)/14,v=m+(i+1)*(M-m)/14,col=i%3===1?0x53665c:0x39575a
   b.quad([u,A,a-.27],[v,A,a-.27],[v,B,a+2.69],[u,B,a+2.69],col)
   t.beam([v,A,a-.27],[v,B,a+2.69],.028,ink,4)
  }
  b.box(x,B-.095,a+2.51,M-m,.183,.219,wood)
  lot(x,a+1.24,M-m,3,B-.188,A)
  // Sea-blown noren under the eave with bands of unbleached cotton.
  for(let j=-4;j<=4;j++){
   const q=x+j*w*.089,v=a+2.596,u=w*.041
   const G=(s,h)=>[q+s*u+.097*h,B-.16-h+.051*cos(j)*h,v+.242*h*h+.098*sin(j)*h]
   for(const [y,h,c] of [[0,.563,net],[.563,.617,salt],[.617,.823,0x335c5c]])t.quad(G(-1,y),G(1,y),G(1,h),G(-1,h),c,.9+.13*sin(j))
  }
 }
 function oldWood(k){return k%2?0x8c6747:0x674831}
}
// A three-bay iron catch pit where the painted turning shoulder drains
// downhill. Grates and brass cleat sockets follow the actual one-metre deck.
function ramp({trim:t,at}){
 for(const [x,z,theta,L] of [[8342.96,4152.96,.886,2.433],[8344.21,4151.44,.882,1.465],[8358.12,4167.84,.025,2.81],[8345.82,4167.84,.025,2.82]]){
  const P=(u,v,h)=>{
   const X=x+u*cos(theta)+v*sin(theta),Z=z-u*sin(theta)+v*cos(theta)
   return [X,at(X,Z)+h,Z]
  }
  const band=(x,X,z,Z,y,c)=>t.quad(P(x,z,y),P(x,Z,y),P(X,Z,y),P(X,z,y),c)
  band(-.5*L,.5*L,-.233,.233,.013,0x312c27)
  for(const s of [-1,1])band(-.5*L,.5*L,s*.22,s*.286,.031,0x655749)
  for(let j=-.5*L+.043;j<L*.5-.072;j+=.111){
   band(j,j+.043,-.216,.216,.029,saltDark)
   band(j,j+.019,-.2,.2,.031,0x746c5c)
  }
 }
 for(const s of [-1,1])for(const z of [4154.48,4166.91,4174.08]){
  const x=8352+s*10.68,y=at(x,z)
  if(y<1.64)continue
  t.beam([x,y-.16,z],[x,y+.036,z],.249,iron,12,.228)
  t.beam([x,y+.037,z],[x,y+.041,z],.168,0x352c23,12)
  t.beam([x-.162,y+.058,z],[x+.162,y+.058,z],.038,0x817567,6)
 }
}
const saltDark=0x514638
function dockFace({at,lot,berth:b,trim:t}){
 // A basalt quay follows the seaward edge of the lane, beside the
 // existing two skiffs. It lies on the far side of the launch wall.
 let previous
 for(let j=0;j<=37;j++){
  const z=4172+j*1.601,x=8373.751+.0172*max(0,z-4196)+.0057*max(0,z-4201)**2
  const h=at(x,z),v=[x,h+.203,z]
  if(previous){
   const [u,y,w]=previous
   const L=hypot(x-u,z-w),a=atan2(z-w,x-u)
   const profile=([U,H,V])=>[[U-1.611,min(-2.14,at(U-1.611,V)-.712),V],[U-1.54,.319,V],
      [U-1.44,.529,V],[U-.577,H-.499,V],[U-.621,H-.311,V],[U-.414,H,V],[U+.491,at(U+.491,V)-.17,V]]
   const left=profile(previous),right=profile(v)
   for(let i=0;i<left.length-1;i++){
    const c=[0x484636,0x584f3f,0x857462,0x463b30,0xa39882,0xb5a98d][i]
    b.quad(right[i],right[i+1],left[i+1],left[i],c,.911+.129*sin(j*.99))
   }
   lot((x+u)*.5-.557,(w+z)*.5,L+.057,1.902,-2.11,max(y,v[1]),a)
   if(!(j%4)){
    const top=[u-.438,y+.31,w]
    t.beam([u-.616,y-.611,w],top,.102,iron,7,.147)
    t.beam(top,[u-.438,y+.369,w],.217,oldWood,8)
   }
  }
  previous=v
 }
}
const oldWood=0x72503c
export function shoreWorks52(o,embank){
 fishShed(o);ramp(o);dockFace(o)
 // The foot of the east village drops from work yards to exposed ledges.
 // Use the bank's measured zero level, never the nominal coast radius.
 const r=random(844224)
 const bank=x=>{
  let lo=4223,hi=4264
  for(let i=0;i<11;i++){
   const z=(lo+hi)*.5
   if(o.at(x,z)<.071)hi=z;else lo=z
  }
  return (lo+hi)*.5
 }
 for(const [x,w,H] of [[8389,6,1.587],[8401,8,1.316],[8423,6,1.67],[8438,7,2.412],[8463,12,1.897],[8474,7,1.07],[8493,11,2.21],[8508,6,2.04]]){
  const z=bank(x)
  for(let j=0;j<10;j++){
   const k=j?(.153+r()*.372):1,U=x+(r()-.5)*2.372*w,V=z+(r()-.53)*7.61
   const y=o.at(U,V)
   if(y< -2.33||y>4.4)continue
   const a=atan2(bank(U-.7)-bank(U+.7),1.4)+r()*.18
   const h=H*k
   slate52(embank,o.at,U,V,w*k,w*.416*k,h,a,y<.39?0x5a5b4f:0x8b7961,r,k>.39)
   if(h>.884)o.lot(U,V,w*k*1.348,w*.579*k,y-.557,y+h*.86,-a)
  }
 }
}
