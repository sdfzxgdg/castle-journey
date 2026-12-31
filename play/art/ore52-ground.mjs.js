// In the terrain albedo stage, after the general altitude snow and roadway
// pass. One local branch, no new textures. The three curves meet the real
// foot of each workshop, stair or ore-tram rather than a projected plane.
import {forgeSoil52} from './forge52-ground.mjs.js'
import {shunt52} from './snow52-tracks.mjs.js'
export const oreGround52=`
{
 vec2 ogPos=p-vec2(2820.,2640.);
 bool ogMill=p.x>4500.;
 bool ogCoal=(!ogMill&&p.x>3005.);
 if(ogMill)ogPos=p-vec2(5530.,3630.);
 else if(ogCoal)ogPos=p-vec2(3190.,2420.);
 float ogR=length(ogPos);
 if(ogR<179.){
  float ogX=ogPos.x,ogZ=ogPos.y;
  vec3 ogN=normalize(cross(dFdx(earth),dFdy(earth)));
  float ogSteep=1.-smoothstep(.63,.963,abs(ogN.y));
  vec2 ogRock=vec2(abs(ogN.x)>.7?ogPos.y:ogPos.x,earth.y);
  vec2 ogUV=mix(ogPos,ogRock,ogSteep);
  float oC=texture2D(grain,ogUV*.000417+vec2(.23,.61)).r;
  float oM=texture2D(grain,ogUV*.00317+vec2(.51,.29)).r;
  float oF=texture2D(grain,ogUV*.118).r;
  float ogStone=earth.y*(ogMill?.721:1.26)+dot(ogPos,ogMill?vec2(.168,-.119):vec2(-.173,-.241))+oC*5.7+oM*.58;
  float ogFold=.51+.24*sin(ogStone)+.145*sin(ogStone*2.687+oC)+.081*sin(ogStone*6.124+oF);
  float ogSplit=smoothstep(.685,.87,ogFold+.11*oM);
  vec3 ogFace=mix(ogMill?vec3(.099,.073,.052):vec3(.052,.061,.074),ogMill?vec3(.468,.332,.174):vec3(.409,.361,.304),clamp(.43*ogFold+.51*oM+.28*oC,0.,1.));
  ogFace*=.66+.74*oF-.125*ogSplit;
  float ogWash=(oM-.51)*1.263+(oC-.47)*2.437+(d-.51)*.795;
  float ogWidth=2.13,ogA,ogB,ogC;
  vec3 ogRoad,ogEarth;
  if(ogMill){
   // The ford, clay delivery track, apron at the hammer and path by the
   // old bank are separate from the palisade's outer circuit.
   ogA=abs(ogZ-.111*ogX-.42*sin(ogX*.191))* .994;
   ogB=abs(ogX-21.91+.107*ogZ-1.31*sin(.17*ogZ))+.61*max(0.,abs(ogZ+2.)-26.);
   ogC=abs(ogX+41.2+1.22*sin(.172*ogZ))+.606*max(0.,abs(ogZ)-37.);
   float ogSoot=1.-smoothstep(4.4,19.4,length((ogPos-vec2(-50.,0.))*vec2(1.,.369))+7.2*ogWash);
   float ogStream=1.-smoothstep(87.82,89.061,earth.y+.251*ogWash);
   ogEarth=mix(vec3(.154,.085,.04),vec3(.37,.231,.109),oC+.224*ogWash);
   ogEarth=mix(ogEarth,vec3(.075,.105,.031),.54*smoothstep(.46,.612,.58*oC+.42*oM));
   ogEarth=mix(ogEarth,vec3(.046,.033,.027),ogSoot*.81);
   ogEarth=mix(ogEarth,vec3(.049,.047,.025),.68*ogStream);
   ogRoad=vec3(.311,.165,.076);
   ogWidth=2.51;
  }else{
   if(ogCoal){
    ogA=abs(ogX-3.4-.035*ogZ-1.451*sin(ogZ*.078))+.43*max(0.,ogZ-32.);
    ogB=abs(ogZ-33.+.317*sin(ogX*.47))+.63*max(0.,abs(ogX+1.)-24.);
    ogC=abs(ogZ+.19*ogX+8.3+1.511*sin(.12*ogX))*.983;
   }else{
    ogA=abs(ogX+.172*ogZ-1.223*sin(.114*ogZ))+.79*max(-22.4-ogZ,0.);
    ogB=abs(ogZ-.126*ogX-1.02*sin(.187*ogX))+.421*max(0.,-ogX-25.);
    ogC=abs(ogZ-13.+.78*ogX)*.79+.71*max(0.,abs(ogX+9.)-17.);
   }
   float ogSnow=smoothstep(.45,.616,.32*oM+.384*oC+.182*d+.083*oF+.078*(earth.y-354.)*.037+(ogCoal?.093:-.019));
   ogSnow*=1.-smoothstep(.11,.68,ogSteep);
   ogEarth=mix(vec3(.114,.085,.058),vec3(.373,.31,.228),.43*oC+.41*oM+.16*oF);
   ogEarth=mix(ogEarth,vec3(.647,.72,.753)*(.737+.431*oF),ogSnow);
   ogRoad=ogCoal?vec3(.148,.117,.09):vec3(.293,.186,.093);
   float ogIce=smoothstep(357.,403.,earth.y+(oC-.46)*79.-27.*ogSteep+10.*ogSplit);
   ogFace=mix(ogFace,vec3(.63,.708,.783)*(.77+.336*oF),ogIce*.625*(1.-smoothstep(.75,.99,ogSteep)));
  }
  float ogWay=min(ogA,min(ogB,ogC));
  float ogApron=1.-smoothstep(5.6,13.8,ogR+2.12*ogWash);
  float ogRuts=abs(ogWay-.897+.118*sin(ogX*.528+ogZ*.243)+ogWash*.112);
  float ogTrack=1.-smoothstep(.033,.148+.077*oF,ogRuts);
  float ogTread=max(ogApron*.72,1.-smoothstep(ogWidth-.643,ogWidth+.96,ogWay+ogWash*.744));
  float ogFlake=.61+.544*oF+.214*d-.113*ogWash;
  vec3 ogYard=mix(ogEarth,ogRoad,ogTread*.818)*ogFlake;
  float ogCrack=smoothstep(.622,.824,oF+.119*oM-.037*d);
  ogYard*=1.-.32*ogCrack-.39*ogTrack*(1.-.41*oM)-.118*rain;
  float ogWet=1.-smoothstep(.012,.292,abs(ogRuts-.03)+.78*(oC-.512)+.49*(oM-.473));
  ogYard=mix(ogYard,vec3(.051,.043,.038)+.031*ogN.y,.271*ogWet*ogTread);
  ${shunt52}
  vec3 ogFinish=mix(ogYard,ogFace,ogSteep);
  diffuseColor.rgb=mix(diffuseColor.rgb,ogFinish,(1.-smoothstep(87.,179.,ogR))*(ogMill?.711:.894));
 }
 ${forgeSoil52}
}
`
