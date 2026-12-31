// Directional shadow texel locking, independent of shot or built-in zoom.
import {Vector3} from '../vendor/three.module.min.js'
const right=new Vector3(),up=new Vector3()
export function followLight77(anchor,p,view,sun,span,resolution){
 const near=span<=32
 anchor.copy(p).addScaledVector(view,near?2:span*.52)
 if(!resolution||sun.lengthSq()<.0001)return anchor
 // Match the directional camera's lookAt basis. Do not quantize along Z.
 right.set(sun.z,0,-sun.x)
 if(right.lengthSq()===0)right.set(1,0,0)
 right.normalize();up.crossVectors(sun,right).normalize()
 const texel=2*span/resolution,x=anchor.dot(right),y=anchor.dot(up)
 anchor.addScaledVector(right,Math.round(x/texel)*texel-x)
 anchor.addScaledVector(up,Math.round(y/texel)*texel-y)
 return anchor
}

// Give each altitude transition a return band. Climbing or orbiting above
// a ledge should not resize the shadow frustum twice per camera swing.
export function shadowSpan120(h,prev){
 if(h<11+(prev===32?2:0))return 32
 if(h<37+(prev===76?5:0))return 76
 if(h<135+(prev===180?15:0))return 180
 if(h<375+(prev===398?35:0))return 398
 return 710
}
