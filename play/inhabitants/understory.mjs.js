// Local +Z faces the muzzle. These two animals have separate beds and
// speeds from the ordinary families. Neither depends on a draw call to move.
import {Vector3} from '../vendor/three.module.min.js'
import {forestKin} from './kin52.mjs.js'
import {sounder52} from './sounder52.mjs.js'
import {stand,gait,seat} from './kin52-footing.mjs.js'
import {herdAnimal} from '../art/herd.mjs.js'
import {height,waterY,landscapeCollision} from '../atlas.mjs.js'
import {easeTo} from '../animal.mjs.js'
const {sin,cos,PI,hypot,atan2,max,min,abs,sqrt}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
const near=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const turn=a=>atan2(sin(a),cos(a))
const toward=(a,b,d)=>a+clamp(b-a,-d,d)
// One animal per world. Its free behaviour and saddle controller take
// turns driving this exact skeleton. Other families are never eligible.
import {hearing77,glance77} from './hearing77.mjs.js'
const runners=new WeakMap()
export const ridingDeer=scene=>runners.get(scene)
function reset(h){
 h.listener??=hearing77();h.listener.reset()
 h.inSaddle=false;h.trust=0;h.familiar=false
 h.departure=h.attentive=h.age=h.still=h.flight=h.reply=h.wait=h.look=h.calm=0
 h.previous=null;h.active=false;h.way=1
 if(!h.m)return
 const m=h.m
 m.root.visible=false;m.dist=m.speed=m.alarm=m.face=m.swing=0
 m.angle=h.deer?.98:1.08
 m.root.rotation.y=m.angle
 m.root.position.set(h.x,height(h.x,h.z),h.z)
 stand(m)
}
function wake(h,scene){
 const m=herdAnimal(scene,h.deer,false,h.size,1,false,true)
 m.root.name=h.deer?'雅克鹿・湖外坡地':'乙事主・北側豬徑'
 h.m=Object.assign(m,{size:h.size,deer:h.deer,slowBeat:h.deer?.81:.302,liftScale:h.deer?1:.64})
 // Fit the second contact envelope to the animated head, including the
 // throat-lowering stroke and both swept ivory tips.
 m.head=(h.deer?[[0,1.535,.755,.17],[0,1.455,1.000,.099],[0,1.761,.604,.219],[0,1.911,.322,.222]]:
  [[0,.923,.78,.302],[0,.665,1.139,.177],[-.292,.78,1.036,.113],[.292,.78,1.036,.113],[-.333,.876,1.034,.111],[.333,.876,1.034,.111]])
  .map(([x,y,z,r])=>({bind:new Vector3(x,y,z).sub(m.joints.Poll.userData.rest),at:new Vector3(),r:r*h.size}))
 reset(h);h.active=true
}
function route(h,d){
 // On the westward retreat the old line ran through a sloping
 // buttress. Keep a full stride along its open north-east flank.
 if(h.deer&&d>0)return {x:h.x-.84*d,z:h.z-.543*d+.063*sin(d*1.29)}
 const z=h.deer?h.z-.144*d+.115*sin(d*1.29):h.z+.17*sin(d*.91)
 return {x:h.x-d,z}
}
// Distances are from the fitted meshes, in local units. A single
// giant circle would stop a traveler walking past either flank.
function clearance(h,p,q,yaw,face,low,high){
 const s=sin(yaw),c=cos(yaw),k=h.size
 const x=(p.x-q.x)/k,z=(p.z-q.z)/k
 const forward=x*s+z*c,across=x*c-z*s
 const deer=h.deer
 let d=Infinity
 if(low<(deer?1.36:1.25)&&high>-.09){
  d=hypot(across,forward-clamp(forward,deer?-.466:-.439,deer?.425:.408))-(deer?.30:.453)
 }
 if(high>(deer?.68:.265)&&low<(deer?1.996:1.18)){
  const A=forward-.388,B=across,S=sin(face),C=cos(face)
  const reach=A*C+B*S
  const width=deer?(low>1.3?.24:.207):.336
  d=min(d,hypot(A*S-B*C,reach-clamp(reach,0,deer?.475:.536))-width)
 }
 return d*k
}
function clearPath(h,q,a){
 const k=h.size,v=height(q.x,q.z)
 if(v<waterY(q.x,q.z)+.18)return false
 const s=k*sin(a),c=k*cos(a)
 for(const d of [-.469,.045,.432,.866]){
  const x=q.x+d*s,z=q.z+d*c,y=height(x,z)
  const w=d>.8?(h.deer?.214:.34):h.deer?.299:.442
  if(y<waterY(x,z)+.05||abs(v-y)>.29*k||landscapeCollision(x,y+.12,z,w*k,k*(h.deer?1.41:1.13)))return false
 }
 return true
}
function animate(h,p,dt,boost){
 const m=h.m,u=m.root.position,dist=near(p,u),deer=h.deer
 const speed=h.previous?near(h.previous,p)/dt:0
 h.previous={x:p.x,z:p.z}
 h.age+=dt
 h.still=speed<.43?h.still+dt:0
 // The elder keeps watch across the edge of the clearing. Wait for
 // a real departure before turning back onto the trail.
 h.departure=!deer&&dist>27?h.departure+dt:0
 const watching=deer?dist<12.6:dist<22||h.attentive>0&&h.departure<2.5
 h.attentive=watching?h.attentive+dt:0
 h.reply=max(0,h.reply-dt)
 h.flight=max(0,h.flight-dt)
 const threat=dist<(boost||speed>4.1?5.55:3.27)
 h.trust=max(0,h.trust-dt)
 if(deer&&threat&&(!h.familiar||dist<2.55)&&(!h.trust||boost||speed>4.1)){
  // Flee away from the visitor. The uphill option stays short of the
  // public footpath. Never run back at someone following the hindquarters.
  if(!h.flight||h.wait<=0&&abs(p.x-u.x)>.99){
   h.way=p.x>=u.x-.29?1:-1;h.wait=2.8
  }
  h.reply=0;h.flight=4.9
 }
 h.wait=max(0,h.wait-dt)
 const alarm=deer?(h.flight>0||h.reply>0||h.attentive>0&&(h.attentive<3.8||dist<5.45&&speed>.51)):h.reply>0||dist<9||h.attentive>0&&h.attentive<6
 const browsing=deer&&!alarm&&h.attentive>4.1&&dist>4.1
 let target=m.dist
 if(deer){
  if(h.flight>0)target=h.way===1?4.6:-1.72
  else if(!h.reply&&dist>13)target=0
  else if(browsing&&abs(m.dist)<1.21)target=(h.attentive-4.1)%17<8.8?0:.77
 }else if(h.attentive>1.32)target=-3.95
 else if(!h.attentive&&dist>27)target=0
 // A startled animal must lift its muzzle before it can pivot. A planted
 // hoof can release instantly, but the neck cannot jump a metre in one tick.
 const intent=browsing&&abs(target-m.dist)<.032&&m.speed<.025&&m.pace<.08
 const graze=intent?.996-.034*(1+sin(h.age*3.11)):0
 h.calm=toward(h.calm,easeTo(h.calm,graze,4.26,dt),dt*(intent?1.06:h.flight?1.98:1.61))
 const delta=target-m.dist,gap=abs(delta),dir=Math.sign(delta)
 const forward=route(h,m.dist+dir*.18)
 const heading=atan2(forward.x-u.x,forward.z-u.z)
 const walking=gap>(deer?.032:.009)
 // Face the open clearing after retreat so the first ridden stride
 // heads away from the same root instead of back through it.
 const settled=deer?(m.dist>1||m.dist<-.7?1.46:.98):1.08
 const aim=walking?heading:settled
 const rate=deer?(h.flight?3.74:1.62)*clamp((.81-h.calm)*1.96,.048,1):.369
 const yaw=m.angle+clamp(turn(aim-m.angle),-dt*rate,dt*rate)
 const swiveling=abs(turn(aim-yaw))>(deer?.255:.20)
 const limit=deer?(h.flight?3.04:browsing?.38:1.29):1.07
 const willing=walking&&!swiveling&&h.calm<.315&&(deer||dist>6.53||near(forward,p)>=dist)
 const acc=deer?(h.flight?6.17:2.56):1.13
 m.speed=toward(m.speed,willing?min(limit,sqrt(2*acc*gap)):0,dt*acc)
 const d=m.dist+(willing?dir*min(gap,m.speed*dt):0)
 const q=route(h,d)
 // Ease the head towards the observer instead of crossing the neck
 // axis when a person passes behind. Include the nose in the turn sweep.
 const beta=turn(atan2(p.x-u.x,p.z-u.z)-yaw)
 const interest=clamp(beta,deer?-.84:-.56,deer?.84:.56)*(dist<18?1:.12)
 const look=easeTo(h.look,interest,3.16,dt)
 const face=deer?(.133*sin((h.age+2.43)*1.64)+look*(.68+.39*max(m.alarm,.58*m.swing)))*(1-.59*h.calm):.12*sin(.97*(h.age+2.43))+.223*look
 const before=clearance(h,p,u,m.angle,m.face,-.08,2)
 const after=clearance(h,p,q,yaw,face,-.08,2)
 const safe=after>=.58||after>=before
 const moving=d!==m.dist||yaw!==m.angle
 const clean=safe&&(!moving||clearPath(h,q,yaw))
 const dx=clean?q.x-u.x:0,dz=clean?q.z-u.z:0,da=clean?yaw-m.angle:0
 if(clean){
  m.root.rotation.y=m.angle=yaw;h.look=look;m.face=face
  if(d!==m.dist){u.set(q.x,height(q.x,q.z),q.z);m.dist=d}
 }else m.speed=0
 gait(m,dt,dx,dz,da)
 m.swing=toward(m.swing,m.pace,(deer?2.14:1.25)*dt)
 m.alarm=easeTo(m.alarm,alarm?1:0,deer?4.2:1.53,dt)
 h.act=m.pace>.13?(deer?h.flight?'run':'step':'stride'):h.reply?'reply':threat&&!deer?'listen':h.calm>.31?'feed':alarm?'watch':'rest'
}
function pose(h){
 const m=h.m,{Poll,Neck}=m.joints
 m.pose(h.age,m.alarm,m.swing,m.step,h.look,true)
 seat(m)
 // Unmounted, lower through the shoulder before the nose sweeps the grass.
 if(h.deer){
  const f=h.calm
  Neck.position.z+=.204*f;Neck.position.y-=.107*f
  Neck.rotation.x+=(2.036+.035*sin(h.age*1.72)-Neck.rotation.x)*f
  Poll.rotation.x+=(-1.020+.035*sin(h.age*4.83)-Poll.rotation.x)*f
  Neck.rotation.y*=1-.6*f;Poll.rotation.y*=1-.54*f
  const answer=sin(PI*clamp((2.18-h.reply)/1.52,0,1))
  if(h.reply){
   const turn=sin(PI*clamp((2.18-h.reply)/1.84,0,1))**2
   Poll.rotation.x+=answer*.26;Neck.rotation.x-=answer*.123
   for(const s of [-1,1]){
    const ear=s<0?m.joints.EarL:m.joints.EarR
    ear.rotation.y+=h.look*turn*.42
    ear.rotation.z-=s*turn*(s*h.look>0?.33:.157)
   }
  }
  const e=h.listener.ear
  if(!h.flight&&!h.reply){
   Poll.rotation.z+=.092*e.turn*e.side;Poll.rotation.x-=.077*e.turn
   for(const [s,ear] of [[-1,m.joints.EarL],[1,m.joints.EarR]])if(ear){
    ear.rotation.y+=.25*e.start*e.side;ear.rotation.z-=s*(s===e.side?.29:.13)*e.start
   }
  }
 }else{
  // A slower head lag counters the planted diagonal supporting the tusks.
  const weight=m.swing*sin(4*PI*m.step-.77)
  Neck.rotation.x-=.043*weight
  Poll.rotation.z+=.024*weight
  if(h.reply){
   // Register the sound with one ear before the heavier skull responds.
   const t=3.4-h.reply,s=h.look<0?-1:1,beat=(a,b)=>sin(PI*clamp((t-a)/(b-a),0,1))**2
   const pause=beat(.23,3.32)*(1-.55*m.swing)
   const ear=s>0?m.joints.EarR:m.joints.EarL
   ear.rotation.z-=s*.39*beat(.02,.86)
   ear.rotation.y+=s*.31*beat(.08,1.08)
   Poll.rotation.x-=.085*pause
   Poll.rotation.z+=s*.065*pause
   Neck.rotation.x-=.073*beat(.47,2.56)*(1-.55*m.swing)
  }
  glance77(m,h.listener.ear,.78-.32*m.swing)
 }
}
export function understory(T,scene){
 const kin=forestKin(scene),sounder=sounder52(scene,kin)
 const chiefs=[
  {deer:false,x:5982.2,z:2627.6,size:4.29,kind:'elder',title:'銀鬃豬王'},
  {deer:true,x:5968.01,z:2604.08,size:1.14,kind:'runner',title:'赤鞍鹿'}
 ]
 runners.set(scene,chiefs[1])
 const restore=()=>{kin.reset();sounder.reset();chiefs.forEach(reset)}
 restore()
 function update(dt,p,foot,boost){
  kin.update(dt,p,foot,boost)
  for(const h of chiefs){
   h.listener.update(dt)
   if(h.inSaddle)continue
   const d=near(p,h)
   h.active=foot&&d<(h.active?73:67)&&abs(p.y-180)<14
   if(!h.active){if(h.m)h.m.root.visible=false;h.previous=null;h.still=0;continue}
   if(!h.m)wake(h,scene)
   animate(h,p,dt,boost)
   pose(h)
   const {Poll}=h.m.joints
   Poll.updateWorldMatrix(true,false)
   for(const part of h.m.head)part.at.copy(part.bind).applyMatrix4(Poll.matrixWorld)
  }
  sounder.update(dt,p,foot,boost,chiefs[0])
 }
 function draw(p,foot){
  kin.draw(p,foot);sounder.draw(p,foot)
  for(const h of chiefs)if(h.m&&!h.inSaddle){
   h.m.root.visible=foot&&h.active

  }
 }
 function contact(x,y,z,r,H){
  if(kin.contact(x,y,z,r,H)||sounder.contact(x,y,z,r,H))return true
  for(const h of chiefs)if(h.active&&h.m&&!h.inSaddle){
   const m=h.m,u=m.root.position
   if(abs(x-u.x)>h.size*1.46+r||abs(z-u.z)>h.size*1.46+r)continue
   for(const {at,r:R} of m.head){
    if(y<at.y+R&&y+H>at.y-R&&(x-at.x)**2+(z-at.z)**2<(R+r)**2)return true
   }
   if(clearance(h,{x,z},u,m.angle,m.face,(y-u.y)/h.size,(y+H-u.y)/h.size)<r)return true
  }
  return false
 }
 function notable(p){
  for(const h of chiefs){
   if(!h.active||!h.m||h.inSaddle||h.still<.39&&!(h.deer&&near(p,h.m.root.position)<3.74))continue
   const m=h.m,u=m.root.position,d=near(p,u),deer=h.deer
   if(d>(deer?9.75:15.7))continue
   return h
  }
  return null
 }
 function signal(p){
  const h=notable(p)
  if(!h||h.flight||h.reply>0)return null
  return h.deer?'輕聲招呼赤鞍鹿':'輕聲呼喚銀鬃豬王'
 }
 function observe(p){
  const h=notable(p)
  if(h){
   const {deer,m}=h
   const hint=deer?(h.flight?'赤鞍鹿退進樹影':h.reply?'赤鞍鹿轉耳聽著':h.calm>.35?'赤鞍鹿正低頭吃草　·　E 輕聲招呼':'赤鞍鹿　·　E 輕聲招呼'):
    h.reply?'銀鬃豬王側耳聽著':h.act==='stride'?'銀鬃豬王穿過谷地　·　E 輕聲呼喚':'銀鬃豬王　·　E 輕聲呼喚'
   const {x,y,z}=m.head[0].at
   return {x,z,title:h.title,eye:y-height(x,z),hint}
  }
  return kin.near(p)
 }
 function greet(p,onReply){
  const h=notable(p)
  if(!h?.active||!h.m||h.flight)return ''
  if(!h.deer){
   if(h.reply>0)return '等牠聽完。'
   h.reply=3.4;onReply?.('elder')
   return '銀鬃豬王動了動耳朵，緩緩抬起獠牙。'
  }
  if(h.reply>1.6)return '牠還在聽。'
  h.familiar=true;h.reply=2.18;h.trust=12;onReply?.('deer');return '赤鞍鹿抬起頭，耳尖轉向你。'
 }
 return {reset:restore,update,draw,near:observe,contact,greet,signal,
  shutter(p){
   kin.shutter(p)
   for(const h of chiefs)if(h.active&&h.m?.root.visible&&!h.inSaddle){
    // The large old boar's ears are well ahead of its centre.
    const from=h.deer?h.m.root.position:h.m.head[0].at
    if(h.deer)h.listener.hear(p,from,h.m.angle,9.1,.112,h.flight>0||h.reply>0)
    else h.listener.hear({x:p.x,y:p.y+1,z:p.z},from,h.m.angle,15,.214)
   }
  },
  listening:()=>({...kin.listening(),...Object.fromEntries(chiefs.map(h=>[h.kind,h.listener.ear.turn+h.listener.ear.start]))}),
  info:()=>[...kin.info(),...chiefs.map(h=>({kind:h.kind,title:h.title,companions:h.deer?undefined:sounder.info(),visible:+!!h.m?.root.visible,alert:h.attentive>.1,
   retreat:h.m?.dist||0,act:h.act,reply:h.reply,location:h.active&&h.m?[...h.m.root.position.toArray(),h.m.angle]:null}))]}
}
