// Independent surface instances for the existing conservatory only.
// Keep the original clock, crest response, pulse, fog and light uniforms.
// The regional rock atlas is read once at each of two physical scales.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'

const brass=`
 float tgRust=smoothstep(.45,.715,tgPocket+.091*sin(tgP.y*1.51+.63*tgP.z));
 float tgCopper=smoothstep(.035,.28,diffuseColor.r-diffuseColor.b*.72);
 float tgJade=smoothstep(.026,.129,diffuseColor.g-diffuseColor.r);
 vec3 tgOxide=mix(vec3(.026,.118,.114),vec3(.15,.324,.246),tgBeds.b);
 float tgScale=(.52*tgCopper+.24*tgJade)*tgRust*(1.-.47*tgHigh);
 diffuseColor.rgb=mix(diffuseColor.rgb,tgOxide,tgScale);
 roughnessFactor=clamp(roughnessFactor+.12*tgRust+.071*tgRust*tgJade-.086*tgCopper,.29,.95);
 totalEmissiveRadiance*=1.-.33*tgScale;
`
const petals=`
 float tgMidrib=.61*sin(tgU.x*5.9+2.6*tgSmall.g)+.26*sin(tgU.x*15.14+1.63*tgBeds.r);
 float tgFold=1.-smoothstep(.01,.19,abs(tgMidrib));
 float tgEdge=1.-max(.0,abs(dot(normal,normalize(vViewPosition))));
 diffuseColor.rgb*=.89+.137*tgFold+.182*tgSmall.b;
 diffuseColor.rgb+=vec3(.046,.026,.027)*tgFold*tgEdge;
 totalEmissiveRadiance*=.86;
`
const reef=`
 float tgLip=smoothstep(.43,.78,tgPocket-.168*tgSide+.096*tgBeds.a);
 vec3 tgAlgae=mix(vec3(.269,.603,.505),vec3(.705,.838,.527),tgSmall.a);
 vec3 tgRind=mix(vec3(.827,.851,.771),vec3(1.32,1.31,1.15),tgHigh);
 diffuseColor.rgb*=mix(tgRind,tgAlgae,.521*tgLip);
 diffuseColor.rgb*=.88+.284*tgBeds.b;
 totalEmissiveRadiance*=.91-.19*tgLip;
`
const surfaces=new Map([
 ['琉璃花房・螺肋','copper'],['海蝕洞','reef'],['海花','petal'],
 ['海床石庭','reef'],['沉沒的沿海道路','reef'],['潮溝岩脈','reef'],
 ['花房・礁檐','petal'],['柳珊瑚與杯海綿','petal']
])
function etched(source,kind){
 const prior=source.onBeforeCompile,key=source.customProgramCacheKey()
 const m=source.clone()
 m.name='潮庭・'+kind
 m.customProgramCacheKey=()=>key+'|tide77-'+kind
 m.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer)
  const map=charts47().lime,token='#include <emissivemap_fragment>'
  if(!map||!shader.fragmentShader.includes('varying vec3 inWater47')||!shader.fragmentShader.includes(token))return
  shader.uniforms.tgAtlas={value:map}
  shader.fragmentShader='uniform sampler2D tgAtlas;\n'+shader.fragmentShader.replace(token,`
   vec3 tgP=inWater47-vec3(8040.,0.,4690.);
   vec2 tgU=vec2(.87*tgP.x+.53*tgP.z-.13*tgP.y,tgP.y-.28*tgP.x+.71*tgP.z);
   vec4 tgBeds=texture2D(tgAtlas,tgU*vec2(.0251,.0383));
   vec4 tgSmall=texture2D(tgAtlas,tgU*.284+.033*tgBeds.gb);
   float tgNear=1.-smoothstep(38.,134.,length(vViewPosition));
   float tgSide=abs(inverseTransformDirection(normal,viewMatrix).y);
   float tgHigh=smoothstep(-66.,-19.,tgP.y);
   float tgPocket=.56*tgBeds.b+.44*tgSmall.b;
   vec3 tgSX=cross(dFdy(-vViewPosition),normal),tgSY=cross(normal,dFdx(-vViewPosition));
   vec3 tgT=tgSX*dFdx(tgU.x)+tgSY*dFdy(tgU.x);
   vec3 tgB=tgSX*dFdx(tgU.y)+tgSY*dFdy(tgU.y);
   float tgInv=inversesqrt(max(1.e-18,max(dot(tgT,tgT),dot(tgB,tgB))));
   vec2 tgRelief=(.69*(tgSmall.rg-.5)+.48*(tgBeds.rg-.5))*tgNear;
   normal=normalize(normal+${kind==='reef'?'.72':kind==='copper'?'.389':'.267'}*tgInv*(tgT*tgRelief.x+tgB*tgRelief.y));
   diffuseColor.rgb*=max(.56,1.+(tgPocket-.51)*(.63+.39*tgNear));
   ${kind==='copper'?brass:kind==='petal'?petals:reef}
   ${token}`)
 }
 return m
}
export function stonePatina77(garden){
 if(!garden)return
 const copies=new Map()
 for(const mesh of garden.children){
  const kind=surfaces.get(mesh.name)||
   (mesh.name.startsWith('斷岩・Granite')?'reef':mesh.name.startsWith('斷岩・Plate')?'petal':null)
  if(!kind||!mesh.isMesh||mesh.material.name.startsWith('潮庭・'))continue
  const material=mesh.material
  if(!copies.has(material))copies.set(material,etched(material,kind))
  mesh.material=copies.get(material)
 }
}

