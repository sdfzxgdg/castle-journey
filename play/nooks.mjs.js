// The meadow offers an optional clue. The pilot remains outside, and the
// original foot solver uses the same terrain on both sides of the arch.
import {archway} from './art/archway.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
import {reefs} from './art/reef.mjs.js'
import {specimen} from './art/specimens.mjs.js'
import {shoals} from './inhabitants/pelagic.mjs.js'
import * as T from './vendor/three.module.min.js'
import {height,block} from './atlas.mjs.js'
const {sin,cos,PI}=Math
export const inArch=(x,z)=>Math.abs(x-2980)<2.08&&z<5625&&z>5560
export function nooks(scene,stamp){
 const portal=archway(scene),blocks=[],lights=[],spires=[],reef=[],shoal=[]
 let seed=776
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<33;i++){
  const z=5624-i*2,y=height(2980,z)
  for(let s of [-1,1]){
   const x=2980+3*s
   blocks.push([x,y+1,z,2,4,2.025,i%3?0x786f60:0x827462])
   block(x,z,1.16,y-2,y+4.5)
   const d=7.9+rnd()*2.1,h=6+4*sin(i/32*PI)+rnd()*1.7
   rnd() // preserve the independently tested reef placements
   block(2980+s*(d+1),z,3.1,y-2,y+.85*h)
   if(i%4===0){
    blocks.push([2980+1.96*s,y+1,z,.21,2.55,.65,0x5d3926])
    lights.push([2980+1.75*s,y+1.86,z,.115,.23,.115,0xffb34b])
   }
  }
  blocks.push([2980,y+3.93,z,8,1.97,2.08,0x5d5344])
  blocks.push([2980,y+2.97,z,4.2,.22,.72,0x483a33])
  block(2980,z,2,y+2.8,y+6.64)
  // The archway now fits the paving directly to the foot solver's terrain.
 }
 // Drowned terraces and iridescent schools, with a clear central diving lane.
 // Match the crown and shaft collision to the actual authored unit,
 // including its YXZ tilt. The plates are asymmetric about the stem.
 const local=new T.Object3D()
 function reefPart(rows,row){
  rows.push(row)
  const [key,x,y,z,w,h,d,,yaw,pitch,roll]=row
  const p=specimen(key)?.attributes.position
  if(!p)return
  local.rotation.set(pitch,yaw,roll,'YXZ');local.scale.set(w,h,d);local.updateMatrix()
  const m=local.matrix.elements
  let lo=Infinity,hi=-Infinity,r2=0
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
   const dx=m[0]*a+m[4]*b+m[8]*c,dz=m[2]*a+m[6]*b+m[10]*c
   const t=m[1]*a+m[5]*b+m[9]*c
   r2=Math.max(r2,dx*dx+dz*dz);lo=Math.min(lo,t);hi=Math.max(hi,t)
  }
  block(x,z,Math.sqrt(r2)+.017,y+lo-.013,y+hi+.013)
 }
 for(let k=0;k<200;k++){
  const a=rnd()*PI*2,r=66+Math.pow(rnd(),1.35)*146
  const u=sin(a)*r,v=cos(a)*r
  // Set the entire outer reef back from both side gates, including its plate rims.
  const z=4690+(Math.abs(u)<108&&Math.abs(v)<19?Math.sign(v||1)*(19+Math.abs(v)*.62):v)
  if(height(8040+u,z)>-27)continue
  // A north approach needs fin clearance at depth, not merely open water
  // above the port. Shift the whole reef and its contact cylinder together.
  const rise=5+29*rnd()**3
  const x=8040+(z<4638&&Math.abs(u)<19?Math.sign(u||1)*(19+Math.abs(u)*.62):u)
  if(z>4740&&z<4790&&Math.abs(x-8040)<19)continue
  // On the outer lip leave water above the corals for a first free
  // dive. Return gradually to the taller reefs of the inner basin.
  const shelf=Math.min(1,Math.max(0,(4590-z)/46))
  const y=height(x,z),h=Math.min(-y-11-9*shelf,rise),w=1+h*.17
  if(h<2)continue
  reefPart(spires,['Granite'+(13+k%3),x,y+h*.39,z,w*1.17,h*.67,w*1.09,0x3a6571,a,.033,-.021])
  for(let j=0;j<3;j++){
   if(!shelf){
    const X=x+sin(j)*w*.78,Z=z+cos(j)*w*.78
    reefPart(reef,['Plate'+((k+j)%3),X,y+h-j*1.05-.61,Z,w*(.86+.21*sin(j)),.82+w*.34,w*.92,[0xfaa896,0xe6cd9f,0xababd2,0xde9f7a][k%4],a+j,.14*cos(k),.21*sin(j)])
    continue
   }
   const side=x>8040?1:-1,tip=.7+.12*cos(k*2.03+j)
   const X=x+side*sin(j)*w*tip,Z=z+cos(j)*w*tip
   const size=w*(.91+.09*sin(j)-.18*shelf)
   const tint=[0xbb7263,0xc69465,0x897393,0x8f614a][(k+j)%4]
   reefPart(reef,['Plate'+((k+j)%3),X,y+h-j*1.05-.61,Z,size*(.89+.15*sin(j)),.63+size*.28,size*.91,tint,a+j,.14*cos(k),.21*sin(j)])
  }

 }
 for(let i=0;i<77;i++)shoal.push([rnd()*21-10,rnd()*8-4,rnd()*14-7,.4+rnd()*.29])
 const wall=stamp(scene,new T.BoxGeometry(),blocks)
 wall.receiveShadow=true;wall.castShadow=true
 finishSurface(wall.material,"town")
 stamp(scene,new T.IcosahedronGeometry(1,1),lights,new T.MeshBasicMaterial())
 const shoalTime={value:0},school=shoals(scene,shoalTime,shoal.length)
 const glow=crossings(T,scene,stamp),outer=reefs(scene,spires,reef)
 const o=new T.Object3D()
 return (t,p)=>{
  glow(t,p);if(p)portal(p)
  const d=p?Math.hypot(p.x-8040,p.z-4690):Infinity
  outer(p&&p.y<32?d:Infinity,355)
  school.visible=p&&p.y<1&&d<152
  if(!school.visible)return
  shoalTime.value=t
  for(const [i,[a,b,k,s]] of shoal.entries()){
   const u=t*.134+.012*i+.015*k
   const x=8040+(34+a)*cos(u),z=4690+(28+k)*sin(u),y=-41+3*sin(u*1.33)+b
   const gap=Math.hypot(x-p.x,y-p.y,z-p.z),split=Math.max(0,1-gap/8)
   o.position.set(x+(x-p.x)*split,y+(i%2?1:-1)*2.8*split,z+(z-p.z)*split)
   o.rotation.set(.11*sin(t+i),-u+.18*sin(t*3.7+i),.22*sin(i+t*.7))
   o.scale.set(s,s*.67,s);o.updateMatrix();school.setMatrixAt(i,o.matrix)
  }
  school.instanceMatrix.needsUpdate=true
 }
}
import {crossings} from './crossings.mjs.js'
