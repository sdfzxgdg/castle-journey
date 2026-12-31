// Lithology for the two coasts. The converging beds share world-space dip
// above and below the water, independent of terrain tile or view distance.
export const windShelf52=`
 if (p.y<1040.&&p.x>2740.&&p.x<9550.) {
  float westN=1.-smoothstep(5090.,6130.,p.x);
  float riverN=1.-smoothstep(100.,428.,abs(p.x-5415.));
  float toeN=mix(596.,813.,smoothstep(3760.,4470.,p.x))+165.*smoothstep(7460.,8140.,p.x);
  float endN=toeN-198.*riverN-94.*(1.-smoothstep(170.,413.,abs(p.x-7155.)));
  float edgeN=1.-smoothstep(endN-202.,endN+28.,p.y+36.*(broad-.5)+6.*(d-.5));
  float weightN=edgeN*smoothstep(2770.,3120.,p.x)*(1.-smoothstep(9040.,9530.,p.x));
  float hN=earth.y;
  float slopeN=1.-abs(normalize(planeN52).y);
  float steepN=smoothstep(.031,.338,slopeN+.086*(d-.5));
  vec2 crossN=vec2(dot(p,vec2(.79,.37)),hN+.046*p.x-.114*p.y);
  float dipN=crossN.y+.88*stain+2.6*sin(.007*p.x+.003*p.y)+2.1*(strataNoise-.47);
  float lensN=1.-smoothstep(90.,485.,distance(earth,cameraPosition));
  vec2 riftN=vec2(dot(p,vec2(.427,-.651)),hN*.12);
  float channelN=texture2D(grain,.0016*riftN+.0013*vec2(stain,d)).r;
  float seamN=.12*sin(.271*dipN+.52*broad)+.21*sin(.087*dipN)+lensN*(.079*sin(dipN*1.136)+.045*sin(dipN*2.32));
  float ledgeN=texture2D(grain,vec2(crossN.x*.00045,dipN*.0012)).r;
  float faultN=smoothstep(.205,.782,ledgeN*.5+.5*channelN-.184*seamN+.12*(d-.58));
  vec3 stoneN=mix(vec3(.072,.078,.094),vec3(.428,.339,.247),clamp(.21+faultN*.46+.37*stain+.12*seamN,0.,1.));
  vec3 chalkN=mix(vec3(.237,.155,.112),vec3(.752,.602,.371),clamp(.66*faultN+.32*broad+.11*seamN,0.,1.));
  vec3 matN=mix(stoneN,chalkN,westN)*(.48+.42*d+.28*channelN+.28*ledgeN+.091*seamN);
  float weatherN=smoothstep(.38,.672,.61*broad+.23*stain+.139*d+.111*ledgeN);
  vec3 duneN=mix(vec3(.422,.24,.098),vec3(.904,.669,.318),stain+seamN*.09);
  vec3 heathN=mix(vec3(.083,.126,.046),vec3(.323,.333,.092),weatherN);
  vec3 turfN=mix(heathN,duneN,smoothstep(.22,.88,westN+weatherN*.26));
  float reliefN=smoothstep(3.,27.,hN+.34*seamN);
  float cryN=1.-smoothstep(.1,1.5,abs(hN+.44*(d-.53)));
  vec3 siltN=mix(vec3(.415,.366,.27),vec3(.868,.708,.439),.73*westN+.24*stain);
  vec3 soilN=mix(siltN,turfN,reliefN)*(.612+.61*d+.16*stain);
  float cragN=smoothstep(.04,.95,steepN+.143*weatherN+.26*(ledgeN-.5)-.29*(1.-reliefN));
  vec3 rockN=mix(soilN,matN,cragN);
  rockN=mix(rockN,rockN*vec3(.4,.45,.48),.72*cryN);
  rockN*=mix(vec3(.76,.85,.945),vec3(1.113,1.047,.951),lightBreak)*(.39+.61*groundAO);
  diffuseColor.rgb=mix(diffuseColor.rgb,rockN,weightN);
 }
`
export const borealSurf52=`
 if(lakePlane<.5&&p.z<980.&&sub<.5&&p.x>2750.&&p.x<9560.){
   float northN=(1.-smoothstep(576.,959.,p.z))*smoothstep(2750.,3150.,p.x)*(1.-smoothstep(9010.,9550.,p.x));
   float paleN=1.-smoothstep(4620.,6940.,p.x);
   float kneeN=1.-smoothstep(.43,.765,deep+.021*b-.017*a);
   float reachN=(1.-smoothstep(132.,506.,L));
   float flowN=w(p.xz*.00081);
   float ridgeN=sin(120.*deep+.056*p.x+.097*p.z-1.41*tm+3.2*flowN);
   float curlN=1.-smoothstep(.43,.507,deep+.009*ridgeN+.014*(a+b));
   float spumeN=smoothstep(.008,.43,.23*ridgeN+.54*w(p.xz*.036)+.38*a+.75*b+.17);
   vec3 tintN=mix(vec3(.023,.123,.196),mix(vec3(.068,.324,.29),vec3(.146,.516,.481),paleN),kneeN);
   tintN*=vec3(1.+.4*flowN+reachN*(.31*a+.15*b));
   vec3 surfN=mix(tintN,c,clamp(.22+.69*f,0.,1.));
   surfN=mix(surfN,vec3(.743,.903,.864),.85*spumeN*curlN);
   surfN+=vec3(1.,.88,.71)*pow(clamp(dot(reflect(-v,n),lightDir),0.,1.),174.);
   c=mix(c,surfN,.98*northN*(1.-smoothstep(907.,4050.,L)));
 }
`
