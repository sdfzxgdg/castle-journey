// Colours below are linear for lit ground; the water has its own sky shader.
import {strandFinish} from './tides.mjs.js'
export const terrainFinish=`
   vec3 hillside=normalize(cross(dFdx(earth),dFdy(earth)));
   float slope=1.-abs(hillside.y);
   float basin=length((p-vec2(3350.,2670.))*vec2(.88,.79));
   float alpine=(1.-smoothstep(789.,1370.,basin))*smoothstep(232.,388.,earth.y);
   float arid=(1.-smoothstep(1510.,2030.,p.y))*smoothstep(3290.,4010.,p.x)*(1.-smoothstep(7720.,8880.,p.x));
   vec2 sampleAt=p+earth.y*vec2(.62,.97);
   float clouds=texture2D(grain,p*.000021).r;
   float stain=texture2D(grain,sampleAt*.00034).r;
   float strataNoise=texture2D(grain,vec2((sampleAt.x+sampleAt.y)*.43,(earth.y+.09*sampleAt.x-.025*sampleAt.y)*.48+3.4*stain+1.26*d)/256.).r;
   float series=.42*strataNoise+.2*broad+.38*d;
   float cliffs=smoothstep(.072,.45,slope+.17*(d-.5));
   vec3 strata=mix(vec3(.066,.057,.056),vec3(.32,.291,.25),.52*stain+.26*d+.22*series);
   strata*=.51+.81*series+.33*fine;
   vec3 baseLand=diffuseColor.rgb;
   baseLand=mix(baseLand,strata,cliffs*.78);
   if(alpine>.001){
    float snow=smoothstep(446.,540.,earth.y-(slope*.96+.55-stain)*103.+(d-.5)*45.);
    vec3 glacier=mix(vec3(.342,.451,.59),vec3(1.08,1.12,1.14),d*.69+stain*.31);
    vec3 basalt=strata*vec3(.72,.819,1.02);
    vec3 field=mix(mix(baseLand*.78,basalt,.44),basalt,smoothstep(.046,.29,slope+.04*series));
    baseLand=mix(baseLand,mix(field,glacier,snow*(1.-.79*smoothstep(.14,.52,slope))),alpine);
   }
   if(arid>.001){
    float drift=.43*sin(.061*p.x+.094*p.y+4.7*stain)+.39*sin(.114*p.x-.009*p.y+2.6*broad)+.18*sin(.49*p.x+.11*p.y);
    vec3 ochre=mix(vec3(.44,.187,.086),vec3(.957,.666,.315),smoothstep(.08,.87,.43*stain+.57*d+.16*drift));
    ochre=mix(ochre,vec3(.61,.233,.098)*(.32+1.2*series),smoothstep(.026,.26,slope));
    float stream=abs(p.x-5451.+sin(p.y*.027)*29.);
    float loam=(1.-smoothstep(19.,92.,stream))*(1.-smoothstep(111.,296.,abs(p.y-1550.)));
    ochre=mix(ochre,vec3(.141,.268,.084)*(.35+.92*stain),loam*.85);
    vec2 orchardP=p-vec2(5480.,1550.);
    float garden=(1.-smoothstep(78.,214.,length(orchardP*vec2(.69,1.17))))*(1.-smoothstep(.1,.33,slope));
    float track=1.-smoothstep(2.6,6.6,abs(orchardP.y+.746*orchardP.x+1.4*sin(orchardP.x*.19))+fine*1.6);
    float stoneYard=1.-smoothstep(10.,26.,length(orchardP)+stain*5.);
    float rows=.45+.55*sin(orchardP.x*.31+cos(orchardP.y*.14)*.88+stain);
    vec3 fieldTint=mix(vec3(.115,.207,.048),vec3(.473,.458,.109),clamp(.65*stain+.39*rows,0.,1.));
    vec3 grainRoad=mix(vec3(.43,.237,.087),vec3(.93,.694,.33),.4*stain+.6*fine);
    ochre=mix(ochre,mix(fieldTint,grainRoad,max(track,stoneYard)),.91*garden);
    float vale=1.-smoothstep(215.,512.,length(orchardP*vec2(.86,1.22)));
    float terrace=sin(.13*orchardP.y+.069*orchardP.x+6.*broad+1.52*stain);
    vec3 pasture=mix(vec3(.104,.152,.044),vec3(.56,.46,.135),smoothstep(.11,.86,.3*stain+.57*broad+.16*terrace+.21*d));
    ochre=mix(ochre,pasture,vale*(1.-.88*garden)*.84*(1.-smoothstep(.06,.42,slope)));
    float ripple=sin(.96*p.y+.36*p.x+3.1*stain+1.37*d);
    float dunes=(1.-smoothstep(408.,827.,length((p-vec2(3420.,1170.))*vec2(.71,1.))));
    ochre*=1.+dunes*(.11*ripple*(1.-smoothstep(31.,167.,length(earth-cameraPosition)))+.19*drift);
    baseLand=mix(baseLand,ochre*(.78+.42*fine),arid*.86);
   }
   float shore=1.-smoothstep(76.,132.,length((p-vec2(6900.,5757.))*vec2(.72,1.03)));
   baseLand=mix(baseLand,mix(vec3(.43,.276,.135),vec3(.81,.655,.376),d*.56+.44*stain),shore*(1.-smoothstep(4.,19.,earth.y))*.93);
   ${strandFinish}
   float groundAO=texture2D(rangeShade,p/vec2(11200.,7800.)).r;
   float lightBreak=smoothstep(.19,.78,.66*clouds+.34*stain);
   diffuseColor.rgb=baseLand*mix(vec3(.65,.76,.93),vec3(1.22,1.099,.93),lightBreak)*vec3(groundAO,groundAO,.19+.81*groundAO);
`
export const reefFinish=`
 if (sub<.5){
  vec2 atoll=p.xz-vec2(8040.,4690.);
  float angle=atan(atoll.x,atoll.y);
  float dist2=length(atoll*vec2(1.,.89));
  float reefRadius=146.+13.*sin(angle*5.)+22.*sin(angle*3.);
  float breakwater=(1.-smoothstep(117.,346.,dist2-27.*sin(angle*4.)+18.*cos(angle*3.)));
  float sheen=w(p.xz*.0015)+.34*w(p.xz*.022);
  float shelf=smoothstep(-.58,.46,sin(angle*3.+.8)+.65*cos(angle*7.)+1.7*sheen);
  float fans=shelf*(1.-smoothstep(1.,36.,abs(dist2-reefRadius+sheen*46.)));
  float ribbons=abs(sin(.121*dist2+sheen*2.9+tm*.58+angle*2.));
  vec3 lagoon=mix(vec3(.029,.315,.426),vec3(.066,.79,.717),.39+.32*sheen+.57*fans);
  lagoon+=vec3(.102,.19,.149)*ribbons*fans+.11*a+.08*b;
  lagoon+=vec3(.18,.41,.39)*(1.-smoothstep(6.,46.,dist2+13.*sheen));
  c=mix(c,lagoon,breakwater*.86*(1.-smoothstep(470.,1510.,L)));
  float foam=(1.-smoothstep(.42,.53,deep+.033*sheen))*(.28+.41*smoothstep(.02,.39,a+.14*sin(p.z*2.3+tm*1.3)));
  c=mix(c,vec3(.89,.98,.93),foam*(1.-smoothstep(177.,902.,L)));
 }
`
