// A local riding handoff. The pilot still owns the walker's safe exit.
// No trip progress, save slot or map pin is changed by taking a ride.
import * as T from './vendor/three.module.min.js'
import {height,waterY,walkSupport,collision,landscapeCollision} from './atlas.mjs.js'
import {rideHome} from './inhabitants/ride-home103.mjs.js'
import {vehicleKey} from './return108.mjs.js'
import {ridingDeer} from './inhabitants/understory.mjs.js'
import {saddleDeer,stableBird,stable} from './mount77-rigs.mjs.js'
const {sin,cos,abs,hypot,atan2,PI,min,max,sqrt,exp}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const turn=x=>atan2(sin(x),cos(x))
const toward=(x,u,d)=>x+clamp(u-x,-d,d)
const ease=(x,u,d)=>x+(u-x)*(1-exp(-d))
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite)
const BIRD=8,DEER=22
const names={8:'疾羽駒',22:'赤鞍鹿'}
const point=q=>({x:q.x,y:q.y,z:q.z,yaw:q.yaw,lift:q.lift||0})
const message=q=>q.phase==='dismount'?'確認下騎位置':q.returning?'沿來路回去　·　B 就近下騎':
 q.phase==='brake'?'等牠停下來…':q.note||(q.toCastle?'赤鞍鹿帶路回城堡　·　方向鍵接手　·　B 下騎':'W 前進　S 煞停或後退　A D 轉向　Shift 奔跑　空白 跨越　B 下騎')
