import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {leaves} from './canopy.mjs.js'
import {entry52,sentry52,home52,course52,verge52,onLot52} from './bluffs52-plan.mjs.js'
import {scarp52,exposed52} from './bluffs52-scarp.mjs.js'
import {bank52,slate52} from './bluffs52-beds.mjs.js'
const {PI,cos,sin,hypot,abs,max,min,sqrt}=Math
const tau=PI*2
// Ground distances to the real cliff walk and the two atlas routes. The
// sightline is kept open between the turning optic and the western dial.
const paths=[entry52,sentry52.slice(0,2),home52].flatMap(course52)
export const walkWest52=verge52
const spare=(x,z,w)=>hypot(x,z)>19.8+w&&hypot(x-60,z-7)>14.24+w&&walkWest52(x,z)>5.3+w&&
 !onLot52(x,z,w)&&!exposed52(x,z,.6)&&
 !(x< -4&&x> -37-w&&z< -3&&z> -38-w)&&!(x>50&&x<181&&z<16&&z> -81)
function slabs52(o,b,at,r){
 // Flagstones follow the measured ground with a centimetre-high crown.
 // Wider pavers are laid across the door and narrow towards the lookout.
 const slab=(x,z,radius,depth,yaw,c)=>{
  const C=cos(yaw),S=sin(yaw),rise=.011+r()*.026
  const ring=[],rim=[]
  const P=(u,v,d)=>[x+d*(u*C-v*S),z+d*(v*C+u*S)]
  for(const [u,v] of [[-1,-.677],[-.68,-.96],[.726,-.97],[.96,-.77],[.981,.622],[.832,.978],[-.73,.967],[-.959,.79]]){
   let [a,d]=P(radius*u,depth*v,.976+.063*r())
   ring.push(b.pt(a,at(a,d)-.022,d,c,.48))
   ;[a,d]=P(radius*u,depth*v,.846+.064*r())
   rim.push(b.pt(a,at(a,d)+rise,d,c,.88+.174*r()))
  }
  b.band(ring,rim)
  const apex=b.pt(x,at(x,z)+rise+.013,z,c,1.069)
  for(let k=0;k<8;k++)b.idx.push(apex,rim[(k+1)%8],rim[k])
 }
 const rocks=[0xa59277,0x807768,0x9c8c73,0xbda882,0x857967,0x736859]
 for(const [u,v,c,s,L] of paths){
  let d=1.67
  for(let j=0;d<L-.16;j++){
   const k=.42+.719*r()
   const x=u+c*(d+k*.5),z=v+s*(d+k*.5),delta=hypot(x-60,z-7)
   d+=k+.039
   if(hypot(x,z)<2.92||delta<10.9)continue
   const close=delta<20||hypot(x+38,z-38)<6.7
   for(let i=-1;i<=1;i++){
    const offset=i*(close?1.06:.973)+.127*(r()-.5)
    if(!close&&r()<(i?.746:.599))continue
    const width=close?.92+.086*r():.424+r()*.397
    const a=x-s*offset,b0=z+c*offset
    if(hypot(a-60,b0-7)<10.88)continue
    const dir=Math.atan2(s,c)
    slab(a,b0,.484*k,width*.5,dir+.094*(r()-.5),rocks[(j+3*i+6)%6])
   }
  }
 }
 for(let i=0;i<738;i++){
  const [u,v,c,s,L]=paths[i%paths.length],d=r()*L,k=(i%2?-1:1)*(.863+r()*1.88)
  const x=u+d*c-s*k,z=v+d*s+c*k
  if(hypot(x,z)<2.28||hypot(x-60,z-7)<11.1)continue
  const w=.016+r()*.129,H=at(x,z)
  const A=r()*tau,U=.77*w*cos(A),V=.77*w*sin(A)
  const mouth=b.pt(x,H+w*.426,z,rocks[i%6],1.06)
  const poly=[]
  for(let j=0;j<5;j++){
   const a=tau*j/5,u=x+1.61*U*cos(a)-V*sin(a),v=z+U*sin(a)+1.61*V*cos(a)
   poly.push(b.pt(u,at(u,v)-.007,v,rocks[i%6],.663+.287*r()))
  }
  for(let j=0;j<5;j++)b.idx.push(mouth,poly[(j+1)%5],poly[j])
 }
}

