// The same ten people occupy one slot at a time. Effects are transient: no
// save flags, timers, scene-wide lights, camera input or navigation changes.
import * as T from '../vendor/three.module.min.js'
import {friends} from './roster77.mjs.js'
import {makeGift} from './gifts77.mjs.js'
import {cue77} from './gifts77-motion.mjs.js'
const {PI,sin,cos,tan,hypot,atan2,min,max,abs}=Math
const vector=()=>new T.Vector3(),valid=Number.isFinite
const xyz=p=>p&&valid(p.x)&&valid(p.y)&&valid(p.z)
const clamp=v=>max(0,min(1,v)),ease=v=>(v=clamp(v),v*v*(3-2*v))
const span=[0,6.2,13,9,15,8.6,6.4,7.3,11,10.4,9]
// Clear radius and height include the full moving envelope, not just its root.
const reach=[0,.53,.51,.92,.52,.93,1.09,.85,.23,.61,.8]
const height=[0,1.33,1.57,1.75,1.75,1.85,2.31,2.23,.37,1.79,1.35]
const forward=ctx=>valid(ctx.avatarYaw)?ctx.avatarYaw:ctx.yaw||0
const cameraYaw=ctx=>{
 const dir=ctx.camera?.getWorldDirection?.(vector())
 return dir&&hypot(dir.x,dir.z)>.01?atan2(dir.x,dir.z):ctx.yaw||0
}
const eye=ctx=>ctx.camera?.getWorldPosition?.(vector())||ctx.camera?.position
function level(ctx,x,z){return ctx.waterAt?ctx.waterAt(x,z):ctx.waterY}
function wet(ctx,y,x,z){
 const w=level(ctx,x,z)
 return valid(w)&&w>y+.034&&abs(w-ctx.pos.y)<1.73
}
function clearSpace(ctx,x,y,z,r,h){
 return valid(y)&&!ctx.blocked(x,y,z,r,h)
}
// Probe a swept volume from the avatar, so a free centre on the far side
// of a wall or a retaining bank cannot be mistaken for a usable pocket.
function passage(ctx,from,to,r,h,grounded=false,pad=0){
 const n=max(1,Math.ceil(hypot(to.x-from.x,to.y-from.y,to.z-from.z)/max(.12,1.1*r)))
 if(n>55)return false
 let last=from.y
 for(let k=1;k<=n;k++){
  const t=k/n,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t
  const ground=ctx.floor(x,z),y=grounded?ground:from.y+(to.y-from.y)*t
  if(!valid(ground)||!clearSpace(ctx,x,y+(grounded?.047:-pad),z,r,h))return false
  if(grounded?(abs(y-last)>.202||wet(ctx,y,x,z)):ground>y-pad+.015)return false
  last=y
 }
 return true
}
function onScreen(ctx,p){
 const cam=ctx.camera
 if(!cam?.isCamera)return true
 const a=vector().copy(p).project(cam)
 return a.z>=-1&&a.z<1&&abs(a.x)<.867&&abs(a.y)<.873
}
function outdoors(ctx){
 const eyePos=eye(ctx)
 return !ctx.inside&&ctx.foot&&xyz(ctx.pos)&&typeof ctx.blocked==='function'&&typeof ctx.floor==='function'
  &&(!xyz(eyePos)||hypot(eyePos.x-ctx.pos.x,eyePos.y-ctx.pos.y,eyePos.z-ctx.pos.z)<9.25)
}
function pickGround(ctx){
 const {id,pos}=ctx,waterOK=id===7||id===10
 const base=ctx.floor(pos.x,pos.z),view=cameraYaw(ctx),r=reach[id],h=height[id]
 if(!valid(base)||abs(base-pos.y)>1.73&&!wet(ctx,base,pos.x,pos.z))return null
 const nearEye=eye(ctx),close=xyz(nearEye)&&hypot(pos.x-nearEye.x,pos.z-nearEye.z)<1.04
 // An orbiting observer can face the actor. Never send the glider from
 // the palms through the pilot on its way to a camera-relative patch.
 const yaw=id===6&&!close&&cos(view-forward(ctx))<.944?forward(ctx):view
 const options=close?[[.23,2.04],[-.49,2.38],[.07,2.87]]:[[-1.08,.72],[1.08,.72],[-.97,1.55],[.987,1.61]]
 if(waterOK)options.push([-.85,2.3],[.87,2.3],[.27,2.97])
 let dry
 for(const [side,depth] of options){
  const x=pos.x+sin(yaw)*depth+cos(yaw)*side,z=pos.z+cos(yaw)*depth-sin(yaw)*side
  const bottom=ctx.floor(x,z),water=waterOK&&wet(ctx,bottom,x,z),y=water?level(ctx,x,z):bottom
  if(!valid(y)||abs(y-pos.y)>.83||!waterOK&&wet(ctx,bottom,x,z))continue
  if(!clearSpace(ctx,x,y+.058,z,r,h)||!onScreen(ctx,{x,y:y+(water?.13:.71),z}))continue
  if(!passage(ctx,{x:pos.x,y:pos.y+.38,z:pos.z},{x,y:y+.38,z},id===6?.34:.167,1.04))continue
  let safe=true,depthMin=y-bottom
  for(let k=0;k<8;k++){
   const u=x+r*.84*cos(k*PI/4),v=z+r*.84*sin(k*PI/4),f=ctx.floor(u,v)
   if(!valid(f)||(water?!wet(ctx,f,u,v)||abs(level(ctx,u,v)-y)>.043:
      wet(ctx,f,u,v)||abs(f-y)>(id===5?.067:.151))){safe=false;break}
   if(water)depthMin=min(depthMin,y-f)
  }
  if(!safe||water&&depthMin<(id===7?.185:.056))continue
  const choice={origin:new T.Vector3(x,y+.009,z),yaw,water,close}
  if(!waterOK||water)return choice
  dry??=choice
 }
 return dry||null
}
function path(ctx){
 const {pos,floor}=ctx,start=floor(pos.x,pos.z)
 if(!valid(start)||abs(start-pos.y)>.33||wet(ctx,start,pos.x,pos.z))return null
 const initial=forward(ctx)
 let best=null
 for(const turn of [0,.47,-.47,.87,-.87]){
  const yaw=initial+turn,s=sin(yaw),c=cos(yaw),prints=[]
  let last={x:pos.x,y:start,z:pos.z}
  for(let j=0;j<9;j++){
   const z=.643+.447*j,x=(j%2?-.103:.103),u=pos.x+s*z+c*x,w=pos.z+c*z-s*x,y=floor(u,w)
   const pt={x:u,y,z:w}
   if(!valid(y)||abs(y-last.y)>.178||!passage(ctx,last,pt,.204,1.41,true))break
   const rise=floor(u+.104*s,w+.104*c)-floor(u-.104*s,w-.104*c)
   const bank=floor(u+.07*c,w-.07*s)-floor(u-.07*c,w+.07*s)
   if(!valid(rise)||!valid(bank)||abs(rise)>.111||abs(bank)>.079)break
   prints.push({x,y:y-start+.014,z,pitch:-atan2(rise,.208),bank:atan2(bank,.14)})
   last=pt
  }
  if(!best||prints.length>best.prints.length)best={yaw,prints,origin:new T.Vector3(pos.x,start,pos.z)}
  if(prints.length===9)break
 }
 if(best.prints.length<3)return null
 const i=best.prints[min(3,best.prints.length-1)]
 const view=new T.Vector3(i.x,i.y,i.z).applyAxisAngle(new T.Vector3(0,1,0),best.yaw).add(best.origin)
 return onScreen(ctx,view)?best:null
}
function framePocket(root,ctx){
 // Camera-relative stage. The listener's camera and both hands are untouched.
 const cam=ctx.camera
 if(cam?.getWorldQuaternion)cam.getWorldQuaternion(root.quaternion)
 else root.rotation.set(ctx.pitch||0,(ctx.yaw||0)+PI,0,'YXZ')
 const near=cam?.near||.1,depth=max(.55,2.7*near+.11)
 const half=depth*tan(min(87,max(15,cam?.fov||58))*PI/360)/(cam?.zoom||1),aspect=cam?.aspect||1
 const plane=ctx.id===6
 const k=min(half,half*aspect)*(ctx.id===8||plane?.438:.506)
 root.position.set((plane?.24:.318)*half*aspect,-.528*half,-depth).applyQuaternion(root.quaternion)
 root.position.add(eye(ctx)||ctx.pos||vector())
 root.rotateX(.242)
 root.scale.setScalar(k)
}
function destroy(root){
 const lost=new Set()
 root.removeFromParent()
 root.traverse(o=>{
  if(o.geometry)lost.add(o.geometry)
  if(o.material)lost.add(o.material)
  if(o.isLight)lost.add(o)
 })
 for(const r of lost)r.dispose?.()
 root.clear()
}
export function talents77(scene){
 let live=null
 function clear(){
  if(live)destroy(live.root)
  live=null
 }
 function start(ctx){
  clear()
  const {id}=ctx
  if(!Number.isInteger(id)||!friends[id-1])return ''
  const root=new T.Group(),figure=new T.Group()
  root.name='旅伴・'+friends[id-1].name+'的小把戲'
  root.add(figure)
  const ground=outdoors(ctx)?(id===8?path(ctx):pickGround(ctx)):null,near=!ground
  if(ground){root.position.copy(ground.origin);root.rotation.y=ground.yaw}
  else framePocket(root,ctx)
  const home=xyz(ctx.pos)?vector().copy(ctx.pos):vector()
  const stage={root,figure,near,water:!!ground?.water,prints:ground?.prints,
   yaw:c=>near?cameraYaw(c)+PI:ground.yaw,
   // A hand can move independently of the body. Check its entire link
   // again before allowing the plane or thread to cross open space.
   hand(c,from,r,lift=0,key,arch=0){
    const p=key?(this.cue?.link&&this.cue[key]):c.tip
    if(near||!xyz(p)||!outdoors(c))return null
    const tip=vector().copy(p)
    if(tip.distanceTo(root.position)>5.4||tip.distanceTo(c.pos)>2.08)return null
    tip.y+=lift
    const cam=c.camera
    if(cam?.isCamera){
     const view=cam.worldToLocal(tip.clone())
     // A first-person palm can be closer than the entire length of the
     // seaplane. Let it take off ahead of the player in this case.
     if(-view.z<cam.near+r+.045||r>.2&&-view.z<1.02)return null
    }
    const source=root.localToWorld(from.clone())
    if(!passage(c,source,tip,r,2*r+arch,false,r))return null
    return root.worldToLocal(tip)
   }
  }
  stage.cue=cue77(stage,ctx)
  let effect
  try{effect=makeGift(stage,ctx)}
  catch(e){destroy(root);throw e}
  const owner=ctx.scene||scene
  live={id,root,figure,near,home,stage,effect,owner,inside:ctx.inside,foot:ctx.foot,elapsed:0}
  owner.add(root)
  tick(0,ctx)
  return effect.message
 }
 function tick(dt,ctx){
  if(!live)return
  const a=live
  if(!ctx||ctx.id!==a.id||ctx.inside!==a.inside||ctx.foot!==a.foot||
     (ctx.scene||scene)!==a.owner||!valid(dt)||dt<0)return clear()
  a.elapsed+=dt
  const duration=span[a.id]
  if(a.elapsed>=duration)return clear()
  if(a.near)framePocket(a.root,ctx)
  else if(!outdoors(ctx)||a.home.distanceTo(ctx.pos)>(a.id===4?9:a.id===8?7:5.1))return clear()
  const still=!!ctx.still,s=still?.528*duration:a.elapsed,q=s/duration
  if(a.stage.cue){
   a.stage.cue.elapsed=a.elapsed
   if(still)a.stage.cue.cancel=true
  }
  const enter=still?1:ease((s+.071)/.33),leave=still?1:ease((duration-s)/.545)
  a.figure.scale.setScalar(max(.001,enter*leave))
  a.effect.frame(s,q,ctx,enter*leave)
 }
 function read(){
  if(!live)return {id:0,active:false}
  const {id,root,stage,effect,elapsed,near}=live
  return {id,active:true,name:friends[id-1].name,mode:near?'near':'world',water:stage.water,
   age:elapsed,duration:span[id],anchor:root.position.toArray(),
   gesture:stage.cue?.link?(stage.cue.first?'first':'body'):'',...effect.info}
 }
 // Copy the physical placements just once when a trail is laid down.
 function trail(){
  if(!live?.stage.prints)return []
  return live.stage.prints.map(({x,y,z})=>live.root.localToWorld(new T.Vector3(x,y,z)))
 }
 return {start,tick,clear,read,trail,get active(){return !!live},get gesture(){return live?.stage.cue||null}}
}
