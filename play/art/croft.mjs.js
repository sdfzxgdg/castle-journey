// Grazing boundaries are walkable at the gates. A trestle is the
// visible obstruction. Use its thin footprint rather than a large circle.
import * as T from '../vendor/three.module.min.js'
import {height,waterY,collision,parcel} from '../atlas.mjs.js'
import {batch,cos,sin,min,abs,hypot,random,tau,shade} from '../sculpt.mjs.js'
import {runs,gateGrowth} from './sheep-gates.mjs.js'
import {plantation} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {stepAt as sm} from './folds.mjs.js'
import {fieldEar77} from '../inhabitants/field-birds77.mjs.js'
const cream=0xf5e6bb,beak=0x382e25,scarf=0xa53f2a,back=0x2d3b53
const patch=new Map()
export function swallow(parent,index){
 const body=batch(),pinion=batch(),skull=batch(),b=new T.Group()
 const paint=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 body.ell(0,.02,0,.048,.049,.106,cream,13,8)
 body.ell(0,.039,-.002,.049,.038,.108,back,13,8)
 skull.ell(0,.013,0,.041,.04,.048,0x34485f,15,9)
 skull.ell(0,-.007,.023,.038,.029,.032,scarf,10,6)
 skull.beam([0,.01,.041],[0,.009,.088],.014,beak,7,.0008)
 const alae=[]
 for(let s of [-1,1]){
  skull.ell(.034*s,.016,.021,.008,.009,.01,0x151311,7,6)
  skull.ell(.038*s,.019,.026,.003,.003,.003,cream,5,4)
  body.beam([.013*s,.019,.02],[.02*s,-.048,.009],.0031,beak,5)
  for(const k of [-1,1])body.beam([.02*s,-.048,.009],[s*.02+.007*k,-.05,.031],.0015,beak,4)
  body.quad([0,.06,-.046],[.043*s,.047,-.064],[.047*s,.079,-.199],[0,.037,-.114],back)
 }
 for(let q=0;q<8;q++){
  const p=(f,m)=>[.004+f*(.118+.014*q),.009*f+.024*sin(f*2.712),.035-.012*q-.093*f*f+m*(.023-.01*f)]
  pinion.quad(p(0,-1),p(.53,-1),p(1,0),p(.57,1),q>2?back:0x576575)
  pinion.quad(p(0,1),p(0,-1),p(.57,-.64),p(.57,1),q>2?back:0x576575)
 }
 function attach(b,name){
  if(!patch.has(name))patch.set(name,b.geometry())
  const o=new T.Mesh(patch.get(name),paint);o.receiveShadow=true;o.castShadow=true
  o.name=name;return o
 }
 const skullPart=attach(skull,'燕・頭頸')
 skullPart.position.set(0,.066,.082)
 b.add(attach(body,'燕・尾叉'),skullPart)
 for(const s of [-1,1]){
  const m=attach(pinion,'燕・飛羽')
  b.add(m);m.scale.x=s;m.position.set(s*.029,.048,0)
  alae.push([m,s])
 }
 b.scale.setScalar(1.18)
 parent.add(b)
 b.name='牧籬燕 '+index
 const animate=(x,y,z,angle,phase,flight,bank,glide,cue=null)=>{
  b.position.set(x,y,z)
  b.rotation.set(-.229*flight*cos(phase*.07),angle,bank,'YXZ')
  skullPart.rotation.set(.24*sin(phase*.12),.56*cos(phase*.17)*(1-flight),0)
  for(const [m,s] of alae)m.rotation.set(.08*cos(phase),s*1.064*(1-flight),s*(-.456+flight*(.681+.894*sin(phase)*(1-glide))),'YZX')
  if(!cue)return
  const {start,turn,side}=cue.ear,weight=(1-flight)*(start+turn)
  if(weight<=0)return
  // Feet stay on the post. Raise the head first and part the near wing.
  const target=1.23*Math.tanh(cue.angle)+.135*side
  skullPart.rotation.y+=(target-skullPart.rotation.y)*min(1,.83*weight+turn*.47)
  skullPart.rotation.x-=.41*weight
  skullPart.rotation.z=-.263*side*turn*(1-flight)
  for(const [m,s] of alae){
   const lift=start*(s===side?.53:.36)*(1-flight)
   m.rotation.y-=s*lift*.62;m.rotation.z+=s*lift
  }
 }
 animate.head=skullPart
 return animate
}
export function grazeland(scene,soil){
 const rails=batch(),foot=batch(),delicate=batch(),r=random(74282),perches=[],list=[],station=new T.Group()
 const timber=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town')
 const oak=0x754929,pale=0x9e7653,bolt=0x523e28
 scene.add(station)
 function line(x,z,U,V,sections,breaks=[],birds=[]){
  const a=Math.atan2(V-z,U-x),s=sin(a),c=cos(a)
  let old
  for(let i=0;i<=sections;i++){
   const t=i/sections,q=Math.sin(t*4.4)*.48
   const X=x+t*(U-x)-q*s,Z=z+t*(V-z)+q*c,Y=height(X,Z)
   if(collision(X,Y,Z,.36,1.35)||Y<waterY(X,Z)+.2){old=null;continue}
   const h=1.109+.245*r(),j=(r()-.5)*.21,k=(r()-.5)*.145
   const next=[X+j*.63,Y,Z+k*.63]
   rails.beam([X,Y-.35,Z],[X+j,Y+h,Z+k],.13,shade(oak,.76+r()*.53),6,.089)
   rails.beam([X+j,Y+h,Z+k],[X+j,Y+h+.017,Z+k],.092,pale,6)
   if(birds.includes(i))perches.push([X+j,Y+h+.076,Z+k])
   if(old&&!breaks.includes(i)){
    const [u,H,v]=old
    const d=hypot(next[0]-u,next[2]-v)
    const L=Math.atan2(next[2]-v,next[0]-u)
    parcel((u+next[0])*.5,(v+next[2])*.5,d+.12,.201,min(H,Y)-.25,Math.max(H,Y)+1.07,L,true)
    for(let n of [.435,.963]){
     const l=-s*.121,m=c*.121
     const A=f=>[u+l+f*(next[0]-u),H+n+f*(Y-H)-.048*sin(f*3.14159),v+m+f*(next[2]-v)]
     for(let f of [0,.5])rails.beam(A(f),A(f+.5),.094,shade(pale,.72+r()*.32),5,.083)
     delicate.beam([u+l,H+n,v+m],[u+l*2,H+n,v+m*2],.021,bolt,5)
    }
    if(i%10===1)rails.beam([u,H+.15,v],[next[0],Y+1,next[2]],.079,oak,5)
   }else parcel(X,Z,.19,.19,Y-.1,Y+h,a)
   old=next
   if(i%3!==1){
    for(let k=0;k<3;k++){
     const u=X-s*(r()-.5)+c*(r()-.5)*1.74,v=Z+c*(r()-.5)+s*(r()-.5)*1.74,H=height(u,v)
     const w=gateGrowth(u,v,.24+r()*.42)
     list.push([k%2?'Blossom':'Hedge',u,H-.107,v,1.79*w,w,.94*w,k%2===1?0xdee4a8:0x728333,a+.73*r()])
    }
    for(let k=0;k<3;k++){
     const u=X+r()-.5,v=Z+r()-.5,R=.072+.23*r(),H=height(u,v)
     foot.ell(u,H,v,R*1.51,R*.75,R,0x877c6a,6,3,r(),.19)
    }
   }
   soil.paint(X,Z,1.63,1.2,.28)
  }
 }
 for(const args of runs)line(...args)
 const stands=plantation(station,list),live=perches.map((xyz,i)=>{
  const anim=swallow(station,i)
  return {xyz,anim,ear:fieldEar77('swallow',anim.head,i),launched:-100,orientation:i*2.39}
 })
 rails.attach(station,timber,'草原・放牧界樁與柵欄',true)
 const nuts=delicate.attach(station,timber,'柵欄・銷帽'),stones=foot.attach(station,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock'),'籬下坡腳')
 const tick=(t,p,s)=>{
  const d=hypot(p.x-1522,p.z-6526,p.y-75)
  station.visible=d<755
  if(!station.visible)return
  nuts.visible=d<117;stones.visible=d<278
  stands(d*2.84)
  for(let i=0;i<live.length;i++){
   const a=live[i],[x,y,z]=a.xyz,D=hypot(p.x-x,p.z-z,p.y-y)
   const threat=D<4.2||s&&hypot(s.x-x,s.z-z,s.y-y)<13
   const perched=t-a.launched-(a.hold||0)>=10.9
   const cue=a.ear(t,perched&&!threat&&daylight.night<.72)
   if(perched&&(threat||cue.launch!==null||daylight.night<.18&&sin(t*.259+i*2.21)>.99932)){
    a.launched=t;a.hold=0;a.last=t;a.bearing=threat?Math.atan2(x-p.x,z-p.z):cue.launch??i*2.39
   }
   // At the end of the loop keep flying if the perch is still occupied.
   const age=t-a.launched,priorHold=a.hold||0
   if(threat&&age-priorHold>5.09&&age-priorHold<8.87)a.hold=priorHold+min(.1,Math.max(0,t-a.last))
   a.last=t
   const f=Math.max(0,Math.min(1,(age-(a.hold||0))/10.87)),l=sin(f*Math.PI)
   const flight=sm(0,.029,f)*(1-sm(.933,1,f))
   const u=(a.bearing??a.orientation)+f*tau*1.49+(a.hold||0)*.858,x1=x+sin(u)*l*8.6,z1=z+cos(u)*l*8.6
   // Follow the tangent to the curve, not the radial vector. At touchdown
   // ease back to a perched heading without flipping at the 2π boundary.
   const vel=u+Math.atan2(l*2.98,cos(f*Math.PI)),diff=vel-a.orientation
   a.orientation+=Math.atan2(sin(diff),cos(diff))*min(1,Math.max(0,t-(a.posed??t))*16)*flight
   a.posed=t
   const dy=l*(6+.94*sin(17*f+i))+flight*.55
   a.anim(x1,y+dy,z1,a.orientation,t*38+i,flight,-.43*flight,.94*flight*sm(.42,1,sin(t*1.3+i)),cue)
  }
 }
 tick.birds=live
 return tick
}
