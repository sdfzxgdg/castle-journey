import {aeolian52} from './high52-grit.mjs.js'
import {cliffBed52} from './ore52-bedding.mjs.js'
import {packedSnow52} from './snow52-tracks.mjs.js'
// North wind corridor. Main high banks, alluvium, narrow gravel braids
// and the kiosk trail read at different distances. The trough follows
// the two bearings out of the dry riverbed; there is no raised road.
export const passGround52=`
 if(abs(p.x-7140.)<534.&&abs(p.y-1130.)<502.){
  vec2 q=p-vec2(7140.,1130.);
  float weather52=texture2D(grain,q*.00053).r;
  float grit52=texture2D(grain,q*.052).r;
  float fold52=texture2D(grain,q*.00381+.0017*weather52).r;
  vec2 axis52=mix(vec2(.879293,.476283),vec2(.682318,.731055),smoothstep(-7.,9.,q.x));
  float k52=dot(q,axis52);
  float t52=dot(q,vec2(-axis52.y,axis52.x));
  float drift52=.54*grit52+.273*fold52+.187*d;
  float scour52=texture2D(grain,vec2(k52*.0027,t52*.01281)+vec2(.0012*weather52,.0037*fold52)).r;
  float shift52=5.44*sin(k52*.038+weather52)+2.67*cos(k52*.079+fold52*1.8)+8.6*(weather52-.5);
  float vary52=1.37*(d-.5)+3.713*(fold52-.5)+1.43*(grit52-.5);
  float bank52=abs(t52-shift52)+vary52;
  float river52=1.-smoothstep(12.8,31.82,bank52+4.43*(weather52-.5));
  float inside52=t52-shift52+.6*vary52;
  float low52=abs(inside52-4.33*sin(k52*.093+.92*fold52));
  float branch52=abs(inside52*.93+9.23*sin(k52*.061+.6)+2.77*cos(k52*.147));
  float stream52=min(low52,branch52)+.83*vary52+1.93*(scour52-.5);
  float braid52=1.-smoothstep(.64,4.63,stream52);
  float bankRim52=1.-smoothstep(.286,2.272,abs(stream52-3.97));
  float sandFan52=smoothstep(.298,.721,.437*scour52+.316*weather52+.371*grit52);
  vec3 earth52=mix(vec3(.213,.085,.044),vec3(.558,.293,.146),drift52);
  vec3 sand52=mix(vec3(.376,.177,.079),vec3(.761,.539,.295),.61*weather52+.39*grit52);
  float dry52=1.-smoothstep(-2.,16.,earth.y-260.+3.1*fold52);
  vec3 rim52=mix(earth52,sand52,.214+.473*dry52);
  vec3 rut52=mix(vec3(.128,.073,.046),vec3(.494,.331,.208),.084+.614*sandFan52+.153*d);
  vec3 bed52=mix(mix(sand52,rut52,.131+.797*braid52),vec3(.717,.509,.282),bankRim52*(.24+.36*scour52));
  vec2 turn52=q-vec2(0.,29.);
  float camp52=1.-smoothstep(1.27,6.1,abs(q.x)+.57*vary52);
  float chart52=1.-smoothstep(8.,17.,length(turn52*vec2(.71,1.07))+.814*vary52);
  float toe52=camp52*smoothstep(-3.,4.,q.y)*(1.-smoothstep(27.,34.,q.y));
  float bankToe52=abs(bank52-19.-5.*weather52);
  bed52=mix(bed52,rut52,.397*(1.-smoothstep(1.,5.1,bankToe52+vary52)));
  vec3 shade52=mix(rim52,bed52,river52);
  shade52=mix(shade52,sand52*.643,.649*max(chart52,toe52));
  shade52*=.378+.691*d+.358*grit52+.105*fold52+.147*scour52;
  float span52=1.-smoothstep(264.,486.,length(q*vec2(.974,1.09))+39.*(weather52-.5));
  diffuseColor.rgb=mix(diffuseColor.rgb,shade52,span52*.948);
 }
`

