// Local axes on the grass strip match art/depot. Forward is +Z in both rigs.
import * as T from './vendor/three.module.min.js'
import {height,waterY,landscapeCollision} from './atlas.mjs.js'
import {fieldPoint} from './art/depot.mjs.js'
const {sin,cos,atan2,PI,min,max,abs,hypot}=Math
const tau=PI*2,pos=a=>(a%tau+tau)%tau
export const angle=a=>atan2(sin(a),cos(a))
export const clamp=(a,b,c)=>min(c,max(b,a))
export const smooth=a=>clamp(a,0,1)**2*(3-2*clamp(a,0,1))
export const stripYaw=-PI/6
export function taxi(origin){
 const {u,v,yaw}=origin,a=yaw-PI/3
 const points=[[u,v],[u+8*sin(a),v+8*cos(a)],[u-2,30],[u-9,22],[u-18,19.5],[u-26,19.5]]
 const curve=new T.CatmullRomCurve3(points.map(([s,t])=>{
  const [x,z]=fieldPoint(s,t)
  return new T.Vector3(x,0,z)
 }))
 const length=curve.getLength()
 const point=new T.Vector3(),d=new T.Vector3()
 function at(m){
  const f=clamp(m/length,0,1)
  curve.getPointAt(f,point);curve.getTangentAt(f,d)
  return {x:point.x,z:point.z,yaw:f===0?yaw:f===1?stripYaw:atan2(d.x,d.z)}
 }
 return {length,at}
}
export function clearance(x,z){
 let h=max(height(x,z),waterY(x,z))
 // Reserve the treetops and full span, even between the two wing tips.
 for(const [u,v] of [[-10,0],[10,0],[0,-10],[0,10]])h=max(h,height(x+u,z+v))
 let floor=h+(h>1?36:14)
 if(hypot(x-5480,z-1550)<478)floor=max(floor,h+67)
 if(hypot(x-5920,z-2600)<1050)floor=max(floor,h+62)
 // Registered towers and unusual structures can exceed the tree envelope.
 for(let j=0;j<6&&landscapeCollision(x,floor-8,z,11,17);j++)floor+=15
 return floor
}
// Oriented tangent between two turning circles. Try both turn directions,
// including an opposite-bank exit. The final segment always meets the strip
// on its centreline, even if a return was requested just past the threshold.
function shortest(start,end,r){
 let best
 for(const a of [-1,1])for(const b of [-1,1]){
  const x=end.x+r*b*cos(end.yaw)-start.x-r*a*cos(start.yaw)
  const z=end.z-r*b*sin(end.yaw)-start.z+r*a*sin(start.yaw)
  const d=hypot(x,z),w=(b-a)*r
  if(d<abs(w)+1e-6)continue
  const heading=atan2(x,z)-Math.asin(w/d)
  const first=pos(a*(heading-start.yaw))*r,last=pos(b*(end.yaw-heading))*r
  const link=Math.sqrt(d*d-w*w),length=first+link+last
  if(!best||length<best.length)best={a,b,first,last,link,length}
 }
 return best
}
function advance(p,d,k){
 const mid=p.yaw+.5*d*k
 const chord=k?2*sin(.5*d*k)/k:d
 return {x:p.x+chord*sin(mid),z:p.z+chord*cos(mid),yaw:angle(p.yaw+d*k),k}
}
export function approach(f,base,glide){
 const r=glide?49:86,yaw=glide?0:stripYaw
 const distance=glide?238:528,entry=glide?235:214
 const end=advance({x:base.x,z:base.z,yaw},-distance,0)
 const start={x:f.x,z:f.z,yaw:f.yaw}
 const path=shortest(start,end,r)
 // An extra circuit gives a high or unusually close arrival room to lose
 // altitude. It also gives the wing time to level before the final approach.
 const need=max(90,(f.y-entry)/.31)
 while(path.length<need){path.first+=tau*r;path.length+=tau*r}
 const one=advance(start,path.first,path.a/r),two=advance(one,path.link,0)
 function at(d){
  if(d<=path.first)return advance(start,d,path.a/r)
  if(d<=path.first+path.link)return advance(one,d-path.first,0)
  return advance(two,min(path.last,d-path.first-path.link),path.b/r)
 }
 const n=Math.ceil(path.length/12),step=path.length/n,profile=new Float32Array(n+1)
 for(let i=0;i<=n;i++){
  const p=at(step*i)
  profile[i]=max(clearance(p.x,p.z)+6,entry)
 }
 for(let i=n-1;i>=0;i--)profile[i]=max(profile[i],profile[i+1]-.33*step)
 for(let i=1;i<=n;i++)profile[i]=max(profile[i],profile[i-1]-.33*step)
 function target(d){
  const u=clamp(d/step,0,n),i=min(n-1,Math.floor(u))
  return profile[i]+(profile[i+1]-profile[i])*(u-i)
 }
 return {length:path.length,at,target,distance,yaw}
}
