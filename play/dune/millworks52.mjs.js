// Five low mills. Scale comes from the surveyed foundations. Hub heights,
// blade reach and sectors below share a single frame with the parcels.
import * as T from '../vendor/three.module.min.js'
import {batch,tau} from '../sculpt.mjs.js'
import {block,parcel} from '../atlas.mjs.js'
import {lowerMills,X,Z} from './village-plan.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {finishSurface} from '../art/weathering.mjs.js'
const {sin,cos,PI,sqrt,abs,hypot,min,max}=Math
const oak=0x67402a,oil=0x482d23,beam=0x855437,iron=0x3e3a32,lime=0xe2bd81,earth=0x956745
const homes=[
 // yaw, hub, sail length, blades, slate, skin, stripe, neck, turning rate
 [.77,17.89,10.57,6,0x32675f,0xdbad74,0x37655e,.96,.336],
 [.48,16.27,10.59,6,0x795033,0xc08b56,0xb24929,1.12,.263],
 [.267,15.66,9.63,5,0x47675c,0xe4b980,0x9c492d,.84,.381],
 [.62,18.24,10.939,6,0x465856,0xb88955,0x375650,.91,.309],
 [.81,15.45,9.911,5,0x7b5544,0xd1a075,0x466c64,1.17,.318]
]
export const lowFrames52=lowerMills.map(([x,z,k],id)=>{
 const [a,h,r,n,roof,color,band,neck,rate]=homes[id],c=cos(a),s=sin(a),v=7.273
 const place=(u,w)=>[x+k*(u*c+w*s),z+k*(w*c-u*s)]
 return {x,z,k,id,a,h,r,n,roof,color,band,neck,rate,v,place}
})
// Apertures set one bay at a time. Continuous inner wall behind deep
// shutter reveals; buttresses flare at ground, not at the upper sill.
function tower(M,H,solid,wood,fine,cloth){
 const {x,z,k,id,a,h,color,roof,neck,v,place}=M,y=H(x,z)
 const shaft=t=>6.09-(1.46+.55*neck)*min(1,max(0,t/(h+.1)))**.714
 const P=(theta,d,u)=>[x+d*k*sin(theta),y+u*k,z+d*k*cos(theta)]
 const F=(u,t,w)=>{const [i,j]=place(u,w);return [i,y+k*t,j]}
 const land=(theta,d)=>{const [u,_,w]=P(theta,d,0);return (H(u,w)-y)/k}
 const lattice=(b,theta,d,t,w,height,depth,tone)=>b.box(...P(theta,d,t),w*k,height*k,depth*k,tone,theta)
 const ring=(t,D,f,E,c,N=29)=>{
  for(let i=0;i<N;i++){
   const A=a+tau*i/N,B=a+tau*(i+1)/N
   solid.quad(P(A,D,t),P(B,D,t),P(B,E,f),P(A,E,f),c,.913+.071*cos(3.018*i+.22*id))
  }
 }
 const levels=[[-3,6.37,earth],[.633,6.212,0x976948],[.775,6.227,lime],[.817,shaft(.817),color],
  [3.31,shaft(3.31),color],[3.344,shaft(3.31)+.076,0xb08255],[3.59,shaft(3.59)+.075,0xb58a59],
  [3.65,shaft(3.65),color],[h-6.18,shaft(h-6.18),color],[h-5.939,shaft(h-6.18),beam],
  [h-5.782,shaft(h-6.18),0xeaad64],[h+.76,shaft(h+.76),color],[h+1.493,shaft(h+.76),0xca975e],
  [h+1.594,4.31,oil],[h+1.823,4.39,oak],[h+2.037,4.48,0xd99f55]]
 for(let i=1;i<levels.length;i++){
  const [t,d]=levels[i-1],[u,e,tone]=levels[i]
  ring(t,d,u,e,tone)
 }
 // The upper chamber is enclosed beneath the roof. A small turned
 // copper fleche and split coping reflect what this station produces.
 const tip=3.97*neck
 const edge=[[0,4.83],[.127,4.16],[.512,2.24],[.935,.728],[1,.413]]
 for(let j=1;j<edge.length;j++){
  const [t,d]=edge[j-1],[u,e]=edge[j]
  ring(h+2.036+tip*t,d,h+2.036+tip*u,e,j===1?0x73502e:roof,26)
  for(let i=0;i<13;i++){
   const A=a+tau*i/13
   wood.beam(P(A,d,h+2.04+tip*t),P(A,e,h+2.04+tip*u),k*.056,id%2?0x7d5738:0x386358,5,k*.039,false)
  }
 }
 const crown=h+2.06+tip
 wood.beam(P(0,0,crown-.42),P(0,0,crown+.349),k*.572,roof,10,k*.244)
 wood.beam(P(0,0,crown),P(0,0,crown+2.42),k*.093,oil,7)
 for(let j=0;j<9;j++){
  const flag=(u,w)=>F(.057*sin(7*u),crown+2.36-.361*u-w*(.693-.351*u)+.088*cos(9*u),2.884*u)
  cloth.quad(flag(j/9,0),flag(j/9,1),flag((j+1)/9,1),flag((j+1)/9,0),j===2?0xf5d99e:M.band)
 }
 const deck=h-5.832
 for(let i=0;i<24;i++){
  const A=a+tau*i/24,B=A+tau/24,D=5.732+(id%2)*.213
  if(id!==2&&id!==4||i<7||i>17){
   wood.quad(P(A,4.223,deck),P(A,D,deck),P(B,D,deck),P(B,4.223,deck),i%4?beam:oak)
   wood.beam(P(A,D,deck-.098),P(B,D,deck-.098),.115*k,oil,5)
   wood.beam(P(A,D-.165,deck-.14),P(A,shaft(deck-1.94)-.138,deck-1.94),.12*k,oak,5)
   wood.beam(P(A,D-.08,deck-.16),P(A,D-.08,deck+.731),.052*k,oak,5)
   wood.beam(P(A,D-.08,deck+.694),P(B,D-.08,deck+.694),.047*k,beam,5)
  }
 }
 const n=id===1?11:id===0?10:9
 for(let i=0;i<n;i++){
  const A=i*tau/n+a,B=A+.5*tau/n
  const wide=.096+(i%2)*.019,y0=min(land(B,6.283),-.411),y1=2.387+.356*cos(i*2+id)
  for(let side of [-1,1]){
   const L=P(B+wide*side,6.319,y0),top=P(B+wide*side*.73,5.991,y1)
   solid.quad(L,top,P(B+.72*wide*side,5.362,y1),P(B+wide*side,5.85,y0),earth)
  }
  solid.quad(P(B-wide,6.319,y0),P(B+wide,6.319,y0),P(B+wide*.73,5.991,y1),P(B-wide*.73,5.991,y1),0xb98559)
  lattice(solid,B,5.812,y1,.989,.117,.739,lime)
  const door=i===0||i===n-3
  for(const t of [door?1.076:1.955,5.86,deck+1.849]){
   if(t<3&&!door&&i%3!==1||t>deck&&i%2===0)continue
   const D=shaft(t)+.049,r=door&&t<2?.875:.381,o=door&&t<2?.977:.468
   lattice(wood,A,D,t,2*r,2*o,.243,door&&t<2?0x4e3324:0x313835)
   lattice(solid,A,D+.14,t-o,2*r+.427,.184,.538,lime)
   for(const s of [-1,1]){
    const u=A+s*(r+.077)/D
    lattice(wood,u,D+.094,t,.149,2*o+.153,.236,oak)
    if(!door&&t<deck&&i%3===1)lattice(wood,u+s*.062,D+.196,t,.373,2*o+.057,.096,M.band)
   }
   if(door&&t<2){
    for(let j=-3;j<=3;j++)lattice(fine,A+j*.237/D,D+.137,t,.082,1.953,.184,beam)
    for(let s of [-1,1])lattice(fine,A,D+.249,t+.539*s,1.659,.116,.113,iron)
   }else{
    lattice(fine,A,D+.193,t,.066,.996,.119,beam)
    lattice(fine,A,D+.181,t+.072,2*r,.081,.098,oak)
   }
   const top=(q,l,w)=>P(A+l*cos(q)/D,D+w,t+o+l*sin(q))
   for(let j=0;j<7;j++){
    const p=PI*j/7,q=p+PI/7
    wood.idx.push(...[top(p,0,.156),top(p,r,.156),top(q,r,.156)].map(v=>wood.pt(...v,0x312825)))
    solid.quad(top(p,r,.23),top(p,r+.125,.26),top(q,r+.125,.26),top(q,r,.23),j%4?lime:0xd19962)
   }
  }
 }
 // Axle, bearing and tie braces. The sweep is in a thin plane ahead
 // of the gallery. Do not turn its radius into a tower-sized cylinder.
 wood.beam(F(0,h,3.14),F(0,h,v),k*.461,oak,10)
 for(const s of [-1,1])wood.beam(F(.866*s,h-1.482,3.73),F(.123*s,h-.347,5.8),.131*k,oak,6)
 for(let j=0;j<3;j++)wood.beam(F(0,h,4.24+.333*j),F(0,h,4.39+.333*j),k*.707,iron,10)
 for(const [lo,hi,r] of [[-3,3.55,6.284],[3.55,deck-1.11,5.661],[deck-1.11,deck+.751,5.942],[deck+.751,h+2.052,4.825],[crown-.17,crown+.36,.591],[crown+.36,crown+2.47,.212]])block(X+x,Z+z,k*r,y+lo*k,y+hi*k)
 for(let j=1;j<edge.length;j++){
  const [t,d]=edge[j-1],[u,e]=edge[j],count=3
  for(let i=0;i<count;i++){
   const q=i/count,base=h+2.036+tip*(t+(u-t)*q)
   block(X+x,Z+z,k*(.078+d+(e-d)*q),y+base*k,y+k*(base+tip*(u-t)/count))
  }
 }
 const [U,V]=place(0,v)
 for(const [u,w,f,g,l,t] of [[0,5.678,h-.817,h+.813,1.97,3.49],[0,v+.278,h-.991,h+.991,2.012,1.88]]){
  const [i,j]=place(u,w)
  parcel(X+i,Z+j,l*k,t*k,y+f*k,y+g*k,-a)
 }
 // Rotating sail envelope. Blade coordinates are in multiples of k.
 const R=M.r+.169
 for(let i=-9;i<9;i++){
  const h0=R*i/9,h1=h0+R/9,q=min(abs(h0),abs(h1)),width=2*sqrt(max(0,R*R-q*q))
  parcel(X+U,Z+V,width*k,1.357*k,y+(h+h0)*k,y+(h+h1)*k,-a)
 }
}


