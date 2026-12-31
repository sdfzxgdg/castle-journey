// Survey coordinates: positive u points toward the flag, positive v
// toward the winnower. The same bend guides the clay, grit and edging.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
import {sin,cos,hypot} from '../sculpt.mjs.js'
const C=31/hypot(31,23),S=-23/hypot(31,23)
export const bend77=u=>.69*sin(.108*u-.37)*sin(.181*u-1.23)+.14*cos(.374*u+.71)
export const field77=(u,v)=>[C*u-S*v,S*u+C*v]
export const yard77=(x,z)=>[C*x+S*z,C*z-S*x]
export const mats77=[[28.03,4.119,4.153,2.481,.081],[31.721,3.692,2.768,1.886,-.125]]
export function tending77(x,z){
 const [u,v]=yard77(x,z)
 if(u>8&&u<37&&Math.abs(v-2.221-bend77(u))<.654)return true
 for(const [d,w,l,h,a] of mats77){
  const X=u-d,Z=v-w
  if(Math.abs(X*cos(a)+Z*sin(a))<l*.5+.39&&Math.abs(Z*cos(a)-X*sin(a))<h*.5+.39)return true
 }
 return false
}
// Only the local village topsoil receives this pass. Opaque shared
// terrain, irrigation, runway and village outside the close ring are intact.
export function workClay77(material){
 material.customProgramCacheKey=()=>'vale77-haul'
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 valeClay77;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   valeClay77=position.xz;`)
  shader.fragmentShader='varying vec2 valeClay77;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 pp=valeClay77;
   vec2 axis77=vec2(.803, -.596);
   vec2 haul77=vec2(dot(pp,axis77),dot(pp,vec2(-axis77.y,axis77.x)));
   float along77=haul77.x;
   float bend77=.69*sin(.108*along77-.37)*sin(.181*along77-1.23)+.14*cos(.374*along77+.71);
   float clay77=texture2D(map,haul77*.037+vec2(.16,-.126)).b-.712;
   float grit77=texture2D(map,haul77*.217+vec2(.681,.28)).r-.712;
   float pressure77=haul77.y-bend77-.134*clay77-.036*sin(1.43*along77+.281);
   float edge77=abs(pressure77)+.33*clay77+.17*grit77;
   float road77=smoothstep(5.,11.,along77)*(1.-smoothstep(35.,40.6,along77));
   float strip77=1.-smoothstep(1.28,2.62,edge77);
   float lay77=road77*strip77;
   float stain77=smoothstep(-.273,.342,.19*cos(.643*along77-.937*pressure77)+clay77+.48*grit77);
   float scar77=abs(abs(pressure77)-.803-.061*sin(.44*along77+1.35*pressure77)-.113*clay77);
   float tire77=1.-smoothstep(.032,.237+.24*fwidth(scar77),scar77);
   float shoulder77=smoothstep(1.12,1.97,edge77)*(1.-smoothstep(2.12,3.91,edge77));
   float dry77=.47+.33*clay77+.18*grit77;
   vec3 wear77=mix(vec3(.892,.842,.781),vec3(1.141,1.064,.998),dry77+.2*stain77);
   diffuseColor.rgb*=1.+.431*clay77+.22*grit77;
   diffuseColor.rgb*=mix(vec3(1.),wear77*(1.-.213*tire77*stain77),lay77);
   diffuseColor.rgb*=1.-.26*shoulder77*road77*(.71+clay77);
   // The cropped edge accumulates washed silt inside shallow stone lips.
   float scour77=1.-smoothstep(.12,.42,abs(pressure77-2.22));
   diffuseColor.rgb*=1.-.43*scour77*road77;
   float basin77=length(pp+vec2(39.,28.));
   float skirt77=1.-smoothstep(6.42,8.91,basin77+.38*clay77);
   diffuseColor.rgb*=1.-.427*skirt77;
   float bound77=1.-smoothstep(8.1,10.72,length(pp));
   float shape77=1.-smoothstep(1.2,2.31,abs(haul77.y));
   diffuseColor.a=max(diffuseColor.a,opacity*max(.949*bound77,.982*shape77*road77));
   float mouth77=1.-smoothstep(.097,.95,abs(pp.x+.568*(pp.y-16.)-1.18)-1.693+.813*clay77);
   float gate77=smoothstep(10.,18.,pp.y)*(1.-smoothstep(28.,37.,pp.y));
   diffuseColor.rgb*=1.-gate77*mouth77*(.174+.316*grit77);
   diffuseColor.a*=1.-.031*abs(grit77);
  `)
 }
}

