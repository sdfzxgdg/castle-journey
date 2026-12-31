import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,hypot,tau,PI,abs,max} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
import {field} from './verge.mjs.js'
import {scatter,sprays,leaves,talus} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {ceiling,wells} from '../dune/basin.mjs.js'
// Below the fossil layer, thin frilled fans grow laterally from the old
// mineralised branches; smaller blue heads follow the stone well walls.
export function petrified(cave,grove,canopies){
 const r=random(47333),gills=batch(),stems=batch(),tufts=[],bank=[],rocks=[]
 const shades=[0x295863,0x39887d,0x2f7066,0x355867,0x516272,0x5e9393]
 function cap(x,y,z,W,H,c,a,near=false){
  const count=near?24:14
  const P=(k,t,j=0)=>{
   const u=k*tau/count+A
   const w=t*W*(1+.076*sin(5*u+a)+.091*cos(3*u+a*.5))
   return [x+cos(u)*w,y+H*(.72-t*t+.11*t*sin(7*u)+.31*t*cos(u*.999+a))-j,z+sin(u)*w*.866]
  },A=a
  for(let k=0;k<count;k++){
   const tone=shades[(k+Math.floor(3*abs(a)))%6]
   for(let l=0;l<3;l++){
    const t=l/3
    gills.quad(P(k,t),P(k+1,t),P(k+1,t+1/3),P(k,t+1/3),c,.72+.12*l+.14*sin(k))
   }
   gills.quad(P(k,1),P(k+1,1),P(k+1,.923,H*.438),P(k,.923,H*.438),k%3?0xaabfaa:0x699c87)
   gills.quad(P(k,.923,H*.438),P(k+1,.923,H*.438),P(k+1,.06,H*.936),P(k,.06,H*.936),tone,.62)
   if(near&&k%2===1)stems.beam(P(k,.89,H*.461),P(k,.117,H*.927),W*.013,0xb49e6a,4,W*.0065)
   if(k%7===0&&r()<.77)tufts.push([...P(k,.637),W*.42,W*.341,W*.34,0x458074,a+k])
  }
 }
 for(const [u,y,v,w,c,a] of canopies){
  cap(u,y,v,w*2.61,w*.91,c,a)
  for(let i=0;i<3;i++){
   const A=a+i*2.4
   const Q=[u+1.63*w*cos(A),y-.72*w,v+1.54*w*sin(A)]
   stems.beam([u,y,v],Q,.126*w,0x3d716b,6,.086*w)
   cap(...Q,1.16*w,.81*w,shades[i],A)
  }
 }
 // Drooping root shoulders. End them above the full-width castle lane.
 for(let j=0;j<72;j++){
  const x=3853+218*r(),z=1176+(j%2?1:-1)*(14+r()*57),L=3+18*r()
  if(wells.some(([u,v,R])=>hypot(x-u,z-v)<R+5))continue
  const y=ceiling(x,z)
  let a=[x,y+3,z]
  for(let k=1;k<=6;k++){
   const q=[x+sin(j+k*.57)*3,y-L*k/6,z+cos(j*.91+k*.73)*2]
   const d=(1.14-k/6)*1.6
   stems.beam(a,q,d,0x435952,8,d*.66)
   if(k%3===0)cap(...q,.69+r()*.86,.47,shades[j%6],j)
   a=q
  }
 }
 for(let i=0;i<1152;i++){
  const x=3842+224*r(),z=1176+(i%2?1:-1)*(13.6+r()*53),H=height(x,z)
  if(hypot(x-3900,z-1176)<42||hypot(x-3963,z-1148)<10||hypot(x-3954,z-1159)<11)continue
  const u=.26+r()*.97
  if(i%17===0){
   stems.beam([x,H-.38,z],[x,H+u*1.74,z],u*.221,0x607d77,6,u*.11)
   cap(x,H+u*1.74,z,u*1.17,.552*u,shades[i%6],i,true)
  }else if(i%13===0)rocks.push(['Granite'+(13+i%3),x,H-u*.31,z,u*1.97,u*.92,u*1.29,0x497478,i])
  else bank.push([x,H-.12,z,u,u*.94,u,i%2?0x4b8e77:0x729c62,i])
 }
 const mat=k=>finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x031119}),k)
 const buried=stems.attach(cave,mat('bark'),'落沙層・珊瑚狀古根')
 const fans=gills.attach(cave,mat('leaf'),'分層菌傘與皺褶')
 const fern=scatter(cave,sprays('Ivy'),tufts,leaves(),'石化林・蕨葉',false)
 const rush=field(cave,bank,'rush')
 talus(cave,rocks,mat('rock'))
 // Soft mineral seams break the bright, uniform top of the surface fungus.
 const q=batch(),R=[]
 for(let i=0;i<124;i++){
  const x=4175+r()*512,z=1176+(i%2?1:-1)*(67+r()*116)
  const y=height(x,z),h=2+r()*9
  q.beam([x,y-1,z],[x,y+h,z],h*.14,0x6e6b69,8,h*.051)
  for(let j=0;j<7;j++){
   let a=j*2.4+i
   q.beam([x,y+h*.56,z],[x+cos(a)*h*.29,y+h*.93,z+sin(a)*h*.29],.16,0x737f6b,6,.083)
   R.push([x+cos(a)*h*.29,y+h*.89,z+sin(a)*h*.29,h*.25,h*.33,h*.269,0x3f7779,a])
  }
 }
 q.attach(grove,mat('bark'),'孢子林・傾斜菌柄')
 const spoiler=scatter(grove,sprays('Ivy'),R,leaves(),'孢子林・菌褶',false)
 return (p,t)=>{
  const d=hypot(p.x-3960,p.z-1176)
  // Interior gills sit below the solid roof. Retain the full upper
  // approach cone so the well remains open from high overhead.
  buried.visible=fans.visible=d<930+Math.max(0,p.y-200)*1.24
  fern.visible=rush.visible=d<354&&p.y<245
  spoiler.visible=hypot(p.x-4430,p.z-1176)<744
 }
}
