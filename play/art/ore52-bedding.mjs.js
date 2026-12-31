// Mineral surface of the three glaciated basins, used on the actual
// terrain and on the broken lips rising from it. Packed soil and limestone
// already exist in GPU memory. Neither the cleavage nor snow follow UV seams.
export const bedding52=`
 {
  vec3 oreP52=st47-vec3(3190.,384.,2420.);
  vec3 oreN52=normalize(cross(dFdx(st47),dFdy(st47)));
  float oreCold52=smoothstep(53.,139.,oreP52.y);
  // A warm intrusive body under the western slope, and colder mica
  // lenses on the col. Narrow veins pinch out where the strike turns.
  float oreIron52=1.-smoothstep(-342.,-107.,oreP52.x+.296*oreP52.z);
  vec2 oreXZ52=oreP52.xz;
  vec2 oreCut52=vec2(.819*oreP52.x-.574*oreP52.z,.574*oreP52.x+.819*oreP52.z);
  vec2 oreSeam52=oreCut52+oreP52.y*vec2(.276,-.351);
  // Lime already contains cell joints, and the alpha of the packed
  // soil contains narrow periodic veins. Use the isotropic blue channel
  // for broad changes. Real cleavage is confined to weathered pockets.
  vec4 oreFan52=texture2D(plate47,oreSeam52*.00338);
  vec4 oreBroken52=texture2D(plate47,vec2(oreCut52.y-.219*oreP52.y,oreP52.y+.437*oreCut52.x)*.01073);
  vec2 oreW52=vec2(oreFan52.b-.526,oreBroken52.b-.526);
  float oreDip52=oreP52.y+.312*oreCut52.x+.193*oreCut52.y+5.46*oreW52.x+1.78*oreW52.y;
  vec2 oreUV52=vec2(oreCut52.x-.43*oreCut52.y,oreDip52);
  vec2 oreCross52=vec2(oreCut52.y+.258*oreP52.y,oreP52.y-.388*oreCut52.x);
  vec4 oreBed52=texture2D(rock47,oreUV52*vec2(.0211,.02973)+.033*oreW52);
  vec4 oreJoint52=texture2D(plate47,oreCross52*vec2(.0197,.0067)-.025*oreW52);
  vec2 oreFineUV52=oreCut52+vec2(-.418,.69)*oreP52.y;
  vec4 oreKern52=texture2D(plate47,oreFineUV52*.0624+.0138*oreBed52.gb);
  vec4 oreGrit52=texture2D(rock47,oreFineUV52*.147+.0282*oreW52);
  float oreWet52=.611*oreJoint52.b+.389*oreFan52.b;
  float oreSplit52=(1.-smoothstep(.073,.331,oreBed52.b+.238*oreW52.y))*smoothstep(.39,.727,oreJoint52.b);
  float oreCrack52=(1.-smoothstep(.237,.399,oreJoint52.b+.199*oreW52.x))*(.26+.61*oreKern52.b);
  float oreGlint52=smoothstep(.589,.781,oreBed52.b+.24*oreW52.x)*smoothstep(.267,.659,oreJoint52.b);
  vec3 oreDark52=mix(vec3(.064,.073,.089),vec3(.107,.079,.062),oreIron52);
  vec3 orePale52=mix(vec3(.334,.323,.294),vec3(.297,.331,.365),oreCold52);
  float oreMineral52=smoothstep(.229,.798,.365*oreJoint52.b+.328*oreWet52+.202*oreBed52.b+.114*oreBroken52.b+.233*oreW52.y);
  vec3 oreVein52=mix(oreDark52,orePale52,oreMineral52);
  oreVein52=mix(oreVein52,vec3(.324,.177,.081),(.173+.224*oreIron52)*smoothstep(.531,.769,oreKern52.b-.711*oreW52.x)*(.79-.411*oreCold52));
  oreVein52+=.066*oreGlint52*vec3(1.,.947,.87);
  oreVein52*=1.+.781*(oreKern52.b-.52)+.737*(oreGrit52.b-.54)-.335*oreSplit52-.226*oreCrack52;
  // Snow lodges on lee-facing shelves and collects in steep protected
  // hollows. The exposed upper edge thaws first in the mining district.
  float oreLee52=dot(oreN52.xz,vec2(-.492,.871));
  float oreShelter52=.612*oreWet52+.187*oreLee52+.336*oreFan52.b;
  float oreLoad52=smoothstep(-15.,92.,oreP52.y+27.*oreLee52+79.*oreW52.x);
  float oreCatch52=oreN52.y+.089*oreLee52+.42*(oreShelter52-.51)+.46*(oreKern52.b-.528)+.293*(oreGrit52.b-.53);
  float oreCover52=smoothstep(.717-.337*oreLoad52,.935-.264*oreLoad52,oreCatch52)*(.332+.668*oreLoad52);
  // Short weathered ledges above the snow station. Reuse the existing
  // bed and joint samples. Keep the rail tunnel and level yard unchanged.
  float wall128=(1.-smoothstep(146.,241.,length(oreP52.xz)))*smoothstep(1.,22.,oreP52.y);
  float shelf128=abs(fract((oreDip52-.219*oreCut52.x-.112*oreCut52.y)*.238+.17*oreW52.y)-.5);
  float lip128=(1.-smoothstep(.044,.176,shelf128))*smoothstep(.36,.68,oreJoint52.b);
  oreVein52*=1.-wall128*(.165*lip128+.088*oreCrack52);
  float catch128=smoothstep(.244,.721,oreCatch52+.263*lip128+.131*oreW52.y);
  oreCover52+=wall128*(1.-oreCover52)*catch128*(.132+.473*lip128)*smoothstep(.09,.41,oreN52.y);
  vec3 oreIce52=mix(vec3(.261,.344,.435),vec3(.875,.911,.936),smoothstep(.217,.832,oreCatch52+.183*oreW52.y));
  oreIce52*=.758+.309*oreKern52.b+.132*oreGrit52.b;
  // Thin strata across both faces of the saddle. Snow lies on
  // sloping ledges, retaining an unbroken shadow in the steep clefts.
  float west130=1.-smoothstep(95.,168.,length(st47.xz-vec2(2912.,2654.)));
  west130*=smoothstep(369.,395.,st47.y);
  float fold130=oreDip52*.72+.38*sin(.29*oreCut52.y)+oreW52.x;
  float split130=1.-smoothstep(.005,.18+min(.26,fwidth(fold130)),abs(fract(.23*fold130)-.5));
  float ledge130=smoothstep(.32,.79,oreCatch52+.24*lip128+.11*cos(fold130));
  oreVein52*=mix(vec3(1.),vec3(.55,.68,.83)*(.93+.13*sin(fold130)-.37*split130),west130);
  oreCover52=mix(oreCover52,max(oreCover52,ledge130*.93),west130);
  vec3 oreColor52=mix(oreVein52,oreIce52,oreCover52);
  vec2 oreRelief52=(.491*(oreBed52.rg-.5)+.661*(oreJoint52.rg-.5)+.562*(oreGrit52.rg-.5)+.684*(oreKern52.rg-.5))*(1.-.68*oreCover52);
`
// The terrain uses the same composition only on the three station walls.
// Leave the paths, yards and ordinary lee-side grass untouched.
export const cliffBed52=`
 if(st47.x>2440.&&st47.x<4240.&&st47.z>2010.&&st47.z<3590.&&st47.y>261.){
  float mineSide52=min(length(st47.xz-vec2(3190.,2420.)),length(st47.xz-vec2(2820.,2640.)));
  float colSide52=length((st47.xz-vec2(3820.,3091.))*vec2(1.,.893));
  float wallLimit52=min(mineSide52, .861*colSide52);
  float wallMask52=(1.-smoothstep(193.,353.,wallLimit52))*smoothstep(261.,335.,st47.y)*(1.-smoothstep(.48,.868,nn47.y));
  if(wallMask52>.001){
   ${bedding52}
   diffuseColor.rgb=mix(diffuseColor.rgb,oreColor52,wallMask52*.982);
   relief47=mix(relief47,oreRelief52,wallMask52*.918);
   }
  }
 }
`