// Local carbonate and vegetation have no self-emission. A single surface
// sample follows the place where the object was grown; only free tips move.
export function reefFinish77(clock,foliage=false){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>foliage?'tide77-blades':'tide77-shelf'
 m.onBeforeCompile=shader=>{
  const map=charts47().lime
  shader.uniforms.seaTime=clock.time
  shader.uniforms.seaWeather=clock.heat
  shader.uniforms.seaMotion=clock.motion
  shader.vertexShader='varying vec3 reef77; uniform float seaTime,seaMotion;\n'+
   (foliage?'attribute float flex77;\n':'')+
   shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    reef77=position;
    ${foliage?`
    float r77=seaTime*1.31+.29*position.z+.241*position.x;
    float q77=sin(r77+.15*position.y)+.37*sin(.54*r77+.53*position.y);
    transformed.x+=flex77*seaMotion*q77;
    transformed.z+=flex77*seaMotion*.36*cos(r77);
    transformed.y-=flex77*seaMotion*.11*q77*q77;`:''}`)
  if(map)shader.uniforms.reefMap77={value:map}
  shader.fragmentShader='varying vec3 reef77; uniform float seaTime,seaWeather;\n'+(map?'uniform sampler2D reefMap77;\n':'')+
   shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 w77=vec2(.89*reef77.x+.48*reef77.y,reef77.z+.47*reef77.y);
    float u77=smoothstep(-77.,-16.,reef77.y);
    vec2 c77=w77*1.16;
    c77+=vec2(.89,.69)*sin(c77.yx*1.49+seaTime*.37)+.26*cos(c77.yx*2.14+seaTime*.52);
    float ray77=sin(c77.x)+cos(c77.y)+.58*cos(.64*c77.x+1.19*c77.y+seaTime*.51);
    float aa77=clamp(.27*fwidth(ray77),.02,.52);
    float focus77=seaWeather*(.141+.78*u77)*(1.-smoothstep(.006,.156+aa77,abs(ray77)))*.151/(.157+aa77);
    vec3 alga77=mix(vec3(.638,.881,.995),vec3(1.046,1.071,1.06),u77);
    diffuseColor.rgb*=alga77+focus77*vec3(.92,1.06,.99);
    ${map?`
     vec4 shelly77=texture2D(reefMap77,vec2(.735*reef77.x+.44*reef77.z,reef77.y+.891*reef77.z-.43*reef77.x)*.19);
     diffuseColor.rgb*=.716+.529*shelly77.b;
    `:''}`)
 }
 return m
}
