// Keep the existing asset/paint decoder and PBR terms. Only the local
// weather, organic trunk surface and practical lamps are district-specific.
import {villageState as v,riceYear} from './sato-household.mjs.js'
import {daylight} from './almanac.mjs.js'
const {max,min}=Math
export function seasonLight(T,mat){
 const uniforms={
  villageSun:{value:daylight.sun},micro:{value:new T.Vector4()},lamp:{value:new T.Vector4()},
  timeOfYear:{value:new T.Vector4()}}
 const base=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'satoyama-home52-a'
 mat.onBeforeCompile=s=>{
  base(s)
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='uniform vec4 micro;\n'+s.vertexShader
   .replace('transformed.x+=mov;transformed.y+=.32*mov;',`
    float branch=smoothstep(2.9,18.6,position.y);
    mov*=micro.y*(.37+.824*branch);
    transformed.x+=mov+branch*.077*sin(.934*bayTime+.178*position.z);
    transformed.y+=.32*mov;transformed.z+=.29*mov;`)
  s.fragmentShader='uniform vec4 micro,lamp,timeOfYear;uniform vec3 villageSun;\n'+s.fragmentShader
   .replace('float oak=texture2D',`
    if(vRest.z< -61.4&&vRest.x> -34.&&vRest.x< 21.&&kind==1.){
     vec2 axis=vec2(.514*vRest.x+.283*vRest.z,vRest.y);
     float drift=sin(.56*axis.x+.71*axis.y);
     float fibre=texture2D(paper,vec2(1.158*axis.x+.163*drift,.102*axis.y)).r;
     float slip=sin(45.*axis.x+4.*drift+18.*fibre);
     float scale=1.-smoothstep(.025,.09,fwidth(axis.x));
     float moss=smoothstep(.389,.748,fibre*.57+baseNoise.b*.33+.28*max(vPlane.y,0.)+.157*rain);
     clay=mix(clay*(.678+.522*fibre+.173*slip*scale),vec3(.076,.111,.033)*(.75+.52*grain),.69*moss);
     relief+=fibre*.019+.0048*slip*scale;
    }
    float oak=texture2D`)
   .replace('addLight=clay*vec3(2.1,1.46,1.05);',`
    float powered=mix(.149,.78,micro.z);
    if(vRest.x< -30.&&vRest.z< -53.&&vRest.y>1.8)powered=max(powered,lamp.x);
    if(vRest.x> -28.&&vRest.x< -22.&&vRest.z< -53.)powered=max(powered,lamp.y);
    if(vRest.x< -37.&&vRest.y<1.)powered=.89;
    addLight=clay*vec3(1.96,1.335,.749)*powered;
    clay*=.31+.69*powered;`)
   .replace('totalEmissiveRadiance+=addLight;',`
    if(kind==8.){
     float crown=smoothstep(1.7,6.5,vRest.y);
     float autumn=smoothstep(.28,.73,timeOfYear.z)*(1.-.74*timeOfYear.w);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.44,.884,.64),autumn*.47*crown);
     diffuseColor.rgb*=1.-.24*rain;
     addLight*=.12+.658*micro.x;
    }
    if(kind==1.||kind==2.||kind==5.||kind==8.){
     float damp=rain*smoothstep(-.37,.54,vPlane.y+.387);
     if(vRest.x< -22.&&vRest.x> -40.&&vRest.y<3.5&&vRest.z< -51.&&vRest.z> -63.)damp=0.;
     rough=mix(rough,.277,damp*.69);diffuseColor.rgb*=1.-damp*.213;
    }
    if(vRest.y<9.6&&vRest.z< -62.8&&vRest.x> -12.5&&vRest.x< .33){
     float c=.369+.698*smoothstep(1.45,6.08,length(vRest.xz-vec2(-6.,-68.4)));
     diffuseColor.rgb*=c;addLight*=c;
    }
    if(micro.z>.006&&vRest.y<4.2&&vRest.z> -56.&&vRest.z< -48.){
     vec3 source52=vec3(abs(vRest.x-9.8745)-2.6625,vRest.y-2.648,vRest.z+52.08);
     vec3 porch52=vec3(abs(vRest.x+31.)-1.,vRest.y-2.228,vRest.z+50.88);
     float r2=min(dot(source52,source52),dot(porch52,porch52));
     addLight+=clay*vec3(1.672,.858,.273)*micro.z/(1.+.668*r2);
    }
    totalEmissiveRadiance+=addLight;`)
   .replace('light*(1.-rain*.95)','light*(1.-rain*.95)*micro.x*(.36+.57*max(0.,villageSun.y))')
   .replace('vec3(.615,.698,.814)+vec3(.49,.207,.079)*along','mix(vec3(.615,.698,.814),vec3(.133,.214,.345),micro.z)+vec3(.49,.207,.079)*along*micro.x')
 }
 return ()=>{
  uniforms.micro.value.set(daylight.heat,daylight.wind,daylight.night,daylight.cloud)
  uniforms.lamp.value.set(v.light,v.desk,v.tea,v.spritz)
  const r=riceYear()
  uniforms.timeOfYear.value.set(r.water,r.green,r.ripe,r.winter)
 }
}
