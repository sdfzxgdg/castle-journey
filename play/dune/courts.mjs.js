// Windbreak courts. Rubble footing, lime / clay render, narrow arched
// lights, wind-scoops and stepped log roofs, all on the same cut pad.
import * as T from '../vendor/three.module.min.js'
import {batch,random,naturalMaterial} from '../sculpt.mjs.js'
import {X,Z,compounds} from './village-plan.mjs.js'
import {parcel,block} from '../atlas.mjs.js'
import {plantation} from '../art/canopy.mjs.js'
const {sin,cos,min,max,ceil,PI}=Math
const clay=0xc68347,mortar=0xf3d498,oak=0x704125,honey=0xb57843,iron=0x372b27,glass=0x244042
const walls=[0xe8b97d,0xd8955c,0xf0c782,0xdaab65,0xe9c591]
export function farmsteads(parent,noise,groundY){
 const base=batch(),near=batch(),cloth=batch(),grove=[],r=random(177014)
 const court=new T.Group();parent.add(court)
 for(const [index,[x,z,w,d,a,stories,type]]of compounds.entries()){
  const c=cos(a),s=sin(a),y=groundY(x,z)
  const P=(u,h,v)=>[x+u*c+v*s,y+h,z+v*c-u*s]
  const ground=(u,v)=>groundY(x+u*c+v*s,z+v*c-u*s)-y
  const footprint=(u,h,v,l,t)=>[X+x+u*c+v*s,Z+z+v*c-u*s,l,t,y+h]
  let bottom=0
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const k=ground(i*w*.5,j*d*.5)
   bottom=min(bottom,k)
  }
  const deck=max(.24,ground(0,d*.5+.27)+.21),height=deck+3.87+(stories-1)*3.35,foot=bottom-2.49
  const aBox=(u,h,v,l,b,t,C,B=base)=>B.box(...P(u,h,v),l,b,t,C,a)
  const plank=(u,h,v,l,b,t,C)=>aBox(u,h,v,l,b,t,C,near)
  const backWalk=stories===2&&index%3!==0
  const paint=walls[(index+2*type)%walls.length],roof=[0x568278,0x995635,0xaf6b3b,0xca8f53][type]
  const arch=(u,h,v,r,R,t,C,B,count=10)=>{
   for(let j=0;j<count;j++){
    const p=PI*j/count,q=PI*(j+1)/count
    const pt=(A,l,b=0)=>P(u+l*cos(A),h+l*sin(A),v+b)
    B.quad(pt(p,r),pt(q,r),pt(q,R),pt(p,R),C,j%3?.95:.86)
    B.quad(pt(p,r,-t),pt(q,r,-t),pt(q,r),pt(p,r),C,.67)
    B.quad(pt(p,R),pt(q,R),pt(q,R,-t),pt(p,R,-t),C,1.06)
   }
  }
  const slab=(u,b,v,width,h,front,door=false)=>{
   const r=.5*width,dir=Math.sign(front)
   const hue=door?oak:glass
   const p=(s,t,z)=>P(u+s,b+t,v+dir*z)
   aBox(u,b+h*.5,v+dir*.036,width,h,.092,hue)
   for(let i=0;i<7;i++){
    const A=PI*i/7,Q=PI*(i+1)/7,M=p(0,h,.077)
    base.quad(M,p(r*cos(A),h+r*sin(A),.077),p(r*cos(Q),h+r*sin(Q),.077),M,hue)
   }
   const C=door?honey:mortar
   arch(u,b+h,v+dir*.196,r,r+.176,dir*.233,C,base,7)
   for(const k of [-1,1]){
    aBox(u+k*(r+.086),b+h*.5,v+dir*.11,.163,h,.225,C)
    plank(u+k*(r+.22),b+h*.49,v+dir*.151,.213,h*.91,.104,index%3?0x36554a:0x895134)
   }
   aBox(u,b-.043,v+dir*.166,width+.56,.168,.45,C)
   if(door){
    for(let i=-3;i<=3;i++)plank(u+i*r*.268,b+.46*h,v+dir*.098,.025,.91*h,.056,iron)
    for(let j=0;j<2;j++)plank(u,b+(.14+.59*j)*h,v+dir*.133,width-.05,.096,.058,iron)
    near.beam(p(.38,1.07,.118),p(.38,1.07,.216),.077,0xd5a744,7)
   }else{
    plank(u,b+.58*h,v+dir*.114,.065,1.16*h,.079,oak)
    plank(u,b+.84*h,v+dir*.112,width,.076,.072,oak)
    if(dir>0&&r>.57&&r<.89){
     const [U,V,W]=P(u,b+.029,v+.29)
     grove.push(['Ivy',U,V,W,1.42,.65,.73,0x618440,a])
     if(index%3)grove.push(['Blossom',U-.19,V+.25,W,.92,.39,.63,0xf37339,a+.51])
    }
   }
  }
  aBox(0,(foot+deck+.36)*.5,0,w+.35,deck+.36-foot,d+.34,0x916a4c)
  aBox(0,(height+deck)*.5,0,w,height-deck,d,paint)
  aBox(0,deck+.44,0,w+.23,.19,d+.21,0xc28d54)
  aBox(0,height-.08,0,w+.41,.22,d+.42,oak)
  if(stories>1)aBox(0,height-3.55,0,w+.29,.17,d+.21,0xb3804e)
  // Cut stone corners, thin courses around the lowest storey.
  for(let i=0;i<9;i++){
   const h=deck+.51+i*.39
   for(const k of [-1,1])for(const l of [-1,1]){
    const wide=i%2===0
    plank(k*(w*.5-(wide?.29:.04)),h,l*(d*.5-(wide?.04:.29)),wide?.916:.34,.33,wide?.34:.916,i%3?0xd29456:0xe8b26b)
   }
  }
  for(const k of [-1,1]){
   for(let i=-1;i<=1;i++){
    if(k===1&&i===0)slab(0,deck+.05,d*.5,1.97,2.18,k,true)
    else slab(i*w*.321,deck+1.23,k*d*.5,1.09,1.13,k)
    if(k===-1&&i===0&&backWalk)slab(0,deck+3.757,-d*.5,1.516,2.064,k,true)
    else if(stories>1)slab(i*w*.337,deck+4.74,k*d*.5,1.32,1.17,k)
   }
   for(let i=0;i<2;i++)for(let l=0;l<stories;l++){
    const v=(i-.5)*.462*d
    aBox((w*.5+.07)*k,deck+1.74+l*3.36,v,.163,1.45,1.43,glass)
    plank((w*.5+.17)*k,deck+1.72+l*3.36,v,.099,1.58,.095,oak)
    plank((w*.5+.14)*k,deck+1.02+l*3.36,v,.41,.21,1.83,mortar)
   }
  }
  // Fronts face the sheltered lane. The rear faces the sea, so the
  // domestic roof terraces, work lofts and drying rails are seen first.
  const terrace=type===3||index===12||index===20,loft=type===2||index===9||index===21
  const R=terrace?.936:loft?2.36:type===0?3.55:type===1?2.44:1.36
  if(terrace){
   const T=height+.279
   aBox(0,T-.139,0,w+.96,.339,d+.929,0xd4a474)
   for(const k of [-1,1]){
    aBox(0,T+.283,k*d*.5,w+.518,.672,.349,paint)
    aBox(k*w*.5,T+.268,0,.369,.667,d+.081,paint)
    aBox(0,T+.643,k*d*.5,w+.699,.121,.501,mortar)
    aBox(k*w*.5,T+.633,0,.466,.134,d+.419,mortar)
    for(let i=-2;i<=2;i++)aBox(k*w*.503,height-.238,i*d*.214,.87,.207,.162,oak)
   }
   // Offset scoop. Louvres open to the gap between the mills.
   const u=w*(type%2?-.283:.278),v=-.231*d,F=1.18+(index%4)*.38
   aBox(u,T+F*.5,v,2.062,F,1.816,mortar)
   aBox(u,T+F+.48,v,1.85,1.021,1.649,glass)
   for(const k of [-1,1])aBox(u+k*.913,T+F+.49,v,.237,1.055,1.877,paint)
   for(let j=0;j<4;j++)aBox(u,T+F+.19+j*.217,v-.853,1.697,.085,.213,0x764730)
   aBox(u,T+F+1,v,2.384,.197,2.171,oak)
   aBox(u,T+F+1.19,v,2.545,.187,2.308,index%2?0x40776d:0x9a6136)
   const [u0,v0]=footprint(u,0,v)
   parcel(u0,v0,2.578,2.337,y+T,y+T+F+1.302,-a)
   // Mats dry on a wicker grate on the lee side. Shadows from the
   // rail separate the fabric from the wall facing the square.
   for(let j=0;j<3;j++){
    const A=(j-1)*1.438,l=.616+j*.079,dye=[0xb36034,0xbd8a4f,0x956139][(j+index)%3]
    aBox(A,T+.103,d*.167,1.425,.076,2.452,oak)
    for(let k=-3;k<=3;k++)plank(A+.179*k,T+.172,d*.167,.159,.084,2.453,dye)
    if(j===index%3)for(let s of [-1,1])base.beam(P(A-l,T+.267,d*.167+s*.792),P(A+l,T+.267,d*.167+s*.792),.113,0xc58337,6)
   }
   for(let n=0;n<12;n++)r()
  }else if(loft){
   // Asymmetric clerestory on the grain loft. Two pitched planes let
   // moist air escape through a continuous bank of recessed shutters.
   const U=w*.5+.566,V=d*.5+.643,H=height+.156,T=d*.088
   const e=(u,l)=>P(u,H+[0,R,R-1.021,0][l],[-V,T+.362,T,V][l])
   for(const [l,h]of [[0,1],[2,3]]){
    base.quad(e(-U,l),e(U,l),e(U,h),e(-U,h),roof)
    for(let j=-1;j<=1;j+=2){
     const x=(U-.407)*j,A=e(x,l),B=e(x,h)
     base.quad(A,B,P(x,height-.083,h===1?T+.362:V),P(x,height-.083,l===0?-V:T),paint)
    }
    for(let i=1;i<=ceil(w/.731);i++){
     const u=2*U*i/ceil(w/.731)-U
     near.beam(e(u,l),e(u,h),.059,0xe3a163,5)
    }
   }
   for(const i of [0,1,3])base.beam(e(-U,i),e(U,i),.137,oak,6)
   aBox(0,H+R-.547,T,w+.29,1.047,.129,glass)
   for(let i=-5;i<=5;i++)aBox(w*.099*i,H+R-.52,T+.061,.137,1.045,.318,honey)
   for(let n=0;n<12;n++)r()
  }else{
   const roofAt=(side,l,t)=>P(l*(w*.5+.72-.47*t),height+.17+t*R-.23*sin(t*PI),side*(d*.5+.59)*(1-.94*t))
   for(const side of [-1,1]){
    for(let j=0;j<6;j++){
     const t=j/6,V=(j+1)/6,M=(p,q)=>roofAt(side,p,q)
     base.quad(M(-1,t),M(1,t),M(1,V),M(-1,V),roof,.91+.14*r())
     const e=(l,u)=>P(side*(w*.5+.21),height+.17+u*R-.23*sin(u*PI),l*(d*.5+.41)*(1-.93*u))
     base.quad(e(1,t),e(-1,t),e(-1,V),e(1,V),clay)
     if(j===0)base.beam(M(-1,0),M(1,0),.153,oak,6)
    }
    const n=ceil(w/.88)
    for(let j=-n;j<=n;j++){
     const k=j/n
     for(let l=1;l<=3;l++)near.beam(roofAt(side,k,(l-1)/3),roofAt(side,k,l/3),.071,type?0xcd8756:0x3a685e,4)
    }
    for(let k=-2;k<=2;k++)base.beam(P(k*w*.21,height-.23,side*(d*.5-.37)),P(k*w*.21,height-.27,side*(d*.5+.719)),.149,honey,6)
   }
   aBox(0,height+R+.2,0,w+.84,.31,.12*d+.24,roof)
  }
  if(backWalk){
   // Corbelled service walk with handrails. Below the corbels the
   // full walking lane is open, including where the terrain rises.
   const left=-w*.389,right=w*.389,v=-d*.5-.964,H=deck+3.69
   for(const j of [-2,-1,0,1,2]){
    const u=j*right*.49
    base.beam(P(u,H-.143,v-.412),P(u,H-.143,v+1.078),.134,oak,6)
    base.beam(P(u,H-.146,v-.252),P(u,H-1.042,v+1.017),.101,honey,6)
    base.beam(P(u,H-.044,v-.329),P(u,H+1.019,v-.329),.086,oak,6)
   }
   aBox(0,H,v+.276,right-left+.238,.162,1.388,oak)
   for(const h of [.403,1.021])base.beam(P(left-.213,H+h,v-.329),P(right+.213,H+h,v-.329),.066,honey,6)
   for(let n=-7;n<=7;n++)plank(n*right*.14,H+.512,v-.329,.071,.921,.086,honey)
   const [A,B]=footprint(0,0,v+.245)
   parcel(A,B,right-left+.44,1.716,y+H-.872,y+H+1.088,-a)
   const shelf=-w*.217,panel=(j,t)=>P(shelf+j*.333+.038*sin(t*PI),H+1.061-1.513*t+.073*t*sin(j*2),v-.317-.234*sin(PI*t*.729)-.041*cos(j*2))
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
    const t=i*.25,h=t+.25
    cloth.quad(panel(j,t),panel(j+1,t),panel(j+1,h),panel(j,h),j===1||j===4?mortar:index%2?0xb15034:0x287365)
   }
   for(let j=0;j<3;j++){
    const u=w*.189+(j-1)*.649,h=H+.085
    base.beam(P(u,h,v+.037),P(u,h+.388,v+.037),.209,0x985134,7,.298)
    grove.push(['Ivy',...P(u,h+.273,v),.731,.618,.99,0x628338,a+.59*j])
   }
  }
  const flue=w*(type%2?.31:-.34),H=height+R+1.81
  aBox(flue,(height+H)*.5,.43,1.05,H-height,1.21,0xa26842)
  aBox(flue,H-.18,.43,1.28,.21,1.42,mortar)
  aBox(flue,H+.22,.43,1.18,.35,1.3,0x50322b)
  aBox(flue,H+.56,.43,1.4,.27,1.5,0xebbc85)
  // Rope stays, canvas roof and articulated threshold on the public side.
  const eave=d*.5+2.74
  for(const side of [-1,1]){
   const u=side*2.65,baseY=ground(u,eave)-.46
   base.beam(P(u,baseY,eave),P(u,deck+3.36,eave),.134,oak,6)
   base.beam(P(u,deck+3.14,eave+.21),P(u,deck+3.74,eave-3.07),.113,oak,6)
   base.beam(P(u,deck+2.29,eave),P(u,deck+3.34,eave-.83),.069,honey,6)
   const [U,,V]=P(u,0,eave);block(X+U,Z+V,.16,y+baseY,y+deck+3.41)
  }
  base.beam(P(-2.83,deck+3.22,eave),P(2.83,deck+3.22,eave),.126,oak,6)
  for(let j=0;j<11;j++){
   const col=j%5===0?0xf5d996:type===2?0x486b5b:type===1?0xa84b26:0xc09962
   const p=(u,t)=>P(-2.77+u*.504,deck+3.71-.64*t-.221*sin(t*PI)-.059*sin(u*1.74),eave-2.89+3.19*t)
   for(let k=0;k<4;k++)cloth.quad(p(j,k/4),p(j+1,k/4),p(j+1,(k+1)/4),p(j,(k+1)/4),col)
  }
  const N=min(8,max(1,ceil((deck-ground(0,d*.5+.93))/.26)))
  for(let j=1;j<=N;j++){
   const t=deck+.09-j*.23
   plank(0,t-.263,.31*j+d*.5,2.95-j*.049,.524,.42,0xaa8360)
  }
  const [U,V,W,D,seat]=footprint(0,foot,0,w+.405,d+.393)
  parcel(U,V,W,D,seat,y+height+.1,-a)
  parcel(U,V,w+1.52,d+1.32,y+height-.51,y+height+R+.43,-a)
  const [u,v]=footprint(flue,0,.43,1.39,1.57)
  parcel(u,v,1.39,1.57,y+height,y+H+.71,-a)
  const [e,f]=footprint(0,0,eave-1.27)
  parcel(e,f,5.64,3.32,y+deck+2.78,y+deck+3.93,-a)

 }
 const masonry=naturalMaterial(noise,'town')
 base.attach(court,masonry,'風谷石灰院・風塔與廊檐',true)
 const detail=near.attach(court,masonry,'風谷石灰院・窗框拱券與爐頂')
 cloth.attach(court,naturalMaterial(noise,'leaf'),'風谷石灰院・遮陽帆',true)
 const grow=plantation(court,grove)
 return d=>{court.visible=d<1673;detail.visible=d<397;grow(d)}
}

