// Optional yard beside the glider. The central landing and glider keys
// remain available; feeding never alters progress, navigation or storage.
import * as T from '../vendor/three.module.min.js'
import {batch,naturalMaterial,random} from '../sculpt.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {step} from './basin.mjs.js'
const {sin,cos,hypot,atan2,max,min,PI}=Math
export const crib={x:5516.7,y:152,z:1525.45}
let offered=-100
const range=p=>hypot(p.x-crib.x,p.z-crib.z)
const atFlag=p=>hypot(p.x-5511,p.z-1527)<3
export function offerForage(p,t){
 if(absHeight(p)>2.65||range(p)>3.45||atFlag(p)||p.x>crib.x+.2)return null
 if(t-offered>11||offered>t)offered=t
 return {id:'horseclaw',look:atan2(5518.21-p.x,1525.31-p.z),pitch:.055,
  message:'把牧草放在槽邊　·　牠們聽見了'}
}
const absHeight=p=>Math.abs(p.y-crib.y)
export function paddockHint(p,t){
 if(absHeight(p)>2.65||range(p)>9)return ''
 if(atFlag(p))return 'E 放出滑翔翼　·　左看倒木、右餵疾羽駒　·　C + W 回堡'
 if(p.x>crib.x+.2)return ''
 if(range(p)<3.45)return t>=offered&&t-offered<11?'放輕腳步，看牠們輪流吃草　·　C + W 回堡':'E 取牧草餵疾羽駒　·　C + W 回堡'
 return ''
}
export const timeSinceOffer=t=>t>=offered?t-offered:100

import {horseclaw} from './steeds.mjs.js'
import {brushTail} from './brush-tail.mjs.js'
import {sweep} from '../art/anatomy.mjs.js'
import {daylight} from '../almanac.mjs.js'

