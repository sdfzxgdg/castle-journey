// Secondary actor only. The controller owns both hatches and the player's
// position. Reuse the trace of the actual traversal, including graded bows.
import * as T from '../vendor/three.module.min.js'
import {bootSupport} from '../atlas.mjs.js'
import {footTravelSpeed} from '../src/native-boost.mjs.js'
import {companionGround} from './beside96.mjs.js'
import {Motions as M} from './poses.mjs.js'
import {bindUnit} from './friends76.mjs.js'
const {PI,sin,cos,hypot,min,max,abs,atan2,sqrt}=Math
const clamp=x=>min(1,max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z),space=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const turn=x=>atan2(sin(x),cos(x))
const V=(x,y,z)=>new T.Vector3(x,y,z),down=V(0,-1,0)
const xyz=p=>({x:p.x,y:p.y,z:p.z})
const ankle=.09264/bindUnit

// The small hatch reports its measured centre path instead of two boots.
// Resolve its ten foot stations from that same, delayed trace. The final
// step can be on a surveyed, oblique ramp rather than a level doorstep.
function hatchFeet(samples,i){
 const q=samples[i],beat=q.stepPhase/PI,j=Math.floor(beat+.5)
 const at=n=>{
  let k=i
  while(k&&samples[k].stepPhase>n*PI)k--
  while(k+1<samples.length&&samples[k+1].stepPhase<n*PI)k++
  const a=samples[k],b=samples[k+1]||a
  const w=clamp((n*PI-a.stepPhase)/max(.000001,b.stepPhase-a.stepPhase))
  return V(a.x,a.y,a.z).lerp(b,w)
 }
 const u=clamp(beat-j+.5),a=at(j-1),b=at(j+1)
 const t=smooth((u-.1)/.8),y=a.y+(b.y-a.y)*smooth((u-(a.y>b.y?.36:.04))/.6)
 const leg=a.lerp(b,t)
 leg.y=y+.087*sin(PI*u)**2
 const boots=[leg,leg],stance=j%2
 boots[stance]=at(j)
 return {boots,stance,angles:[0,0],beat}
}
// Render samples can alternate 1 and 2 physics ticks apart. Interpolate
// the delayed copy at its own time rather than repeating and skipping poses.
// For a loaded boot, interpolation of identical contacts is stationary.
function between(rows,i,t){
 const a=rows[i],b=rows[i+1]
 if(!b||b.t-a.t<.00001||t<=a.t+.00001)return a
 const f=clamp((t-a.t)/(b.t-a.t)),mix=(x,y)=>x+(y-x)*f
 const q={...a,x:mix(a.x,b.x),y:mix(a.y,b.y),z:mix(a.z,b.z),yaw:a.yaw+turn(b.yaw-a.yaw)*f,
  stepPhase:mix(a.stepPhase,b.stepPhase),progress:mix(a.progress,b.progress)}
 const A=a.stride||hatchFeet(rows,i),B=b.stride||hatchFeet(rows,i+1)
 q.stride={...A,beat:mix(A.beat,B.beat),sway:mix(A.sway||0,B.sway||0),dip:mix(A.dip||0,B.dip||0),
   active:mix(A.active??1,B.active??1),stance:f<.5?A.stance:B.stance,
   angles:A.angles.map((theta,k)=>mix(theta,B.angles[k])),boots:A.boots.map((v,k)=>V(v.x,v.y,v.z).lerp(B.boots[k],f))}
 return q
}
export function pairSteps101(){
 let active=null
 function reset(){active=null}
 function inside(frame){
  // The traveller is already at the helm as the bow begins to shut.
  // Finish the last hall steps only when safely past the moving sill.
  if(!active||active.down||frame?.stair||!['closing','crossing'].includes(frame?.stage))return false
  const r=active.samples[active.i]
  return !!r&&r.progress>(r.small?.27:.62)&&r.progress<.93
 }
 function step(frame,lead,origin,dt){
  const q=frame?.stair
  if(!q&&!inside(frame)&&(!active?.down||frame?.stage!=='foot')){reset();return}
  dt=min(.12,max(0,dt))
  // If the player promptly reboards while the second walker is still on
  // the steps, turn back in place, walking the same tread sequence inward.
  if(q&&!q.descending&&active?.down&&active.i>=0)active.reverse=true
  if(q&&(!active||!active.reverse&&active.down!==q.descending)){
   active={down:q.descending,time:0,indexTime:0,samples:[],i:-1,delay:q.small?1.13:q.descending?1.19:1.56,
    approach:!q.descending&&origin?xyz(origin):null,phase:1}
  }
  const f=active,rows=f.samples
  if(q&&!f.reverse&&q!==f.last){
   f.last=q
   // board-walk already takes place on the ground beside the mini hatch.
   if(!q.small||q.descending||q.progress>0){
    if(!rows.length)f.time=0
    rows.push({...xyz(q),descending:q.descending,small:q.small,progress:q.progress,
     stepPhase:q.stepPhase,stride:q.stride,yaw:frame.yaw,t:f.time})
   }
  }
  if(!dt&&f.i<0)return null
  f.time+=dt
  const first=rows[0]
  if(f.reverse){
   f.indexTime-=dt
   while(f.i>0&&rows[f.i].t>f.indexTime)f.i--
   if(f.i<=0)return null
  }else{
   if(f.i<0&&!f.down&&f.approach){
    const p=f.approach,goal=first||q
    const d=gap(goal,p),a=atan2(goal.x-p.x,goal.z-p.z)
    const m=min(d,footTravelSpeed(false)*dt),x=p.x+sin(a)*m,z=p.z+cos(a)*m
    const site=companionGround(x,z,p.y)
    const move=site&&space(site,q)>=.72&&d>.001?m:0
    if(move){Object.assign(p,site);f.phase+=move/.81}
    if(!first||d>.025||f.time<f.delay||space(first,q)<.75){
     return {...p,approach:true,weight:smooth((d-move)/.245),walk:clamp(move/max(.001,dt)/1.36),phase:f.phase,cycle:.81,run:0,look:move?a:frame.yaw}
    }
   }
   if(!first||f.time<f.delay)return null
   // Keep a safe interval even if the first traveller stops on the apron.
   const t=f.i<0?0:f.indexTime+dt
   let i=f.i
   while(i+1<rows.length&&rows[i+1].t<=t+1e-6)i++
   const clearance=space(rows[i],q||(f.down?lead:rows.at(-1)))
   // If the doorway stays occupied, wait on a two-foot beat rather than
   // hanging halfway through a swing. The end of the trace is the apron.
   if(!q&&f.down&&f.waitAt==null){
    f.waitAt=rows.findLastIndex(r=>space(r,rows.at(-1))>=.77&&
     (r.small?abs(r.stepPhase/PI%1-.5)<.13:abs(r.stride.beat-Math.round(r.stride.beat))<.102))
   }
   const hold=!q&&f.down&&f.waitAt>=0&&i>f.waitAt&&space(lead,rows.at(-1))<.33
   if(!hold&&clearance>=.75){f.i=i;f.indexTime=t}
   else if(!f.down&&!q){reset();return null}
   if(f.i<0)return null
  }
  const r=between(rows,f.i,f.indexTime)
  if(!q&&f.i===rows.length-1){
   reset()
   return {...xyz(r),walk:0,phase:1,run:0,look:r.yaw,landed:true}
  }
  const stride=r.stride||hatchFeet(rows,f.i)
  const down=f.down&&!f.reverse
  return {...xyz(r),stride,stair:true,small:r.small,down,phase:1+stride.beat*.5,
   look:r.yaw+(f.reverse?PI:0),walk:.78*(stride.active??1),run:0,reverse:f.reverse,
   duck:1-smooth(((f.down?r.progress:1-r.progress)-(r.small?.48:.34))/(r.small?.43:.27))}
 }
 return {step,reset,inside,get leaving(){return !!active?.down}}
}

