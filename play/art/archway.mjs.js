import * as T from '../vendor/three.module.min.js'
import {height,block} from '../atlas.mjs.js'
import {random,sin,cos,PI,hypot,abs,batch,max,min} from '../sculpt.mjs.js'
import {plantation,talus} from './canopy.mjs.js'
import {field} from './verge.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {gateWalk77,lantern77} from './gate77.mjs.js'
// The arch is cut into a single bank, attached to the existing red masonry
// and to the real earth at its perimeter, leaving the existing route clear.
export function archway(scene){
 const g=new T.Group();scene.add(g)
 const r=random(75252),slope=batch(),arch=batch(),lights=batch(),reeds=[],plants=[],rocks=[]
 const color=[0x775d41,0x7f7c45,0x636e3e,0x827e59,0x668244],brick=[0xb05a3c,0xa55037,0x9b5138,0x97503e]
 const f=(u,z)=>height(2980+u,z)
 const ridge=(u,z)=>{
  const w=abs(u),t=(5625-z)/66
  const h=5.32+sin(t*PI)*3.55+sin(t*14.1+u*.25)*.67+.44*sin(u*.4-t*22)
  const s=min(1,max(0,(w-3.3-.7*sin(t*19))/(12.5+1.64*cos(t*18)+2.1*sin(t*27))))
  const smooth=s*s*(3-2*s)
  const y=max(f(0,z)+4.98,f(0,z)+h)
  return y*(1-smooth)+(f(u,z)-.72)*smooth
 }
 const V=(i,j)=>[2980+i,ridge(i,5625-j),5625-j]
 for(let j=0;j<66;j++){
  for(let i=-19;i<19;i++){
   const A=V(i,j),B=V(i+1,j),C=V(i+1,j+1),D=V(i,j+1)
   const tone=sin(i*.42+j*.39)+.45*cos(j*.71-i*.21)+r()*.87
   slope.quad(A,B,C,D,color[tone<-.97?0:tone<-.22?1:tone<.46?2:tone<1.21?4:3])
   if(j===0||j===65){
    const [a,b]=j===0?[A,B]:[D,C],x=abs(i+.5)
    const Y=x<4?f(0,a[2])+2.76:f(i,a[2])-.68
    // This exposed upper face is earth behind the curved eaves.
    slope.quad(a,b,[b[0],Y,b[2]],[a[0],Y,a[2]],x<4?0x645c43:0x73664c)
   }
   if(abs(i)>16||r()<.37)continue
   const x=2980+i+.27,z=5625-j-.46,y=ridge(x-2980,z)-.16
   if(y<=f(i,z)-.2)continue
   const w=.29+.97*r()
   if(tone>-.41)reeds.push([x,y,z,w,w*.94,w,0x93aa5e,i*.53])
   if(r()<.24)plants.push(['Hedge',x,y-.08,z,w*1.41,w*1.37,w*1.28,tone>1?0x89a64a:0x507731,j])
   if(tone<-.54&&r()<.29)rocks.push(['Granite'+(13+j%3),x,y-.51,z,w*1.48,w*1.33,w*1.17,0x7d7761,j,.14,.05])
  }
  if(j%2===0){
   const z=5625-j
   for(let i=-12;i<=12;i+=2){
    const Y=ridge(i,z),bottom=abs(i)<5?f(0,z)+3.14:f(i,z)-1
    if(Y>bottom+.25)block(2980+i,z,1.4,bottom,Y-.16)
   }
  }
 }
 // Stone reveals, inlaid lintels and coping tiles echo the existing opening.
 for(let k=0;k<33;k++){
  const z=5625-k*2,y=f(0,z),l=f(0,z-2)
  const P=(a,r,t)=>[2980+1.35*r*cos(a),1.65+(y*(1-t)+l*t)+.95*r*sin(a),z-t*2]
  for(let j=0;j<20;j++){
   const a=j*PI/20,b=(j+1)*PI/20,R=k===0?1:k===1?1.16:k%4?1.307:1.238
   const c=k===0?brick[j%4]:k%4?0x503d34:0x79543c
   arch.quad(P(a,R,0),P(b,R,0),P(b,R,1),P(a,R,1),c,.82+r()*.21)
   if(k%4===0||k===1)arch.quad(P(a,R,0),P(b,R,0),P(b,1.81,0),P(a,1.81,0),c)
   if(k===0)arch.quad(P(a,.952,-.688),P(b,.952,-.688),P(b,1.113,-.682),P(a,1.113,-.682),j%3?0xc68562:0xd6986d)
  }
  for(const s of [-1,1]){
   let u=s*(k===0?1.36:k===1?1.56:k%4?1.76:1.67)
   arch.quad([2980+u,y-.49,z],[2980+u,y+1.68,z],[2980+u,l+1.68,z-2],[2980+u,l-.49,z-2],0x644734)
  }
 }
 for(let j=-36;j<36;j++){
  const u=.32*j,x=2980+u,y=f(0,5625)+3.75+max(0,1-(u/5)**2)*.72
  if(abs(u)<6.1){
   arch.box(x,y-.79,5625.41,.329,1.58,.776,brick[(j+36)%4])
   arch.beam([x,y,5626.65],[x,y+.45,5624.01],.166,j%3?0x455755:0x44514f,9)
   arch.box(x,y-.135,5625.68,.34,.195,1.79,0x54352b)
   if(abs(u)<3.89){
    const k=x-2980
    arch.box(x,max(y-1.1,97.93)+.04,5626,.31,.138,.3,0x984839)
   }
  }
  if(abs(u)>3.58||u>-.8&&u<.51){
   const h=abs(u)>4.9?1.9+3.61*r():.34+1.34*r()
   const v=ridge(u,5625)
   let a=[x,v,5624.88]
   for(let i=0;i<7;i++){
    const b=[x+.22*sin(i*.84+j),v-h*i/6,5625+.16*i+.27*sin(i*.55)]
    arch.beam(a,b,.029,0x55652e,5,.018)
    plants.push(['Ivy',...b,.26+r()*.46,h*.16+.37,.51,i%2?0x8ea944:0x5b8834,j+i])
    a=b
   }
  }
 }
 for(let i=0;i<550;i++){
  const s=i%2?1:-1,u=s*(2.23+r()*17),z=5626.16+18*r()**1.69,x=2980+u
  const y=f(u,z),w=.23+r()*.68
  if(abs(u)>5.21&&i%13===0){
   rocks.push(['Granite'+(13+i%3),x,y-.36,z,w*1.3,w*1.11,w*1.13,0x757457,i])
   if(w>.63)block(x,z,.71*w,y-.45,y+w*.54)
  }else if(abs(u)>4.1&&i%3===0)plants.push(['Hedge',x,y-.14,z,w*1.4,w*1.47,w*1.4,0x699244,u])
  else reeds.push([x,y-.067,z,w,w*.71,w,0xa0ae63,u])
 }
 // The approach is still secret from the flower beds. Only a pair of
 // weathered lanterns flank the final turn.
 for(const s of [-1,1])for(let k=0;k<3;k++){
  const u=s*(2.46+.14*cos(k)),z=5627.57+k*6,x=2980+u,y=f(u,z)
  lantern77(arch,lights,x,y,z)
  block(x,z,.212,y,y+1.52)
 }
 const mat=kind=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),kind)
 slope.attach(g,mat('soil'),'偏路・苔土坡',true)
 arch.attach(g,mat('town'),'紅門磚拱・灰瓦與土牆',true)
 lights.attach(g,new T.MeshBasicMaterial({vertexColors:true}),'林間石燈')
 const back=plantation(g,plants)
 talus(g,rocks,mat('rock'))
 field(g,reeds)
 const details=gateWalk77(scene)
 return p=>{const d=hypot(p.x-2980,p.z-5610);g.visible=d<911;if(g.visible)back(d);details(p)}
}
