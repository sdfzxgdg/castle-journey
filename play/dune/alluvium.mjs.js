// Water from the mill valley passes out between ochre headlands.
// Small folds, the tide gauge and stranded timber establish scale under
// a walking camera; no platform extends the playable shoreline.
import * as T from '../vendor/three.module.min.js'
import {batch,naturalMaterial,random,tau} from '../sculpt.mjs.js'
import {block} from '../atlas.mjs.js'
import {X,Z,pilgrim} from './village-plan.mjs.js'
import {bend} from './mill-river.mjs.js'
import {field} from '../art/verge.mjs.js'
import {talus} from '../art/canopy.mjs.js'
const {sin,cos,min,max,abs,floor,hypot}=Math

export function foothill(section,H,turf,A,B){
 const r=random(35319+A),sand=[0xc19469,0xb58057,0xaf8056,0xaa7656,0x94694f]
 const chip=batch(),live=[],knee=[],tumble=[]
 const pick=a=>a[floor(r()*a.length)]
 // Soil berms, grasses and local sandstone. The tuft ratios change
 // over a bend, never a continuous hedge confining the traveller.
 for(let d=max(62,A);d<min(541,B);d+=.74){
  const a=pilgrim(d),s=pilgrim(d+1)-a,run=1/hypot(1,s),cross=(u,t)=>[a+run*(u+t*s),-d+run*(u*s-t)]
  const side=r()<.5?-1:1
  const wind=sin(.129*d+.03*a)+.77*cos(.071*d)
  for(let q=0;q<3;q++){
   const [x,z]=cross(side*(2.67+r()**2*4.92),2*r()-1),y=H(x,z)
   if(y<.531||abs(x-pilgrim(-z))<2.26)continue
   if(wind<-.68&&r()<.59){
    const u=.24+.45*r(),b=.517+r()*.53
    tumble.push(['Granite'+(13+floor(r()*2)),x,y-.129*u,z,u*b,u*.67,u*1.31,pick(sand),s,.13,s*.18])
   }else if(wind>.31||r()<.189){
    const p=(.49+.69*r())*(d>505?.68:1)
    const straw=d>479||wind<.63
    const col=straw?pick([0xbdac5b,0xbd9549,0xd2b46a,0xa2a447]):pick([0x87983f,0x697f2b,0x93ac55])
    const flowers=!straw&&d<363&&r()<.12
    ;(flowers?knee:live).push([x,y-.081,z,p*.97,p*(flowers?.91:.68),p*1.3,flowers?0xfff0c9:col,tau*r()])
   }
  }
  for(let i=0;i<5;i++){
   const [x,z]=cross((r()-.5)*4.64,(r()-.5)*2.77),y=H(x,z)
   const a=.035+r()**1.6*.107
   chip.ell(x,y-a*.24,z,a,a*(.377+.3*r()),a*1.34,pick(sand),5,3,r()*tau,.311)
  }
 }
 const scruff=[field(section,live),field(section,knee,'bloom'),...talus(section,tumble,turf)]
 const stones=chip.attach(section,turf,'河岸・碎砂岩')
 return d=>{
  for(const o of scruff)if(o){o.visible=d<204;o.castShadow=false}
  if(stones)stones.visible=d<153
 }
}

// Thinly bedded horizontal ledges with chipped tops, a recessed weathered
// toe and some gaps along the beds. The deepest slabs sink into the host.
export function bluff(b,x,y,z,tall,dir,n){
 const r=random(31731+137*n),w=tall*.93,a=r()*.55-.245
 const tint=[0xc69063,0xb28460,0xd5a577,0xb98a63,0xa77454]
 const oval=Array.from({length:13},(_,j)=>{
  const Q=(j+.39*r())*tau/13,L=.832+.31*r()
  return [cos(Q)*L*w*.854,sin(Q)*L*w*1.386,sin(2*Q+.7)*.114+.033*cos(5*Q)]
 })
 const ring=(v,g,u=1)=>oval.map(([l,q,e])=>{
  const h=(l*cos(a)+q*sin(a))*g+v*tall*.16*dir
  const z0=(q*cos(a)-l*sin(a))*g
  return [x+h,y+tall*(v+e*u+.077*v*sin(q))+z0*.052,z+z0]
 })
 let prev=ring(-1.59,.63)
 const layer=(v,g,c,w=1)=>{
  const t=ring(v,g,w)
  for(let j=0;j<13;j++){
   const h=(j+1)%13
   b.quad(prev[j],t[j],t[h],prev[h],c,.947+.079*r())
  }
  prev=t
 }
 const top=tint[n%tint.length],seam=0x79523c
 layer(-.32,.99,top)
 layer(-.24,1.024,0xaf7952)
 layer(-.19,.94,seam)
 layer(-.169,1.013,0xb58860)
 layer(.066,1.031,top)
 layer(.087,.97,0x946244)
 layer(.122,.936,seam)
 layer(.147,1.033,0xc69365)
 layer(.29,.962,0xc1906d)
 layer(.531,.897,top,.84)
 layer(.578,.79,0xd6a77a,.67)
 layer(.61,.62,0xd8a175,.44)
 const center=[x+.112*tall*dir,y+.633*tall,z]
 for(let j=0;j<13;j++)b.quad(prev[j],center,center,prev[(j+1)%13],0xd2a16c)
}

