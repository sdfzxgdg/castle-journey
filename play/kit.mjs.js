import {forestZone} from './landings.mjs.js'
import {assemblyTap} from './src/castle-assembly-audio.mjs.js';
import {couple} from './src/rig/mini-motion/magnet.mjs.js';
import {installUnified} from './src/rig/mini-motion/unified-motion.mjs.js';
import {connectCanonicalMini} from './src/rig/mini-canonical.mjs.js';
import {mountMiniBowHatch} from './src/rig/mini-bow-hatch.mjs.js';
import {mountExplorer} from './src/explorer.mjs.js';
import {createArmouredFish} from './src/armoured-fish.mjs.js';
import {support,walkSupport,collision} from './atlas.mjs.js';
export function pilotKit(T,scene,initial,sounds=null){
 const mini={assemblyCollision:(x,y,z)=>forestZone(x,z)!==0,permit:()=>true,language:()=>'zh-Hant',mount:(T,a,terrain)=>connectCanonicalMini(T,a,terrain,{couple:sounds?assemblyTap(couple,sounds.assembly):couple,installUnified,hatchFactory:(T,a,adapter,m)=>mountMiniBowHatch(T,a,adapter,m,{
  externalSupport:(x,z,y)=>support(x,z,y+.10,terrain.profile()),externalBlocked:collision
 })})};
 const helm=mountExplorer(T,scene,{initial,support,walkSupport,collision,mini});
 const fish=createArmouredFish(T,scene,()=>helm,collision);
 return {helm,fish}
}
