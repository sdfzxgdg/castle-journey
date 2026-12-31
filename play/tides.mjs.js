// A camera-centred ocean patch with an uninterrupted outer apron. World-space
// phases keep waves attached to the sea when the camera turns or moves.
export function southSurface(T){
 const g=new T.PlaneGeometry(2,2,176,176),a=g.attributes.position
 function metres(q){
  const r=Math.abs(q*88)
  return Math.sign(q)*(1.19*r+.000087*r**3.35+15600*(Math.max(0,r-81)/7)**4)
 }
 for(let i=0;i<a.count;i++)a.setXY(i,metres(a.getX(i)),metres(a.getY(i)))
 g.computeBoundingSphere()
 return g
}
export const southernLight=`
float zoneAt(vec2 u) {
 float inletN=smoothstep(2820.,3230.,u.x)*(1.-smoothstep(9070.,9500.,u.x))*(1.-smoothstep(570.,932.,u.y));
 return inletN+smoothstep(3690.,3960.,u.x)*(1.-smoothstep(7130.,7410.,u.x))
       *smoothstep(4850.,5130.,u.y)*(1.-smoothstep(6580.,6840.,u.y));
}
float calmBay(vec2 u){
 float lee=1.-smoothstep(.6,1.12,length((u-vec2(5420.,6412.))/vec2(221.,138.)));
 float cove=1.-smoothstep(.75,1.08,length((u-vec2(6900.,5656.))/vec2(250.,197.)));
 float quay=1.-smoothstep(69.,158.,min(length(u-vec2(4020.,6293.)),length(u-vec2(6090.,5270.))));
 float mouthN=(1.-smoothstep(115.,381.,abs(u.x-5415.)))*(1.-smoothstep(700.,968.,u.y))*smoothstep(80.,602.,u.y);
 return max(max(lee,cove),max(quay*.78,mouthN*.86));
}
vec3 swell(vec2 u){
 // A small amount of sideways refraction changes both crest spacing and
 // the position of the break. No repeating white lattice from the air.
 float blur=1.32*sin(.028*u.x+.036*u.y+.19*tm)+1.23*cos(.072*u.x-.013*u.y-.143*tm);
 float w1=dot(u,vec2(.145,.195))-tm*1.42+blur;
 float w2=dot(u,vec2(.339,.087))-tm*1.92;
 float w3=dot(u,vec2(-.18,.49))-tm*2.28-blur*.63;
 return vec3(.53*sin(w1)+.24*sin(w2)+.13*sin(w3),
  .077*cos(w1)+.081*cos(w2)-.023*cos(w3),
  .103*cos(w1)+.021*cos(w2)+.064*cos(w3));
}
`
export const currentVertex=`
 varying vec3 p;varying float lakePlane;varying float bedDepth;uniform float tideLevel;
 uniform float tm;uniform sampler2D depthMap;
 ${southernLight}
 void main(){
  p=(modelMatrix*vec4(position,1.)).xyz;
  lakePlane=step(.1,p.y);bedDepth=lakePlane*max(0.,uv.x);if(uv.x< -1.)p.y+=tideLevel*uv.y;float band=zoneAt(p.xz);
  if(band>.001&&abs(p.y)<.05){
   float dry=texture2D(depthMap,(p.xz/8.+.5)/vec2(1401.,976.)).r;
   float exposure=1.-.92*calmBay(p.xz);
   p.y+=band*exposure*smoothstep(.42,.65,dry)*(1.-smoothstep(180.,373.,distance(cameraPosition.xz,p.xz)))*swell(p.xz).x*.63;
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }
`
export const currentNormal=`
 float southSea=zoneAt(p.xz)*(1.-lakePlane);
 float lee=0.;vec3 crests=vec3(0.);
 if(southSea>0.&&sub<.5){
  lee=calmBay(p.xz);crests=swell(p.xz);
  // The small physical wave patch ends 373 m away. In long aerial views
  // fade each unresolved crest before it can alias into a moire pattern.
  float distantN=1.-smoothstep(125.,483.,distance(cameraPosition,p));
  if(p.z<960.)crests*=distantN;
  vec2 shape=(1.-lee*.87)*crests.yz*smoothstep(.436,.57,deep);
  n=normalize(mix(n,vec3(.103*a*(1.46-lee)-shape.x,1.,.113*b*(1.53-lee)-shape.y),southSea));
 }
`
export const currentColour=`
 if(southSea>.001&&sub<.5){
  float close=1.-smoothstep(370.,1280.,L);
  float reef=1.-smoothstep(.50,.65,deep+.028*b+.039*a);
  float tint=w(p.xz*.00064)+.57*w(p.xz*.0023);
  float bright=clamp(1.-smoothstep(.44,.98,deep+.064*tint)+.13*tint,0.,1.);
  vec3 bottle=mix(vec3(.036,.257,.399),vec3(.032,.606,.662),bright);
  vec3 surf=mix(bottle,vec3(.23,.796,.737),reef);
  surf+=vec3(.066,.078,.078)*(a+b+.51*crests.x)*(1.-lee*.64);
  surf=mix(surf,vec3(.748,.877,.955),.084+.64*f);
  float gleam=max(0.,dot(reflect(-v,n),lightDir));
  surf+=vec3(.996,.86,.65)*(pow(gleam,210.)*.71+.15*pow(gleam,32.));
  float foam=(1.-smoothstep(.428,.47,deep+.012*a-.006*sin(260.*deep-tm*1.64+3.*b)));
  float gust=w(p.xz*.00035+vec2(.001,.0007)*tm)+.54*w(p.zx*.00149);
  float roller=smoothstep(.55,.97,crests.x+.55*a+.47*b+.39*gust)*(1.-lee)*smoothstep(.47,.583,deep);
  roller*=smoothstep(-.29,.41,gust+.71*b)*(1.-.8*smoothstep(87.,361.,L));
  surf+=vec3(.072,.106,.13)*gust;
  float lace=smoothstep(-.08,.37,a+.39*b+sin(339.*deep-tm*1.32+1.9*tint)*.28);
  float tide=clamp(.76*foam*lace+.57*roller,0.,1.);
  surf=mix(surf,vec3(.91,.983,.96),tide*.91);
  surf*=.63+.37*texture2D(inletAO,p.xz/vec2(11200.,7800.)).r;
  // Depth texture encodes sea level at 108/255 and 3.33 levels/metre.
  float chalkBay=(1.-smoothstep(210.,392.,length(p.xz-vec2(6900.,5656.))))*(1.-smoothstep(155.,460.,L));
  if(chalkBay>.001){
   float metres=max(0.,(deep-.42353)*76.5);
   float shoal=1.-smoothstep(.6,13.4,metres+1.7*tint);
   vec2 bed=p.xz+vec2(a,b)*.44;
   float pebble=w(bed*.0042)+.5*w(bed*.017);
   vec3 glass=mix(vec3(.008,.21,.32),vec3(.025,.74,.675),.18+.77*shoal);
   glass=mix(glass,vec3(.70,.84,.65),.68*(1.-smoothstep(.05,2.7,metres)));
   glass*=.91+.28*pebble+.14*tint;
   vec2 phase=bed*1.8+vec2(.53,-.42)*tm;
   vec2 rays=sin(phase+1.75*sin(phase.yx*.64+tm*.78))+cos(phase.yx*1.51-.4*tm);
   float caustic=pow(max(.0,1.-abs(.53*rays.x+.47*rays.y)),9.);
   glass+=vec3(.41,.51,.34)*caustic*shoal*(1.-smoothstep(24.,114.,L));
   glass=mix(glass,vec3(.52,.8,.92),.065+.45*f);
   glass+=vec3(1.,.84,.51)*(.42*pow(gleam,34.)+1.4*pow(gleam,235.));
   float edge=metres+.22*sin(1.48*tm+6.*tint)+.22*a;
   float froth=(1.-smoothstep(.04,.38,abs(edge-.26)))+(.38+.25*b)*(1.-smoothstep(.12,.24,abs(edge-1.23)));
   glass=mix(glass,vec3(.98,1.,.96),clamp(froth*(.69+.6*pebble)+.32*tide,0.,1.));
   surf=mix(surf,glass,chalkBay*.89);
  }
  if(hasReflection>1.5&&hasReflection<2.5&&L<470.){
   vec4 clip=specularView*vec4(p,1.);
   vec2 uv=clip.xy/clip.w*.5+.5;
   uv+=vec2(.011,.037)*vec2(a+.56*b,b+.21*crests.x)*(1.41-.61*lee);
   float fade=smoothstep(0.,.019,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)))*(1.-smoothstep(154.,458.,L));
   vec4 bounce=texture2D(boats,clamp(uv,vec2(.001),vec2(.999)));
   vec3 light=pow(max(vec3(0.),bounce.rgb),vec3(.455))*vec3(.67,.76,.78)+surf*.124;
   surf=mix(surf,light,fade*bounce.a*(.38+.39*f-.15*chalkBay)*(.7+.3*lee));
  }
  // A broken V and a bubbly centre die away behind the current hull.
  if(wakeVec.z>0.01){
    vec2 pt=p.xz-wakeVec.xy;
    vec2 axis=vec2(sin(wakeVec.w),cos(wakeVec.w));
    float aft=-dot(pt,axis),across=abs(dot(pt,vec2(axis.y,-axis.x)));
    float line=abs(across-(3.85+.253*(aft+3.))+a*2.8+.82*sin(aft*.49+tm*1.3));
    float foamV=(1.-smoothstep(.56,1.72,line))*(.61+.35*b);
    float eddies=(1.-smoothstep(2.,6.,across))*smoothstep(-.3,.43,a+.23*sin(aft+tm*2.));
    float wake=smoothstep(-5.,1.,aft)*(1.-smoothstep(11.,52.,aft))*max(foamV,eddies*.6);
    surf=mix(surf,vec3(.944,.986,1.),wake*wakeVec.z);
  }
  c=mix(c,surf,southSea*close*.88);
 }
`
export const strandFinish=`
   vec2 ha=p-vec2(4020.,6250.);
   vec2 palm=p-vec2(5420.,6510.);
   vec2 villa=p-vec2(6090.,5230.);
   vec2 inlet=p-vec2(6900.,5770.);
   float sandBank=1.-smoothstep(155.,240.,length((palm+vec2(0.,41.))*vec2(.74,1.51)));
   float chalk=1.-smoothstep(238.,365.,length((inlet+vec2(0.,92.))*vec2(.88,1.06)));
   float apron=1.-smoothstep(.76,1.,max(abs(ha.x)/134.,abs(ha.y+8.)/85.)+.055*(d-.5));
   float drive=1.-smoothstep(13.,24.,abs(ha.x)+1.4*(fine-.5));
   vec3 gravel=mix(vec3(.202,.148,.111),vec3(.437,.348,.27),.76*d+.24*stain)*(.76+.49*fine);
   vec3 rails=mix(gravel,vec3(.3,.267,.208)*(.62+.75*d),drive);
   baseLand=mix(baseLand,rails,apron*(1.-cliffs*.67));
   float gravelWay=(1.-smoothstep(10.,13.,abs(villa.x)+.7*d))*(1.-smoothstep(39.,48.,abs(villa.y+5.)));
   baseLand=mix(baseLand,vec3(.43,.31,.192)*(.56+.86*d),gravelWay);
   vec3 surfSand=vec3(.887,.73,.461)*(.65+.71*d+.19*(fine-.5));
   float wash=1.-smoothstep(.27,1.65,earth.y+.22*d+.16*sin(5.*earth.y+stain));
   surfSand=mix(surfSand,vec3(.278,.208,.146)*(.7+.73*d),wash*.86);
   float strand=max(chalk*(1.-smoothstep(5.5,12.,earth.y)),sandBank*(1.-smoothstep(3.9,7.,earth.y+1.7*(stain-.5))));
   baseLand=mix(baseLand,surfSand,strand*(1.-cliffs*.8));
   baseLand=mix(baseLand,vec3(.64,.522,.381)*(.64+.61*series+.37*fine),chalk*cliffs*smoothstep(2.,21.,earth.y)*.9);
`

