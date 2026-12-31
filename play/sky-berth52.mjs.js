// Save revision 4 is still the active record. A small set of older,
// physically valid berths belonged to the three solid slabs replaced by
// the walkable city. Never begin in one of its present-day roofs or voids.
import {skyX,skyZ,collision,support} from './atlas.mjs.js'
const {hypot,abs}=Math
const oldDeck=d=>d<=173?1347:d<=252?1255:d<=358?1152:null
export function skyBerth(q){
 if(q?.profile!=='sky'||q.mode!=='land')return false
 const d=hypot(q.x-skyX,q.z-skyZ)
 if(d>820||!Number.isFinite(d))return false
 const upper=d<447&&q.y>1060
 const a=support(q.x,q.z,q.y+.12,upper?'landing':'sky')
 if(a?.kind!=='sky-stone'||abs(a.y-q.y)>=.3)return false
 return !collision(q.x,a.y,q.z,9.65,11.7)
}
export function restoreStop(q,valid){
 if(valid(q))return q
 if(q?.version!==4||q.skyLayout!=null||q.mode!=='land'||q.profile!=='sky'||
    ![q.x,q.y,q.z,q.yaw].every(Number.isFinite)||abs(q.yaw)>1e7)return null
 const former=oldDeck(hypot(q.x-skyX,q.z-skyZ))
 if(former===null||abs(former-q.y)>.012)return null
 // No writes here. The new coordinates go to the current private slot
 // only if the player later asks to save at the new mooring.
 const safe={...q,x:1603,z:3370,y:810,yaw:Math.atan2(-19,-35),skyLayout:2,restoredToRing:true}
 return valid(safe)?safe:null
}
