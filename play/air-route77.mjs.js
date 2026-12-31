// Horizontal planning never changes a pose. The pilot remains responsible
// for acceleration, swept collisions, the flight ceiling and F landings.
import {clamp,height,waterY,collision,deck,skyX,skyZ,support} from './atlas.mjs.js'
import {treeLimit,forestZone} from './landings.mjs.js'
import {landingProbe} from './src/free-landing.mjs.js'
import {shell,wellSpan} from './dune/basin.mjs.js'
import {gates} from './channels77.mjs.js'
import {berthThrottle,southPier} from './sky-approach52.mjs.js'
const {abs,hypot,ceil,max,min,atan2}=Math
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const ground=(x,z)=>max(height(x,z),waterY(x,z))
const trim=(x,z)=>max(ground(x,z)+12,treeLimit(x,z)+6,14)
const stop={drive:0,boost:false,rise:0,strafe:0,moor:true}
function top(x,z,y){
 // Hold deck clearance while the hull still overlaps the upper galleries.
 // Sampling the lower terrace here would sweep triangles from below the pier.
 const r=y>795?hypot(x-skyX,z-skyZ)-11:Infinity
 if(y>southPier.y&&r<447)return southPier.y+12
 // A surface flight must see the roof, including its lip. Otherwise
 // the 128 m vertical scan starts on the riverbed and ends inside rock.
 if(x>3809&&x<4111&&abs(z-1176)<wellSpan(x,z<1176?-1:1)+15)return max(trim(x,z),shell(x,z)+14)
 const tier=deck(r)
 return max(trim(x,z),tier===null?0:tier+13)
}
// A moving cross-section of the terrain, oriented along the trip. Charge
// distance, extra climb and exposure above the lower valleys. A high final
// destination shouldn't force a climb at the start of an unrelated leg.
// Budget by cells as well as wall time. No atlas-wide grid or DOM timers.
function* valley(a,b,y){
 const D=gap(a,b)
 if(D<85)return []
 const ux=(b.x-a.x)/D,uz=(b.z-a.z)/D
 const N=ceil(D/clamp(D/65,31,91)),step=D/N
 const bound=min(17,ceil(N*.38)),lo=top(a.x,a.z,y),hi=trim(b.x,b.z)
 const lower=min(lo,hi),free=max(lo,min(y,lo+80))
 const pos=(i,j)=>({x:a.x+step*(ux*i+uz*j),z:a.z+step*(uz*i-ux*j)})
 let direct=true
 for(let i=1;i<2*N;i++){
  const p=pos(i/2,0)
  if(top(p.x,p.z,y)>free+3){direct=false;break}
 }
 if(direct)return []
 let row=[{...a,j:0,h:free,bearing:0,cost:0}],spent=0
 for(let i=1;i<=N;i++){
  const w=min(bound,i*2,(N-i)*2),next=[],middle=new Map()
  for(let j=-w;j<=w;j++){
   const p=pos(i,j)
   if(p.x<12||p.x>11188||p.z<12||p.z>7788)continue
   p.h=top(p.x,p.z,y);p.cost=Infinity;p.j=j
   for(const prev of row){
    const delta=j-prev.j
    if(abs(delta)>2)continue
    const key=prev.j+j
    if(!middle.has(key))middle.set(key,top((p.x+prev.x)*.5,(p.z+prev.z)*.5,y))
    const mid=middle.get(key),dist=step*hypot(1,delta),bend=abs(atan2(delta,1)-prev.bearing)
    const lift=max(0,mid-prev.h)+max(0,p.h-mid)
    const exposure=max(0,(mid+p.h)*.5-lower)/140
    const cost=prev.cost+dist*(1+min(3,exposure)*.48)+lift*4.5+bend*step*.58+abs(j)*.09
    if(cost<p.cost){p.cost=cost;p.prev=prev;p.bearing=atan2(delta,1)}
   }
   if(p.prev)next.push(p)
   if(++spent===56){spent=0;yield}
  }
  row=next
 }
 const bends=[]
 for(let p=row[0];p?.prev?.prev;p=p.prev){
  if(p.bearing!==p.prev.bearing)bends.push({x:p.prev.x,z:p.prev.z})
 }
 return bends.reverse()
}
// A clearance envelope is checked separately from the coarse terrain
// cost. It includes constructed objects and the physical canopy mask.
function clear(a,b,y){
 const n=ceil(gap(a,b)/3)
 for(let i=1;i<=n;i++){
  const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
  if(ground(x,z)+6>y||collision(x,y-1,z,11.3,14))return false
 }
 return true
}
function sidestep(s,p,hit){
 const d=gap(s,p)
 if(d<hit+16)return null
 const ux=(p.x-s.x)/d,uz=(p.z-s.z)/d
 const at=(u,v)=>({x:s.x+u*ux+v*uz,z:s.z+u*uz-v*ux,detour:true})
 let far=hit+12
 // The far side may lie past the local look-ahead (a long warehouse).
 // Rejoin beyond the whole footprint, not at a fixed distance inside it.
 for(;far<min(d,hit+264);far+=9){
  const h=at(far,0)
  if(ground(h.x,h.z)+6<=s.y&&!collision(h.x,s.y-1,h.z,11.3,14))break
 }
 if(far>=min(d,hit+264))return null
 const reach=min(d,far+49),b=at(reach,0)
 if(ground(b.x,b.z)+6>s.y||collision(b.x,s.y-1,b.z,11.3,14))return null
 // Check a complete two-sided bypass before committing to its first turn.
 // Close obstacles need the offset before, not on the far side of, the hit.
 for(const width of [22,40,64,97,137])for(const sign of [-1,1]){
  const mid=at(max(0,hit-10),sign*width),end=at(min(reach-9,far+9),sign*width)
  if(clear(s,mid,s.y)&&clear(mid,end,s.y)&&clear(end,b,s.y))
   return reach<d-12?[mid,end,b]:[mid,end]
 }
 return null
}
function scan(s,p,allow,budget=154){
 const d=gap(s,p),run=min(budget,d),n=max(1,ceil(run/3.2))
 const dx=(p.x-s.x)/max(d,.001),dz=(p.z-s.z)/max(d,.001)
 let y=14,near=Infinity
 for(let i=0;i<=n;i++){
  const u=run*i/n,x=s.x+dx*u,z=s.z+dz*u
  let h=top(x,z,s.y)
  // Margin covers the residual sideways velocity after rounding a bend.
  // It shrinks at the actual requested stop and when the vessel slows.
  const radius=10.55+min(3.3,.09*s.v,.13*(d-u))
  const blocked=ground(x,z)+6>s.y||collision(x,s.y-1,z,radius,14)
  if(blocked&&near===Infinity){
   near=u
   if(allow&&u>10){
    const via=sidestep(s,p,u)
    if(via)return {via}
   }
  }
  // Bounded vertical fallback only when the destination, terrain or a
  // continuous barrier leaves no clear chord at the present altitude.
  // At a cliff the centreline can be over the sea while the side
  // of the hull still overlaps rock. Only expand the local search
  // when the usual budget is exhausted, using the flank elevations.
  // After braking at a bend we may be level with an overhang. Scanning
  // up from the valley floor can find a free pocket *below* the hit.
  // For a blocked flight level, verify the clearance above that hit.
  if(blocked&&h<=s.y+.6&&collision(x,s.y-1,z,radius,14))h=s.y+2
  let cap=h+128,expanded=false
  while(collision(x,h-2,z,radius,17)){
   if(h>=cap){
    // The downhill face of a wide overhang can exceed both local
    // floor budgets while cruise level is clear. Check a single
    // full-height envelope there before rejecting the chord. Stay
    // above the current sample and never request an extra climb.
    if(h<s.y&&!collision(x,s.y-2,z,radius,17)){
     h=s.y
     break
    }
    if(expanded)return {blind:true}
    expanded=true
    const edge=max(ground(x+radius,z),ground(x-radius,z),ground(x,z+radius),ground(x,z-radius))
    cap=max(cap,edge+128)
    if(h>=cap)return {blind:true}
   }
   h+=6
  }
  y=max(y,h)
 }
 return {y,near}
}
export function airRoute(start,goal,sky,label){
 const {out,into,joined}=gates(start,goal,sky)
 const head=out.at(-1)||{x:start.x,z:start.z},tail=into[0]||goal
 const planner=sky||joined?null:valley(head,tail,out.length?14:start.y)
 let path=out.slice(),ready=!planner,age=0,probe=null,bypass=0
 if(!planner&&!sky)path.push(goal)
 // The compass reads the very same upcoming bends, never a second search.
 const fly=(s,dt)=>{
  if(!ready){
   const until=performance.now()+.75
   do{
    const r=planner.next()
    if(r.done){path.push(...r.value,...into,goal);ready=true;break}
   }while(performance.now()<until)
  }
  while(path.length&&path[0]!==goal&&gap(s,path[0])<5.7){path.shift();age=0}
  if(!path.length)return ready?null:stop // sky-approach owns the rest
  let p=path[0],d=gap(s,p)
  age-=dt
  if(age<=0){
   age=.17
   probe=scan(s,p,!p.detour&&bypass<16)
   if(probe.via){
    path.unshift(...probe.via);bypass++
    p=path[0];d=gap(s,p);probe=scan(s,p,false)
   }
   // A turn isn't an arrival. Keep the same 154 m terrain budget along
   // the polyline, so we don't descend into a ridge around the bend.
   // Only the current chord can commit a bypass or reject the route.
   let ahead=d
   for(let k=1;!probe.blind&&ahead<154&&k<path.length;k++){
    const a=path[k-1],b=path[k]
    const q=scan({...a,y:s.y,v:s.v},b,false,154-ahead)
    if(q.blind)break
    probe.y=max(probe.y,q.y)
    probe.near=min(probe.near,ahead+q.near)
    ahead+=gap(a,b)
   }
   if(probe.blind)return {...stop,end:'前方沒有安全淨空，已停航。請手動繞行。'}
  }
  const final=p===goal,dy=probe.y-s.y
  if(final&&d<.8&&abs(dy)<2.5&&s.v<.44){
   const forest=forestZone(goal.x,goal.z)
   const blocked=landingProbe({world:support,collide:collision})(s.x,s.z,s.y,true).reason
   const advice=forest?'林內無法降落，請前往林緣':blocked?'下方無法降落，請另找空地':'停穩後按 F 降落'
   return {...stop,end:'已抵達 '+label+' 上空　·　'+advice}
  }
  // A sustained descent can reach 22 m/s and needs ten metres to stop.
  // Brake before a crest rather than commanding the opposite lift on contact.
  const vy=s.vy||0,brake=vy*abs(vy)/48
  const rise=abs(dy)<.52?0:clamp((dy-brake)/6,-1,1)
  // Reserve one hull length before a required climb. A cliff can
  // overhang its own foot, making a vertical move at the toe impossible.
  const limit=clamp((probe.near-(dy>4?20:5)-.32*s.v)/max(18,dy*3),0,1)
  // Don't pump the throttle at intermediate samples on a straight channel.
  const next=path[1]
  const bend=next?clamp(((p.x-s.x)*(next.x-p.x)+(p.z-s.z)*(next.z-p.z))/max(.001,d*gap(p,next)),0,1):0
  const drive=min(1,limit,final?berthThrottle(s,d):d/19+bend**3*.72)
  return {...stop,drive,rise,travelYaw:atan2(p.x-s.x,p.z-s.z),boost:!final||d>78||abs(dy)>38}
 }
 fly.upcoming=()=>path
 return fly
}
