import * as T from './vendor/three.module.min.js'
const {hypot,max,min}=Math
export const hall={x:8040,z:4716,label:'琉璃花房'}
export const song={stamp:-100,origin:new T.Vector3(),calls:0}
// An optional return tide is local to one outing. No progression or save
// flags are changed by sounding the channel.
export const tide={pending:false,start:-100,active:false,x:8040,z:4542}
export function quietSea(){
 song.stamp=-100;song.calls=0
 Object.assign(tide,{pending:false,start:-100,active:false,x:8040,z:4542})
}
export function sing(p,t){
 if(t-song.stamp<3)return false
 song.origin.set(p.x-8040,p.y,p.z-4690);song.stamp=t;song.calls++
 if(p.y< -3&&p.z>4496&&p.z<4762&&Math.abs(p.x-8040)<75&&!tide.active)tide.pending=true
 return true
}
export function response(t,x,y,z){
 const q=song.origin,d=hypot(x-q.x,y-q.y,z-q.z)
 const a=t-song.stamp-d/32
 return max(0,min(1,a*4,(4.6-a)*.38))*max(0,1-d/108)
}
