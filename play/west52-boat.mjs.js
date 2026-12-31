import {height,waterY,collision,walkSupport} from './atlas.mjs.js'
import {bay,slips} from './west52-ground.mjs.js'
import {westReset,westAction,westState,ferry} from './west52.mjs.js'
import {soundings,oars,entrances,rowTick,pilot,command} from './west52-row.mjs.js'
import {marsh} from './watershed.mjs.js'
const {min,max,PI,sin,cos,hypot,atan2}=Math
const smooth=t=>t*t*(3-2*t)
const ctrl=[[-63.11,35.34],[-84.33,40.11],[-117.54,1.34],[-94,-1.06]]
const wave=(p,j)=>.031*sin(p*2.41+j)+.018*sin(p*4.67+j)
export function crossing(u,t,reverse=false){
 const v=1-u
 const point=i=>v*v*v*ctrl[0][i]+3*v*v*u*ctrl[1][i]+3*v*u*u*ctrl[2][i]+u*u*u*ctrl[3][i]
 const dir=i=>v*v*(ctrl[1][i]-ctrl[0][i])+2*v*u*(ctrl[2][i]-ctrl[1][i])+u*u*(ctrl[3][i]-ctrl[2][i])
 const x=point(0)+bay.x,z=point(1)+bay.z
 const a=atan2(dir(0),dir(1))+(reverse?PI:0)
 let y=waterY(x,z)+wave(t,0)
 // A timber hull runs aground gently when the tidal channel dries.
 y=max(y,height(x,z)+.231)
 return {x,y,z,a,roll:wave(t,1.27)*.43+.026*sin(t*2.69),pitch:wave(t,2.14)*.31}
}
// Camera, oars and hull use the very same motion. On the return run
// the seated traveller changes ends instead of mirroring the timber.
export function hullPose(t){
 const h=ferry.row
 if(!h)return crossing(ferry.u,t,ferry.flip)
 const y=max(waterY(h.x,h.z)+wave(t,0),height(h.x,h.z)+.231)
 return {x:h.x,y,z:h.z,a:h.a+(h.sign<0?PI:0),roll:wave(t,1.27)*.43+.026*sin(t*2.69)-h.omega*.042,
  pitch:wave(t,2.14)*.31+.011*h.drive*cos(ferry.phase)}
}
export function moorings(base){
 const f=ferry,mark={}
 let departure
 function sync(){
  Object.assign(mark,hullPose(westState.t))
  if(f.row)mark.a=f.row.a
  else if((f.to===0)!==f.flip)mark.a+=PI
 }
 function restore(...args){westReset();sync();return base.restore(...args)}
 function safe(to,s){
  const q=slips[to],x=q.x+bay.x,z=q.z+bay.z
  const l=walkSupport(x,z,1.31)
  if(!l||l.water!==null||collision(x,l.y,z,.32,1.77))return false
  return !s||hypot(s.x-x,s.z-z)>11||s.y>8.72
 }
 // When a pilot brings the skiff straight back to the departure pier,
 // keep its new broadside on the water even after the vacant seat clears.
 function rememberBow(){
  if(f.row)f.flip=f.row.sign!==(f.to?1:-1)
 }
 function shove(from,to,rider){
  rememberBow()
  Object.assign(f,{from,to,interior:true,moving:true,riding:rider,skip:false,progress:0,phase:0,blocked:false,hold:marsh.y,row:null,speed:0,take:false,turn:0,drive:0,boost:false,ignore:false})
  sync()
 }
 function action(p,s){
  const message=westAction(p,s,side=>{
   if(f.moving)return '小船已經在路上，等它靠好再上。'
   if(!safe(side,s)||!safe(1-side,s))return '棧橋被擋住了。沿後門高路仍可回堡。'
   if(f.u!==side){shove(1-side,side,false);return '小艇正劃回這一岸。'}
   // Hand rowing and a failed landing can both reverse the pilot's
   // destination. Retain the actual mooring and bow at boarding.
   departure={side,flip:f.flip}
   shove(side,1-side,true)
   return (side?'回蘆岸':'前往莊園')+'　·　WASD 接手划槳　·　V 換視角'
  })
  return message||base.action(p,s)
 }
 function steer(input={}){
  if(!f.riding)return base.steer?.(input)
  if(f.ignore){
   if(hypot(input.drive||0,input.strafe||0)<.115)f.ignore=false
   return
  }
  command(f,input)
 }
 function guide108(cmd){
  if(!f.riding||f.row?.mode==='dock'||!departure)return
  if(cmd==='manual'){
   if(f.row){f.row.mode='free';f.row.hold=false}
   else f.take=true
   f.ignore=false;f.skip=false
   return
  }
  const side=departure.side
  if(f.row){pilot(f,side);return}
  // Reverse the timed crossing without changing its physical position.
  // The same two checked moorings still own the actual transfer.
  if(f.to!==side){f.to=side;f.from=1-side;f.progress=1-f.progress}
  f.take=f.skip=false;f.ignore=true;sync()
 }
 function fast(){
  if(!f.riding)return base.fast()
  if(f.row?.mode==='free'){
   pilot(f,f.to);return
  }
  if(f.take){f.take=false;f.ignore=true;return}
  f.skip=!f.skip
 }
 function clear(){
  rememberBow()
  f.row=null;f.speed=f.drive=f.turn=0
  f.riding=f.moving=f.skip=f.take=f.ignore=false;f.progress=0
  sync()
 }
 function cancelRide(){
  if(!f.riding)return base.cancelRide()
  const {side,flip}=departure
  f.u=f.from=f.to=side;f.flip=flip;f.row=null;f.blocked=f.boost=false;f.phase=0
  clear()
  return '已下船　·　回到'+(side?'莊園棧橋':'蘆岸渡口')
 }
 function advance(dt,p,foot,s,transfer){
  const regular=base.advance(dt,p,foot,s,transfer)
  if(!f.moving||!(dt>0&&Number.isFinite(dt)))return regular
  if(f.riding&&f.take&&!f.row){
   const near=f.from?f.u>entrances[1]:f.u<entrances[0]
   if(!near){
    f.take=false
    if(f.u>=entrances[0]&&f.u<=entrances[1]){
     const chart=soundings(crossing,s)
     if(chart?.clear(mark.x,mark.z))f.row=oars(mark,(f.to?1:-1)*(f.flip?-1:1),f.speed,chart)
     else{f.ignore=true;return '潮道太窄，先沿纜樁靠岸。'}
    }else f.ignore=true
   }
  }
  let done=false
  if(f.row){
   done=rowTick(f,dt*(f.skip?3.25:1),crossing)
   f.speed=f.row.speed
   sync()
  }else{
   const w=f.skip?4.3:f.take?1.08+.739*max(0,1-4.17*f.progress):1
   const x=mark.x,z=mark.z
   f.progress=min(1,f.progress+dt*w/15.47)
   const u=smooth(f.progress)
   f.u=f.from+(f.to-f.from)*u
   f.phase+=dt*w*(2.1+2*sin(PI*f.progress))
   sync()
   f.speed=hypot(mark.x-x,mark.z-z)/dt
   done=f.progress>=1
  }
  if(!done)return regular
  if(f.riding){
   const q=slips[f.to]
   if(!safe(f.to,s)||!transfer({x:q.x+bay.x,z:q.z+bay.z},f.to?PI:1.57)){
    if(f.blocked){
     // The physical walker has never left the departure point. If a
     // transient obstruction now closes both transfers, release the
     // seat there rather than trapping input in an endless ferry loop.
     f.u=f.to;clear()
     return '兩端都被擋住了，已回到原棧橋。'
    }
    shove(f.to,f.from,true);f.blocked=true
    return '棧橋暫時無法下船，正沿原路回航。'
   }
  }
  const on=f.riding
  f.u=f.from=f.to;clear()
  if(!on)return '纜繩繫好了　·　E 搭小艇'
  return f.u?'沿白柱上坡就是莊園　·　Q + W 進屋':'回到蘆岸　·　C + W 回堡'
 }
 function rideView(camera,cabin,yaw,pitch){
  if(!f.riding)return base.rideView(camera,cabin,yaw,pitch)
  f.interior=!!cabin
  const a=mark.a+yaw
  if(cabin){
   camera.position.set(mark.x-.66*sin(mark.a),mark.y+1.27+.039*sin(f.phase),mark.z-.66*cos(mark.a))
   camera.lookAt(camera.position.x+sin(a),camera.position.y-Math.tan(pitch+mark.pitch+.008*cos(f.phase)),camera.position.z+cos(a))
  }else{
   const x=mark.x-6.27*sin(a),z=mark.z-6.27*cos(a)
   camera.position.set(x,max(mark.y+3.77+3.11*sin(pitch),height(x,z)+1.93),z)
   camera.lookAt(mark.x,mark.y+.49,mark.z)
  }
 }
 sync()
 return Object.create(base,Object.getOwnPropertyDescriptors({
  restore,advance,action,rideView,steer,fast,cancelRide,guide108,
  get riding(){return f.riding||base.riding},
  get position(){return f.riding?mark:base.position},
  info(){
   const info=base.info()
   if(!f.riding)return info
   const h=f.row,manual=h?.mode==='free',q=slips[f.to],distance=hypot(mark.x-q.x-bay.x,mark.z-q.z-bay.z)
   const targetName=f.take?'離岸中':h?.mode==='dock'?'正在靠泊':f.to?'白窗莊園':'東岸籬門'
   return {...info,inside:true,mark,skip:f.skip,lineName:'蘆汊渡艇',direction:'往'+targetName,next:'潮痕與葦花水道',
    targetName,distance,manual,speed:f.speed,blocked:(h?.warning??0)>0,skiff:true,progress:f.progress,
    guiding108:h?.mode==='guide'||!h&&!f.take&&f.to===departure.side,
    pilot:h?.mode??(f.take?'launch':'crossing'),stroke:f.phase}

  }
 }))
}