function pines52(o,at,r){
 const wood=batch(),b=batch(),uv=[],normals=[]
 function fan(x,y,z,w,h,a,k,c,key){
  const C=cos(a),S=sin(a),R=cos(k),U=sin(k)
  let prior
  for(let j=0;j<3;j++){
   const t=.5*j,p=t-.178
   const row=[]
   for(const s of [-1,1]){
    const R0=R*w*s*.626,v=h*t
    const X=x+w*C*p-R0*S+w*t*.327,Z=z+w*S*p+R0*C
    const H=y+v+w*(.184*sin(PI*t)+.52*U*s)
    row.push(b.pt(X,H,Z,c,(.65+.46*t)*key))
    uv.push(.5+.5*s,t)
    const a=.36*t*C-.267*s*S+.04,d=.36*t*S+.267*s*C
    const n=hypot(a,d,.662)
    normals.push(a/n,.662/n,d/n)
   }
   if(prior)b.band(prior,row,false)
   prior=row
  }
 }
 const canopy=[0x334e3a,0x3f673a,0x497138,0x335743,0x556e38,0x42573b]
 function stem(x,z,h,c,near){
  if(!spare(x,z,1.68+.116*h))return
  const y=at(x,z)
  if(y<169||y>253)return
  const yaw=.23+r()*.662,M=cos(yaw),N=sin(yaw)
  const r0=h*(.029+.01*r())
  const point=(w,u,v=0)=>[x+h*(w*M-v*N),y+u*h,z+h*(w*N+v*M)]
  const trunk=[point(0,-.12),point(-.034,.29),point(.041,.487),point(.236,.581),point(.37,.773)]
  for(let n=1;n<trunk.length;n++)
   wood.beam(trunk[n-1],trunk[n],r0*(1.28-n*.19),0x573d2c,near?7:4,r0*(1.08-n*.19),false)
  if(near){
   for(let j=0;j<5;j++){
    const a=2.399*j+.411*x,u=x+3.46*r0*cos(a),v=z+3.73*r0*sin(a)
    wood.beam(point(-.011,.078),[u,at(u,v)-.061,v],r0*.72,0x4b3829,6,.04)
   }
  }
  o.solid(x,z,r0*1.23,y-.18,y+.51*h)
  for(let j=0;j<(near?7:4);j++){
   const angle=j*2.4+.019*x,f=j/(near?7:4)
   const w=.062+.461*r(),u=.508+.331*f+.041*sin(angle),v=.283*sin(angle)
   const A=point(w,u,v),B=point(.074+.77*w,u-.112,v*.69)
   wood.beam(trunk[f<.362?1:2],B,h*.016,0x5c4130,near?5:3,h*.008,false)
   wood.beam(B,A,h*.008,0x473627,near?4:3,h*.004,false)
   const count=near?13:6
   for(let k=0;k<count;k++){
    const a=k*2.399+angle,U=(.23+.194*r())*h
    fan(A[0]+.11*h*cos(a),A[1]+h*.064*sin(a*3.374),A[2]+.108*h*sin(a),U,
     U*(.023+.366*r()),a,sin(k*2.331)*.623,c,.92+.113*r())
   }
  }
 }
 for(const [x,z,h] of [[-42,16,7],[-46,11,8],[-52,12,8.86],[-42,7,7.7],[-35,-7,6.2],[-34,-13,9.2],
 [22,-15,8.5],[29,-11,10.3],[18,-23,7.2],[35,-8,6.37],[41,-14,6.71],[71,23,5.8],[78,26,5.3],
 [25,30,4.6],[19,33,4.71],[-9,37,3.9],[-4,35,4.6],[124,19.8,7.1],[129,24,6.3]])stem(x,z,h,canopy[Math.floor(r()*6)],true)
 // Split the distant ridge into wind-swept sections, leaving the two
 // principal inland trails readable from the aerial arrival.
 for(const [x,z,w,d,n] of [[-125,-89,44,19,26],[-86,-8,32,17,21],[-179,-91,68,38,29],
  [152,-119,76,25,28],[197,-38,34,40,23],[32,-157,111,38,31],[-169,9,66,28,32],[-266,-24,61,36,20],
  [48,-69,24,12,12],[95,-86,40,11,12],[144,-86,28,9,11],[26,-28,14,11,9]]){
  for(let i=0;i<n;i++){
   const a=2.399*i,s=sqrt((i+.3)/n),u=x+cos(a)*s*w,v=z+sin(a)*s*d
   stem(u,v,6.7+9.46*r(),canopy[i%6],false)
  }
 }
 const brush=leaves('Fir').clone(),clock={value:0}
 brush.customProgramCacheKey=()=> 'spruces-gale52'
 brush.onBeforeCompile=s=>{
  s.uniforms.breeze52=clock
  s.vertexShader='uniform float breeze52;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float beat52=sin(position.x*.374+position.z*.236-1.937*breeze52);
   transformed.xz+=uv.y*uv.y*vec2(.133,.054)*beat52;`)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   if(!gl_FrontFacing)normal=-normal;
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.113,.151,.082);`)
 }
 const crowns=b.attach(o.frame,brush,'東岬・背風赤松',true)
 o.motions.push((age,t)=>{if(crowns.visible)clock.value=t})
 const g=crowns.geometry
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 const roots=wood.attach(o.frame,o.mat.rock,'東岬・松根與風折枝',true)
 o.plans.push((d,q)=>{
  crowns.visible=roots.visible=d<(q?812:617)**2
  crowns.castShadow=roots.castShadow=d<129**2
 })
}

