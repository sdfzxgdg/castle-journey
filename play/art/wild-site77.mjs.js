// One visitor per place. No save flags, encounters, proxies or path edits.
import * as T from '../vendor/three.module.min.js'
import {height,landscapeCollision} from '../atlas.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {soft} from './anatomy.mjs.js'
import {harvest52} from './beni-soil.mjs.js'
import {seaPost77,kitePerch77} from './wild-site77-birds.mjs.js'
import {crownVisit77} from './wild-site77-bloom.mjs.js'
const {sin,atan2,hypot,min,max}=Math
const sites=[
 {id:11,x:9544.5,y:196,z:2838.98,far:78,approach:2.13,reach:7.83,wait:13.93,delay:.718,make:seaPost77},
 {id:13,x:7137.08,y:261.3,z:1158.849,far:42,approach:1.59,reach:5.53,wait:8.64,delay:.679,make:kitePerch77},
 {id:16,x:2990.36,y:95.86,z:5639.59,far:10.7,approach:.756,reach:1.64,wait:6.74,delay:.478,make:crownVisit77}
]
// Only checked on a shutter event or when crossing the near boundary.
// The two ends are above the surface. Do not sample the bird's support.
function open(p,target,range){
 if(!p)return false
 const dx=target.x-p.x,dz=target.z-p.z,dy=target.y-p.y-.96,d=hypot(dx,dy,dz)
 if(!(d<=range))return false
 for(let step=.118;step<d-.134;step+=.118){
  const u=step/d,x=p.x+dx*u,y=p.y+.96+dy*u,z=p.z+dz*u
  if(y<height(x,z)+.022||landscapeCollision(x,y-.026,z,.04,.052))return false
 }
 return true
}
function visitor(scene,site){
 const root=new T.Group(),rig=site.make(scene,root)
 if(!rig)return null
 root.name='近棲・'+site.id;scene.add(root);root.visible=false
 const {id,approach,delay,wait}=site,target=new T.Vector3()
 const {seat,duration}=rig
 let state='rest',elapsed=0,idle=0,look=0,armed=false,entered=false
 let reason='',u=0,notice=0,visible=0
 function start(why,p){
  const direction=p?atan2(p.x-seat.x,p.z-seat.z):.47
  look=max(-1,min(1,1.7*sin(direction-(rig.face||0))))
  if(Math.abs(look)<.34)look=look<0?-.34:.34
  state='alert';elapsed=0;reason=why;armed=false
 }
 function shutter(p){
  if(!armed||!open(p,target,site.reach))return false
  start('shutter',p)
  return true
 }
 function hide(){
  root.visible=false;state='rest';armed=entered=false
  reason='';elapsed=idle=look=u=notice=visible=0
 }
 function draw(t,dt,d,walker,still){
  const trim=id===16?harvest52():0
  const light=soft(.93,.58,daylight.night)
  const clear=id===16?soft(.59,.23,trim)*soft(.65,.22,daylight.rain):1
  const amount=light*clear*soft(site.far,site.far*.719,d)
  if(amount<.001){hide();return}
  root.visible=true
  elapsed+=dt
  visible=min(1,visible+dt*2.81)
  const size=amount*soft(0,1,visible)
  const gust=sin(t*.82)+.26*sin(2.339*t+.35)
  const wind=daylight.wind
  const near=walker?hypot(target.x-walker.x,target.z-walker.z,target.y-walker.y-.96):Infinity
  if(near>approach+.57)entered=false
  if(state==='rest'){
   idle+=dt
   armed=idle>.59&&size>.73
   if(armed&&!entered&&near<approach&&open(walker,target,approach)){
    start('near',walker);entered=true
   }else if(armed&&idle>wait*(still?1.42:1)){
    if(id===16)start('forage')
    else if(gust*(.32+.68*wind)>.461||idle>wait*1.51)start('wind')
   }
  }
  if(state==='alert'&&elapsed>=delay){state='air';elapsed-=delay}
  if(state==='air'&&elapsed>=duration){
   rig.land?.();state='rest';elapsed=idle=0;look=0
  }
  u=state==='air'?elapsed/duration:0
  notice=state==='alert'?soft(.026,.268,elapsed):state==='air'?soft(.22,0,u):0
  rig.draw(t,u,notice,look,wind,size,gust,trim)
  rig.eye.getWorldPosition(target)
 }
 function read(){
  return {id,state,reason,armed,u,notice,visible:root.visible,focus:target.toArray(),seat:seat.toArray(),idle}
 }
 return {shutter,draw,read,hide}
}
export function wildSite77(scene){
 const cache=new Map()
 let live=null,previous=-1,active=null
 function draw(eye,t,walker,still){
  let found=null,gap=Infinity
  if(eye)for(const site of sites){
   const x=eye.x-site.x
   if(Math.abs(x)>site.far)continue
   const d=hypot(x,eye.y-site.y,eye.z-site.z)
   if(d<site.far){found=site;gap=d;break}
  }
  if(found!==active){
   live?.hide()
   active=found;previous=-1
   if(found&&!cache.has(found))cache.set(found,visitor(scene,found))
   live=cache.get(found)||null
  }
  if(!live)return
  if(t<previous)live.hide()
  const dt=previous<0?1/60:min(.1,max(0,t-previous))
  previous=t
  live.draw(t,dt,gap,walker,still)
 }
 return {draw,shutter:p=>live?.shutter(p)??false,read:()=>live?.read()??null}
}
