// Only the existing grass strip and its two workshops. Coordinates share
// fieldPoint's basis with the actual aircraft, trolley rails and signal flag.
export const airfield52Ground=`
 {
  vec2 relStrip=p-vec2(1980.,6400.);
  vec2 uvStrip=mat2(.5,.8660254,-.8660254,.5)*relStrip;
  float u=uvStrip.x,v=uvStrip.y;
  vec2 av=abs(uvStrip);
  if(av.x<226.&&v> -31.&&v<130.){
   float mottle=texture2D(grain,uvStrip*vec2(.00054,.00106)).r-.5;
   float straws=texture2D(grain,uvStrip*vec2(.0065,.024)+.004*mottle).r-.5;
   float crumble=texture2D(plate47,uvStrip*.337).b-.5;
   float fine=texture2D(grain,uvStrip*.0389).r-.5;
   float jitter=.35*mottle+.126*(veinG-.5)+.089*fine;
   float cut=1.-smoothstep(21.8,27.9,av.y+3.*jitter);
   cut*=1.-smoothstep(212.,224.,av.x);
   // A shallow meander in each cut; strong tyre shoulders and matted
   // clover give way to exposed compacted earth at the actual wheel gauge.
   float mown=.5+.5*sin((v+.171*mottle+.101*sin(u*.063)+.16*straws)*1.408);
   float tussock=smoothstep(.18,.86,d*.24+.46*veinG+.30*strataG+.38*mottle+.21*straws);
   vec3 lawn=mix(vec3(.112,.182,.034),vec3(.334,.331,.083),tussock);
   lawn*=.90+.155*mown+.286*straws+.252*crumble+.19*fine;
   float mainTyre=abs(abs(v+.28*sin(u*.048)+jitter)-2.17);
   float flightTyre=abs(abs(v+16.76+jitter)-1.4)+max(0.,av.x-63.)*.096;
   float rut=min(mainTyre,flightTyre);
   float furrow=(1.-smoothstep(.087,.458,rut))*(.642+.27*mottle+.28*fine);
   float press=(1.-smoothstep(.24,.86,rut))*.31+(1.-smoothstep(2.,6.,av.y))*.201;
   vec3 tanSoil=mix(vec3(.221,.157,.075),vec3(.519,.388,.203),.49+.61*mottle+.49*crumble);
   lawn=mix(lawn,vec3(.405,.336,.096),press);
   lawn=mix(lawn,tanSoil,furrow);
   lawn*=1.-.182*exp(-abs(rut-.292)*11.);
   diffuseColor.rgb=mix(diffuseColor.rgb,lawn,cut*.978);
   // Two wheelways peel off towards the open bays. The narrow darker
   // short-cut links the flag, the drawing board and the aircraft noses.
   if(u> -169.&&u<75.&&v>10.){
    float depth=clamp((43.-v)/28.,0.,1.);
    float bend=depth*depth*(21.+depth*3.);
    float bay=min(abs(u+7.-bend+jitter),abs(u+85.-bend+jitter));
    float trolley=abs(bay-1.47);
    float walk=abs(u+12.65+.060*(v-28.)+.218*sin(v*.271)+jitter);
    float row=abs(v-62.+1.83*sin(u*.036)+.77*mottle);
    float carts=abs(min(abs(u+44.),min(abs(u+106.),abs(u-18.)))-1.46+jitter)+max(0.,abs(v-68.)-7.)*.55;
    float track=min(min(trolley,abs(row-1.63)),carts);
    float wear=min(min(1.27*walk,.54*bay),.54*row)+.51*mottle;
    float road=1.-smoothstep(1.21,3.26,wear+.61*crumble);
    float gravel=(1.-smoothstep(86.,107.,abs(u+45.)+8.*mottle+7.*(veinG-.5)))*
      smoothstep(30.,47.,v+7.57*mottle+5.*(veinG-.5)+1.32*fine);
    float area=max(road*.834,gravel)*smoothstep(11.,25.,v)*(1.-smoothstep(87.,99.,v));
    float stripDirt=(1.-smoothstep(.11,.37,track))*(.75+.38*straws);
    float oil=smoothstep(.28,.61,crumble+fine*.37+.49*(gravelG-.39));
    float pebbles=smoothstep(.22,.41,.76*crumble+.29*fine+.184*(veinG-.42));
    vec3 rolledEarth=mix(tanSoil,vec3(.484,.37,.204),road*.416)*(.94+.29*fine+.38*crumble);
    rolledEarth*=1.-.43*oil+.33*pebbles-.28*stripDirt-.16*exp(-abs(track-.208)*11.);
    rolledEarth*=1.-.14*rain-.13*rain*stripDirt;
    // Compressed shoulder under the wheels and intermittent tufts in
    // untrafficked corners, not a hard rectangle between aprons and grass.
    float weeds=(1.-road)*smoothstep(.5,.918,veinG*.5+mottle*.5+strataG*.43+crumble*.32);
    vec3 verge=mix(lawn,rolledEarth,.36+.22*straws);
    diffuseColor.rgb=mix(diffuseColor.rgb,verge,area*(1.-gravel)*.78);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(rolledEarth,lawn,.66*weeds),area*(.8+.19*gravel));
    float apronSide=min(abs(u+7.),abs(u+85.));
    float eave=1.-smoothstep(32.1,34.,apronSide);
    float shadow=exp(-abs(v-82.8)*.72)*eave*(.63+.314*smoothstep(10.,19.,apronSide));
    float ditch=1.-smoothstep(.228,.743,abs(v-32.45)+jitter*.37);
    ditch*=1.-smoothstep(84.1,84.7,abs(u+48.));
    diffuseColor.rgb*=1.-.61*shadow-.313*ditch;
   }
   if(av.y<24.){
    float scour=.093*(veinG-.5)+.157*fine+.202*crumble;
    float side=abs(av.y-21.)-.523;
    float dash=max(max(abs(mod(u+183.,28.)-14.)-6.98,av.y-.683),av.x-176.);
    float pad=max(abs(av.x-194.)-8.46,max(abs(mod(v,5.)-2.5)-1.3,av.y-13.8));
    float band=min(min(side,dash),pad);
    float yellow=max(max(abs(mod(u+215.,26.)-13.)-2.,abs(av.y-18.)-1.5),av.x-206.);
    float feather=clamp(.43*(fwidth(u)+fwidth(v)),.031,.93);
    float worn=(1.-smoothstep(208.,211.,av.x))*(.812+.197*fine+.23*straws-.26*furrow);
    float dust=.898+.29*fine+.267*crumble;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.949,.858,.687)*dust,worn*(1.-smoothstep(-feather,feather,band+scour)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.896,.458,.027)*dust,worn*(1.-smoothstep(-feather,feather,yellow+scour)));
   }
  }
 }
`
