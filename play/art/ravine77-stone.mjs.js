// Local schist on the stream side of the pass. Use the existing packed
// grain and forest floor charts, without projecting the city's lime joints.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
const seamSample=`
 vec4 wall77(sampler2D chart,vec3 p,vec3 w){
  vec4 x=texture2D(chart,p.zy+vec2(.243,.382));
  vec4 y=texture2D(chart,p.xz+vec2(.821,.342));
  vec4 z=texture2D(chart,p.xy);
  return x*w.x+y*w.y+z*w.z;
 }`
export function schist77(rain){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87})
 mat.name='水蝕片岩・含水與片理'
 mat.customProgramCacheKey=()=> 'ravine77-schist-2'
 mat.onBeforeCompile=s=>{
  const maps=charts47()
  Object.assign(s.uniforms,{rockDust77:{value:maps.soil},plate77:{value:maps.grain},
   lichen77:{value:maps.crown},grit77:{value:maps.duff52},showers77:rain})
  s.vertexShader='attribute vec3 seam77;varying vec3 bed77,water77;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   bed77=position-vec3(6420.,184.,2913.);
   water77=seam77;`)
  s.fragmentShader=`varying vec3 bed77,water77;
   uniform sampler2D rockDust77,plate77,lichen77,grit77;
   uniform float showers77;
   ${seamSample}
   `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 landNorm77=inverseTransformDirection(normal,viewMatrix);
   vec3 weights77=pow(abs(landNorm77),vec3(4.));
   weights77/=max(.00001,weights77.x+weights77.y+weights77.z);
   // A single dipping plane continues through adjacent fragments.
   // The inclination is shared with the ledge over the actual den.
   float dip77=bed77.y+dot(bed77.xz,vec2(.115,-.181));
   vec2 ledge77=vec2(bed77.x+.456*bed77.z,dip77);
   vec4 broad77=wall77(rockDust77,bed77*.128,weights77);
   vec4 silt77=texture2D(rockDust77,ledge77*vec2(.32,.45)+.182*broad77.rg);
   float slip77=.142*(broad77.a-.5)+.097*(silt77.b-.5)+.042*sin(1.42*ledge77.x+.58*dip77);
   vec2 lamina77=vec2(dip77+slip77,ledge77.x-.36*bed77.z);
   vec4 mica77=texture2D(plate77,lamina77*vec2(.132,.213));
   // Three projections on steep, oblique and top faces avoid streaking
   // across a wet nose. Their coordinates never depend on the camera.
   vec3 slag77=bed77*.762;
   vec4 A77=texture2D(grit77,slag77.zy+.13*silt77.rg);
   vec4 B77=texture2D(grit77,slag77.xz+.08*broad77.rg);
   vec4 C77=texture2D(grit77,slag77.xy+.13*silt77.rg);
   vec4 grain77=A77*weights77.x+B77*weights77.y+C77*weights77.z;
   vec4 edge77=wall77(lichen77,bed77*.581+.223*broad77.rgb,weights77);
   vec4 nap77=wall77(lichen77,bed77*2.84+.054*edge77.rgb,weights77);
   float shelf77=smoothstep(-.17,.84,landNorm77.y);
   float pocket77=water77.z;
   float stain77=1.-smoothstep(.024,.84,water77.x+.274*(broad77.a-.445));
   float bank77=1.-smoothstep(.015,.46,water77.y+.041*(grain77.a-.3));
   float streak77=smoothstep(.394,.762,.53*broad77.a+.37*silt77.a+.17*edge77.b);
   float wet77=clamp(bank77+.218*stain77+.423*pocket77*streak77+
      showers77*(.25+.38*streak77+.31*shelf77),0.,1.);
   float velvet77=.322*edge77.a+.291*broad77.a+.273*nap77.b+.175*grain77.b;
   float coat77=smoothstep(.61,.764,velvet77+.237*shelf77+.158*pocket77+.039*stain77);
   coat77*=smoothstep(-.042,.053,water77.y);
   float cleave77=.422*(mica77.b-.51)*(.24+.82*silt77.a);
   float flake77=smoothstep(.754,.967,.46*mica77.a+.36*grain77.b+.49*silt77.a);
   float quartz77=smoothstep(.664,.841,.61*silt77.a+.317*grain77.a+.287*nap77.b);
   vec3 rock77=diffuseColor.rgb*clamp(.989+.64*(broad77.b-.5)+cleave77+
     .83*(grain77.b-.476)+.49*(silt77.a-.478),.44,1.56);
   rock77*=mix(vec3(1.051,.978,.874),vec3(.753,.866,.946),broad77.a);
   rock77+=vec3(.145,.121,.094)*flake77+vec3(.201,.19,.167)*quartz77;
   rock77*=mix(vec3(1.),vec3(.445,.557,.622),wet77);
   vec3 bog77=mix(vec3(.042,.067,.021),vec3(.255,.31,.062),
     smoothstep(.364,.78,.46*edge77.b+.31*nap77.a+.34*broad77.a));
   bog77*=clamp(.32+1.247*nap77.b+.528*(grain77.b-.47)+.22*(shelf77-.49),.51,1.55);
   diffuseColor.rgb=mix(rock77,bog77,.959*coat77)*(.99-.31*pocket77-.135*stain77);
   roughnessFactor=clamp(mix(.836-.441*wet77-.119*flake77+.113*(grain77.a-.3),
     .946-.27*wet77,coat77),.276,.985);
   // Perturb the surface in the world frame, then convert the tangent
   // component to camera space before Three evaluates its physical lights.
   vec3 dent77=vec3(0.,A77.g-.5,A77.r-.5)*weights77.x+
     vec3(B77.r-.5,0.,B77.g-.5)*weights77.y+vec3(C77.r-.5,C77.g-.5,0.)*weights77.z;
   vec3 split77=vec3(.115,1.,-.181)*((mica77.r-.5)*.917);
   vec3 napN77=vec3(nap77.r-.5,.19*(edge77.b-.5),nap77.g-.5);
   vec3 perturb77=1.14*dent77+mix(split77,napN77*1.84,coat77)+.72*vec3(silt77.r-.5,silt77.g-.5,0.);
   perturb77-=landNorm77*dot(landNorm77,perturb77);
   normal=normalize(normal+mat3(viewMatrix)*perturb77*(1.-.31*wet77));
  `)
 }
 return mat
}
export function tuftSkin77(){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'ravine77-filaments-1'
 mat.onBeforeCompile=s=>{
  s.uniforms.nap77={value:charts47().crown}
  s.vertexShader='varying vec3 deposit77;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ndeposit77=position-vec3(6420.,184.,2913.);')
  s.fragmentShader=`varying vec3 deposit77;uniform sampler2D nap77;${seamSample}\n`+
   s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 nTuft77=inverseTransformDirection(normal,viewMatrix);
    vec3 wTuft77=abs(nTuft77);
    wTuft77/=max(.00001,wTuft77.x+wTuft77.y+wTuft77.z);
    vec4 tTuft77=wall77(nap77,deposit77*2.97,wTuft77);
    float fuzz77=clamp(.15+1.31*tTuft77.b+.72*(tTuft77.a-.55),.53,1.427);
    diffuseColor.rgb*=fuzz77;
    totalEmissiveRadiance+=vec3(.136,.099,.051)*diffuseColor.rgb;
   `)
 }
 return mat
}
