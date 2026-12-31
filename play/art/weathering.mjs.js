import {asset137} from '../asset137.js'
import {daylight as sky85} from '../almanac.mjs.js'
import {snowUv77,snowClose77} from './high-snow77.mjs.js'
import {strata114,ground114} from './soil114.mjs.js'
import {passGround} from './landuse.mjs.js'
import * as T from '../vendor/three.module.min.js'
// Packed, repeatable relief painted in world metres. RGB(A) = dx,dy,
// worn albedo and mineral/plant stain. No density change across an LOD cut.
const charts={}
export const charts47=()=>charts
export async function loadCharts(){
 await Promise.all(['lime','soil','grain','crown','lea52','duff52'].map(async k=>{
  const r=await asset137('assets/earth/'+k+'.bin')
  if(!r.ok)throw Error('材質未載入 '+k)
  const data=new Uint8Array(await r.arrayBuffer())
  if(data.length!==512*512*4)throw Error('材質長度錯誤 '+k)
  const t=new T.DataTexture(data,512,512,T.RGBAFormat)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;t.anisotropy=2;t.needsUpdate=true
  charts[k]=t
 }))
}
const detail={
 rock:`
    // Blend the sampled limestone, never the world coordinates. Dipping
    // beds remain aligned around a spur, even at a change of face normal.
    vec3 weight114=normal*mat3(viewMatrix);
    weight114*=weight114;
    weight114*=weight114;
    weight114/=max(.001,dot(weight114,vec3(1.)));
    float bed114=st47.y+.097*st47.x-.051*st47.z;
    vec4 cutX114=texture2D(plate47,vec2(st47.z,bed114)*.049);
    vec4 cutZ114=texture2D(plate47,vec2(st47.x,bed114)*.049);
    vec4 cap114=texture2D(plate47,st47.xz*.057);
    vec4 a47=cutX114*weight114.x+cap114*weight114.y+cutZ114*weight114.z;
    vec2 uv47=st47.xz+st47.y*vec2(.72,.51);
    vec4 b47=texture2D(plate47,uv47*.354+vec2(.12,.54));
    vec4 tex47=mix(a47,b47,.36);
    // Rotate the broad slopes back into the world frame. Keep the fine
    // grain in the oblique UV frame used by the common relief pass.
    vec3 slope114=vec3(cutZ114.r-.5,0.,0.)*weight114.z+
      vec3(0.,0.,cutX114.r-.5)*weight114.x+
      vec3(cap114.r-.5,0.,cap114.g-.5)*weight114.y+
      vec3(.097,1.,-.051)*dot(vec2(cutX114.g,cutZ114.g)-.5,weight114.xz);
    normal=normalize(normal+mat3(viewMatrix)*slope114*.68);
    vec2 relief47=(b47.rg-.5)*.82;
    float soft47=smoothstep(.23,.59,tex47.a);
    float fault47=clamp(.19+tex47.b*1.38+.19*(b47.b-.54),.23,1.41);
    diffuseColor.rgb*=fault47*mix(vec3(.67,.68,.78),vec3(1.13,1.065,.97),soft47);
    float moisture47=1.-smoothstep(.03,2.44,st47.y+.64*(a47.a-.52));
    float beach47=smoothstep(4900.,5440.,st47.z)*smoothstep(3100.,3900.,st47.x);
    float inlet47=1.-smoothstep(284.,435.,length(st47.xz-vec2(6900.,5656.)));
    float flow47=smoothstep(.21,.75,.49*a47.a+.31*b47.b+.32*b47.a);
    float veining47=a47.b;
    float pock47=(1.-smoothstep(.18,.66,veining47+.23*b47.a))*.63;
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.79,.78,.77),vec3(1.22,1.15,1.01),flow47)*(1.-pock47),inlet47);
    float lichen47=smoothstep(.52,.83,.59*a47.a+.18*b47.b+.32*nn47.y)*(1.-smoothstep(388.,523.,st47.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.38,.64,.38)+vec3(.017,.046,.003),lichen47*.68);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.38,.51,.55),moisture47*beach47);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.109,.097,.11)*beach47;
 `,
 soil:continent=>`
    ${continent?snowUv77:'vec2 uv47=st47.xz+st47.y*vec2(.47,.86);'}
    vec4 a47=texture2D(plate47,uv47*.057);
    vec4 b47=texture2D(plate47,uv47*.348);
    vec4 micro47=texture2D(plate47,uv47*1.387);
    vec4 m47=texture2D(rock47,uv47*.013);
    ${continent?strata114:''}
    // At the west lip, project limestone across the slope in the
    // same bedding plane and scale as the wall above it.
    if(st47.x>3736.&&st47.x<3840.&&abs(st47.z-1176.)<278.&&st47.y>79.){
     float bank111=smoothstep(3736.,3800.,st47.x)*(1.-smoothstep(3824.,3840.,st47.x))
       *(1.-smoothstep(164.,278.,abs(st47.z-1176.)))*smoothstep(79.,124.,st47.y);
     vec2 rockUV111=vec2(st47.x+st47.z*.74,st47.y+.097*st47.x-.051*st47.z);
     vec4 bed111=texture2D(rock47,rockUV111*.039);
     vec4 grain111=texture2D(rock47,rockUV111*.223+vec2(.12,.54));
     m47=mix(m47,mix(bed111,grain111,.46),bank111*smoothstep(.04,.28,1.-nn47.y));
    }
    float wall47=smoothstep(.058,.47,1.-nn47.y);
    float dust47=smoothstep(3100.,4100.,st47.x)*(1.-smoothstep(1650.,2100.,st47.z));
    vec2 relief47=mix(.44*(a47.rg-.5)+.48*(b47.rg-.5)+.29*(micro47.rg-.5),.95*(m47.rg-.5)+.38*(b47.rg-.5),wall47);
    float rill47=a47.a+b47.a*.18-.59;
    float noise47=(a47.b-.537)*.61+(b47.b-.53)*.51+(micro47.b-.53)*.44;
    // Pasture and newly mown turf are neither sand nor bedrock.
    // Stop the old sine fissures before projecting the living surface.
    float field52=(1.-smoothstep(715.,986.,abs(st47.x-1704.)))*(1.-smoothstep(567.,862.,abs(st47.z-6430.)));
    float hay52=field52*smoothstep(.69,.949,nn47.y)*smoothstep(12.,66.,st47.y)*(1.-smoothstep(117.,172.,st47.y));
    if(hay52>.001){
     vec2 where52=st47.xz-vec2(1980.,6400.);
     vec2 cut52=mat2(.5,.8660254,-.8660254,.5)*where52;
     vec4 blade52=texture2D(pasture52,cut52*.138);
     vec4 tuft52=texture2D(pasture52,st47.xz*.066+st47.yy*.039);
     float close52=1.-smoothstep(26.,114.,length(cameraPosition-st47));
     float pigment52=(.67*blade52.b+.33*tuft52.b-.549);
     float pressed52=(1.-smoothstep(21.,26.,abs(cut52.y)))*(1.-smoothstep(211.,221.,abs(cut52.x)));
     float green52=smoothstep(-.033,.038,diffuseColor.g-diffuseColor.r);
     float amount52=hay52*max(green52,pressed52*.8);
     a47.a=mix(a47.a,.44+.26*(tuft52.a-.47)+.43*(b47.b-.54),hay52);
     noise47*=1.-.34*hay52;
     relief47=mix(relief47,mix(tuft52.rg-.5,mat2(.5,-.8660254,.8660254,.5)*(blade52.rg-.5),.63)*.86+(b47.rg-.5)*.33,amount52);
     diffuseColor.rgb*=1.+pigment52*(.541+.72*close52)*amount52;
     diffuseColor.rgb*=mix(vec3(1.),vec3(.795,1.051,.977)+vec3(.42,.018,-.156)*(blade52.a-.37),amount52*.611);
    }
    float cover47=smoothstep(.48,.86,diffuseColor.g/(diffuseColor.r+.02)-.50);
    vec3 sub47=vec3(.71,.56,.28)*.29;
    diffuseColor.rgb=mix(diffuseColor.rgb,sub47,cover47*.33*smoothstep(.53,.91,.5*a47.a+.44*b47.b));
    diffuseColor.rgb*=1.+mix(noise47+.193*dust47*rill47,1.16*(m47.b-.60)+noise47*.68,wall47);
    a47.a=mix(a47.a,.479+.64*(b47.b-.537),hay52);
    float grass47=clamp((diffuseColor.g-diffuseColor.r)*3.6,0.,1.);
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.73,.85,.88),vec3(1.18,1.09,.87),a47.a),grass47);
    float high47=(1.-smoothstep(660.,1540.,length(st47.xz-vec2(3430.,2680.))))*smoothstep(322.,462.,st47.y);
    float coat47=smoothstep(.41,.89,nn47.y+.65*(a47.b-.5)+.35*(m47.b-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.89,1.)*(.92+.52*noise47),high47*coat47*.93);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.157,.153,.189)*(.57+.69*m47.b),high47*(1.-coat47)*.79);
    // Decayed wood, heaped needles and water-borne grit. A leaf bed carries
    // octaves of the soil texture to the water. It never uses the dune
    // direction field: even a weak vein there reads as corduroy in shadow.
    if(st47.x>5680.&&st47.x<6620.&&st47.z>2270.&&st47.z<3150.){
     float lake52=1.-smoothstep(119.,191.,length((st47.xz-vec2(5910.,2520.))*vec2(.78,1.)));
     float pool52=1.-smoothstep(58.,112.,length(st47.xz-vec2(6448.,2907.)));
     float shelf52=mix(176.,183.62,pool52);
     float wet52=max(lake52,pool52)*(1.-smoothstep(.04,.91,st47.y-shelf52+.23*(a47.b-.5)));
     vec2 axis52=st47.xz-vec2(6048.,2693.);
     vec2 route52=vec2(dot(vec2(.8012,.5984),axis52),dot(vec2(-.5984,.8012),axis52));
     float zone52=1.-smoothstep(248.,318.,length(route52*vec2(.432,1.19)));
     float patch52=smoothstep(.29,.79,.73*a47.b+.21*m47.a+.21*b47.b);
     float dry52=zone52*smoothstep(.38,.72,nn47.y)*(1.-wet52);
     float paths52=smoothstep(.009,.076,diffuseColor.r-diffuseColor.g+.015);
     vec2 uv52=uv47/3.11+vec2(.58,.37);
     mat2 spin52=mat2(.679,.734,-.734,.679);
     vec4 fall52=texture2D(floor52,uv52);
     vec4 bed52=texture2D(floor52,spin52*uv52*.647+vec2(.18,.63));
     float tawny52=smoothstep(.391,.83,mix(bed52.a,fall52.a,patch52));
     float fleck52=mix(fall52.b,bed52.b,.74-.638*patch52);
     float canopy52=clamp((a47.b-.31)*1.79,0.,1.);
     float dots52=smoothstep(.52,.77,fleck52*.54+micro47.b*.51+.19*m47.a);
     vec3 pebbles52=mix(vec3(.044,.034,.022),vec3(.249,.193,.113),dots52)*(.53+micro47.b);
     diffuseColor.rgb=mix(diffuseColor.rgb,pebbles52,wet52*.78);
     // Narrow runs of compressed earth stay dark between the shelves.
     vec3 cover52=mix(vec3(.754,.78,.729),vec3(1.25,1.17,.836),canopy52);
     float crumble52=clamp(.44+1.19*fleck52+.197*(micro47.b-.48),.43,1.39);
     diffuseColor.rgb*=mix(vec3(1.),cover52*crumble52,dry52*.89);
     float mulch52=tawny52*(.28+.34*patch52+.21*paths52);
     vec3 hue52=mix(vec3(.235,.109,.041),vec3(.37,.214,.073),fall52.b+.38*(m47.a-.55));
     vec3 leaves52=mix(diffuseColor.rgb,hue52,mulch52);
     diffuseColor.rgb=mix(diffuseColor.rgb,leaves52,dry52);
     diffuseColor.rgb+=vec3(.117,.098,.075)*dots52*paths52*dry52*.197;
     vec2 brush52=mix(mat2(.679,-.734,.734,.679)*(bed52.rg-.5),fall52.rg-.5,.18+.69*patch52);
     relief47=mix(relief47,.51*relief47+brush52*.94,dry52);
    }
    if(abs(st47.x-2980.)<198.&&abs(st47.z-5660.)<187.){
     vec2 silk=st47.xz-vec2(2980.,5660.);
     float reach=(1.-smoothstep(71.,182.,length(silk)))*smoothstep(.81,.983,nn47.y);
     float turf=smoothstep(.012,.083,diffuseColor.g-diffuseColor.r);
     vec4 sedge=texture2D(pasture52,mat2(.838,.546,-.546,.838)*silk*.188);
     float fringe=reach*smoothstep(.15,.72,m47.b);
     float tufts=reach*turf;
     float fine131=1.-smoothstep(7.,52.,distance(cameraPosition,st47));
     relief47*=1.-.38*tufts*(1.-fine131);
     diffuseColor.rgb*=1.+(.24+.44*fine131)*tufts*(sedge.b-.5)+reach*(.4+.45*fine131)*(.614*(micro47.b-.54)+.638*(b47.b-.52));
     relief47+=(.31+.69*fine131)*(.78*(sedge.rg-.5)*tufts+.56*reach*(micro47.rg-.5)+fringe*.23*(a47.rg-.5));
    }
    if(st47.z<1010.&&st47.x>2750.&&st47.x<9540.){
     float north52=(1.-smoothstep(568.,998.,st47.z))*smoothstep(2750.,3160.,st47.x)*(1.-smoothstep(9040.,9530.,st47.x));
     float dist52=distance(st47,cameraPosition);
     float local52=(1.-smoothstep(23.,136.,dist52));
     // Smooth away sub-pixel normal aliases. Keep weathering in the
     // bedding plane, visible along the cliff rather than projected down.
     vec2 axisN=vec2(dot(st47.xz,vec2(.55,.63)),st47.y+.046*st47.x-.114*st47.z);
     vec4 splitN=texture2D(rock47,axisN*vec2(.0052,.0152)+.024*(m47.rg-.5));
     float wallN=north52*wall47;
     diffuseColor.rgb*=1.+wallN*(.56*(splitN.b-.5)+.23*(splitN.a-.5));
     relief47=mix(relief47,(splitN.rg-.5)*.77+(b47.rg-.5)*.34,wallN)*mix(1.,.19+.81*local52,north52);
    }
    ${passGround}
 `,
 leaf:`
    vec2 uv47=st47.xz+vec2(.43,.88)*st47.y;
    vec4 a47=texture2D(plate47,uv47*.114);
    vec4 b47=texture2D(plate47,uv47*.38);
    vec2 relief47=(a47.rg-.5)*.72+(b47.rg-.5)*.47;
    float pockets47=.47*a47.a+.53*b47.b;
    diffuseColor.rgb*=.34+.92*pockets47+.39*a47.b;
    diffuseColor.rgb*=mix(vec3(.54,.79,.88),vec3(1.35,1.185,.77),smoothstep(.32,.76,pockets47));
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.13,.159,.074)*(.53+.79*nn47.y);
 `,
 bark:`
    vec2 uv47=vec2(st47.x+st47.z*.73+.046*sin(st47.y*2.+st47.x),st47.y+.33*st47.x);
    vec4 a47=texture2D(plate47,uv47*vec2(.19,.087));
    vec4 b47=texture2D(plate47,uv47*vec2(.61,.33));
    vec2 relief47=(a47.rg-.5)*.77+(b47.rg-.5)*.54;
    diffuseColor.rgb*=.33+.95*a47.b+.38*b47.a;
    float moss47=smoothstep(.44,.83,.27*a47.b+.76*texture2D(rock47,uv47*.18).a+.24*nn47.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.102,.023)*(.36+1.2*b47.b),moss47*.66);
    float big52=1.-smoothstep(365.,545.,length((st47.xz-vec2(6220.,2750.))*vec2(.86,1.)));
    if(big52>.001){
     // The grain breaks at knots and on the exposed, mossy shoulder.
     // Bend it by two octaves of surface relief. Fade minute fibres once
     // they are below the pixel footprint to prevent a stripy silhouette.
     vec2 p52=vec2(st47.x*.716-st47.z*.84,st47.y);
     vec2 flow52=st47.xz+st47.y*vec2(.27,.53);
     vec4 grain52=texture2D(rock47,flow52*.137);
     vec4 spores52=texture2D(rock47,flow52*.617+grain52.rg*.062);
     vec2 cut52=p52+vec2(.13*cos(st47.y*.762+.47*p52.x)+.394*(grain52.a-.5),.149*(a47.g-.5));
     vec4 splint52=texture2D(plate47,cut52*vec2(.57,.239)+.026*spores52.rg);
     float pocket52=.29*a47.a+.25*grain52.a+.21*spores52.b+.39*nn47.y+.246*b47.a;
     float carpet52=smoothstep(.497,.808,pocket52);
     float bark52=.263+.79*splint52.b+.354*spores52.b+.324*grain52.a;
     vec3 torn52=diffuseColor.rgb*vec3(1.17,1.05,.994)*bark52;
     vec3 lichen52=mix(vec3(.027,.046,.013),vec3(.194,.252,.059),smoothstep(.19,.79,.74*spores52.b+.4*grain52.a));
     lichen52*=.36+.93*spores52.a+.57*grain52.b;
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(torn52,lichen52,carpet52*.874),big52);
     relief47=mix(relief47,(splint52.rg+spores52.rg-1.)*.587+(b47.rg-.5)*.41,big52);
    }
 `,
 town:`
    // Choose the long wall axis. Summing X and Z crushed the grain on diagonal streets.
    float run120=nn47.z>nn47.x?st47.x:st47.z;
    vec2 uv47=mix(vec2(run120,st47.y),st47.xz,smoothstep(.72,.9,nn47.y));
    vec4 a47=texture2D(plate47,uv47*.203);
    vec4 b47=texture2D(rock47,uv47*.125);
    vec4 c47=texture2D(rock47,uv47*.88);
    float wood47=smoothstep(.05,.47,diffuseColor.r-diffuseColor.b+.12)*(1.-smoothstep(.29,.61,diffuseColor.g));
    vec2 relief47=mix(b47.rg+c47.rg-1.,a47.rg-.5,wood47)*.36;
    float vertical47=1.-smoothstep(.48,.83,nn47.y);
    // Soft vertical runoff, without the elongated mineral seams of bare cliff.
    float drip47=texture2D(plate47,uv47*vec2(.34,.089)+.034*c47.rg).b;
    float fade47=smoothstep(.12,.64,drip47);
    diffuseColor.rgb*=.914+.072*fade47+.19*(mix(b47.b,a47.b,wood47)-.42)+.13*(c47.b-.55);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.67,.55),vertical47*(1.-fade47)*.52);
 `
}
export function finishSurface(mat,type,continent=false){
 if(!detail[type])throw Error('Unknown surface '+type)
 const baseKey=mat.customProgramCacheKey(),old=mat.onBeforeCompile
 const alpine=type==='soil'&&continent
 const fragment=alpine?detail.soil(true)+snowClose77+ground114:type==='soil'?detail.soil(false):detail[type]
 mat.customProgramCacheKey=()=>baseKey+'|world47|'+type+(alpine?'|alpine77':'')
 mat.onBeforeCompile=function(s,r){
  old.call(this,s,r)
  s.uniforms.rainFilm85={get value(){return sky85.film85??sky85.rain}}
  s.uniforms.sunFilm85={value:sky85.sun}
  s.uniforms.plate47={value:charts[({rock:'lime',bark:'grain',leaf:'crown',soil:'soil',town:'grain'})[type]]}
  if(type==='soil'){
   s.uniforms.pasture52={value:charts.lea52}
   s.uniforms.floor52={value:charts.duff52}
  }
  s.uniforms.rock47={value:type==='bark'?charts.crown:charts.lime}
  s.vertexShader='varying vec3 st47;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 base47=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    base47=instanceMatrix*base47;
    #endif
    st47=(modelMatrix*base47).xyz;
    #include <project_vertex>`)
  s.fragmentShader=(type==='soil'?'uniform sampler2D pasture52,floor52;':'')+'uniform float rainFilm85;uniform vec3 sunFilm85;varying vec3 st47;uniform sampler2D plate47,rock47;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 wx47=dFdx(st47),wy47=dFdy(st47);
    vec3 nn47=abs(normalize(cross(wx47,wy47)));
    ${fragment}
    // Soil alpha is a directional field for dunes. Never reuse it as
    // porosity, or flat dirt reads as parallel furrows in a shower.
    float damp85=0.;
    if(rainFilm85>.01){
     vec2 filmUV85=st47.xz+vec2(.56,.85)*st47.y;
     vec4 pores85=texture2D(rock47,filmUV85*.076);
     vec4 basin85=texture2D(rock47,filmUV85*.0186+pores85.rg*.047);
     damp85=smoothstep(.32,.762,.443*pores85.b+.39*basin85.a+.213*nn47.y);
     diffuseColor.rgb*=mix(vec3(1.),vec3(.63,.683,.753),rainFilm85*(.37+.63*damp85));
    }
    vec3 dx47=dFdx(-vViewPosition),dy47=dFdy(-vViewPosition);
    vec2 aU47=dFdx(uv47),aV47=dFdy(uv47);
    vec3 X47=cross(dy47,normal),Y47=cross(normal,dx47);
    vec3 T47=X47*aU47.x+Y47*aV47.x;
    vec3 B47=X47*aU47.y+Y47*aV47.y;
    float norm47=inversesqrt(max(1.e-19,max(dot(T47,T47),dot(B47,B47))));
    normal=normalize(normal+norm47*(T47*relief47.x+B47*relief47.y));
    ${type==='rock'||type==='soil'?`
    if(rainFilm85>.01&&st47.y>.1){
      vec3 eye85=normalize(cameraPosition-st47);
      float up85=smoothstep(.798,.994,nn47.y);
      float low85=smoothstep(.24,.92,damp85);
      float film85=up85*low85*rainFilm85;
      float glint85=pow(max(.0,dot(normal,normalize(mat3(viewMatrix)*(eye85+sunFilm85)))),67.);
      float fres85=pow(1.-clamp(eye85.y,.0,1.),3.);
      totalEmissiveRadiance+=film85*(.011+.167*fres85+.067*glint85)*vec3(.224,.337,.403);
    }`:''}
  `)
 }
 return mat
}