// Last local pass over the normal high-altitude snowfall in weathering.
// Terrain, ice at the exposed cuts and refrozen snow on packed routes
// share the existing maps; wind scallops are not a screen-space effect.
export const snowGround52=`
 {
  vec2 q=st47.xz-vec2(3820.,3130.);
  if(abs(q.x)<457.&&abs(q.y+39.)<526.){
   vec2 wind=mat2(.875,-.484,.484,.875)*q;
   float w=texture2D(plate47,q*.0058).b;
   vec4 ridge52=texture2D(plate47,vec2(wind.x*.038,wind.y*.137)+vec2(.236*w,.311*a47.a));
   vec4 salt52=texture2D(rock47,vec2(.027*q.x-.033*q.y,.086*st47.y+.052*w));
   float wide52=.52*w+.23*m47.b+.25*ridge52.b;
   float grade52=nn47.y+.26*(salt52.b-.55)+.24*(b47.b-.5)+.31*(wide52-.5);
   float wind52=smoothstep(.429,.842,grade52);
   float track52=abs(q.y<0.?dot(q,vec2(.970143,-.242536)):dot(q,vec2(.789352,-.613941)));
   float gust52=.46*(b47.a-.5)+.29*(ridge52.a-.5)+.217*(w-.5);
   float duo52=1.-smoothstep(.144,.487,abs(track52-1.373)+gust52*.44);
   float used52=1.-smoothstep(1.81,5.29,track52+gust52*1.921);
   float foot52=length(q-vec2(.6690,-.7433)*clamp(dot(q,vec2(.6690,-.7433)),0.,13.45));
   vec2 g52=q-vec2(9.,-10.);
   foot52=min(foot52,length(g52-vec2(-.5539,-.8326)*clamp(dot(g52,vec2(-.5539,-.8326)),0.,12.019)));
   vec2 gallery52=q-vec2(2.344,-20.);
   foot52=min(foot52,length(gallery52+vec2(0.,clamp(-gallery52.y,0.,13.46))));
   float boots52=1.-smoothstep(.58,2.24,foot52+.754*gust52);
   float platform52=1.-smoothstep(4.3,9.6,length((q-vec2(4.,-33.))*vec2(1.,.71))+gust52);
   float churn52=max(boots52,.527*platform52);
   float deposits52=.53*ridge52.b+.47*a47.a;
   vec3 powder52=mix(vec3(.318,.428,.557),vec3(.897,.928,.982),smoothstep(.194,.799,wide52+.123*(deposits52-.5)));
   float glaze52=.36+.344*wide52+.246*micro47.a;
   vec3 firn52=mix(vec3(.151,.212,.269),vec3(.517,.629,.701),glaze52);
   vec3 packed52=mix(powder52,firn52,.678*used52+.207*duo52);
   packed52=mix(packed52,vec3(.296,.269,.226)*(.53+a47.b),churn52*(.549+.28*b47.a));
   float shade52=.25+.393*salt52.b+.253*wide52+.139*ridge52.a;
   vec3 slate52=mix(vec3(.074,.073,.088),vec3(.204,.244,.296),shade52);
   vec3 power52=mix(slate52,packed52,wind52);
   float lip52=smoothstep(.589,.78,ridge52.b)*smoothstep(.466,.853,nn47.y);
   power52*=.769+.24*b47.b+.138*micro47.b+.099*lip52;
   float region52=1.-smoothstep(201.,427.,length((q+vec2(0.,39.))*vec2(1.,.893))+34.*(wide52-.5));
   ${packedSnow52}
   diffuseColor.rgb=mix(diffuseColor.rgb,power52,region52*.957);
   relief47=mix(relief47,.322*relief47+.587*(ridge52.rg-.5)+.364*(salt52.rg-.5),region52*.783);
  }
  ${cliffBed52}
  vec2 arid52=st47.xz-vec2(7140.,1130.);
  if(abs(arid52.x)<584.&&abs(arid52.y)<583.){
   float aeNear=(1.-smoothstep(12.,65.,distance(st47,cameraPosition)))*smoothstep(.769,.947,nn47.y);
   if(aeNear>.001&&st47.y<280.){
    vec2 aeRun=mat2(.826,-.564,.564,.826)*arid52;
    vec4 aeLens=texture2D(plate47,aeRun*vec2(.124,.349)+.069*b47.gb);
    vec4 aePebble=texture2D(rock47,aeRun*.728+.023*aeLens.gb);
    float aeStreak=smoothstep(.358,.697,.414*aeLens.b+.586*a47.b);
    float aeChips=(1.-smoothstep(.213,.438,aePebble.b))*aeStreak;
    float aeSand=1.+.712*(aeLens.b-.526)+.713*(aePebble.b-.529)-.286*aeChips;
    diffuseColor.rgb*=mix(1.,aeSand,aeNear);
    relief47+=aeNear*(.432*(aeLens.rg-.5)+.514*(aePebble.rg-.5));
   }
   float aeGrade=1.-smoothstep(.515,.953,nn47.y);
   float aeMount=smoothstep(11.,66.,st47.y-260.);
   float aeZone=1.-smoothstep(323.,573.,length(arid52));
   float aeCover=aeZone*max(aeGrade,.882*aeMount);
   if(aeCover>.003){
    ${aeolian52}
    diffuseColor.rgb=mix(diffuseColor.rgb,aeColor*(1.+.12*aeMount),aeCover*.997);
    relief47=mix(relief47,aeRelief,aeCover);
   }
  }

 }
`
