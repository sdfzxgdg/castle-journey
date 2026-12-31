// The windward rim as seen from above the light shaft, then the same
// reefs at walking scale. Terrain and upper crust remain distinct.
import {height,block} from '../atlas.mjs.js'
import {batch,naturalMaterial,random,tau} from '../sculpt.mjs.js'
import {scatter} from '../art/canopy.mjs.js'
import {shell,wells} from './basin.mjs.js'
const {abs,sin,cos,hypot,max,min,floor}=Math
// Weathered, almost rectangular fracture in cross section. Notch and
// bleached lips stay continuous through the bedding, even at low detail.
function calcite(s){
 const r=random(31852+17*s),b=batch(),N=13,phi=6.28*r(),wall=[]
 let last
 const layers=[[-1.44,1.12,0x89705a],[-.29,1.08,0x956945],[.11,.86,0xb0906a],[.29,.75,0xc2a178],[.335,.86,0x865a39],[.45,.9,0xd4ae85],[.58,.65,0xd7b78c],[.69,.65,0xa3734f],[.77,.73,0xdeb787],[.93,.69,0xe2bf94],[1,.58,0xf5d59a],[1.01,.05,0xd4b37f]]
 for(let j=0;j<N;j++){
  const a=tau*j/N,fac=(.86+.16*r())/Math.pow(cos(a)**6+sin(a)**6,1/6)
  wall.push([fac*cos(a),fac*sin(a),.076*r()+.059*cos(3*a+phi),.86+r()*.17])
 }
 for(const [y,u,c] of layers){
  const ring=wall.map(([x,z,slip,tint])=>{
   const joint=u*(.919+.081*cos(6*x-y+phi)+.067*sin(4*z+phi+2*y))
   return b.pt(x*joint+y*.113,y+u*(slip-.05+(.12*sin(phi))*x),z*joint-.114*y,c,tint)
  })
  if(last)b.band(last,ring);last=ring
 }
 const centre=b.pt(.113,1.011,-.114,0xeecf94)
 for(let j=0;j<N;j++)b.idx.push(last[j],centre,last[(j+1)%N])
 return b.geometry()
}
// Lean inland into the prevailing west wind. A few branches survive
// near the trunk, most foliage follows a wind-pruned flat leading edge.
function juniper(s,far){
 const b=batch(),r=random(41024+s),H=1.16+r()*.41
 const limbs=[[-.024,-.28,0],[.07,.29,0],[.14,.53,-.064],[.26,.72,.04],[.29,.91,.08]]
 for(let j=1;j<limbs.length;j++)b.beam(limbs[j-1],limbs[j],.078-.011*j,0x695138,far?3:6,.063-.009*j)
 for(let i=0;i<(far?5:10);i++){
  const a=i*2.4+s,u=(i+.47)/(far?5:10)
  const x=.36+cos(a)*(.46-u*.29),y=.51+u*.51,z=.03+(.39-u*.21)*sin(a)
  const span=.49-.18*u,dep=.33-.12*u,c=i%3===0?0x5c6528:i%3===1?0x78813f:0x4e5f27
  if(!far)b.beam(limbs[1+floor(3*u)], [x,y-.046,z],.023,0x78603e,4,.008)
  const points=far?5:9
  const ring=[]
  for(let j=0;j<points;j++){
   const t=tau*j/points,f=.72+.49*r(),h=y+.09*r()-.041
   ring.push(b.pt(x+cos(t)*span*f,h,z+dep*sin(t)*f,c,.69+r()*.34))
  }
  const top=b.pt(x-.04,y+.17*H,z,c,1.21),under=b.pt(x,y-.112,z,0x32401b)
  for(let j=0;j<ring.length;j++){
   const v=(j+1)%ring.length
   b.idx.push(ring[j],top,ring[v],ring[j],ring[v],under)
  }
 }
 return b.geometry()
}
function tonic(){
 const b=batch(),r=random(7911)
 for(let n=0;n<13;n++){
  const a=tau*n/13,k=.08+.15*r(),h=.423+r()*.66,u=.42+r()*.41
  const v=(p,z,w)=>[cos(a)*p+sin(a)*w,z,sin(a)*p-cos(a)*w]
  const c=n%3?0xaf9b47:0x748347
  const A=b.pt(...v(.12,-.28,-k),c,.39),B=b.pt(...v(.28,.4*h,-k),c),C=b.pt(...v(u,h,0),c,1.4)
  const D=b.pt(...v(.37,.45*h,k),c),E=b.pt(...v(.17,-.28,k),c,.36),F=b.pt(...v(.21,.58*h,0),c,1.2)
  b.idx.push(A,B,F,F,B,C,F,C,D,F,D,E,F,E,A)
 }
 return b.geometry()
}
export function shoreline(cave,noise){
 const r=random(251209),units=[],plots=new Map()
 const stone=naturalMaterial(noise,'stone'),leaf=naturalMaterial(noise,'leaf')
 const geo=[calcite(1),calcite(2),calcite(3),juniper(1),juniper(2),tonic()]
 const far=[null,null,null,juniper(1,true),juniper(2,true)]
 const guards=[]
 function grow(i,x,y,z,w,h,d,c,a){
  const key=floor(x/388)*16+floor(z/550)
  if(!plots.has(key))plots.set(key,geo.map(()=>[]))
  plots.get(key)[i].push([x,y,z,w,h,d,c,a])
 }
 const slope=(x,z,u)=>Math.max(abs(height(x+u,z)-height(x-u,z)),abs(height(x,z+u)-height(x,z-u)))/u*.5
 const wind=a=>.18*sin(a*.028)+.081*cos(a*.061)
 const tree=(x,z,w,y)=>{
  const i=3+floor(r()*2)
  grow(i,x,y-.045*w,z,w*(.89+.31*r()),w,w*(.71+.44*r()),r()<.6?0xd5c99a:0x869568,wind(x)+r()*.9-.61)
  if(w>2.51){block(x,z,.061*w,y-.19*w,y+.75*w);guards.push([x,y,z,w])}
 }
 for(let side=0;side<2;side++)for(let i=0;i<475;i++){
  const cx=2838+961*r(),cz=side?1573+279*r():415+234*r()
  const y=height(cx,cz)
  if(y<3.46)continue
  const v=slope(cx,cz,7)
  if(v>.75){
   // Flakes broken off the projecting beds. Their low edge buries
   // itself on the up-slope side; only the overhang projects.
   const m=.8+r()**2*5.9
   const a=wind(cx)+.11*cos(cz*.2)
   for(let j=0;j<4;j++){
    const u=cx+j*m*(1.22+r()*.65),z=cz+(r()-.5)*1.4*m
    const h=height(u,z),w=m*(.42+.72*r())
    if(h<.91||w<1.52&&j>2)continue
    const size=w*(.74+.62*r())
    grow(floor(r()*3),u,h-.07*w,z,w*1.68,size,w,0xeedebd,a+.19*r())
    if(w>.81){
     block(u,z,.87*w,h-1.48*size,h+size)
     guards.push([u,h,z,w])
    }
   }
  }else if(v<.6&&y>9.31){
   const hot=sin(.019*cx+.052*cz)+.39*cos(cx*.027)
   for(let k=0;k<3+(hot>.3?5:0);k++){
    const x=cx+(r()-.5)*32,z=cz+(r()-.5)*15,h=height(x,z)
    if(h<3.85||slope(x,z,3)>.77)continue
    if(hot>-.03&&r()>.323&&h>12){
     const u=3.43+r()**2*12.91
     tree(x,z,u,h)
    }
    const w=.746+2.9*r()**2
    grow(5,x,h,z,w*1.41,w*.68,w,0xffde98,r()*tau)
   }
  }
 }
 // Rim and gallery are two different elevations in the same plan.
 // Keep 2.6 m of bare pale stone around each aperture, clear of flight.
 for(let i=0;i<155;i++){
  const a=r()*tau,w=1.6+1.35*r(),rad=52+20*r()
  if(sin(6*a)+.62*cos(11*a)>.71)continue
  const x=3900+cos(a)*rad,z=1176+sin(a)*rad
  if(wells.some(([u,v,R])=>hypot(x-u,z-v)<R+w+2.6))continue
  const h=shell(x,z)
  const size=(.61+.78*r())*w
  grow(1,x,h-.37*w,z,w*1.52,size,w*.79,0xf8ebdf,wind(x)+a-.69)
  for(let k=0;k<6;k++){
   const u=x+(r()-.5)*6,v=z+(r()-.5)*5
   if(wells.some(([X,Z,R])=>hypot(u-X,v-Z)<R+2.6))continue
   const s=.6+1.31*r()
   grow(5,u,shell(u,v)-.32,v,s*1.16,s,s,0xede8c0,r()*tau)
  }
  block(x,z,w,h-1.2*w,h+size*.78)
 }
 for(const rows of plots.values()){
  rows.forEach((group,i)=>{
   const o=scatter(cave,geo[i],group,i<3?stone:leaf,i<3?'海蝕台・石灰岩層':i<5?'崖上偃松':'鹽生黃菀',false)
   if(o)units.push([o,i,o.boundingSphere.center,o.boundingSphere.radius])
  })
 }
 const update=p=>{
  for(const [o,i,c,R] of units){
   const d=hypot(c.x-p.x,c.z-p.z,c.y-p.y)-R
   o.visible=d<(i===5?639:i<3?1550:1720)
   o.castShadow=d<62
   if(far[i])o.geometry=d<420?geo[i]:far[i]
  }
 }
 update.samples=guards
 return update
}

