import * as T from '../vendor/three.module.min.js'
import {channel,crossings,overWater,toe,soft,half,plot,X,Z,H,core,farmsteads} from './beni-plan.mjs.js'
import {beniMap} from './beni-soil.mjs.js'
import {batch,random,tau,shade} from '../sculpt.mjs.js'
import {height,block,parcel,collision} from '../atlas.mjs.js'
import {limb} from './sylvan.mjs.js'
import {scatter,leaves,sprays} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {sin,cos,hypot,abs,min,max,floor,ceil}=Math
const bank=[0x7c784f,0x817b57,0x6c6143,0x777051,0x827054,0x826a3c]
const straw=[0xc19855,0xcca765,0x936329,0x8f6729,0x91713b]
const greens=[0x658c35,0x587939,0x405d26,0x86a33e,0x718239]
const hedge=[0x5c7e36,0x628137,0x547336,0x799334,0x3e6736]
const timber=[0x6c4f2b,0x835c33,0x976f3f]
const ground=(x,z)=>height(X+x,Z+z)-H
function inside(x,z){
 for(const [a,b,w,d,_,yaw] of farmsteads){
  const u=x-a,v=z-b
  if(abs(u*cos(yaw)-v*sin(yaw))<w*.5+1.14&&abs(u*sin(yaw)+v*cos(yaw))<d*.5+2.26)return true
 }
 return false
}
export function makeBerms(root,bankRock,water,wood,petals,points,shelter){
 const r=random(17534),pick=list=>list[floor(list.length*r())]
 const gravel=batch(),stalks=batch(),brush=[],tips=[],fringe=[],shadeTrees=[],trunks=batch(),bankBase=batch()
 const {sample,beds}=beniMap()
 const P=(x,z,dy=0)=>[x,ground(x,z)+dy,z]
 const living=(x,z,w)=>{
  if(abs(x)<3||sample(x,z)>.12||inside(x,z))return
  tips.push([...P(x,z,.052),w,w*.713,w*1.26,pick(greens),r()*tau])
 }
 for(const s of [-1,1]){
  // Water is actually level between the banks, with low outlets at both
  // ends. The channel follows the traveller uphill and never caps a bridge.
  const pos=(z,w,dy)=>P(channel(s,z)+s*w,z,dy)
  const shingle=random(442617+s)
  for(let i=0;i<680;i++){
   const z=-26.35+58.02*shingle(),e=i%2===0?-1:1
   const w=.241+shingle()**.457*.854
   if(overWater(s,z)!==null&&w>.7)continue
   const d=.034+shingle()**1.84*(w>.557?.169:.066)
   gravel.ell(...pos(z,w*e,w>.59?.029:.008),d,d*(w>.59?.39:.14),d*(.611+shingle()),bank[floor(shingle()*bank.length)],6,3,i,.19)
  }
  const len=58.27,delta=len/241
  for(let j=0;j<241;j++){
   const z=-26.46+j*delta,t=z+delta,bridge=overWater(s,.5*(z+t))
   const q=(a,u)=>pos(a,u,.033)
   bankRock.quad(pos(z,-.731,.009),pos(t,-.731,.009),pos(t,.731,.009),pos(z,.731,.009),0x624b29)
   water.quad(q(z,-.716),q(z,.716),q(t,.716),q(t,-.716),j%14===0?0x618d81:0x5c8d81)
   for(const e of [-1,1]){
    const C=pick(bank),a=.706*e,b=1.071*e,h=.113
    bankRock.quad(pos(z,a,-.021),pos(z,a,h),pos(t,a,h),pos(t,a,-.021),shade(C,.527))
    bankRock.quad(pos(z,a,h),pos(z,b,.066),pos(t,b,.066),pos(t,a,h),C)
    bankRock.quad(pos(z,b,.066),pos(z,e*1.19,-.028),pos(t,e*1.19,-.028),pos(t,b,.066),0x655235)
    if(bridge!==null)continue
    if(j%7===4){
     const [x,y,v]=pos(z,e*1.03,.022)
     bankRock.ell(x,y,v,.096+r()*.135,.071,.211+r()*.16,C,6,4,z,.18)
    }
    if(r()<.339){
     const [x,y,v]=pos(z,1.23*e,.022)
     if(sample(x,v)>.4)continue
     const K=floor(6+r()*7)
     for(let k=0;k<K;k++){
      const a=2.39*k+z,d=.066+r()*.18,h=.133+r()*.49
      const [u,l,w]=[x+.128*sin(a),y,v+.179*cos(a)]
      stalks.quad([u,l,w],[u+.039*cos(a),l,w-.039*sin(a)],[u+d*sin(a),l+h,w+d*cos(a)],[u+d*.54*sin(a),l+h*.577,w+d*.49*cos(a)],pick(greens))
     }
    }
   }
  }
  for(const z of crossings){
   const ramp=(v,u,ph=0)=>pos(v,u,toe(abs(u))*soft(half+.424,half,abs(v-z))+ph)
   for(const e of [-1,1]){
    for(let i=0;i<14;i++)for(let k=0;k<5;k++){
     const a=z-half+i*half/7,b=a+half/7,l=e*(1.548+k*.192),w=l+e*.192
     bankBase.quad(ramp(a,l,-.008),ramp(a,w,-.008),ramp(b,w,-.008),ramp(b,l,-.008),0x95774e)
    }
    for(let i=0;i<16;i++)for(let k=0;k<3;k++){
     const v=z+e*(half+.14*k),u=-1.62+.203*i
     const t=v+e*.14
     wood.quad(ramp(v,u,-.012),ramp(t,u,-.012),ramp(t,u+.203,-.012),ramp(v,u+.203,-.012),k===2?0x624625:0x785535)
    }
   }
   for(const x of [-.59,.59])wood.beam(pos(z+x,-1.47,.075),pos(z+x,1.47,.075),.073,0x62492d,7)
   for(let j=0;j<14;j++){
    const v=z-half+j*half/7,k=v+half/7-.009
    const a=-1.57-.03*r(),b=1.57+.03*r(),t=pick(timber)
    wood.quad(pos(v,a,.159),pos(k,a,.159),pos(k,b,.159),pos(v,b,.159),t)
    wood.quad(pos(v,a,.101),pos(v,a,.159),pos(v,b,.159),pos(v,b,.101),0x583a27)
    for(const f of [-1,1])wood.beam(pos(v+.088,1.33*f,.157),pos(v+.088,1.33*f,.167),.015,0x493527,6)
   }
  }
  for(const end of [-26.459,31.809]){
   const [x,h,z]=pos(end,0,.07)
   bankRock.box(x,h,z,2.18,.14,.44,0x625640)
   const step=end<0?-1:1
   for(let k=0;k<22;k++){
    const a=2.4*k,u=x+sin(a)*1.41,w=z+step*(.63+cos(a)*.59)
    living(u,w,.43+.72*r())
   }
  }
 }
 // The bed boundaries are supports for low roots. Topsoil shading, wheel
 // tracks, plant density and the actual crop share the same curved ribbons.
 for(let i=0;i<beds.length;i++){
  const {q,K,mean}=beds[i],near=i>=core,ripe=i%7!==4||near
  const N=max(4,ceil(mean*(near?1.79:1.149)))
  for(let j=0;j<K;j++){
   const f=(j+.49)/K
   for(let k=0;k<N;k++){
    const [x,z]=plot(q,f+.142*(r()-.5)/K,(k+.367+r()*.42)/N)
    if(hypot(x,z)<16.37||sample(x,z)>.238||sample(x,z,2)>.337||inside(x,z))continue
    if(x>20.337&&x<28.684&&z> -14.24&&z< -5.1)continue
    if(abs(x)<3||abs(x-channel(x<0?-1:1,z))<1.426&&z> -27&&z<32)continue
    const dense=.64+.166*sin(x*.38+z*.21)+.211*cos(z*.94-x*.13)
    if(r()>.524+dense*.626)continue
    if(ripe){
     points.push([x,ground(x,z)+.018,z,1.059+r()*.736+(near?0:.376),.49+r()*.388+.149*dense,.677+r()*.422,r()*tau])
    }else if(k%3<2){
     fringe.push([...P(x,z,.168),1.16,.564+r()*.462,1.107,pick(greens),r()*tau])
    }
   }
  }
  for(const side of [0,1]){
   if(near&&side===0)continue
   let prev=null
   for(let j=0,M=ceil(K*1.4);j<=M;j++){
    const F=j/M,B=plot(q,F,side),A=plot(q,F,side?.962:.038)
    const len=hypot(A[0]-B[0],A[1]-B[1])||1
    const f=(u,h)=>P(B[0]+(A[0]-B[0])*u/len,B[1]+(A[1]-B[1])*u/len,h)
    if(sample(...B)>.15||inside(...B)||abs(B[0])<7){prev=null;continue}
    const m=.172+r()*.27,Q=[f(-.782,-.052),f(-.221,m*.911),f(.179,m),f(.625,-.051)]
    if(prev)for(let k=0;k<3;k++)bankBase.quad(prev[k],Q[k],Q[k+1],prev[k+1],k===1?0x788239:0x755839)
    prev=Q
    if(r()>.197)brush.push([...f(-.183,m*.568),.57+r()*.724,.22+r()*.51,.676+r()*.712,pick(hedge),F*7])
   }
  }
 }
 // Two weathered timber racks for drying heads. The rack itself and its
 // legs block a walker; the gap between them remains a real footpath.
 for(const [x,z,yaw,L] of [[-42.63,11.46,.261,9.489],[-63.49,15.43,-.111,12.736],[-48.12,-13.77,-.18,6.03],[30.138,-12.463,-.028,7.13]]){
  const p=(u,t,h)=>P(x+t*cos(yaw)+u*sin(yaw),z+u*cos(yaw)-t*sin(yaw),h)
  for(const sign of [-1,0,1])for(const side of [-1,1])wood.beam(p(sign*L/2,.524*side,-.18),p(sign*L/2,0,2.37),.078,pick(timber),7)
  for(const h of [1.392,2.221])wood.beam(p(-L/2-.25,0,h),p(L/2+.25,0,h),.062,0x836533,7)
  parcel(x+X,z+Z,1.088,L+.16,H+ground(x,z)-.34,H+ground(x,z)+2.37,-yaw)
  for(let j=0,N=floor(L/.52);j<N;j++){
   if(r()<.133)continue
   const u=L*((j+.46)/N-.5),v=.037+r()*.09
   wood.beam(p(u,0,2.299),p(u+.067,v,2.041),.014,0xb0976e,4)
   for(let k=-4;k<=4;k++){
    const h=1.52+.134*r(),a=u+k*.03,b=v+r()*.134
    wood.beam(p(u,0,2.143),p(a,b,h),.021,pick(straw),5,.04)
    petals.ell(...p(a,b,h),.078,.099,.072,k%3?0xb53b13:0xd86318,5,3,k,.18)
   }
  }
 }
 // A line of shelter trees separates the old railway approach from the
 // farmyard. Natural openings mark the walk between the two groves.
 function orchard(x,z,width,h,pine){
  if(inside(x,z)||sample(x,z)>.154||collision(X+x,H+ground(x,z),Z+z,.71,6.8))return
  const y=ground(x,z),phi=r()*tau
  const a=width*(r()-.47)*.383
  limb(trunks,[P(x,z,-.273),P(x+.17,z,h*.197),P(x-a*.3,z+.129,h*.445),P(x+a,z+.319,h*.834)],t=>width*(.102-.084*t),11,8,x,0x52452e,false)
  block(X+x,Z+z,width*.111,H+y-.25,H+y+.782*h)
  for(let j=0;j<7;j++){
   const b=j*2.389+phi,t=j/7,w=width*(pine?1.13-.87*t:.68+.35*r())
   const v=w*(pine?.42:.814),q=x+a*t+v*cos(b),k=z+v*sin(b)
   const top=y+h*(pine?.35+.552*t:.59+.382*t)
   trunks.beam([x,y+h*(.278+t*.245),z],[q,top,k],width*.043,0x52442e,6,.039)
   shadeTrees.push([q,top,k,w,pine?w*1.14:w*.896,w,pick(hedge),b])
  }
  block(X+x,Z+z,width*.91,H+y+h*.507,H+y+h*1.029)
 }
 for(const side of [-1,1])for(let i=0;i<22;i++){
  const x=side*(11.99+14*r()+3*sin(i*.51)),z=-29-i*3.88-5*r()
  if(side<0&&z> -45&&x< -23)continue
  orchard(x,z,2.8+r()*3.63,9.3+r()*9.3,i%4===1)
 }
 for(let j=0;j<134;j++){
  const x=-152+r()*282,z=-115+r()*207
  if(abs(x)<34&&z<0||abs(x)<34&&abs(z)<35||sample(x,z,0)>.3||abs(z)<7&&abs(x)<100)continue
  orchard(x,z,2.6+r()*4.38,6+r()*8.87,j%4===2)
 }
 const surface=k=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),k)
 const sand=gravel.attach(root,surface('rock'),'渠邊圓礫')
 const stems=stalks.attach(root,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'引水渠邊蘭草')
 const lips=bankBase.attach(root,surface('soil'),'花畦護埂',true)
 const trees=trunks.attach(shelter,surface('bark'),'防風林・樹身',true)
 const crowns=scatter(shelter,sprays('Hedge'),shadeTrees,leaves(),'防風林・樹葉')
 const rows=scatter(root,sprays('Hedge',1),brush.concat(fringe),leaves(),'埂邊草根')
 const fine=scatter(root,sprays('Ivy',1),tips,leaves(),'水邊柔荑')
 return d=>{
  sand.visible=stems.visible=d<114
  lips.visible=rows.visible=d<460
  fine.visible=d<185
  crowns.geometry=sprays('Hedge',d<182?0:d<554?1:2)
  crowns.castShadow=trees.castShadow=d<212
  rows.castShadow=d<110
 }
}
