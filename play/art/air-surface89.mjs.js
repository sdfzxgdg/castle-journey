// Rigid panels move independently (including prop and control surfaces).
// Sample the existing mipmapped grain in each part's rest coordinates.
// Terrain and buildings retain their world-space weathering.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
import {daylight} from '../almanac.mjs.js'
export function airSurface(cloth=false){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>cloth?'flight89-linen':'flight89-enamel'
 m.onBeforeCompile=s=>{
  s.uniforms.airGrain={value:charts47().grain}
  s.uniforms.airFilm={get value(){return daylight.film85??daylight.rain}}
  s.vertexShader='varying vec3 panel89;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   panel89=position;`)
  s.fragmentShader='varying vec3 panel89; uniform sampler2D airGrain; uniform float airFilm;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 panelUV=panel89.xz+panel89.y*vec2(.57,.91);
   vec4 fibers=texture2D(airGrain,panelUV*vec2(.22,.41));
   float grain89=fibers.b-.5;
   ${cloth?'grain89=(grain89+texture2D(airGrain,panelUV.yx*.44).b-.5)*.5;':''}
   diffuseColor.rgb*=(1.+grain89*${cloth?'.51':'.32'})*(1.-airFilm*(.087+.112*fibers.a));`)
 }
 return m
}
