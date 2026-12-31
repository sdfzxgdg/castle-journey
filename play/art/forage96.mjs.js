import {Vector3} from '../vendor/three.module.min.js'

// A fixed feeding hollow in each field. Both verge streams sample the same
// world anchor, even when a photograph sends the pair away. Keep other
// scenes (preview, second run) independent. There are no extra draw calls.
const patches=new WeakMap()
export function feedingPatch(scene){
 if(!patches.has(scene))patches.set(scene,{value:new Vector3(0,-10000,0)})
 return patches.get(scene)
}
