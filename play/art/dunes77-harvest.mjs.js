import {random,sin,cos,tau} from '../sculpt.mjs.js'
import {field77,mats77} from './dunes77-court.mjs.js'
import {compounds} from '../dune/village-plan.mjs.js'
import {paving77} from './dunes77-paving.mjs.js'
import {tank77} from './dunes77-press.mjs.js'
const willow=0xbb8551,reed=0xd8aa65,oak=0x835130,dark=0x623923,iron=0x4c352c
// A light mat for the day's barley and a second one being rolled away.
// The grain is raked lengthwise. Seed husks accumulate in the low side
// behind the braided rim. Nothing on the mats has a solid raised stand.
function thresh(o,b,r){
 for(const [k,[d,v,L,W,az]] of mats77.entries()){
  const cx=cos(az),sx=sin(az),l=L*.5,w=W*.5
  const P=(u,q,h=0)=>{
   const j=.028*sin(2.59*q+u)+.011*cos(7.33*u),m=.037*sin(3.89*u+q)+.019*cos(4.27*q)
   const [x,z]=field77(d+cx*(u+j)-sx*(q+m),v+sx*(u+j)+cx*(q+m))
   return [x,o.y(x,z)+h,z]
  }
  // Woven margins run continuously around the edge of the ground cloth.
  const cross=(s,t)=>{
   const y=.025+.003*sin(6.1*t+2.76*s)
   return P(s,t,y)
  }
  const n=k?37:48
  for(let i=0;i<n;i++){
   const a=i*L/n-l,u=a+L/n
   const c=i%7===1?0xbb8d57:i%4?reed:0xcb985e
   b.quad(cross(a,-w),cross(a,w),cross(u,w),cross(u,-w),c,.938+.115*r())
   for(let side of [-1,1]){
    b.beam(P(a,w*side,.038),P(u,w*side,.038),.021,i%2?oak:willow,5,.021,false)
    if(i%2===1)b.quad(P(a,.913*w*side,.03),P(a,1.061*w*side,.021),P(a+.023,1.087*w*side,.02),P(a+.023,.913*w*side,.03),0xe5c07c)
   }
  }
  for(let side of [-1,1]){
   for(let c of [1,.922])b.beam(P(c*l*side,-w,.039),P(c*l*side,w,.039),.016,oak,5)
   b.beam(P(-l,side*.863*w,.032),P(l,side*.863*w,.032),.015,0xad622e,5)
  }
  if(k){
   // Laid-down three-tined rake. Its head and ferrule are seated on
   // the cloth instead of hovering at their averaged terrain elevation.
   for(let i=0;i<7;i++){
    const x=-.91+.447*i
    b.beam(P(x,-.64,.078),P(x,.48,.057),.044,willow,5,.021)
    b.beam(P(x+.034,-.44,.073),P(x+.03,.69,.061),.038,reed,5,.018)
   }
   b.beam(P(-.94,-.35,.08),P(1.08,.19,.078),.032,oak,7,.04)
   b.beam(P(.953,.157,.08),P(1.116,.2,.08),.047,iron,7)
   b.beam(P(1.211,-.257,.078),P(.996,.672,.078),.048,oak,7)
   for(let i=-1;i<=1;i++){
    const y=.199+.32*i,x=1.102-.071*i
    b.beam(P(x,y,.078),P(x+.28,y+.064,.044),.036,willow,6,.019)
   }
   continue
  }
  const rows=[]
  for(let i=0;i<=24;i++){
   const row=[]
   for(let j=0;j<=12;j++){
    const u=i/24,q=j/12
    const a=(u-.5)*L*(.743+.162*sin(q*3.14159))+.074*sin(9*q+u*3)
    const t=(q-.5)*W*(.67+.23*sin(u*3.14159))+.048*cos(9*u+2*q)
    const load=Math.pow(Math.max(0,sin(Math.PI*q)*sin(Math.PI*u)),.371)
    const h=.033+.053*load*(j%2?.72:1.03)
    row.push(b.pt(...P(a,t,h),j%2?0xc88a3d:0xdba245,.873+.179*r()))
    if(load>.235&&r()>.25){
     const q0=.02+.018*r()
     b.quad(P(a-q0,t,h),P(a,t+.014,h+.011),P(a+q0,t,h),P(a,t-.012,h+.008),r()<.62?0xffdb82:0xc58f44)
    }
   }
   if(rows.length)b.band(rows.at(-1),row,false)
   rows.push(row)
  }
  // Flat local pebbles weight the upwind corners.
  for(const side of [-1,1])b.ell(...P(side*(l-.13),-w+.162,.048),.138,.068,.104,0x85654d,7,4,.26,.19)
 }
}
function shutters(o,b){
 // The lane exposes the side wall first. Set the second frame proud of
 // the existing blue reveal but inside the outer edge of its stone sill.
 for(const ix of [2,3,4,9]){
  const [x,z,w,d,a,stories]=compounds[ix],c=cos(a),s=sin(a),y=o.y(x,z)
  const deck=Math.max(.24,o.y(x+s*(d*.5+.27),z+c*(d*.5+.27))-y+.21)
  const F=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
  for(const side of [-1,1]){
   const P=(off,v,h)=>F(side*(w*.5+off),h,v)
   const box=(q,v,h,W,D,H,C)=>b.box(...P(q,v,h),W,H,D,C,a)
   for(let i=0;i<2;i++)for(let l=0;l<stories;l++){
    const v=(i-.5)*.462*d,h=deck+1.742+l*3.36
    for(const m of [-1,1]){
     box(.181,v+.74*m,h,.16,.128,1.57,oak)
     box(.197,v+.64*m,h,.082,.064,1.414,willow)
     box(.172,v+.33*m,h+.171,.061,.593,.064,oak)
     box(.19,v+.341*m,h-.239,.079,.593,.052,dark)
     // Slatted sunshade in its own rebate. Leave the other leaf clear.
     if((i+l+ix)%2===0&&m===side){
      for(let j=0;j<8;j++)box(.201,v+.319*m,h-.547+.146*j,.088,.55,.087,j%3?0x517275:0x6e8c79)
      for(let y0 of [-.513,.487])box(.243,v+.543*m,h+y0,.037,.163,.054,iron)
     }
    }
    box(.183,v,h+.777,.254,1.904,.151,0xae7750)
    box(.192,v,h+.878,.291,1.993,.096,0xe0b780)
    for(const s0 of [-1,1])box(.158,v+.609*s0,h-.928,.237,.26,.245,0xc7905b)
   }
   const V=-d*.5+.484
   const [tx,ty,tz]=P(.14,V,0),bottom=Math.max(.149,o.y(tx,tz)-ty+.073)
   const eave=deck+3.87+3.35*(stories-1)-.208
   b.beam(P(.125,V,bottom),P(.125,V,eave),.066,0x946149,8,.084)
   for(const h of [bottom+.12,deck+2.663,eave-.211]){
    box(.09,V,h,.158,.238,.072,iron)
    b.beam(P(.125,V,h-.062),P(.125,V,h+.062),.099,0x775043,8)
   }
   b.beam(P(.125,V,bottom+.081),P(.239,V,bottom-.019),.071,0x875339,8,.096,false)
   b.beam(P(.239,V,bottom-.019),P(.25,V,bottom-.023),.079,0x462c25,8)
  }
 }
}
export function harvest77(o,b){
 const marks=o.courtMarks=[b.idx.length]
 paving77(o,b);marks.push(b.idx.length)
 tank77(o,b);marks.push(b.idx.length)
 thresh(o,b,random(7725510));marks.push(b.idx.length)
 shutters(o,b)
}
