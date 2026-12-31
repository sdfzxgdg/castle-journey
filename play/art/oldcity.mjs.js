import * as T from '../vendor/three.module.min.js'
import {tiers} from '../atlas.mjs.js'
import {random,sin,cos,hypot,abs,tau,PI,batch,shade} from '../sculpt.mjs.js'
import {garlands} from './terrace-greens.mjs.js'
import {sprays,leaves,scatter,plantation,talus} from './canopy.mjs.js'
import {reservoirs} from './garden-walls.mjs.js'
import {gardenLayer} from './moon52-orchard.mjs.js'
import {moonCourt} from './moon52-court.mjs.js'
import {field} from './verge.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {min,max,sqrt}=Math
const position=(u,e,r)=>[r*sin(e)*sin(u),810-r*cos(e),r*sin(e)*cos(u)]
const at=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
const mix=(a,b,t)=>a+(b-a)*t
// Recessed overlapping plates follow the actual collision hull. Structural
// ribs, conduits, roots and the stone cornice are separate from the blue core.
export function underside(basin,metal,lights,stone,stop){
 const rand=random(8452),pick=c=>c[Math.floor(c.length*rand())]
 const plates=batch(),joints=batch(),wood=batch(),fissures=batch()
 const steel=[0x41666a,0x648282,0x3b5b60,0x635c49,0x696b53,0x305b5b],alloy=[0xaf874c,0xb3a078,0x517b70,0x43655b,0x7a6e4c]
 for(let row=0;row<20;row++){
  const e0=.164+row*.0614,e1=e0+.0588,n=Math.floor(16+82*sin(e0))
  for(let j=0;j<n;j++){
   const a=(j+.5*(row%2))*tau/n,da=tau/n
   const bias=sin(a*3+e0*5)+.67*cos(a*9.8-e0*6.3)+.3*sin(j*2.4)
   const shell=bias>.71
   const tint=pick(shell?[0x536a62,0x7d7e68,0x737c67,0x4a6c5a]:steel)
   const R=shell?498+rand()*2.4:493+rand()*2.43
   const fractured=sin(a*14+row*.38)>.938&&row>=5
   const face=(t,l,r=R)=>position(a+da*(.017+.966*t),mix(e0,e1,l),r)
   if(!fractured){
    for(let k=0;k<3;k++){
     const x=k/3,u=x+1/3
     plates.quad(face(x,0),face(u,0),face(u,1),face(x,1),tint,1.09-.16*k)
     plates.quad(face(x,0,487),face(u,0,487),face(u,0),face(x,0),0x2b433f)
     plates.quad(face(x,1,488),face(x,1),face(u,1),face(u,1,488),0x456056)
    }
    for(let k of [0,1])plates.quad(face(k,0,487),face(k,0),face(k,1),face(k,1,487),0x455354)
   }
   if(fractured||shell&&j%2===0){
    const q=pick(alloy)
    for(const t of [.11,.89])joints.beam(face(t,.01,497.4),face(t,.98,498.6),1.47,q,6)
    if(fractured){
     joints.beam(face(.08,.19,495),face(.89,.19,495),1.31,q,6)
     joints.beam(face(.08,.82,495),face(.89,.82,495),1.31,q,6)
     fissures.beam(face(.51,.087,491),face(.51,.89,491),.731,0x70e7f3,6,.62)
    }
   }
  }
 }
 // The underside has ribs of varying width. Near the equator the ribs stop
 // against deep stone brackets that support the lower garden.
 for(let i=0;i<55;i++){
  const a=i*tau/55,d=tau/55,h=733+9.7*sin(a*6),k=pick(alloy)
  const u=(f,r,H)=>at(a+d*f,r,h+H)
  for(const j of [-.41,.41]){
   const A=u(j,468,-36),B=u(j*.91,585,1.1),C=u(j*.78,762,35)
   metal.beam(A,B,10.6,k,8,9.8);metal.beam(B,C,10.65,k,8,13.3)
   metal.beam(u(j*.56,568,33),u(j*.72,632,7),4.5,k,6)
   metal.beam(u(j*.72,632,7),u(j*.55,677,33),4.8,k,7)
  }
  for(let j=-1;j<=1;j++){
   const A=u(j*.218,509,1),B=u(j*.219,531,18)
   metal.beam(A,B,5.7,0x72633e,9)
  }
  const col=pick([0xb49d6b,0x7f795d,0x756743,0x837955])
  const bracket=(p,y,r)=>u(p,r,y)
  for(const off of [-1,1]){
   const P=off*.25,Q=off*.44
   stone.quad(bracket(P,-1,745),bracket(Q,22,802),bracket(Q,54,812),bracket(P,28,744),col)
   stone.quad(bracket(P,-1,745),bracket(-P,-1,745),bracket(-Q,22,802),bracket(Q,22,802),col,.6)
  }
 }
 // A massive tree clings to the gaps between metal gores. Narrow roots
 // follow the taper, the surviving fibres lift off the hull in small loops.
 for(let j=0;j<23;j++){
  const a=j*2.4+.6,lon=.4*sin(a*3.1),n=9+Math.floor(18*rand())
  const w=5+12*rand(),end=1.31-rand()*.68
  const hue=pick([0x77593c,0x574732,0x765238,0x483c2e])
  let prev=at(a,484,747)
  for(let i=0;i<n;i++){
   const f=(i+1)/n,A=a+lon*f+.05*sin(f*11+j)
   const e=1.397-f*end,L=505+f*4.1+sin(f*17+a)*5.
   const p=position(A,e,L),width=w*(1-f*.918)
   wood.beam(prev,p,width+1.4,hue,8,width)
   if(i%5===3){
    let b=prev
    for(let k=0;k<5;k++){
     const q=position(A+.05*k*(i%2?1:-1),e-.034*k-.05,501+8*sin(k*.81))
     wood.beam(b,q,width*(.43-.079*k),k===0?hue:0x766243,6,width*(.36-.065*k));b=q
    }
   }
   if(i%4===0)wood.beam(prev.map((x,l)=>x+(l===1?.2:1)*width*.64),p,width*.43,0x516436,6,width*.416)
   if(i%4===0)stop(p[0],p[2],width+2,p[1]-width,p[1]+width)
   prev=p
  }
 }
 // Circular inspection recesses around the light well.
 for(let j=0;j<83;j++){
  const a=tau*j/83,A=at(a,86,318),B=at(a,131,330)
  metal.beam(A,B,2.32,j%2?0x645a36:0x485952,6,4.83)
  if(j%4===0)lights.beam(at(a,77,316),at(a,114,321),1.42,0x8bdedd,6,.43)
 }
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.28,side:T.DoubleSide,emissive:0x10231f})
 finishSurface(m,'town')
 const shell=plates.attach(basin,m,'風蝕銅甲・錯縫承重板')
 const brace=joints.attach(basin,m,'榫卯和風道')
 const bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x100d05})
 finishSurface(bark,'bark')
 const rootwork=wood.attach(basin,bark,'老樹・攀附根網')
 fissures.attach(basin,new T.MeshBasicMaterial({vertexColors:true}),'機芯縫光')
 return distance=>{shell.visible=distance<4722;brace.visible=distance<2640;rootwork.visible=distance<3706}
}
export function terraces(root,trees,ivy){
 const r=random(4783),verdure=[],masonry=batch()
 const gaps=[0x7c7967,0xa89775,0x99937d,0xc1aa85]
 for(let j=0;j<tiers.length;j++){
  const [radius,y]=tiers[j]
  for(let i=0;i<19;i++){
   const a=(i+.631*j+r()*.31)*tau/19
   if(cos(a-.497)>.92&&j<2)continue
   const span=(.09+.23*r())*radius
   const k=8+Math.floor(span/13)
   for(let l=0;l<k;l++){
    const t=l/k,A=a+(t-.5)*span/radius,d=radius-2.4+3.41*sin(t*4.81)
    const w=5+10*r(),h=w*(.29+.88*r())
    const p=at(A,d,y+.173*w)
    if(i%4===3){
     masonry.box(p[0],y-h*.49,p[2],w*1.04,h,11,gaps[l%4],A)
     continue
    }
    verdure.push([p[0],y-.06*w,p[2],w*1.27,h,w*1.24,i%3===1?0x558130:0x497329,A])
    if(r()>.49){
     const end=at(A+.024,d+7.11,y-h*(1.2+2.2*r()))
     trees.beam(p,end,1.38,0x64543b,6,.22)
     ivy.push([end[0],end[1],end[2],3.9,y-end[1],4.51,0x53913d,A])
    }
   }
  }
 }
 const sky=masonry.attach(root,finishSurface(new T.MeshLambertMaterial({vertexColors:true}),'rock'),'風化雉堞',true)
 const leaf=garlands(root,verdure,'Hedge','外環・懸園',3625,true)
 const strands=garlands(root,ivy,'Ivy','千尺青藤',2610)
 return (d,p,lite)=>{
  leaf(d,p,lite)
  strands(d,p,lite)
  sky.visible=d<2650
 }
}
// The private interior and exterior have different origins. Grow edges from
// actual garden faces, sampling the local walking floor before placing plants.
export function moonGarden(city,walker,gx,gz,gy){
 const buds=[],court=moonCourt(city,walker,buds),r=random(3845),beds=[],shrubs=[],stones=[],plants=[],ground=[],masonry=batch()
 const inside=(x,z)=>hypot(x-gx,z-gz)<1.92||hypot(x-25.9,z+58.83)<2.4
 for(let i=0;i<3830;i++){
  const a=tau*r(),R=2.4+sqrt(r())*37,x=gx+sin(a)*R,z=gz+cos(a)*R
  if(inside(x,z)||abs(x-23.2)<2.2&&abs(z+63)<9)continue
  const y=walker.floor(x,z,gy)
  if(!Number.isFinite(y)||abs(y-gy)>.385||y>234.037)continue
  const patch=.71*sin(x*.64)+.66*cos(z*.53)+.26*sin(x*.53+.62*z)
  if(patch+1.11*r()<.22)continue
  const w=.21+.57*r(),h=w*(.39+.6*r())
  ground.push([x,y-.041,z,w,h,w,.3+sin(a*3)>.34?0xb4b85d:0x95a745,a])
  if(i%12===0&&patch>-.1)beds.push([x,y-.039,z,w*.61,h*.88,w*.6,0xffffec,x])
  if(i%31===1&&patch>.44)shrubs.push(['Ivy',x,y-.1,z,w*1.2,h*1.4,w,0x6c9e45,x])
  if(i%52===3)stones.push(['Granite14',x,y-.213,z,w,.31,w*.676,0x918e6e,a])
 }
 const pockets=new Set()
 const roots=city.group.children.filter(m=>m.isMesh&&[7,8,27,28,29,34,39,41].includes(parseInt(m.name)))
 for(const mesh of roots){
  const geo=mesh.geometry,I=geo.index,p=geo.attributes.position
  const leaf=parseInt(mesh.name)===41,trunk=parseInt(mesh.name)===8,v=new T.Vector3(),w=new T.Vector3(),e=new T.Vector3()
  for(let j=0;j<(I?I.count:p.count)-2;j+=3){
   if(r()>(leaf?.061:trunk?.373:.119))continue
   const q=(j)=>I?I.getX(j):j
   v.fromBufferAttribute(p,q(j));w.fromBufferAttribute(p,q(j+1));e.fromBufferAttribute(p,q(j+2))
   const point=v.clone().lerp(w,r()*.82).lerp(e,.15+r()*.47)
   const {x,y,z}=point
   const d=hypot(x-gx,z-gz)
   if(y<188||y>301||d>225||inside(x,z)||abs(y-gy)<3.4&&d<16)continue
   // The old sampler gave the densest geometry the largest plants.
   // On the upper walk every blade of grass emitted a five-metre hedge.
   // Retain growth on overhanging limbs, keep foot and face level open.
   if(leaf&&y<256.814||x>95&&z>-39&&z<28&&y>249&&y<255.619)continue
   const big=leaf||trunk
   const stride=big?3.141:1.324
   const code=Math.round(x/stride)*1000000+Math.round(z/stride)*1000+Math.round(y/stride)
   if(pockets.has(code))continue
   pockets.add(code)
   const R=big?.74+1.254*r():.232+.51*r()
   if(!big&&sin(z*.16+x*.14)+cos(x*.47-z*.13)<.41)continue
   plants.push([x,y-.51*R,z,R,R*1.32,R*.83,leaf?0x447328:r()>.38?0x50823a:0x82943a,x])
   if(r()>.92){
    const h=R*(.76+r()*1.19)
    masonry.beam([x,y,z],[x+.24,y-h,z+.33],.041*R,0x5a642e,5,.012*R)
    plants.push([x+.217,y-h,z+.33,.26*R,h*.71,.29*R,0x619137,x])
   }
  }
 }
 // The orchard now grows from the measured boughs in the original model.
 const wallParts=reservoirs(city,plants)||[]
 const near=[],high=[],east=[],remote=[]
 for(const [x,y,z,w,h,d,c,a] of plants){
  const R=hypot(x-gx,z-gz),S=hypot(x-125,z+7)
  if(R<4.081&&y<239.92||S<24&&y<255.635&&y>250)continue
  const q=S<49?east:R<57?near:y>246?high:remote
  const factor=min(1,(R<48&&y<250?.89:1.86)/w)
  q.push([x,y,z,w*factor,h*factor,d*factor,c,a])
 }
 const foliage=leaves()
 const ivy=(q,name)=>scatter(city.group,sprays('Ivy'),q,foliage,'月泉・攀岩常春藤'+name,false)
 const groups=[ivy(near,'塔'),ivy(east,'庭'),ivy(high,'冠'),ivy(remote,'廊')]
 const garden=gardenLayer(city,walker,ground,gx,gz,buds),flowers=field(city.group,beds,'bloom')
 const stems=masonry.attach(city.group,new T.MeshLambertMaterial({vertexColors:true}),'破牆垂鬚')
 const boulders=talus(city.group,stones,finishSurface(new T.MeshLambertMaterial({vertexColors:true}),'rock'))
 const low=plantation(city.group,shrubs)
 return p=>{
  const d=hypot(p[0]-gx,p[2]-gz)
  low(d);court(p);garden(p)
  for(const m of [flowers,...boulders])if(m)m.visible=d<94
  for(const m of wallParts)if(m)m.visible=d<247
  const e=hypot(p[0]-125,p[2]+7)
  for(let k=0;k<groups.length;k++){
   const flora=groups[k];if(!flora)continue
   flora.visible=k===0?d<119:k===1?e<96:d<247
   flora.castShadow=k===0?d<72:k===1&&e<72
  }
  if(stems)stems.visible=d<247
 }
}
