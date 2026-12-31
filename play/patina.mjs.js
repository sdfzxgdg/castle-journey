import {finishSurface} from './art/weathering.mjs.js'
// World-space masonry follows the original positions and does not change collision.
export function patina(mesh,kind){
 const material=mesh.material=mesh.material.clone()
 material.customProgramCacheKey=()=> 'garden-rock-'+kind
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 siteP; varying vec3 siteN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  siteP=(instanceMatrix*vec4(position,1.)).xyz;siteN=normalize(mat3(instanceMatrix)*normal);
  #else
  siteP=position;siteN=normal;
  #endif`)
  shader.fragmentShader=`varying vec3 siteP;varying vec3 siteN;
  float muralRand(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*.1031);
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
  }
  float muralNoise(vec2 p){
   vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(muralRand(a),muralRand(a+vec2(1.,0.)),f.x),mix(muralRand(a+vec2(0.,1.)),muralRand(a+1.),f.x),f.y);
  }
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 qp=siteP;
   vec2 w=abs(siteN.x)>abs(siteN.z)?qp.zy:qp.xy;
   float slope=1.-smoothstep(.28,.74,abs(siteN.y));
   float nearWall=1.-smoothstep(58.,210.,distance(siteP,cameraPosition));
   float n=muralNoise(qp.xz*.52+qp.y*.056);
   float r=muralNoise(qp.xz*1.87+qp.y*.37);
   float shade=muralNoise(qp.xz*.179);
   float grit=muralNoise((w+qp.xz)*14.);
   diffuseColor.rgb*=.69+.46*n+.18*r+.23*(grit-.5);
   ${kind==='green'?`
   float pool=smoothstep(.27,.75,shade*.60+n*.28+r*.12);
   diffuseColor.rgb*=mix(vec3(.67,.77,.85),vec3(1.17,1.10,.88),pool);
   `:`
   vec2 tiles=w*vec2(.86,1.82);tiles.x+=.5*mod(floor(tiles.y),2.);
   float stone=muralRand(floor(tiles));
   vec2 u=abs(fract(tiles)-.5);
   float joint=smoothstep(.46,.5,max(u.x,u.y));
   float mineral=1.-smoothstep(.12,.23,diffuseColor.b-diffuseColor.r);
   float exposure=clamp(.62*shade+.27*muralNoise(w*.27)+r*.11,0.,1.);
   float running=muralNoise(vec2(w.x*1.73,w.y*.19));
   float stain=smoothstep(.55,.71,.74*exposure+.26*running+(grit-.5)*.11);
   vec3 tint=diffuseColor.rgb*(.86+stone*.23-.23*joint);
   tint=mix(tint,tint*vec3(.27,.58,.24)+vec3(.015,.046,.003),stain);
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,slope*min(1.,mineral*nearWall));
   `}
  `)
 }
 finishSurface(material,kind==='leaf'?'leaf':kind==='wood'?'bark':'town')
}
