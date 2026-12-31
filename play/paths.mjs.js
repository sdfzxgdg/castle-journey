// Guidance is steering intent, not a spline animation. Reacquire the nearest
// segment after any free detour. Collision, acceleration and balance stay live.
import {margin,woodWay,lakeBank,slip} from './landings.mjs.js'
import {coastRoad,inKitchen} from './cape.mjs.js'
import {assisted} from './street.mjs.js'
import {highTrip,highWalk} from './highlands52.mjs.js'
const {max,min,atan2,hypot,PI}=Math
export const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function path(points){
 let end=0
 const edges=points.slice(1).map(([u,v],i)=>{
  const [x,z]=points[i],dx=u-x,dz=v-z,n=hypot(dx,dz),a=end
  end+=n
  return {x,z,dx:dx/n,dz:dz/n,a,b:end}
 })
 function at(k){
  k=min(end,max(0,k))
  let i=0,j=edges.length-1
  while(j>i){const m=(i+j)>>1;if(edges[m].b<k)i=m+1;else j=m}
  const {x,z,dx,dz,a}=edges[i]
  return {x:x+(k-a)*dx,z:z+(k-a)*dz}
 }
 function near(p){
  let best=Infinity,k=0
  for(const {x,z,dx,dz,a,b} of edges){
   const u=p.x-x,v=p.z-z,t=min(b-a,max(0,u*dx+v*dz))
   const err=(u-dx*t)**2+(v-dz*t)**2
   if(err<best){best=err;k=a+t}
  }
  return {k,offset:Math.sqrt(best)}
 }
 return {end,near,at}
}
export const porch={x:8258.88,z:4179.06,look:-PI/2,label:'黃屋門廊'}
const winding=coastRoad.slice(0,509).filter((_,i)=>!(i%4)).reverse().map(([x,,z])=>[x,z])
export const incline=path([[slip.x,slip.z],...winding,[8266.5,4179.06],[porch.x,porch.z]])
export const hollow=path(woodWay)
export const approachTrail=({x,z})=>x>5923&&x<6106&&z>2548&&z<2732
export const bySlip=s=>gap(s,slip)<14
export const atLake=p=>gap(p,lakeBank)<4.5
export function footTrip(p,s){
 const high=highTrip(p,s,path);if(high)return high
 if(approachTrail(p)&&approachTrail(s)&&gap(s,margin)<122)return {id:22,line:hollow,goal:lakeBank}
 if(bySlip(s)&&gap(p,slip)<259)return {id:6,line:incline,goal:porch}
 return null
}
// If the observer has left the ridge for either arm of the lake, use a
// stable goal on the dry path. Reprojecting the target onto the main
// trail each tick used to point straight through the boulders above it.
export function bankWalk(guide,p,s,back,input,offset){
 if(offset<2.62||p.x<5901||p.x>6023||p.z<2529||p.z>2603.4)return null
 const end=back?hollow.at(hollow.end-7.3):lakeBank
 const aim=assisted(guide,p,end,s,false,false,input)
 return {...aim,pitch:.089}
}
export function trailWalk(guide,trip,p,s,ladder,back,board,input){
 if(trip.id===2||trip.id===10||trip.id===13||trip.id===18||trip.id===20)return highWalk(trip,p,back,input)
 const {line,goal,id}=trip,{offset,k}=line.near(p),d=line.end-k,lake=id===22
 const start=line.near(s).k,cut=min(line.end,start+(s.mini?10:16))
 if(lake){
  const bank=bankWalk(guide,p,s,back,input,offset)
  if(bank)return bank
 }
 if(back&&board)return {drive:0,strafe:0,arrived:true}
 if(!back&&gap(p,goal)<(lake?.93:1.08))return {drive:0,strafe:0,arrived:true,yaw:goal.look,pitch:lake?.055:-.21}
 if(back&&k<cut+.65&&gap(p,s)<(s.mini?17:29)||!back&&k<cut-1.3&&gap(p,s)<(s.mini?16:27)){
  const q=back?ladder:line.at(cut)
  const r=assisted(guide,p,q,s,back,board,input)
  if(r.arrived&&!back)return {drive:1,footYaw:atan2(q.x-p.x,q.z-p.z),boost:false}
  return {...r,pitch:.067}
 }
 // An interior walk is free. Rejoin the outdoor guide through the
 // real door, with a detour around the breakfast board if the traveller
 // is standing on its seaward side. Keep the old arrival at the porch.
 if(id===6&&inKitchen(p)){
  const x=p.x-8254,z=p.z-4180
  let u=6.11,v=-.94
  if(z>2.598&&x<.37){u=x;v=2.392}
  else if(z>1.78&&x<.18){u=.63;v=2.46}
  else if(z< -1.89&&x>3.211){u=2.891;v=-2.288}
  else if(z>-.12&&x<.17){u=.65;v=-.86}
  else if((Math.abs(z+.94)>.16||x<.8)&&x<3.74){u=Math.min(2.76,Math.max(1,x));v=-.94}
  else if(Math.abs(z+.94)>.14){u=x<4.2?3.31:Math.min(x,4.48);v=-.94}
  const heading=atan2(u-x,v-z)
  return {yaw:heading,footYaw:heading,pitch:.04,boost:false}
 }
 const tread=!lake&&d<13.2
 const n=tread?1.05:offset>4?1.5:lake?3.8:3.1
 const q=line.at(k+(back?-1:1)*n),angle=atan2(q.x-p.x,q.z-p.z)
 const steep=back?.20:-.055
 let pitch=lake?.073:tread?(back?.28:-.24):steep
 if(!lake&&d<3.3&&!back)pitch=-.21
 return {yaw:angle,footYaw:angle,pitch,boost:!!input.boost&&!tread&&(back?k>cut+3:d>5)}
}
const rest=hollow.near({x:6007,z:2668}).k
export const miniDestination=hollow.at(rest)
// The parts left in the clearing face the actual landing direction.
// Follow the release aisle first, then take the shorter arc outside
// the debris. Reuse the survey for the entire split, including remounts.
const approaches=new WeakMap()
function woodApron(yard){
 if(!yard||gap(yard,margin)>6)return null
 if(approaches.has(yard))return approaches.get(yard)
 const [x,z]=woodWay[2],a=atan2(x-yard.x,z-yard.z)-yard.yaw
 const delta=atan2(Math.sin(a),Math.cos(a))
 const r=yard.radius+5.65,segments=Math.ceil(Math.abs(delta)/.21)
 const pts=[[yard.x,yard.z]]
 for(let i=0;i<=segments;i++){
  const dir=yard.yaw+delta*i/max(1,segments)
  pts.push([yard.x+Math.sin(dir)*r,yard.z+Math.cos(dir)*r])
 }
 const line=path(pts.concat(woodWay.slice(2)))
 const edge=line.near({x,z}).k
 const survey={line,edge,stop:line.near(miniDestination).k}
 approaches.set(yard,survey)
 return survey
}
export function forestRide(s,back,input){
 if(!approachTrail(s)||s.mini!=='mini'||s.mode!=='land')return null
 const apron=woodApron(s.miniYard),line=apron?.line||hollow,end=apron?.stop??rest
 // Brake inside the actual release lane, before the rear cross members.
 const {offset,k}=line.near(s),remaining=back?k-(apron?.86:0):end-k
 if(offset>16||k>end+8)return null
 const turn=apron&&k<apron.edge
 const q=line.at(k+(back?-1:1)*min(turn?4.7:6,max(0,remaining))),angle=atan2(q.x-s.x,q.z-s.z)
 if(remaining<1.4)return {drive:0,boost:false}
 return {yaw:angle,travelYaw:angle,drive:min(1,remaining*.16),boost:!turn&&remaining>25&&input.boost}
}
