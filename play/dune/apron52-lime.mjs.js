// Roof and exposed capstones share one weathering field. Read the same
// four physical apertures as the collision solver, preserving all margins.
import {naturalMaterial} from '../sculpt.mjs.js'
import {wells} from './basin.mjs.js'
export function limestone(noise){
 const m=naturalMaterial(noise,'stone')
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey()
 const apertures=wells.map(([x,z,r])=>
  `bore52=min(bore52,(distance(mass.xz,vec2(${x}.,${z}.))-${r}.)/${Math.max(5,r*.35).toFixed(2)});`).join('\n')
 m.customProgramCacheKey=()=>key+'|windcap52'
 m.onBeforeCompile=function(s,renderer){
  prior.call(this,s,renderer)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float top52=smoothstep(199.,222.,mass.y);
   vec2 face52=mass.xz+mass.y*vec2(.16,-.27);
   float cell52=texture2D(mountains,face52*.00119).r;
   float layer52=texture2D(mountains,(face52*vec2(.0132,.0027))+cell52*.016).r;
   float chip52=texture2D(mountains,face52*.031).r;
   float fault52=texture2D(mountains,vec2(.004,.00049)*(mass.xz+.36*mass.y+.59*layer52)).r;
   float seam52=mass.y+.225*mass.z-.172*mass.x+.85*cell52+.494*layer52;
   float band52=.68+.239*sin(.87*seam52+1.71*cell52)+.138*cos(2.19*seam52);
   float cut52=smoothstep(.658,.936,fault52+.13*(chip52-.53));
   float bore52=39.;
   ${apertures}
   float lip52=1.-smoothstep(.03,.951,bore52+.73*(cell52-.56)+.36*(layer52-.51));
   float crust52=smoothstep(.45,.705,.38*cell52+.265*layer52+.147*chip52+.208*band52);
   vec3 salt52=mix(vec3(.67,.443,.358),vec3(1.072,.951,.793),crust52);
   float pale52=dot(outgoingLight,vec3(.4,.45,.15));
   vec3 surface52=mix(outgoingLight,vec3(pale52)*vec3(1.19,.992,.81),.44);
   surface52*=salt52*1.127*(1.-.42*cut52-.224*lip52);
   surface52*=1.+.28*lip52*smoothstep(.501,.761,layer52);
   outgoingLight=mix(outgoingLight,surface52,top52);
   #include <opaque_fragment>`)
 }
 return m
}
