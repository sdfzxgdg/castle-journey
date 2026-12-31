// Two young adults hunt for scent separately on the dry benches above
// the stream. V3 (100–101) allows approach, watch and withdrawal only.
// Coordinates below are metres from the bend, not from the mother's hips.
import {height,waterY,landscapeCollision} from '../atlas.mjs.js'
const X=6450,Z=2915
const {PI,sin,cos,hypot,atan2,min,max,abs,exp,sqrt}=Math
const clip=(x,a,b)=>min(b,max(a,x))
const angle=x=>atan2(sin(x),cos(x))
const towards=(v,g,d)=>v+clip(g-v,-d,d)
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const size=[1,.64,.71]
const runs=[
 // Under the ledge. The low point skirts the wet triangle at 6446,2908.
 [[-18.98,-5.16],[-16.07,-6.22],[-13.28,-6.46],[-9.78,-5.56],[-6.41,-5.96],[-3.98,-5.91]],
 // Moss and roots. Leave the saddle and a turning circle at the
 // shelter mouth clear, even at full tail extension when yielding.
 [[-20.36,.335],[-19.62,.72],[-16.42,1.04],[-12.38,.79],[-9.06,.92],[-5.24,1.03]]
]
// Continuous tangents, including through a run past a sibling.
function along(i,x){
 const q=runs[i],end=q.length-1
 let k=0
 while(k<end-1&&x>q[k+1][0])k++
 const [a,v]=q[k],[b,w]=q[k+1],p=q[max(0,k-1)],n=q[min(end,k+2)]
 const h=b-a,u=clip((x-a)/h,0,1),m=h*(w-p[1])/(b-p[0]),l=h*(n[1]-v)/(n[0]-a)
 const c=3*(w-v)-2*m-l,d=2*(v-w)+m+l
 const z=Z+v+u*(m+u*(c+u*d))
 return {x:X+x,z,y:height(X+x,z),a:atan2(h,m+u*(2*c+3*u*d))}
}
// Individual stops, cruise speeds and seconds on each scent. The bank
// runner pauses partway, letting the initially trailing sibling pass.
const scents=[
 [[-12.43,1.94,4.13],[-4.03,3.13,4.86],[-8.74,1.42,2.38],[-16.47,3.43,1.48],[-13.13,1.82,1.73],[-5.84,2.73,3.68]],
 [[-8.02,3.21,2.07],[-5.54,1.28,6.32],[-13.79,3.71,2.82],[-18.58,1.33,2.33],[-9.16,2.4,1.7],[-6.61,1.14,3.1]]
]
const sentries=[
 [[-13.54,1.29,2.94],[-16.41,1.72,3.89],[-14.73,.98,2.21]],
 [[-16.29,1.71,2.32],[-20.146,1.34,3.68],[-19.51,.94,1.92]]
]
function youth(i){
 const s=along(i,i?-20.29:-15.66)
 return {...s,member:i+1,size:size[i+1],speed:0,turnRate:0,sniff:0,watch:.12,answer:0,
  act:'rest',look:0,startle:0,mode:'den',index:0,wait:i?.91:1.78,
  pause:0,detour:0,blocked:0,travel:0}
}
function steering(s,p,other,guard){
 const l=s.size,dx=sin(s.a),dz=cos(s.a)
 for(const f of [-1.04,0,1.12,2.07]){
  const x=s.x+f*dx*l,z=s.z+f*dz*l,y=height(x,z)
  if(y<waterY(x,z)+.061||abs(y-s.y)>.562*l||landscapeCollision(x,y+.083,z,l*(f>2?.354:.559),l*1.94))return false
 }
 if(p&&abs(s.y-p.y)<2.7&&hypot(p.x-s.x,p.z-s.z)<3.2&&guard.hit(s,p.x,p.y,p.z,.426,1.68))return false
 for(const q of other){
  if(!q||q.member===s.member)continue
  const gap=distance(q,s)
  if(gap>3.46*(l+q.size))continue
  // Longitudinal sections distinguish passing flank-to-flank from
  // meeting muzzle-first. The two trails can safely overlap in X.
  for(const u of [-2.29,-1.12,0,1.13,1.94]){
   const x=s.x+dx*u*l,z=s.z+dz*u*l
   const r=(u< -2?s.member?.363:.736:u>1.8?.449:.67)*l
   for(const v of [-2.29,-1.12,0,1.13,1.94]){
    const R=(v< -2?q.member?.363:.736:v>1.8?.449:.67)*q.size
    if(hypot(x-q.x-sin(q.a)*v*q.size,z-q.z-cos(q.a)*v*q.size)<r+R+.104)return false
   }
  }
 }
 return true
}
function chase(b,goal,v,dt,p,others,guard){
 const i=b.member-1,s=b.x-X,run=goal-s,h=abs(run)
 const dir=Math.sign(run)
 let target=along(i,s)
 const facing=angle(target.a+(dir<0?PI:0)-b.a)
 const rate=b.mode==='back'?2.3:1.43
 const spin=towards(b.turnRate,Math.sign(facing)*min(rate,sqrt(7*abs(facing))),(b.mode==='back'?12:4)*dt)
 const turn=dir?clip(spin*dt,-abs(facing),abs(facing)):0
 const a=angle(b.a+turn)
 const limit=abs(facing)>.34?0:min(v,b.mode==='back'?2.51:1.56,sqrt(4*h))
 const speed=towards(b.speed,limit,(limit>b.speed?1.62:2.63)*dt)
 const step=dir*min(h,speed*dt*abs(sin(target.a)),max(0,dir*speed*dt*sin(a)))
 target=along(i,s+step)
 target.a=a;target.size=b.size;target.member=b.member
 if((step!==0||turn!==0)&&!steering(target,p,others,guard)){
  b.blocked+=dt;b.speed=b.turnRate=0
  return false
 }
 b.blocked=0
 b.travel+=distance(b,target)
 b.speed=distance(b,target)/dt;b.turnRate=turn/dt
 b.x=target.x;b.z=target.z;b.a=a;b.y=target.y
 return abs(b.x-X-goal)<.0001
}
function act(b,dt,t,mother,peer,p,visiting,warning,reply,others,guard){
 const i=b.member-1
 const d=distance(p,b),alarm=warning>0&&d<29
 const mode=alarm?'back':visiting?'meet':'den'
 if(b.mode!==mode){
  b.mode=mode;b.index=0;b.pause=0
  b.wait=mode==='meet'?(i?(sin(b.a)<0?.39:.79):.14):mode==='back'?0:i?.62:.28
 }
 b.wait=max(0,b.wait-dt)
 b.detour=max(0,b.detour-dt)
 // Neither an accidental close approach nor a dash should result
 // in pursuit. Keep the chosen side until there is space to stop.
 const closing=b.lastCaller?(distance(b.lastCaller,b)-d)/dt:0
 b.lastCaller={x:p.x,z:p.z}
 b.pressure=closing>.5&&d<4.1?(b.pressure||0)+dt:0
 if((d<2.61||d<3.83&&(alarm||b.pressure>.32))&&b.detour<=0&&abs(p.y-b.y)<2.54){
  b.detour=2.7
  const first=runs[i][0][0],last=runs[i].at(-1)[0],s=b.x-X
  const away=b.x<p.x?-1:1
  b.yieldTo=clip(s+away*(alarm?7.9:4.36),first,last)
  b.wait=0
 }
 const jobs=mode==='meet'?scents[i]:sentries[i]
 const job=jobs[b.index%jobs.length],atStop=b.pause>0
 const answering=reply>0&&3.5-reply>(i?.87:.274)&&reply>(i?.24:.84)
 const listen=answering&&b.speed<.214
 let destination=job[0],pace=job[1]
 if(mode==='back'){destination=i?-20.18:-14.47;pace=i?3.66:3.31}
 if(b.detour){destination=b.yieldTo;pace=alarm?3.7:2.34}
 else if(b.wait||listen||b.pause>0)destination=b.x-X
 else if(answering)pace=min(pace,1.11)
 if(b.pause>0&&!b.detour&&!listen){
  b.pause=max(0,b.pause-dt)
  if(!b.pause)b.index=(b.index+1)%jobs.length
 }
 const atPoint=chase(b,destination,pace,dt,p,others,guard)
 if(b.blocked>.55&&b.detour<=0){
  // If a companion, a caller or a trunk is blocking the turn, step
  // out to the previous scent, rather than slipping sideways past it.
  const lane=runs[i]
  b.yieldTo=clip(b.x-X+Math.sign(b.x-X-destination)*2.21,lane[0][0],lane.at(-1)[0])
  b.detour=1.9
 }
 if(atPoint&&!atStop&&!b.wait&&!b.pause&&!b.detour&&!listen&&mode!=='back'&&abs(b.x-X-job[0])<.001)b.pause=job[2]
 const still=b.speed<1e-6&&abs(b.turnRate)<1e-4
 const nosing=still&&!b.detour&&b.pause>0&&!answering&&b.pause<job[2]-.136&&b.pause>.21&&
  (b.index%3!==1||b.pause<job[2]*.48)
 b.act=b.detour||alarm?'yield':answering?'answer':nosing?'sniff':still?'rest':mode==='meet'&&b.x-X<destination?'rejoin':'patrol'
 b.sniff=nosing?1:0
 b.answer=answering?sin(PI*(3.5-reply-(i?.87:.274))/(i?2.39:2.386)):0
 b.startle=alarm?min(1,warning*1.42):0
 b.watch=alarm?.87:answering?.81:nosing?.042:still?.59:.18
 // Look at the caller first, then check the dam and the sibling in
 // turn. No head tracking outside the animal's forward field of view.
 const to=answering||d<4.4?p:still&&b.index%2===1?mother:peer
 const relative=angle(atan2(to.x-b.x,to.z-b.z)-b.a)
 const glance=nosing?.091*sin(5.31*t+i):abs(relative)<1.93?clip(relative,-.566,.566):.132*sin(t*.83+i*1.54)
 b.look+=(glance-b.look)*(1-exp(-dt*(answering?6.4:3.37)))
}

