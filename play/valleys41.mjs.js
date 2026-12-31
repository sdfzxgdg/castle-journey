// Shared local batches. All foundations follow the final height samples.
import {batch,naturalMaterial,random} from './sculpt.mjs.js'
import {height,block,parcel} from './atlas.mjs.js'
import {westClock} from './west52.mjs.js'
import {forgeLane} from './ore-topology.mjs.js'
const {sin,cos,abs,hypot,PI,min,max}=Math
const timber=0x624833,slate=0x44494c,pale=0xe7cf9f,lichen=0x627939,iron=0x443734
export function valleys(T,scene,noise,grow){
 const r=random(41053),stone=naturalMaterial(noise,'stone'),leaf=naturalMaterial(noise,'leaf')
 let b,g,X,Z
 const h=(x,z)=>height(x+X,z+Z)
 function area(x,z,name,fn){
  X=x;Z=z;b=batch();g=batch()
  fn()
  for(const [o,m] of [[b,stone],[g,leaf]]){
   const part=o.attach(scene,m,name,true)
   if(part)part.position.set(x,0,z)
  }
 }
 function pile(x,z,y,t,d=.19,c=timber){b.beam([x,y,z],[x,t,z],d,c,7,d*.87)}
 function tree(x,z,k){
  const y=h(x,z)
  const seed=r();for(let j=1;j<5;j++)r()
  grow(X+x,y-.19,Z+z,k*.41,k*1.14,false,seed)
  block(x+X,z+Z,k*.041,y-.5,y+k*.77)
 }
 function shed(x,z,w,d,y,H){
  b.box(x,y+H*.42,z,w,H*1.16,d,0x8b7356)
  for(const s of [-1,1]){
   const e=x+s*(w*.5+1),top=y+H+w*.22
   b.quad([e,y+H,z-d*.55],[e,y+H,z+d*.55],[x,top,z+d*.55],[x,top,z-d*.55],slate)
   b.beam([e,y+H,z-d*.55],[e,y+H,z+d*.55],.24,timber)
   for(let j=-2;j<=2;j++)pile(x+s*w*.505,z+d*j*.24,y-1,y+H,.22)
   b.box(x,y+.41*H,z+s*d*.504,w*.72,H*.82,.24,iron)
   for(let j=-2;j<=2;j++)b.box(x+j*w*.17,y+.91*H,z+s*d*.506,w*.126,.62,.31,0xfdd687)
  }
  b.beam([x,y+H+w*.22,z-d*.6],[x,y+H+w*.22,z+d*.6],.43,slate)
  parcel(X+x,Z+z,w,d,y-2,y+H+w*.22)
 }
 area(5530,3630,'湖寨・木柵、石埠與風口',()=>{
  // Keep the downstream marsh and coast seed stream unchanged.
  const timberCut=random(41053)
  for(let j=0;j<384;j++)r()
  // Entry and exit line up with the two arms of the mountain road.
  for(let i=0;i<76;i++){
   const point=t=>[93*cos(t),78*sin(t)]
   const [x,z]=point(i*PI/38),[u,v]=point((i+1)*PI/38)
   if(min(forgeLane(x,z),forgeLane(u,v))<17.6||x>68&&abs(z)<19||z>40&&x>23)continue
   const y=max(89,h(x,z),h(u,v)),c=i%4===0?0x635545:0x735944
   for(let l=0;l<4;l++){
    const k=l/4,a=x+(u-x)*k,d=z+(v-z)*k
    pile(a,d,min(82,h(a,d)-1),y+4+timberCut()*.6,1.12,0x656057)
    pile(a,d,y+3.3,y+9+timberCut(),.96,c)
   }
   for(let j of [4,7.5])b.beam([x,y+j,z],[u,y+j,v],.4,timber)
   block(X+x,Z+z,3.7,81,y+10)
   if(i%11===0){
    b.box(x,y+9,z,10,2,9,timber)
    for(let s of [-1,1])for(let t of [-1,1])pile(x+s*3,z+t*3,y+9,y+14,.35)
    b.beam([x,y+14,z],[x,y+17,z],9,slate,4,1)
   }
  }
  // Trestles over the measured transport lane. In particular the
  // southwest gate is not a mirror of the northeast one.
  for(const [x,z,a] of [[-42.732,65.62,-.57736],[74.357,-45.572,-1.02094]]){
   const P=(s,y,v=0)=>[x+s*cos(a)+v*sin(a),y,z-s*sin(a)+v*cos(a)]
   const crown=max(104,h(x,z)+15.71)
   for(const d of [-1,1])for(const v of [-2.83,2.83]){
    const [u,_,w]=P(d*15.617,0,v)
    const base=h(u,w)
    pile(u,w,min(base,87)-2,crown,.833);block(X+u,Z+w,.847,min(base,87)-2,crown)
    b.beam(P(d*15.617,crown-2.542,v),P(d*13.131,crown-.136,v),.376,timber)
   }
   for(const v of [-2.83,2.83])b.beam(P(-18.191,crown,v),P(18.191,crown,v),.771,timber)
   b.box(x,crown+.91,z,36.972,1.153,7.87,slate,a)
   parcel(X+x,Z+z,36.972,7.87,crown-.773,crown+1.57,-a)
  }
  for(let i=0;i<26;i++){
   const x=134+r()*54,z=-96+r()*146,y=h(x,z)
   if(y>88.8&&abs(z+.65*x)>20)pile(x,z,y-.32,y+.6+r(),.4+r()*.45)
  }
 })
 // Reed beds, skiff and tidal posts now follow west52's actual channel.
 // Preserve the previous reed pass's 400 draws for later regions.
 for(let i=0;i<400;i++)r()
 // The active fields are part of the ground material. Preserve the
 // downstream tree sequence without creating floating wheat on rock.
 for(let i=0;i<31;i++){
  const x=86+sin(i)*24,z=-139-r()*230
  if(height(5480+x,1550+z)>65)for(let j=0;j<6;j++)r()
 }
 area(3640,4710,'里山・林緣曲籬',()=>{
  for(let i=0;i<25;i++){
   const z=-62-i*1.43,s=i%2?1:-1
   // Keep the uphill windbreak beyond the walk-in heart of the tree.
   // Retain every original random draw for the other regions.
   const x=s*(i<13?18.41+1.813*sin(.483*z):10+4*sin(.16*z)),y=h(x,z)
   if(i%4===0)tree(x,z,6+5*r())
   for(let j=0;j<4;j++){
    const u=x+r()*3,q=1.2+r()
    if(i<3)continue
    g.ell(u,y+.523,z+j,1.334,.631*q,1.156,j%2?0x415d29:0x587333,9,5,j,.209)
   }
  }
 })
 area(7660,2110,'石塔・湖畔屏林',()=>{
  for(let j=0;j<36;j++){
   let x=-85+96*r(),z=-37-56*r()
   if(h(x,z)>279)tree(x,z,13+16*r())
  }
 })
 // The ore shafts and their collision now follow the physical rail.
 area(4124,6296,'南岸・修造棚與出水滑道',()=>{
  const y=h(0,-53)
  shed(0,-53,28,23,y,11)
  for(let x of [-5,5]){
   for(let i=0;i<23;i++){
    const z=-41+i*3
    b.beam([x,h(x,z)+.32,z],[x,h(x,z+3)+.32,z+3],.24,iron,7)
    b.box(x,h(x,z),z,3.5,.35,.47,timber)
   }
  }
 })
 // The western cliff and its collision now belong to the ridge pass.
 area(5140,4510,'坡上・望港信號台',()=>{
  let x=-36,z=20,y=h(x,z)
  pile(x,z,y-.6,y+23,.29,0xdfd7ba)
  b.beam([x-4,y+21,z],[x+4,y+21,z],.18,timber)
  block(X+x,Z+z,.38,y,y+23)
  for(let k=0;k<2;k++)for(let i=0;i<12;i++){
   const pt=(j,l)=>[x+j*.32,y+19-k*3-l*2+.26*sin(j*.62),z+.48*sin(j*.59+l)]
   for(let j=0;j<2;j++)b.quad(pt(i,j*.5),pt(i+1,j*.5),pt(i+1,j*.5+.5),pt(i,j*.5+.5),k?(j?0xcf4041:0xf4eee2):((i<6)===(j===0)?0xca382e:0xf5eee4))
  }
 })
 // The south headland and its cut-through share one contact profile
 // with limestone.mjs, built in the port's own distance-managed batch.
 return (t)=>{
  westClock(t)
 }
}
