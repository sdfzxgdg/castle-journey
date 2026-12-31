// The launch apron remains planar for the castle. Tide ridges follow
// height everywhere else; the two foot trails start at the real ladder
// and signal, and the eastern cut runs under the net boat.
export const cayGround52 = `
if(p.x>5090.&&p.x<5750.&&p.y>6236.&&p.y<6803.&&earth.y> -14.){
 vec2 c12=p-vec2(5420.,6510.);
 float x12=c12.x,z12=c12.y;
 float coverage12=1.-smoothstep(.789,1.,max(abs(x12)/330.,abs(z12)/274.));
 float drift12=texture2D(grain,c12*vec2(.000217,.00053)).r-.5;
 float chips12=texture2D(plate47,c12*.153).b-.5;
 float line12=texture2D(grain,c12*vec2(.0027,.0064)+.004*drift12).r-.5;
 // Dune scrub rolls down from the leeward slope. Sand pockets reach
 // farther inland between the working sheds, not over the whole island.
 float run12=smoothstep(7.,37.,z12+18.*drift12+11.*line12+7.*sin(.049*x12)-13.*(1.-smoothstep(48.,161.,abs(x12))));
 float scrub12=run12*smoothstep(2.95,5.56,earth.y+1.6*line12);
 float beach12=(1.-smoothstep(5.74,9.73,earth.y+2.77*drift12+line12))*(1.-.978*scrub12);
 if(beach12>.001){
  float focus12=1.-smoothstep(37.,128.,distance(earth,cameraPosition));
  float lip12=earth.y+.63*line12+.22*(d-.5)+.57*drift12;
  float foam12=abs(lip12-1.22);
  float edge12=1.-smoothstep(.084,.54,foam12);
  float wet12=1.-smoothstep(.16,2.37,lip12);
  float dust12=texture2D(grain,c12*vec2(.064,.111)).r-.5;
  float step12=clamp((-x12+.66)/36.,0.,1.);
  float bend12=3.17-23.45*step12*step12*(1.4-.4*step12)+1.24*sin(.15*x12+.4);
  float path12=abs(z12-bend12)+max(0.,abs(x12+17.8)-18.7);
  float turn12=abs(z12+20.+1.06*(x12+36.)+.92*sin(x12*.24))+max(0.,abs(x12+55.)-20.);
  float hut12=abs(z12+.19*x12-3.6+1.23*cos(.26*x12))+max(0.,abs(x12+23.)-37.);
  float foot12=min(path12,min(turn12,hut12));
  float skid12=min(abs(x12-29.9-.39*sin(.48*z12)),abs(x12+29.73-.44*cos(.33*z12)))+max(0.,abs(z12+14.)-15.);
  float drag12=1.-smoothstep(.052,.393,abs(skid12-.74)+.23*dust12);
  float trail12=1.-smoothstep(.51,2.46,foot12+1.34*line12+.69*chips12);
  float rim12=1.-smoothstep(.06,.47,abs(foot12-1.97+.49*line12));
  // Ripples break rather than crossing the whole beach as one stripe.
  float weave12=texture2D(grain,vec2(.0024*x12,.0224*z12+.0036*x12+.008*line12)).r-.5;
  float tide12=z12+.12*x12+1.13*sin(.21*x12-.08*z12)+.32*drift12+.17*line12;
  float ridge12=.48*sin(tide12*4.04+4.*weave12)+.27*cos(1.82*tide12+4.71*chips12)+.25*cos(11.3*tide12+1.39*weave12);
  float scatter12=.477*line12+.48*dust12+.88*chips12+.31*drift12;
  float shell12=smoothstep(.344,.59,scatter12);
  float strand12=1.-smoothstep(.16,1.31,abs(tide12-8.71+1.9*cos(.147*x12))) ;
  float dry12=1.-smoothstep(-.71,.041,-lip12);
  vec3 sand12=mix(vec3(.531,.341,.149),vec3(.823,.711,.498),.528+.62*drift12+line12*.37);
  float pits12=smoothstep(.176,.581,-scatter12)*(.48+.52*focus12);
  sand12*=1.+.51*chips12+.19*dust12+.17*weave12+.17*line12;
  sand12*=1.+(.065+.105*focus12)*ridge12*(1.-.81*trail12)-.22*pits12+.221*shell12;
  sand12=mix(sand12,sand12*vec3(.513,.436,.324),trail12*(.786+.23*weave12)+.239*rim12);
  float grassline12=smoothstep(74.,146.,abs(x12))*(1.-smoothstep(2.16,3.53,lip12));
  float cusps12=.57+.17*sin(.123*x12+.062*z12)+.71*line12+.46*drift12+.317*chips12;
  float lace12=grassline12*smoothstep(.513,.911,cusps12)*smoothstep(.12,.97,lip12);
  sand12=mix(sand12,vec3(.214,.199,.071)*(.84+.57*line12+.28*dust12),.83*lace12);
  sand12*=1.-.364*drag12-.236*strand12-.318*edge12-.311*wet12;
  sand12*=1.-.149*rain-.097*rain*wet12;
  float border12=1.-smoothstep(.71,1.2,max(abs(x12)/47.,abs(z12-13.4)/9.2));
  float grass12=smoothstep(.03,.391,scatter12+.273*drift12+.071*ridge12)*border12*(1.-.78*trail12);
  sand12=mix(sand12,vec3(.184,.236,.047)*(.81+.44*line12+.49*chips12),grass12*.9);
  vec3 talus12=mix(vec3(.193,.202,.149),vec3(.446,.426,.299),.44+.369*weave12+.44*line12);
  talus12*=1.-.271*edge12+.41*chips12+.217*dust12;
  vec3 wash12=mix(talus12,sand12,smoothstep(-3.,.47,lip12+.331*line12));
  float shelf12=smoothstep(.61,.94,dry12)*(1.-smoothstep(1.2,3.13,lip12));
  wash12+=shelf12*vec3(.046,.039,.036)*max(0.,.49+ridge12);
  diffuseColor.rgb=mix(diffuseColor.rgb,wash12,.87*beach12*coverage12*smoothstep(-12.,-4.,earth.y));
 }
 if(earth.y>2.37){
  vec3 n12=normalize(cross(dFdx(earth),dFdy(earth)));
  float ridgeCover12=smoothstep(-.186,.293,drift12+.41*line12+.219*sin(.146*x12+.104*z12)+.138*cos(.076*x12-.042*z12));
  float wall12=smoothstep(.078,.429,1.-abs(n12.y)+line12*.197)*(.18+.82*ridgeCover12);
  float layer12=.052*earth.y-.003*x12+.021*z12+.26*drift12+.119*line12+.109*sin(.064*x12-.093*z12);
  float seam12=smoothstep(.38,.489,abs(fract(layer12*3.)-.5));
  float shadow12=sin(.051*x12+.022*z12)+cos(.083*z12+.041*x12);
  vec3 basalt12=vec3(.244,.207,.141)*(.813+.33*d+.39*chips12+.26*line12-.32*seam12);
  vec3 fern12=mix(vec3(.037,.102,.038),vec3(.252,.321,.076),clamp(.53+.183*shadow12+.89*drift12+.61*line12,0.,1.));
  fern12=mix(fern12,vec3(.292,.287,.096)*(.94+.69*line12+.49*drift12),.61*run12*(1.-smoothstep(4.3,11.,earth.y)));
  fern12*=.933+.461*chips12+.272*(d-.5)+.28*line12;
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(fern12,basalt12,wall12),.911*coverage12*(1.-beach12));
 }
}
`
