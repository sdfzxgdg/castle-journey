import {advanceGait} from './life.mjs.js'
// Outdoor companions reuse the walker's actual route. A missed bend cannot
// turn into a shortcut through the forest, a wall or a river.
import {landscapeCollision,walkSupport} from '../atlas.mjs.js'
import {footTravelSpeed} from '../src/native-boost.mjs.js'
const {sin,cos,min,max,hypot,atan2,abs,exp}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const turn=a=>atan2(sin(a),cos(a))
export function companionGround(x,z,y){
 const h=walkSupport(x,z,y+.13,'top')
 if(!h||h.water!=null||!Number.isFinite(h.y)||abs(h.y-y)>.52||landscapeCollision(x,h.y+.09,z,.265,1.39))return null
 return {x,y:h.y,z}
}
const ground=companionGround
// A shoulder offset must not place a boot under the gangway or chassis.
// The centre of the open stair is reserved for the actual boarding path.
export function hullFree101(p,frame){
 const c=frame?.castle
 if(!c||gap(p,c)>7.48||abs(p.y-c.y)>3)return true
 const d=frame.landing
 if(!d||gap(d,c)<1)return gap(p,c)>(c.mini?2.59:6.64)
 const r=gap(c,d),u=(d.x-c.x)/r,v=(d.z-c.z)/r
 const z=(p.x-c.x)*u+(p.z-c.z)*v,x=abs((p.x-c.x)*v-(p.z-c.z)*u)
 if(c.mini)return z>r-.08||x>2.03||z< -2.64
 return z>r-.08||z>r-1.28&&x>1.24||gap(p,c)>6.35
}
// A short rail can end between two walkers even if both soles are clear.
// At rest only, check that they can actually see one another. If not,
// try walking the free arc behind the leader to the other shoulder.
function shoulderArc(p,leader,heading,side,other,history){
 const d=gap(leader,p)
 let wall=false
 for(let t=.14/d;t<1-.10/d;t+=.145/d){
  if(landscapeCollision(p.x+(leader.x-p.x)*t,p.y+(leader.y-p.y)*t+.16,
     p.z+(leader.z-p.z)*t,.126,.88)){wall=true;break}
 }
 if(!wall)return null
 // A longer delay can put the post well behind the leader. Rejoin
 // their actual footsteps before easing round to the open shoulder.
 if(d>1.73){
  const end={x:leader.x-side*cos(heading)*1.06,z:leader.z+side*sin(heading)*1.06}
  for(let j=history.length-1;j>=0;j--){
   const via=history[j]
   if(gap(via,leader)<1.1||gap(via,p)>2.45)continue
   const path=[]
   let clear=true
   for(const dest of [via,end]){
    const from=path.at(-1)||p,n=Math.ceil(gap(from,dest)/.116)
    for(let i=1;i<=n;i++){
     const k=i/n
     const q=ground(from.x+(dest.x-from.x)*k,from.z+(dest.z-from.z)*k,path.at(-1)?.y??p.y)
     if(!q||gap(q,leader)<.962||other&&gap(q,other)<.94){clear=false;break}
     path.push(q)
    }
    if(!clear)break
   }
   if(clear&&path.length&&abs(path.at(-1).y-leader.y)<.48)return path
  }
 }
 const start=atan2(p.x-leader.x,p.z-leader.z)
 const sweep=turn(heading-side*Math.PI/2-start)
 if(!Number.isFinite(sweep)||abs(sweep)<.35||d>2.34)return null
 const count=Math.ceil(abs(sweep)*max(d,1.06)/.121),path=[]
 for(let i=1;i<=count;i++){
  const t=i/count,r=d+(1.06-d)*t,a=start+sweep*t
  const q=ground(leader.x+sin(a)*r,leader.z+cos(a)*r,path.at(-1)?.y??p.y)
  if(!q||other&&gap(q,other)<.94||abs(q.y-leader.y)>.47)return null
  path.push(q)
 }
 const end=path.at(-1)
 for(let t=.15;t<1;t+=.17){
  if(landscapeCollision(end.x+(leader.x-end.x)*t,end.y+(leader.y-end.y)*t+.16,
     end.z+(leader.z-end.z)*t,.126,.88))return null
 }
 return path
}
export function walker96(){
 let last=null,p=null,trail=[],speed=0,look=0,stall=0,side=1,enter=false
 const gait={phase:0,weight:0,run:0}
 let selfieSide=0,tangent,still=0,checked=false,arc=null,history=[],previous=null
 const reset=(origin=null)=>{
  history=[];selfieSide=0
  p=origin&&{x:origin.x,y:origin.y,z:origin.z}
  last=null;trail=[];speed=gait.phase=gait.weight=gait.run=stall=0;enter=true
  tangent=null;still=0;checked=false;arc=null;previous=null
 }
 function next(target,heading,dt,other,frame){
  dt=min(.12,max(0,dt))
  if(last&&gap(last,target)>9)reset()
  const step=previous?gap(previous,target):0
  const travel=step>.0001?atan2(target.x-previous.x,target.z-previous.z):tangent??heading
  if(step>.0001){
   tangent=tangent==null?travel:tangent+turn(travel-tangent)*(1-exp(-22*dt))
  }else if(tangent==null)tangent=heading
  previous={x:target.x,z:target.z}
  // Feed forward only the distance actually covered. At rest the buddy
  // may finish a short approach, but never sprint to erase an old gap.
  const mounted=frame?.mount?.id===22,limit=mounted?8.1:footTravelSpeed(true)
  const rate=dt>0&&step>.0001?min(limit,step/dt):footTravelSpeed(false)
  if(!p){
   for(const a of [1.62,-1.62,2.7,-2.7,Math.PI]){
    const q=ground(target.x+1.57*sin(heading+a),target.z+1.57*cos(heading+a),target.y)
    if(q&&hullFree101(q,frame)&&(!other||gap(other,q)>.9)){p=q;side=a>0?1:-1;break}
   }
   if(!p)return
  }
  if(enter){
   look=atan2(target.x-p.x,target.z-p.z);enter=false
   side=sin(atan2(p.x-target.x,p.z-target.z)-heading)>=0?1:-1
  }
  const d=gap(target,p)
  if(!last||gap(target,last)>.23){
   const a=last?atan2(target.x-last.x,target.z-last.z):heading
   // A U-turn retraces the safe path. Do not continue towards the old
   // endpoint while the leader is running back down the very same lane.
   if(last&&cos(a-last.a)<-.74&&d<9){
    const lateral=(p.x-target.x)*cos(a)-(p.z-target.z)*sin(a)
    side=abs(lateral)>.12?Math.sign(lateral):-side
    trail=[]
   }
   last={x:target.x,y:target.y,z:target.z,a}
   still=0;checked=false;arc=null
   trail.push(last)
   history.push(last);if(history.length>27)history.shift()
   if(trail.length>58)trail.shift()
  }
  if(!trail.length)return
  // Follow at one shoulder on wide paths. Prefer the exact tracks at bends.
  still+=dt
  if(!checked&&still>.31&&d>=.97&&d<5.8&&(trail.length<6||stall>.12||still>.51)){
   checked=true
   arc=shoulderArc(p,target,last.a,side,other,history)
  }
  if(arc&&gap(p,arc[0])<.024){
   arc.shift()
   if(!arc.length){arc=null;side=-side;trail=[last]}
  }
  while(!arc&&trail.length>1&&(gap(trail[0],p)<1.28||gap(p,trail[1])+.03<gap(p,trail[0])))trail.shift()
  const spot=trail[0],a=trail.length===1?tangent:spot.a,wide=!arc&&trail.length<13
  const width=1.06*min(1,max(0,(2.05-d)/.72))
  const shoulder=wide&&!mounted&&ground(spot.x+side*cos(a)*width,spot.z-side*sin(a)*width,spot.y)
  let goal=arc?arc[0]:shoulder&&hullFree101(shoulder,frame)&&(!other||gap(shoulder,other)>.94)?shoulder:spot
  // A newly sampled shoulder only every 23 cm led to a different steering
  // angle on each sample. Track the live tangent on the final clear stretch.
  if(!arc&&goal===shoulder&&trail.length===1){
   const q=ground(target.x+side*cos(a)*width,target.z-side*sin(a)*width,target.y)
   if(q&&hullFree101(q,frame)&&(!other||gap(q,other)>.94))goal=Object.assign(shoulder,q)
  }
  if(mounted&&!arc&&history.length>1){
   // Walk in the animal's hoofprints, not next to its swinging forelegs.
   // Interpolate an arc-length delay, retaining corners on narrow trails.
   let back=1.86,b=target
   for(let i=history.length-1;i>=0;i--){
    const a=history[i],len=gap(a,b)
    if(len>=back){
     const f=back/len
     const point=ground(b.x+(a.x-b.x)*f,b.z+(a.z-b.z)*f,b.y+(a.y-b.y)*f)
     if(point&&hullFree101(point,frame)&&gap(p,point)<2.6)goal=point
     break
    }
    back-=len;b=a
   }
  }
  // Take small, supported steps along the arc to the camera-facing
  // shoulder. Do not jump between sides as the camera circles the pair.
  // The walker's actual position remains the starting point on release.
  const taking=Number.isFinite(frame?.selfie)&&!mounted
  let pose=false
  if(!taking&&selfieSide){
   side=sin(atan2(p.x-target.x,p.z-target.z)-a)>=0?1:-1
   selfieSide=0
  }
  if(taking&&d>.62&&d<2.35&&abs(target.y-p.y)<.52&&step<.012&&trail.length<4){
   const theta=atan2(p.x-target.x,p.z-target.z)
   const lateral=sin(theta-frame.selfie)
   if(!selfieSide||lateral*selfieSide<-.68)selfieSide=lateral<0?-1:1
   const spin=turn(frame.selfie+selfieSide*Math.PI/2-theta)
   const at=theta+min(.32,max(-.32,spin)),radius=d+min(.29,max(-.29,1.07-d))
   const dest=ground(target.x+radius*sin(at),target.z+radius*cos(at),p.y)
   if(dest&&abs(dest.y-target.y)<.42&&hullFree101(dest,frame)&&(!other||gap(other,dest)>.94)){
    pose=true;arc=null;goal=dest
   }
  }
  // Step out of the incoming line before the leader reaches the body,
  // not after a collision. Never change the player's route or controls.
  const ax=sin(travel),az=cos(travel)
  const ahead=(p.x-target.x)*ax+(p.z-target.z)*az
  const across=(p.x-target.x)*az-(p.z-target.z)*ax
  let yieldWay=false
  if(step>.0001&&ahead>-.31&&ahead<max(1.08,rate*.64)&&abs(across)<1.01){
   const dir=abs(across)>.105?Math.sign(across):side
   for(const s of [dir,-dir]){
    const off=s*1.09-across
    const site=ground(p.x+az*off,p.z-ax*off,p.y)
    if(!site||!hullFree101(site,frame)||other&&gap(other,site)<.86)continue
    goal=site;side=s;yieldWay=true;break
   }
  }
  let desired=atan2(goal.x-p.x,goal.z-p.z)
  const avoid=!arc&&!yieldWay&&d<(mounted?1.28:1.02)
  if(avoid)desired=atan2(p.x-target.x,p.z-target.z)
  if(yieldWay&&d<1.24&&ahead>0){
   // The leader can turn into the escort's former shoulder. Preserve
   // separation while sidestepping, anticipating the turning radius.
   const push=min(1,max(0,(1.24-d)/.38))*min(1,ahead/.42)
   desired+=turn(atan2(p.x-target.x,p.z-target.z)-desired)*push*.86
  }
  const error=gap(p,goal)
  // Slow to a halt beside the leader, leaving turning room on narrow tracks.
  const want=pose?(error<.029?0:min(rate,error*8)):yieldWay?min(rate,max(1.26,error*9)):arc||avoid?min(1.55,rate):
   mounted&&d<1.68?0:mounted&&goal!==spot?min(rate,error*9):goal===shoulder&&trail.length<7?
   (step>.0001?min(rate,error/max(.001,dt)):error<.11?0:min(rate,error*7.2)):
   d<1.38&&trail.length<7?0:min(rate,max(1.26,(d-.98)*3.28))
  speed=min(step>.0001?rate:limit,speed+(want-speed)*(1-exp(-dt*(yieldWay?42:want?13:15))))
  const length=min(avoid?.18:error,speed*dt,(arc||pose)?.12:Infinity)
  let moved=0
  if(length>.001){
   for(const angle of arc||pose?[desired]:[desired,atan2(spot.x-p.x,spot.z-p.z),desired+.67,desired-.67,desired+1.24,desired-1.24]){
    const q=ground(p.x+sin(angle)*length,p.z+cos(angle)*length,p.y)
    if(!q||!hullFree101(q,frame)||other&&gap(other,q)<.78||gap(q,target)<min(d,.93)-.001)continue
    if(length>.17&&(!ground((p.x+q.x)/2,(p.z+q.z)/2,p.y)))continue
    moved=gap(p,q);desired=angle;p=q;break
   }
  }
  if(trail.length>1&&(gap(spot,p)<1.39||error<.46||gap(p,trail[1])+.03<gap(p,spot)))trail.shift()
  stall=want>0&&moved<.001?stall+dt:0
  if(arc&&stall>.21)arc=null
  if(stall>1.1&&trail.length>1){trail.shift();stall=0}
  // When separated by a jump or another ride, regroup off camera.
  if(d>12||abs(target.y-p.y)>4){reset();return}
  const face=moved>=.001?desired:still>.28?atan2(target.x-p.x,target.z-p.z):look
  look+=max(-7.4*dt,min(7.4*dt,turn(face-look)*(1-exp(-dt*(moved?11:4.6)))))
  const actual=moved/max(.001,dt)
  const cycle=advanceGait(gait,dt,actual,moved,0,mounted)
  const walk=gait.weight,run=gait.run*walk
  return {...p,look,walk,run,phase:gait.phase+1,cycle,moved}
 }
 return {reset,next}
}