export function highWalk52(o){
 const at=o.y,near=batch(),r=random(8162819),bank=bank52(o.frame,at,816388,'東岬・拂路花穗')
 const shelf=batch()
 scarp52(o,shelf)
 const beds=[
  [-47,11,3.1,2.71,1.31],[-49,8,3.38,2.8,1.84],[32,-7,4.2,4.7,1.55],[23,-16,3.2,4.1,1.7],
  [26,35,4.1,2.14,.91],[70,30,3.37,3.4,1.43],[107,28,5.87,3.3,2.1],
  [132,31,7.21,4.14,2.38],[97,22,5.76,4.12,2.42],[-8,38,4.66,3.22,1.39]
 ]
 for(const [x,z,w,d,h] of beds){
  if(!spare(x,z,max(w,d)))continue
  const c=r()>.36?0x857c65:0x746f5f,a=.518+.45*sin(.03*x)
  const y=at(x,z)
  slate52(shelf,at,x,z,w,d,h,a,c,r)
  o.solid(x,z,min(w,d)*.857,y-1.9,y+h*.75)
  for(let j=0;j<7;j++){
   const k=.081+.371*r(),A=j*2.399
   const u=x+.96*w*cos(A),v=z+.911*d*sin(A)
   if(!spare(u,v,k*w))continue
   const H=h*k,X=k*w,Z=k*d,base=at(u,v)
   slate52(shelf,at,u,v,X,Z,H,a+.31*r(),j%3?c:0x796e57,r,X>1.4)
   if(H>1.06)o.solid(u,v,min(X,Z)*.831,base-2,base+H*.79)
  }
 }
 slabs52(o,near,at,r)
 for(let j=0;j<269;j++){
  const a=2.399*j,dist=1.9+5.3*r()
  const [u,v,c,s,L]=paths[j%paths.length],d=r()*L,k=(j%2?-1:1)*dist
  const x=u+c*d-s*k,z=v+s*d+c*k
  for(let i=0;i<7;i++){
   const reach=.33+r()*1.96,A=a+i*2.399
   const X=x+cos(A)*reach,Z=z+sin(A)*reach
   if(onLot52(X,Z,.55)||exposed52(X,Z)||hypot(X,Z)<5.84||hypot(X-60,Z-7)<11.59||walkWest52(X,Z)<1.68||hypot(X+38,Z-38)<3.41)continue
   if(at(X,Z)<187.5)continue
   bank.tuft(X,Z,.183+r()*.252,.231+.293*r(),i===2&&j%4===0,j%5===0)
  }
 }
 const detail=near.attach(o.frame,o.mat.rock,'東岬・海風磨平的踏石',false)
 const knobs=shelf.attach(o.frame,o.mat.rock,'岬角・風化岩脊',true)
 const sway=bank.finish()
 let distance=0,premium=true
 o.plans.push((d,q)=>{
  detail.visible=d<(q?184:142)**2;knobs.visible=d<(q?857:657)**2
  knobs.castShadow=d<151**2
  distance=sqrt(d);premium=q
  if(distance>=990)sway(distance,0,q)
 })
 o.motions.push((age,t)=>sway(distance,t,premium))
 pines52(o,at,random(114408))
}
