import {wicket52,lane52,bell52,trailTerm52} from './west52-lines.mjs.js'
// The coastal low road is revealed by the same 8 m relief and tide as
// navigation. No paint over the top of the water or additional lake plane.
// Scoped inside world.ground, with the existing repeatable grain texture.
export const westGround52=`
 if (abs(p.x-2160.)<504. && abs(p.y-4680.)<504.) {
  vec2 q=p-vec2(2160.,4680.);
  float edge=1.-smoothstep(205.,483.,length(q*vec2(1.08,.96)));
  float strata=texture2D(grain,q*.000423).r;
  float mottle=texture2D(grain,q*.00324).r;
  float shell=texture2D(grain,q*.115).r;
  float weather=.65*d+.35*mottle;
  float delta=(strata-.5)*4.7+(mottle-.5)*1.3+(d-.5)*1.6;
  vec3 meadow=mix(vec3(.077,.143,.058),vec3(.303,.332,.121),smoothstep(.16,.91,strata*.61+mottle*.39));
  meadow=mix(meadow,vec3(.119,.158,.073),.38*(1.-smoothstep(3.,11.,earth.y)));
  // The meadow has bands of pale seed heads on the bank and dark,
  // saturated swales. The alignment follows the retreating salt water.
  vec2 field52=vec2(.682*q.x+.732*q.y,-.732*q.x+.682*q.y);
  // Avoid parallel zebra bands in the meadow seen from the castle.
  field52+=vec2(2.1*strata,.38*mottle);
  float grass52=texture2D(grain,field52*vec2(.003,.004)).r;
  float root52=texture2D(grain,field52*vec2(.137,.387)).r;
  float dry52=smoothstep(.338,.729,.21*grass52+.18*mottle+.54*strata+.07*shell);
  vec3 dune52=mix(vec3(.036,.094,.055),vec3(.164,.274,.091),dry52);
  float saltHay52=smoothstep(.417,.769,.514*root52+.31*grass52+.176*strata);
  dune52+=vec3(.037,.025,.014)*saltHay52;
  dune52*=.812+.199*grass52+.136*root52+.125*(d-.41);
  float park52=1.-smoothstep(112.,236.,length(q*vec2(.916,1.37)));
  meadow=mix(meadow,dune52,park52*(.72+.26*smoothstep(1.956,5.27,earth.y)));
  vec2 w=q+vec2(.4,.7)*delta;
  float range52=length(q);
  float road=length(w-vec2(.2747,.9615)*max(0.,dot(w,vec2(.2747,.9615))));
  road=min(road,length(w-vec2(.8897,-.4568)*max(0.,dot(w,vec2(.8897,-.4568)))));
  road=min(road,length(w-vec2(.3764,-.9265)*max(0.,dot(w,vec2(.3764,-.9265)))));
  vec2 boots52=q+vec2(.289,.433)*delta;
  float pathSq52=130.;
  if(q.x>-35.&&q.x<10.&&q.y> -7.&&q.y<38.){
   ${trailTerm52(wicket52)}
  }
  if(q.x> -99.&&q.x<7.&&q.y> -45.&&q.y<6.){
   ${trailTerm52(lane52)}
  }
  float step52=sqrt(pathSq52);
  float bend=.51+sin(.077*q.x+.03*q.y)*.37;
  float pressed=1.-smoothstep(.81,3.17,min(road*.781,step52)+delta*.22);
  float hollow=1.-smoothstep(.32,1.28,abs(road-1.06));
  float sward=max(pressed,.731*(1.-smoothstep(3.1,9.21,range52+delta)));
  vec3 sand=mix(vec3(.227,.153,.082),vec3(.477,.36,.205),.22+.31*weather+.21*bend);
  float ridge52=abs(step52-.83);
  float ruts52=1.-smoothstep(.061,.377,ridge52+.087*delta);
  float grit52=.386*mottle+.412*shell+.202*root52;
  sand*=.774+.438*grit52-.096*ruts52;
  sand=mix(sand,vec3(.192,.156,.109),.71*smoothstep(12.,28.,-q.y));
  meadow=mix(meadow,sand,sward*(.63+.175*hollow+.17*mottle));
  meadow*=1.-.144*(1.-smoothstep(.03,.692,abs(step52-2.16)+.252*delta));
  float salt=earth.y+.25*delta;
  vec3 mud=mix(vec3(.139,.097,.071),vec3(.342,.264,.136),smoothstep(.3,3.86,salt));
  float furrow=sin(dot(q,vec2(.661,-.57))+mottle*2.+strata*4.);
  mud*=.91+.106*furrow+.104*shell;
  // Iron ochre, washed gravel, and an older dark wrack line. The most
  // recent band is dark on the falling tide until the sand dries again.
  float height52=earth.y+.084*(mottle-.5)+.13*(d-.5);
  float tide52=westTide52*(1.-smoothstep(.95,1.83,length((q+vec2(92.,-29.))/vec2(64.,46.))));
  float wetter=1.-smoothstep(.018,.55,height52-tide52);
  float brackish=1.-smoothstep(.085,.377,abs(height52-.995));
  mud=mix(mud,vec3(.105,.101,.057),brackish*(.39+.461*mottle));
  mud=mix(mud,vec3(.056,.092,.083),.46*wetter);
  mud+=vec3(.037,.048,.05)*shell*wetter;
  float rim=1.-smoothstep(.017,.111,abs(height52-tide52-.049));
  mud+=vec3(.097,.121,.116)*rim*(.51+.51*shell);
  float lane=length(q-vec2(-52.,32.)-vec2(-.7071)*clamp(dot(q-vec2(-52.,32.),vec2(-.7071)),0.,56.57));
  float shelf=(1.-smoothstep(1.66,4.93,lane+.377*delta))*smoothstep(.13,.372,height52-tide52);
  vec3 shellbar=mix(vec3(.277,.214,.166),vec3(.711,.65,.486),smoothstep(.55,.88,shell));
  mud=mix(mud,shellbar,shelf);
  vec3 coast=mix(mud,meadow,smoothstep(1.16,4.36,salt+.93*(mottle-.5)));
  coast*=.468+.806*weather+.205*shell;
  diffuseColor.rgb=mix(diffuseColor.rgb,coast,.965*edge);
 }
 if (abs(p.x-7540.)<713. && abs(p.y-2160.)<687.) {
  vec2 q=p-vec2(7660.,2110.);
  float envelope=length((q+vec2(103.,-56.))*vec2(1.,1.07));
  float wind=texture2D(grain,q*.000283).r;
  float grit=texture2D(grain,q*.0218).r;
  float crack=texture2D(grain,q*.00216).r;
  float edge=1.-smoothstep(333.,659.,envelope+61.*(wind-.5));
  float laneNoise=1.65*(d-.5)+1.48*(grit-.5)+2.81*(crack-.5);
  float strata=earth.y+.571*laneNoise;
  float fold=sin(.227*q.x+.765*q.y-.261*strata+wind*2.37+crack*1.547);
  vec3 stone=mix(vec3(.091,.103,.118),vec3(.283,.273,.225),.216+.484*crack+.152*fold);
  float headland52=1.-smoothstep(131.,236.,length(q*vec2(.891,1.137)));
  vec3 oldStone52=stone;
  vec3 saddle52=mix(vec3(.054,.116,.073),vec3(.256,.32,.116),smoothstep(.249,.842,.52*wind+.33*crack+.15*d));
  // Grey-green bog moss with cold, fractured beds rather than the
  // ochre meadow of the estuary. Wet rock is exposed on the steep side.
  vec2 rake52=vec2(q.x*.912+q.y*.411,q.y*.912-q.x*.411);
  float streak52=texture2D(grain,rake52*vec2(.017,.051)+vec2(.03*wind,.077*crack)).r;
  float fleck52=texture2D(grain,rake52*vec2(.144,.33)).r;
  float bog52=.327*wind+.324*crack+.216*streak52+.133*d;
  vec3 upland=mix(vec3(.036,.081,.065),vec3(.174,.211,.095),smoothstep(.353,.676,bog52));
  stone=mix(stone,vec3(.057,.071,.076),.41*(1.-smoothstep(.16,.521,.47*streak52+.53*fleck52)));
  stone*=.688+.379*streak52+.253*fleck52;
  float moss=smoothstep(.233,.778,grit*.254+wind*.426+crack*.32);
  float foot=length(q-vec2(-49.,12.));
  float level=1.-smoothstep(19.6,39.,foot+2.45*laneNoise);
  float west52geology=max(1.-smoothstep(279.,290.,strata),.71*level);
  float moraine52=1.-smoothstep(31.,147.,length(q));
  float chip52=1.-smoothstep(.163,.421,abs(fold+.11*laneNoise));
  float cut52=smoothstep(.453,.689,bog52+.114*chip52+.23*(grit-.5));
  vec3 base=mix(upland,stone,(1.-.47*moss)*max(west52geology,.773*cut52*moraine52));
  base*=.64+.47*fleck52+.26*streak52-.126*chip52*moraine52;
  base=mix(mix(saddle52,oldStone52,(1.-.58*moss)*west52geology),base,headland52);
  float wet52=1.-smoothstep(.1,3.62,strata-277.);
  base=mix(base,vec3(.065,.105,.105),.57*wet52);
  vec2 cut=q+vec2(.312,.721)*laneNoise;
  float road=length(cut-vec2(-.3328,-.9429)*max(0.,dot(cut,vec2(-.3328,-.9429))));
  road=min(road,length(cut-vec2(.8648,.5021)*max(0.,dot(cut,vec2(.8648,.5021)))));
  road=min(road,length(cut-vec2(-.1909,.9816)*max(0.,dot(cut,vec2(-.1909,.9816)))));
  vec2 boots52=q+vec2(.12,.16)*laneNoise;
  float pathSq52=120.;
  if(q.x>-41.&&q.x<6.&&q.y>-14.&&q.y<20.){
   ${trailTerm52(bell52)}
  }
  float path=sqrt(pathSq52);
  float asphalt=1.-smoothstep(.811,2.86,min(.864*road,path)+laneNoise*.172);
  float worn=max(asphalt,.657*(1.-smoothstep(2.49,8.7,length(q)+laneNoise)));
  vec3 dust=mix(vec3(.083,.076,.063),vec3(.273,.248,.195),.116+.341*d+.227*crack+.264*fleck52);
  dust*=.72+.411*streak52+.163*grit-.11*rain;
  vec3 oldDust52=mix(vec3(.136,.107,.088),vec3(.321,.265,.177),.157+.52*d+.214*crack);
  base=mix(base,mix(oldDust52,dust,headland52),worn*(.78+.153*headland52));
  // The headland terrace is damp, unlike the sun-baked foot of the ridge.
  float damp=1.-smoothstep(4.3,10.5,length((q-vec2(-24.37,5.267))*vec2(.87,1.37))+laneNoise);
  base=mix(base,stone*.623+.097*vec3(.115,.226,.165),.77*damp);
  base*=.531+.511*d+.34*grit+.153*crack;
  diffuseColor.rgb=mix(diffuseColor.rgb,base,.955*edge);
 }
`
