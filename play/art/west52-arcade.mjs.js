import {waterline77} from './shore77-waterline.mjs.js'
// The open crescent behind the existing tower is a ruin, not a second
// accessible floor. Retain the two gaps in the original run. The arch
// soffits and all supporting piers share one measured stepped profile.
import {random,shade} from '../sculpt.mjs.js'
const {sin,cos,PI,hypot,atan2,min,max,ceil}=Math
export function lakeArcade52({d,trim,H,origin,lot,mark,span}){
 const stone=[0x747164,0x827b63,0x777364,0x645f53,0x94896e]
 const wet=0x444c49,lichen=0x4e5d3e
 const r=random(1217105)
 let last
 for(let k=0;k<13;k++){
  const a=2.27+k*.171,x=-49+68*cos(a),z=12+64*sin(a)
  const local=H(x,z),y=origin+16+6*cos(a*4)
  const yaw=atan2(-64*cos(a),-68*sin(a))
  const colour=stone[k%5],tall=y-local
  if(tall>-.31){
   const height=max(.94,tall)
   waterline77(trim,x,z,yaw,local)
   d.box(x,local-1.22,z,6.48,6.61,6.67,wet,yaw)
   d.box(x,local+height*.5-.41,z,4.27,height+1.22,5.33,colour,yaw)
   d.box(x,y-.394,z,4.97,.94,5.76,0xa09072,yaw)
   d.box(x,y+.341,z,5.37,.673,6.141,0x796d55,yaw)
   lot(x,z,4.27,5.33,local-3,y+.741,yaw)
   lot(x,z,6.46,6.61,local-3,local+2.102,yaw)
   const m=ceil(height/1.67)
   for(let i=0;i<m;i++){
    const h=local+i*height/m,t=i/m,c=shade(i===0?wet:i%4===2?lichen:colour,.88+.146*r())
    if(local<282&&h>274.46&&h<281.467)continue
    trim.box(x,h,z,4.46,.243,5.407,c,yaw)
    if(i%4===2)trim.box(x,h+.483,z,4.53,.21,5.534,stone[(i+k)%5],yaw)
   }
   mark(x,z,6.4,6.4,.739)
  }
  if(last&&k!==5&&k!==10){
   const [u,v,old]=last,L=hypot(x-u,z-v),C=(x-u)/L,S=(z-v)/L,A=-atan2(S,C)
   const soffit=(t,m=0)=>old+(y-old)*t-1.11-4.529*(1-sin(t*PI))+m
   const crown=t=>old+(y-old)*t+.281+.081*sin(t*PI)
   const P=(t,v,h)=>[u+L*t*C-v*S,h,z+L*(t-1)*S+v*C]
   for(let i=0;i<11;i++){
    const p=i/11,q=(i+1)/11,j=.5*(p+q),c=stone[(i+k)%5]
    const lo=soffit(p),hi=soffit(q),side=2.09
    for(let s of [-side,side]){
     d.quad(P(p,s,lo),P(q,s,hi),P(q,s,crown(q)),P(p,s,crown(p)),colour,s>0?.851:.734)
     const t=s*1.046
     trim.quad(P(p,t,lo),P(q-.001,t,hi),P(q-.003,t,hi+.92),P(p+.002,t,lo+.813),c)
     trim.quad(P(p,s,crown(p)-.34),P(q,s,crown(q)-.34),P(q,t,crown(q)),P(p,t,crown(p)),0x978e71)
    }
    d.quad(P(p,-side,lo),P(p,side,lo),P(q,side,hi),P(q,-side,hi),wet)
    d.quad(P(p,-side,crown(p)),P(p,side,crown(p)),P(q,side,crown(q)),P(q,-side,crown(q)),i%4===1?lichen:0x696950)
    if(i%2===0){
     const [hx,,hz]=P(j,0,0)
     lot(hx,hz,2.065*L/11,4.18,min(lo,hi),crown(j)+.14,A)
    }
   }
  }
  last=[x,z,y]
 }
 // Wall returns stepping into the bank. Finish in fallen angled rubble
 // where the mortar has split, clear of the path to the bell.
 for(let i=0;i<18;i++){
  const x=-57+1.23*i,z=33+3.8*sin(i*.24),h=H(x,z)
  const yaw=-atan2(.915*cos(i*.24),1.23)
  const top=origin+1.81+1.431*cos(i*.651)+1.62*sin(i*.231)
  if(top<h+.31)continue
  d.box(x,(h+top)*.5-.437,z,1.489,top-h+.91,1.75,stone[i%5],yaw)
  trim.box(x,top,z,1.457,.247,1.87,i%3?lichen:0xa09979,yaw)
  lot(x,z,1.468,1.75,h-.85,top+.139,yaw)
 }
 span(-82,-41,-99,18,origin+35,4.6,7,0x877f65)
}
