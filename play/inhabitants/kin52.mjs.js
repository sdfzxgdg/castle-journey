// V3 ordinary families. Their two herb-covered banks are on the dry side
// of the path. Nothing spawns when the observer stops or presses a key.
import {height,waterY,landscapeCollision as collision} from '../atlas.mjs.js'
import {Vector3} from '../vendor/three.module.min.js'
import {hearing77,glance77} from './hearing77.mjs.js'
import {fitKin52} from './kin52-pelt.mjs.js'
import {herdAnimal} from '../art/herd.mjs.js'
import {stand,gait,seat} from './kin52-footing.mjs.js'
const {abs,min,max,sin,cos,hypot,atan2,sqrt,PI}=Math
const clamp=(x,l,h)=>max(l,min(h,x))
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const damp=(a,b,h)=>b+(a-b)*Math.exp(-h)
const arc=t=>atan2(sin(t),cos(t))
const toward=(a,b,d)=>a+clamp(b-a,-d,d)
const member=(x,z,size,travel,angle)=>({x,z,size,travel,angle})
function family(deer){
 // Different lengths, curves and pauses. The young draw closer on the
 // return, then forage beside the adult instead of walking in formation.
 const beds=deer?[
  member(5968.88,2605.71,1,5.05,.516),member(5970.31,2606.74,.67,5.14,-.314)
 ]:[
  member(5991.67,2632.9,1,5.48,2.177),member(5990.55,2634.26,.54,3.89,2.53),
  member(5993.12,2635.29,.47,5.75,.537)
 ]
 return {deer,beds,origin:beds[0],kind:deer?'deer':'boar',title:deer?'母鹿與幼鹿':'野豬與幼豬'}
}
function place(m,s){
 const {bed,index,deer}=m
 // A curved ribbon keeps the litter outside the large boar's pass and
 // leaves a separate line through the trees for the saddled mount.
 const wave=deer?.077:index===1?.091:.149
 return {x:bed.x-s,z:bed.z+wave*(sin(1.12*s+.64*index)-sin(.64*index))+.066*s/bed.travel}
}
function walkable(m,x,z,a){
 const y=height(x,z),s=sin(a)*m.size,c=cos(a)*m.size
 if(y<waterY(x,z)+.18||collision(x,y+.08,z,m.size*(m.deer?.29:.36),m.size*(m.deer?1.41:.86)))return false
 // The centre, all four hoof beds and the nose must agree about the
 // bank. A rock on the near side must not send a follower down a slope.
 for(const [u,v] of [[-.2,.49],[.2,.49],[-.2,-.48],[.2,-.48],[0,1.04]]){
  const X=x+u*c+v*s,Z=z+v*c-u*s,F=height(X,Z)
  if(F<waterY(X,Z)+.1||abs(F-y)>.31*m.size)return false
  if(!u&&collision(X,F+.11*m.size,Z,.143*m.size,m.size*(m.deer?1.31:.75)))return false
 }
 return true
}
function start(m){
 const {root,bed}=m
 m.hearing??=hearing77();m.hearing.reset()
 m.dist=m.alarm=m.speed=m.look=m.watch=m.swing=0
 m.headClear=false
 m.act='rest'
 root.visible=false
 root.position.set(bed.x,height(bed.x,bed.z),bed.z)
 root.rotation.y=m.angle=bed.angle
 stand(m)
}
function resetBank(h){
 h.active=h.flee=false
 h.slow=h.age=h.still=h.hold=h.cool=h.attention=h.delay=h.gather=0
 h.prev=null;h.direction=1
 for(const m of h.all||[])start(m)
}
function prepare(scene,h,n){
 // Start on the approach, one animal per draw. The hidden instance does
 // not take part in a sighting, simulation, or collision until activation.
 if(!h.all)h.all=[]
 while(h.all.length<min(n,h.beds.length)){
  const index=h.all.length,bed=h.beds[index],{deer}=h,{size}=bed
  const m={...herdAnimal(scene,deer,index>0,size,index+4+(deer?5:0)),index,bed,size,deer}
  fitKin52(m)
  m.face=(deer?[[1.477,.743,.157],[1.342,.978,.093]]:[[.679,.731,.208],[.509,1.064,.124]])
   .map(([Y,Z,r])=>({bind:new Vector3(0,Y,Z).sub(m.joints.Poll.userData.rest),at:new Vector3(),r:size*r}))
  m.root.name=deer?index?'幼鹿':'母鹿':index?'幼豬':'野豬'
  start(m);h.all.push(m)
 }
}
function response(h,p,boost,dt){
 const {all,deer}=h,lead=all[0].root.position
 const speed=h.prev?gap(h.prev,p)/dt:0
 h.prev={x:p.x,z:p.z};h.age+=dt
 h.still=speed<.24?h.still+dt:0
 const loud=boost||speed>3.55
 const closest=min(...all.map(m=>gap(p,m.root.position)))
 // Walking for the last metre lets an observer stop closer. Running
 // restores the full flight distance, even after a quiet observation.
 h.slow=loud||speed>1.91||closest>11?0:speed>.06?min(1,h.slow+dt*1.34):h.slow
 const tense=closest<(loud?deer?4.49:6.15:deer?3.18-1.207*h.slow:4.24-1.86*h.slow)
 h.attention=tense||closest<(loud?11:8)&&speed>.24?2.55:max(0,h.attention-dt)
 h.hold=max(0,h.hold-dt)
 h.delay+=dt
 if(tense){
  // Do not rush back at someone who has followed the young all the way
  // across the bank. Break towards the opposite exit when it is clear.
  const sign=p.x>lead.x-.37?1:-1
  if(!h.flee||h.direction!==sign&&h.delay>2.7&&abs(p.x-lead.x)>1.21){
   h.flee=true;h.direction=sign;h.delay=0
  }
  h.hold=4.4
 }else if(h.flee&&!h.hold&&closest>5.14){
  h.flee=false;h.gather=h.age;h.delay=0
 }
 // A parent pauses, glances back and waits if a youngster has lost the
 // scent. On the opposite bank it turns to check the litter before eating.
 const sign=h.flee?h.direction:all[0].dist>.81?-1:0
 const lag=max(...all.slice(1).map(m=>(m.root.position.x-lead.x)*sign))
 h.cool=lag>2.02?.24:max(0,h.cool-dt)
}
function move(h,m,p,dt){
 const {deer,all,age}=h,{index:i,bed,size,root}=m,pos=root.position
 const danger=h.flee&&h.delay>(i?i*.14+.11:0)
 // The young start browsing before their parent finishes checking the
 // crossing. Separate clocks prevent a synchronised about-face.
 const idle=age-h.gather-(deer?3.7:4.34)+i*(deer?3.23:1.79)
 const pulse=idle<0?0:(idle%((deer?17.6:14.9)+i*1.071))
 const browse=pulse>1.61&&pulse<(i?6.47:8.31)
 const rest=browse?(i?.47+.24*i:.81):0
 let target=h.flee?(danger?(h.direction>0?bed.travel:-.47):m.dist):h.delay>i*.28?rest:m.dist
 if(!i&&h.cool>0)target=m.dist
 if(i&&(all[0].root.position.x-pos.x)*Math.sign(target-m.dist)>1.93)target=m.dist
 // The fawn has a shorter stride. On the way home, give it time to
 // turn out from in front of the adult before closing the last metre.
 if(deer){
  if(i)target=min(target,all[0].dist+.31)
  else target=max(target,all[1].dist-.31)
 }
 if(!h.flee&&h.attention>0)target=m.dist
 const distance=target-m.dist,dir=Math.sign(distance),future=place(m,m.dist+dir*.21)
 const aim=atan2(future.x-pos.x,future.z-pos.z)
 // Adult sows turn through the uphill side, so the snout does not sweep
 // the space where the litter was feeding. The deer turn away from the stag.
 const angle=deer?aim:aim<0?aim+2*PI:aim
 const walking=abs(distance)>.008
 const nip=deer?i?-.731:-1.033:i===1?3.066:i===2?1.098:3.797
 const settle=h.flee&&m.dist>1?(deer?-.69:3.95):browse&&m.dist>.27?nip:bed.angle
 const orient=walking?angle:m.speed>.16?m.angle:settle
 const a=toward(m.angle,orient,dt*(danger?(i?6.9:5.67):i?3.44:2.64))
 const speed=danger?(deer?2.95:2.16)*(i?1.13:1):m.dist>1?1.19:.41
 const ready=walking&&abs(a-angle)<.31
 m.speed=toward(m.speed,ready?min(speed,sqrt(8.7*abs(distance))):0,dt*(danger?6.65:3.87))
 const delta=ready?dir*min(abs(distance),dt*m.speed):0
 const q=place(m,m.dist+delta)
 const clears=gap(q,p)>size*.56+.45||gap(q,p)>=gap(pos,p)
 const ok=(!delta||clears)&&(!(delta||a!==m.angle)||walkable(m,q.x,q.z,a))
 const dx=ok?q.x-pos.x:0,dz=ok?q.z-pos.z:0,turn=ok?a-m.angle:0
 if(ok){
  m.dist+=delta
  root.rotation.y=m.angle=a
  if(delta)pos.set(q.x,height(q.x,q.z),q.z)
 }else m.speed=0
 gait(m,dt,dx,dz,turn)
 const watch=gap(pos,p)<(deer?3-.83*h.slow:3.6-1.11*h.slow)||h.attention>(i?1.64+.23*i:.49)
 const kin=i?all[0]:all[1+(Math.floor(age*.34)%(all.length-1))]
 const check=!watch&&m.speed<.06&&(h.cool>0||age>2.51&&sin(age*(i?.917:.712)+i*2.69)>(i?.79:.806))
 const see=check?kin.root.position:p
 const yaw=arc(atan2(see.x-pos.x,see.z-pos.z)-m.angle)
 const looking=watch||check||m.pace>.51
 m.alarm=damp(m.alarm,looking?(check?(i?.53:.708):1):0,dt*(looking?i?5.7:6.73:i?5.4:3.74))
 m.look=damp(m.look,looking?clamp(yaw,-1,1)*(deer?.94:.72):0,dt*(i?5.9:4.3))
 // The feet can pivot on a single tick. The heavy neck cannot: use
 // separate rates for looking up, resuming a meal and body motion.
 m.watch=toward(m.watch,m.alarm,dt*(m.alarm>m.watch?(deer?2.173:2.69):(deer?1.221:1.64)))
 m.swing=toward(m.swing,m.pace,dt*(m.pace>m.swing?(deer?1.87:2.41):1.727))
 m.act=abs(dx)+abs(dz)>.0001?danger?'run':'walk':watch?'watch':check?'check':m.alarm<.19?'feed':'rest'
}
const chin=new Vector3(),edge=new Vector3()
export function groundLip(m){
 const {Neck,Poll,Chest,Mandible}=m.joints
 const {size,root}=m
 if(m.swing>.68||m.watch>.68)return
 let low=Infinity
 for(const {x,y,z,w} of m.lip){
  chin.set(x,y,z)
  if(w){
   const pivot=Mandible.userData.rest
   edge.copy(chin).sub(pivot).applyQuaternion(Mandible.quaternion).add(pivot)
   chin.lerp(edge,w)
  }
  chin.sub(Poll.userData.rest).applyQuaternion(Poll.quaternion).add(Poll.position)
  chin.applyQuaternion(Neck.quaternion).add(Neck.position).add(Chest.position)
  chin.applyQuaternion(root.quaternion).multiplyScalar(size).add(root.position)
  low=min(low,chin.y-height(chin.x,chin.z))
 }
 // Raise the neck over a clump, without lengthening the face or sliding
 // any leg. The jaw still works while the animal is rooting.
 Neck.position.y+=clamp(.015-low/size,0,.107)
}
function drawBank(h,foot){
 for(const m of h.all||[]){
  m.root.visible=foot&&h.active
  if(!m.root.visible)continue
  const t=h.age+m.index*.22
  m.pose(t,m.watch,m.swing,m.step,m.look,true)
  seat(m)
  const {Poll,Neck,Brush,Mandible}=m.joints,j=t*1.12+m.index
  // A rooter's short lateral sweeps and a grazing deer's clipping strokes
  // are in addition to the base rig's eyelids, tail and independent ears.
  const feed=(1-m.watch)*(1-m.swing)
  const work=.5+.5*sin(j*(m.deer?7.93:9.4)+.463*cos(j*3.91))
  const chew=(.19+.81*feed)*(.24+.76*max(0,cos(j*1.453))**.54)
  Mandible.rotation.set((m.deer?.068:.094)*work*chew,.027*sin(7.17*j)*chew,0)
  const ear=m.joints[m.index%2?'EarL':'EarR']
  ear.rotation.y+=.24*m.watch+.159*sin(j*.719)*feed
  ear.rotation.z+=.14*feed*sin(j*1.29)
  Poll.rotation.y+=feed*(m.deer?.061:.205)*sin(j*(m.deer?2.21:3.65))
  Poll.rotation.x+=feed*(m.deer?.043:.062)*sin(j*5.17)
  Neck.rotation.x+=feed*(m.deer?.021:.031)*(1+.33*sin(j*3.83))
  Brush.rotation.y+=m.index*.16*sin(j*5.33)
  // One sibling samples the air, the other noses the litter. Yield to
  // walking, alarm and shutter reactions, then apply the existing lip guard.
  if(!m.deer&&m.index){
   const first=m.index===1,phase=h.age*(first?1.11:.87)+(first?0:3.45)
   const quiet=feed*feed*(1-clamp(m.speed*4,0,1))
   const lift=quiet*max(0,sin(phase))**3
   const sniff=quiet*max(0,-sin(phase))**2
   Neck.rotation.x-=lift*(first?.29:.19)
   Poll.rotation.x-=lift*(.13+.039*sin(j*14))
   Poll.rotation.y+=(first?1:-1)*(.24*lift+.113*sniff*sin(6*j))
   Poll.rotation.z+=.108*lift*sin(3*j)
   ear.rotation.z+=(first?-1:1)*lift*.37
   Brush.rotation.y+=.27*sniff*sin(12*j)
  }
  glance77(m,m.hearing.ear,m.swing>.56?.28:m.index?.83:1)
  groundLip(m)
  for(const {bind,at} of m.face){
   at.copy(bind).applyQuaternion(Poll.quaternion).add(Poll.position)
   at.applyQuaternion(Neck.quaternion).add(Neck.position).add(m.joints.Chest.position)
  }
  m.headClear=true
 }
}
export function forestKin(scene){
 // The same family behaviours are used away from the lake. The three
 // dry shelves were surveyed with the furthest youngster's retreat included.
 const upland=(deer,x,z,kind,title)=>{
  const beds=deer?[member(x,z,.92,3.36,.68),member(x+1.24,z+1.09,.58,3.46,-.38)]:
   [member(x,z,.89,3.84,2.18),member(x+.96,z+1.24,.47,3.95,2.69)]
  return {beds,deer,origin:beds[0],kind,title,upland:true}
 }
 const banks=[family(false),family(true),
  upland(false,6392.92,2921.48,'bank-pigs','溪岸的野豬母子'),
  upland(true,6254.04,2827.68,'hill-deer','風稜上的母鹿與幼鹿'),
  upland(false,6078.72,2692.48,'brush-pigs','在蕨叢拱食的野豬')]
 function reset(){for(const h of banks)resetBank(h)}
 reset()
 function update(dt,p,foot,boost){
  for(const h of banks){
   const d=gap(p,h.origin)
   h.active=foot&&d<48&&abs(p.y-(h.upland?height(h.origin.x,h.origin.z):180))<14
   if(!h.active){
    h.prev=null;h.still=h.slow=0
    if(h.all)for(const m of h.all){m.root.visible=false;m.hearing.reset()}
    continue
   }
   if(h.all?.length!==h.beds.length)prepare(scene,h,h.beds.length)
   response(h,p,boost,dt)
   for(const m of h.all){m.hearing.update(dt);move(h,m,p,dt)}
  }
 }
 function near(p){
  for(const h of banks){
   if(!h.active||h.still<.47||abs(p.y-(h.upland?height(h.origin.x,h.origin.z):180))>3)continue
   const adults=h.all[0],a=adults.root.position
   if(gap(a,p)>10.87||gap(a,p)<1.3)continue
   const kids=h.all.slice(1)
   const middle=axis=>a[axis]*.56+.44*kids.reduce((n,m)=>n+m.root.position[axis],0)/kids.length
   const moving=h.flee&&h.all.some(m=>m.act==='run')
   const hint=h.deer?
    (moving?'母鹿領著幼鹿避開小徑':adults.act==='watch'?'母鹿與幼鹿豎耳聽著腳步':adults.act==='feed'?'母鹿低頭吃草，幼鹿就在旁邊':h.upland?'山徑旁的母鹿與幼鹿':'湖外草坡上的母鹿與幼鹿'):
    (moving?'野豬領著幼豬避開小徑':adults.act==='watch'?'野豬和幼豬聽見了腳步':adults.act==='feed'?'野豬與幼豬在落葉裡拱食':'灌木旁的野豬與幼豬')
   return {x:middle('x'),z:middle('z'),eye:h.deer?.88:.52,title:h.title,hint}
  }
 }
 function contact(x,y,z,r,h){
  for(const bank of banks)if(bank.active)for(const m of bank.all){
   const q=m.root.position
   const dx=x-q.x,dz=z-q.z
   if(abs(dx)>r+m.size*1.49||abs(dz)>r+m.size*1.49||y+h<=q.y)continue
   const s=sin(m.angle),c=cos(m.angle),across=dx*c-dz*s,along=dx*s+dz*c
   if(m.headClear)for(const {at,r:radius} of m.face){
    const middle=q.y+m.size*at.y
    if(y<middle+radius&&y+h>middle-radius&&hypot(across-m.size*at.x,along-m.size*at.z)<r+radius)return true
   }
   if(y>=q.y+m.size*(m.deer?1.51:.97))continue
   if(hypot(across,along-clamp(along,-.415*m.size,.612*m.size))<r+m.size*(m.deer?.268:.344))return true
  }
  return false
 }
 function info(){
  return banks.map(h=>({
   kind:h.kind,title:h.title,visible:h.active?h.all.filter(m=>m.root.visible).length:0,
   alert:h.attention>.1,retreat:h.flee?h.all[0].dist:0,
   members:h.active?h.all.map(m=>({name:m.mesh.name,x:m.root.position.x,z:m.root.position.z,act:m.act})):[]}))
 }
 function draw(p,foot){
  let prepared=false
  for(const h of banks){
   if(!prepared&&!h.active&&(h.all?.length||0)<h.beds.length&&abs(p.y-180)<34&&gap(p,h.origin)<118){
    prepare(scene,h,(h.all?.length||0)+1);prepared=true
   }
   drawBank(h,foot)
  }
 }
 function shutter(p){
  // A parent can stop and browse on the far bank before the group
  // decides to return home. Ignore only a member still in flight.
  for(const h of banks)if(h.active)for(const m of h.all)if(m.root.visible&&!(h.flee&&(m.speed>.25||m.swing>.41||h.attention>1.96)))
   m.hearing.hear(p,m.root.position,m.angle,h.deer?10.5:8.6,(h.deer?.104:.153)+m.index*.091)
 }
 const listening=()=>Object.fromEntries(banks.map(h=>[h.kind,Math.max(0,...(h.all||[]).map(m=>m.hearing.ear.start+m.hearing.ear.turn))]))
 return {reset,update,near,contact,info,draw,shutter,listening}
}