// The catalogue preview's metres per cycle differ from the world rig.
// Solve the approved legs at their own lengths, retaining the actor's
// torso, cloth, hands, expression and prop animation.
export function pairFeet101(){
 const planted=[{},{}]
 function reset(){for(const p of planted)p.on=false}
 function apply(a,q,yaw){
  const scale=a.root.scale.x,C=cos(yaw),S=sin(yaw),pelvis=a.pelvis
  const stair=q.stair,score=q.stride
  if(stair){
   reset()
   pelvis.rotation.y*=.34
   pelvis.position.x=(score.sway||0)/scale
   a.chest.rotation.x+=(q.down?.068:.15)+q.duck*(q.small?.64:.46)
   a.head.rotation.x+=(q.down?.14:-.015)-q.duck*.25
  }
  if(!stair)pelvis.position.x=0
  const inv=pelvis.quaternion.clone().invert()
  let hip=a.hip-(stair?.049+.11*q.duck+(score.dip||0)/scale:
   q.walk*(.048+.029*sin(4*PI*q.phase)+.013*q.run))
  for(const l of a.legs){
   const i=l.s<0?0:1,p=planted[i],u=(q.phase+(i?.5:0))%1
   let x=.219*l.s,z=0,h=ankle,pitch=0,bearing=0
   if(stair){
    const j=q.reverse?1-i:i,b=score.boots[j],dx=(b.x-q.x)/scale,dz=(b.z-q.z)/scale
    x+=(dx*C-dz*S);z=dx*S+dz*C
    h+=(b.y-q.y)/scale+.006
    pitch=score.angles[j]*(q.reverse?-1:1)
    l.contact=j===score.stance
   }else{
    const support=.54-.33*q.run,reach=.5*q.cycle*support
    const on=u<support,w=clamp((u-support)/(1-support)),lift=sin(PI*w)
    // The foot leaves the ground moving backwards and rolls back into
    // contact at the same speed. Hold it in world space while loaded.
    // Retarget the lead's heel fold, toe roll and swing arc. Resolve
    // actual stance distance in metres for these shorter boot meshes.
    const sample=(fraction,running)=>M.step(on?fraction*u/support:fraction+(1-fraction)*w,running,false)
    const W=sample(.596,false),R=sample(.346,true)
    const easeZ=reach*(2*smooth(w)-1)-w*(1-w)*(1-2*w)*(1-support)*q.cycle*.44
    const flight=R.z*M.size
    const d=on?reach-u*q.cycle:easeZ+(flight-easeZ)*q.run*lift
    z=d*q.walk/scale
    const px=q.x+scale*(x*C+z*S),pz=q.z+scale*(z*C-x*S)
    const g=bootSupport(px,pz,q.y+.13,'top')
    const floor=g&&g.water==null&&abs(g.y-q.y)<.197?g.y:q.y
    if(on&&q.walk>.9){
     if(!p.on||u<p.u||hypot(p.x-px,p.z-pz)>.093||abs(turn(p.yaw-yaw))>.47){
      p.x=px;p.z=pz;p.y=floor;p.yaw=yaw
     }
     x=((p.x-q.x)*C-(p.z-q.z)*S)/scale
     z=((p.x-q.x)*S+(p.z-q.z)*C)/scale
     bearing=turn(p.yaw-yaw);h+=(p.y-q.y)/scale
    }else{
     pitch=lift*(W.angle+(R.angle-W.angle)*q.run)*q.walk
     h+=(floor-q.y+(W.lift+(R.lift-W.lift)*q.run)*M.size*q.walk)/scale
     h+=max(0,M.footRise(pitch,false)-.09264)*M.size/scale
    }
    if(q.approach){
     x=.219*l.s+(x-.219*l.s)*q.weight
     z*=q.weight;h=ankle+(h-ankle)*q.weight;pitch*=q.weight
    }
    p.u=u;p.on=on&&q.walk>.9;l.contact=on
   }
   l.pt.set(x-pelvis.position.x,h,z).applyQuaternion(inv).sub(l.leg.position)
   l.pitch=pitch;l.yaw=bearing-pelvis.rotation.y+.045*l.s
   const d=l.pt.x**2+l.pt.z**2
   if(l.contact||stair)hip=min(hip,l.pt.y+sqrt(max(0,(2*l.len-.001)**2-d)))
  }
  pelvis.position.y=hip
  for(const l of a.legs){
   const v=l.pt;v.y-=hip
   const r=min(2*l.len-.0001,v.length()),n=v.normalize()
   const pole=V(sin(l.yaw),0,cos(l.yaw))
   const joint=n.clone().multiplyScalar(.5*r).addScaledVector(pole.addScaledVector(n,-pole.dot(n)).normalize(),sqrt(max(0,l.len**2-.25*r*r)))
   l.leg.quaternion.setFromUnitVectors(down,joint.clone().normalize())
   l.knee.quaternion.setFromUnitVectors(down,n.multiplyScalar(r).sub(joint).normalize().applyQuaternion(l.leg.quaternion.clone().invert()))
   l.foot.quaternion.copy(l.leg.quaternion).multiply(l.knee.quaternion).invert()
    .multiply(new T.Quaternion().setFromEuler(new T.Euler(l.pitch,l.yaw,0,'YXZ')))
  }
 }
 return {apply,reset}
}
