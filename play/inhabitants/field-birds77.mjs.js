// The shutter sounds at the walker's eye, regardless of where the lens is
// pointing. Test the short path only on that event, never per rendered frame.
import {height,landscapeCollision} from '../atlas.mjs.js'
import {hearing77} from './hearing77.mjs.js'
const {hypot,sin,cos,atan2}=Math
function sheltered(a,b,d){
 const steps=Math.ceil(d/.17)
 for(let i=1;i<steps;i++){
  const u=i/steps,x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u,z=a.z+(b.z-a.z)*u
  if(y<height(x,z)+.035||landscapeCollision(x,y-.04,z,.087,.08))return true
 }
 return false
}
function flock(){
 const groups={swallow:[],heron:[]}
 function shutter(p){
  if(!p||!Number.isFinite(p.x+p.y+p.z))return
  const at={x:p.x,y:p.y+.96,z:p.z}
  for(const group of Object.values(groups))for(const bird of group)bird.hear(at)
 }
 function nearest(p){
  const points={}
  for(const [kind,group] of Object.entries(groups)){
   let best=null
   for(const bird of group){
    const q=bird.read(p)
    if(q&&(!best||q.d<best.d))best=q
   }
   points[kind]=best
  }
  return points
 }
 const level=group=>group.reduce((a,b)=>Math.max(a,b.level()),0)
 return {add:(kind,sensor)=>groups[kind].push(sensor),shutter,nearest,
  listening:()=>({swallow:level(groups.swallow),heron:level(groups.heron)})}
}
export function fieldEar77(kind,head,index){
 let scene=head
 while(scene.parent)scene=scene.parent
 const birds=scene.userData.fieldBirds77??=flock()
 const ear=hearing77(),point=head.position.clone(),wader=kind==='heron'
 const reach=wader?13:9.6,flush=wader?8.35:6.15,delay=(wader?.14:.076)+.031*(index%3)
 let now,ready=false,depart=Infinity,bearing=0
 const response={ear:ear.ear,launch:null,angle:0}
 function visible(){
  for(let q=head;q&&q.visible;q=q.parent)if(q===scene)return true
  return false
 }
 function hear(at){
  if(!ready||!visible())return
  head.getWorldPosition(point)
  const dx=at.x-point.x,dz=at.z-point.z,d=hypot(dx,dz,at.y-point.y)
  if(!(d<=reach)||sheltered(at,point,d))return
  const yaw=head.parent.rotation.y
  if(!ear.hear(at,point,yaw,reach,delay))return
  const angle=atan2(dx,dz)-yaw
  response.angle=atan2(sin(angle),cos(angle))
  bearing=atan2(-dx,-dz)
  if(d<flush)depart=now+delay+d/341+(wader?.36:.208)
 }
 birds.add(kind,{hear,level:()=>visible()?ear.ear.turn+ear.ear.start:0,
  read(p){
   if(!visible()||now==null)return null
   const {x,y,z}=head.getWorldPosition(point),d=hypot(x-p.x,z-p.z,y-p.y-.96)
   return {x,y,z,d,ready,index}
  }})
 return (t,resting)=>{
  const dt=now==null?0:t-now
  if(dt<0||dt>1.4){ear.reset();depart=Infinity}
  else ear.update(dt)
  now=t;ready=resting
  response.launch=resting&&t>=depart?bearing:null
  if(!resting||response.launch!==null)depart=Infinity
  return response
 }
}
