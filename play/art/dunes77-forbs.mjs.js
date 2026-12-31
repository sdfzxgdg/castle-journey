// Cereal volunteers on the threshing floor, then salt-tolerant tufts in
// the arroyo and pale flowering pads on the spring's limestone shelves.
import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,tau,abs,max,min,hypot} from '../sculpt.mjs.js'
import {tending77} from './dunes77-court.mjs.js'
import {inFlight,onPlot} from '../dune/village-plan.mjs.js'
import {dryLane,cutPath} from '../ore-topology.mjs.js'
import {gate} from './dunes77-soil.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sqrt}=Math
const wet=[0x657932,0x7e9438,0x9fac42,0x758732,0xb1ae54]
const dry=[0x726332,0x8b7831,0x99833c,0xc6ab61,0x95a069]
const salt=[0x697855,0x53683c,0x81904c,0x768449,0x9f965a]
const amber=[0xc19751,0xffdf8b,0xc9ab58,0xd99d42]
const wilt=(c,i)=>c[i%c.length]
const pick=(palette,r)=>wilt(palette,Math.floor(r()*palette.length))

// The lower blade is folded to catch light from either bank. Wind at
// the boot stays at zero. The free tip can bend across the midrib.
function leaf(b,u,v,y,a,w,h,len,color,dry){
 const S=sin(a),C=cos(a)
 const P=(t,s)=>{
  const e=len*t*(.27+.7*t),D=w*s*(.12+sin(t*3.034))
  return [u+C*e-S*D+.17*h*t*t,y+h*t*(1.834-(dry?.919:1.33)*t)-.018-.33*abs(D),v+S*e+C*D]
 }
 const start=P(0,0),tip=P(1,0),fold=P(.42,0),bow=P(.77,0)
 for(const d of [-1,1]){
  const front=P(.42,d),back=P(.77,d*.799)
  b.quad(start,front,back,fold,color,.762+d*.089)
  b.quad(fold,back,tip,bow,color,1.06+d*.102)
 }
}
function grain(b,x,z,y,h,a,r){
 const along=.12+.24*r(),S=sin(a),C=cos(a)
 const point=(t,s=0,lean=0)=>{
  const u=h*(along*t*t+lean),v=h*s
  return [x+.082*t*t*h+C*u-S*v,y-.023+t*h-.049*t**3*h,z+S*u+C*v]
 }
 b.quad(point(-.05,-.01),point(-.05,.01),point(.87,.007),point(.87,-.007),0x989845,.854)
 const color=pick(amber,r)
 for(let j=0;j<6;j++){
  const t=.757+.038*j,d=j%2?-1:1,w=(.041-.002*j)*d
  const toe=point(t),belly=point(t+.057,w,.016)
  const tip=point(t+.078,.8*w),side=point(t+.049,.17*w,-.024)
  b.quad(toe,belly,tip,side,color,.86+.064*j)
  b.quad(tip,belly,point(t+.15,1.8*w,.066),point(t+.183,1.91*w,.079),0xffeca3,.934)
 }
}
function flower(b,x,z,Y,h,a,r,id){
 const c=cos(a),s=sin(a),P=t=>[x+h*t*(.214*t+.087*c),Y+t*h-.022,z+.218*h*t*s]
 b.beam(P(-.04),P(1),.011,0x798043,4,.004,false)
 const [u,y,v]=P(1),w=.023+.038*r()
 const point=(q,f,k)=>[u+w*f*cos(q),y+w*(k-.223*cos(q)*f),v+w*f*sin(q)]
 const R=point(0,0,.21)
 const tint=id===8&&r()>.42?0xe95a29:0xffedc6
 // Scoop the petal tip. The central disc has its own shallow dome.
 for(let j=0;j<6;j++){
  const q=tau*j/6+a
  const A=point(q-.522,.276,.017),B=point(q+.525,.276,.026)
  b.quad(A,point(q-.336,1,.087),point(q+.279,.96,.221),B,tint,.77+.39*r())
  b.quad(A,R,B,point(q,.34,.119),0xf8ba37)
 }
}
function laneDist(x,z){
 let dist=Infinity
 for(let j=1;j<cutPath.length;j++){
  const [u,v]=cutPath[j-1],dx=cutPath[j][0]-u,dz=cutPath[j][1]-v
  const t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
  dist=min(dist,hypot(x-u-t*dx,z-v-t*dz))
 }
 return dist
}
function clear(o,x,z){
 if(o.id===8){
  if(tending77(x,z)||inFlight(x,z,.76)||hypot(x,z)<15.86||onPlot(x,z,.35)||hypot(x-31,z+23)<2.96)return false
  if(abs(.596*x+.803*z)<2.449||abs(.583*x-.812*z)<2.286)return false
  if(abs(x+.75*sin(.17*z))<3.74&&z>0||abs(x-26)<4.25&&z< -17)return false
  if(abs(x+39)<9.71&&abs(z+28)<10||x>32&&x<39&&z< -3&&z> -13)return false
  return true
 }
 if(o.id===13)return abs(x)>3.27&&dryLane(x,z)>15.56&&hypot(x,z)>17.21&&
  laneDist(x,z)>3.24&&hypot(x+3.157,z-28.849)>1.767
 return x>-60&&abs(z+1150-gate(x+4160))>10.78&&hypot(x,z)>16.645&&
   hypot(x+32,z+9)>4.829&&hypot(x+16,z+6)>5.62&&hypot(x+37,z-55)>7.67&&
   (x>=-32||abs(z-26)>15.65)&&(x< -32||x>0||abs(z+9-.238*(x+32))>2.63)
}
function fringe(o,b,r){
 const valley=o.id===8,ford=o.id===13,colors=valley?wet:ford?dry:salt
 // Strikes follow actual dry walls, footpath shoulders and pockets on
 // the lee side of the limestone. Each break is an intentional gap.
 const sites=valley?[
  [19.6,-18.6,4.83,-.63,.74],[22.2,-12.4,4.08,-.47,.58],[26.4,-15.4,3.8,-.59,.49],
  [28.85,-17.44,2.37,-.47,.33],[17.82,-8.2,2.88,-.39,.67],[9.93,-24,4.5,.16,.7],
  [25.91,11.84,4.34,.13,.81],[35.27,11.32,6.18,0,.96],
  [-17,17.65,6.84,.33,.83],[-20.32,22.39,6.12,.08,.79],[-26.42,9.1,4.88,-.32,.63],
  [-22.4,-9.76,4.67,.83,.65],[-25.9,-22.89,4.91,.65,.58],[-19,-19.25,4.58,.85,.73],
  [-15.93,-4.46,3.77,-1.44,.42],[16.8,3.51,2.17,1.28,.96],[-7,24,3.11,-.57,.72]
 ]:ford?[
  [5.7,27.5,3.31,.27,.46],[-6.17,24.13,3.77,-.53,.48],[-9.1,32.08,5.12,.59,.67],
  [12.53,43,5.09,.75,.82],[-26.73,29.07,3.92,.33,.71],[-34.17,34.81,7.68,-.26,.83],
  [-16.34,-35.62,6.34,.31,.82],[8.81,-28.45,4.58,-.5,.69],[14.33,-33.17,6.43,-.5,.85],
  [30.41,-13.44,8.51,.59,.88],[-41.65,4.25,4.75,-.27,.73],[-51.94,1.17,5.74,.76,.64],
  [-74.633,-15.3,4.85,.41,.71],[-98.5,-28.67,8.65,.39,.73],[-112.78,-36.04,6.62,.46,.79],
  [-102.7,-89.13,7.3,-.36,.62],[-66.34,-67.85,8.1,.4,.69]
 ]:[
  [-28.2,-14.6,2.97,.3,.87],[-34.64,-15.88,3.07,-.24,.81],[-39.31,-6.77,4.04,.33,.66],
  [-21.68,-12.79,3.97,-.4,.74],[-18.01,-11.89,3.88,.12,.63],[-11.7,-14.92,5.31,.38,.81],
  [-3.43,-20.14,6.6,-.24,.67],[6.62,-18.47,7.84,-.36,.61],[-41.75,6.18,3.72,.12,.55],
  [-49.44,3.83,4.61,-.17,.84],[-46.98,46.67,4.21,.22,.75],[-22.93,34.66,6.8,-.57,.79],
  [-9.31,23.34,6.91,-.32,.93],[10.74,21.11,7.14,.59,.72],[27.3,-18.32,8.11,.56,.89],
  [39.46,34.48,8.21,.61,1.16],[54.33,43.39,7.2,.51,.73]
 ]
 for(const [A,B,L,dir,H] of sites){
  for(let j=0;j<12;j++){
   const t=(r()-.5)*L,u=(r()-.5)*1.46+.372*sin(2*t)
   const x=A+t*cos(dir)-u*sin(dir),z=B+t*sin(dir)+u*cos(dir)
   if(!clear(o,x,z))continue
   const y=o.y(x,z),h=H*(.35+.685*r())*(1-.373*abs(t*2/L))
   if(abs(y-o.Y)>(valley?3.1:14))continue
   const shade=pick(colors,r)
   for(let k=0;k<6;k++){
    const a=2.4*k+t,w=valley?.028:ford?.042:.069
    leaf(b,x,z,y,a,w*(.6+.73*r()),h*(.58+.386*r()),h*(.43+.26*r()),k%4?shade:pick(colors,r),valley||ford)
   }
   if(valley&&j%3!==1){
    for(let i=0;i<2;i++)grain(b,x,z,y,h*(1.11+.41*r()),.43+2.27*i+.62*r(),r)
   }else if(j%3===0||o.id===23&&j%2===0){
    const n=valley?1:2
    for(let i=0;i<n;i++)flower(b,x,z,y,h*(.92+.35*r()),i*2.76+1.07*r(),r,o.id)
   }
  }
 }
}
export function forbs77(o){
 const b=batch()
 fringe(o,b,random(o.id*17437))
 const t={value:0},gale={value:0}
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const plants=b.attach(o.root,m,o.label+'・風中穗葉')
 const g=plants.geometry,p=g.attributes.position,bend=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
  const h=max(0,min(1.3,p.getY(i)-o.y(p.getX(i),p.getZ(i))))
  bend[i]=h*h*(o.id===8?.134:.092)
 }
 g.setAttribute('freeTip',new T.BufferAttribute(bend,1));g.boundingSphere.radius+=.4
 m.customProgramCacheKey=()=>'dunes77-pinna'
 m.onBeforeCompile=s=>{
  s.uniforms.wind77=t;s.uniforms.gust77=gale
  s.vertexShader='attribute float freeTip; uniform float wind77,gust77;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float bend77=sin(.341*position.x+.13*position.z-2.93*wind77)+.272*cos(.891*position.x+.09*position.z-5.6*wind77);
   float arc77=freeTip*gust77*bend77;
   transformed.x+=arc77;transformed.y-=abs(arc77)*.19;transformed.z+=arc77*.28;`)
 }
 return (d,time,high,still)=>{
  plants.visible=d<(high?183:123)
  if(!plants.visible)return
  gale.value=still?0:min(1.28,daylight.wind)
  t.value=still?0:time
 }
}
