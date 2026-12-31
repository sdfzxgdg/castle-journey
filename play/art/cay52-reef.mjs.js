import {batch,cos,sin,random,hypot,min,max,abs,mix,clamp01} from '../sculpt.mjs.js'
// Emergent reef follows the long drift bars, split into separate beds by
// wave-cut breaches. Local x,z, half-breadth, exposed crest in metres.
// Every rib has its own buried foot and a smaller, inset upper contact.
const reef=[
 [[-232,2,5,1.7],[-231,-15,13,5.8],[-222,-32,16,8.76],[-229,-49,10,5.32],[-215,-64,6,1.93]],
 [[-215,-68,4,1.4],[-215,-85,13,5.41],[-206,-101,9,6.3],[-195,-114,11,4.6],[-191,-125,5,1.45]],
 [[-193,-114,3,1.2],[-184,-122,7.4,4.4],[-171,-133,9,6.7],[-164,-146,5.2,2.74],[-158,-151,2.8,.43]],
 [[-146,-60,2.4,.96],[-140,-71,5.56,2.48],[-145,-82,4.16,1.53],[-139,-88,2,.14]],
 [[-59,-217,3,1.1],[-46,-217,10.72,4.59],[-30,-224,11,6.47],[-14,-221,11.71,9.98],[-5,-218,6.36,5.9],[4,-208,3,.91]],
 [[0,-204,1.2,.38],[11,-207,5.8,2.31],[16,-201,4,2.82],[21,-194,1.6,.55]],
 [[211,17,6,4.22],[224,-14,14.1,10.51],[213,-31,18,16.31],[204,-54,12.35,11.8],[206,-68,6,3.71]],
 [[198,-71,4,2.83],[189,-83,10,8.58],[190,-99,14.81,11.43],[176,-119,14.67,8.54],[163,-129,7.39,4.33]],
 [[185,-111,3.8,2],[180,-138,8.08,5.8],[153,-157,7.3,3.54],[130,-163,2,.77]],
 [[165,-105,2,1.2],[157,-115,4.27,2.57],[147,-136,2.09,.33]],
 [[133,-63,2.3,1.9],[122,-61,4.68,2.31],[113,-68,3.66,1.61],[105,-74,2.04,.78]]
]
// Resistant ribs on the windward face of the island. Coordinates are
// surveyed relative to the deformed ground, unlike the charted reef.
const backbone=[
 [[-195,116,2.9,1.01],[-169,126,9.52,9.6],[-152,121,8.33,12.2],[-126,131,5.72,5.83],[-113,132,4.23,1.19]],
 [[-154,146,2,2],[-120,149,9.41,7.53],[-88,158,8.32,16.2],[-66,159,3.71,2.31]],
 [[-9,106,2.23,1.14],[18,107,5.49,4.21],[43,121,8.43,9.21],[61,136,4.41,1.35]],
 [[89,165,4.61,1.63],[126,150,11.1,11.09],[145,152,8.04,14.8],[163,137,8.52,10.22],[174,121,2,2]],
 [[145,119,3,1.77],[170,98,10.1,8.3],[182,92,7.35,12.52],[211,81,5.83,4.7],[231,76,2.78,1.91]]
]
function cross(samples,i,t){
 const A=samples[i],B=samples[i+1],P=samples[i-1]||A,N=samples[i+2]||B
 return A.map((v,j)=>mix(v,B[j],t)+.383*t*(1-t)*((1-t)*(2*v-P[j]-B[j])+t*(v-2*B[j]+N[j])))
}
function rib(o,b,lo,trace,r,mountain){
 let length=0,last=null
 const salt=r()*11
 for(let j=0;j<trace.length-1;j++){
  const a=trace[j],q=trace[j+1],n=Math.ceil(hypot(q[0]-a[0],q[1]-a[1])/(mountain?3.43:2.09))
  for(let k=j?1:0;k<=n;k++){
   const t=k/n,A=cross(trace,j,t-.08),C=cross(trace,j,t+.08)
   const [x,z,w,h]=cross(trace,j,t)
   const dx=C[0]-A[0],dz=C[1]-A[1],L=hypot(dx,dz),u=dz/L,v=-dx/L
   if(last)length+=hypot(x-last.x,z-last.z)
   const fault=.13*cos(length*.591+salt)+.174*sin(.289*length-salt)+.068*sin(length*1.48+salt)
   const spread=w*(.974+.11*fault+.077*(r()-.5)),base=o.y(x,z)
   const top=max(base+.52,(mountain?base:0)+h*(1+fault)+min(1,h*.14)*(r()-.5)*1.46)
   const root=min(base-.38,mountain?base-2.5:-.86)
   const col=mountain?0x887957:k%8===0?0xb59872:0xc5a782
   const bright=.86+.19*r()+.038*sin(x*.19)
   const row=[]
   for(const s of [-1,1]){
    const w0=spread*(1.013+.124*cos(length*.335+salt+s)+.046*(r()-.5))
    const lip=max(root+.14,min(top-.31,mountain?base+.18:1.02+.27*fault))
    const shelf=top*.43+lip*.57,cap=top*.87+lip*.13
    const edge=(frac,y,c,k)=>{
     const X=x+u*w0*s*frac,Z=z+v*w0*s*frac
     return [X,y,Z,c,k*bright]
    }
    // Dark notches are worn below the fossil cap; at low water the
    // discontinuous shelves meet wetter gravel and the outer reef.
    const P=edge(1.012,0,0x4c5044,.764)
    P[1]=min(root,o.y(P[0],P[2])-.851,base-1.53)
    const R=[P,edge(1.02,mix(root,lip,.28),0x516154,.78),
     edge(.951,mix(root,lip,.701),mountain?0x695e49:0x816751,.726),
     edge(.885,lip-.123,0x685741,.647),edge(1.016,lip,0x927455,.971),
     edge(.921,shelf-.076,col,.954),edge(.797,shelf,0x634e3b,.797),
     edge(.886,shelf+.125,col,.936),edge(.68,cap,col,1.139),
     edge(.45+.14*sin(.124*length+s),top-.143,top>6?0x828143:0xc6ab87,.961)]
    if(s<0)row.push(...R);else row.push(...R.reverse())
   }
   const face=row.map(p=>b.pt(...p)),outline=[0,4,8,9,10,11,15,19].map(i=>lo.pt(...row[i]))
   if(last){
    b.band(last.face,face,false)
    lo.band(last.outline,outline,false)
    const l=hypot(x-last.x,z-last.z),a=Math.atan2(z-last.z,x-last.x)
    const midX=.5*(last.x+x),midZ=.5*(last.z+z),W=(spread+last.spread)*.5,H=max(last.top,top)
    const floor=min(root,last.root),knee=floor+(H-floor)*.64
    o.lot(midX,midZ,l+.49,W*1.879,floor-1.17,knee,a)
    o.lot(midX,midZ,l+.413,W*1.29,knee-.21,H+.026,a)
   }
   if(!last||j===trace.length-2&&k===n){
    for(const [mesh,list] of [[b,face],[lo,outline]]){
     const ctr=mesh.pt(x,(top+root)*.5,z,col,.868)
     for(let k=1;k<list.length;k++)mesh.idx.push(ctr,list[k-1],list[k])
     mesh.idx.push(ctr,list.at(-1),list[0])
    }
   }
   if(h>4.21&&r()<.284){
    const a=r()*6.28,d=min(spread*.39,.82+1.64*r())
    o.plants.push(['Hedge',x,top-.56*d,z,d*1.52,d*.776,d*1.32,r()<.46?0x506835:0x778144,a])
   }
   last={x,z,top,root,face,outline,spread}
  }
 }
}
export function reefRibs52(o){
 const b=batch(),lo=batch(),r=random(12736),wind=random(42837)
 for(const points of reef)rib(o,b,lo,points,r,false)
 for(const points of backbone)rib(o,b,lo,points,r,true)
 const ledge=o.part(b,'潟湖・礁脊與山脊',o.mat.rock)
 const fine=ledge.geometry,coarse=lo.geometry()
 o.plans.push((d,q)=>{
  ledge.geometry=d<(q?646:453)**2?fine:coarse
  ledge.castShadow=d<319**2
 })
 // Seed the back slope in clumps with an open saddle, avoiding near
 // shelters and the beach. No extra scene node per crown.
 for(const [x,z,w,d,n] of [[-191,83,61,45,18],[-88,99,41,54,16],[-14,189,68,64,18],
 [47,95,59,52,14],[102,108,44,44,19],[181,165,88,68,28],[216,56,59,43,13],[90,204,97,61,34]]){
  for(let j=0;j<n;j++){
   const X=x+w*(wind()-.5),Z=z+d*(wind()-.5),y=o.y(X,Z)
   if(y<7||Z<59||abs(o.y(X+3,Z)-o.y(X-3,Z))>5.7||abs(o.y(X,Z-3)-o.y(X,Z+3))>5.7)continue
   const s=2.21+wind()*5.21,c=wind()<.58?0x3b5f38:0x687a34
   o.plants.push([j%2?'Oak0':'Oak1',X,y-.238,Z,s*1.41,s*1.79,s*1.21,c,wind()*6.28,.062,.19*wind()-.061])
   o.solid(X,Z,s*.058,y-.45,y+s*1.21)
   o.mark(X,Z,s*.94,s*1.14,.54)
  }
 }
}
