import {sporeGlass} from '../art/lens124.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,naturalMaterial,random} from '../sculpt.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {roof111,walls111} from './well-strata111.mjs.js'
import {shell,wells,inside,gap,step,spring} from './basin.mjs.js'
import {highMills,X as millX,Z as millZ} from './village-plan.mjs.js'
import {orchard} from './orchard.mjs.js?v=137s7'
import {fliers} from '../inhabitants/fliers.mjs.js'
import {petrified} from '../art/sporebank.mjs.js'
import {escarpment,sandfall,shaftLight} from './escarpment.mjs.js'
import {limestone} from './apron52-lime.mjs.js'
import {hollow} from './understory88.mjs.js'
import {shoreline} from './strand.mjs.js'
import {paddock} from './paddock.mjs.js'
import {cuticle100,flush100} from './fruiting100.mjs.js'
import {niches100} from './niches100.mjs.js'
import {sporewood} from './sporewood.mjs.js?v=137s7'
import {procession} from './tide.mjs.js'
const {abs,sin,cos,PI,hypot,min,max,floor}=Math,TAU=PI*2
// The old lens-shaped deposits sat on a single point. On the far bank
// their exposed undersides cleared the sand by more than four metres.
// The metre grid below subdivides the atlas' 8 m triangles exactly.
// Union neighbouring fans before meshing, with a buried outer edge.
export function sandBeds97(sand,beds){
 const stride=8192,points=new Map(),cells=new Set()
 for(const [x,z,u,v,w,a,cap=0xc8cbb2] of beds){
  const c=cos(a),s=sin(a),R=Math.ceil(1.19*max(u,w))+1
  for(let X=floor(x)-R;X<=x+R;X++)for(let Z=floor(z)-R;Z<=z+R;Z++){
   if(abs(Z-1176)<14||gap(X,Z)<34)continue
   const dx=X-x,dz=Z-z,l=(c*dx-s*dz)/u,t=(s*dx+c*dz)/w
   const grain=.084*sin(1.22*dx+.41*dz)+.062*cos(.87*dz-.52*dx)
   const band=1-hypot(l,t)+grain
   if(band<-.12)continue
   const key=X+stride*Z,old=points.get(key)
   const wet=step(spring+.06,spring+1.31,height(X,Z))
   const lift=(-.073+.105*step(-.12,.09,band)+(.037+.011*v)*step(.201,.279,band)
     +.032*step(.54,.661,band)+.026*grain)*wet-.035*(1-wet)
   if(old&&lift<=old.lift)continue
   points.set(key,{lift,col:band<.136?0x818b7a:band<.248?0xb4b59b:band<.622?0xe0d9b7:cap,
    tone:.83+.12*wet+.121*sin(5*t+a)+.29*grain})
   if(lift>0)for(const offset of [0,1,stride,stride+1])cells.add(key-offset)
  }
 }
 const index=new Map()
 function vertex(k){
  if(index.has(k))return index.get(k)
  const x=k%stride,z=floor(k/stride),p=points.get(k)
  const i=sand.pt(x,height(x,z)+(p?.lift??-.102),z,p?.col??0x718579,p?.tone??.71)
  index.set(k,i)
  return i
 }
 for(const k of cells){
  const a=vertex(k),b=vertex(k+1),c=vertex(k+stride),d=vertex(k+stride+1)
  sand.idx.push(a,c,b,b,c,d)
 }
}
// Salt-tolerant fans grow in the damp sand above the waterline. Pale
// nodding capsules are carried on curved stems. Leave the centre of the
// approach open for the landing, the water interaction and the exit.
export function shoreFans97(roots,light){
 const r=random(21977)
 for(const [cx,cz,l,side] of [[3908,1191,4,-1],[3916,1190,3,-1],[3927,1194,5,-1],
  [3936,1195,6,-1],[3949,1200,5,-1],[3913,1213,6,1],[3922,1212,4,1],[3936,1212,9,1],[3954,1218,5,1]]){
  for(let j=0;j<19;j++){
   const x=cx+(r()-.5)*l,z=cz+side*(r()*2.1-.23),y=height(x,z)
   if(y<spring+.016||y>spring+1.11||abs(z-1176)<13.5||x>3918&&x<3925&&side<0)continue
   const phase=r()*TAU,h=(side>0?.38:.22)*(.52+r()*.96),n=5+floor(r()*3)
   for(let k=0;k<n;k++){
    const a=phase+k*2.4,c=cos(a),s=sin(a),w=h*(.077+.071*r()),H=h*(.33+.67*r())
    const bend=h*(.47+.74*r()),rim=k%2?0x42776e:0x418a7d
    let prev
    for(const [t,b,f] of [[0,.29,.56],[.43,.94,.92],[.77,.73,1.04],[1,.048,1.18]]){
     const p=t*bend,u=x+c*p,v=z+s*p,Y=y+H*(1.34*t-.54*t*t)-.067*(1-t)
     const row=[-1,0,1].map(i=>roots.pt(u-i*s*w*b,Y+(i?0:w*.39*b),v+i*c*w*b,i?rim:0x7baea0,f))
     if(prev)roots.band(row,prev,false)
     prev=row
    }
   }
   if(j%3===1)continue
   const c=cos(phase),s=sin(phase),H=h*(1.08+.87*r())
   const a=[x,y-.065,z],b=[x+c*h*.24,y+H*.63,z+s*h*.24]
   const q=[x+c*h*.55,y+H,z+s*h*.55],d=[x+c*h*.85,y+H*.967,z+s*h*.85]
   roots.beam(a,b,h*.041,0x477569,5,h*.031,false)
   roots.beam(b,q,h*.031,0x649b87,5,h*.023,false)
   roots.beam(q,d,h*.023,0x86ab93,5,h*.037,false)
   light.ell(d[0],d[1]-h*.102,d[2],h*.074,h*.136,h*.078,j%5?0x74ded1:0xe5df9e,6,4,phase,.078)
  }
 }
}
// Windmills are visible from the forest long before the cave can be seen.
// Give the distant farm its own stage, independent of the underground district.
export function* millStages(scene,noise){
 const village=new T.Group(),estate=batch(),stone=naturalMaterial(noise,'stone')
 village.visible=false;scene.add(village)
 const rotors=[]
 for(const [u,v,h] of highMills){
  yield
  const x=millX+u,z=millZ+v,y=height(x,z)
  estate.beam([x,y-9,z],[x,y+h,z],12,0xc3955d,13,5)
  for(let j=0;j<5;j++)estate.beam([x,y+h*.2*j,z],[x,y+h*.2*j+1.04,z],11.2-j*1.29,j===4?0x534136:0xebd39c,13)
  estate.beam([x,y+h,z],[x,y+h+8,z],6,0x476964,14,.7)
  estate.beam([x,y+h-1,z],[x,y+h-1,z+11],1.28,0x694629,10)
  block(x,z,11,y-9,y+h+7)
  // Deep window reveals, a timber maintenance gallery and its projecting
  // braces describe the scale of a mill even when the sails face away.
  for(let j=0;j<14;j++){
   const a=TAU*j/14,at=(d,v)=>[x+d*sin(a),y+v,z+d*cos(a)]
   estate.box(...at(6.85,h*.76),3.32,.54,2.48,0x6b4227,a)
   estate.beam(at(6.52,h*.61),at(7.65,h*.76),.21,0x714026,5)
   estate.beam(at(7.92,h*.76),at(7.92,h*.76+1.61),.102,0x513128,5)
   estate.box(...at(7.92,h*.76+1.5),3.7,.17,.17,0xc18c52,a)
   if(j%2===0){
    estate.box(...at(6.05,h*.864),1.23,2.88,.84,0x352b28,a)
    estate.box(...at(6.42,h*.864-1.39),1.91,.24,.67,0xe2c9a1,a)
   }
  }
  const b=batch(),R=h*.55
  for(let k=0;k<5;k++){
   const a=TAU*k/5,q=(d,w)=>[d*cos(a)-w*sin(a),d*sin(a)+w*cos(a),0]
   b.beam(q(0,0),q(R,0),.37,0x694329,5,.23)
   for(let j=0;j<6;j++){
    const d=3+(R-3)*j/6,e=3+(R-3)*(j+1)/6
    const cloth=(u,w)=>{const v=q(u,u*w*.268);v[2]=-.085*u*sin(PI*w);return v}
    for(let n=0;n<3;n++)b.quad(cloth(d,n/3),cloth(d,(n+1)/3),cloth(e,(n+1)/3),cloth(e,n/3),j===5?0xb9512a:n===0?0xf6d397:0xffefbf)
   }
   for(let j=0;j<7;j++){let d=3+(R-3)*j/6;b.beam(q(d,0),q(d,d*.27),.093,0x865b41,4)}
  }
  const blade=b.attach(village,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'紡布風車')
  blade.position.set(x,y+h-1,z+11);rotors.push(blade)
 }
 estate.attach(village,stone,'外谷・高地紡布風場',true)
 yield
 const fields=yield* orchard(village,noise)
 return (t,p)=>{
  village.visible=hypot(p.x-5480,p.z-1550)<2300
  if(village.visible)rotors.forEach((o,i)=>o.rotation.z=t*(.37+.041*i)+i*.55+.155*sin(.59*t-i*.63))
  fields(p,t)
 }
}
export function* terraceStages(scene,noise,allocate=()=>true){
 let state=80421
 const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[floor(r()*a.length)]
 const cave=new T.Group(),grove=new T.Group()
 cave.visible=grove.visible=false
 scene.add(cave,grove)
 const lamps=[],canopies=[],beds97=[],rock=batch(),roots=batch(),light=batch(),sand=batch()
 const stone=naturalMaterial(noise,'stone'),leaf=cuticle100(noise)
 const bright=sporeGlass()
 const cool=[0x284959,0x285057,0x476163,0x62797a]
 const glow=[0x4cccd2,0x93eded,0xfaf4ac]
 // Four naturally lit chambers share one continuous upper crust.
 for(const [index,[cx,cz,R]] of wells.entries()){
 yield
  roof111(rock,index,[cx,cz,R])
  lamps.push(shaftLight(cave,cx,cz,R,index))
  for(let i=0;i<(index?10:27);i++){
   let a=i*2.4,D=R*(.92+r()*.23),x=cx+cos(a)*D,z=cz+sin(a)*D
   if(abs(z-1176)<13||hypot(x-3900,z-1176)<34)continue
   const u=4+r()*6,v=1+r()*3,w=3+r()*4
   if(height(x,z)>spring+.6&&abs(z-1176)>21)beds97.push([x,z,u,v,w,a])
  }
 }
 shoreFans97(roots,light)
 yield
 walls111(rock)
 // Keep the pre-existing positions of trees and motes. Their generator
 // previously consumed a draw for each vertex of the old slope walls.
 for(let i=0;i<21*(2*(86+78+22+18+6)+56+48);i++)r()
 yield
 const windRock=escarpment(cave,noise)
 yield
 const pour=sandfall(cave,noise,beds97)
 yield
 sandBeds97(sand,beds97)
 // Branching, mineralised canopy. No duplicate trees on the driving strip.
 function ancient(x,z,H){
  const y=height(x,z)
  let trunk=[x,y-3,z],a=r()*TAU,w=H*.065
  for(let j=0;j<6;j++){
   const top=[x+sin(a+j*.42)*w,y+H*(j+1)/6,z+cos(a+j*.39)*w]
   roots.beam(trunk,top,w*(1.34-j*.148),cool[j%4],11,w*(1.2-j*.148))
   const dx=cos(a+j*2.4),dz=sin(a+j*2.4)
   let end=j<2?[x+dx*w*4.4,height(x+dx*w*4.4,z+dz*w*4.4)-1,z+dz*w*4.4]:[x+dx*w*3.2,top[1]+3,z+dz*w*3.2]
   roots.beam(top,end,w*.63,0x618789,7,w*.17)
   if(j>1){
    const [u,v,b]=end
    canopies.push([u,v,b,w,pick([0x468982,0x286561,0x14495c,0x629e88]),a])
    for(let k=0;k<8;k++){
     const U=u+w*2*cos(k*2.4),B=b+w*1.9*sin(k*2.4),Y=v-2-r()*6
     roots.beam([U,v,B],[U+.25,Y,B],.095,0x4e857a,4,.03)
     if(r()<.54)light.ell(U+.25,Y,B,.13,.28,.13,pick(glow),6,3)
    }
   }
   trunk=top
  }
  block(x,z,w*1.45,y-2,y+H)
 }
 for(let j=0;j<101;j++){
  if(j%8===0)yield
  let x=3845+226*r(),z=1176+(j%2?1:-1)*(23+r()*46)
  if(gap(x,z)<55||hypot(x-3965,z-1147)<23||wells.some(([u,v,R])=>hypot(x-u,z-v)<R+3))continue
  const H=14+20*r()
  if(!(z>1186&&x<4000&&z<1232))ancient(x,z,H)
 }
 const woodCount=roots.idx.length,glintCount=light.idx.length
 for(let i=0;i<475;i++){
  if(i%40===0)yield
  const x=3841+233*r(),z=1176+(i%2?1:-1)*(14+r()*52)
  if(gap(x,z)<32||hypot(x-3954,z-1159)<12)continue
  let h=.27+2.5*r()**2
  for(let j=0;j<4;j++){
   const a=r()*TAU,u=x+cos(a)*h*.56,v=z+sin(a)*h*.56
   const y=height(x,z)
   if(y<spring+.09)continue
   const colour=pick(glow) // keep the existing seeded distribution
   if(j!==2)flush100(roots,light,x,y,z,u,v,h,j,colour)
  }
 }
 yield
 const motes=new Float32Array(4100*3),beds=new Float32Array(motes.length/3)
 for(let i=0;i<motes.length;i+=3){
  let j=floor(r()*4),[x,z,R]=wells[j],a=r()*TAU,d=R*(.78+.21*r())
  const X=x+d*cos(a),Z=z+d*sin(a),bed=beds[i/3]=height(X,Z)
  motes.set([X,bed+r()*(shell(X,Z)-bed),Z],i)
 }
 const dustG=new T.BufferGeometry(),att=new T.BufferAttribute(motes,3)
 dustG.setAttribute('position',att)
 const fall=new T.Points(dustG,new T.PointsMaterial({color:0xfff4ca,size:.133,transparent:true,opacity:.49,depthWrite:false}))
 cave.add(fall)
 yield
 const vault=rock.attach(cave,limestone(noise),'風蝕穹頂與岩拱')
 // At the forest's streaming boundary use every fourth radial band.
 // Keep every shared border, shaft throat and wall sample at full resolution.
 yield
 const skyRock=batch(),nearRoof=vault.geometry
 for(const [index,w] of wells.entries())roof111(skyRock,index,w,6)
 walls111(skyRock)
 const farRoof=skyRock.geometry()
 yield
 const ancientRoot=roots.attach(cave,leaf,'石化林')
 yield
 const lampsNear=light.attach(cave,bright,'晶果')
 sand.attach(cave,stone,'落砂')

 // Transition from wind-powered farms to spore towers across the dry stream.
 yield
 const canopy=yield* sporewood(grove,noise)
 yield
 // Hidden actors and underground flora have much shorter sight ranges
 // than the outer rock silhouette. Build once, ahead of their own horizon.
 let deep,niches,glowBank,move,flight,yard
 const strand=shoreline(cave,noise)
 return (dt,t,p,cam)=>{
  cave.visible=hypot(p.x-3960,p.z-1176)<3150
  grove.visible=hypot(p.x-4480,p.z-1260)<2200
  const well=hypot(p.x-3960,p.z-1176),farm=hypot(p.x-5511,p.z-1527)
  if(!yard&&allocate(farm,440))yard=paddock(scene,noise)
  if(!flight&&allocate(min(farm-205,hypot(p.x-4144,p.z-1144)-243,
     hypot(max(4120-p.x,p.x-4910,0),max(p.z-1850,0))),0))flight=fliers(scene)
  if(!move&&allocate(hypot(p.x-3480,p.z-1120),1840))move=procession(scene)
  if(!deep&&allocate(well,490))deep=hollow(cave,noise)
  if(!niches&&allocate(well,930))niches=niches100(cave,leaf)
  if(!glowBank&&allocate(min(hypot(p.x-4430,p.z-1176)-744,well-930-max(0,p.y-200)*1.24),0))glowBank=petrified(cave,grove,canopies)
  if(grove.visible)canopy(p,t)
  if(cave.visible){
   const distance=hypot(p.x-3960,p.z-1176)
   vault.geometry=distance>(vault.geometry===farRoof?1670:1800)?farRoof:nearRoof
   // Ground shoots lie behind the outer wall at distance. Keep the same
   // baked buffer, with only the original trees in the distant draw.
   ancientRoot.visible=lampsNear.visible=hypot(p.x-3960,p.z-1176)<930+Math.max(0,p.y-200)*1.24
   const close=hypot(p.x-3960,p.z-1176,p.y-115)<391
   ancientRoot.geometry.setDrawRange(0,close?Infinity:woodCount)
   lampsNear.geometry.setDrawRange(0,close?Infinity:glintCount)
   deep?.(p,t);strand(p);windRock(p,t);pour(p,t);niches?.(dt,t,p,cam)
   for(const shade of lamps)shade(p)
  }
  if(inside(p.x,p.z)&&p.y<242){
   for(let i=1;i<motes.length;i+=3){
    const low=beds[(i-1)/3],v=motes[i]-dt*(6+i%9)
    motes[i]=v<low?shell(motes[i-1],motes[i+1]):v
   }
   att.needsUpdate=true
  }
  glowBank?.(p,t);yard?.(dt,t,p);flight?.(dt,t,p);move?.(dt,t,p,cam)
 }
}
