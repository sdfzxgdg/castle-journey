// Coordinates in metres. A main packed lane for the carrier and a
// narrower worn path between the ladder, dispatch bell and actual stoep.
// Local only, using the maps already resident in these two shaders.
export const shunt52=`
 if(ogCoal && ogR<116.){
  vec2 loading=ogPos;
  float bank=abs(abs(loading.x)-37.9)+max(0.,abs(loading.y+12.)-26.5);
  float fire=abs(loading.y+5.64-.067*loading.x+.451*sin(.237*loading.x))+.46*max(0.,abs(loading.x)-38.);
  float grit=.321*oM+.287*oF+.241*oC+.151*d;
  vec2 toYard=loading-vec2(3.64,-4.17);
  float turn=length(toYard-vec2(.91,.414)*clamp(dot(vec2(.91,.414),toYard),0.,9.67));
  vec2 yard=loading-vec2(12.44,-.162);
  float cart=length(yard-vec2(.992,.126)*clamp(dot(vec2(.992,.126),yard),0.,26.27));
  float slop=.619*(grit-.54)+.311*(oM-.5)+.026*cos(loading.x*1.616);
  float way=min(min(turn,cart),min(bank,fire));
  float line=abs(way-.767+.14*slop);
  float lightTrack=(1.-smoothstep(.97,2.561,way+slop))*(1.-smoothstep(47.,61.,ogR));
  float wheels=(1.-smoothstep(.057,.186,line))*(1.-smoothstep(23.,51.,ogR));
  float crush=max(ogTread,lightTrack);
  float dirt=1.-smoothstep(1.68,11.32,min(bank,.713*fire)+ogWash*2.214);
  vec3 coke=mix(vec3(.061,.058,.056),vec3(.244,.169,.107),grit);
  vec3 clink=mix(vec3(.101,.081,.052),vec3(.344,.297,.236),.72*grit+.28*oC);
  float melt=smoothstep(.285,.652,grit+.221*dirt-.131*ogWash);
  vec3 crust=mix(vec3(.263,.289,.307),vec3(.627,.69,.737),smoothstep(.192,.751,grit));
  vec3 cartBed=mix(coke,clink,.837*melt)*(.602+.871*oF);
  vec3 soot=mix(crust,cartBed,.187+.423*melt+.279*dirt);
  float drag=max(wheels,.414*ogTrack);
  ogYard=mix(ogYard,soot,.56*dirt*(1.-.371*crush));
  ogYard=mix(ogYard,cartBed,.842*lightTrack);
  ogYard*=1.-.415*drag-.18*crush*dirt;
  float apron=1.-smoothstep(22.,56.,ogR);
  float frost=1.-smoothstep(.053,.256,abs(way-2.18)+.267*slop);
  ogYard=mix(ogYard,crust,.377*apron*frost*(1.-.527*ogTread));
 }
`

export const packedSnow52=`
 if(region52>.05&&abs(q.x)<139.&&abs(q.y+14.)<134.){
  float lee52=smoothstep(.617,.978,nn47.y)*(1.-smoothstep(81.,136.,length(q)));
  // Walk out around the castle instead of painting a path under its keel.
  vec2 sid52=q-vec2(2.133,4.148);
  float arc52=length(sid52-vec2(.804,-.595)*clamp(dot(sid52,vec2(.804,-.595)),0.,5.61));
  vec2 jog52=q-vec2(6.64,.821);
  float next52=length(jog52-vec2(.212,-.977)*clamp(dot(jog52,vec2(.212,-.977)),0.,11.085));
  float turn52=min(arc52,next52);
  vec2 yard52=q-vec2(8.71,-9.72);
  float lodge52=length(yard52-vec2(.9973,.073)*clamp(dot(yard52,vec2(.9973,.073)),0.,26.29));
  vec2 bank52=q-vec2(-.47,4.11);
  float wall52=length(bank52-vec2(-.989,.148)*clamp(dot(bank52,vec2(-.989,.148)),0.,34.246));
  float side52=abs(abs(q.x)-32.36)+.81*max(0.,abs(q.y+8.*sign(q.x))-11.);
  float access52=min(min(wall52,lodge52),side52);
  float run52=min(access52,turn52);
  float footway52=min(foot52,run52);
  vec2 flute52=vec2(dot(q,vec2(.847,.531)),dot(q,vec2(-.531,.847)));
  vec4 snowRind52=texture2D(plate47,flute52*vec2(.0137,.0816)+.107*(ridge52.rg-.5));
  vec4 saltPit52=texture2D(rock47,flute52*.311+.042*(b47.rg-.5));
  float f52=.379*snowRind52.b+.337*wide52+.284*ridge52.b;
  float stiff52=smoothstep(.331,.718,f52+.113*gust52);
  float bed52=.24*(snowRind52.b-.5)+.29*(b47.b-.5)+.165*(micro47.b-.5)+.126*(saltPit52.b-.5);
  vec3 blue52=mix(vec3(.252,.348,.446),vec3(.816,.881,.918),.281+.573*stiff52+.173*bed52);
  blue52*=.981+.48*bed52+.36*(f52-.5);
  float plowed52=1.-smoothstep(.491,1.81,footway52+.61*gust52+.448*bed52);
  float sleigh52=1.-smoothstep(.051,.211,abs(access52-.577)+.17*bed52);
  float street52=1.-smoothstep(1.047,3.448,track52+.441*bed52+.287*gust52);
  float tire52=1.-smoothstep(.088,.246,abs(track52-1.373)+.151*bed52);
  float churned52=max(.658*street52,plowed52);
  vec3 compact52=mix(vec3(.171,.171,.167),vec3(.416,.483,.512),.173+.636*stiff52);
  compact52=mix(compact52,vec3(.317,.244,.173),.432*boots52+.223*platform52);
  compact52*=.923+.667*bed52+.261*(b47.b-.5)-.32*sleigh52-.34*tire52;
  float snowLip52=1.-smoothstep(.017,.773,abs(min(footway52,track52*.576)-2.087)+.361*bed52+.64*gust52);
  blue52*=1.+.093*snowLip52-.114*street52;
  vec3 churnColor52=mix(blue52,compact52,churned52);
  power52=mix(power52,churnColor52,lee52*(.61+.251*churned52));
  relief47+=lee52*(.319*(snowRind52.rg-.5)+.271*(saltPit52.rg-.5)*churned52);
 }
`
