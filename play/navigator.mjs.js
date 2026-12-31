import {waterArrival} from './voyage.mjs.js'
import {forestRide,miniDestination} from './paths.mjs.js'
import {margin} from './landings.mjs.js'
import {airRoute} from './air-route77.mjs.js'
import {seaPassage,gates} from './channels77.mjs.js'
import {flightPath,berthThrottle} from './sky-approach52.mjs.js'
import {height,waterY,collision,deck,skyX,skyZ,clamp} from './atlas.mjs.js'
const {hypot,atan2,sin,cos,max,min,abs}=Math
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const idle={drive:0,boost:false,rise:0,strafe:0,moor:true}
const floor=(x,z)=>max(height(x,z),waterY(x,z))
// Short rolling horizon. The driver still owns all sweeps, vertical
// support, launches, turn rate and braking. Never move the player here.
function groundCheck(s,goal,small){
 const r=small?4.7:9.65
 // A planned chord can just clear a tree while a turning hull hits it:
 // the planted feet need time to turn the chassis. Reserve room for its
 // arc, relaxing only near the actual start and the requested stop. Keep
 // the compact hull in the forest's 4.6–5 m collision category.
 const margin=small?.24:.84
 const sea=s.mode==='swim'&&waterY(s.x,s.z)===0&&waterY(goal.x,goal.z)===0&&height(goal.x,goal.z)<0
 const h=(x,z)=>s.profile==='sky'?deck(hypot(x-skyX,z-skyZ)):floor(x,z)
 return function clear(a,b,pad=margin){
  const n=Math.ceil(gap(a,b)/1.3)
  let y=h(a.x,a.z)
  for(let k=1;k<=n;k++){
   const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n,Y=h(x,z)
   const room=min(pad,.36*hypot(x-s.x,z-s.z),.36*hypot(x-goal.x,z-goal.z))
   // Between two water points stay off the strand. A centre-only ray
   // misses a bluff until the driver's leading edge is already against it.
   if(sea&&Y>waterY(x,z)+.04)return false
   if(Y==null||abs(Y-y)>3||collision(x,Y,z,r+room,small?7.5:11.7))return false
   y=Y
  }
  return true
 }
}
function* detour(s,goal,small,avoid,fine=false){
 const span=fine?4:small?5:8,clear=groundCheck(s,goal,small)
 const angle=atan2(goal.x-s.x,goal.z-s.z),d=min(small?48:66,gap(s,goal))
 const forward={x:s.x+sin(angle)*d,z:s.z+cos(angle)*d}
 if(!avoid&&clear(s,forward))return [forward]
 const queue=[{x:s.x,z:s.z,i:0,j:0,g:0,cost:0}],best=new Map([[0,0]])
 const D=gap(s,goal)
 let last=null
 for(let count=0;queue.length&&count<360;count++){
  if(count&&count%18===0)yield
  let a=0
  for(let k=1;k<queue.length;k++)if(queue[k].cost<queue[a].cost)a=k
  const p=queue.splice(a,1)[0]
  if(p.prev&&(!last||gap(p,goal)<gap(last,goal)))last=p
  if(gap(p,goal)<span||D-gap(p,goal)>55){last=p;break}
  for(let i=p.i-1;i<=p.i+1;i++)for(let j=p.j-1;j<=p.j+1;j++){
   const key=i*1024+j,g=p.g+span*hypot(i-p.i,j-p.j)
   if(g>136||best.get(key)<=g)continue
   const q={x:s.x+(fine?i*sin(angle)+j*cos(angle):i)*span,
    z:s.z+(fine?i*cos(angle)-j*sin(angle):j)*span,i,j,g,prev:p}
   if(avoid&&gap(avoid,q)<span*.84||!clear(p,q))continue
   best.set(key,g);q.cost=g+gap(q,goal)*1.16;queue.push(q)
  }
 }
 // The nearest reachable cell can be behind us, or the same cell we just
 // left. Exhausting a courtyard must not send a walking house back and
 // forth between its two walls. We still allow turns in a real detour.
 if(!last||gap(last,goal)>D-.35&&!queue.length){
  // Do not exclude a straight, navigable narrow gate when there is
  // nowhere to turn. The driver's original swept hull is still decisive.
  if(!avoid&&clear(s,forward,0))return [forward]
  if(!avoid&&!fine&&!last)return yield* detour(s,goal,small,avoid,true)
  return []
 }
 const path=[]
 while(last?.prev){path.unshift(last);last=last.prev}
 while(path.length>1&&clear(s,path[1])&&!avoid)path.shift()
 return path
}
// Surface points below the island are still reachable. Only actual sky
// berths need a flight lesson. A marker is never a request to take off.
export function flightGate126(sky,unlocked,foot,mini,inside,touch=false){
 if(!sky||unlocked)return ''
 const learn='到迎風跑道找阿禾學展翼'
 if(foot)return '先'+learn+'，再回堡飛往雲根浮城。'
 if(inside)return (touch?'回到外景':'按 I 回外景')+'，'+learn+'。'
 if(mini)return '到迎風跑道，'+(touch?'重組大堡':'按 E 重組大堡')+'，下堡找阿禾學展翼。'
 return '到迎風跑道，'+(touch?'下堡':'按 G 下堡')+'找阿禾學展翼。'
}
export function journey(goal,label,sky=false,unlocked=true){
 function advance(plan){
  const until=performance.now()+.78
  do{
   const q=plan.next()
   if(q.done)return q.value
  }while(performance.now()<until)
  return null
 }
 let preview=null
 let skyLeg=null,waypoint=null,flight=null,coast=null,search=null,channel=[]
 let waiting='',route=[],mode='',stuck=0,tries=0,mark=null,avoid=null,age=0,ridge=0
 // Stalled progress is not equivalent to stalled wheels. Keep a short
 // trace across land / shallows, cleared when the player launches or lands.
 let bestRange=Infinity,anchors=[],repeating=0
 function looped(s,d){
  if(d<bestRange-7){bestRange=d;anchors=[];repeating=0}
  if(anchors.some(a=>gap(a,s)<4.15))repeating++
  anchors.push({x:s.x,z:s.z})
  if(anchors.length>18)anchors.shift()
  return repeating>1
 }
 function steer(s,dt){
  const d=gap(s,goal),air=s.mode==='air'
  if(mode!==s.mode){
   if(air||s.mode==='depart'||s.mode==='arrive'||mode==='arrive'){
    bestRange=Infinity;anchors=[];repeating=0
   }
   skyLeg=null;waypoint=null;flight=null;search=null;preview=null
   if(!mode||air||mode==='arrive'||mode==='air'){
    coast=air||sky?null:seaPassage(s,goal)
    channel=[]
    if(!coast&&!air&&!sky&&!s.mini){
     const {out,into}=gates(s,goal,false,true)
     channel=[...out,...into]
    }
   }
   waiting='';mode=s.mode;route=[];mark=null;stuck=tries=age=0;avoid=null}
  if(mode==='depart'||mode==='arrive'||waiting)return idle
  if(sky&&!air&&(s.profile!=='sky'||abs(s.y-(goal.southGate?1154.08:810))>1.5)){
   if(!unlocked)return {...idle,end:flightGate126(true,false,false,s.mini,false)}
   if(s.mini)return {...idle,end:'重組大堡後再起飛'}
   waiting='按 F 起飛，繼續前往雲根浮城';return idle
  }
  if(!mark||gap(s,mark)>2||abs(mark.y-s.y)>2){
   mark={x:s.x,y:s.y,z:s.z};stuck=0
  }else stuck+=dt
  if(stuck>3.3){
   if(++tries>2||air){
    if(!air&&!unlocked)return {...idle,end:'前方受阻，請繞行或先到迎風跑道找阿禾學展翼。'}
    if(!air&&!s.mini){waiting='前方受阻，按 F 起飛繼續';return idle}
    return {...idle,end:'前方受阻，已停航。請手動繞行或更換高度。'}
   }
   avoid=route[0];route=[];search=null;preview=null;stuck=0
  }
  if(air){
   flight??=airRoute(s,goal,sky,label)
   const command=flight(s,dt)
   if(command)return command
   // Keep the surveyed approach and both sky berths after clearing port.
   skyLeg??=flightPath(s,goal)
   const leg=skyLeg(s)
   if(leg.target!==waypoint){waypoint=leg.target;age=0}
   const point=leg.target,run=leg.d
   const a=atan2(point.x-s.x,point.z-s.z)
   age-=dt
   if(age<=0){
    age=.21;ridge=0
    for(let i=0;i<=min(194,run)+8;i+=8){
     const x=s.x+sin(a)*i,z=s.z+cos(a)*i
     const tier=leg.under?null:deck(hypot(x-skyX,z-skyZ))
     let top=max(floor(x,z),tier??0)
     for(let h=0;h<150&&collision(x,top+14,z,10,12);h+=20)top+=20
     ridge=max(ridge,top)
    }
   }
   const desired=max(ridge+min(60,27+d*.22),leg.floor)
   const dy=desired-s.y
   const rise=dy>3?1:dy< -8?-1:0
   if(leg.final&&d<.49&&s.v<.38&&abs(dy)<10)return {...idle,end:'已抵達 '+label+' 上空　·　停穩後按 F 降落'}
   const drive=min(1,leg.final?berthThrottle(s,run):run/26,clamp((s.y-ridge-7)/20,0,1))
   return {...idle,drive,rise,travelYaw:leg.final&&d<.6?leg.facing:a,boost:run>(leg.final?110:78)||abs(dy)>47}
  }
  if(coast){
   const command=coast(s)
   if(command)return {...idle,...command}
   coast=null
  }
  if(s.mini==='mini'&&s.mode==='land'&&(gap(goal,miniDestination)<1||gap(goal,margin)<1)){
   const c=forestRide(s,gap(goal,margin)<1,{boost:true})
   if(c&&(c.drive>0||abs(s.v)>.08))return {...idle,...c}
   if(c&&gap(goal,margin)<1)return {...idle,end:'已回外林空地　·　停穩後按 E 重組大堡'}
  }
  // Ending navigation releases the mooring brake on the next tick. Allow
  // half a second of travel for the powered hull to brake, then recheck
  // the actual position even when a late chart tap caused an overshoot.
  if(mode==='swim'&&!s.mini&&abs(s.v)>.06&&d<max(2.25,.5*abs(s.v)))return idle
  if(d<(s.mini?1.8:2.25))return {...idle,end:'已抵達 '+label+'　·　'+(mode==='swim'?waterArrival(s):'停穩按 G 下堡')}

  // Free chart points share the same mouth as scheduled routes. Never
  // count progress along a bend against the final straight-line distance.
  while(channel.length&&gap(s,channel[0])<5.6){
   channel.shift();route=[];search=null;preview=null;bestRange=Infinity
  }
  const legGoal=channel[0]||goal
  let passed,planned=false
  while(route.length&&gap(s,route[0])<3.7)passed=route.shift()
  if(!route.length){
   // Count revisits only at planning boundaries. Normal cornering
   // and coasting towards an unobstructed destination have no penalty.
   if(search||!(d>4.3&&looped(s,gap(s,legGoal)))){
    // The simulated turn may differ from the extrapolated pose. Only
    // reuse a completed plan after checking its first chord from here.
    if(passed&&preview?.target===passed&&preview.path?.length&&
       gap(s,preview.from)<1.3&&groundCheck(s,legGoal,!!s.mini)(s,preview.path[0])){
     route=preview.path
    }else{
     search??=detour({x:s.x,z:s.z,profile:s.profile,mode:s.mode},legGoal,!!s.mini,avoid)
     planned=true
     const found=advance(search)
     if(!found)return idle
     route=found;search=null
    }
    preview=null
   }
   if(!route.length){
    if(s.mini)return {...idle,end:'沒有安全通道，請手動繞行'}
    if(!unlocked)return {...idle,end:'請繞行或先到迎風跑道找阿禾學展翼。'}
    waiting='無法安全通行，按 F 起飛繼續';return idle
   }
  }
  const target=route[0]
  // Start one search while we still have a verified stretch to drive.
  // Keep the same per-tick budget, never drive on speculative results.
  const left=gap(s,target)
  if(!planned&&route.length===1&&left>3.7&&left<(s.mini?36:13)&&gap(target,legGoal)>6&&!avoid&&mode==='land'){
   if(preview?.target!==target){
    const t=3.64/left
    const from={x:target.x+(s.x-target.x)*t,z:target.z+(s.z-target.z)*t,profile:s.profile,mode}
    preview={from,target,plan:detour(from,legGoal,!!s.mini,null)}
   }
   preview.path??=advance(preview.plan)
  }
  const bearing=atan2(target.x-s.x,target.z-s.z)
  if(s.mini){
   // A rolling planning boundary is not a stop. A full mini sprint needs
   // about 25 m to brake: look beyond it only into a checked, nearly
   // straight continuation. Slow down as before at obstacles and bends.
   const next=route[1]||(preview?.target===target&&preview.path?.[0])
   const forward=next&&mode==='land'&&cos(atan2(next.x-target.x,next.z-target.z)-bearing)>.984
   const run=min(d,left+(forward?gap(target,next):0))
   return {...idle,travelYaw:bearing,drive:min(1,run/(mode==='swim'?15:7)),boost:run>25}
  }
  return {...idle,travelYaw:bearing,drive:min(1,d/(mode==='swim'?12:5)),boost:d>10}
 }
 function upcoming(s){
  if(waiting||s.mode!==mode)return []
  if(mode==='air'){
   const sky=flight?.upcoming()
   return sky?.length?sky:waypoint?[waypoint]:[]
  }
  if(coast)return coast.upcoming(s)
  // Only show the verified ground segment. A rolled horizon ends before
  // the next search, which may need to take the opposite side of a wall.
  return route
 }
 return {goal,label,steer,upcoming,get waiting(){return waiting}}
}
