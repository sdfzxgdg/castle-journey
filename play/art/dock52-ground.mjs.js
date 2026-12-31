// Metre-scale work surfaces on the actual collision terrain. Keep the
// existing broad colour, painted ambient shadow and wave line underneath.
// Abrasion follows the working slip and the ferry path on the island.
// The noise, soil grain and rain inputs belong to the existing ground.
import {cayGround52} from './cay52-ground.mjs.js'
export const dockGround52 = `
${cayGround52}
if(p.x>3826.&&p.x<4198.&&p.y>6083.&&p.y<6321.&&earth.y>1.3){
 vec2 u17=p-vec2(4020.,6250.);
 float blur17=fwidth(u17.x)+fwidth(u17.y);
 // The covered west ropewalk faces the row of former sail lofts. A
 // different uphill service street joins the pump house above the tanks.
 float braid17=texture2D(grain,u17*.0022).r-.49;
 float west17=abs(u17.x+106.82+.042*u17.y-1.91*cos(.074*u17.y))+max(0.,abs(u17.y-18.)-36.77);
 float upper17=abs(u17.x+133.37+3.31*cos(u17.y*.066)+13.*smoothstep(42.,85.,-u17.y))+max(0.,abs(u17.y+25.)-80.04);
 float back17=abs(u17.y+107.8+6.88*cos(.032*u17.x+1.1))+max(0.,abs(u17.x+5.)-147.);
 float join17=3.72*abs(u17.y+1.-.019*(u17.x+119.))+max(0.,abs(u17.x+115.)-20.);
 float garden17=abs(u17.x+155.238-2.69*cos(.036*u17.y))+max(0.,abs(u17.y-3.)-50.09);
 float street17=min(garden17,min(back17,min(upper17,min(west17,join17))));
 float road17=1.-smoothstep(3.51,4.73,street17+.91*braid17+.409*(d-.47));
 float row17=1.-smoothstep(4.96,12.37,street17+3.34*braid17);
 float crumb17=texture2D(plate47,u17*.213).b-.53;
 float grit17=.137*braid17+.243*(d-.5)+.397*crumb17;
 float set17=1.-smoothstep(.011,.067+blur17,abs(fract(3.3*street17)-.5));
 float verge17=1.-smoothstep(.063,.49+blur17,abs(street17-3.64));
 vec3 dust17=vec3(.296,.203,.109)*(.932+grit17-.249*set17-.284*verge17);
 vec3 bank17=mix(vec3(.049,.109,.042),vec3(.254,.257,.097),clamp(.56+grit17+1.19*braid17,0.,1.));
 float wall17=1.-smoothstep(.61,.898,abs(planeN52.y)+.39*braid17+.49*crumb17);
 bank17=mix(bank17,vec3(.319,.214,.132)*(.955+grit17),wall17*.87);
 float westFoot17=smoothstep(92.,133.,-u17.x+11.6*braid17)*(1.-smoothstep(151.,191.,-u17.x))*smoothstep(-91.,-72.,u17.y)*(1.-smoothstep(48.,66.,u17.y));
 vec3 sub17=mix(diffuseColor.rgb,bank17,.79*max(.85*row17,westFoot17));
 diffuseColor.rgb=mix(sub17,dust17,.911*road17);
}
if(earth.y > -2.6 && earth.y < 21. && p.y > 5135. && p.y < 6615. && p.x > 3860. && p.x < 6200.){
 vec2 apron52=p-vec2(4020.,6250.);
 if(abs(apron52.x)<137. && abs(apron52.y+8.)<80.){
  vec2 q=apron52;
  float shore=smoothstep(-2.55,.28,earth.y);
  float useYard=shore*(1.-smoothstep(.76,1.,max(abs(q.x)/137.,abs(q.y+8.)/80.)+.102*(d-.5)));
  float aggregate=texture2D(grain,vec2(q.x*.41,q.y*.178)).r;
  float dust=.83+.48*(d-.3)+.34*(aggregate-.5);
  float rw=abs(abs(q.x)-8.);
  float joints=max(.017,min(.35,fwidth(q.x)+fwidth(q.y)));
  float chamfer=1.-smoothstep(.009,.036+joints,min(abs(fract(q.x*.25+.5)-.5)*4.,abs(fract((q.y-2.)*.2+.5)-.5)*5.));
  float yard=smoothstep(10.8,12.5,abs(q.x)+.32*aggregate);
  vec2 blocks=vec2(q.x*.98,q.y*2.12);
  blocks.x+=.5*mod(floor(blocks.y),2.);
  vec2 mortar=abs(fract(blocks+.5)-.5)*vec2(1.02,.472);
  float setts=1.-smoothstep(.002,.023+joints,min(mortar.x,mortar.y));
  float bite=1.-smoothstep(.111,.341,joints);
  float shift=fract(sin(dot(floor((q-vec2(0.,2.))*vec2(.25,.2)),vec2(2.58,7.37)))*33.61);
  vec3 slip=vec3(.257,.237,.203)*(dust+.21*(shift-.5)-.46*chamfer*bite);
  vec3 stone=vec3(.185,.151,.132)*(dust-.41*setts*bite);
  float oil=smoothstep(.44,.78,.6*aggregate+.4*d);
  float salt=1.-smoothstep(.4,1.1,abs(earth.y-1.47+.82*(aggregate-.5)));
  float tide=1.-smoothstep(.26,3.9,earth.y+(d-.43)*1.52);
  float dark=1.-smoothstep(.12,.79,abs(abs(q.x)-3.83)+(d-.5)*.86);
  vec3 apron=mix(slip,stone,.81*yard);
  apron*=1.-.32*tide-.249*dark-.29*oil;
  apron=mix(apron,vec3(.367,.348,.292),salt*(.069+.47*oil));
  float ballast=1.-smoothstep(.89,1.88,rw+.63*(aggregate-.5));
  apron=mix(apron,vec3(.113,.086,.072)*(.25+1.52*d+.43*aggregate),ballast*.84);
  apron=mix(apron,vec3(.195,.075,.023)*dust,(1.-smoothstep(.14,.69,rw+.33*(d-.5)))*.55);
  float worn=1.-smoothstep(.048,.088+joints,abs(abs(q.x)-11.12));
  float paint=worn*(.38+.58*smoothstep(.23,.67,aggregate))*(1.-smoothstep(17.7,30.,q.y))*smoothstep(-34.,-28.,q.y);
  apron=mix(apron,vec3(.645,.431,.135),paint*.71*bite);
  // The sleepers are laid on clinker. Lime weeps down to the rail
  // mouths while wheel pairs wear an arc to the dispatcher's steps.
  vec2 slab17=(q-vec2(2.47,2.))/4.;
  vec2 tile17=floor(slab17);
  float cast17=fract(sin(dot(tile17,vec2(67.183,7.831)))*577.21);
  float pore17=texture2D(plate47,q*.371+aggregate*.003).b-.521;
  float run17=texture2D(grain,q*vec2(.067,.008)).r-.5;
  float soot17=texture2D(grain,q*vec2(.0071,.011)).r-.5;
  vec2 joint17=abs(fract(slab17)-.5)*4.;
  float chip17=1.-smoothstep(.052,.167+joints,min(joint17.x,joint17.y)+.086*pore17+.136*run17);
  float rust17=1.-smoothstep(.97,2.83,rw+.85*run17+1.27*soot17+.56*pore17);
  float pad17=1.-smoothstep(.67,1.12,abs(q.x+.7)*.061+max(0.,abs(q.y-5.)-30.)*.131);
  float oil17=smoothstep(.069,.471,.79*soot17+.51*run17+.54*pore17)*pad17;
  float seep17=smoothstep(.17,.57,-.43*run17+.49*soot17+.81*pore17-.18*rain);
  vec3 castWet17=vec3(.098,.086,.059)*(.93+.42*pore17);
  apron*=1.+.178*(cast17-.5)*(1.-yard)+.216*run17+.338*pore17;
  apron=mix(apron,vec3(.186,.068,.024),rust17*(.288+.281*run17+.16*soot17));
  apron=mix(apron,castWet17,oil17*.73);
  apron=mix(apron,vec3(.432,.376,.297),seep17*.46);
  apron*=1.-.321*chip17*bite*(1.-yard)-.13*rain;
  // Narrow fissures end within a pour, away from the grain of the setts.
  float split17=abs(slab17.x-floor(slab17.x)-.16-.447*fract(slab17.y)-.102*sin(3.81*q.y+tile17.y)-.068*run17-.043*pore17);
  float tear17=(1.-smoothstep(.001,.005+.13*joints,split17))*smoothstep(.561,.891,cast17)*smoothstep(.163,.529,fract(slab17.y)+.23*run17);
  float haul17=length((q-vec2(-37.,-4.))*vec2(.891,1.027));
  float wheels17=abs(abs(haul17-33.1)-.773);
  float mark17=(1.-smoothstep(.059,.227+joints,wheels17+.11*run17+.121*pore17))*smoothstep(-58.,-43.,q.x)*smoothstep(-11.,-3.,q.y);
  float patched17=smoothstep(.14,.54,.74*d+.347*pore17+.432*run17);
  apron*=1.-.523*tear17*bite*(1.-yard)-.251*mark17*(.51+.49*patched17);
  float cross17=abs(q.y-28.8+.021*(q.x+38.))+max(0.,abs(q.x+47.)-21.6);
  float edge17=1.-smoothstep(.021,.07+joints,abs(cross17-1.45));
  float center17=1.-smoothstep(.09,.25+joints,abs(fract(q.x/2.2)-.5));
  float stencil17=max(edge17*.8,center17*(1.-smoothstep(.49,.56+joints,cross17)));
  float chevron17=abs(fract((q.x-.799*q.y)/1.51)-.5);
  float signal17=(1.-smoothstep(.12,.18+joints,chevron17))*(1.-smoothstep(.32,.42+joints,abs(abs(q.x)-5.82)+max(0.,abs(q.y-5.)-10.71)));
  apron=mix(apron,vec3(.59,.373,.067),max(stencil17*.62,signal17*.81)*patched17*bite);
  diffuseColor.rgb=mix(diffuseColor.rgb,apron,useYard*.876);
 }else if(abs(p.x-6090.)<67. && abs(p.y-5230.+16.)<63.){
  vec2 q=p-vec2(6090.,5230.);
  vec2 court=q-vec2(2.,-32.);
  float r=length(court);
  float w=max(.009,min(.26,fwidth(q.x)+fwidth(q.y)));
  float road=abs(q.x-2.*(1.-smoothstep(-43.,-5.,q.y)));
  float band=(1.-smoothstep(7.02,7.45,road+.22*d))*smoothstep(-52.,-50.7,q.y)*(1.-smoothstep(7.,12.,q.y));
  float forecourt=(1.-smoothstep(15.1,15.46,abs(court.x)+.29*d))*smoothstep(-52.,-50.8,q.y)*(1.-smoothstep(-24.,-20.,q.y));
  float laid=max(max(forecourt,band),1.-smoothstep(11.32,11.56,r));
  float ashlar=texture2D(grain,q*vec2(.64,.46)).r;
  // Warm shell limestone and a staggered threshold are set in a
  // broad walk. Mortar width follows the actual camera footprint.
  float pore19=texture2D(plate47,q*.263).b-.528;
  float flake19=texture2D(grain,q*vec2(.022,.043)).r-.5;
  float weather19=texture2D(grain,q*vec2(.0028,.0051)).r-.5;
  vec2 set19=mat2(.9932,.116,-.116,.9932)*q*vec2(.937,2.322);
  float linen19=fract(sin(floor(set19.y)*52.57)*413.41);
  set19.x+=linen19*2.49;
  vec2 join19=abs(fract(set19+.003*flake19)-.5);
  float pair19=fract(sin(dot(floor(set19),vec2(53.516,11.771)))*717.92);
  float chip19=.013*flake19+.018*pore19;
  float lime19=1.-smoothstep(.002,.024+w,min(join19.x,join19.y*.431)+chip19);
  float angle19=atan(court.y,court.x+.0001);
  float ring19=floor(r*2.51);
  float fan19=abs(fract(angle19*(floor(2.4*ring19)+6.)*.159155+.5*mod(ring19,2.))-.5);
  float vault19=min(abs(fract(r*2.51)-.5),fan19);
  float arc19=1.-smoothstep(.001,.044+1.37*w,vault19+chip19);
  float piazza19=1.-smoothstep(9.7,9.88,r);
  float seam=mix(lime19,arc19,piazza19);
  vec3 ground=mix(vec3(.369,.273,.178),vec3(.782,.632,.409),clamp(.463+.343*pair19+.161*weather19+.138*flake19,0.,1.));
  ground=mix(ground,vec3(.702,.501,.297)*(.98+.214*flake19),piazza19*.59);
  float sharp=1.-smoothstep(.083,.241,w);
  float ring=min(abs(r-8.8),min(abs(r-9.57),abs(r-10.98)));
  float rim=min(ring,abs(road-6.66)+8.*(1.-smoothstep(-23.,-20.,q.y)));
  float edging=1.-smoothstep(.128,.148+w,rim);
  ground=mix(ground,vec3(.201,.102,.068),edging*.86);
  vec2 delta=abs(court);
  float star=min(max(delta.x,delta.y)*.194+min(delta.x,delta.y),max(delta.x+delta.y,abs(delta.x-delta.y))*.196+abs(delta.x-delta.y));
  float tip=1.-smoothstep(1.23,1.33+w,star);
  ground=mix(ground,mix(vec3(.133,.169,.149),vec3(.711,.456,.218),step(0.,court.x*court.y*(delta.x-delta.y))),tip);
  // Two serpentine bands lead inland from the ferry. Small rosettes
  // and the copper-green compass belong to the hotel forecourt.
  float track19=q.x-2.+2.72*sin(.167*q.y+1.79)*smoothstep(-31.,-14.,q.y);
  float inlay19=abs(abs(track19)-2.862);
  float drift19=max(0.,abs(q.y+13.7)-9.27);
  float lane19=1.-smoothstep(.317,.37+w,inlay19+2.*drift19);
  float fillet19=1.-smoothstep(.011,.037+w,abs(inlay19-.233));
  float kite19=abs(fract((q.y+.13*track19)*1.43)-.5);
  float petal19=1.-smoothstep(.132,.173+w,kite19*.631+inlay19);
  vec3 band19=mix(vec3(.064,.128,.112),vec3(.623,.393,.153),max(petal19,fillet19));
  ground=mix(ground,band19,lane19*.813*sharp);
  float cut19=abs(mod(angle19+.392699,.785398)-.392699);
  float spoke19=1.-smoothstep(.132,.148+.17*w,cut19+.036*max(0.,r-1.46));
  float wheel19=spoke19*(1.-smoothstep(4.37,4.62,r))*sharp;
  ground=mix(ground,vec3(.132,.193,.151),.74*wheel19);
  ground*=.968+.468*(d-.46)+.319*(ashlar-.47)-.383*seam*sharp+.317*pore19+.198*flake19+.253*weather19;
  float grime19=.88*smoothstep(.381,.831,abs(q.x-1.81)/13.+.34*weather19+.21*flake19)*smoothstep(.05,.37,weather19+.43*flake19+.37*pore19);
  ground=mix(ground,vec3(.211,.195,.087)*(.92+.53*flake19),grime19);
  ground*=1.-.16*rain;
  diffuseColor.rgb=mix(diffuseColor.rgb,ground,laid*.893);
 }
}
// Do not run the freighter's service apron over either headland.
// Wind-scoured outcrops meet foliage and wet sandstone on the rims.
if(p.x>3831.&&p.x<4209.&&p.y>6280.&&p.y<6397.){
 vec2 bank=p-vec2(4020.,6250.);
 float land=abs(bank.x);
 float streak=texture2D(grain,bank*vec2(.012,.005)).r-.46;
 float sprinkle=texture2D(plate47,bank*.096).r-.5;
 float shoulder=smoothstep(92.,121.,land-11.*streak)*(1.-smoothstep(152.,188.,land));
 float bankCut=smoothstep(31.,56.,bank.y+(bank.x>0.?4.:-13.)+9.*streak)*(1.-smoothstep(116.,145.,bank.y));
 float edge=smoothstep(-1.1,1.74,earth.y)*shoulder*bankCut;
 float stone=1.-smoothstep(.558,.898,abs(planeN52.y)+.238*streak+.212*sprinkle);
 float wetting=1.-smoothstep(1.71,4.13,earth.y-2.69*streak);
 vec3 slope=mix(vec3(.054,.092,.031),vec3(.243,.241,.073),clamp(.435+1.04*streak+.329*(d-.41)+.724*sprinkle,0.,1.));
 slope=mix(slope,vec3(.286,.203,.131)*(.94+.63*sprinkle),stone);
 slope=mix(slope,vec3(.091,.073,.058),wetting*.81);
 diffuseColor.rgb=mix(diffuseColor.rgb,slope,.911*edge);
}
`
