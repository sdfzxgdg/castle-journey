import {bakery77} from './port77-bakery.mjs.js'
import {lane77} from './port77-lane.mjs.js'
import {market77} from './port77-market.mjs.js'
// The scene's local meshes are attached just after quayFinish(). Wait for
// the first visible harbour frame, then reuse this viewer-local setup.
export function fronts77(T,group,mat,ground){
 const bread=bakery77(T,group,mat),shops=lane77(T,group,mat,ground),market=market77(T,group,mat)
 return (x,y,z,t,wind)=>{
  bread(x,y,z)
  shops(x,y,z,t,wind)
  market(x,y,z,t,wind)
 }
}
