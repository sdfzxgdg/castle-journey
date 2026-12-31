// The last real water velocity, not the camera, owns the transition ray.
// Rotate that ray toward the original dry travel direction over a short
// contact interval while preserving the dry solver's speed and constraints.
import {wrapHeading} from './view-motion.mjs.js';
const WINDOW=.30;
export function shoreMomentum(fromX,fromZ,heading){
 if(Math.hypot(fromX,fromZ)<.35)return null;
 const from=Math.atan2(fromX,fromZ);
 return Math.abs(wrapHeading(heading-from))>.035?{from,time:0}:null;
}
export function shoreHeading(momentum,heading,dt){
 momentum.time=Math.min(WINDOW,momentum.time+dt);
 const u=momentum.time/WINDOW,k=u*u*(3-2*u);
 return {heading:momentum.from+k*wrapHeading(heading-momentum.from),done:u===1};
}
