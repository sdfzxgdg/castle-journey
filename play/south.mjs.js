import {strandLife} from './inhabitants/strand52.mjs.js'
import {eastWatch52} from './inhabitants/east-watch.mjs.js'
import {ports} from './inlets.mjs.js'
import {anchorage,waterfront,jetties} from './quays.mjs.js'
import {freight} from './freight.mjs.js'
import {veranda} from './veranda.mjs.js'
import {lagoon} from './lagoon.mjs.js'
import {hideaway} from './hideaway.mjs.js'
import {strata} from './strata.mjs.js'
export function southCoast(scene,noise,soil){
 const mat=waterfront(noise),render=[]
 for(const id of ports){
  const o=anchorage(id,scene,mat,soil)
  jetties(o)
  if(id===17)freight(o)
  if(id===5)hideaway(o)
  if(id===12)lagoon(o)
  if(id===19)veranda(o)
  strata(o)
  strandLife(o)
  render.push(o.finish())
 }
 // The high road is a dry viewpoint. It is not a new sea stop.
 const cape=anchorage(11,scene,mat,soil)
 eastWatch52(cape)
 render.push(cape.finish())
 return (p,t,quality)=>{for(const draw of render)draw(p,t,quality)}
}

