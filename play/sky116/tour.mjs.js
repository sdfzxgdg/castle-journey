import * as T from '../vendor/three.module.min.js'
import {wards,route,move,links,records,dist} from './routes.mjs.js'
import {deep} from './deep.mjs.js'
import {water} from './water.mjs.js'
import {market} from './market.mjs.js'
import {tower} from './tower.mjs.js'
import {canopy} from './canopy.mjs.js'
import {court} from './court.mjs.js'
import {daylight} from './light.mjs.js'
import {paving} from './paving.mjs.js'
const overlooks={
 '1cloud':['窗邊看雲海',[1,2,27],'夕光從城底的缺口灑進來，雲影掠過了水面。'],
 '2hatch':['探望艙口',[0,-2,27],'艙門下沒有地面。這裡曾經有多少船起飛呢？'],
 '3listen':['俯聽地下水',[-18,-.5,10],'把耳朵貼近石階，就能聽見水從高處落下來。'],
 '4fish':['尋找銀魚',[5.9,-2.2,-6.72],'魚群繞過石階，那裡曾經是回家的路。'],
 '5cloth':['看風向',[-13,2,4],'布尾往塔的方向飄。沿著廊下的銅燈走吧。'],
 '6rain':['望向雨水露臺',[3,1,17],'這些水槽把雨送到了地下的柱廳。'],
 '8pond':['看水中縮影',[0,.8,0],'跟圓窗裡一樣，兩口鐘，一高一低。']
}
const makers=[null,deep,deep,water,water,market,tower,canopy,court,canopy]
const {atan2,hypot,cos,sin}=Math
function dispose(scene){
 const used=new Set()
 // The player's render tree and first-person hands are owned by the game.
 for(const o of scene.userData.fittings)o.traverse(m=>{
  if(m.isInstancedMesh)used.add(m)
  if(m.geometry)used.add(m.geometry)
  if(m.shadow)used.add(m.shadow)
  for(const mat of [].concat(m.material||[])){
   if(mat.map)used.add(mat.map)
   used.add(mat)
  }
 })
 for(const resource of used)resource.dispose()
}
export function build(level){
 const scene=new T.Scene(),sky=daylight(scene,level),group=new T.Group()
 const ctx={...wards[level],level,group}
 group.name=ctx.title;scene.add(group)
 const animate=makers[level](ctx)
 group.traverse(o=>{
  if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial&&!/cloud sea/.test(o.name))o.castShadow=level>=4
 })
 paving(ctx)
 scene.userData.fittings=scene.children.slice()
 return {scene,tick(dt,t,p,seen){sky(t);animate(dt,t,p,seen)}}
}
export function excursion(body){
 const seen=new Set(),leg=new Set()
 let arrival=null,n=0,w,room,navigate,p,spot,face,t=0,viaWindow=false
 function leave(){
  if(room)dispose(room.scene)
  n=0;room=null;face=null;viaWindow=false
 }
 function restore(ids=[]){
  seen.clear()
  for(const k of records)if(ids.includes(k))seen.add(k)
 }
 const floor=(x,z)=>n===5?.36*Math.min(1,Math.max(0,(1.43-hypot(x,z-8))/.27)):0
 function tick(dt,input={}){
  const {drive=0,strafe=0,boost=false,yaw:a=0}=input
  const speed=Math.min(.1,dt)*(boost?5.25:2.68)/Math.max(1,hypot(drive,strafe))
  if(drive||strafe)face=null
  if(drive||strafe)p=move(n,p,(sin(a)*drive-cos(a)*strafe)*speed,(cos(a)*drive+sin(a)*strafe)*speed)
  const [x,z]=p,y=floor(x,z)
  body.foot.set(x,y,z);body.eye.copy(body.foot);body.eye.y+=1.64
  spot=Object.keys(w.nodes).find(k=>(k===w.focus||links[n+k]||overlooks[n+k])&&dist(w.nodes[k],p)<(k==='shutter'?.42:k==='stool'?1.15:1.87))
  // Let the traveller step clear before offering the reverse journey.
  if(arrival&&dist(w.nodes[arrival],p)>1.9)arrival=null
  if(spot===arrival&&links[n+spot]&&ahead()?.goal!==spot)spot=null
  if(viaWindow&&(dist(p,w.nodes.cloud)<.24||Math.abs(x)>1.52))viaWindow=false
  room.tick(dt,t+=dt,[x,y,z],leg)
 }
 function label(k){
  if(overlooks[n+k])return overlooks[n+k][0]
  const dest=links[n+k]
  return dest?(dest.to?dest.label+'往'+wards[dest.to].title:dest.label):w.action
 }
 function ahead(){
  if(viaWindow){
   const [x,z]=w.nodes.cloud,facing=atan2(x-p[0],z-p[1])
   return {x,z,az:facing,facing,tilt:-.015,goal:'cloud',label:'觀雲窗'}
  }
  const q=navigate(p)
  return q?{...q,label:label(q.goal)}:null
 }
 function open(level,node){
  if(!n){
   // A finished journal can retrace the walk without losing its stamps.
   leg.clear()
   if(seen.size<records.length)for(const item of seen)leg.add(item)
  }
  const next=build(level)
  leave()
  n=level;arrival=node;w=wards[n];room=next;p=w.nodes[node].slice();t=0
  navigate=route(n,leg)
  const dir=ahead()
  face={yaw:dir?.az??atan2(-p[0],-p[1]),pitch:.078}
  tick(0)
  const intro=node==='home'&&n===7?'尋回九層足跡，從第七層開始':'第'+n+'層・'+w.title
  return intro+'　·　W + Q '+(dir?.label||w.action)
 }
 function action(){
  face=null
  if(!spot)return '按住 W 點 Q　·　'+(ahead()?.label||w.title)
  const view=overlooks[n+spot]
  if(spot===w.focus||view){
   const [x,h,z]=view?.[1]||w.look,dx=x-p[0],dz=z-p[1]
   face={yaw:atan2(dx,dz),pitch:atan2(body.foot.y+1.04-h,hypot(dx,dz))}
   if(view)return view[2]
   const first=!seen.has(w.id)
   if(!first){
    const reset=new Set(leg);reset.delete(w.id)
    room.tick(0,t,[p[0],body.foot.y,p[1]],reset)
   }
   if(n===1)viaWindow=true
   seen.add(w.id);leg.add(w.id);navigate=route(n,leg)
   return first&&seen.size===9?'九層足跡已集齊　·　'+w.reply:w.reply
  }
  const gate=links[n+spot]
  if(gate.to)return open(gate.to,gate.node)
  leave()
  return '回到主城　·　原來的旅程仍在這裡'
 }
 function read(){
  const goal=ahead(),next=goal?'W + Q　'+goal.label:''
  const hint=spot&&(!goal||goal.goal===spot)?'E '+label(spot):
   next+(spot?'　·　E '+label(spot):'')
  return {x:p[0],y:body.eye.y,z:p[1],name:'城內第'+n+'層・'+w.title,canExit:false,hint,
   sky110:{earned:[...seen],near:spot===w.focus?w.id:spot||null},floor116:n}
 }
 function plan(c,pos,k){
  c.save();c.beginPath();c.arc(0,0,78,0,2*Math.PI);c.clip()
  c.scale(k,k);c.translate(-pos.x,-pos.z)
  c.fillStyle=n<4?'#173340':'#346066';c.fillRect(pos.x-90,pos.z-90,180,180)
  c.strokeStyle=n<4?'#71827b':'#86967a';c.lineWidth=3.4;c.lineCap='round'
  c.beginPath()
  for(const [a,b] of w.edges){c.moveTo(...w.nodes[a]);c.lineTo(...w.nodes[b])}
  c.stroke()
  const dest=ahead()?.goal
  for(const [key,[x,z]] of Object.entries(w.nodes)){
   if(key!==w.focus&&!links[n+key])continue
   c.fillStyle=key===w.focus?'#ffdf87':links[n+key]?.to?'#a4eacb':'#ffd8b0'
   c.strokeStyle=dest===key?'#fff5c1':'#253b3b';c.lineWidth=dest===key?.54:.22
   c.beginPath()
   if(key===w.focus)c.arc(x,z,1.14,0,Math.PI*2)
   else c.rect(x-.86,z-.86,1.72,1.72)
   c.stroke();c.fill()
  }
  c.restore()
 }
 plan.zoom=()=>3.48
 function framing(az,tilt,aspect){
  if(!face||spot!==w.focus)return null
  // Offset the shoulder and lift the eye above the traveller's hood.
  const side=n===6?-.53:n===5?.52:.94
  const d=dist(p,[w.look[0],w.look[2]])
  const rise=n===6?1.43:n===5?1.39:1.84
  return {az:az+Math.atan2(side,d+1.25),side:side*Math.min(1,aspect),rise,
   tilt:Math.max(-.14,Math.atan2(body.foot.y+.842+rise*.34-w.look[1],d))}
 }
 return {framing,get visited(){return seen.size},get active(){return n},get scene(){return room?.scene},open,read,tick,action,ahead,plan,floor,
  block:(x,y,z)=>y<floor(x,z)+.18||n===5&&z>10.58&&Math.abs(x)<4,
  restore,leave,get face(){return face}}
}
