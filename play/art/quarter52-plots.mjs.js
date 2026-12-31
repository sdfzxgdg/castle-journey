// A shallow cultivated terrace ends in a broken stone coping. Its real
// depth spans the rise in the measured terrain, with a return face at
// either end. Keep the two market alleys and their alternate paths open.
import {parcel} from '../atlas.mjs.js'
import {plantation} from './canopy.mjs.js'
import {random} from '../sculpt.mjs.js'
const {PI,ceil,max,min,cos,sin,hypot}=Math
// X/Z origin, U bearing, length, front to back, planting height.
const garden=[
 [90.72,103.12,.067,8.73,1.84,.68],
 [102.71,104.45,.075,9.87,1.67,.89],
 [121.92,105.27,-.262,11.21,1.49,.49],
 [94.17,98.41,-.054,6.83,1.56,.54],
 [105.08,99.46,.021,5.78,1.73,.69],
 [-68.97,139.88,-PI/2,8.69,1.815,.64],
 [-74.22,145.84,-PI/2,12.81,2.041,.94],
 [-80.75,141.72,-PI/2,6.28,1.89,.78],
 [-81.34,124.22,-PI/2,1.61,1.57,.57],
 [-88.82,128.78,-PI/2,5.76,1.637,.73]
]
export const fruitTrees52=[
 [108.38,101.42,6.32,.38],[95.128,100.47,6.74,.98],
 [-77.48,139.52,9.64,.37],[-83.95,136.15,11.46,.971],[-85.34,137.37,8.92,.9]
]
export function gardens52(parent,ground,frame){
 const plants=[],r=random(52834311)
 for(const [x,z,a,W,D,clump] of garden){
  const {turn,face}=frame(x,z,a),c=cos(a),s=sin(a)
  const map=(u,v)=>[x+c*u-s*v,z+s*u+c*v],sample=(u,v)=>ground(...map(u,v))
  const n=ceil(W/.791),L=W/n
  const cap=u=>max(sample(u,0)+.596,sample(u,-D)+.248)
  const slope=(u,v)=>turn(u,sample(u,0)-.437,v)
  for(let j=0;j<n;j++){
   const A=j*L,B=A+L,H=cap(A),K=cap(B)
   const foot=slope(A,0),toe=slope(B,0)
   const p=(offset,v)=>turn(A,H+offset,v)
   const q=(offset,v)=>turn(B,K+offset,v)
   // Fieldstone with sand-coloured coping, visible drip edge and
   // darker earth bank directly below the espalier.
   face([foot,toe,q(-.19,0),p(-.19,0)],0xb49b7e,6)
   face([p(-.197,.035),q(-.197,.035),q(-.091,.035),p(-.091,.035)],0x776451)
   const col=j%5===2?0xcdac84:j%3?0xe5c8a5:0xd6b791
   const e=r()*.048
   face([p(-.141,.087),q(-.141,.087),q(e,.087),p(e,.087)],col)
   face([p(e,.087),q(e,.087),q(e,-.348),p(e,-.348)],col)
   face([p(e,-.348),q(e,-.348),q(-.083,-.348),p(-.083,-.348)],0x8d7755)
   face([p(-.083,-.348),q(-.083,-.348),q(-.071,-D),p(-.071,-D)],0x60502f)
   face([p(-.072,-D),q(-.072,-D),slope(B,-D),slope(A,-D)],0x91764e,6)
   if(!j)face([foot,p(.019,.008),p(-.071,-D),slope(A,-D)],0xb49b7e,6)
   if(j===n-1)face([toe,q(.016,.008),q(-.071,-D),slope(B,-D)],0xb49b7e,6)
   const U=(A+B)*.5,V=-.5*(D-.083),[X,Z]=map(U,V)
   parcel(5140+X,4510+Z,L+.009,D+.087,min(foot[1],toe[1]),max(H,K)+.042,a)
   const H0=(H+K)*.5
   const h=clump*(.72+r()*.768)
   const grow=(name,u,v,h,w,b,color)=>{
    const [x,z]=map(u,v)
    plants.push([name,x,h,z,w,b,w*.873,color,a+r()*6.2])
   }
   if(j%7!==6)grow('Hedge',U,-.845,H0-.084,.672+h*.287,h,r()>.43?0x587235:0x657932)
   if(j%5!==0&&r()>.272){
    grow('Ivy',U,-.128,H0-.097,.627,.43,0x526832)
    if(r()>.45)grow('Ivy',U+.064,.024,H0-.516,.548,.583,0x465f2d)
    const k=r()>.76?0xe08d6f:r()>.6?0xffdbaa:0xb79885
    grow('Blossom',U+.173,-.418,H0+h*.624,.376,.311,k)
   }
   if(j===1||j===n-2){
    // Projecting ashlar piers tied to the planting bed.
    const h=H0+.134
    const P=(u,b,v)=>turn(U+u,b,v)
    const f=sample(U,0)-.292
    face([P(-.226,f,.21),P(.226,f,.21),P(.226,h,.21),P(-.226,h,.21)],0xc9ae8b,6)
    for(const sign of [-1,1]){
     const u=sign*.226
     face([P(u,f,-.197),P(u,f,.21),P(u,h,.21),P(u,h,-.197)],0xb18a6b,6)
    }
    face([P(-.232,h,-.218),P(.232,h,-.218),P(.232,h,.216),P(-.232,h,.216)],0xf1d8b7)
   }
  }
 }
 const update=plantation(parent,plants)
 return (x,y,z,q)=>{
  const d=min(hypot(x-110,y-7,z-101),hypot(x+76,y-8,z-135))*(q?1:1.48)
  update(d>328?1300:d)
 }
}

