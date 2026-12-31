// 08-田蝶. The body is shared by all poses. Legs, feelers and the feeding
// tube use one small dynamic mesh, with six independent flower contacts.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {soft,sweep} from './anatomy.mjs.js'
import {wing77} from './wild-site77-butterfly-wing.mjs.js'
const {PI,sin,cos,min,max,abs,hypot}=Math
const TAU=2*PI
const v3=(...p)=>new T.Vector3(...p)
function body77(){
 const b=batch(),r=random(247)
 function oval(x,y,z,w,h,d,paint,n=12,K=9){
  const tint=(a,t)=>typeof paint==='function'?paint(a,t):paint
  const low=b.pt(x,y-h,z,tint(0,-1),.74),top=b.pt(x,y+h,z,tint(0,1),1.04)
  let last
  for(let k=1;k<K;k++){
   const angle=PI*(k/K-.5),ring=[],s=sin(angle),q=cos(angle)
   for(let i=0;i<n;i++){
    const a=TAU*(i+.27*(k%2))/n
    ring.push(b.pt(x+w*q*cos(a),y+h*s,z+d*q*sin(a),tint(a,s),.91+.14*s))
   }
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    if(k===1)b.idx.push(low,ring[i],ring[j])
    if(k===K-1)b.idx.push(top,ring[j],ring[i])
   }
   if(last)b.band(last,ring)
   last=ring
  }
 }
 // The abdominal rings narrow into the ochre tail.
 const honey=0xaf7433,brindle=0x73501e
 sweep(b,[[0,13,-15],[0,12.9,-21],[0,12,-29],[0,10.8,-37],[0,10.2,-42]],
  [3.42,3.77,2.9,1.89,.29],u=>u>.9?0x88532e:0xc58843,12,14,.925,[1,0,0])
 for(let i=0;i<7;i++){
  const z=-21-i*3.08,q=i/6,w=3.985-1.76*q*q
  oval(0,12.96-2.54*q,z,w*.926,w,2.018,(a,v)=>v<-.32?honey:sin(a)<-.64?0x96612f:0xdfad62,12,6)
 }
 oval(0,13.69,-11.95,5.91,6.069,10.94,(a,s)=>s>.57?0xc18c36:cos(7*a)>.23?0x875021:brindle,18,11)
 oval(0,14.31,-.331,4.49,4.72,4.839,0x9f692b,17,10)
 for(const sign of [-1,1]){
  oval(3.797*sign,14.71,.691,2.108,3.151,3.137,(a,t)=>t>.655?0x5b3a24:cos(8*a+8*t)>.42?0x442515:0x2c1811,15,11)
  oval(5.223*sign,16.068,2.217,.497,.56,.452,0xfff4c7,8,6)
  oval(5.576*sign,15.428,2.166,.173,.214,.161,0xd1a56d,6,5)
 }
 // Short hairs follow the thorax, tapering toward the abdomen and cheeks.
 for(let i=0;i<124;i++){
  const a=TAU*r(),torso=i<95,t=torso?r()*1.71-.82:r()*1.32-.69
  const d=Math.sqrt(1-t*t),x=cos(a)*d,y=sin(a)*d
  const q=torso?[x*5.63,13.69+y*5.83,-11.95+10.4*t]:[x*4.28,14.31+y*4.61,-.331+4.59*t]
  const n=torso?1.41+r()*2.379:.87+r()*.947
  b.beam(q,[q[0]+n*x*.58,q[1]+n*y*.536,q[2]-n*(torso?.98:.44)],
   .195+r()*.172,[0x986324,0xdca54d,0x754112,0xc69445][i%4],4,.025)
 }
 return b.geometry()
}
// Transport the cross section along the tube rather than billboarding it.
function filaments77(){
 const b=batch(),paths=[],side=v3(),tangent=v3(),normal=v3(),binormal=v3(),point=v3(),delta=v3()
 const colour=0x74411e,bronze=0xb57836
 function tube(count,sides,radii,paint){
  const axis=Array.from({length:count},()=>v3())
  const index=paths.length?paths.at(-1).end:0
  let last
  for(let j=0;j<count;j++){
   const ring=[]
   for(let i=0;i<sides;i++)ring.push(b.pt(0,0,0,paint(j),.95+.096*cos(TAU*i/sides)))
   if(last)b.band(last,ring)
   if(!j||j===count-1)for(let i=2;i<sides;i++){
    if(!j)b.idx.push(ring[0],ring[i-1],ring[i])
    else b.idx.push(ring[0],ring[i],ring[i-1])
   }
   last=ring
  }
  const cs=[],sn=[]
  for(let i=0;i<sides;i++){cs.push(cos(TAU*i/sides));sn.push(sin(TAU*i/sides))}
  paths.push({index,end:index+sides*count,sides,radii,cs,sn,axis})
  return axis
 }
 const feet=[]
 for(const sign of [-1,1])for(let j=0;j<3;j++){
  const axis=tube(8,6,[.829,.698,.645,.49,.456,.355,.284,.097],i=>i<2||i>4?colour:bronze)
  axis[0].set(sign*2.716,10.31,-7.39-j*4.498)
  feet.push({sign,j,axis})
 }
 const feelers=[-1,1].map(()=>tube(12,7,[.429,.34,.305,.291,.265,.265,.259,.273,.517,.829,.768,.142],j=>j>=8?bronze:0x62361e))
 const mouth=tube(24,6,Array.from({length:24},(_,i)=>.39-.224*i/23),()=>0x643616)
 const geo=b.geometry(),p=geo.attributes.position,n=geo.attributes.normal
 p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage)
 geo.boundingSphere=new T.Sphere(v3(0,5,-8),79)
 function commit(){
  for(const {index,sides,radii,axis,cs,sn} of paths){
   side.set(1,0,0)
   for(let j=0;j<axis.length;j++){
    tangent.subVectors(axis[min(axis.length-1,j+1)],axis[max(0,j-1)]).normalize()
    if(abs(side.dot(tangent))>.999)side.set(0,0,1)
    side.addScaledVector(tangent,-side.dot(tangent)).normalize()
    binormal.crossVectors(side,tangent)
    for(let i=0;i<sides;i++){
     normal.copy(side).multiplyScalar(cs[i]).addScaledVector(binormal,sn[i])
     point.copy(axis[j]).addScaledVector(normal,radii[j])
     const v=index+j*sides+i
     p.setXYZ(v,point.x,point.y,point.z);n.setXYZ(v,normal.x,normal.y,normal.z)
    }
   }
  }
  p.needsUpdate=n.needsUpdate=true
 }
 function pose(t,u,tuck,sip,watch,contact){
  for(const [k,{sign,j,axis:l}] of feet.entries()){
   // The forelegs release first, then the two aft pairs. Reach for the
   // flowers before the downstroke ends on the other side.
   const fold=soft(.003+j*.008,.118+j*.018,u)*soft(.963+j*.012,.841+j*.019,u)
   l[6].set(sign*(4.158+j*.715),4.83-j*2.231,-12-j*9.886)
   if(fold<1)l[6].lerp(contact[k],1-fold)
   delta.subVectors(l[6],l[0])
   l[1].copy(l[0]).addScaledVector(delta,.179);l[1].x+=sign*1.871
   l[2].copy(l[0]).addScaledVector(delta,.394)
   l[2].x+=sign*(3.83-2.43*fold);l[2].y+=4.566-2.37*fold;l[2].z+=(1-j)*3.271
   l[3].lerpVectors(l[2],l[6],.157)
   l[4].lerpVectors(l[2],l[6],.748);l[4].z-=1.264
   l[5].lerpVectors(l[4],l[6],.812);l[5].x+=sign*.641
   l[7].copy(l[6]);l[7].x-=sign*.479;l[7].z+=.638;l[7].y+=.149
  }
  for(const [k,axis]of feelers.entries()){
   const sign=k?1:-1
   const sway=sin(t*3.27+k*3.5)+watch*1.791
   for(let i=0;i<axis.length;i++){
    const s=i/11
    axis[i].set(sign*(1.58+14.64*s+s*s*sway),17.17+(11.93-5*tuck)*s+2.893*sin(PI*s)+s*sway,2.019+16.62*s)
   }
  }
  for(let i=0;i<mouth.length;i++){
   const s=i/(mouth.length-1),a=s*TAU*1.477,r=2.183-1.887*s
   const z=3.18+r*sin(a),y=11.684-2.183+r*cos(a)
   mouth[i].set(0,y+(11.684*(1-s)-y)*sip,z+(3.18*(1-s)+2.586*sin(s*PI)-z)*sip)
  }
  commit()
 }
 return {geo,pose,feet,feelers,mouth}
}
export function butterfly77(fly){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x100903})
 function part(name,g){
  const m=new T.Mesh(g,mat)
  fly.add(m);m.name=name
  return m
 }
 part('頭胸、複眼與分節腹部',body77())
 const move=filaments77()
 part('六足、棒狀觸角與口器',move.geo)
 const fore=wing77(true),hind=wing77(false),wings=[]
 for(const sign of [-1,1])for(const front of [true,false]){
  const wing=part((sign<0?'左':'右')+(front?'前翅':'後翅'),front?fore:hind)
  wing.position.set(sign*(front?3.554:4.219),front?18.147:16.985,front?-9.704:-14.619)
  wing.scale.x=sign
  wings.push({sign,front,wing})
 }
 function pose(t,u,notice,contact){
  const tuck=soft(0,.142,u)*soft(1,.824,u)
  const wake=soft(0,.757,notice)
  const phase=.5+.5*cos(t*1.982)
  const rest=.549+.871*soft(.041,.733,phase)
  const flap=soft(0,.077,u)*soft(1,.891,u)
  const sip=soft(.27,.537,phase)*(1-wake)*(1-soft(0,.049,u)*soft(1,.959,u))
  for(const {sign,front,wing}of wings){
   const a=t*33.7-(front?0:.205)
   const ascent=.663+.816*sin(a)+.066*sin(2*a-.45)
   const close=rest-.139*wake+.027*sin(t*3.24+.606*sign)
   const angle=close+(ascent-close)*flap
   wing.rotation.set(.046*flap*cos(a),sign*(.036+.043*flap*cos(a)),sign*(angle-(front?0:.089)),'ZXY')
  }
  move.pose(t,u,tuck,sip,notice,contact)
 }
 return {pose,move,wings}
}

