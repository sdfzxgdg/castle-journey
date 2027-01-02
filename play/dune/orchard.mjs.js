import {farmsteads} from './courts.mjs.js'
import {windbreak} from './windbreak.mjs.js'
import {yard52} from './yard52.mjs.js'
import {millworks52} from './millworks52.mjs.js'
import {bins,inField,onPlot,reserved} from './village-plan.mjs.js'
import {plantation} from '../art/canopy.mjs.js'
import {lowVillage,canal} from '../art/windfarm.mjs.js'
import {batch,naturalMaterial,random,tau} from '../sculpt.mjs.js'
import {height,block} from '../atlas.mjs.js'
import * as T from '../vendor/three.module.min.js'
const {sin,cos,hypot,abs,max,min}=Math
export function* orchard(parent,noise){
 const place=new T.Group();parent.add(place);place.position.set(5480,0,1550)
 const R=random(311657),b=batch(),trees=[],homesteads=[],water=batch()
 const H=(x,z)=>height(5480+x,1550+z),lock=(x,z,d,h)=>block(5480+x,1550+z,d,H(x,z)-3,H(x,z)+h)
 // Water rises in the windmill precinct, then runs in a stone-lined leat.
 // The central path and the glider apron remain clear.
 const x=-39,z=-28,y=H(x,z)
 lock(x,z,6.4,2.1)
 for(let j=0;j<26;j++){
  const a=j*tau/26,u=x+6*sin(a),v=z+6*cos(a)
  if(j===13||!j)continue
  b.box(u,y-.35,v,1.53,2.66,.74,j%4?0xc59460:0xa6784e,a)
  b.box(u,y+1.09,v,1.53,.29,.89,0xe9c487,a)
 }
 water.beam([x,y+.66,z],[x,y+.81,z],6,0x369f99,32)
 yield
 const yard=yard52(place,H)
 yield
 canal(H,b,water)
 // Local clustered houses with flat drying terraces, log ends, shadowed arcades,
 // narrow stair towers and blue-green ridge vents above the grain stores.
 for(const [j,[X,Z,w,h]] of bins.entries()){
  const Y=H(X,Z)
  lock(X,Z,w,h+4)
  homesteads.push([X,Y,Z,w,h,j])
  b.beam([X,Y-9,Z],[X,Y+h,Z],w,Y>161?0xc48654:0xe6b479,12,.89*w)
  b.beam([X,Y+h-.45,Z],[X,Y+h+.34,Z],w*.98,0x955538,12,w*.99)
  b.beam([X,Y+h+.35,Z],[X,Y+h+2.9,Z],w*.94,j%5?0xde9e56:0x4e887e,12,w*.33)
  for(let l=0;l<12;l++){
   let A=l*tau/12
   b.box(X+sin(A)*w*.89,Y+h-1.9,Z+cos(A)*w*.89,1.17,1.88,.55,0x523e31,A)
   b.box(X+sin(A)*w*.95,Y+h-.63,Z+cos(A)*w*.95,.32,.31,1.87,0x664530,A)
  }
  b.box(X,Y+1.5,Z+w*.97,2.43,3.43,.41,0x493222)
 }
 yield
 const mills=millworks52(place,H)
 yield
 const banks=windbreak(place,H,noise)
 for(let j=0;j<115;j++){
  const X=R()*342-204,Z=R()*143-83
  if(hypot(X,Z)<37||reserved(X,Z,2.73)||onPlot(X,Z,3)||inField(X,Z,2.1))continue
  const h=H(X,Z),k=3.6+5*R()
  trees.push([j%2?"Oak0":"Oak1",X,h-.27,Z,k*.58,k*1.24,k*.59,j%3?0x96a747:0x6b9038,j]);lock(X,Z,.41,k*.72)
  for(let m=0;m<5;m++)R()
 }
 yield
 const earth=naturalMaterial(noise,'town')
 b.attach(place,earth,'蓄水井、導水渠與聚落',true)
 yield
 const homes=farmsteads(place,noise,H)
 yield
 const grove=plantation(place,trees)
 yield
 const farm=lowVillage(place,H,homesteads)
 yield
 water.attach(place,new T.MeshPhongMaterial({vertexColors:true,shininess:33,side:T.DoubleSide}),'水渠反光')
 return (p,t)=>{const d=hypot(p.x-5480,p.z-1550);banks(p,t);yard(p,t,d);mills(t,d);homes(d);grove(d);farm(d,t)}
}
