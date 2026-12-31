// Foreground footpaths and deposits follow the shared collision field.
// Pigment is before the world-space microrelief and moving shadows.
import {airfield52Ground} from './airfield52-ground.mjs.js'
import {chalkLane} from './homestead.mjs.js'
export const alpineSurface=`
{
 vec2 pastureSite=p-vec2(1500.,6530.);
 if(abs(pastureSite.x-305.)<1193.&&abs(pastureSite.y+127.)<1008.&&earth.y>0.){
  vec2 local52=pastureSite;
  float meadowSlope52=texture2D(grain,p*.000136).r;
  float strataG=.47*texture2D(grain,p*.001017).r+.35*texture2D(grain,p*.00041).r+.18*meadowSlope52;
  float veinG=texture2D(grain,p*.0143+vec2(.0031*strataG,-.0018*strataG)).r;
  float gravelG=texture2D(grain,p*.514).r;
  float hG=earth.y;
  float weightG=smoothstep(3.,39.,hG)*(1.-smoothstep(700.,951.,abs(local52.y+127.)))*(1.-smoothstep(859.,1120.,abs(local52.x-305.)));
  vec3 nG=normalize(cross(dFdx(earth),dFdy(earth)));
  float faceG=1.-abs(nG.y);
  float skyG=smoothstep(163.,192.,hG+31.*strataG-16.);
  float benchG=earth.y*.237-p.x*.033+p.y*.046+veinG*1.15;
  float bandsG=.5+.24*sin(benchG)+.15*sin(benchG*2.73+strataG)+.11*sin(benchG*5.7);
  float stoneG=smoothstep(.104,.31,faceG+skyG*.192+.066*(veinG-.45)+.037*(strataG-.5));
  float snowG=smoothstep(159.,192.,hG+(strataG-.5)*52.-38.*faceG+29.*(veinG-.53));
  float grassG=smoothstep(.193,.893,strataG*.438+veinG*.196+d*.286+.071*meadowSlope52);
  vec3 hayG=mix(vec3(.051,.115,.038),vec3(.269,.318,.065),grassG);
  hayG=mix(hayG,vec3(.407,.365,.111),smoothstep(.494,.765,strataG*.651+d*.179+meadowSlope52*.17)*.68);
  hayG*=.84+.25*gravelG+.115*bandsG;
  vec3 stoneRGB=mix(vec3(.087,.104,.102),vec3(.36,.34,.294),.43*strataG+.41*bandsG+.17*veinG);
  stoneRGB*=.69+.63*d;
  vec3 chalkG=mix(vec3(.446,.523,.585),vec3(.819,.86,.81),strataG);
  vec3 slopeG=mix(mix(hayG,stoneRGB,stoneG),chalkG,snowG);
  float taper=(1.-smoothstep(5.,45.,length(p-vec2(1380.,6310.))))*(1.-smoothstep(57.,68.,hG));
  float tuft=(1.-smoothstep(.66,.74,texture2D(grain,p*.037).r))*.065;
  float dryG=clamp((.839+stoneG*.31+tuft)*weightG*(1.-taper),0.,1.);
  float talus52=smoothstep(.12,.34,faceG)*smoothstep(81.,168.,hG);
  slopeG=mix(slopeG,vec3(.059,.106,.047),smoothstep(.46,.67,veinG-.12*talus52)*(1.-snowG)*.4);
  diffuseColor.rgb=mix(diffuseColor.rgb,slopeG,dryG);
  if(length(vec2(local52.x*.46,local52.y))<371.){
   float way52=local52.y+local52.x*.27083333-(.54+3.26*smoothstep(24.,48.,abs(local52.x)))*sin(local52.x*.096)*sin(local52.x*.052+.22)-7.*sin(local52.x*.037)*smoothstep(60.,130.,local52.x);
   float fork52=local52.x-.666667*local52.y+3.1*sin(local52.y*.099);
   float side52=abs(fork52)*.831;
   float g52=min(length(vec2(way52,max(max(-local52.x-115.,local52.x-481.),0.))),length(vec2(side52,max(max(-local52.y-104.,local52.y-2.),0.))));
   // Two shallow wheel ruts with tufts surviving in the middle. No
   // parallel decal mesh, even where the carriage path crosses the ridge.
   float erode=.39*(gravelG-.51)+.86*(d-.51)+.32*(veinG-.40);
   float pathsG=1.-smoothstep(.785+erode,1.588+erode,g52);
   float pastureG=smoothstep(.47,.746,veinG*.42+d*.34+.303*strataG+sin(way52*.4+strataG)*.074);
   float windrow52=.54+.39*sin(dot(local52,vec2(.037,.239))+veinG*2.41+4.1*strataG)+.101*sin(dot(local52,vec2(.547,.154))+d*3.4);
   vec3 folds52=mix(vec3(.034,.098,.037),vec3(.323,.299,.077),pastureG);
   float low52=1.-smoothstep(96.,135.,hG);
   diffuseColor.rgb=mix(diffuseColor.rgb,folds52*(.77+.19*windrow52+.26*gravelG),.44*low52);
   float rutG=1.-smoothstep(.083,.327,abs(g52-.747+.191*(gravelG-.55))+.078*(d-.5));
   vec3 trackG=mix(vec3(.129,.079,.033),vec3(.571,.435,.281),.43*veinG+.36*gravelG+.2*d);
   float broken52=texture2D(grain,p*.093).r;
   trackG*=.726+.427*texture2D(grain,p*1.72).r-.178*rain-.212*rutG+.177*broken52;
   float scree52=smoothstep(.573,.761,.64*gravelG+.28*d+.21*broken52);
   trackG=mix(trackG,vec3(.146,.102,.054),scree52*.49);
   float cloverG=smoothstep(.475,.741,broken52*.46+veinG*.49+.26*d)*(1.-smoothstep(.05,.566,g52));
   float crown114=(1.-smoothstep(.04,.42,g52))*(1.-smoothstep(.55,.76,veinG));
   float spill114=smoothstep(.84,1.34,g52-.46*erode);
   tread114=vec4(1.-smoothstep(1.02,1.65,g52-erode),rutG,spill114,crown114);
   diffuseColor.rgb=mix(diffuseColor.rgb,trackG,pathsG*(.79+.21*rutG)*(1.-cloverG*.84));
  }
  ${chalkLane}
  ${airfield52Ground}
 }
}
`