// Localised chest / head / tail envelopes. The latest head and tail
// joint offsets follow the current logical body, including between
// rendered frames. No broad circular wall across the west path.
function guard52(T){
 const offsets=size.map((_,i)=>{
  const joints=[
   [0,-1.06,0,1.036,i?.546:.634,0,2.042],
   [0,.98,0,1.71,.419,1.02,2.48],
   [0,1.65,0,i?2.24:2.327,.246,1.47,2.188]
  ]
  const ends=i?[0]:[-.62,.62]
  for(const s of ends)joints.push([0,-1.08,s,-2.16,.316,.52,1.83],[s,-2.16,s,-2.73,.236,.36,1.52])
  return joints
 })
 const point=new T.Vector3()
 function sample(member,model){
  const bones=model.rig?.bones
  if(!bones)return
  const joints=offsets[member],h=bones[2]
  const place=(slot,a,b,r)=>{
   slot[0]=a.x;slot[1]=a.z;slot[2]=b.x;slot[3]=b.z
   slot[5]=min(a.y,b.y)-r;slot[6]=max(a.y,b.y)+r
  }
  point.set(0,member?-.026:.204,member?.814:.749).applyQuaternion(h.quaternion).add(h.position)
  place(joints[1],bones[1].position,h.position,.551)
  place(joints[2],h.position,point,.332)
  for(let j=0;j<(member?1:2);j++){
   const k=19+3*j,tip=bones[k+2]
   if(!tip)continue
   point.set(j?-.058:.058,-.211,member?-.493:-.557).applyQuaternion(tip.quaternion).add(tip.position)
   place(joints[3+j*2],bones[k].position,tip.position,.362)
   place(joints[4+j*2],tip.position,point,.218)
  }
 }
 function hit(s,x,y,z,r,h){
  const q=size[s.member],dx=(x-s.x)/q,dz=(z-s.z)/q
  if(dx*dx+dz*dz>(3.4+r/q)**2||y+h<=s.y||y>=s.y+q*2.86)return false
  const u=dx*cos(s.a)-dz*sin(s.a),v=dx*sin(s.a)+dz*cos(s.a)
  for(const segment of offsets[s.member]){
   const [a,b,c,d,R,m,n]=segment
   if(y>=s.y+q*n||y+h<=s.y+q*m)continue
   const line=clip(((u-a)*(c-a)+(v-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1)
   if((u-a-line*(c-a))**2+(v-b-line*(d-b))**2<(R+r/q)**2)return true
  }
  return false
 }
 return {sample,hit}
}
export function denPack52(T){
 const guard=guard52(T),young=[youth(0),youth(1)]
 let live=false
 function reset(){
  live=false
  for(let i=0;i<2;i++)young[i]=youth(i)
 }
 function withdraw(m,prev,p){
  if(!p||distance(m,p)<=distance(prev,p)||abs(m.a-prev.a)>.021)return false
  // A walker may arrive beside a swaying tail partway through a turn.
  // Allow straight withdrawal until the full pivot has room again.
  return steering(m,guard.hit(prev,p.x,p.y,p.z,.432,1.68)?null:p,young,guard)
 }
 function present(m,p,pivot){
  if(!steering(m,p,young,guard))return false
  // Before turning across either bench the dam gives a passing
  // sibling first use of that space. Checking just the next frame
  // can leave both noses wedged together midway through the pivot.
  if(abs(pivot)>.082){
   const a=m.a
   for(let k=1;k<=12;k++){
    m.a=a+pivot*k/12
    if(!steering(m,p,young,guard))return false
   }
  }
  return true
 }
 function tick(dt,t,m,p,foot,visiting,warning,reply){
  live=foot&&p.z<2957&&abs(p.x-X)<50
  if(!live)return
  const all=[m,...young]
  for(let i=0;i<2;i++)act(young[i],dt,t,m,young[1-i],p,visiting,warning,reply,all,guard)
 }
 function contact(m,x,y,z,r,h){
  if(!live||abs(x-X)>27+r||abs(z-Z+3)>7.8+r)return false
  if(guard.hit(m,x,y,z,r,h))return true
  for(const b of young)if(guard.hit(b,x,y,z,r,h))return true
  return false
 }
 const info=()=>young.map(b=>({
  member:b.member,x:b.x,y:b.y,z:b.z,a:b.a,speed:b.speed,turnRate:b.turnRate,act:b.act,
  travel:b.travel,blocked:b.blocked,detour:b.detour,sniff:b.sniff,watch:b.watch,answer:b.answer,look:b.look
 }))
 return {reset,tick,contact,present,withdraw,sample:guard.sample,young,info}
}
