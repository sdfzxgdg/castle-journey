// The coach, sleepers, beams, footings and clearance boxes all use the
// same measured centre line. Positive cross is the train's local +X.
import {orePoint,oreLength} from '../ore-line96.mjs.js'
import {mine} from '../ore-topology.mjs.js'
import {height,parcel} from '../atlas.mjs.js'
const {sin,cos,ceil,min,max,hypot,atan2}=Math
const steel=0x414751,rust=0x93442f,light=0xb56842,stone=0x675953,edge=0xc6bda8,oak=0x674735
const top=mine.rail-mine.y
function frame(m){
 const {x,z,a}=orePoint(m),s=sin(a),c=cos(a)
 const p=(d,h,l=0)=>[x+c*d+s*l,top+h,z-s*d+c*l]
 p.a=a
 return p
}
function girder(b,A,B,cross,low,high,w,col){
 const i=cross-w/2,j=cross+w/2
 b.quad(A(i,high),B(i,high),B(j,high),A(j,high),col,1.13)
 b.quad(A(i,low),A(j,low),B(j,low),B(i,low),col,.63)
 b.quad(A(i,low),B(i,low),B(i,high),A(i,high),col,.94)
 b.quad(A(j,low),A(j,high),B(j,high),B(j,low),col,.86)
}
function pier(b,rock,m){
 const P=frame(m),[x,,z]=P(0,0)
 const U=mine.x+x,V=mine.z+z
 const foot=(d,l)=>{const [x,,z]=P(d,0,l);return height(mine.x+x,mine.z+z)-mine.rail}
 const base=max(foot(0,0),foot(-2.8,0),foot(2.8,0))+1.46
 const bottom=min(...[-3,3].flatMap(d=>[-1.65,1.65].map(l=>foot(d,l))))-1.07
 rock.box(...P(0,(base+bottom)/2),6.6,base-bottom,3.65,stone,P.a)
 rock.box(...P(0,base+.11),6.82,.28,3.91,0x84776f,P.a)
 const n=ceil((-1.5-base)/5.2)
 for(const s of [-1,1]){
  // The cap takes a steel shoe. Short drifts catch on its two lips,
  // leaving the load-bearing seats, bolts and worn centre clear.
  const seat=2.47*s
  b.box(...P(seat,base+.307),1.189,.12,1.236,steel,P.a)
  b.beam(P(seat,base+.36),P(seat,base+.697),.551,0x643a2d,8,.433)
  for(const f of [-1,1])for(const l of [-1,1]){
   const d=seat+f*.474
   b.beam(P(d,base+.351,l*.501),P(d,base+.437,l*.501),.061,0xa27c5e,6)
  }
  let prev
  for(let j=0;j<=9;j++){
   const x=-3.362+.744*j,drift=.48+.27*sin(m*.271+j*1.7+s)+.21*cos(j*2.617+m)
   const low=j===0||j===9?.005:drift
   const strip=[P(x,base+.226,s*(1.68-.84*low)),P(x,base+.248+.164*low,s*(1.781-.23*low)),
    P(x,base+.256+.054*low,s*1.955),P(x,base+.249-.136*low,s*1.964)]
   if(prev)for(let i=0;i<3;i++)b.quad(prev[i],strip[i],strip[i+1],prev[i+1],i===2?0x9dabb9:0xdce5e7)
   prev=strip
  }
  const q=(i,j=s)=>P(j*(2.47-.55*i/n),base+(-1.56-base)*i/n)
  b.beam(q(0),q(n),.413,rust,8,.296)
  for(let j=0;j<n;j++){
   const a=q(j)
   b.beam(a,[a[0],a[1]+.34,a[2]],.47,steel,8)
   b.beam(a,q(j+1,-s),.127,steel,5)
   if(s>0)b.beam(a,q(j,-s),.155,light,5)
  }
 }
 b.box(...P(0,-1.63),6.13,.68,2.52,steel,P.a)
 parcel(U,V,6.82,3.91,mine.rail+bottom,mine.rail-1.29,-P.a)
}
function span(b,m,n,arch){
 const k=ceil((n-m)/3.85)
 let A,prev
 for(let j=0;j<=k;j++){
  const t=j/k,B=frame(m+(n-m)*t)
  const y=-2.11-min(4.79,.121*(n-m))*(1-sin(t*Math.PI))
  for(const s of [-1,1]){
   const d=s*1.92
   b.beam(B(d,-1.01),B(d,y),.118,steel,6)
   b.box(...B(d,y),.46,.41,.46,light,B.a)
   if(j){
    b.beam(A(d,prev),B(d,y),.193,rust,7)
    b.beam(A(d,j%2?prev:-1.09),B(d,j%2?-1.09:y),.093,rust,6)
   }
   // A single open-sided snow gallery. No cross ties below the car roof.
   if(arch){
    const x=2.57*s
    b.beam(B(x,-.84),B(x,5.68),.156,rust,7)
    b.box(...B(x,5.39),.43,.67,.381,steel,B.a)
    b.beam(B(x,4.08),B(x*.52,5.64),.096,steel,6)
    if(j){
     b.beam(A(x,5.63),B(x,5.63),.201,rust,7)
     b.beam(A(x,j%2?5.42:-.31),B(x,j%2?-.31:5.42),.102,light,6)
     b.beam(A(x,5.71),B(-x,5.71),.072,steel,5)
    }
   }
  }
  if(arch)b.beam(B(-2.7,5.58),B(2.7,5.58),.148,steel,7)
  b.box(...B(0,-1.17),5.59,.26,.35,steel,B.a)
  A=B;prev=y
 }
}
export function oreViaduct(b,t,rock,lamps,glow){
 // Through spans over the two old haul roads need a full clear lane.
 // The first and last shoes sit on the existing straight bridge girders.
 const joints=[12,49.91,73,97,115,170,190,212,233,253,275,297,319,340,356]
 for(const m of joints.slice(1,-1))pier(b,rock,m)
 for(let j=1;j<joints.length;j++){
  const m=joints[j-1],n=joints[j]
  span(b,m,n,m===253)
  if(j%2===0&&m!==253){
   const P=frame(m),x=j%4?2.318:-2.318
   b.beam(P(x,-1.211),P(x,1.674),.083,steel,7)
   b.beam(P(x,1.426),P(x,1.85),.179,rust,7)
   lamps.ell(...P(x,2.071),.161,.252,.161,0xffc26a,8,6)
   b.beam(P(x,2.291),P(x,2.439),.264,steel,8,.081)
   glow.push([...P(x,2.02),2.08,2.08,0xffb66a])
  }
 }
 const start=6.17,end=oreLength-9.04,N=ceil((end-start)/.725),step=(end-start)/N
 let prev=frame(start)
 for(let j=1;j<=N;j++){
  const m=start+j*step,Q=frame(m-step*.5),cur=frame(m)
  t.box(...Q(0,-.315),4.293,.207,.385,j%4?oak:0x875739,Q.a)
  for(const sign of [-1,1]){
   const d=1.297*sign
   b.box(...Q(d,-.199),.426,.063,.41,steel,Q.a)
   girder(b,prev,cur,d,-.186,-.054,.087,0x635246)
   girder(b,prev,cur,d,-.054,.002,.145,edge)
   girder(b,prev,cur,1.848*sign,-1.257,-.415,.266,steel)
   girder(b,prev,cur,1.848*sign,-.556,-.421,.54,rust)
  }
  prev=cur
 }
 // Oriented clearance parcels use the same chord direction as the steel.
 for(let j=0;j<N;j+=5){
  const a=start+j*step,c=start+min(j+5,N)*step
  const A=orePoint(a),B=orePoint(c)
  parcel(mine.x+(A.x+B.x)/2,mine.z+(A.z+B.z)/2,5.36,hypot(B.x-A.x,B.z-A.z)+.33,
   mine.rail-2.11,mine.rail+(a<275&&c>253?5.93:4.1),-atan2(B.x-A.x,B.z-A.z))
 }
 // West pit is now a through station. The downhill buffer is at the rack terminus.
 {
  const m=-46,sign=-1
  const P=frame(m)
  for(const s of [-1,1]){
   const x=s*1.297
   b.beam(P(x,-.121,-sign*1.32),P(x,.903),.152,rust,6)
   b.beam(P(x,-.121),P(x,.94),.139,steel,7)
   lamps.ell(...P(x,.86,-sign*.161),.112,.112,.074,0xff7645,10,6)
  }
  t.box(...P(0,.84),3.297,.435,.302,oak,P.a)
 }
 for(const [m,tone] of [[0,0xffb142],[oreLength,0x7ddae4]]){
  const P=frame(m),x=2.611
  b.box(...P(x,-.82),1.04,1.25,.55,steel,P.a)
  b.beam(P(x,-.375),P(x,2.557),.092,steel,8)
  b.beam(P(x,2.34),P(x,2.47),.384,rust,8)
  lamps.ell(...P(x,2.719),.224,.301,.224,tone,10,6)
  b.beam(P(x,2.967),P(x,3.195),.413,steel,8,.08)
  glow.push([...P(x,2.751),2.49,2.49,tone])
 }
}
