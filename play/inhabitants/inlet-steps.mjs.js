// Measured root travel of the owner's walk cycle. Both approaches come
// to the same ford. Set the tangent only while the animal is out of sight.
const {sin,cos,atan2,min,max}=Math
const distance=9.913745007
export const ford=Object.freeze({x:5958.38,z:2578.65})
const route=heading=>Object.freeze({heading,x:ford.x-distance*sin(heading),z:ford.z-distance*cos(heading)})
const paths=[route(Math.PI-1.685),route(.063)]
export function course(p){
 return p&&atan2(p.x-ford.x,p.z-ford.z)<.463?paths[1]:paths[0]
}
export function hoofLane(x,z,margin){
 for(const path of paths){
  const dx=x-path.x,dz=z-path.z,S=sin(path.heading),C=cos(path.heading)
  const d=max(0,min(distance,S*dx+C*dz))
  if((dx-S*d)**2+(dz-C*d)**2<margin*margin)return true
 }
 return false
}
