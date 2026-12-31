import {boot77 as boot} from './highlands77-trail.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {pass,shoulder,passPath} from '../ore-topology.mjs.js'
const {sin,cos,PI,hypot,ceil,min,max,abs}=Math
// The ribs run across the slope, advancing along it. Keep the surveyed
// diagonal but wind both faces upwards for the sun's normal bias.
export function driftBand52(buf,a,b){
 for(let i=1;i<a.length;i++)
  buf.idx.push(a[i-1],a[i],b[i-1],b[i-1],a[i],b[i])
}
// Crosswinds leave a tapered lip and a long shallow lee. Sample the
// actual snow cut for both edges and every rib, including inside turns.
function plume(buf,at,x,z,l,w,h,yaw,phase){
 const c=cos(yaw),s=sin(yaw),n=max(7,ceil(2*l/.74))
 const ribs=[[-1,-.061,0x899fb4],[-.79,.05,0xa6bac8],[-.42,.48,0xc9d9e3],[-.187,.97,0xe8eff2],
   [-.054,1,0xf2f4f3],[.28,.59,0xe2e9eb],[.897,.076,0xcad5de],[1.21,-.081,0xb6c6cf]]
 let old
 for(let j=0;j<=n;j++){
  const k=j/n,run=(2*k-1)*l,taper=sin(PI*k)**.71
  const twist=.263*sin(k*6.531+phase)+.083*cos(k*17+phase)
  const amp=h*taper*(.83+.121*sin(k*9.5+phase)+.042*cos(k*21.7+phase))
  const row=[]
  for(const [t,r,color] of ribs){
   const side=w*(twist+t*(.18+.91*taper)*(1+.093*cos(k*11+phase)))
   const a=x+run*c-side*s,b=z+run*s+side*c
   const y=at(a,b)+(r<0?r:r*amp)-.05*(1-taper)**3
   row.push(buf.pt(a,y,b,color,.926+.059*sin(k*9.52+phase+t)))
  }
  if(old)driftBand52(buf,old,row)
  old=row
 }
}
// Shared mitres close every inside switchback. The packed bed and the
// snow teeth are one mesh. No second, flat timber path or rock spheres.
export function snowDrift52(root,posts,at){
 const buf=batch(),r=random(327019)
 let before,arc=0
 const seg=(arr,i)=>{const a=arr[i-1],b=arr[i],d=hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/d,(b[1]-a[1])/d,d]}
 for(let i=1;i<shoulder.length;i++){
  const [x,z]=shoulder[i-1],[c,s,d]=seg(shoulder,i),n=ceil(d/.737)
  const [v,w]=i<shoulder.length-1?seg(shoulder,i+1):[c,s]
  const point=(j,side)=>{
   const t=j/n,dx=j===n?(c+v)/(1+c*v+s*w):c,dz=j===n?(s+w)/(1+c*v+s*w):s
   const u=x+t*c*d-dz*side,h=z+t*s*d+dx*side
   return [u,at(u,h),h]
  }
  for(let j=i===1?0:1;j<=n;j++){
   const q=arc+j*d/n
   const f=.52+.174*sin(.19*q)+.16*cos(.41*q)+.143*cos(.838*q)
   const width=.926+.076*sin(.81*q)+.124*f
   const row=[]
   for(const [k,y,tone] of [[-1.79,-.078,0xa2b7c9],[-1.32,.147,0xe7eff0],[-.97,.05,0xcbd8dc],
    [-.71,.036,0xa5aaaf],[.15,.028,0x998f82],[.76,.039,0xaba9a7],[.951,.059,0xc8d3db],
    [1.181,.163,0xe5eaed],[1.747,-.064,0xc7d3dc]]){
    const die=abs(k)>1?.72+.32*sin(.816*q+k)+.331*r():1
    const [u,Y,h]=point(j,k*width*(.929+.131*r()))
    row.push(buf.pt(u,Y+(y>.12?y*die:y),h,tone,.791+.135*f+.092*r()))
   }
   if(before)driftBand52(buf,before,row)
   before=row
   if(j%14===2&&j<n){
    const [x0,y,z0]=point(j,1.413)
    posts.beam([x0,y-.49,z0],[x0,y+1.519,z0],.044,0xb03929,7)
    for(let k=0;k<3;k++)posts.beam([x0,y+.757+.26*k,z0],[x0,y+.885+.26*k,z0],.047,0xffe5ab,7)
   }
  }
  arc+=d
 }
 // Stride spacing, heel and toe are pressed into the approach to the
 // dispatch platform. Footmarks stop before the timber sleepers.
 const entry=[[0,0],...passPath]
 for(let i=1,side=1;i<entry.length;i++){
  const [x,z]=entry[i-1],[c,s,d]=seg(entry,i)
  for(let j=i===1?5.71:.33;j<d-(i===3?2.51:.17);j+=.55+.147*r()){
   side*=-1
   if(r()<.136)continue
   const u=side*(.084+.096*r())+.097*sin(.92*j)
   boot(buf,at,x+j*c-s*u,z+j*s+c*u,c,s,r,.011)
  }
 }
 for(const v of [
  [-18,-11,6.7,2.14,.261,-.53],[-21.8,-8.64,2.97,1.38,.156,-.288],
  [17.9,-5,3.72,1.18,.179,-.691],[22.7,-6,6.1,1.213,.271,-.436],
  [-15.2,15.86,7.381,1.77,.324,-.34],[-8.5,16.73,4.264,.722,.157,-.669],
  [18.3,-26,8.673,2.08,.312,-.594],[19.3,-30.49,5.712,1.727,.214,-.617],
  [-.97,-26.74,2.523,.781,.157,-.553],[13.54,-33.5,3.29,.71,.217,-.53],
  [-15.73,-34.41,5.27,1.91,.318,-.42],[-17.33,-37.04,3.55,.919,.173,-.387],
  [-29.12,-65.92,14.62,2.21,.295,-.68],[17.77,-61.17,10.79,3.64,.216,-.41],
  [-43.95,-87.73,11.87,2.43,.277,-.58],[-39.64,-91.1,6.25,1.185,.231,-.664],
  [-35.9,-129.02,7.15,2.441,.258,-.471],[-42.53,-147.7,9.35,2.124,.286,-.647]
 ])plume(buf,at,...v,r()*6.28)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const mesh=buf.attach(root,mat,'風積雪堤・候車足跡與肩道')
 return p=>{
  if(!p)return
  const reach=(p.x-pass.x)**2+(p.z-pass.z+83)**2+(p.y-pass.y)**2
  mesh.visible=reach<313*313
  mesh.castShadow=reach<146*146
 }
}
