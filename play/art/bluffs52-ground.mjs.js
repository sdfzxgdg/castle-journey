import {portGrade52} from './bluffs52-relief.mjs.js'
import {entry52,keeper52,post52,sentry52,home52,worn52} from './bluffs52-plan.mjs.js'
// High ground behind the East Watch. The three worn connections share the
// real positions of the landing, the seaward wall and the open tower door.
export const eastGround52=`
${portGrade52('earth','diffuseColor.rgb','grain')}
 if(abs(p.x-9580.)<481. && abs(p.y-2810.)<354.){
  vec2 q=p-vec2(9580.,2810.);
  float moor=texture2D(grain,q*.00056).r;
  float chalk=texture2D(grain,q*.0271).r;
  vec2 lee=vec2(.941*q.x+.339*q.y,.941*q.y-.339*q.x);
  vec2 saltWarp=vec2((d-moor)*.0041,(moor-.5)*.027+.0123*sin(.063*q.x+.068*q.y));
  float streak=texture2D(grain,vec2(lee.x*.00148,lee.y*.00409)+saltWarp).r;
  float wind52=.31*streak+.47*moor+.22*d;
  float turf52=texture2D(grain,lee*vec2(.013,.094)+saltWarp*.73).r;
  float chip52=texture2D(grain,lee*vec2(.39,.74)).r;
  float edge=1.-smoothstep(179.,371.,length(q*vec2(.872,1.19))+47.*(moor-.5));
  float hue52=smoothstep(.236,.736,wind52+.167*(turf52-.51));
  vec3 sedge=mix(vec3(.032,.081,.047),vec3(.176,.242,.079),hue52);
  float bleach=.52*chalk+.48*streak;
  sedge=mix(sedge,vec3(.343,.303,.116),smoothstep(.587,.772,wind52+.13*bleach+.119*(turf52-.5))*.81);
  // Fescue and bitter salt grass laid over by the same wind as the pines.
  float straw52=smoothstep(.55,.714,.28*chip52+.72*turf52);
  sedge*=.874+.231*turf52+.211*(chip52-.5);
  sedge+=vec3(.052,.038,.023)*straw52;
  float salts=smoothstep(29.,63.,q.y+10.*(wind52-.44));
  float fall=1.-smoothstep(179.,195.,earth.y+(d-.51)*6.8);
  float ledge=sin(earth.y*.777+q.x*.074-q.y*.14+3.47*streak+4.6*moor);
  vec3 face=mix(vec3(.148,.139,.111),vec3(.316,.292,.206),.45+.28*ledge+.21*chalk);
  face=mix(face,vec3(.054,.102,.099),.79*(1.-smoothstep(2.,19.,earth.y+4.*ledge)));
  float variation=.42*(d-.5)+.617*(chalk-.5)+1.81*(streak-.5)+1.77*(moor-.5);
  vec2 w=q+vec2(.53,.81)*variation;
  float ridge=min(length(w-vec2(-.669,-.7433)*max(0.,dot(w,vec2(-.669,-.7433)))),
                   length(w-vec2(-.8829,.4696)*max(0.,dot(w,vec2(-.8829,.4696)))));
  float down=length(w-vec2(-.7071,.7071)*clamp(dot(w,vec2(-.7071,.7071)),0.,53.74));
  vec2 lip=w+vec2(38.,-38.);
  float walk=length(lip-vec2(.9503,-.3113)*clamp(dot(lip,vec2(.9503,-.3113)),0.,92.37));
  float door=length(w-vec2(.9824,.1866)*clamp(dot(w,vec2(.9824,.1866)),0.,51.17));
  float shell52=118.;
  if(q.x>-43.&&q.x<64.&&q.y>1.&&q.y<44.){
   ${worn52([entry52,sentry52,home52],'shell52')}
  }
  if(q.x>37.&&q.x<185.&&q.y>-45.&&q.y<28.){
   ${worn52([keeper52,post52],'shell52')}
  }
  float track52=sqrt(shell52);
  float lane52=min(min(down,walk),min(door,ridge*.71));
  float footprint=min(length(w)-3.73,length(q-vec2(60.,7.))-10.96);
  float street52=smoothstep(51.,64.,q.x);
  lane52=min(lane52,track52*(1.-.209*street52));
  float path52=min(lane52,footprint*.71)+.37*variation+.29*(chip52-.49);
  float step52=1.-smoothstep(.988,2.92,path52);
  float tread52=1.-smoothstep(.018,.416,abs(lane52-.78)+.074*variation);
  float shoulder52=1.-smoothstep(.03,.52,abs(path52-2.1)+.32*(chip52-.53));
  float grit52=.307*moor+.305*chalk+.157*chip52+.231*d;
  vec3 clinker=mix(vec3(.154,.116,.071),vec3(.396,.321,.204),smoothstep(.235,.749,grit52));
  clinker*=1.-.23*rain+.091*tread52-.198*shoulder52;
  vec3 top=mix(sedge,face,salts*.27);
  top=mix(top,clinker,step52*(.843+.15*tread52));
  top*=1.-.19*shoulder52;
  top=mix(top,face,fall);
  top*=.514+.61*d+.299*chalk+.181*streak;
  diffuseColor.rgb=mix(diffuseColor.rgb,top,.951*edge*smoothstep(-1.,.32,earth.y));
 }
`

