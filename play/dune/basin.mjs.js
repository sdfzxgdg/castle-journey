// World coordinates. West is decreasing X. The chamber floor is continuous with the valley.
import {headland} from './headland.mjs.js'
const {sin,cos,hypot,abs,min,max}=Math
export const wells=[[3900,1176,49],[3984,1141,9],[4015,1206,8],[4051,1158,6]]
// The upper plate, interior floor and collision share a surveyed section.
// The two banks are independently eroded and pinch back at the spring.
export function wellSpan(x,side){
 const u=max(0,min(1,(x-3824)/272))
 return 155+side*10+34*sin(3.14159*u)+11*cos(5.8*u+side)+
    6.7*sin(u*14+side*.91)-42*step(4028,4096,x)
}
export const inside=(x,z)=>x>3824&&x<4096&&abs(z-1176)<wellSpan(x,z<1176?-1:1)
export const gap=(x,z)=>hypot(x-3900,z-1176)
export const step=(a,b,v)=>{let u=max(0,min(1,(v-a)/(b-a)));return u*u*(3-2*u)}
export function shell(x,z){
 const d=abs(z-1176),high=step(52,165,d)
 return 226+7*sin(x*.059)+4*cos(z*.08)+2*sin((z-x)*.17)+high*(
   11+7*sin(z*.049+.016*x)+8*cos(z*.051-.024*x)+5*sin(.09*x+.089*z))
}
export const ceiling=(x,z)=>190+5*sin(x*.065+z*.013)+4*cos(z*.11)
export const waterline=z=>2948+47*sin(z*.016)+19*sin(z*.041)
// The lower terrace is continuous with the drive. Flatten the last bend
// for the keeper, landing feet and boarding ladder. Only the southern
// bank floods. Mesh, foot probes and water all use the same triangulation.
export const shelf=72, spring=shelf-.32
export const riverZ=x=>1207+6*sin((x-3925)*.077)+4*cos((x-3968)*.095)
export const streamReach=(x,z)=>x>=3832&&x<=3992&&z>=1184&&z<=1248
function chamber(x,z){
 const a=abs(z-1176),d=max(0,min(120,x-3976))
 const ramp=(d<12?d*d/24:d>108?108-(120-d)**2/24:d-6)/108
 const wash=step(14,45,a)*step(4130,4070,x)*step(28,40,hypot(x-3961,z-1148))
 let y=shelf+70*ramp+wash*(3.9+3.65*cos(x*.097-z*.08)+2.1*sin(.19*z+.05*x))
 if(z<1184)y=shelf+(y-shelf)*step(24,36,hypot(x-3962,z-1148))
 const offset=abs(z-riverZ(x)),w=14+6.2*cos((x-3904)*.078)+2.8*sin(x*.18)
 const flow=step(3824,3848,x)*step(3986,3966,x)*step(w+6,0,offset)*step(1188,1198,z)
 y+=(spring-1.84-y)*flow
 return y
}
// A folded ridge continues the cap into the far canyon walls. The toe
// and terraces live in the 8 m terrain grid itself, so distant LODs,
// approaching ships, walkers and the high-detail rock all see the rise.
function divide(x,z,base){
 if(x<3720||x>4200||z<650||z>1730)return base
 const side=z<1176?-1:1,d=abs(z-1176),width=wellSpan(x,side)
 const edge=d-width
 const root=step(3736,3814,x)*step(4188,4102,x)
 const apron=1-step(4060,4080,x)*step(101,48,d)
 const slip=sin(z*.029+.009*x)+.53*cos(z*.058-x*.042)
 const west=step(3742+9*slip,3828,x)
 const strike=x-3958+25*sin(.026*z)+12*sin(.04*z+.031*x)
 const outside=step(512,195,d)*root*apron
 const crest=217+18*slip+6*cos(z*.014+x*.071)+14*step(115,27,abs(strike))
 const spur=base+max(0,crest-base)*outside*step(218,50,abs(strike))
 const westFace=step(3824,3790,x)
 const cap=shell(x,z)-7-12*westFace-5*step(4096,4128,x)
 const verge=step(3712,3814,x)*step(4150,4096,x)*apron
 const rock=spur+(max(spur,cap)-spur)*step(82,0,edge)*verge
 let y=rock
 if(x<3824&&d<width+48){
  // Three wind-cut benches reach the actual western scarp, with no
  // ring of isolated pillars between the windward slope and the shaft.
  const rise=step(0,.56,west)*.36+step(.37,.82,west)*.34+step(.77,1,west)*.30
  y=base+(max(cap,rock)-base)*rise*step(width+48,width-12,d)+
    (rock-base)*step(width-12,width+48,d)
 }
 if(x>=3824&&x<=4096&&edge<0){
  const margin=min(x-3824,4096-x,-edge)
  const ledge=step(66,width-15,d)
  const floor=chamber(x,z)+ledge*(7+6*sin(x*.048+z*.042)+4*cos(z*.087))
  const wall=step(0,x>=4080?12:16,margin)
  const sideRock=rock+(cap-rock)*step(67,112,d)*apron
  y=sideRock+(floor-sideRock)*wall
 }
 return y
}
export function duneFloor(data){
 for(let j=36;j<264;j++)for(let i=300;i<715;i++){
  const x=i*8,z=j*8,k=j*1401+i
  let y=data[k]*.1
  const set=(h,t)=>{y+=(h-y)*t}
  // Both outer streams need a dry, walkable shoulder. The former
  // south falloff crossed row 33 and pushed an entire group uphill.
  const m=step(474,671,z)*step(1811,1558,z)
  let q=x-waterline(z),u=step(0,938,q)
  const waves=sin(z*.073+.93*sin(x*.031)+x*.014)+.5*cos(z*.16+x*.028)
  set(q<0?max(-91,q*.36):q*.119+u*39+step(14,142,q)*(2.635*waves+2.931*cos(x*.032+z*.026)),m*step(2480,2650,x)*step(4040,3770,x))
  const river=1176+340*step(4200,5510,x)+48*sin(x*.015)
  set(147+.008*(x-4410)+6.6*waves+15*cos(.024*x+.018*z)-15*step(59,8,abs(z-river)),step(3900,4290,x)*step(5390,5070,x)*step(495,230,abs(z-river)))
  let edge=max(abs(x-3960)-136,abs(z-1176)-88)
  set(142+2*sin(z*.09)*cos(x*.04)+step(3838,3730,x)*6*waves,step(131,20,edge))
  set(142,step(50,19,edge))
  set(142,step(79,38,hypot(x-4151,z-1167)))
  // One actual buttress against each side of the roof, visible in low
  // flight and underfoot. Keep the outer shoulders out of the tide and
  // preserve the broad level landing beside the spring.
  if(edge>0&&edge<185){
   const F=step(0,25,edge)*step(151+29*waves,9,edge)
   const teeth=40+10*sin(.045*x+.092*z)+6*waves+4*cos(.13*z)
   const gorge=step(4076,4100,x)*step(87,34,abs(z-1176))
   const bay=step(85,28,hypot(x-4156,z-1151))
   y+=max(0,F*teeth)*(1-max(gorge,bay))*step(3795,3824,x)
   // Keep the dry threshold level until the descent starts. A drift
   // across the arch used to put the gangway above its travel limit
   // when the castle stopped between the flags facing the spring.
  }
  if(x>=3720&&x<=4200&&z>=650&&z<=1730)y=divide(x,z,y)
  data[k]=Math.round(10*headland(x,z,y))
 }
}
// Horizontal section of the west-facing limestone courses. Cut lines
// terminate on the two shoulders instead of leaving open corners.
export function westernFace(z,y){
 const w=wellSpan(3824,z<1176?-1:1),d=abs(z-1176)
 const t=max(0,shell(3824,z)-y)
 const reach=step(w,w-29,d)*(15+4*sin(z*.042)+3*cos(z*.104))
 const bench=.26*step(0,4,t)+.21*step(8,11,t)+.33*step(17,22,t)+.20*step(28,40,t)
 return 3824-reach*bench
}
export function rockHit(x,y,z,r,h){
 if(x+r<3796||x-r>4096||abs(z-1176)>218+r||y>275)return false
 const d=abs(z-1176),w=wellSpan(x,z<1176?-1:1)
 if(d>w+r)return false
 if(x+r<3824)return x+r>=westernFace(z,y)&&y<shell(3824,z)
 if(y>=shell(x,z))return false
 if(y+h>ceiling(x,z)&&!wells.some(([a,b,R])=>hypot(a-x,b-z)+r<R-.3))return true
 if(x-r<3840||d+r>w-20||x+r>4080&&d+r>22)return true
 return false
}
// The same lighting mask is used at all terrain LODs.
export const desertShader=`
 float belt=smoothstep(570.,810.,p.y)*(1.-smoothstep(1430.,1710.,p.y))*smoothstep(2580.,2900.,p.x)*(1.-smoothstep(4870.,5230.,p.x));
 vec2 dune47=vec2(.83*p.x+.56*p.y,-.56*p.x+.83*p.y);
 float swirl47=texture2D(grain,dune47*.0012).r;
 float slip47=texture2D(grain,dune47*.0089).r;
 float drift47=texture2D(grain,dune47*vec2(.022,.113)).r;
 float grit47=texture2D(grain,dune47*vec2(.277,.643)).r;
 float duneRange47=length(cameraPosition-earth);
 float windLine=sin(dune47.y*4.3+11.*swirl47+3.1*sin(.054*dune47.x+slip47*2.)+5.1*drift47)*(1.-smoothstep(13.,95.,duneRange47));
 float ribs47=sin(.33*dune47.y+sin(dune47.x*.032)*2.7+swirl47*23.+2.4*slip47)*smoothstep(.33,.61,swirl47);
 float hue47=clamp(.04+swirl47*.49+.49*slip47+.18*d+.12*ribs47,0.,1.);
 vec3 sands=mix(vec3(.417,.192,.087),vec3(.974,.732,.386),hue47)*(.65+.68*d+.081*windLine+.094*(grit47-.34));
 sands=mix(sands,vec3(.484,.368,.232)*(.67+.49*d),.66*(1.-smoothstep(.7,5.6,earth.y)));
 float north47=1.-smoothstep(200.,611.,length((p-vec2(7119.,1083.))*vec2(.91,1.14)));
 belt=max(belt,north47);
 sands=mix(sands,sands*vec3(.82,.654,.571)*(.83+.27*sin(earth.y*.78+d*4.1)),north47*.87);

 float u111=clamp((p.x-3824.)/272.,0.,1.);
 float s111=p.y<1176.?-1.:1.;
 float w111=155.+s111*10.+34.*sin(3.14159*u111)+11.*cos(5.8*u111+s111)
   +6.7*sin(u111*14.+s111*.91)-42.*smoothstep(4028.,4096.,p.x);
 vec2 rim=abs(p-vec2(3960.,1176.))-vec2(136.,w111-14.);
 float cave=1.-smoothstep(-7.,8.,max(rim.x,rim.y));
 float light=1.-smoothstep(44.,59.,distance(p,vec2(3900.,1176.)));
 light=max(light,1.-smoothstep(8.,19.,distance(p,vec2(3984.,1141.))));
 light=max(light,1.-smoothstep(5.,16.,distance(p,vec2(4015.,1206.))));
 light=max(light,1.-smoothstep(4.,14.,distance(p,vec2(4051.,1158.))));
 if(cave>0.){
  float strand=sin(.88*p.x+.27*p.y+swirl47*7.+slip47*1.6);
  float pale=1.-smoothstep(3890.,4000.,p.x-12.*strand);
  vec3 mineral=mix(vec3(.081,.178,.213),vec3(.31,.47,.51),pale);
  mineral=mix(mineral,vec3(.98,.92,.74),light*(.91+.09*strand));
  mineral*=.68+.62*d+.09*windLine+.12*(grit47-.44)+.064*strand;
  float grade88=smoothstep(3974.,4006.,p.x)*(1.-smoothstep(4068.,4096.,p.x));
  float flow88=abs(p.y-1176.+2.4*sin(p.x*.117)+swirl47*6.-3.);
  float wave88=texture2D(grain,vec2(.008*(p.x+eastClock*.62),.033*p.y)+.006*strand).r;
  float deposit88=(1.-smoothstep(2.,15.,flow88+3.*swirl47))*grade88;
  mineral=mix(mineral,vec3(.46,.485,.439)*(.47+.43*d+.31*wave88+.055*strand),deposit88);
  float wetSand=(1.-smoothstep(71.3,72.1,earth.y))*smoothstep(1184.,1197.,p.y);
  // Dissolved silica settles in the channels between the fall and the
  // spring. The runnels follow the actual grade, with a fine water mark
  // only on the damp edge, not the dry flat under the landing feet.
  float slope100=grade88*(1.-smoothstep(8.,27.,abs(p.y-1176.)));
  float run100=p.y-1176.+2.7*sin(.076*p.x)+2.71*swirl47+1.05*slip47+.16*grit47;
  float braid100=abs(sin(1.23*run100+.71*sin(2.81*run100)));
  float seam100=(1.-smoothstep(.03,.29,braid100))*(1.-smoothstep(40.,124.,duneRange47));
  mineral=mix(mineral,mineral*vec3(.65,.77,.81)+vec3(.054,.046,.025)*seam100,slope100*(.17+.64*seam100));
  float river100=1207.+6.*sin((p.x-3925.)*.077)+4.*cos((p.x-3968.)*.095);
  float strand100=(1.-smoothstep(14.,26.,abs(p.y-river100)))*smoothstep(1184.,1194.,p.y)*(1.-smoothstep(3970.,3990.,p.x));
  float line100=earth.y-71.68+.052*(grit47-.5)+.071*(slip47-.45);
  float damp100=strand100*(1.-smoothstep(.02,.31,line100));
  float salt100=strand100*(1.-smoothstep(.018,.076,abs(line100-.136)));
  vec3 sandbar100=mix(mineral,mineral*vec3(.41,.74,.78),wetSand);
  sandbar100=mix(sandbar100,vec3(.126,.224,.191)*(.46+.84*slip47+.53*grit47),.73*damp100);
  sandbar100+=vec3(.135,.142,.091)*salt100*(.32+.83*drift47);
  sands=mix(sands,sandbar100,cave);
 }
 // The dry stream winds from the granaries down to the pass, then
 // bifurcates into faint cart ruts ending on the windward apron.
 float creek52=1176.+.296*(p.x-4210.)+18.*sin(.016*p.x);
 float bed52=abs(p.y-creek52)+6.*(grit47-.5)+8.*(slip47-.45);
 float cut52=smoothstep(4153.,4270.,p.x)*(1.-smoothstep(4950.,5120.,p.x));
 sands=mix(sands,sands*vec3(.76,.695,.629),cut52*(1.-smoothstep(5.,24.,bed52)));
 sands*=1.+.125*cut52*(1.-smoothstep(1.,3.7,abs(bed52-15.)));
 // Bend onto the exact Q/W driving line. A different colour and slope
 // along the compressed centre survive the last metres of the landing.
 if(p.x>4063.&&p.x<4420.&&p.y>1064.&&p.y<1304.){
   float u52=smoothstep(4119.,4161.,p.x);
   float bend52=mix(1176.-26.*u52,creek52,smoothstep(4160.,4261.,p.x));
   float path52=p.y-bend52+.49*(slip47-.5)+.16*(drift47-.5);
   float rim52=abs(path52);
   float rut52=smoothstep(4064.,4111.,p.x)*(1.-smoothstep(4228.,4411.,p.x));
   float grade52=1.-smoothstep(6.2,10.9,rim52+1.99*(swirl47-.38));
   float lift52=1.-smoothstep(36.,149.,duneRange47);
   float tram52=abs(rim52-(3.67+.116*sin(p.x*.54)))+.07*(grit47-.47);
   float tread52=1.-smoothstep(.16,.436,tram52);
   float drift52=sin(p.y*6.71+sin(.413*p.x+2.*swirl47)+2.33*slip47);
   float rib52=smoothstep(.39,.54,drift52)*.54+smoothstep(.68,.9,drift52)*.46;
   float shoal52=smoothstep(6.9,15.7,rim52)*(1.-smoothstep(29.,52.,rim52));
   vec3 pressed52=mix(sands,vec3(.604,.276,.132)*(.67+.837*d),.624);
   pressed52*=.82+.29*grit47+.22*(slip47-.46);
   float wheel52=1.-smoothstep(.23,1.48,tram52);
   pressed52*=1.-.247*wheel52-.26*tread52*lift52+.175*lift52*(1.-smoothstep(.036,.276,abs(tram52-.51)));
   sands=mix(sands,pressed52,grade52*rut52);
   sands*=1.+rut52*(.164*shoal52*lift52*(rib52-.487)+.186*(1.-smoothstep(0.,1.66,abs(rim52-8.84)+.29*slip47)));
   float wellDist52=length(p-vec2(4128.,1141.));
   float cool52=1.-smoothstep(4.69,10.13,wellDist52+2.76*(slip47-.47));
   float canopy52=1.-smoothstep(.56,1.15,length((p-vec2(4123.7,1204.8))*vec2(.097,.144))+.112*drift47);
   float trail52=1.-smoothstep(1.3,4.1,abs(p.y-1141.-.238*(p.x-4128.))+.86*slip47);
   trail52*=smoothstep(4128.,4137.,p.x)*(1.-smoothstep(4141.,4159.,p.x));
   sands=mix(sands,vec3(.284,.175,.106)*(.654+.566*d+.34*grit47),clamp(.863*cool52+.493*canopy52+.489*trail52,0.,1.));
 }
 diffuseColor.rgb=mix(diffuseColor.rgb,sands,belt);
 // White limestone breaks through the dune at both margins. Bedding
 // follows a gently dipping ancient sea floor, never terrain UV space.
 float chalk52=smoothstep(2665.,2914.,p.x)*(1.-smoothstep(3780.,4070.,p.x))*
   smoothstep(290.,482.,p.y)*(1.-smoothstep(1830.,2070.,p.y));
 vec3 norm52=normalize(cross(dFdx(earth),dFdy(earth))+vec3(1.e-9));
 if(chalk52>.001){
   float belt52=smoothstep(381.,493.,abs(p.y-1112.)+54.*(swirl47-.44));
   float rise52=1.-abs(norm52.y);
   float wrinkle52=(.071*p.x-.029*p.y)+earth.y+7.5*sin(.011*p.x-.014*p.y);
   float seam52=wrinkle52+2.1*swirl47+.634*slip47;
   float undulation52=sin(seam52*.68)+.5*sin(seam52*.36)+.27*sin(seam52*1.84);
   float sets52=.53+.172*undulation52+.22*(slip47-.24);
   float planes52=texture2D(grain,vec2((p.x+.64*p.y)*.00019,seam52*.0048)).r;
   float cracks52=smoothstep(.63,.87,texture2D(grain,vec2((.73*p.x-.47*p.y)*.00091,seam52*.00013)).r+.09*slip47);
   vec3 lime52=mix(vec3(.256,.139,.089),vec3(.892,.676,.421),sets52)*(.48+.77*planes52+.21*d);
   lime52*=1.-.39*cracks52-.26*(1.-smoothstep(.04,.23,abs(undulation52+.44)));
   float apron52=1.-smoothstep(.04,.32,rise52+.17*(slip47-.47));
   float brush52=smoothstep(.29,.75,.26*d+.66*swirl47+.38*slip47);
   vec3 cushion52=mix(vec3(.246,.142,.064),vec3(.128,.175,.047),brush52)*(.47+1.03*d+.29*grit47);
   lime52=mix(lime52,cushion52,apron52*mix(.29,.96,smoothstep(21.,91.,earth.y)));
   // Warmer ripples on dry ridges and bands of iron sand in the hollows.
   float current52=sin(.081*p.y+.016*p.x+sin(.024*p.x+.01*p.y)*2.71+swirl47*1.6);
   float dune52=smoothstep(.38,.93,current52+.39*slip47)*.12+(.69-swirl47)*.14;
   vec3 sand52=sands*(.789+dune52+.11*grit47)*vec3(1.03,.928,.838);
   sand52=mix(sand52,vec3(.364,.206,.114)*(.49+.92*d),smoothstep(.47,.92,-current52-.29*slip47)*.26);
   // The western strand follows the rendered height triangles. The
   // washed toe remains damp below the wave, not an outline at y=0.
   if(abs(p.x-2950.)<115.&&abs(p.y-1110.)<440.&&abs(earth.y)<3.){
    float beach99=(1.-smoothstep(87.,115.,abs(p.x-2950.)))*(1.-smoothstep(372.,440.,abs(p.y-1110.)));
    float run99=sin(.093*p.y+1.12*eastClock+2.7*swirl47);
    float mark99=earth.y+.52*(slip47-.5)+.31*(swirl47-.5)+.13*(drift47-.5);
    float damp99=1.-smoothstep(.24,1.66,mark99);
    float slick99=1.-smoothstep(.03,.43,mark99+.094*run99);
    vec3 tideSand99=sand52*mix(vec3(1.),vec3(.51,.58,.64),damp99);
    tideSand99+=vec3(.021,.052,.069)*slick99*(.62+.76*d);
    sand52=mix(sand52,tideSand99,beach99*smoothstep(-3.,-.81,earth.y));
   }
   // The open sand channel stays dry. Moist litter and powdery deposits
   // form on its shoulders under the tower crowns and thin out at the mill.
   if(p.x>4140.&&p.x<4790.&&p.y>873.&&p.y<1700.){
    float host100=smoothstep(4140.,4240.,p.x)*(1.-smoothstep(4660.,4790.,p.x));
    float lee100=abs(p.y-creek52)+18.*(swirl47-.46)+6.*(slip47-.57);
    host100*=smoothstep(19.,51.,lee100)*(1.-smoothstep(171.,268.,lee100));
    float litter100=smoothstep(.16,.79,.47*slip47+.36*swirl47+.17*grit47);
    vec3 leach100=mix(vec3(.034,.092,.099),vec3(.214,.276,.154),litter100)*(.61+.68*d+.19*drift47);
    sand52=mix(sand52,leach100,host100*(.38+.46*litter100));
   }
   // Expose bedding where the sandy west slope meets the cut face.
   // Use the same elevation bands across terrain resolutions.
   float toe111=smoothstep(3736.,3800.,p.x)*(1.-smoothstep(3824.,3840.,p.x))
     *(1.-smoothstep(164.,278.,abs(p.y-1176.)))*smoothstep(79.,124.,earth.y);
   sand52=mix(sand52,mix(sand52*vec3(.89,.81,.76),lime52,.65),
     toe111*smoothstep(.02,.20,rise52+.072*slip47));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(sand52,lime52,belt52*smoothstep(.5,22.,earth.y)),chalk52*(1.-cave));
 }

`
