// Trace the open mountain pass in reverse. The last leg ends on the
// approach to the actual parked castle, never a point under its chassis.
import {saddle,fromCreek} from '../ridge.mjs.js'
import {path,approachTrail} from '../paths.mjs.js'
import {woodWay} from '../landings.mjs.js'
const {hypot,min,max,atan2,sin,cos,abs,sqrt}=Math
const wrap=a=>atan2(sin(a),cos(a))
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
export function rideHome(q,s){
 if(!s||s.mini||s.mode&&s.mode!=='land')return null
 const long=fromCreek(s)
 if(!long&&!approachTrail(s))return null
 const points=woodWay.slice(long?2:1,-2).reverse()
 // A mounted animal has a longer footprint than a walker. Take the
 // gentler diagonal across the spur instead of the steep rocky steps.
 if(long)points.push(...saddle.slice(17,-1).reverse(),[6280,2820],[6304,2844],[6336,2877],
    [6336,2880],[6340,2884],[6356,2884],[6366,2894],[6366,2901],[6383,2918],
    ...saddle.slice(1,3).reverse(),[6451,2918.45],[6451,2932],[6451,2952])
 while(points.length&&gap({x:points.at(-1)[0],z:points.at(-1)[1]},s)<12)points.pop()
 // Reproject onto the surveyed pass after a detour. Prepending the
 // current position here would send a rider back down to the lake.
 const line=path([[5968,2604],...points,[s.x,s.z]])
 let bend=0,stuck=0,shoulder=1
 return (dt,free)=>{
  const {k,offset}=line.near(q),distance=gap(q,s),remain=max(line.end-k,distance)-8.95
  if(distance<9.14)return {arrived:true}
  const ahead=d=>line.at(k+d),face=p=>atan2(p.x-q.x,p.z-q.z)
  const bearing=face(ahead(offset>2.5?2.1:2.45+max(0,q.v-4)*.29))
  const look=face(ahead(6.4))
  let shift=0
  // Reserve an open shoulder around the deer family or wolf cubs.
  // Only use an avoidance arc if the desired direction is obstructed.
  const reach=min(max(1.4,1.2+q.v*q.v/12),max(.25,remain))
  let clear=free(bearing,reach)
  if(!clear){
   for(const a of [.15,-.15,.31,-.31,.54,-.54,.84,-.84,1.14,-1.14,1.45,-1.45]){
    if(free(bearing+shoulder*a,reach)){
     shift=shoulder*a;shoulder=Math.sign(shift);clear=true;break
    }
   }
  }
  // Ease off an avoidance arc instead of snapping back across a bank as
  // soon as a single probe clears. Keep probing each actual swept step.
  bend+=(shift-bend)*(1-Math.exp(-dt*(shift?18:8)))
  const delta=wrap(bearing+bend-q.yaw)
  stuck=(!clear||q.blocked)&&q.v<.08?stuck+dt:max(0,stuck-2*dt)
  if(stuck>1.8)return {blocked:true}
  const corner=max(abs(delta),2.3*abs(wrap(look-bearing)))
  return {turn:delta,speed:min(q.x>6278&&q.x<6386&&q.z>2815&&q.z<2920?3.95:7.55,7.55/(1+2.55*corner**2),sqrt(10*max(0,remain)),!clear||abs(delta)>1.08?0:7.55)}
 }
}