export const gauge=[-46.45,-550]
export function tideGauge(section,H,noise,rockMat){
 const group=new T.Group();section.add(group)
 const R=random(55794),posts=batch(),timber=batch(),drift=[],dry=[],pebbles=[]
 const pick=a=>a[floor(R()*a.length)]
 const tan=[0xc49968,0x976144,0xb18b60,0x947860]
 const cone=(x,d,y,q)=>{
  const base=H(x,-d)
  posts.beam([x,base-.35,-d],[x,y,-d],q,0x845635,8,q*.76)
  posts.beam([x,y-.031,-d],[x,y+.05,-d],q*.88,0xbba077,8,q*.87)
  block(x+X,Z-d,q,base-.47,y+.06)
 }
 const x=-28.3,z=-546,y=H(x,z)
 for(const s of [-1,1]){
  cone(x,-z-s*1.46,y+2.37,.097)
  posts.beam([x+1.02,H(x+1,z+s*1.46)-.19,z+s*1.46],[x,y+1.9,z+s*1.46],.074,0x77502e,7)
 }
 for(let n=0;n<2;n++){
  const a=x-.67-n*.41,b=z-(n-.5)*.58
  const root=H(a,b)
  posts.beam([a,root-.217,b],[a,root+1.18,b],.083,0x815632,8,.074)
  posts.beam([a,root+.75,b],[a,root+1.04,b],.104,0xceaf80,8,.104)
  block(X+a,Z+b,.101,root-.24,root+1.21)
 }
 const rope=(f,a,b,h)=>{
  let p=a
  for(let i=1;i<=15;i++){
   const t=i/15,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*h*t*(1-t),a[2]+(b[2]-a[2])*t]
   posts.beam(p,q,f,.031<f?0x896648:0xb78c52,5)
   p=q
  }
 }
 posts.beam([x,y+2.2,z-1.91],[x,y+2.2,z+1.91],.069,0x694326,8)
 // Floats hung up to dry on the land side of a tide staff.
 for(let i=-4;i<=4;i++){
  const v=z+i*.297,h=.71+.88*R()
  const p=[x+.04,y+h,v]
  rope(.018,[x,y+2.19,v],p,.012)
  posts.ell(x+.04,y+h,v,.119,.152,.128,i%3===1?0x507669:i%2?0xb45433:0xcea866,10,7,0,.04)
  posts.beam([x+.04,y+h+.01,v],[x+.04,y+h+.069,v],.123,0xe0bb83,9)
 }
 const [staffX,staffZ]=gauge
 cone(staffX,-staffZ,3.89,.133)
 for(let j=0;j<21;j++){
  const h=.031+j*.17
  posts.box(staffX+.115,h,staffZ,.061,.091,j%5?.134:.271,j%5===0?0x923820:0xece6bd)
 }
 posts.beam([staffX,3.68,staffZ],[staffX,3.89,staffZ],.155,0xa64c2a,7)
 const net=[x,y+2.19,z-1.461],knot=[staffX,3.62,staffZ]
 rope(.034,net,knot,.45)
 for(let d=518;d<745;d+=1.33){
  const a=bend(d)
  for(const side of [-1,1]){
   let l=0,u=260
   for(let j=0;j<12;j++){const p=.5*(l+u);if(H(a+p*side,-d)>0)u=p;else l=p}
   const spit=a+side*u,X=spit+side*R()**2*6.33,Y=H(X,-d)
   if(Y<-.1||Y>3.54||abs(X-pilgrim(d))<2.4||hypot(X-x,d+z)<1.5)continue
   if(Y<1.1&&R()<.42){
    const s=.21+R()*1.31
    drift.push(['Granite'+(13+floor(R()*3)),X,Y-s*.33,-d,s*1.3,s*.81,s*1.57,pick(tan),R()*tau,.11,.08])
   }
   if(Y>.48){
    const k=.42+.52*R()
    dry.push([X,Y-.047,-d,k*1.15,k*.88,k*1.26,0xd2b673,R()*tau])
   }
   for(let j=0;j<6;j++){
    const s=.047+.199*R(),p=X+.89*R()-.44,v=-d+R()-.5
    pebbles.push(['Granite14',p,H(p,v)-s*.26,v,s,s*.51,s*1.6,pick(tan),R()*tau])
   }
  }
 }
 // Water-worn trunks lodged in the sand. Snap both ends to the bed.
 for(const [a,b,l]of [[-30,-567,9.1],[-25,-519,5.5],[-80,-538,5.5],[-107,-572,8.3],[-30,-591,4.2]]){
  const r=(u,v)=>[a+v+u*l*.247,H(a+v+u*l*.247,b-u*l)+.095,b-u*l]
  timber.beam(r(0,0),r(.43,.1),.248,0x957050,9,.176)
  timber.beam(r(.43,.1),r(1,0),.197,0xb39270,9,.114)
  timber.beam(r(.43,.1),r(.65,.87),.112,0x9b7b56,7,.063)
  timber.beam(r(.79,.07),r(.96,-.62),.074,0x816349,7,.024)
 }
 timber.attach(group,naturalMaterial(noise,'town'),'河口・沖上岸的漂木',true)
 posts.attach(group,naturalMaterial(noise,'town'),'河口・潮尺與浮標架',true)
 talus(group,drift,rockMat)
 const loose=talus(group,pebbles,rockMat)
 const grass=field(group,dry)
 return p=>{
  const d=hypot(p.x-X+45,p.z-Z+565)
  group.visible=d<594
  if(grass)grass.visible=d<168
  for(const q of loose){q.visible=d<125;q.castShadow=false}
 }
}
