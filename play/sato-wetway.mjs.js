import {Vector4} from './vendor/three.module.min.js'
// xy = centre between deformed eyes in local metres.
// zw = their heading, weighted by the current emission of the moving pair.
export const roadBeam52={value:new Vector4(0,0,0,0)}
export const wetWay=`
 if(abs(v.x)<94.&&v.y> -128.&&v.y< -24.&&(porch52.x>.004||rain>.003)){
  // These are the built raceway, house-step and two waiting areas.
  float camLane=abs(length(vec2(max(0.,abs(v.x)-48.),v.y+77.))-33.5);
  float crossPath=length(vec2(max(0.,abs(v.x+7.)-19.),v.y+51.));
  float stationCut=min(camLane-3.77,crossPath-5.13);
  stationCut=min(stationCut,length(v-vec2(-3.6,-104.))-6.19);
  stationCut=min(stationCut,length(v-vec2(-30.5,-49.8))-5.3);
  stationCut=min(stationCut,abs(v.x-.86*sin(v.y*.147))-2.1);
  if(stationCut<1.){
   float pathMask52=1.-smoothstep(-.96,.324,stationCut+.73*(fine-.5));
   float water=pathMask52*rain*(1.-smoothstep(.318,.55,satLow96));
   vec3 sight=normalize(cameraPosition-earth);
   float edge=1.-abs(sight.y);edge=edge*edge;
   vec2 peg=vec2(v.x-1.8,v.y+50.53);
   vec2 pathLamp=vec2(v.x+3.5,v.y+104.37);
   vec2 hut=vec2(abs(v.x-9.8745)-2.6625,v.y+52.08);
   vec2 homeHut=vec2(abs(v.x+31.)-1.,v.y+50.88);
   float pins=min(dot(peg,peg),dot(pathLamp,pathLamp));
   float diff=1./(1.+.186*pins);
   float lamps=1./(1.+.301*min(dot(hut,hut),dot(homeHut,homeHut)));
   float illum=(diff*1.21+lamps*.76)*porch52.x;
   // Under ordinary viewing angles the brightest part on a wet road is
   // where the mirrored eye ray crosses the broad cone. Avoid a solid band.
   float power=length(roadBeam52.zw);
   float beam=0.;
   if(power>.002&&camLane<4.2){
    vec2 dir=roadBeam52.zw/max(power,.005);
    vec2 fromEyes=v-roadBeam52.xy;
    float ahead=dot(fromEyes,dir);
    float side=abs(dot(fromEyes,vec2(dir.y,-dir.x)));
    float spread=.477+.138*max(0.,ahead);
    float band=abs(side-.653)/spread;
    float limit=smoothstep(.13,1.91,ahead)*(1.-smoothstep(9.81,18.51,ahead));
    float reflection=clamp(dot(sight.xz,dir),0.,1.);
    beam=limit*(1.-smoothstep(.18,1.267,band))*power;
    beam*=.634+1.857*water*pow(reflection,3.);
    beam*=1.-smoothstep(2.37,4.2,camLane);
   }
   float ripple52=0.;
   float nearRain96=1.-smoothstep(4.,14.,length(cameraPosition-earth));
   if(water>.01&&nearRain96>.0){
    // Rain is anchored to the ground, not the camera. Each new drop
    // lands at a different point. Fade on impact and before the next
    // cycle; keep the full ring and its soft edge inside the cell.
    vec2 waveCell=v*2.27;
    vec3 h96=fract(floor(waveCell).xyx*vec3(.1031,.1030,.0973));
    h96+=dot(h96,h96.yzx+33.33);
    vec3 drop96=fract((h96.xxy+h96.yzz)*h96.zyx);
    float tick96=eastClock*(1.12+.79*drop96.z)+drop96.y;
    float age52=fract(tick96);
    vec2 shift96=.36*(fract(drop96.xy+floor(tick96)*vec2(.38197,.73205))-.5);
    float reach96=.41-max(abs(shift96.x),abs(shift96.y));
    float ring=abs(length(fract(waveCell)-.5-shift96)-age52*reach96);
    float blur96=min(.079,.047+.0015*length(cameraPosition-earth)/max(.15,abs(sight.y)));
    ripple52=(1.-smoothstep(.007,blur96,ring))*(.046/blur96)*smoothstep(0.,.097,age52)*(1.-age52)*water*nearRain96;
   }
   // Only colour and radiance change. No new surface above the road.
   totalEmissiveRadiance+=diffuseColor.rgb*(.37+.71*d)*vec3(1.48,.732,.241)*illum;
   totalEmissiveRadiance+=vec3(.729,.426,.144)*(.461+fine)*beam;
   totalEmissiveRadiance+=vec3(.096,.129,.184)*(edge*water+.87*ripple52)*(.718+.523*illum);
  }
 }
`