// Surveyed one-metre cape mesh. The ramp has a wet toe, slip grooves,
// stained slab joints and a worn asphalt return from the spiral road.
export const slipSurface52=`
   vec2 wharf=coast.xz-vec2(8352.,4158.);
   float apron=max(abs(wharf.x)-12.34,abs(wharf.y-3.)-16.6);
   float ramp=(1.-smoothstep(-1.62,.81,apron+1.08*(mids-.5)))*smoothstep(-.23,.84,coast.y);
   vec2 tile=vec2(.233,.307)*wharf;
   tile.x+=.5*mod(floor(tile.y),2.);
   vec2 seam=abs(fract(tile+.5)-.5);
   vec2 aa=max(vec2(.002),fwidth(wharf*vec2(.22,.31)));
   vec2 hairline=1.-smoothstep(vec2(.0012),vec2(.0047)+aa,seam);
   float mortar=max(hairline.x,hairline.y)*(1.-smoothstep(.016,.18,length(aa)));
   float batch52=texture2D(capeGrain,(floor(tile)+vec2(7.46,3.72))*.0371).r;
   vec3 paving=mix(vec3(.197,.166,.12),vec3(.395,.374,.306),.33*batch52+.41*mids+.26*macro);
   float toe=1.-smoothstep(.36,1.65,coast.y+.151*stone);
   float saw52=sin(39.3*wharf.y+.31*stone);
   float grooves=smoothstep(1.,6.,wharf.y)*(1.-smoothstep(.05,.19,fwidth(wharf.y)));
   paving*=.48+.42*mids+.31*close+.28*stone-.28*mortar+.085*grooves*saw52;
   paving=mix(paving,vec3(.062,.091,.078),.58*toe);
   vec2 scaled=vec2(wharf.x+10.28,wharf.y+1.37);
   float join52=length(scaled-vec2(.626,-.7798)*clamp(dot(scaled,vec2(.626,-.7798)),0.,5.89));
   float turn52=1.-smoothstep(1.07,3.85,join52+.42*(mids-.5));
   float ties=1.-smoothstep(-13.18,-7.2,wharf.x+.67*(stone-.5));
   float margin52=1.-smoothstep(2.22,3.41,min(lane,join52)+.21*(mids-.5));
   float worn=max(margin52*ties,turn52*.23);
   vec3 court=mix(paving,aggregate,.961*worn);
   // A pair of diagonal sweeps where tyres turn onto the spiral.
   // Keep the old drain line and the travel corridor on the same deck.
   vec2 casting52=wharf+vec2(-1.32,1.06);
   float worn52=length(casting52-vec2(-.964763,-.263123)*clamp(dot(casting52,vec2(-.964763,-.263123)),0.,9.61));
   float slip52=smoothstep(-13.76,-9.82,wharf.x)*(1.-smoothstep(1.81,6.99,wharf.x));
   float track52=(1.-smoothstep(.142,.443,abs(worn52-1.137)+.239*(mids-.53)))*slip52;
   float lip52=abs(abs(wharf.x)-10.681)+max(0.,abs(wharf.y-5.92)-10.2);
   float arc52=abs(worn52-2.162)+.866*max(0.,abs(wharf.x+7.3)-4.61);
   float edgeWear=texture2D(capeGrain,wharf*.06).r;
   float pins=1.-smoothstep(.063,.101+.378*length(aa),min(lip52,arc52)+.104*(edgeWear-.51));
   float flake=texture2D(capeGrain,wharf*.48).r;
   float aggregate52=.814+.324*edgeWear+.382*(flake-.481)+.226*(mids-.452);
   float slab52=1.-smoothstep(.014,.052+length(aa),min(seam.x*4.23,seam.y*3.17));
   float damp52=1.-smoothstep(1.,2.87,coast.y+edgeWear*.819);
   court*=aggregate52*(1.-.232*track52-.24*slab52-.224*damp52);
   court=mix(court,vec3(.591,.425,.217),pins*smoothstep(.211,.613,flake*.66+edgeWear*.34)*.86);
   soil=mix(soil,court,ramp);
   float edge52=1.-smoothstep(.02,.485,abs(lane-2.78)+.066*(mids-.5));
   float tar=smoothstep(.083,.23,abs(sin(dot(uvCoast,vec2(.607,.417))+stone+.78*mids)));
   soil*=1.-.144*edge52*(1.-ramp)-.033*(1.-tar)*asphalt;
`

