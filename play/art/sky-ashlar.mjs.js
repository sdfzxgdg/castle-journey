// Honey-coloured limestone on the high terraces. Spatial coordinates stay
// in metres on the outside of each ring. In the court use the local block
// coordinates so the grain never slides as the camera moves.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
export function ashlar(kind='pier',garden=null){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.name='天空・'+({summit:'蓄水園與白塔草甸',path:'順坡石板與嵌線',pier:'雨蝕石灰岩',flags:'嵌石地坪',field:'背風草地',city:'石造環牆',arch:'海風拱廊'})[kind]
 mat.customProgramCacheKey=()=> 'sky-ashlar52-'+kind
 mat.onBeforeCompile=s=>{
  const maps=charts47()
  Object.assign(s.uniforms,{shell52:{value:maps.lime},dust52:{value:kind==='field'?maps.lea52:maps.soil}})
  if(kind==='field')s.uniforms.turfShade52={value:garden}
  s.vertexShader='varying vec3 ledge52;varying vec3 plane52;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   ledge52=position;plane52=normal;
  `)
  if(kind==='summit'){
   s.uniforms.blades118={value:maps.lea52}
   s.vertexShader='attribute float meadow118; varying float turf118;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n turf118=meadow118;')
   s.fragmentShader='uniform sampler2D blades118; varying float turf118;\n'+s.fragmentShader
  }
  if(kind==='path'){
   s.vertexShader='attribute vec3 path52; varying vec3 slope52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n slope52=path52;')
   s.fragmentShader='varying vec3 slope52;\n'+s.fragmentShader
  }
  const surface=kind==='field'?`
    // Shade below the arcades. Repeated civic paving should never be seen
    // embossed on a lawn. A cloud of grasses colonises the cracks instead.
    vec2 pt=ledge52.xz;
    float r=length(pt);
    float inner=ledge52.y<822.?680.:ledge52.y<930.?575.:ledge52.y<997.?471.:ledge52.y<1112.?358.:ledge52.y<1186.?252.:ledge52.y<1301.?173.:32.;
    float foot=1.-smoothstep(1.,24.,r-inner);
    float swale=texture2D(shell52,pt*.0097).b;
    vec4 blades=texture2D(dust52,pt*.478);
    vec4 leaf=texture2D(dust52,mat2(.6,.8,-.8,.6)*pt*.18);
    float crest=texture2D(shell52,pt*.033).b;
    float green=smoothstep(.415,.761,.53*swale+.41*crest+.24*leaf.b);
    float wind=blades.a*.53+leaf.a*.47;
    vec3 grass=mix(vec3(.047,.127,.031),vec3(.288,.403,.097),green);
    vec3 stem=mix(grass,vec3(.405,.313,.092),.51*smoothstep(.39,.75,wind));
    diffuseColor.rgb=stem*mix(.49,1.05,1.-foot)*clamp(.11+.874*blades.b+.794*leaf.b,.49,1.42);
    vec2 f52=pt-vec2(363.,670.);
    f52=mat2(.8792,.4763,-.4763,.8792)*f52;
    float furrow=abs(f52.x);
    float court=1.-smoothstep(51.,79.,max(furrow,abs(f52.y+1.)));
    float trampled=1.-smoothstep(13.,18.,furrow+3.1*swale);
    float arcade=1.-smoothstep(1.8,6.9,abs(furrow-25.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.078,.042)*(.634+.67*crest),court*trampled);
    diffuseColor.rgb*=1.-court*.487*arcade;
    diffuseColor.rgb*=texture2D(turfShade52,pt/1664.+.5).r;
    vec2 relief52=(blades.rg-.5)*.737+(leaf.rg-.5)*.442;
    vec2 uv52=pt;
  `:`
    vec3 face=abs(normalize(plane52));
    vec2 st52=face.y>.71?ledge52.xz:face.z>face.x?ledge52.xy:ledge52.zy;
    vec2 uv52=st52;
    vec4 coarse=texture2D(shell52,uv52*.039);
    vec4 quartz=texture2D(shell52,mat2(.7648,-.6442,.6442,.7648)*uv52*.316);
    vec4 grain52=texture2D(dust52,uv52*.885);
    vec2 relief52=(coarse.rg-.5)*.31+(quartz.rg-.5)*.461+(grain52.rg-.5)*.37;
    float bruise=.71*coarse.b+.49*quartz.b+.258*grain52.b;
    float old=smoothstep(.42,.897,bruise);
    float shell=smoothstep(.212,.61,quartz.a);
    float cell52=length(fwidth(st52));
    float pit=1.-smoothstep(.287,.477,grain52.b+.18*quartz.r);
    vec3 base52=diffuseColor.rgb;
    float seam=0.;
    float ledgeY52=ledge52.y;
    ${kind==='city'||kind==='arch'||kind==='summit'?`
     vec2 brick=st52*vec2(.56,1.16);
     brick.x+=(.43+.09*coarse.b)*mod(floor(brick.y),2.);
     vec2 join=abs(fract(brick+.5)-.5)*vec2(1.79,.862);
     float edge52=min(join.x,join.y);
     seam=(1.-smoothstep(.003,.046+.017*quartz.g,edge52))*(1.-smoothstep(.033,.42,cell52));
     float offset=texture2D(shell52,(floor(brick)+.5)/512.).r;
     base52*=.929+.12*offset;
     float cascade=texture2D(shell52,vec2(st52.x*.14,ledge52.y*.0086)).r;
     float under=clamp((1.-face.y)*(.61-cascade)*1.06,0.,.41);
     base52*=1.-under;
     ledgeY52=ledge52.y-810.;
    `:''}
    ${kind==='path'?`
     // Along-course projection, on the actual incline. Width is stored
     // with arc length so the outside courses turn with each parapet.
     vec2 stoneST=slope52.xy*vec2(.878,1.224);
     float sideline=slope52.z-abs(slope52.x);
     stoneST.x+=.492*mod(floor(stoneST.y),2.);
     vec2 pix52=fwidth(stoneST);
     float read52=1.-smoothstep(.056,.72,max(pix52.x,pix52.y));
     vec2 aj52=abs(fract(stoneST)-.5);
     float groove52=.5-max(aj52.x,aj52.y);
     float spall52=.006+.019*quartz.r+.008*grain52.b;
     vec3 coin52=texture2D(shell52,(floor(stoneST)+.5)/512.).rgb;
     float sample52=smoothstep(.0,1.,slope52.z);
     float break52=(1.-smoothstep(.0,spall52,groove52))*read52;
     float wear52=smoothstep(.05,1.48,sideline+.91*(quartz.a-.5));
     float salt52=(1.-smoothstep(.006,.032,abs(sideline-.681)))*read52;
     base52*=1.+sample52*(.091+.32*(coin52.b-.5)*read52-.21*(1.-wear52)-.5*break52-.29*salt52);
     relief52+=sample52*read52*vec2(1.,-.89)*clamp((groove52-.006)*39.,0.,1.)*(1.-smoothstep(.012,.042,groove52));
    `:''}
    float shadow52=1.-smoothstep(.12,2.113,abs(ledgeY52));
    float wet52=clamp(1.-.63*coarse.a-.44*grain52.b-.39*quartz.b,0.,1.);
    float bloom=smoothstep(.261,.5,wet52+.13*shadow52+.12*face.y);
    vec3 oxide=mix(vec3(.17,.218,.073),vec3(.249,.322,.091),shell);
    float lime=clamp(.64*old+.37*quartz.b+.175*grain52.b+.153,.53,1.23);
    diffuseColor.rgb=base52*lime*(1.-.373*seam-.16*pit);
    ${kind==='flags'?`
     float u52=abs(ledge52.x);
     float damp52=max(1.-smoothstep(0.,3.6,abs(u52-11.3)),.58*smoothstep(6.,23.,u52));
     float patch52=.67*damp52+.22*smoothstep(31.,46.,abs(ledge52.z));
     vec3 track52=mix(diffuseColor.rgb,oxide,bloom*patch52*.77);
     float walk=1.-smoothstep(1.74,4.71,u52+.32*(coarse.b-.5));
     diffuseColor.rgb=track52*(.97+.092*walk-.26*damp52+.092*(quartz.b-.5));
    `:`
     diffuseColor.rgb=mix(diffuseColor.rgb,oxide,bloom*.53*step(.086,dot(base52,vec3(.36,.47,.17))));
     diffuseColor.rgb*=1.-shadow52*.18;
    `}
    ${kind==='summit'?`
     // Both the raised garden and the radial cap use this one field in
     // metres. The opposite face windings already resolve via DoubleSide.
     vec2 q118=ledge52.xz;
     vec4 stem118=texture2D(blades118,q118*.39);
     vec4 lea118=texture2D(blades118,mat2(.8,.6,-.6,.8)*q118*.141);
     // The lime chart has visible mortar even at coarse mips. Use the
     // wind-bent grass channels all the way out to the broad swales.
     float bank118=texture2D(blades118,q118*.0049).b;
     float hill118=texture2D(blades118,q118*.0113).a;
     float swale118=smoothstep(.24,.87,.41*bank118+.36*hill118+.27*lea118.b+.057*sin(q118.x*.221+q118.y*.131));
     float shade118=smoothstep(138.,176.,length(q118)+9.*hill118);
     float edge118=smoothstep(9.,26.,abs(q118.y-156.)+8.*bank118+max(0.,abs(q118.x)-31.));
     vec3 grass118=mix(vec3(.069,.162,.046),vec3(.21,.352,.095),swale118);
     grass118=mix(grass118,vec3(.386,.312,.092),.38*smoothstep(.39,.78,.53*stem118.a+.47*lea118.a));
     grass118*=clamp(.105+.862*stem118.b+.808*lea118.b,.57,1.33)*(.58+.42*shade118)*(.72+.28*edge118);
     diffuseColor.rgb=mix(diffuseColor.rgb,grass118,turf118);
     uv52=mix(uv52,q118,turf118);
     relief52=mix(relief52,(stem118.rg-.5)*.53+(lea118.rg-.5)*.41,turf118);
    `:''}
  `
  s.fragmentShader='varying vec3 ledge52;varying vec3 plane52; uniform sampler2D shell52,dust52,turfShade52;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   {
    ${surface}
    vec3 dx52=dFdx(-vViewPosition),dy52=dFdy(-vViewPosition);
    vec3 B52=cross(normal,dx52),T52=cross(dy52,normal);
    vec2 u52a=dFdx(uv52),v52a=dFdy(uv52);
    vec3 s52x=T52*u52a.x+B52*v52a.x,s52y=T52*u52a.y+B52*v52a.y;
    float scale52=inversesqrt(max(.00000000000000001,max(dot(s52x,s52x),dot(s52y,s52y))));
    normal=normalize(normal+scale52*(s52x*relief52.x+s52y*relief52.y));
   }
  `)
 }
 return mat
}
