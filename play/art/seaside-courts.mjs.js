// Ornamental gardens have individual support wires and leaves radiating
// towards the light. The upper section belongs to a house, not a floating
// wall decal. Stop each vine short of the next door or shutter.
import {keeperSites} from './keeper-sites.mjs.js'
import {quays} from './harbour-edge.mjs.js'
import {plantation} from './canopy.mjs.js'
import {batch,random,shade} from '../sculpt.mjs.js'
const {abs,sin,cos,hypot,min,max}=Math
const tau=2*Math.PI
export function shelterGarden(T,parent,plan,ground){
 const r=random(3492528),beds=[],wires=batch(),tops=batch()
 function leaves(x,y,z,w,h,k,blossom=false){
  const weight=k??r(),pink=weight<.428?0xf3b7af:weight>.704?0xff8454:0xfbdee0
  beds.push([blossom?'Blossom':'Hedge',x,y,z,w,h,(.693+r()*.35)*w,blossom?pink:weight>.539?0x6b8a46:0x5e702d,r()*tau])
 }
 // A thin line of fruit trees and wild laurels around the two yards.
 const sites=[[-162,207],[-165,206],[-171,205],[-144,190],[-143,191],[-141,185],[-145,200],[-154,198],[-170,189],[-167,186],[-149,172],[-152,164],
 [150,159],[140,157],[149,164],[152,158],[141,151],[143,149],[141,141],[159,137],[155,133],[152,135],[150,117],[161,109],[181,132]]
 for(const q of quays){
  for(let j=2;j<q.length-5;j+=3+Math.floor(r()*6)){
   const p=q[j],A=p.z-8.9-4.8*r()
   if(abs(p.x+200)<22)continue
   sites.push([p.x,A])
  }
 }
 const wall=keeperSites.concat(plan.plots.filter(({x,z})=>abs(x)<337&&z>70).map(({x,z,w,d})=>[x,z,w,d]))
 for(const [x,z] of sites){
  for(let j=0;j<6;j++){
   const a=j*2.031+r()*.73,l=.36+.484*j
   const u=x+l*sin(a),v=z+l*cos(a),y=ground(u,v)
   if(y<2.25||wall.some(([X,Z,W,D])=>abs(X-u)<.5*W+.98&&abs(Z-v)<.5*D+.79))continue
   if(plan.roads.some(([X,Z,R])=>abs(u-X)<R&&abs(v-Z)<R&&hypot(u-X,v-Z)<.598*R))continue
   const w=.383+r()*.748,h=w*(.69+.63*r())
   leaves(u,y-.14,v,w,h)
   if(j%3)leaves(u,y+.391*h,v,.674*w,.627*h,r(),true)
   if(j===0||j>3)for(let i=0;i<3;i++){
    const U=u+r()*1.07-.6,V=v+r()*1.12-.48
    const f=.146+.309*r(),H=ground(U,V)
    if(H>2.3)tops.ell(U,H-.071,V,f,.47*f,.87*f,shade(0xa9855e,.71+.318*r()),7,4,r()*3.14,.318)
   }
  }
 }
 for(const p of plan.plots){
  if(p.old||abs(p.x)>267||p.z< -183||r()>.59)continue
  const {x,z,w,d,n,angle}=p,dir=sin(angle),c=cos(angle)
  const side=(z>84&&abs(x)>71)?1:-p.side
  const y=ground(x,z),k=r()
  if(n<2||w<7.7)continue
  const local=(u,j,v)=>[x+c*u-dir*v,y+j,z+dir*u+c*v]
  const length=w*(.153+.287*r()),u0=(p.t>.5?-1:1)*(.462*w-length*.5)
  const start=side*(d*.5+.28)
  const N=Math.max(5,Math.floor(length/.59))
  let last
  for(let j=0;j<=N;j++){
   const t=j/N,u=u0+length*(t-.5)
   const h=3.541+.264*cos(t*6.281)+.064*sin(21*t)
   const a=local(u,h,start)
   if(last)wires.beam(last,a,.026,0x644632,4)
   const width=.326+r()*.251
   if(j%2===0)leaves(a[0],a[1]-.18,a[2],width,width*1.46)
   if(r()>.47)leaves(a[0],a[1]+.027,a[2],width*.85,.439,k,true)
   last=a
  }
  const u=u0+length*(k>.5?.47:-.47)
  const b=local(u,3.687,start)
  let lastP=b
  for(let j=1;j<=5;j++){
   const p=local(u+.132*sin(j*1.61),3.68-j*.453,start)
   wires.beam(lastP,p,.054,0x584337,5)
   if(r()>.407)leaves(p[0],p[1],p[2],.384,.631)
   lastP=p
  }
 }
 const greens=plantation(parent,beds)
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const wire=wires.attach(parent,mat,'坡城・廊下蔓枝')
 const chips=tops.attach(parent,mat,'坡城・灌木根石')
 return(x,y,z,quality)=>{
  const d=hypot(x,y-32,z-49)
  greens(max(0,d*(quality?1:1.27)-63))
  wire.visible=d<(quality?424:269);chips.visible=d<(quality?511:379)
 }
}
