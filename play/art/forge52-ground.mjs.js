// The two gate approaches remain compacted from wheel traffic. The
// hearth road and the water race cross that line; their ruts stop at
// the loading bridge. Existing world grain and rain only, in metres.
export const forgeSoil52=`
 if(ogMill&&ogR<368.){
  vec2 yP=ogPos;
  float yX=yP.x,yZ=yP.y;
  vec3 yN=abs(normalize(cross(dFdx(earth),dFdy(earth))));
  float yA=texture2D(grain,yP*.001064+.34).r;
  float yB=texture2D(grain,yP*.00487+.61).r;
  float yC=texture2D(grain,yP*.0272+.119).r;
  float yF=texture2D(grain,yP*.206).r;
  float yQ=.525*yB+.283*yA+.192*yC-.503;
  float yWet=1.-smoothstep(87.96,89.5,earth.y+.328*yQ);
  float yHill=smoothstep(94.,124.,earth.y+8.*yQ);
  float yBase=1.-smoothstep(245.,349.,ogR+54.*yQ);
  float yLow=1.-smoothstep(83.,104.,length(yP*vec2(.947,1.177))+6.78*yQ);
  vec3 yMoss=mix(vec3(.041,.067,.023),vec3(.207,.253,.079),clamp(.29+yB*.42+1.07*yQ,0.,1.));
  vec3 yCeil=mix(diffuseColor.rgb,yMoss,.39+.364*yHill);
  float yBank=smoothstep(.294,.943,.358*yB+.454*yC+.487*yA);
  float yFace=1.-smoothstep(.407,.902,yN.y+.264*yQ);
  if(yFace>.009){
   vec2 yCut=vec2(earth.y+yZ*.181-yX*.246,yQ);
   float yRear=texture2D(grain,vec2(yZ*.00287,yCut.x*.0094)+.0034*yQ).r;
   float yLeft=texture2D(grain,vec2(yX*.00412,yCut.x*.0114)+.0029*yQ).r;
   float yRail=mix(yLeft,yRear,smoothstep(.17,.81,yN.x));
   vec3 yBed=mix(vec3(.052,.062,.064),vec3(.355,.303,.207),yRail+.541*yQ);
   yCeil=mix(yCeil,yBed*(.74+.41*yC+.172*yF),yFace*.943);
  }
  vec3 yMud=mix(vec3(.046,.045,.024),vec3(.225,.18,.083),yBank);
  yCeil=mix(yCeil,yMud,.857*yWet);
  if(yLow>.003){
   // Physical gate centreline, including the two bends above the mill.
   vec2 yTurn=yP-vec2(12.71,-21.32);
   vec2 yExit=yP-vec2(47.,-32.);
   float yLane=yZ>0.?abs(dot(yP,vec2(.837994,.545733))):length(yP-vec2(12.71,-21.32)*clamp(dot(yP,vec2(.02063,-.03461)),0.,1.));
   yLane=min(yLane,length(yTurn-vec2(10.735,-10.221)*clamp(dot(yTurn,vec2(.04886,-.04652)),0.,1.)));
   yLane=min(yLane,length(yExit-vec2(-23.555,.459)*clamp(dot(yExit,vec2(-.042438,.000827)),0.,1.)));
   yLane=min(yLane,length(yExit-vec2(77.,-44.)*clamp(dot(yExit,vec2(.00979,-.005594)),0.,1.)));
   float yRun=abs(yZ-1.966-.24*sin(yX*.2))+.531*max(0.,abs(yX+9.)-31.7);
   float yKiln=abs(yX+40.7+.264*yZ)+max(0.,abs(yZ)-32.);
   float yQuay=abs(yZ+16.144)+max(0.,abs(yX-45.)-25.);
   float yTrip=length(yP-vec2(20.,clamp(yZ,-14.,22.)));
   float yDoor=abs(yZ+33.5+.121*yX)+.824*max(0.,abs(yX+18.)-23.);
   float yPass=min(min(yQuay,yTrip),min(yDoor,min(yRun,yKiln)));
   float yHome=length(yP-vec2(clamp(yX,-21.,16.),-28.49));
   float ySouth=abs(yZ-25.61+.118*yX)+max(0.,abs(yX-4.)-16.);
   float yLine=min(yLane*.517,min(yPass,min(yHome,ySouth)));
   float yWarp=.488*(yF-.49)+1.487*yQ+.16*sin(yZ*.371+yX*.236);
   float yAxle=abs(yLine-.846+yWarp*.263);
   float yCut=1.-smoothstep(.037,.167+.085*yB,yAxle);
   float yCart=1.-smoothstep(1.12,2.861,yLine+yWarp);
   float yAsh=1.-smoothstep(7.361,16.172,abs(yX+45.9+yZ*.272)+.86*max(0.,abs(yZ)-26.)+7.19*yQ);
   float yYard=1.-smoothstep(2.34,12.34,length((yP-vec2(23.,6.))*vec2(1.,.494))+3.128*yQ);
   float yCourt=1.-smoothstep(9.44,18.3,ogR+4.13*yQ);
   float yBraise=1.-smoothstep(2.1,9.5,min(length(yP-vec2(-29.37,-21.22))*.716,length(yP-vec2(-22.741,-13.806)))+3.14*yQ);
   float yDrop=1.-smoothstep(3.2,8.34,length((yP-vec2(69.5,-10.21))*vec2(.51,.797))+1.5*yQ);
   float ySmear=min(.912,.97*yAsh+.708*yYard+.823*yBraise+.83*yDrop);
   vec3 yDust=mix(vec3(.108,.065,.044),vec3(.243,.15,.083),yBank);
   vec3 yDark=mix(vec3(.033,.028,.029),vec3(.116,.078,.057),yC);
   float yTuft=smoothstep(-.069,.102,yQ+.146*(yF-.5))*(1.-ySmear)*(1.-yCourt);
   vec3 yClay=mix(mix(yDust,yMoss,.864*yTuft),yDark,ySmear);
   vec3 yPath=mix(vec3(.218,.13,.073),vec3(.455,.291,.141),yA+.043*yC);
   vec3 yDrag=mix(yClay,mix(yPath,yDark,.684*ySmear),yCart*.86+.129*yCourt);
   yDrag*=.34+.547*yF+.431*yC+.367*d;
   yDrag*=1.-.145*rain-.732*yCut*(.61+yB*.367);
   yCeil=mix(yCeil,yDrag,.938*yLow*(1.-.893*yWet));
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,yCeil,.949*yBase);
 }
`

