// The orchard behind the belfry spans two steep blocks. Coordinates are
// relative to the square, not to the camera. Each pair of ends follows
// one contour. Positive V faces downhill towards the quay.
import {parcel,block} from '../atlas.mjs.js'
import {random} from '../sculpt.mjs.js'
import {plantation} from './canopy.mjs.js'
const {abs,min,max,ceil,atan2,hypot,sin,cos}=Math
const courses=[
 [-102.33,-80.07,-93.27,-84.32,1.54,0],
 [-96.17,-75.48,-88.94,-80.11,1.69,1],
 [-98.52,-69.49,-89.19,-74.87,1.52,2],
 [-101.86,-64.07,-93.62,-67.16,1.38,0],
 [-95.74,-61.08,-87.94,-65.77,1.47,1],
 [-94.59,-57.86,-89.49,-61.43,1.19,0],
 [-74.6,-77.45,-68.97,-85.61,1.39,0],
 [-74.31,-71.23,-65.95,-81.73,1.63,2],
 [-72.24,-68.69,-66.71,-75.52,1.24,1]
]
const orchard=[
 [-99.86,-84.33,6.38,.51],[-90.37,-84.19,7.85,.89],
 [-94.25,-79.75,6.19,.17],[-90.26,-70.66,8.57,.91],
 [-96.75,-64.75,5.98,.33],[-90.34,-59.04,6.98,.81],
 [-66.71,-84.49,6.03,.26],[-69.25,-75.75,6.48,.43],[-73.92,-68.35,7.35,.79]
]
const around=(x,z)=>abs(x+86)<39&&abs(z+73)<38
export function terraceSurvey92(plan){
 const plots=plan.plots.filter(p=>around(p.x,p.z)),roads=plan.roads.filter(([x,z])=>around(x,z))
 const trunks=plan.trees.filter(([x,z])=>around(x,z))
 const clear=(x,z,r)=>{
  if(roads.some(([X,Z,R])=>(x-X)**2+(z-Z)**2<(R+r)**2))return false
  for(const p of plots){
   const a=x-p.x,b=z-p.z,c=cos(p.angle),s=sin(p.angle)
   if(abs(a*c+b*s)<p.w*.5+.24+r&&abs(b*c-a*s)<p.d*.5+.24+r)return false
  }
  return true
 }
 const rows=[]
 for(const [x,z,x1,z1,D,style] of courses){
  const L=hypot(x1-x,z1-z),a=atan2(z1-z,x1-x),c=cos(a),s=sin(a)
  const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
  // Check the full return walls as well as the visible course. Do not
  // remove an established trunk to make space for a raised bed.
  const n=ceil(L/.66)
  let free=true
  for(let i=0;i<=n&&free;i++)for(const v of [.12,-D*.5,-D]){
   const [X,Z]=at(L*i/n,v)
   if(!clear(X,Z,.24)||trunks.some(([u,w])=>(X-u)**2+(Z-w)**2<.76**2)){free=false;break}
  }
  if(free)rows.push({x,z,L,D,a,c,s,style,at,n})
 }
 const trees=[]
 for(const q of orchard){
  const [x,z,h,k]=q,r=k>.733?1.13:h*.33
  if(!clear(x,z,r)||trunks.some(([u,v])=>hypot(u-x,v-z)<3.41))continue
  if(rows.some(p=>{
   const dx=x-p.x,dz=z-p.z,u=dx*p.c+dz*p.s,v=dz*p.c-dx*p.s
   return u>-.56&&u<p.L+.56&&v> -p.D-.47&&v<.64
  }))continue
  trunks.push(q);trees.push(q)
 }
 return {rows,trees}
}
// All hard surfaces are part of the existing plaster batch. Trees go
// through the harbour's own canopy, trunk contact and map-shadow passes.
export function terraceGarden92(plan,ground,group,start,face){
 const {rows,trees}=terraceSurvey92(plan),beds=[],r=random(92306621)
 for(const {x,z,L,D,a,c,s,style,at,n} of rows){
  start(x,z,a)
  const point=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
  const sample=(u,v)=>ground(...at(u,v))
  const cap=u=>max(sample(u,0)+.51,sample(u,-D)+.19)
  const foliage=(name,u,y,v,w,h,d,color)=>{
   const [X,Z]=at(u,v)
   beds.push([name,X,y,Z,w,h,d,color,-a+(r()-.5)*.43])
  }
  // Make a sloping prism without separate scene nodes. Its two ends
  // follow the local crowns of the bank rather than a global floor.
  function member(A,B,F,R,H,K,thick,color){
   const roof=[point(A,H,F),point(B,K,F),point(B,K,R),point(A,H,R)]
   const base=roof.map(([X,Y,Z])=>[X,Y-thick,Z])
   face(roof,color);face(base.slice().reverse(),color)
   for(let k=0;k<4;k++){
    const i=(k+1)%4
    face([base[k],base[i],roof[i],roof[k]],color)
   }
  }
  const du=L/n,heights=Array.from({length:n+1},(_,j)=>cap(j*du))
  for(let j=0;j<n;j++){
   const A=j*du,B=(j+1)*du,U=(A+B)*.5,H=heights[j],K=heights[j+1],Y=(H+K)*.5
   const p=(dy,v)=>point(A,H+dy,v),q=(dy,v)=>point(B,K+dy,v)
   const bottom=min(sample(A,0),sample(B,0))-.28
   const a0=point(A,bottom,0),b0=point(B,bottom,0),a1=point(A,bottom,-D),b1=point(B,bottom,-D)
   face([a0,b0,q(-.092,0),p(-.092,0)],style===1?0xbda17e:0xb49c86,6,du,.68)
   face([b1,a1,p(-.074,-D),q(-.074,-D)],0x92745b,6)
   if(!j)face([a1,a0,p(-.092,0),p(-.074,-D)],0xa58a6c,6)
   if(j===n-1)face([b0,b1,q(-.074,-D),q(-.092,0)],0xa58a6c,6)
   face([p(-.092,0),q(-.092,0),q(-.074,-D),p(-.074,-D)],0x685133)
   // Recessed mortar below each cap. The nose casts a narrow shadow.
   face([p(-.19,.012),q(-.19,.012),q(-.093,.012),p(-.093,.012)],0x826c50)
   const color=r()<.32?0xd3b690:r()<.61?0xe3cbab:0xdcbf94
   member(A+.004,B-.004,.08,-.31,H,K,.145,color)
   const [X,Z]=at(U,-(D-.08)*.5)
   parcel(5140+X,4510+Z,du+.002,D+.08,bottom,max(H,K),a)
   // Espalier, flowering beds and clipped herbs have different spacing.
   const vine=style===2,bloom=style===1
   const vigour=.81+.18*cos(U*1.37+x)+.18*r()
   const h=(vine?1.12:bloom?.87:.61)*vigour,v=-D*.57
   if(j%8===5&&!vine)continue
   foliage('Hedge',U,Y-.09,v,.82,h,min(.68,D*.42),
    vine?(j%4?0x576930:0x6f843d):bloom?0x74843b:0x4a672d)
   if(vine){
    foliage('Ivy',U,Y+.58,v-.04,.61,.51,.34,0x677e3c)
   }else if(bloom&&j%5!==2){
    foliage('Blossom',U+.061,Y+h*.46,v+.16,.43,.33,.32,j%4?0xf1ae81:0xffdfb2)
   }
   if(j%6===1||j%6===2){
    foliage('Ivy',U,Y-.036,-.17,.44,.27,.47,0x617139)
    foliage('Ivy',U,Y-.493,.061,.405,.56,.18,0x516532)
   }
  }
  if(style===2){
   const bays=ceil((L-.6)/1.76),step=(L-.6)/bays,v=-D*.614
   for(let j=0;j<=bays;j++){
    const A=.3+j*step,H=cap(A)
    member(A-.054,A+.054,v+.054,v-.054,H+1.27,H+1.27,1.47,0x785738)
    if(j===bays)break
    const B=A+step,K=cap(B)
    for(const h of [.59,1.16])member(A,B,v+.111,v+.049,H+h,K+h,.076,0x936541)
    const [X,Z]=at((A+B)*.5,v)
    parcel(5140+X,4510+Z,step+.105,.23,min(H,K)-.16,max(H,K)+1.27,a)
   }
  }
  // The two western returns tie into a blank gable. Keep the public
  // frontage and any cellar door completely clear if the plan changes.
  if(x< -101){
   for(const house of plan.plots){
    if(house.f>.52||house.x>=x||x-house.x>12||abs(z-house.z)>4)continue
    const C=cos(house.angle),S=sin(house.angle),dot=c*C+s*S
    if(dot<.9)continue
    const end=v=>{
     const [U,V]=at(0,v)
     return (house.w*.5+.043-(U-house.x)*C-(V-house.z)*S)/dot
    }
    const F=-.36,R=-.84,A=end(F),B=end(R)
    if(max(A,B)>-.3||min(A,B)<-2)continue
    const h=heights[0]-.075,k=max(h,sample(B,R)+.203)
    const base=min(sample(A,F),sample(0,F))-.23
    face([point(A,base,F),point(0,base,F),point(0,h,F),point(A,k,F)],0xb6a18a,6)
    face([point(0,base,R),point(B,base,R),point(B,k,R),point(0,h,R)],0xae9277,6)
    face([point(A,k,F),point(0,h,F),point(0,h,R),point(B,k,R)],0xdec199)
    const length=-min(A,B),[X,Z]=at(-length*.5,(F+R)*.5)
    parcel(5140+X,4510+Z,length,F-R,base,k,a)
    break
   }
  }
 }
 for(const [x,z,h,k] of trees){
  const y=ground(x,z)
  block(5140+x,4510+z,k>.733?h*.126:h*.319,y+h*.53,y+h*1.06)
 }
 plan.trees.push(...trees)
 const draw=plantation(group,beds)
 return (x,y,z,quality)=>draw(hypot(x+85,y-40,z+72)*(quality?1:1.3))
}
