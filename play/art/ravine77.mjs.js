// The entrance outcrops share the den's schist dip. The original blockers
// remain authoritative. Work in their volumes, including the low scree.
import * as T from '../vendor/three.module.min.js'
import {height,waterY} from '../atlas.mjs.js'
import {batch,random,cos,sin,tau} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {schist77,tuftSkin77} from './ravine77-stone.mjs.js'
const {hypot,min,max,abs,exp,PI}=Math
const ramp=(l,h,x)=>{const a=min(1,max(0,(x-l)/(h-l)));return a*a*(3-2*a)}
const bell=x=>exp(-x*x)
const slate=[0x837d6d,0x797965,0x827864,0x78796e,0x88816b]
const leaf=[0x476627,0x768f31,0x94aa45,0x5d7931,0x658137]
const vec=(x,y,z)=>new T.Vector3(x,y,z)
function outcrop(stone,seam,cover,base){
 const {x,y,z,R,H,angle,phi}=base
 const shore=x>6421,close=x===6443
 const seed=((x*65536)^Math.floor(z*37))>>>0
 const r=random(seed),sprout=random(seed^0xb776)
 const ceiling=y+H+.126*R,foot=y-.526*R
 const water=waterY(x,z)
 function fit(p){
  const u=p.x-x,v=p.z-z,d=hypot(u,v)
  if(d>.936*R){
   const s=.936*R/d
   p.x=x+u*s;p.z=z+v*s
  }
  p.y=max(foot,min(ceiling,p.y))
  return p
 }
 function point(p,c,f,cut){
  fit(p)
  seam.push(p.y-height(p.x,p.z),water?min(5,p.y-water):5,cut)
  return stone.pt(p.x,p.y,p.z,c,f)
 }
 // Keep each plant attached to a real point on the surface. A mat
 // overlaps the stone by a few centimetres, its outer leaves hang free.
 function tuft(p,n,size,offset,leafy){
  const e=vec(n.z,0,-n.x)
  if(e.lengthSq()<.003)e.set(1,0,0)
  e.normalize()
  const across=vec().crossVectors(n,e).normalize()
  const up=p.clone().addScaledVector(n,-.026*size)
  const q=(u,v,h)=>fit(up.clone().addScaledVector(e,u*size).addScaledVector(across,v*size).addScaledVector(n,h*size))
  const paint=(p,c,f)=>cover.pt(p.x,p.y,p.z,c,f)
  const rim=[]
  const v=leaf[Math.floor(sprout()*5)]
  for(let j=0;j<7;j++){
   const a=offset+j*tau/7,w=.68+.42*sprout()
   rim.push(paint(q(w*cos(a),w*.719*sin(a),-.158+.137*sprout()),0x637331,.82))
  }
  const top=paint(q(.06,.02,.231),v,1.15)
  for(let i=0;i<7;i++)cover.idx.push(rim[(i+1)%7],rim[i],top)
  if(!leafy)return
  const count=shore?6:4
  for(let j=0;j<count;j++){
   const a=offset+j*2.398,L=(.68+.87*sprout()),d=cos(a)*L,f=sin(a)*L,w=.087+.091*sprout()
   const mid=q(.46*d,.46*f,.68),tip=q(d,f,.491+.327*sprout())
   tip.y-=size*(.156+.37*sprout())
   const left=q(.53*d-w*f,.53*f+w*d,.591),right=q(.49*d+w*f,.49*f-w*d,.542)
   const c=leaf[(j+1)%5]
   const a1=paint(left,c,.86),a2=paint(mid,c,1.45),a3=paint(right,c,.806),a4=paint(fit(tip),c,1.16)
   cover.idx.push(top,a1,a2,a2,a3,top,a2,a1,a4,a4,a3,a2)
  }
 }
 function body(cx,cy,cz,w,h,phase,main){
  // A taper with independent fracture traces. Vary the split's depth
  // along strike so no horizontal subdivision reads as a mortar course.
  const N=main?(close?62:shore?34:21):(shore?12:9)
  const rows=main?(close?27:shore?18:13):6
  const pallor=slate[Math.floor(r()*slate.length)]
  const leanX=w*.184*cos(phase),leanZ=w*.132*sin(phase)
  const wide=cos(angle-.32),deep=sin(angle-.32)
  const profile=[],lines=[],joints=[]
  const cutA=main&&close?1.831:.4+5.55*r()
  for(let k=0;k<(main?4:2);k++){
   joints.push([cutA+k*1.631+.231*sin(k*phase),.024+.128*r(),.063+.166*r()])
  }
  const count=main?(h>6?4:2):1
  for(let k=0;k<count;k++){
   lines.push({level:(k+.54+.246*r())/count,dip:.052*sin(phase+k),gate:close&&k===1?1.24:tau*r(),
    depth:(main?.113:.063)+.052*r(),width:main?.023+.014*r():.081})
  }
  for(let i=0;i<N;i++){
   const a=tau*i/N,dx=cos(a),dz=sin(a)
   const u=dx*wide+dz*deep,v=dz*wide-dx*deep
   const face=.868+.055*sin(3*a+phase)+.032*cos(5*a+.64*phase)+.039*cos(2*a+phase)
   // An inclined flake breaks away along a long face, leaving shorter
   // facets on the windward shoulder and a rounded water-worn foot.
   const width=min(face,.842/max(.1,abs(u)),.718/max(.1,abs(v)))
   profile.push({a,dx,dz,width})
  }
  const grid=[]
  let prev
  for(let k=0;k<=rows;k++){
   const t=k===0?-.51*w/h:k===1?-.045:(k-2)/(rows-1)
   const band=[],samples=[]
   for(let i=0;i<N;i++){
    const {a,dx,dz,width}=profile[i]
    const f=max(0,t),shelf=sin(PI*f),rise=ramp(.49,1,f)
    const shift=.026*sin(5*a+phase+f*3.43)+.017*cos(a*9-f*4.12)
    const section=f+.057*sin(a*2+phase)+shift+.052*cos(a*3+phase+f*1.63)
    let groove=0,flake=0
    for(const {level,dip,gate,depth,width} of lines){
     const d=(section-level+dip*sin(a-.061))/width
     const reveal=ramp(-.77,.638,cos(a-gate)+.33*sin(3*a+f))
     groove+=reveal*depth*bell(d)
     flake+=reveal*.051*bell((d-1.38)*.96)
    }
    let split=0
    for(const [centre,size,depth] of joints){
     const d=2*sin(.5*(a-centre-.21*sin(f*2.91+phase)+.21*f))
     split+=depth*bell(d/size)*(.371+.671*shelf)
    }
    const flaw=min(.84,(split+groove)*4.24)
    const shoulder=1-.19*f-.156*rise-.481*ramp(.809,1.015,f)
    const tooth=.031*sin(8*a+f*7.71+phase)+.018*cos(a*13-f*11.94)
    const radial=w*(width+tooth+.039*cos(a+4*f+phase)-groove-split+flake)*shoulder
    const X=dx*radial+leanX*f,Z=dz*radial+leanZ*f
    const dip=(-.115*X+.181*Z)*(.38+.62*ramp(-.31,.29,t))
    const rf=main?.051:.087
    const top=h*t+dip+w*(rf*sin(a*3+phase+f)*shelf+.019*sin(8*a+phase+.9*f))
    const pt=vec(cx+X,cy+top,cz+Z)
    const value=.888+.16*f+.066*sin(2*a+phase)+.093*cos(a*7+phase+f*6)-.236*flaw
    const id=point(pt,pallor,value,flaw)
    samples.push({pt,flaw});band.push(id)
   }
   if(prev)stone.band(prev,band)
   prev=band;grid.push(samples)
  }
  const cap=point(vec(cx+leanX,cy+h+.017*w,cz+leanZ),pallor,1.02,0)
  for(let i=0;i<N;i++)stone.idx.push(prev[(i+1)%N],prev[i],cap)
  if(!main)return
  for(let k=3;k<=rows-1;k++)for(let i=0;i<N;i++){
   const {pt,flaw}=grid[k][i]
   if(pt.y<max(water,height(pt.x,pt.z))+.091)continue
   const d=grid[k][(i+1)%N].pt.clone().sub(grid[k][(i+N-1)%N].pt)
   const n=grid[k+1][i].pt.clone().sub(grid[k-1][i].pt).cross(d).normalize()
   if(n.y<-.087||n.lengthSq()<.7)continue
   const sky=ramp(-.094,.73,n.y+.24*flaw)
   const pattern=sin(2.17*pt.x+1.44*pt.y)+cos(1.84*pt.z-.82*pt.y)+.61*sin(3.78*pt.y+pt.z)
   const near=close||x===6446
   const chance=(near?.514:shore?.277:.146)*(.18+.82*sky)*ramp(-1.23,1.36,pattern+.63*flaw)
   if(sprout()>chance)continue
   const size=near?.061+.089*sprout():.116+.214*sprout()
   tuft(pt,n,size,tau*sprout(),sprout()<(near?.4:.225))
  }
 }
 body(x,y,z,R,H,phi,true)
 // Fallen noses and the stony wet margin are part of the very same
 // collision footprint. Their lower rings are buried in the bank.
 const pieces=close?10:shore?6:2
 for(let j=0;j<pieces;j++){
  const a=close?.16+j*.317+.113*r():phi+j*2.399
  const rad=R*(.621+.138*r()),w=R*(.15+.182*r())
  const u=x+cos(a)*rad,v=z+sin(a)*rad
  body(u,height(u,v)-.069*w,v,w,min(.56*H,w*(.751+.654*r())),phi+.79*j,false)
 }
}
export function ravine77(scene){
 const stone=batch(),cover=batch(),seam=[],rain={value:0}
 function add(x,y,z,R,H,angle,phi){
  if(x<6393||x>6462||z<2859||z>2971||R<=1.35)return false
  outcrop(stone,seam,cover,{x,y,z,R,H,angle,phi})
  return true
 }
 function finish(){
  const mass=stone.attach(scene,schist77(rain),'林間岩隘・片理・濕溪露頭',true)
  mass.geometry.setAttribute('seam77',new T.Float32BufferAttribute(seam,3))
  mass.layers.enable(7)
  const live=cover.attach(scene,tuftSkin77(),'岩隘・石縫附生葉與苔團')
  return (p,q)=>{
   const d=hypot(p.x-6425,p.y-186,p.z-2916)
   mass.visible=d<965
   live.visible=d<(q?143:94)
   if(mass.visible)rain.value=daylight.rain
  }
 }
 return {add,finish}
}
