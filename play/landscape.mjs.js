// All offsets are east/south in metres, shared by the ground mesh, contact and depth map.
import {riceGround52} from './art/paddy52-ground.mjs.js'
import {woodWay} from './landings.mjs.js'
const trailShade=woodWay.slice(1).map(([x,z],i)=>{
 const [u,v]=woodWay[i],a=x-u,b=z-v
 return `{vec2 rel=p-vec2(${u}.,${v}.),span=vec2(${a}.,${b}.);
 pathD=min(pathD,length(rel-span*clamp(dot(rel,span)/dot(span,span),0.,1.)));}`
}).join('\n')
const {sin,cos,abs,max,min,hypot}=Math
export const districts=[[3640,4710],[6450,2980],[5140,4510]]
export const stream=z=>16+4*sin(z*.09)
export const trail=z=>5*sin(z*.087)*min(1,abs(z)*.05)
export const inTown=(x,z)=>Math.hypot((x-5140)/568,(z-4400)/433)<1.07
export const inWood=(x,z)=>Math.hypot(x-6450,z-2930)<190
export const inFields=(x,z)=>Math.abs(x-3640)<170&&Math.abs(z-4710)<148
export const managed=(x,z)=>inTown(x,z)||inWood(x,z)||inFields(x,z)
const ease=(a,b,x)=>{const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
export function grade(field){
 // A low eastern basin, a west headland and a crooked line of hills. Preserve
 // the sounding chart, lighthouse rocks and the bakery's established floor.
 for(let j=473;j<630;j++)for(let k=555;k<734;k++){
  const x=k*8-5140,z=j*8-4510,i=j*1401+k,h=field[i]*.1
  const bank=142+86*ease(140,342,-x)-74*ease(210,451,x)+17*sin(x*.023)+27*sin(x*.011)
  const core=ease(114,207,abs(x))*(1-ease(497,653,abs(x)))
  const west=ease(45,416,-x)
  const w=core*ease(-589,-366,z)*(1-ease(bank+28,bank+121,z))
  if(!w)continue
  const inland=bank-z
  let y=1.6+max(0,inland)*(.121+west*.042)+max(0,-z-171)*.034
  y+=ease(10,116,inland)*(6*sin(x*.031+z*.012)+4*cos(z*.039-x*.027)+9*sin(x*.012+.4))
  if(inland<0)y=max(-48,1.6+inland*.68)
  field[i]=Math.round(10*(h+w*(y-h)))
 }
 for(let [i,[X,Z]] of districts.entries())for(let j=Math.floor(Z/8)-33;j<=Math.ceil(Z/8)+32;j++)for(let k=Math.floor(X/8)-31;k<=Math.ceil(X/8)+31;k++){
  const x=k*8-X,z=j*8-Z,o=j*1401+k,h=field[o]*.1,r=hypot(x,z)
  let w=0,y=h
  if(i===0){
   w=1-ease(108,183,max(abs(x)*.87,abs(z)*1.06))
   const hill=ease(63,116,-z),margin=ease(82,140,abs(x))
   y=114+hill*(10+3*sin(x*.092))+margin*(5+3*cos(z*.1))
  }else if(i===1){
   const edge=ease(13,44,abs(x-trail(z))),rough=sin(x*.221+sin(z*.115)*2)*1.25+cos(z*.176+x*.05)*.83
   w=1-ease(112,195,hypot(x,z+43))
   y=184+ease(16,50,r)*edge*(2.3+rough)+ease(42,141,abs(x))*(8+rough*2)
   y+=ease(105,158,-z)*25+ease(30,78,z)*5
   const brook=(1-ease(1,11,abs(x-stream(z))))*ease(12,39,-z)
   y-=brook*3.4
   const bowl=1-ease(12,35,hypot(x+2,(z+102)*1.1))
   y=y*(1-bowl)+181.6*bowl
   if(r<17)y=184
  }else{
   const ax=abs(x)
   w=1-ease(116,172,ax)
   w*=ease(-157,-83,z)*(1-ease(175,237,z))
   const rise=ease(20,130,z)
   y=18-16.5*rise+ease(28,126,-z)*(19+3*cos(x*.055))+ease(40,105,ax)*(14+3*sin(z*.042))*(1-ease(60,128,z))
   if(z>=138)y=1.5-min(24,(z-138)*.98)
   if(z>115)w*=1-ease(52,104,ax)
  }
  field[o]=Math.round((h+w*(y-h))*10)
 }
 // Slate spur above the beacon. The old studio grade and the atlas
 // diverged west of the ferry. Tie the knuckle into the inland ridge
 // without filling the west inlet or lifting the eastern sea channel.
 for(let j=581;j<=595;j++)for(let k=618;k<=627;k++){
  const x=k*8-5140,z=j*8-4510,i=j*1401+k,y=field[i]*.1
  const shoulder=x-2.96*sin(.133*z)-1.37*cos(.252*z)
  const flank=ease(-195,-173,shoulder)*(1-ease(-144,-128,x))
  const edge=ease(154,175,z)*(1-ease(214,249,z))
  const cap=13.62-.089*(z-166)+.552*cos(.141*z)-.027*(x+152)+.223*sin(x*.19+.103*z)
  const marker=1-ease(4.1,24.1,hypot(x+132,z-218))
  field[i]=Math.round((y+edge*flank*max(0,cap-y)*(1-marker))*10)
 }
}
export const biomeColor=`
   vec2 v=p-vec2(3640.,4710.);
   float fields=1.-smoothstep(129.,188.,max(abs(v.x)*.91,abs(v.y)*1.12));
   vec2 f=p-vec2(6450.,2980.);
   float forest=1.-smoothstep(119.,216.,length(f+vec2(0.,43.)));
   vec2 u=p-vec2(5140.,4510.);
   float port=1.-smoothstep(110.,162.,max(abs(u.x),abs(u.y-17.)*.86));
   float fine=texture2D(grain,p*.252).r;
   float broad=texture2D(grain,p*.0012).r;
   float poolRange=length((p-vec2(5910.,2520.))*vec2(.78,1.));
   if(poolRange<264.){
    float fade=1.-smoothstep(177.,264.,poolRange);
    vec3 floorG=mix(vec3(.025,.076,.047),vec3(.218,.333,.081),.47*broad+.37*d+.29*fine);
    if(p.x>5952.&&p.x<6098.&&p.y>2573.&&p.y<2713.){
     float pathD=99.;
     ${trailShade}
     float width=1.2+1.53*smoothstep(2651.,2674.,p.y)+.34*(broad-.44);
     float clearing=length(p-vec2(6064.,2680.));
     float lane=min(pathD-width,clearing-11.6-3.4*broad);
     float footprint=1.-smoothstep(-.47,.81,lane+(fine-.5)*1.5);
     floorG=mix(floorG,vec3(.354,.226,.096)*(.42+.77*fine+.28*d),footprint);
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,floorG*(.47+.92*fine+.42*broad),fade*.94);
   }
   // One basin mask for wet soil and the station reflections. Fine sand
   // roughens the margin, but should not punch dry holes through a pool.
   float satLow96=0.;
   if(fields>.0){
    satLow96=.66*broad+.29*d+.05*fine;
    float lane=min(abs(v.x-.86*sin(v.y*.147))-1.8,abs(length(vec2(max(0.,abs(v.x)-48.),v.y+77.))-33.5)-3.5);
    lane=min(lane,abs(v.y+31.5)-1.15+max(0.,abs(v.x+18.)-17.));
    lane=min(lane,length(v-vec2(0.,-51.))-5.2);
    lane=min(lane,length(v)-9.);
    lane=min(lane,abs(v.x+31.)-1.76+max(0.,abs(v.y+42.)-11.));
    lane=min(lane,abs(v.y+55.25-.75*sin(v.x*.571))-1.5+max(0.,abs(v.x+14.)-9.));
    lane=min(lane,abs(v.y+48.68)-1.62+max(0.,abs(v.x+31.)-6.));
    lane=min(lane,length(v-vec2(-8.,-53.))-4.86);
    float wheel=exp(-pow(abs(abs(v.y+43.)-1.55)*2.,2.));
    vec3 grass=mix(vec3(.054,.152,.028),vec3(.42,.52,.106),broad*.45+d*.55);
    vec3 dust=mix(vec3(.31,.187,.085),vec3(.69,.533,.284),d);
    vec3 land=mix(dust*(.84+.22*wheel),grass,smoothstep(-.32,.56,lane+1.1*(fine-.5)));
    float shade=1.-.51*(1.-smoothstep(5.,32.,length(v-vec2(3.,-66.))));
    float pooled=(1.-smoothstep(-.35,.02,lane))*(1.-smoothstep(.32,.535,satLow96));
    land=mix(land,mix(land*vec3(.48,.55,.63),vec3(.29,.39,.475),pooled*.68),rain);
    diffuseColor.rgb=mix(diffuseColor.rgb,land*(.58+.49*fine+.37*d)*shade,fields);
   }
   if(forest>.0){
    float track=abs(f.x-5.*sin(f.y*.087)*clamp(abs(f.y)*.05,0.,1.));
    float road=(1.-smoothstep(.6,2.45,track+d*1.8-.8))*smoothstep(-82.,-62.,f.y);
    float shafts=pow(smoothstep(.34,.73,.65*texture2D(grain,p*.0019).r+.35*texture2D(grain,p*.012).r),2.);
    vec3 moss=mix(vec3(.016,.052,.035),vec3(.126,.23,.065),smoothstep(.34,.73,broad*.45+d*.55));
    vec3 earthTone=mix(moss,vec3(.19,.107,.052),road);
    diffuseColor.rgb=mix(diffuseColor.rgb,earthTone*mix(vec3(.31,.37,.45),vec3(3.83,2.98,1.34),shafts)*(.45+.68*d+.5*fine),forest);
   }
   if(port>.0){
    float close=1.-smoothstep(22.,64.,length(cameraPosition-earth));
    vec2 a=vec2(u.x+.054*sin(u.y*.73)+.084*sin(.91*u.x+.085*u.y),u.y-.075*cos(.74*u.x)+.1*sin(.61*u.x+.64*u.y))/vec2(.47,.307);
    // Measure the pixel footprint before staggering rows. Their offset
    // jumps at every joint and would otherwise make alternating seams blink.
    vec2 span126=fwidth(a);
    float pitch126=max(span126.x,span126.y);
    float rim126=close*(1.-smoothstep(.07,.41,pitch126));
    float tone126=1.-smoothstep(.16,.83,pitch126);
    a.x+=mod(floor(a.y),2.)*.49+.274*sin(floor(a.y)*18.22);
    float random=mix(.5,texture2D(grain,(floor(a)+.5)/256.).r,tone126);
    vec2 m=fract(a)-.5;
    float breach=texture2D(grain,p*.067).r;
    vec2 delta=abs(m)-vec2(.36,.321);
    float joint=length(max(delta,vec2(0.)))+min(0.,max(delta.x,delta.y))+.056*(fine-.5)+.035*(breach-.5);
    vec3 stone=mix(vec3(.191,.172,.16),vec3(.667,.517,.356),.51*random+.14*fine+.19*d+.16*breach);
    float fringe126=min(.089,.39*pitch126);
    float line=1.-smoothstep(.109-fringe126,.158+fringe126,joint);
    float ridge=smoothstep(.018,.131,joint)*line;
    float bevel=dot(normalize(m+.0001),vec2(-.54,.68))*ridge;
    float face=(.19*fine+.27*breach+.54*d)-.5;
    stone*=mix(.94,1.+.38*face,close)+rim126*(.641*(line-.95)+.48*bevel);
    stone*=mix(vec3(.89,.969,1.16),vec3(1.158,1.063,.94),smoothstep(.37,.69,d+.24*(random-.5)));
    float trim=1.-smoothstep(.1,.169,abs(abs(u.x)-5.15));
    stone=mix(stone,vec3(.68,.51,.341),trim*.59);
    diffuseColor.rgb=mix(diffuseColor.rgb,stone*(.66+.61*d),port);
   }
   ${riceGround52}
   if(fields>0.)diffuseColor.rgb*=mix(1.,texture2D(arcShade,v/320.+.5).r,fields);
   if(forest>0.)diffuseColor.rgb*=mix(1.,texture2D(arcShade,f/320.+.5).g,.76*forest);
   if(port>0.){
    vec2 st=u;
    vec2 bounce=texture2D(streetLight,(u+vec2(40.,16.))/vec2(80.,160.)).rg;
    float contact=(1.-smoothstep(34.,40.,abs(u.x)))*smoothstep(-16.,-10.,u.y)*(1.-smoothstep(139.,144.,u.y));
    vec3 streetOcclusion=mix(vec3(1.),mix(vec3(.602,.728,.897),vec3(1.06,1.014,.986),bounce.y)*mix(.141,1.,bounce.x),contact);
    diffuseColor.rgb*=streetOcclusion;
    float worn=smoothstep(.68,.89,broad*.49+d*.51);
    float grainy=texture2D(grain,p*.004).r;
    vec3 warm=mix(vec3(.74,.83,.83),vec3(1.16,.99,.94),grainy);
    vec3 clr=diffuseColor.rgb*warm*texture2D(arcShade,st/320.+.5).b;
    clr=mix(clr,vec3(.153,.164,.079),worn*.48);
    float drain=1.-smoothstep(.12,.34,abs(abs(u.x)-5.58));
    clr*=1.-drain*.56;
    diffuseColor.rgb=mix(diffuseColor.rgb,clr,port);
   }`