function yard(parent,noise){
 const timber=batch(),reed=batch(),hay=batch(),r=random(428)
 const {x,y,z}=crib
 // Posts and two rails bracket the same strip that blocks the wheels.
 function fence(a,b,c,d,H){
  const L=hypot(c-a,d-b),n=Math.ceil(L/1.48)
  const at=(u,v)=>[x+a+(c-a)*u,y+v,z+b+(d-b)*u]
  for(let i=0;i<=n;i++){
   const u=i/n
   timber.beam(at(u,-.18),at(u,H+.08+.04*r()),.066,0x6c492f,7,.058)
   timber.beam(at(u,H-.046),at(u,H+.024),.074,0xd29d54,7)
  }
  for(let v of [H*.43,H*.94])timber.beam(at(0,v),at(1,v),.053,0x855634,7,.047)
  for(let i=0;i<=Math.ceil(L/.38);i++){
   const [X,Y,Z]=at(i/Math.ceil(L/.38),0)
   block(X,Z,.204,Y-.03,Y+H)
  }
 }
 fence(.28,-3.76,5.55,-3.76,1.04);fence(.28,3.76,5.55,3.76,1.07)
 fence(5.55,-3.76,5.55,3.76,1.01);fence(.27,-3.76,.27,-2.12,.86);fence(.27,2.12,.27,3.76,.86)
 for(const s of [-1,1]){
  timber.box(x+s*.254,y+.348,z,.064,.227,4.28,0x8c562b)
  timber.box(x,y+.348,z+s*2.095,.532,.236,.074,0x674328)
  timber.box(x,y+.232,z,.528,.056,4.24,0x995f32)
  for(let k of [-1,0,1]){
   const Z=z+k*1.85
   timber.beam([x-s*.284,y-.066,Z],[x+s*.267,y+.415,Z],.043,0x855634,7,.037)
   timber.ell(x+s*.285,y+.35,Z,.019,.022,.022,0xd59543,7,4)
  }
 }
 for(let i=-7;i<=7;i++)block(x+.086,z+.285*i,.312,y-.05,y+.455)
 // Packed hay with folded stalks on a loose mat. Lower the same tuft
 // when feeding so the two muzzles reach real blades, not a green veil.
 const dry=[0xaa8742,0x92813b,0xb19c50,0xc5ad62,0xcda377]
 for(let i=0;i<42;i++){
  const v=-1.976+i*.0962,h=.101+.04*sin(4*v)+r()*.045
  hay.ell(0,h*.58,v,.211,h,.196,dry[i%3],8,5,.077,.078)
 }
 for(let i=0;i<496;i++){
  const X=(r()-.5)*.353,Z=(r()-.5)*4,h=.158+.109*r(),a=r()*6.283,w=.006+.013*r()
  const u=cos(a)*.142,v=sin(a)*.28
  const p=(t,q)=>[X+u*t*t+q*w*sin(a),h*(1-(1-t*1.239)**2)+.043*t,Z+v*t+q*w*cos(a)]
  const c=dry[i%5]
  hay.quad(p(.04,-1),p(.04,1),p(.61,1),p(.61,-1),c,.81)
  hay.quad(p(.61,-1),p(.61,1),p(1.32,.18),p(1.38,0),c,.88+.38*r())
 }
 // Hay rack and a hanging awning mark the far edge from the flag.
 for(let i=-1;i<=1;i++){
  const Z=z+3.76*i
  timber.beam([x+5.38,y-.19,Z],[x+5.38,y+3.47,Z],.076,0x764c30,9)
  timber.beam([x+5.38,y+1.45,Z],[x+3.7,y+3.12,Z],.053,0x875d30,7)
  timber.beam([x+5.49,y+3.42,Z],[x+3.06,y+2.92,Z],.068,0x805730,7,.044)
 }
 const cloth=(u,v)=>[x+5.44-u*2.36,y+3.473-u*.433-.141*Math.abs(sin(PI*v/14))-.122*sin(PI*u)+.011*sin(6.283*v/6),z+3.76-v*7.52/28]
 for(let i=0;i<28;i++){
  const tone=i%7===0?0xa85435:i%7===1?0x7e452f:i%7===2?0xe7be8c:0xc6a476
  const edge=(v,q)=>{const p=cloth(1,v);p[1]-=q*(.141+.067*Math.abs(cos(v*.89)));p[0]-=.044*q;return p}
  for(let j=0;j<7;j++)reed.quad(cloth(j/7,i),cloth((j+1)/7,i),cloth((j+1)/7,i+1),cloth(j/7,i+1),tone,1.04-.09*cos(.877*i))
  reed.quad(edge(i,0),edge(i,1),edge(i+1,1),edge(i+1,0),tone)
  if(i%7===0){
   for(let u=0;u<6;u++)timber.beam(cloth(u/6,i),cloth((u+1)/6,i),.013,0x905d36,5)
  }
 }
 // Plaited windscreen behind the open flight bays.
 for(let i=0;i<49;i++){
  const Z=z-3.679+.154*i,h=2.6+r()*.49
  timber.beam([x+5.516,y-.025,Z],[x+5.499,y+h,Z],.067,i%4===0?0xb48655:0x966e41,7,.049)
 }
 for(let j=0;j<4;j++){
  const h=y+.43+.636*j
  timber.beam([x+5.418,h,z-3.76],[x+5.418,h,z+3.76],.059,0x673f28,8)
  for(let i=0;i<10;i++){
   const d=z-3.51+.773*i
   timber.beam([x+5.357,h-.085,d],[x+5.342,h+.098,d+.033],.015,0xc0975a,5)
  }
 }
 timber.attach(parent,naturalMaterial(noise,'town'),'麥場綁欄和草槽',true)
 reed.attach(parent,naturalMaterial(noise,'leaf'),'驛站遮陽棚',true)
 const grass=hay.attach(parent,naturalMaterial(noise,'leaf'),'截下的麥草')
 grass.position.set(x,y+.309,z)
 return grass
}
function log(parent,X,Z,noise,meadow){
 const root=batch(),r=random(625),y=height(X,Z)
 sweep(root,[[X-2.6,y-.07,Z-.3],[X-1.25,y+.33,Z],[X-.6,y+.521,Z],[X+.34,y+.49,Z],[X+.74,y+.2,Z+.56]],
  [.176,.179,.149,.189,.099],0x73523a,10,16,1.1,[0,1,0],.083)
 for(let i=0;i<6;i++){
  const d=X-.03-i*.302
  sweep(root,[[d,y+.447,Z],[d-.152,y+.4,Z-.137],[d-.48,y-.12,Z-.39-.38*r()]],
   [.071,.096,.017],0x705136,7,6)
 }
 for(let j=0;j<6;j++){
  const U=X+.38-j*.44
  block(U,Z,.211,y-.02,y+.63)
 }
 if(meadow){
  // Expose the heartwood where the branch snapped. Keep the worn
  // crest free of splinters so the visitor's pads can find purchase.
  const a=[X+.736,y+.204,Z+.552],b=[X+.747,y+.195,Z+.571]
  root.beam(a,b,.086,0xbf8854,11,.078)
  root.beam(b,[X+.748,y+.194,Z+.573],.056,0x96683b,10,.043)
  for(let i=0;i<5;i++){
   const h=i*.029
   root.beam([X+.679+h,y+.24-h*.87,Z+.528],[X+.71+h,y+.218-h*.87,Z+.577+r()*.045],.013,i%2?0x7e5a37:0xb69058,5,.001)
  }
  for(const [dx,dz,h] of [[-1.6,.145,.212],[-1.374,.152,.246],[-1.111,.125,.358],[-.69,.134,.528]]){
   for(let i=0;i<9;i++){
    const size=.039+.024*r()
    root.ell(X+dx+r()*.123,y+h+r()*.031,Z+dz+.034*r(),size,.032,size*.562,i%3?0x676632:0x989451,6,3)
   }
  }
 }
 return root.attach(parent,naturalMaterial(noise,meadow?'town':'stone'),'被風吹倒的樹根',true)
}
// Sample just this log, only as the animal settles or changes its
// stance. Breathing is already solved by the shared brush-tail rig.
function perchFeet(q){
 const {root}=q.animal
 if(!q.pads){
  const pads=[]
  for(const s of [-1,1])for(const i of [0,1])pads.push({joint:root.getObjectByName('足'+s+i),dy:0})
  q.pads=pads;q.lastTurn=-100
  q.ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.371)
  q.branch.updateWorldMatrix(true,false)
 }
 const load=step(.942,.999,q.ease)
 if(load<1||!q.settled||Math.abs(q.yaw-q.lastTurn)>.012){
  root.updateWorldMatrix(true,true)
  for(const pad of q.pads){
   const pt=q.ray.ray.origin.set(0,-.177,.019).applyMatrix4(pad.joint.matrixWorld)
   pt.y+=.21
   const hit=q.ray.intersectObject(q.branch,false)[0]
   pad.dy=hit?max(-.027,min(.027,.209-hit.distance)):0
  }
  q.lastTurn=q.yaw;q.settled=load===1
 }
 for(const pad of q.pads)pad.joint.position.y+=load*pad.dy
}
export function paddock(scene,noise){
 const grounds=new T.Group();scene.add(grounds)
 const grass=yard(grounds,noise)
 const perches=[[5509.18,1524.47],[4140.35,1141.38]].map(([x,z],i)=>{
  const g=new T.Group();scene.add(g)
  const meadow=i===0,branch=log(g,x,z,noise,meadow)
  return {x,z,y:height(x,z),g,animal:null,meadow,branch,ease:0,still:0,yaw:2.022}
 })
 let flock=null
 function draw(dt,t,p){
  const d=hypot(crib.x-p.x,crib.y-p.y,crib.z-p.z)
  grounds.visible=d<440
  if(d>185&&offered>-100)offered=-100
  if(d<112&&!flock)flock=[horseclaw(grounds),horseclaw(grounds,true)]
  const age=timeSinceOffer(t)
  if(d<440)grass.scale.y=.41+.59*(1-step(3.5,8,age)+step(16,28,age))
  if(flock)for(const [i,bird] of flock.entries()){
   bird.root.visible=d<116
   if(d>=116)continue
   const a=age-(i?.94:.16),travel=2.06*step(.1,2.11,a)*(1-step(8.5,10.45,a))
   const eat=step(2.1,3.06,a)*(1-step(7.25,8.28,a))*(.91+.09*cos(5.11*a))
   const look=(1-step(4,14,d))*(1-eat)
   const stand=5518.026+(2.06-travel)
   bird.root.position.set(stand,152.005,crib.z+(i?1.075:-1.075));bird.root.rotation.y=-PI/2
   bird.pose(t+i*4.32,{travel,bow:eat,interest:look})
  }
  for(const q of perches){
   const D=hypot(p.x-q.x,p.z-q.z,p.y-q.y)
   q.g.visible=D<184
   if(D<56&&!q.animal)q.animal=brushTail(q.g)
   if(!q.animal)continue
   const {root,pose}=q.animal
   root.visible=D<57
   if(!root.visible){q.ease=q.still=0;continue}
   const stopped=q.last!=null&&hypot(p.x-q.last.x,p.z-q.last.z)<dt*1.3&&dt<.3
   q.last={x:p.x,z:p.z}
   q.still=stopped&&D<7?min(4,q.still+dt):max(0,q.still-dt*(D>8.45?3.74:.94))
   const forward=q.still>.72||q.ease>.01&&D<7&&q.still>.16
   // Turn in place on the log before jumping down. At the lower end
   // face the mound again, so every stride carries the animal forwards.
   const approaching=forward||q.ease<=.0001,desired=(approaching?2.05:2.05-PI)
   const lookAt=atan2(p.x-q.x,p.z-q.z)
   const face=2.05+max(-1.03,min(1.03,atan2(sin(lookAt-2.05),cos(lookAt-2.05))))
   const goal=forward&&q.ease>.935?(q.meadow?max(1.37,min(1.86,face)):face):desired
   const delta=atan2(sin(goal-q.yaw),cos(goal-q.yaw))
   q.yaw+=max(-dt*8.8,min(dt*8.8,delta))
   const ready=Math.cos(delta)>.69||q.ease<.79&&q.ease>.2
   if(ready)q.ease=max(0,min(1,q.ease+dt*(forward?.682:-.72)))
   const u=step(0,1,q.ease),up=step(.31,.816,u)
   const run=sin(PI*q.ease)*(ready?1:.09)
   const x=q.x-.214-2.44*(1-u),z=q.z+.012+1.308*(1-step(.03,.869,u))-(q.meadow?.043*up:0)
   const surface=height(x,z)
   const y=surface+.005+(q.y+(q.meadow?.702:.669)-surface)*up+.206*sin(PI*step(.25,.822,u))
   const angle=atan2(p.x-x,p.z-z)
   root.position.set(x,y,z)
   const facing=q.yaw
   root.rotation.y=facing
   pose(t,{run,travel:u*2.88,look:min(1,max(-1,Math.atan2(sin(angle-facing),cos(angle-facing)))),alert:u,crouch:(1-u)*.37})
   if(q.meadow&&q.ease>.942)perchFeet(q)
  }
 }
 return draw
}
