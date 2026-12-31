// The return stroke of the cart can proceed only after the load has
// cleared the handrail. The original ingot mesh remains its sole load.
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {forge,plankY} from '../ore-topology.mjs.js'
import {iron,oak,brass,tar} from './ore52-kit.mjs.js'
const {min,max,sin,cos,hypot,atan2}=Math
const start=forge.span[1]-1.736,rail=forge.axis-1.276
const X=65.846,Z=-20.924,beam=96.117
const dx=X-start,dz=Z-rail,journey=hypot(dx,dz),C=dx/journey,S=dz/journey
const P=(u,h,v)=>[start+C*u-S*v,h,rail+S*u+C*v]
const ramp=x=>{const k=min(1,max(0,x));return k*k*(3-2*k)}
const mix=(a,b,u)=>a+(b-a)*u
export function receiving52(root,k){
 const {ground,wood,works,stone,box,trim}=k,base=plankY(start),sill=ground(X,Z)+.958
 // Pier clear of the pedestrian lane. Inland end passes over the bench.
 for(const [u,v] of [[-.332,-2.673],[journey+.668,-2.227],[journey+.668,2.417]]){
  const [x,,z]=P(u,0,v),h=ground(x,z)
  stone.beam([x,h-.761,z],[x,h+.627,z],.549,0x62574a,7,.361)
  wood.beam([x,h+.349,z],P(u,beam+.276,v),.234,oak,7)
  wood.beam(P(u,beam-2.301,v),P(u,beam-.197,v*.19),.15,oak,5)
  box(x,z,.653,.653,h-.51,beam+.336)
  for(let j=0;j<3;j++)works.beam(P(u,beam-2.454+.722*j,v),P(u,beam-2.31+.722*j,v),.266,iron,7)
 }
 for(const u of [-.332,journey+.668]){
  wood.beam(P(u,beam,-3.033),P(u,beam,u<0?.73:2.743),.259,tar,5)
 }
 for(const v of [-.216,.216]){
  wood.beam(P(-.994,beam+.254,v),P(journey+1.166,beam+.254,v),.163,oak,5)
  works.beam(P(-.924,beam+.423,v),P(journey+1.117,beam+.423,v),.066,iron,7)
 }
 const [cx,,cz]=P(journey/2,beam,0)
 box(cx,cz,journey+2,.861,beam-.192,beam+.967,-atan2(S,C))
 for(let s of [-1,1]){
  for(let i of [-1,1]){
   const x=X+s*1.286,z=Z+i*.825
   wood.beam([x,ground(x,z)-.283,z],[x,sill-.078,z],.142,oak,5)
  }
  wood.box(X+1.246*s,sill-.229,Z,.188,.211,2.026,tar)
 }
 for(let j=-3;j<=3;j++)works.box(X,sill-.082,Z+.279*j,2.947,.164,.267,iron)
 box(X,Z,3,2.011,sill-1.531,sill+.233)
 // Winding drum and drive crank on the uphill side.
 const [hx,hy,hz]=[68.618,ground(68.618,-20.81)+1.153,-20.81]
 for(let d of [-1,1]){
  wood.box(hx,hy-.56,hz+.568*d,.318,1.318,.239,oak)
  trim.beam([hx,hy,hz+d*.421],[hx,hy,hz+d*.483],.474,iron,11)
 }
 works.beam([hx,hy,hz-.686],[hx,hy,hz+.791],.273,0x906532,11)
 for(let j=-3;j<=3;j++)trim.beam([hx,hy,hz+j*.089],[hx,hy,hz+j*.089+.058],.297,0xb4895f,10)
 works.beam([hx,hy,hz-.219],P(journey+.716,beam+.511,-.376),.029,tar,5)
 box(hx,hz,.916,1.411,hy-1.561,hy+.451)
 const moving=batch(),pulley=batch()
 for(let s of [-1,1]){
  moving.beam([s*.486,.897,0],[s*.486,.206,.537],.036,iron,6)
  moving.beam([s*.486,.897,0],[s*.486,.206,-.537],.036,iron,6)
  moving.beam([s*.486,.203,-.558],[s*.486,.203,.558],.053,brass,6)
  moving.beam([s*.486,.86,0],[s*.486,.897,0],.062,iron,7)
  for(let d of [-1,1]){
   // The top jaws pull the pack tightly together. No loose rope below
   // the suspended bars where it would intersect the receiving bed.
   moving.box(s*.486,.074,d*.547,.179,.233,.041,iron)
   pulley.beam([s*.092,.57,.187*d],[s*.172,.57,.187*d],.168,brass,8)
  }
  pulley.box(.189*s,.547,0,.098,.309,.714,iron)
 }
 moving.beam([-.569,.881,0],[.569,.881,0],.079,iron,8)
 pulley.box(0,.035,0,.271,.319,.248,iron)
 const steel=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const jaw=moving.attach(root,steel,'運坯・雙鉗')
 const drum=pulley.attach(root,steel,'運坯・頂輪');drum.rotation.y=-atan2(S,C)
 const rope=new T.Mesh(new T.CylinderGeometry(.033,.033,1,5),new T.MeshLambertMaterial({color:tar}))
 root.add(rope);rope.name='運坯・升降索'
 // Lower to meet the stopped wagon, hoist, travel, lower, unclamp and
 // return empty. Position the ingots relative to their moving parent.
 return (age,trolley,load,gap)=>{
  jaw.visible=rope.visible=drum.visible=gap<436
  const lift=ramp((age-14.9)/2.134),travel=ramp((age-17.22)/3.792)
  const lower=ramp((age-21.267)/1.983),away=ramp((age-23.665)/2.127)
  const reset=ramp((age-26.089)/3.775)
  const grip=ramp((age-12.665)/2.121)
  const target=sill+.086
  const y=mix(mix(base+1.012,beam-2.417,lift),target,lower)
  const carriage=travel-reset
  const [x,_,z]=P(journey*carriage,0,0)
  // The sloping trestle leaves a stopped wagon tilted. Follow that
  // local bed at contact and let the load hang level as it rises.
  const rest=beam-2.417,swing=trolley.rotation.z*(1-ramp((age-14.9)/.891)),hold=grip-away
  const jawY=mix(rest,y-(y-base)*(1-cos(swing)),hold)
  const jawX=x-hold*(y-base)*sin(swing),pitch=swing*hold
  jaw.position.set(jawX,jawY,z);jaw.rotation.z=pitch
  const floor=jawY+.889*cos(pitch),guide=jawX-.889*sin(pitch)
  drum.position.set(guide,beam,z)
  rope.position.set(guide,.5*(beam+floor),z);rope.scale.y=beam-floor
  load.visible=age<1e5&&gap<436
  load.scale.y=.019+.981*ramp(age/.55)
  if(age<=14.9||age>=1e5){
   load.position.set(0,1-load.scale.y,0);load.rotation.z=0
  }else{
   const x=start+travel*dx-trolley.position.x,h=y-trolley.position.y
   const a=trolley.rotation.z*ramp((age-14.9)/.891)
   load.position.set(x*cos(a)+h*sin(a)-1.012*sin(a),-x*sin(a)+h*cos(a)-1.012*cos(a),travel*dz)
   load.rotation.z=-a
  }
 }
}

