// Reuse the surveyed harbour centre lines. Progress is measured from the
// vessel, so taking off part way through an inlet needn't restart at the pier.
import {lanes,course} from './southpass.mjs.js'
import {height} from './atlas.mjs.js'
const {abs,hypot,ceil}=Math
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const ports=[...new Set(lanes.flatMap(l=>[l.a,l.b]))]
const pier=p=>ports.find(q=>gap(p,q)<6)
function link(a,b){
 const leg=lanes.find(l=>l.a===a&&l.b===b||l.a===b&&l.b===a)
 return leg&&{leg,back:leg.b===a}
}
export function seaPassage(start,goal){
 const a=pier(start),b=pier(goal)
 if(!b||a===b||start.mini)return null
 let steps
 if(!a){
  // Reacquire an existing channel after dropping down from a flight.
  const line=lanes.filter(l=>l.a===b||l.b===b).map(leg=>({leg,back:leg.a===b,...leg.line.near(start)}))
   .filter(p=>p.offset<17).sort((x,y)=>x.offset-y.offset)[0]
  if(!line)return null
  steps=[line]
 }else{
  const direct=link(a,b)
  const via=ports.find(p=>link(a,p)&&link(p,b))
  if(!direct&&!via)return null
  steps=direct?[direct]:[link(a,via),link(via,b)]
 }
 const steer=s=>{
  while(steps.length){
   const {leg,back}=steps[0],c=course(leg,s,back,true)
   if(!c||!c.arrived)return c
   steps.shift()
  }
  return null
 }
 steer.upcoming=s=>{
  const route=[]
  for(const {leg:{line},back} of steps){
   const to=back?0:line.end
   const from=route.length?(back?line.end:0):line.near(s).k
   const n=ceil(abs(to-from)/29)
   for(let i=1;i<=n;i++)route.push(line.at(from+(to-from)*i/n))
  }
  return route
 }
 return steer
}
// A bend at the grotto mouth, the two straight piers, and the yard jetty.
// End the constrained segment on open water before choosing a new bearing.
const mouths=[[5,lanes[2],365],[19,lanes[2],155],[12,lanes[3],156],[17,lanes[0],159]]
function gate(p,sea){
 for(const [id,leg,reach] of mouths){
  // At water level clear the submerged spur before turning east.
  const end=sea&&id===5?490:reach
  const back=leg.b.id===id,port=back?leg.b:leg.a
  if(gap(port,p)>end+40)continue
  const q=leg.line,{k,offset}=q.near(p),at=back?q.end-k:k
  if(at>=end-8||offset>(id===5?80:39)||offset>14&&height(p.x,p.z)>18)continue
  const point=d=>q.at(back?q.end-d:d)
  return {id,at,end,point}
 }
 return null
}
function along(g,to=g.end){
 const n=ceil(abs(to-g.at)/48),list=[]
 for(let i=1;i<=n;i++)list.push(g.point(g.at+(to-g.at)*i/n))
 return list
}
export function gates(start,goal,sky,sea=false){
 const a=gate(start,sea),b=sky?null:gate(goal,sea)
 if(a&&b&&a.id!==b.id){
  const direct=link(ports.find(p=>p.id===a.id),ports.find(p=>p.id===b.id))
  if(direct){
   const q=direct.leg.line,from=q.near(start),to=q.near(goal)
   if(from.offset<42&&to.offset<42){
    const mid=along({at:from.k,point:k=>q.at(k)},to.k)
    mid.pop()
    return {out:mid,into:[],joined:true}
   }
  }
 }
 if(a&&b&&a.id===b.id){
  const mid=along(a,b.at)
  mid.pop()
  return {out:mid,into:[],joined:true}
 }
 return {out:a?along(a):[],into:b?along(b).reverse():[],joined:false}
}
