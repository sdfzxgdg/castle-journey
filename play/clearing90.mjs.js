import {support,collision,height,waterY} from './atlas.mjs.js'
import {landingProbe} from './src/free-landing.mjs.js'
import {forestZone,landing} from './landings.mjs.js'
// Arbitrary chart points can lie under foliage or in a chimney. Do not
// silently redirect a click on land into the sea, or vice versa. A preflight
// estimate is followed by the pilot's actual swept test on descent.
export function clearing(q){
 const zone=forestZone(q.x,q.z)
 if(zone)return landing(zone)
 const probe=landingProbe({world:support,collide:collision})
 const wet=waterY(q.x,q.z)>height(q.x,q.z)
 for(const r of [0,14,27,46,72])for(let k=0;k<(r?12:1);k++){
  const x=q.x+r*Math.cos(k*Math.PI/6),z=q.z+r*Math.sin(k*Math.PI/6)
  if(x<12||x>11188||z<12||z>7788||forestZone(x,z))continue
  const above=Math.max(height(x,z),waterY(x,z))+84
  const hit=probe(x,z,above,true)
  if(!hit.reason&&(hit.mode==='swim')===wet)return r?{x,z,label:'附近泊地'}:q
 }
 return null
}