// Spar and cloth are rigged in spindle space. Reef lengths, pitch and
// radial stays differ, but every outer corner stays inside the same sweep.
function rig(parent,M,H,material){
 const {x,z,k,id,a,h,r,n,band,v,place,rate}=M,b=batch()
 const [u,w]=place(0,v)
 for(let i=0;i<n;i++){
  const A=i*tau/n,c=cos(A),s=sin(A),P=(q,d,t=0)=>[c*q+s*d,c*d-s*q,t]
  const ivory=[0xfbe2b4,0xe2cca4,0xe6d4ae,0xf1e7ca][(i+id)%4]
  const K=2.274+.172*cos(i*4.42+id),breadth=id===0?2.364:id===2?2.518:1.914
  const tip=(t,v)=>{
   const span=K+t*(r-.18-K),lift=v*(1.222-1.672*t)
   const x=breadth*v*(.657+.343*t)
   return P(x,span+lift,.321*sin(PI*v)*(.546+.48*t)+.17*v+.039*sin(PI*t))
  }
  b.beam(P(0,.223),P(0,r-.014),.184,oak,8,.083)
  b.beam(P(0,.616),P(-.489,r*.646),.082,beam,5,.034)
  b.beam(P(0,.616),tip(.26,1),.052,oil,5,.032)
  b.beam(tip(0,1),tip(1,1),.088,beam,6,.046)
  for(let j=0;j<9;j++){
   const f=j/9,g=(j+1)/9,ink=j===7||j===2&&id===1?band:ivory
   for(let l=0;l<5;l++)b.quad(tip(f,l/5),tip(f,(l+1)/5),tip(g,(l+1)/5),tip(g,l/5),ink,.925+.089*cos(1.32*l+.381*j))
   if(j%2===0)for(let p=0;p<2;p++)b.beam(tip(f,p*.5),tip(f,p*.5+.5),.038,beam,4,.028,false)
   if(j===3&&(id+i)%4===1)b.quad(tip(f+.006,.296),tip(f+.025,.67),tip(g+.026,.71),tip(g,.32),0xdabb92)
  }
  b.beam(tip(1,0),tip(1,1),.048,oil,5)
  const next=(i+1)*tau/n
  b.beam(P(0,1.763,-.081),[1.763*sin(next),1.763*cos(next),-.081],.072,beam,6)
  b.beam(P(.021,.433,.21),P(.069,1.438,.189),.138,oil,7,.084)
 }
 for(const [z,v,r,s,col]of [[-.635,-.344,.744,.778,iron],[-.383,.455,.614,.678,beam],[.415,.633,.751,.631,iron],[.621,.997,.489,.263,0xb88341]]){
  b.beam([0,0,z],[0,0,v],r,col,11,s)
 }
 for(let i=0;i<8;i++){
  const t=i*PI/4,x=.556*sin(t),y=.556*cos(t)
  b.beam([x,y,.468],[x,y,.687],.061,0xc59249,5)
 }
 const mesh=b.attach(parent,material,'潮風磨坊・帆輪'+id,true)
 mesh.rotation.order='YXZ';mesh.rotation.y=a
 mesh.position.set(u,H(x,z)+h*k,w);mesh.scale.setScalar(k)
 mesh.rotation.z=.81+id*1.43
 let prev=0,speed=rate
 return (t,d)=>{
  const dt=min(.25,max(0,t-prev));prev=t
  // Windward mills gather speed before those sheltered by the slope.
  const flow=min(1.52,max(.21,daylight.wind))*(1+.161*sin(.378*t-x*.019-z*.031)+.052*sin(1.817*t-.045*x))
  speed+=(rate*flow-speed)*(1-Math.exp(-dt/(1.44+.36*k)))
  mesh.rotation.z-=speed*dt
  mesh.castShadow=d<223
 }
}
export function millworks52(parent,H){
 const solid=batch(),wood=batch(),fine=batch(),cloth=batch()
 const masonry=finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'rock')
 const painted=finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'town')
 const linen=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const district=new T.Group();district.name='風車谷';parent.add(district)
 const clocks=lowFrames52.map(m=>{
  tower(m,H,solid,wood,fine,cloth)
  return rig(district,m,H,linen)
 })
 const shell=solid.attach(district,masonry,'潮風磨坊・灰泥拱券與塔座',true)
 const frame=wood.attach(district,painted,'潮風磨坊・軸承與雙層挑廊',true)
 const locks=fine.attach(district,painted,'潮風磨坊・百葉和鋸口')
 const pennants=cloth.attach(district,linen,'潮風磨坊・谷風旗')
 return (t,d)=>{
  district.visible=d<2175
  if(!district.visible)return
  shell.castShadow=frame.castShadow=d<218
  locks.visible=d<197;pennants.visible=d<479
  for(const tick of clocks)tick(t,d)
 }
}
