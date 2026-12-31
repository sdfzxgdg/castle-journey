import {waterArrival} from './voyage.mjs.js'
// A map trip owns these decisions only until it is discarded. The same
// flight request as a physical F press owns launch, contact and clearance.
import {gates,seaPassage} from './channels77.mjs.js'
import {forestZone} from './landings.mjs.js'
import {gap,inside} from './dune/basin.mjs.js'
import {height,waterY} from './atlas.mjs.js'

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const idle={drive:0,rise:0,strafe:0,boost:false,moor:true}
const finish=end=>({...idle,end})
const surface=(x,z)=>Math.max(height(x,z),waterY(x,z))

// Compute once at dispatch. A surveyed passage takes precedence over
// straight-line range. For other bay starts, clear the mouth before lift.
function plan(s,goal,sky){
 if(sky||s.profile==='sky')return {fly:!sky||s.profile!=='sky'||Math.abs(s.y-(goal.southGate?1154.08:810))>1.5}
 if(seaPassage(s,goal))return {fly:false}
 const {joined,out}=gates(s,goal,false,true)
 if(joined)return {fly:false}
 const d=distance(s,goal)
 let fly=d>300
 if(!fly&&d>45){
  const y=surface(s.x,s.z)
  for(let i=1;i<=6&&!fly;i++){
   const x=s.x+(goal.x-s.x)*i/6,z=s.z+(goal.z-s.z)*i/6
   fly=Math.abs(surface(x,z)-y)>36
  }
 }
 return {fly,exit:out.at(-1)}
}

export function autopilot90(route,sky,enabled,flight){
 const {goal,label}=route
 let policy,anchor,stalled=0,landing=false,manualStop=false,settling=false
 function manual(mode){
  // The user can depart manually and still enjoy automatic touchdown.
  // Taking over a descent must never trigger an immediate second F.
  if(mode==='arrive')manualStop=true
  if(mode==='air')policy={fly:false,manual:true}
  landing=settling=false
 }
 function steer(s,dt){
  if(manualStop)return finish('已中止降落，保持懸停')
  if(landing){
   if(s.mode==='arrive')return idle
   if(s.mode==='air')return finish(s.error||'降落中斷，請另找空地')
   return finish('已抵達 '+label+(s.mode==='swim'?'　·　'+waterArrival(s):'　·　按 G 下堡'))
  }
  if(s.mode==='depart'||s.mode==='arrive')return idle
  if(s.mini||!enabled())return route.steer(s,dt)
  const d=distance(s,goal)
  if(s.mode==='air'){
   const n=route.steer(s,dt)
   if(!settling&&!n.end)return n
   if(d>1||(!settling&&!n.end.startsWith('已抵達'))){settling=false;return n}
   if(forestZone(goal.x,goal.z)||forestZone(s.x,s.z))return finish('林內無法降落，請前往林緣')
   settling=true
   if(Math.abs(s.v)>.075||Math.abs(s.vy||0)>.65)return idle
   landing=flight()
   return landing?idle:finish('下方無法降落，請另找空地')
  }
  if(s.mode!=='land'&&s.mode!=='swim')return route.steer(s,dt)
  policy??=plan(s,goal,sky)
  if(!anchor||distance(anchor,s)>1.5){
   anchor={x:s.x,z:s.z};stalled=0
  }else stalled+=dt
  const n=route.steer(s,dt)
  if(n.end||policy.manual)return n
  if(policy.exit&&distance(s,policy.exit)<9)policy.exit=null
  const stuck=route.waiting||stalled>3.35&&d>3
  if(!stuck&&(!policy.fly||policy.exit))return n
  if(s.mode==='land'&&inside(s.x,s.z)&&gap(s.x,s.z)>34)
   return route.waiting?finish('請先沿光柱往最大的光圈走，再展翼'):n
  if(policy.refused&&distance(s,policy.refused)<8)
   return route.waiting?finish(s.error||'空間不足，請先移至開闊處'):n
  if(flight())return idle
  policy.refused={x:s.x,z:s.z}
  return stuck?finish(s.error||'空間不足，請先移至開闊處'):n
 }
 return {goal,label,steer,manual,upcoming:route.upcoming,get waiting(){
  return landing?'正在降落':settling?'正在減速':route.waiting
 }}
}