function initial(id,p,yaw){
 return {id,label:names[id],x:p.x,y:p.y,z:p.z,yaw,v:0,pitch:0,bank:0,turn:0,look:0,
  lift:0,phase:'ride',returning:false,blocked:false,note:'',ttl:0,cool:0,held:false,delay:0}
}
export function localMount(scene,wood,parked=()=>null){
 let active=null,loose=null,bird=null,testing=null,walker=null,guide=null,ignoreForward=false
 const eye=new T.Vector3()
 function birdHome(){
  if(!bird)bird=stableBird(scene)
  return bird
 }
 function hull(x,y,z,margin){
  const s=parked()
  if(!s||Math.abs(x-s.x)>9||Math.abs(z-s.z)>9||y>s.y+(s.mini?4:12)||y+3<s.y)return false
  const dx=x-s.x,dz=z-s.z
  // Match the on-foot chassis guards and reserve the animal's width.
  if(!s.mini)return dx*dx+dz*dz<(6.65+margin)**2
  const c=cos(s.yaw),a=sin(s.yaw),u=dx*c-dz*a,v=dx*a+dz*c
  return abs(u)<1.82+margin&&v<2.288+margin&&v> -2.4-margin
 }
 // An answered call gives the traveller a short-lived bearing, not
 // permission to mount. Only near() can clear the distance and sight line.
 function invitation(p){
  if(active||loose||!finite(p))return null
  const deer=ridingDeer(scene)
  if(!deer?.active||!deer.m?.root.visible||deer.inSaddle||!(deer.trust>0)||deer.flight)return null
  const u=deer.m.root.position,d=gap(p,u)
  if(d>10.3||Math.abs(u.y-p.y)>2.15)return null
  return {x:u.x,z:u.z,label:names[DEER],saddle:true}
 }
 function near(p){
  if(active||!finite(p))return null
  const h=ridingDeer(scene)
  const candidate=(id,root)=>{
   if(!root?.visible)return null
   const {x,y,z}=root.position,d=gap(p,root.position)
   if(d>(id===DEER?3.74:2.56)||abs(y-p.y)>.94||hull(x,y,z,.43))return null
   // A nameplate across a wall or fence must not let the walker board.
   const n=Math.ceil(d/.31)
   for(let i=1;i<n;i++){
    const u=i/n
    if(landscapeCollision(p.x+(x-p.x)*u,p.y+(y-p.y)*u+.07,p.z+(z-p.z)*u,.23,1.68))return null
   }
   return {id,x,y,z,label:names[id]}
  }
  if(loose){
   const spot=candidate(loose.id,loose.rig.root)
   if(spot&&abs(loose.v)<.46)return spot
   return null
  }
  if(h?.active&&h.m&&h.m.speed<1.15&&!h.inSaddle){
   const found=candidate(DEER,h.m.root)
   if(found)return found
  }
  if(gap(p,stable)<3.1)return candidate(BIRD,birdHome().root)
  return null
 }
 // The free herd handles all other animals. Ignore only the particular
 // rig being swept, never the environment or its neighbours.
 function contact(x,y,z,r,h){
  if(r>1||h>4)return false
  const owned=active||loose
  function hit(root,id){
   if(!root?.visible||testing===id)return false
   const p=root.position,dx=x-p.x,dz=z-p.z
   if(abs(dx)>2.2+r||abs(dz)>2.2+r||y>p.y+2.38||y+h<p.y+.04)return false
   const s=sin(root.rotation.y),c=cos(root.rotation.y)
   const along=dx*s+dz*c,side=dx*c-dz*s
   const tail=id===DEER?-.48:-.51,head=id===DEER?.98:.47
   return hypot(side,along-clamp(along,tail,head))<r+(id===DEER?.32:.374)
  }
  return !!(owned&&hit(owned.rig.root,owned.id)||owned?.id!==BIRD&&hit(bird?.root,BIRD))
 }
 function begin(p,t){
  const target=near(p)
  if(!target||!Number.isFinite(t))return false
  guide=null;ignoreForward=false
  if(loose){
   active=loose;loose=null
   Object.assign(active,{phase:'ride',returning:false,v:0,turn:0,wait:0,stall:0,arrivedCastle:false,delay:.35,departure:null,note:'',ttl:0})
   return true
  }
  const id=target.id,h=ridingDeer(scene)
  if(id===DEER)h.inSaddle=true
  const rig=id===DEER?saddleDeer(h):birdHome()
  const q=initial(id,rig.root.position,rig.root.rotation.y)
  q.origin=point(q);q.foot={x:p.x,y:p.y,z:p.z,yaw:q.yaw}
  // Debug snapshots must not serialise the world or the breadcrumb trail.
  Object.defineProperties(q,{rig:{value:rig},track:{value:[q.origin]}})
  q.wait=q.stall=0;q.delay=.49
  q.toCastle=false
  rig.root.visible=true
  active=q;walker=null
  rig.draw(q,1/60,t,0,0,0)
  return true
 }
 const tell=(q,text)=>{q.note=text;q.ttl=1.66}
 // Only key-down edges engage the guide. Releasing the starting chord
 // keeps it latched. A subsequent steering tap can be shorter than a tick.
 function guideKey(code,keys,pad={}){
  const q=active
  if(!q||q.phase!=='ride'&&!q.returning)return
  const cmd=vehicleKey(code,keys,pad,q.toCastle||q.returning)
  if(cmd==='manual'){
   if(q.returning&&q.lift>.001)return
   q.phase='ride';q.returning=q.toCastle=false;ignoreForward=false;guide=null
   return
  }
  if(cmd!=='start'||q.jump)return
  if(q.id===BIRD){home();ignoreForward=true;return}
  guide=rideHome(q,parked())
  if(!guide){tell(q,'這裡沒有可通往城堡的山徑');return}
  q.toCastle=true;ignoreForward=true;q.note='';q.ttl=0
 }
 // Probe rump, load and muzzle over the full swept step. The reference
 // height remains the ground. An airborne pose never becomes a save point.
 function terrain(q,x,z,yaw,lift=0,previous=q.y){
  const y=height(x,z),s=sin(yaw),c=cos(yaw),deer=q.id===DEER
  if(!Number.isFinite(y)||abs(y-previous)>.246||y<=waterY(x,z)+.085)return null
  const base=walkSupport(x,z,y+.32)
  if(!base||base.water!=null||abs(y-base.y)>.095)return null
  const free=q!==active,spur=deer&&x>6274&&x<6390&&z>2812&&z<2925
  if(free&&walker&&gap(walker,{x,z})<1.42&&gap(walker,{x,z})<gap(walker,q))return null
  let slope=0
  testing=q.id
  try{
   for(let k=-1;k<=1;k++){
    const f=k<0?-.48:k>0?(deer?.918:.533):0
    const u=x+s*f,v=z+c*f,Y=height(u,v)
    if(abs(Y-y)>(spur?.661:.309)||Y<waterY(u,v)+.045)return null
    const radius=k===0?.421:k<0?.325:deer?.267:.289
    const H=k===0?(free?1.84:deer?2.72:2.91):k<0?1.53:deer?2.33:2.67
    if(hull(u,Y,v,radius)||collision(u,Y+.049+lift,v,radius,H,{foot:true}))return null
    slope+=k*Y
   }
   for(const side of [-.29,.29]){
    const u=x+c*side,v=z-s*side,Y=height(u,v)
    if(abs(Y-y)>(spur?.214:.169)||Y<waterY(u,v)+.046)return null
   }
  }finally{testing=null}
  return {x,y,z,slope:clamp(atan2(slope,deer?1.398:1.013),-.28,.28)}
 }
 function record(q,force=false){
  if(!q.track.length)q.track.push(q.origin)
  const a=q.track.at(-1),span=gap(a,q),bend=abs(turn(a.yaw-q.yaw))
  if(!force&&span<.191&&bend<.18&&abs(q.lift-a.lift)<.048)return
  if(span<.0001&&bend<.0001&&abs(a.lift-q.lift)<.001)return
  const b=q.track.at(-2)
  if(b&&!a.lift&&!b.lift&&!q.lift&&gap(b,q)<1.45&&abs(turn(b.yaw-q.yaw))<.018&&
   abs((q.x-b.x)*(a.z-b.z)-(q.z-b.z)*(a.x-b.x))<.004&&gap(b,q)>gap(a,b))q.track.pop()
  q.track.push(point(q))
 }
 function departure(q){
  // The doe and her fawn can be grazing across the normal starting
  // bearing. Look for an open shoulder while the rider settles, without
  // moving either neighbour or making the first stride pass through it.
  const family=wood?.info?.().wild?.find(group=>group.kind==='deer')?.members||[]
  for(const da of [0,.29,-.29,.58,-.58,.87,-.87,1.16,-1.16]){
   let ok=true,y=q.y
   const a=q.yaw+da,n=Math.ceil(abs(da)/.13)
   for(let i=1;i<=n;i++){
    if(!terrain(q,q.x,q.z,q.yaw+da*i/n)){ok=false;break}
   }
   if(!ok)continue
   for(let d=.15;d<3.36;d+=.27){
    const x=q.x+sin(a)*d,z=q.z+cos(a)*d
    // The two grazing paths run east–west. Reserve their lateral sweep,
    // including a youngster that has not yet followed its parent across.
    if(family.some(b=>abs(x-b.x)<6.4&&abs(z-b.z)<1.16)){ok=false;break}
    const f=terrain(q,x,z,a,0,y)
    if(!f){ok=false;break}
    y=f.y
   }
   if(ok)return a
  }
  return q.yaw
 }
 function stop(abort=false){
  if(!active||active.phase==='dismount')return
  active.toCastle=false;active.abort101=abort
  active.delay=0;active.returning=false;active.phase='brake';active.note=''
 }
 function home(){
  const q=active
  if(!q)return
  q.toCastle=false;q.abort101=false
  if(q.phase==='dismount'&&gap(q,q.origin)<.28){
   q.phase='ride';q.returning=false
   tell(q,'下騎處被擋住了　·　移到空地再按 B')
   return
  }
  q.returning=true;q.phase='brake';q.stall=0;q.note=''
 }
 function launch(q){
  const speed=min(q.v,q.id===DEER?6.5:7.41),duration=.66
  const dx=sin(q.yaw)*speed*duration,dz=cos(q.yaw)*speed*duration
  const peak=q.id===DEER?.55:.47
  // An upstroke under a low beam, a wet landing or a high wall cancels
  // takeoff. The rider can still stop or turn away.
  let y=q.y
  const n=Math.ceil(speed*duration/.091)
  for(let i=1;i<=n;i++){
   const u=i/n,f=terrain(q,q.x+dx*u,q.z+dz*u,q.yaw,peak*4*u*(1-u),y)
   if(!f)return false
   y=f.y
  }
  q.jump={x:q.x,z:q.z,dx,dz,peak,duration,age:0}
  q.v=speed;record(q,true)
  return true
 }
 function safeSpeed(q,goal){
  if(!goal||q.v*goal<0)return goal
  // Follow the current steering arc out to braking distance. Gaps between
  // probes are shorter than one hoof-to-shoulder clearance diameter.
  const v=abs(q.v),dir=Math.sign(goal),horizon=.49+v*v/13.2+v*.074
  let y=q.y
  for(let d=.19;d<=horizon;d+=.36){
   const bend=q.turn*d/max(1.6,v),a=q.yaw+bend*.5
   const f=terrain(q,q.x+dir*d*sin(a),q.z+dir*d*cos(a),q.yaw+bend,0,y)
   if(!f)return dir*min(abs(goal),sqrt(max(0,13.2*(d-.42))))
   y=f.y
  }
  return goal
 }
 function clearLane(q,a,d){
  let y=q.y
  for(let u=.28;u<d+.28;u+=.28){
   const t=min(u,d),f=terrain(q,q.x+t*sin(a),q.z+t*cos(a),a,0,y)
   if(!f)return false
   y=f.y
  }
  return true
 }
 function advance(q,dt,input){
  let route=null
  if(q.toCastle){
   if(!(input.drive>0))ignoreForward=false
   if(ignoreForward)input={...input,drive:0}
   if(input.drive||input.strafe||input.rise||input.hop)q.toCastle=false
   else{
    route=guide(dt,(a,d)=>clearLane(q,a,d))
    if(route.arrived){
     q.toCastle=false;q.arrivedCastle=true;q.phase='brake';route=null
    }else if(route.blocked){
     q.toCastle=false;route=null;tell(q,'山徑被擋住了　·　方向鍵繞行或 B 下騎')
    }
   }
  }
  const drive=clamp(Number(input.drive)||0,-1,1),steer=clamp(Number(input.strafe)||0,-1,1)
  const step=input.rise>0||input.hop,brake=q.phase==='brake'
  q.cool=max(0,q.cool-dt)
  if(!brake&&step&&!q.held&&!q.jump&&q.cool===0&&q.v>.87){
   if(!launch(q))tell(q,'前方沒有安全落腳處　·　繞行或退後')
  }
  q.held=!!step
  if(q.jump){
   const a=q.jump,u=min(1,(a.age+=dt)/a.duration)
   q.lift=4*a.peak*u*(1-u)
   q.x=a.x+u*a.dx;q.z=a.z+u*a.dz;q.y=height(q.x,q.z)
   q.pitch=.16*(1-2*u)
   if(u>=1){q.jump=null;q.cool=.39}
   record(q,true)
   return
  }
  const speed=abs(q.v),deer=q.id===DEER
  const maxSpeed=input.boost?(deer?6.5:7.41):(deer?3.81:4.19)
  const requested=brake?0:route?route.speed:drive*(drive<0?1.55:maxSpeed)
  const goal=route?requested:safeSpeed(q,requested)
  const acc=drive*q.v<0||brake||abs(goal)<abs(requested)?9.47:abs(goal)>speed?4.83:6.62
  q.v=toward(q.v,goal,acc*dt)
  // Lead with the head. A fast animal banks into a broad arc, while a
  // slow one can pivot around its planted feet without sliding sideways.
  const tilt=brake?0:route?clamp(route.turn,-1,1):-steer
  q.look=ease(q.look,tilt*.61,dt*11)
  q.turn=route?toward(q.turn,clamp(route.turn*6.6,-2.45,2.45),dt*10.5):ease(q.turn,tilt*(2.24-1.16*min(1,speed/7)),dt*6.4)
  q.bank=ease(q.bank,-q.turn*speed*.021,dt*5.2)
  let yaw=turn(q.yaw+q.turn*dt)
  const count=max(1,Math.ceil(abs(q.v*dt)/.06))
  q.blocked=!!requested&&!goal
  if(q.blocked)tell(q,'前方不易落腳　·　S 退後或 A D 轉向')
  for(let i=0;i<count;i++){
   const n=q.v*dt/count
   let f=terrain(q,q.x+n*sin(yaw),q.z+n*cos(yaw),yaw)
   if(!f){
    q.blocked=true;q.v=0
    f=terrain(q,q.x,q.z,yaw)
    if(!f)yaw=q.yaw
    if(!brake&&drive)tell(q,'前方不易落腳　·　S 退後或 A D 轉向')
    break
   }
   q.x=f.x;q.z=f.z;q.y=f.y
   q.pitch=ease(q.pitch,f.slope,dt*7/count)
  }
  q.yaw=yaw
  record(q)
  if(brake&&abs(q.v)<.026){
   q.v=q.turn=0;record(q,true)
   q.phase=q.returning?'home':'dismount'
  }
 }
 // Follow the recorded ground corridor in reverse. Retain the last safe
 // point if a person or another animal crosses it after the outward leg.
 function retrace(q,dt){
  const a=q.track
  while(a.length&&gap(a.at(-1),q)<.00001)a.pop()
  if(!a.length){
   q.v=q.lift=q.turn=0;q.returning=false;q.phase='dismount'
   return
  }
  const target=a.at(-1),d=gap(target,q)
  const desired=atan2(target.x-q.x,target.z-q.z)
  const diff=turn(desired-q.yaw)
  const da=clamp(diff,-2.66*dt,2.66*dt)
  let yaw=turn(q.yaw+da)
  const align=abs(diff)>.58
  // Plan for a sharp reversal before reaching it. Carry unused distance
  // across samples instead of pausing at every trace point.
  let remaining=d
  for(let i=a.length-2;i>=0&&remaining<2.65;i--){
   const b=a[i],c=a[i+1],len=gap(b,c)
   if(len<.00001)continue
   if(abs(turn(atan2(b.x-c.x,b.z-c.z)-desired))>.91)break
   remaining+=len
  }
  const speed=toward(abs(q.v),align?0:min(4.77,sqrt(9.7*remaining)),dt*5.86)
  let x=q.x,z=q.z,lift=q.lift,used=0,taken=0
  function travel(metres){
   x=q.x;z=q.z;lift=q.lift;taken=used=0
   for(let i=a.length-1;i>=0&&metres>.00001;i--){
    const b=a[i],dx=b.x-x,dz=b.z-z,len=hypot(dx,dz)
    if(len>.00001&&abs(turn(atan2(dx,dz)-desired))>.91)break
    const u=len>.00001?min(1,metres/len):1
    x+=dx*u;z+=dz*u;lift+=(b.lift-lift)*u
    used+=len*u;metres-=len*u
    if(u<1)break
    taken++
   }
  }
  travel(align?0:speed*dt)
  let f=terrain(q,x,z,yaw,lift)
  if(!f){
   // Narrow gateways may not allow the full head to swing across. Back
   // through the original line with the original heading until it widens.
   yaw=q.yaw+clamp(turn(target.yaw-q.yaw),-2.2*dt,2.2*dt)
   travel(1.36*dt)
   f=terrain(q,x,z,yaw,lift)
  }
  if(!f){
   q.v=0;q.stall+=dt
   if(q.stall>1.41&&q===active){
    q.returning=false;q.phase='ride'
    tell(q,'來路暫時被擋住　·　可以按 E 就近下騎')
   }
   return
  }
  q.stall=0;q.turn=turn(yaw-q.yaw)/dt;q.yaw=yaw
  q.v=(used/dt)*(cos(turn(desired-yaw))<0?-1:1)
  q.x=x;q.y=f.y;q.z=z;q.lift=lift
  q.pitch=ease(q.pitch,f.slope,dt*8);q.look=ease(q.look,diff*.287,dt*8);q.bank=ease(q.bank,0,dt*5)
  a.length-=taken
 }
 function update(q,dt,input,t){
  const x=q.x,z=q.z,yaw=q.yaw
  if(q===active&&q.returning){
   if(!(input.drive>0))ignoreForward=false
   if(input.strafe||input.rise||input.drive&&!ignoreForward)guideKey('KeyA',null)
  }
  q.ttl=max(0,q.ttl-dt);if(!q.ttl)q.note=''
  if(q.delay>0){
   q.delay=max(0,q.delay-dt)
   if(!q.toCastle&&q.id===DEER&&q.phase==='ride'&&q.delay<.45){
    q.departure??=departure(q)
    const delta=turn(q.departure-q.yaw)
    q.look=ease(q.look,clamp(delta,-.64,.64),dt*9)
    const yaw=q.yaw+clamp(delta,-2.49*dt,2.49*dt)
    if(abs(delta)>.001&&terrain(q,q.x,q.z,yaw))q.yaw=yaw
   }
  }
  else if(q.phase==='home')retrace(q,dt)
  else if(q.phase!=='dismount')advance(q,dt,input)
  q.rig.root.visible=true
  q.rig.draw(q,dt,t,q.x-x,q.z-z,turn(q.yaw-yaw))
 }
 function tick(dt,input={},t=0){
  if(!active||!Number.isFinite(dt)||dt<=0)return
  const n=Math.ceil(dt*60-1e-7)
  for(let i=0;i<n;i++)update(active,dt/n,input,t+(i+1)*dt/n)
 }
 function landings(){
  const q=active
  if(!q||q.phase!=='dismount'||q.lift>.001)return []
  const places=[]
  function add(x,z){
   const a=walkSupport(x,z,q.y+.31)
   if(!a||a.water!=null||abs(q.y-a.y)>.33||a.y<=waterY(x,z)+.08||hull(x,a.y,z,.30)||
      collision(x,a.y+.025,z,.375,1.86,{foot:true}))return
   const d=hypot(x-q.x,z-q.z)
   if(d<.87||d>3.88)return
   const n=Math.ceil(d/.19)
   for(let i=1;i<n;i++){
    const u=i/n,v=q.x+(x-q.x)*u,w=q.z+(z-q.z)*u
    if(abs(height(v,w)-q.y)>.39||height(v,w)<waterY(v,w)+.04||
       landscapeCollision(v,height(v,w)+.07,w,.267,1.72))return
   }
   places.push({x,y:a.y,z,yaw:q.yaw})
  }
  if(q.arrivedCastle){
   const s=parked(),a=atan2(s.x-q.x,s.z-q.z)
   for(const da of [.73,-.73,1,-1])add(q.x+1.91*sin(a+da),q.z+1.91*cos(a+da))
  }
  if(gap(q,q.origin)<.38)add(q.foot.x,q.foot.z)
  for(const d of [1.39,1.88,2.28])for(const a of [PI/2,-PI/2,2.19,-2.19,1.15,-1.15,PI]){
   add(q.x+sin(q.yaw+a)*d,q.z+cos(q.yaw+a)*d)
  }
  return places
 }
 function restoreFree(q){
  if(!q)return
  const nearby=gap(q,q.origin)<.08
  if(q.id===BIRD){
   if(!nearby){q.rig.reset();q.rig.root.visible=false}
  }
  else{
   q.rig.root.position.set(q.origin.x,q.origin.y,q.origin.z)
   q.rig.root.rotation.y=q.rig.m.angle=nearby?q.yaw:q.origin.yaw
   q.rig.release()
  }
 }
 function leave(){
  if(!active)return false
  const q=active;active=null
  if(gap(q,q.origin)<.08)restoreFree(q)
  else{
   loose=q;record(q,true)
   q.phase='home';q.returning=true;q.wait=4.8;q.stall=0;q.v=0
  }
  return true
 }
 function reset(){
  restoreFree(active);restoreFree(loose)
  active=loose=walker=null
  if(bird){bird.reset();bird.root.visible=false}
 }
 function idle(dt,t,p,foot){
  if(active||!finite(p))return
  walker=foot?p:null
  if(loose){
   const q=loose
   if(gap(p,q)>115&&gap(p,q.origin)>115){
    restoreFree(q);loose=null
   }else{
    q.wait=max(0,q.wait-dt)
    q.rig.root.visible=gap(p,q)<117
    if(!q.wait)update(q,dt,{},t)
    else q.rig.draw(q,dt,t,0,0,0)
    if(q.phase==='dismount'){restoreFree(q);loose=null}
   }
  }
  if(loose?.id===BIRD)return
  const d=gap(p,stable)
  if(d>107||abs(p.y-cribHeight)>38){if(bird)bird.root.visible=false;return}
  const b=birdHome()
  b.root.visible=true
  const adjust=clamp(turn(stable.yaw-b.root.rotation.y),-1.21*dt,1.21*dt)
  const rest=initial(BIRD,b.root.position,b.root.rotation.y+adjust)
  rest.interest=clamp((7-d)/5,0,1)
  b.draw(rest,dt,t,0,0,adjust)
 }
 const cribHeight=height(stable.x,stable.z)
 function frame(){
  const q=active
  if(!q)return null
  const seat=q.rig.seat
  seat.updateWorldMatrix(true,false)
  eye.set(0,.82,.09).applyMatrix4(seat.matrixWorld)
  return {seat,eye,radius:q.id===BIRD?3.83:3.59,hint:message(q)}
 }
 return {near,invitation,begin,guideKey,contact,stop,home,tick,idle,reset,frame,landings,leave,get state(){return active}}
}
