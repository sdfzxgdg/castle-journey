// On the chart both berths belong to one island. The semicircular
// approach is a flight plan, never a pose change or a landing override.
import {skyX,skyZ,deck} from './atlas.mjs.js'
const {sin,cos,atan2,hypot,abs,ceil,min,PI}=Math
export const southPier=Object.freeze({x:1238.2,z:3117.18,y:1154.08,label:'雲根浮城・南泊台',southGate:true})
const vector=p=>atan2(p.x-skyX,p.z-skyZ)
const waypoint=(a,r)=>({x:skyX+r*sin(a),z:skyZ+r*cos(a)})
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
// Neutral flight takes 0.32 s to shed the current velocity linearly.
// Coast the last half-speed-times-duration. A fixed sub-metre distance
// misses the pier and points the camera back towards the open sea.
export function berthThrottle(s,metres){
 return metres<Math.max(.325,.16*s.v+.156)?0:min(1,metres/28)
}
function change(a,b){return atan2(sin(b-a),cos(b-a))}
export function flightPath(s,goal){
 const r=hypot(s.x-skyX,s.z-skyZ),D=deck(r),high=goal.southGate
 const target=high?PI:atan2(skyX-goal.x,skyZ-goal.z)
 const alpha=high?0:vector(goal)
 const beta=r>.01?vector(s):alpha,delta=change(beta,alpha)
 const apron=high?{x:goal.x,z:skyZ+937}:waypoint(alpha,997)
 const atSky=high?1210:869
 const low=D!==null&&s.y<D-3
 let stops=[]
 const push=(p,tolerance=34,under=false)=>stops.push({...p,tolerance,under})
 if(low){
  // From below the island the obstacle is overhead, fly out over the
  // sea before requesting any climb with the ordinary thrust control.
  push(waypoint(beta,954),12,true)
 }
 if(low||gap(s,goal)>31){
  // Keep chords beyond the 820 m ring even when coming from the back.
  // A wide tangent is shorter than arriving radially then circling.
  const R=977
  let turn=delta
  if(r>R){
   const initial=Math.acos(R/r)
   turn-=Math.sign(delta)*min(initial,abs(delta))
  }
  const n=ceil(abs(turn)/.54)
  if(n){
   for(let j=n;j>0;j--)push(waypoint(alpha-turn*j/n,R))
  }
  push(apron,12)
 }
 let j=0
 return (s)=>{
  while(j<stops.length&&gap(s,stops[j])<stops[j].tolerance)j++
  const targetPoint=stops[j]||goal,d=gap(s,targetPoint)
  return {target:targetPoint,final:j===stops.length,d,under:!!targetPoint.under,
   floor:targetPoint.under?0:atSky,facing:target}
 }
}

