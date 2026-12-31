// Narrow clay cart ruts and limestone pads amid the worked valley.
// Coordinates follow the arriving traveller. No overlaid decals.
export const threshingSoil52=`
 if(abs(vale52.x)<119.&&abs(vale52.y)<109.){
  vec2 pY=vale52;
  float sandY=billow52*.43+.33*swirl47+.24*d-.5;
  float gritY=texture2D(grain,pY*.126).r-.49;
  float dirtY=texture2D(grain,pY*.0113+.273).r-.49;
  float noiseY=.681*sandY+.26*dirtY+.155*gritY;
  float rY=length(pY*vec2(.93,1.16));
  float weightY=1.-smoothstep(75.,108.,rY+4.*sandY);
  // Centre to the pennant court, old well, village porch and drying deck.
  float flagY=length(pY-vec2(31.,-23.)*clamp(dot(pY,vec2(.020805,-.015436)),0.,1.));
  float wellY=length(pY-vec2(-39.,-28.)*clamp(dot(pY,vec2(-.01692,-.012148)),0.,1.));
  float quayY=length(pY-vec2(-19.,-43.)*clamp(dot(pY,vec2(-.0086,-.01946)),0.,1.));
  float workY=length(pY-vec2(34.,-7.)*clamp(dot(pY,vec2(.02821,-.005809)),0.,1.));
  float cartY=length(pY-vec2(-29.,5.)*clamp(dot(pY,vec2(-.03349,.005774)),0.,1.));
  float millY=length(pY-vec2(clamp(pY.x,-76.,-22.),-11.69+sin(pY.x*.27)*.57));
  float porchY=abs(pY.x+.75*sin(.174*pY.y))+.67*max(0.,abs(pY.y-26.68)-23.19);
  float troughY=length((pY-vec2(32.,-23.5))*vec2(1.,1.23));
  float wellApronY=abs(length(pY-vec2(-39.,-28.))-7.8);
  float yawY=min(min(cartY,millY),min(min(wellY,flagY),min(quayY,min(porchY,workY))));
  float wheelY=abs(yawY-.798-.237*noiseY-.078*sin(.488*pY.x+.163*pY.y));
  float treadY=1.-smoothstep(.051,.169,wheelY);
  float rimY=min(rY-8.973+1.238*sandY,min(wellApronY-.486,min(troughY-3.6,yawY-.74)));
  float apronY=1.-smoothstep(-.516,1.817,rimY+2.364*noiseY);
  float walkY=1.-smoothstep(1.233,3.248,yawY+3.74*noiseY);
  vec3 loamY=mix(vec3(.084,.054,.033),vec3(.407,.213,.071),clamp(.58+noiseY*1.949,0.,1.));
  vec3 vergeY=mix(vec3(.05,.114,.023),vec3(.287,.266,.062),.43+noiseY*1.484);
  vec3 agedY=mix(vergeY,loamY,smoothstep(-.094,.161,noiseY+.116*walkY+.396*roadbed52));
  agedY=mix(agedY,down52,max(f52.r,max(roadbed52*.74,strike52)));
  vec2 uY=mat2(.803,.596,-.596,.803)*pY+vec2(.062,-.047)*(dirtY+gritY*.28);
  // Chipped slabs in staggered courses. At grazing angles the seams
  // resolve into a single tone rather than shimmering in the distance.
  vec2 tileY=uY/vec2(1.194,.786);
  float aaY=min(1.,length(fwidth(tileY)));
  tileY.x+=.479*mod(floor(tileY.y),2.);
  vec2 cellY=floor(tileY),edgeY=abs(fract(tileY)-.5);
  float jawY=max(edgeY.x*1.015,edgeY.y)+.27*max(0.,edgeY.x+edgeY.y-.822);
  float blockY=1.-smoothstep(.455-.233*aaY,.493+.122*aaY,jawY+.033*gritY);
  blockY=mix(blockY,.893,smoothstep(.087,.687,aaY));
  float variationY=texture2D(grain,(cellY+.35)*.0068).r;
  vec3 calciteY=mix(vec3(.194,.112,.061),vec3(.579,.397,.208),.226+.589*variationY+gritY*.26);
  calciteY*=.921+.397*sandY+.227*dirtY;
  vec3 floorY=mix(loamY*.671,calciteY,blockY);
  float pavingY=1.-smoothstep(-1.9,.29,rimY+4.749*noiseY);
  vec3 paleY=mix(vec3(.218,.124,.054),vec3(.529,.316,.153),.498+.337*gritY+1.727*noiseY);
  vec3 yardY=mix(agedY,mix(paleY,floorY,pavingY),max(walkY,apronY)*.96);
  yardY*=1.-(.57-.36*pavingY)*treadY*(1.-smoothstep(.13,.819,aaY))*smoothstep(3.,9.,rY);
  yardY*=1.-.143*rain;
  down52=mix(down52,yardY,.935*weightY);
 }`

