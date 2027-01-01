import {strandLife} from './inhabitants/strand52.mjs.js'
import {eastWatch52} from './inhabitants/east-watch.mjs.js'
import {ports} from './inlets.mjs.js'
import {anchorage,waterfront,jetties} from './quays.mjs.js'
import {freight} from './freight.mjs.js'
import {veranda} from './veranda.mjs.js'
import {lagoon} from './lagoon.mjs.js'
import {hideaway} from './hideaway.mjs.js'
import {strata} from './strata.mjs.js'
// Ports share materials but each port has its own deterministic seed.
// Allocate the closest coast first and commit only finished shorelines.
export function streamCoast(scene,noise,soil,pins,stages){
 const mat=waterfront(noise)
 const shores=[...ports,11].map(id=>{
  const [,x,z]=pins[id]
  function* build(){
   const o=anchorage(id,scene,mat,soil)
   o.frame.visible=false
   if(id===11)eastWatch52(o)
   else yield* buildPort(o,id)
   yield
   const draw=o.finish()
   soil.tex.needsUpdate=true
   return draw
  }
  return {x,z,build:stages(build),draw:null}
 })
 return (p,t,quality)=>{
  let next=null,near=Infinity
  for(const s of shores){
   if(s.draw){s.draw(p,t,quality);continue}
   const d=Math.hypot(s.x-p.x,s.z-p.z)
   if(d<near){near=d;next=s}
  }
  if(next&&near<(quality?3820:2920)){
   next.draw=next.build(near<560)
   next.draw?.(p,t,quality)
  }
 }
}
function* buildPort(o,id){
  jetties(o)
  yield
  if(id===17)freight(o)
  if(id===5)hideaway(o)
  if(id===12)lagoon(o)
  if(id===19)veranda(o)
  yield
  strata(o)
  yield
  strandLife(o)
}
export function southCoast(scene,noise,soil){
 const mat=waterfront(noise),render=[]
 for(const id of ports){
  const o=anchorage(id,scene,mat,soil)
  for(const _ of buildPort(o,id)){}
  render.push(o.finish())
 }
 // The high road is a dry viewpoint. It is not a new sea stop.
 const cape=anchorage(11,scene,mat,soil)
 eastWatch52(cape)
 render.push(cape.finish())
 return (p,t,quality)=>{for(const draw of render)draw(p,t,quality)}
}