// One batch for tools, inlays and masonry. Different grain directions
// follow the function of the material without extra draw calls.
export function grain77(mesh,marks){
 const geo=mesh.geometry,index=geo.index.array,layer=new Uint8Array(geo.attributes.position.count)
 let k=0
 for(let i=0;i<index.length;i++){
  if(i===marks[k])k++
  layer[index[i]]=k
 }
 geo.setAttribute('yardMaterial77',new T.BufferAttribute(layer,1))
 const m=mesh.material
 m.customProgramCacheKey=()=>'vale77-chisel'
 m.onBeforeCompile=s=>{
  const {lime,grain}=charts47()
  if(!lime||!grain)return
  s.uniforms.yardLime77={value:lime}
  s.uniforms.yardFiber77={value:grain}
  s.vertexShader='attribute float yardMaterial77; varying vec4 tool77;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   tool77=vec4(position,yardMaterial77);`)
  s.fragmentShader='uniform sampler2D yardLime77,yardFiber77; varying vec4 tool77;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 slab77=tool77.xyz;
   vec3 normal77=abs(normalize(cross(dFdx(slab77),dFdy(slab77))));
   float top77=smoothstep(.54,.889,normal77.y);
   float wall77=1.-step(.38,abs(tool77.w-2.));
   float stone77=1.-step(.38,abs(tool77.w-1.));
   float reed77=1.-step(.38,abs(tool77.w-3.));
   vec2 slabUV77=mix(vec2(slab77.x*.764+slab77.z*.63,slab77.y),slab77.xz,top77);
   // Cylindrical UV keeps the face opposite the lane from being
   // compressed into a horizontal streak. The seam is in the spill gap.
   if(wall77>.5)slabUV77=vec2(6.37*atan(slab77.x+39.,slab77.z+28.),slab77.y);
   vec4 chisel77=texture2D(yardLime77,slabUV77*.32);
   vec4 flake77=texture2D(yardLime77,slabUV77*1.31+.053*chisel77.rg);
   vec4 stem77=texture2D(yardFiber77,vec2(.803*slab77.x-.596*slab77.z,.596*slab77.x+.803*slab77.z)*vec2(.44,.969));
   float chalk77=smoothstep(.331,.74,.51*chisel77.a+.314*flake77.a+.175*chisel77.b);
   float tide77=(1.-smoothstep(.033,.631,slab77.y-152.+.39*(chisel77.b-.547)))*wall77;
   float patina77=.864+.587*(chisel77.b-.51)+.64*(flake77.b-.53)+.158*chalk77;
   float worn77=max(stone77,wall77);
   vec3 tint77=mix(vec3(.793,.843,.884),vec3(1.046,1.018,1.018),chalk77);
   diffuseColor.rgb*=mix(vec3(.97+.473*(stem77.b-.52)),tint77*clamp(patina77,.351,1.353),worn77);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.628,.704,.627),tide77);
   diffuseColor.rgb*=1.+.26*reed77*(stem77.a-.61);
   vec2 high77=(chisel77.rg-.5)*.594+(flake77.rg-.5)*.48;
   vec2 n77=mix((stem77.rg-.5)*.33,high77,worn77);
   vec3 dx77=cross(dFdy(-vViewPosition),normal),dy77=cross(normal,dFdx(-vViewPosition));
   vec3 edgeU77=dx77*dFdx(slabUV77.x)+dy77*dFdy(slabUV77.x);
   vec3 edgeV77=dx77*dFdx(slabUV77.y)+dy77*dFdy(slabUV77.y);
   float inv77=inversesqrt(max(1.e-17,max(dot(edgeU77,edgeU77),dot(edgeV77,edgeV77))));
   normal=normalize(normal+inv77*(edgeU77*n77.x+edgeV77*n77.y));
  `)
 }
}
