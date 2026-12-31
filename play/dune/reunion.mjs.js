import * as T from '../vendor/three.module.min.js'
import {wind} from './passage.mjs.js'
import {height} from '../atlas.mjs.js'
import {step} from './basin.mjs.js'
const {sin,cos,PI,min,hypot}=Math
// Far enough from the surf that the two bodies read as a single fleck
// until the player brings up the telescope. The loop turns into the wind.
export const orbit=t=>{
 const a=t*.092
 return {x:2580+39*sin(a),z:1152+69*cos(a),y:44+2.1*sin(.46*t),
  yaw:Math.atan2(39*cos(a),-69*sin(a)),roll:-.115-.046*sin(2*a),swing:.16*cos(.57*t)}
}
export function callShip(t){
 if(wind.call!=null||!wind.stop||!wind.released||wind.phase!=='coast')return false
 const x=2984,z=1124,y=height(x,z)
 const n=new T.Vector3((height(x-2,z)-height(x+2,z))/4,1,(height(x,z-2)-height(x,z+2))/4).normalize()
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
  const h=height(x+i,z+j)
  if(h<1||n.y<.88||Math.abs(h-y+(n.x*i+n.z*j)/n.y)>.7)return false
 }
 let clear=true
 for(let i=0;i<=13;i++)for(let j=-2;j<=2;j++){
  const h=height(x+i,z+j)
  if(h<1||Math.abs(h-height(x+i-1,z+j))>.48||Math.abs(h-height(x+i,z+j-1))>.48)clear=false
 }
 wind.drop={x,y,z,yaw:PI/2,normal:n.toArray(),grounded:true,clear}
 wind.call=wind.age;wind.from=orbit(t)
 return true
}
// Keep the leading adult beyond the juvenile's nose. Survey the full
// crawl corridor, including the width of the shell, before dispatch.
function crawl(q,a){
 const u=step(13.6,20.2,a)
 if(!u||!q.clear)return q
 const x=q.x+9.1*u,z=q.z+.48*sin(PI*u),y=height(x,z)
 const normal=new T.Vector3((height(x-2,z)-height(x+2,z))*.25,1,(height(x,z-2)-height(x,z+2))*.25).normalize().toArray()
 return {x,y,z,normal,yaw:q.yaw-.16*cos(PI*u)*sin(PI*u),grounded:true,stride:u*PI*12,drive:4*u*(1-u)}
}
export function journey(t){
 if(wind.call==null)return {flight:orbit(t)}
 const a=wind.age-wind.call,q=wind.drop,b=wind.from
 const u=step(0,9,a),v=step(13.4,22,a),rise=step(12.9,19,a)
 const turn=Math.atan2(sin(q.yaw-b.yaw),cos(q.yaw-b.yaw))
 // Suspend the same mass through acceleration, braking and damping.
 const pull=sin(PI*step(0,3.9,a))-.86*sin(PI*step(4.6,9,a))
 const bank=step(0,1.4,a)*(1-step(6.2,8.9,a))
 const flight={x:b.x+(q.x-b.x)*u-378*v,z:b.z+(q.z-b.z)*u+50*sin(PI*u)-72*v,
  y:b.y+(q.y+11-b.y)*step(3,9,a)+rise*48,yaw:b.yaw+turn*step(0,3.5,a)-PI*step(12,17,a),
  swing:b.swing*(1-step(0,1,a))-.64*pull+.09*sin(2.8*a)*bank,roll:b.roll*(1-step(0,2,a))+.14*bank*sin(PI*u)}
 return {flight,climax:{cargo:crawl(q,a),release:min(1,Math.max(0,(a-9)/3)),detached:a>=12,retract:step(12,13.4,a)}}
}
export function ship(t){
 const {flight:b,climax:c}=journey(t)
 if(!c)return b
 const a=wind.age-wind.call,u=step(9,12,a),v=step(12,17,a)
 return {x:b.x*(1-u)+c.cargo.x*u+12*v,y:b.y*(1-u)+(c.cargo.y+4+3*v)*u,z:b.z*(1-u)+c.cargo.z*u}
}
export function scope(){
 if(wind.call==null)return 4.55
 const a=wind.age-wind.call
 return 4.55+6.1*step(2.6,6,a)+25*step(5.7,8.4,a)-17*step(8.3,10,a)+23*step(11.5,16,a)+14*step(18,23,a)
}
export function calmAt(x,z){
 if(wind.cargo!=='resting'||wind.call==null)return 0
 return step(0,1.42,wind.age-wind.call-12-hypot(x-wind.drop.x,z-wind.drop.z)/83)
}
