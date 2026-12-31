// A shaded waystation on the lee margin of the gorge. Keep the windward
// basin clear from the arrival slope to the spring and wet flight path.
import {height,block,collision,parcel} from '../atlas.mjs.js'
import {tau,random} from '../sculpt.mjs.js'
const {sin,cos,abs,floor,PI}=Math
const metal=0x4c3727,wood=0x77422c,reed=0xc69857,chalk=0xead1a0
const sample=(r,list)=>list[floor(r()*list.length)]
function shelter(o,X,Z){
 const {stem,detail,fabric,stone}=o,r=random(341672),Y=height(X,Z)
 // Four low stakes carry a high ridge off-centre. Sewn gores hang
 // between tension lines and individually supported eyelets.
 const point=(u,v)=>{
  const x=X+u*8.51,z=Z+v*5.72
  return [x,Y+6.873-.74*u-1.85*abs(v)-.636*sin(PI*abs(v))
    -.596*sin((u+1)*1.5*PI)**2+.156*sin(v*PI)*sin(u*PI),z]
 }
 for(const u of [-1,-1/3,1/3,1]){
  for(const v of [-1,0,1]){
   const top=point(u,v),x=top[0],z=top[2],y=height(x,z)
   const P=t=>[x,y+t*(top[1]-y),z]
   if(v||abs(u)===1){
    stem.beam(P(-.091),P(1.047),.132,wood,9,.101)
    stone.ell(x,y+.055,z,.271,.236,.297,0x9d784c,6,4,x,.093)
    detail.beam(P(.907),P(.952),.149,reed,7)
    detail.beam(P(.984),P(1.011),.129,metal,7)
    block(x,z,.18,y-.21,top[1]+.163)
   }
   if(v&&abs(u)===1){
    const end=[x+u*2.454,0,z+v*1.797];end[1]=height(end[0],end[2])+.236
    stem.beam(end,top,.039,0xae7c36,6,.041)
    stem.beam([end[0],end[1]-.46,end[2]],[end[0]+.134,end[1]+.054,end[2]],.078,0x5f3f28,6)
   }
  }
 }
 stem.beam(point(-1,0),point(1,0),.219,0x7e5035,8,.147)
 for(let i=0;i<24;i++){
  const u=i/12-1,U=u+1/12,edge=i===0||i===23
  const scarlet=i%8===2||i%8===5?0xb64824:i%4?0x993b26:0x923021
  for(let j=0;j<14;j++){
   const v=j/7-1,V=v+1/7
   const c=edge||j===1||j===12?0xe4a655:i%8===1&&j%6<3?0xf5d9a6:scarlet
   fabric.quad(point(u,v),point(U,v),point(U,V),point(u,V),c,.952+r()*.082)
   if(!(i%4))detail.beam(point(u,v),point(u,V),.026,0xe5bd79,5)
  }
  for(let v of [-1,1]){
   const a=point(u,v),b=point(U,v)
   const c=[b[0],b[1]-.524,b[2]],d=[a[0],a[1]-.524,a[2]]
   fabric.quad(a,b,c,d,i%8===1?chalk:scarlet)
   if(i%2===1)fabric.quad(c,d,[(c[0]+d[0])*.5,c[1]-.387,c[2]],c,0xb65a34)
  }
 }
 parcel(X,Z,16.99,11.4,Y+3.02,Y+6.97)
 // Low racks and raised water jars on the back edge. Centre aisle open.
 for(let i of [-1,1]){
  const x=X+3.1*i,z=Z+3.88,y=height(x,z)
  const P=(a,b,c)=>[x+a,y+b,z+c]
  for(let u of [-1,1]){
   for(let v of [-1,1]){
    stem.box(...P(2.09*u,.433,.681*v),.144,1.39,.156,wood)
    detail.beam(P(2.084*u,.91,.691*v),P(2.084*u,1.03,.691*v),.132,reed,7)
   }
   stem.box(...P(0,.833,.65*u),4.48,.221,.173,0x82462e)
  }
  for(let k=0;k<6;k++)stem.box(...P(0,1.02,(k-2.5)*.264),4.64,.144,.255,0xb47b45)
  parcel(x,z,4.68,1.61,y-.29,y+1.12)
  for(let j=0;j<4;j++){
   const u=(j-1.54)*1.059,v=.14*sin(j*4),h=1.09+.187*r()
   const c=sample(r,[0xad5430,0xc18446,0x91512f,0x786344])
   stone.ell(...P(u,1.09+h*.536,v),.429,h*.557,.428,c,10,7,0,.033)
   stone.beam(P(u,1.089+h*.861,v),P(u,1.159+h,v),.23,c,11,.151)
   stone.beam(P(u,1.109+h,v),P(u,1.2+h,v),.18,0xa96838,10,.197)
   detail.beam(P(u,1.201+h,v),P(u,1.208+h,v),.136,0x413229,10)
   for(let d of [-1,1])detail.beam(P(u+.296*d,1.841,v),P(u+.168*d,2.027,v),.047,c,6)
   block(x+u,z+v,.43,y+1,y+1.232+h)
  }
 }
 for(const d of [-1,1]){
  const x=X+7.4*d,z=Z-.29
  for(let j=0;j<4;j++){
   const u=x+.55*sin(j*3),v=z+1.17*j,h=height(u,v)
   stone.ell(u,h+.457,v,.65,.616,.589,0xc59861,9,6,r(),.044)
   detail.beam([u,h+.737,v],[u+.048,h+1.126,v],.355,0xb57d4b,9,.142)
   detail.ell(u+.062,h+1.18,v,.221,.118,.212,0xd2a369)
   block(u,v,.6,h-.26,h+1.25)
  }
 }
}
function palm(o,x,z,H,angle,r){
 const {stem,leaf,detail}=o,base=height(x,z),D=H*.048
 const at=t=>[x+H*(.156*t*sin(angle)+.041*sin(t*PI)),base+t*H,z+H*(.128*t*cos(angle)+.062*sin(t*PI))]
 const trunk=t=>D*(.66+.39*(1-t)**2+.116*sin(t*9))
 for(let j=0;j<10;j++){
  const t=j*.1,u=t+.1,A=at(j?t:-.085),B=at(u),C=at(t+.069)
  stem.beam(A,B,trunk(t),j%2?0x7f5834:0x855532,8,trunk(u),false)
  detail.beam(C,B,trunk(u)*1.14,0xa36e3b,8,trunk(u)*1.01,false)
  if(j%2===0){
   const M=at(t+.1)
   block(M[0],M[2],trunk(t)+.058,A[1],at(t+.2)[1])
  }
 }
 const [X,Y,Z]=at(.987)
 for(let j=0;j<16;j++){
  const a=angle+j*2.4,w=H*(.294+r()*.14),lift=H*(.04+.199*j/16),R=r()
  const d=H*(.248-.149*j/16+.076*R),spread=w*(.078+.04*R)
  const c=j<3?0x857343:sample(r,[0x48744a,0x477842,0x5b7838,0x72974c,0x74874e,0x45704b])
  const point=(t,u=0,v=0)=>{
   const side=spread*u*sin(PI*(.027+t*.891))**.59
   const L=w*(t+.059*abs(u))
   const h=lift*t+d*(t*.725-1.197*t*t)-abs(side)*.35+v
   return [X+L*cos(a)+side*sin(a),Y+h,Z+L*sin(a)-side*cos(a)]
  }
  for(let i=0;i<8;i++){
   const t=i/8,u=t+.125
   for(let k of [-1,1]){
    leaf.quad(point(t),point(u),point(u,k*.616),point(t,k*.636),c,k>0?1:.81)
    for(let d=0;d<2;d++){
     const v=t+.0625*d,b=k*(1.14+.317*r())
     detail.quad(point(v,k*.39),point(v+.074,k*.39),point(v+.063,b,-.117),point(v+.027,b,-.128),c,k>0?.936:.807)
    }
   }
   detail.beam(point(t),point(u),.022,0x99a852,4,.014,false)
  }
 }
 for(let j=0;j<7;j++){
  const a=j*2.4+angle
  detail.ell(X+.27*sin(a),Y-.143-.278*r(),Z+.27*cos(a),.156,.236,.15,0xa57a32,7,5,a,.057)
 }
}
export function reach(o){
 shelter(o,4123.7,1204.8)
 const r=random(433126)
 for(const [x,z,h] of [[4116,1139.43,13.1],[4122.2,1132.1,12.94],[4131.8,1133.1,11.51],[4137.58,1131.4,13.45],[4139.13,1128.26,9.51],[4110.63,1204.21,11.59],[4133.8,1216.34,9.41],[4122.2,1216.4,14.17]]){
  if(!collision(x,height(x,z),z,.28,2))palm(o,x,z,h,r()*tau,r)
 }
}
