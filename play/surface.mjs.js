// Local-space mapping keeps fibres attached to deforming skin. All surface
// families share one draw material per district, including cast-shadow passes.
const vary=`varying vec3 vRest; varying vec3 vPlane;
varying vec4 vPaint; varying vec2 vBake;
`
const detail=`
uniform sampler2D paper;
vec3 pigment(vec3 q){return mix(q/12.92,pow((q+.055)/1.055,vec3(2.4)),step(vec3(.04045),q));}
vec3 artisanalNormal(vec3 p, vec3 n, float height){
 vec3 a=dFdx(p), b=dFdy(p), u=cross(b,n), v=cross(n,a);
 float h=dot(a,u);
 vec3 g=dFdx(height)*u+dFdy(height)*v;
 return normalize(n-sign(h)*g/max(abs(h),.0000003));
}
`
const finish=`
 float kind=floor(vPaint.w*255.+.5);
 vec3 clay=pigment(vPaint.xyz);
 vec3 axisN=abs(vPlane);
 vec2 st=axisN.y>max(axisN.x,axisN.z)?vRest.xz:(axisN.x>axisN.z?vRest.zy:vRest.xy);
 vec4 baseNoise=texture2D(paper,st*.47);
 vec4 dust=texture2D(paper,st*1.7);
 float grain=baseNoise.x-.5, pock=dust.b-.5;
 float rough=.81,metal=0.,relief=(grain*.0028+pock*.0014);
 vec3 addLight=vec3(0.);
 float variegated=(texture2D(paper,st*.096).x-.5);
 float sunlit=mix(.49,1.,vBake.y), occlusion=.28+.72*vBake.x;
 if(kind==0.||kind==17.){ // worn lime, stone mouldings
  float chalk=smoothstep(.61,.81,baseNoise.x*.66+dust.x*.34);
  float streak=texture2D(paper,st*vec2(.21,.08)).g;
  clay*=vec3(.969,.969,.984)+grain*.246+variegated*.28+pock*.13+streak*.07;
  clay=mix(clay,clay*vec3(.64,.59,.566),chalk*.42);
  clay=mix(clay,clay*vec3(.73,.78,.87),(1.-vBake.x)*.79);
  relief+=baseNoise.b*.0023;
  if(kind==0.){
   vec2 stone=st*vec2(1.27,2.55);stone.x+=.52*floor(stone.y);
   vec2 cell=fract(stone);
   float seam=1.-smoothstep(.02,.082,min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)));
   float aged=smoothstep(.53,.718,baseNoise.r*.27+texture2D(paper,st*.074).r*.68+.116*variegated);
   clay=mix(clay,clay*vec3(.787,.647,.511),aged*.639);
   relief+=.005*aged*(seam-.5);
   clay*=1.-.235*seam*aged;
  }
 }else if(kind==1.||kind==4.){
  float oak=texture2D(paper,st*vec2(.87,.51)).g-.5;
  float vein=.54*oak+.46*(dust.g-.5);
  clay*=1.+vein*(kind==1.?.71:.28)+variegated*.23+pock*.086;
  rough=kind==1.?.66:.47;relief=vein*.0038+grain*.0014;
 }else if(kind==2.||kind==12.||kind==16.){
  float mottled=grain*.35+variegated*.19+pock*.19+(baseNoise.b-.5)*.19;
  clay*=1.+mottled;relief=mottled*.016;
  rough=.72+grain*.25;
  if(kind==2.&&vRest.z>128.&&abs(vRest.x)>44.){
   // Warm limestone above a wet, algal wave-cut shelf.
   vec2 rock=vec2(vRest.x-.777*vRest.z,vRest.y+.139*vRest.x+.081*vRest.z);
   float layers=texture2D(paper,rock*vec2(.037,.189)).x;
   float worn=texture2D(paper,rock*.114).x;
   float bed=rock.y*2.74+.21*worn+.697*layers+.381*sin(rock.x*.715);
   float splits=1.-smoothstep(.026,.163,abs(fract(bed*.94)-.5));
   float edge=smoothstep(.152,.344,fract(bed))*(1.-smoothstep(.311,.481,fract(bed)));
   float moss=smoothstep(.47,.86,worn+.15*vPlane.y+.034*variegated);
   float water=smoothstep(.35,1.98,vRest.y+.275*layers+.3*worn);
   clay*=.68+.416*worn+.35*layers+.141*edge-.32*splits;
   clay=mix(clay,clay*vec3(.36,.67,.237),moss*.87*smoothstep(1.42,3.84,vRest.y+layers*.391));
   clay*=mix(vec3(.347,.551,.624),vec3(1.04,.947,.9),water);
   rough=.25+.63*water;
   relief+=.079*layers+.091*worn-.053*splits+.026*edge;
   addLight+=vec3(.045,.119,.118)*(1.-water);
  }
 }else if(kind==3.||kind==11.){
  rough=(kind==3.?.27:.49)+.159*grain;metal=.59;
  clay*=1.+grain*.31+variegated*.17;relief*=.3;
  addLight=clay*.166;
 }else if(kind==5.){
  vec2 roof=st*vec2(3.68,2.79);
  float row=floor(roof.y);roof.x+=.5*mod(row,2.);
  float roll=sin(roof.x*6.28318)*.5+.5;
  float lap=smoothstep(.74,.99,fract(roof.y));
  float patina=texture2D(paper,(floor(roof)+.5)/128.).r;
  float vis=1.-smoothstep(.21,.77,max(fwidth(roof.x),fwidth(roof.y)));
  clay*=.86+.26*grain+.18*pock+.19*patina+vis*(.24*roll-.3*lap-.07);
  relief+=vis*(.014*roll+.007*lap);rough=.68;
 }else if(kind==6.){
  // View-dependent cool sky on top, warm interior at low angles.
  float n=abs(dot(normalize(vViewPosition),normalize(vNormal)));
  float tint=clamp(.36+normalize(vViewPosition).y*.73+.24*(1.-n),0.,1.);
  vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
  vec2 parallax=st-vec2(axisN.x>axisN.z?eye.z:eye.x,eye.y)*.324/max(.36,n);
  float folded=.5+.5*sin(parallax.x*26.+.7*sin(parallax.y*2.9));
  float blinds=smoothstep(.28,.32,fract((parallax.x+.33*sin(vRest.z+vRest.x))*.31));
  float lit=smoothstep(.545,.69,texture2D(paper,(floor(st*vec2(.38,.32))+.5)/64.).r);
  clay*=.71+.26*grain;
  float drape=(.17+.116*folded)*blinds;
  vec3 room=mix(vec3(.019,.015,.005),vec3(.23,.097,.017),lit)+vec3(.234,.143,.075)*drape;
  addLight=mix(room,vec3(.097,.214,.301),tint)*(.64+variegated*.49);
  addLight+=vec3(.33,.42,.49)*pow(1.-n,3.);
  rough=.11;metal=.26;relief=grain*.00026;
 }else if(kind==7.||kind==13.){
  clay*=1.+.24*grain+.29*(dust.g-.5);relief*=.72;
 }else if(kind==8.){
  float a=texture2D(paper,vec2(vRest.x+.71*vRest.z,vRest.y)*.31).b;
  float b=texture2D(paper,vec2(vRest.x-.341*vRest.z,vRest.y)*.21).r;
  clay*=.72+.57*grain+.29*pock+.411*a+.362*b;
  clay*=mix(vec3(.58,.76,.69),vec3(1.23,1.14,.91),smoothstep(.27,.74,b*.66+a*.34));
  float back=clamp(.5+.48*vPlane.y,0.,1.);
  clay*=mix(vec3(.47,.642,.701),vec3(1.423,1.178,.891),smoothstep(.146,.854,.341*back+.363*a+.296*b));
  relief=grain*.005+pock*.003;
  addLight=clay*mix(vec3(.062,.104,.052),vec3(.543,.434,.137),smoothstep(.265,.809,.53*back+.47*b));
 }else if(kind==9.){
  addLight=clay*vec3(2.1,1.46,1.05);rough=.36;
 }else if(kind==10.){
  float crust=texture2D(paper,st*4.9).b-.5;
  clay*=1.+crust*.49+grain*.33+dust.r*.08;
  clay=mix(clay,vec3(.935,.695,.421),.29*smoothstep(.15,.4,crust));
  rough=.69;relief=.0019*crust+.0017*grain;addLight=clay*vec3(.21,.108,.057);
 }
 // On the bakery floor, project the sun backwards through the actual
 // shopfront openings and timber divisions. The sill cuts off the near edge.
 if(vRest.x>11.59&&vRest.x<24.29&&vRest.z>7.67&&vRest.z<18.32&&vRest.y>=18.&&vRest.y<20.9){
  float spill=exp(-.66*length((vRest-vec3(18.13,19.62,10.45))*vec3(.52,1.,1.)));
  addLight+=clay*vec3(.522,.269,.108)*spill;
  float paneDistance=(18.38-vRest.z)*.986;
  float windowHeight=vRest.y+paneDistance;
  float foot=vRest.x-paneDistance;
  float side=smoothstep(.035,.125,abs(fract((foot-18.)/1.039+.5)-.5));
  float sky=smoothstep(19.01,19.15,windowHeight)*(1.-smoothstep(20.216,20.468,windowHeight))*side;
  float trim=1.-smoothstep(5.68,6.27,abs(foot-18.));
  float fromLane=smoothstep(11.86,12.55,vRest.z+vRest.x-11.5)*(1.-smoothstep(14.82,15.28,vRest.z+vRest.x-11.5));
  float slope=fromLane*(1.-smoothstep(20.53,20.79,vRest.y+vRest.x-11.49));
  addLight+=clay*vec3(.871,.522,.237)*(sky*trim+.506*slope)*max(0.,vPlane.y);
 }
 diffuseColor.rgb=clay*occlusion*sunlit;
 totalEmissiveRadiance+=addLight;
`
const fur=`
 float kind=floor(vPaint.w*255.+.5);
 vec3 clay=pigment(vPaint.xyz);
 // Two projections fixed to the bind pose. Blending coordinates by the
 // interpolated normal had made concentric rings across hips and legs.
 vec3 p=vRest;
 vec2 coat=vec2(p.x+.715*p.z,p.y+.093*p.z);
 vec4 fleece=texture2D(paper,coat*vec2(.93,.76));
 vec4 wisps=texture2D(paper,vec2(p.z*1.786+.413*p.x,p.y*1.142));
 float grain=.57*fleece.a+.43*wisps.a-.5;
 float rough=.87, metal=0.,relief=grain*.0029;
 float value=dot(clay,vec3(.27,.54,.19));
 float pale=smoothstep(.25,.63,value);
 float edge=pow(max(0.,1.-abs(dot(normalize(vNormal),normalize(vViewPosition)))),2.5);
 if(kind==15.){
  rough=.296;relief=0.;totalEmissiveRadiance+=clay*vec3(.083,.07,.048);
 }else{
  rough=.57+.31*pale;
  // Lay the finer nap down over the sternum, and sweep it aft
  // around the haunches and both trains. Breaks are tied to the skin.
  float flank=smoothstep(.13,.36,abs(p.x))*(1.-smoothstep(1.,1.53,p.z));
  float fore=smoothstep(.58,1.28,p.y);
  float ripple=.022*sin(7.37*p.z-5.1*p.y+3.1*p.x)+.014*sin(11.*p.x+4.7*p.y);
  float tuft=texture2D(paper,vec2(p.x+.412*p.z+ripple,p.y*1.197)).g-.5;
  float comb=p.x+.357*p.z+.075*sin(p.y*2.39+p.z*1.3)+ripple;
  float sideNap=p.y-.503*p.z+.169*abs(p.x)+ripple;
  vec2 line=vec2(comb,sideNap)+.007*tuft+.0016*grain;
  vec2 filt=1.-smoothstep(vec2(.0026),vec2(.015),fwidth(line));
  vec2 fine=(.69*sin(347.6*line+2.1*wisps.a)+.46*cos(197.8*line+5.1*fleece.r))*filt;
  float hair=mix(fine.x,fine.y,flank*fore);
  float ruff=smoothstep(1.,1.73,p.y)*(1.-smoothstep(1.08,1.59,p.z))*smoothstep(-.2,.67,p.z);
  float saddle=smoothstep(1.37,2.05,p.y+.126*tuft)*(1.-smoothstep(.24,1.52,p.z));
  float chest=1.-smoothstep(.1,.54,abs(p.x));
  clay*=1.+grain*.23+(.094*hair+.21*tuft)*pale+(fleece.r-.5)*.112;
  // Chest and tail share a warm undercoat. A stripe of cool guard hair
  // at the nape follows the crest, with no seam at the shoulder blade.
  float lane77=smoothstep(1.52,2.07,p.y+.073*tuft-.69*abs(p.x));
  float crest77=mix(.51,1.,lane77)*(.75+.3*tuft+.11*hair);
  clay*=mix(vec3(1.),vec3(.68,.701,.751)+.127*fleece.r,(ruff+saddle*.57)*crest77);
  float mask77=smoothstep(1.09,1.46,p.z)*smoothstep(1.81,2.125,p.y);
  float cheek77=abs(p.x)-.43*(p.y-2.25)+.08*sin(p.z*4.)+.01*fleece.a;
  float tuft77=(sin(cheek77*423.+2.4*wisps.a)+.45*cos(cheek77*188.+4.5*fleece.a))*(1.-smoothstep(.003,.014,fwidth(cheek77)));
  clay*=1.+mask77*pale*(.042*tuft77-.036*hair);
  clay*=1.+.033*chest*pale;
  relief+=pale*hair*.00053;
  // Lock coordinates come from Blender, on the same skinned vertices
  // as each crest. A tapered grain fans out along it, with a darker root.
  float lock52=1.-step(.95,vBake.y);
  float along52=vBake.y*1.14865;
  float across52=vBake.x+.037*sin(6.4*along52+7.11*vBake.x);
  float striation52=(.64*sin(64.9*across52+2.68*along52)+.57*cos(90.7*across52-3.1*along52)+.26*cos(38.1*across52+6.53*along52));
  striation52*=1.-smoothstep(.012,.104,fwidth(across52));
  float seam52=pow(abs(2.*vBake.x-1.),2.);
  float depth52=mix(.73,1.13,smoothstep(.15,.86,along52));
  clay*=mix(1.,depth52+.219*striation52-.092*seam52,lock52);
  relief+=striation52*.00041*lock52;
  clay*=mix(vec3(.82,.735,.643),vec3(1.),smoothstep(.04,.299,vRest.y+grain*.043));
  clay*=mix(vec3(.91,.943,.963),vec3(1.,.991,.976),smoothstep(.1,2.28,vRest.y));
  float paws=1.-smoothstep(.109,.37,vRest.y+grain*.048);
  rough-=paws*.29;
  clay=mix(clay,clay*vec3(.846,.851,.874),paws);
  clay*=mix(vec3(1.),vec3(.922,.939,.965),pale);
  totalEmissiveRadiance+=clay*(vec3(.071,.08,.091)+edge*vec3(.229,.20,.158))*pale;
 }
 diffuseColor.rgb=clay;
`
export function surface(T,paper,coat,village=false){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.84})
 const time=m.userData.clock={value:0}
 m.name=coat?'Pearl guard hair':'Lime, clay and oak'
 m.customProgramCacheKey=()=>coat?'canidV1':village?'ruralV1':'harborV1'
 m.onBeforeCompile=s=>{
  s.uniforms.paper={value:paper};s.uniforms.bayTime=time
  s.vertexShader='uniform float bayTime; attribute vec4 paint; attribute vec2 bake;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vRest=position; vPlane=normal; vBake=bake; vPaint=paint;
   float tag=floor(paint.w*255.+.5);
   if(tag==8.){
    float mov=.031*sin(bayTime*1.51+position.x*.91+position.z*.492)+.014*cos(bayTime*2.7+position.y*2.);
    transformed.x+=mov;transformed.y+=.32*mov;
   }else if(tag==9.&&position.x>20.0&&position.x<22.0&&position.z>8.64&&position.z<9.153){
    float rise=max(0.,position.y-19.176);
    transformed.y+=rise*.21*sin(bayTime*14.1+position.x*8.6);
    transformed.x+=rise*.12*sin(bayTime*8.26+position.x*13.6);
   }
  `)
  s.fragmentShader=vary+s.fragmentShader.replace('void main() {',detail+'\nvoid main() {')
   .replace('#include <color_fragment>',coat?fur:finish)
   .replace('#include <opaque_fragment>',coat?'#include <opaque_fragment>':`
    vec3 roadRay=normalize(vRest-(cameraPosition-vec3(5140.,0.,4510.)));
    float along=pow(clamp(dot(roadRay,normalize(vec3(-.68,.68,.69))),.0,1.),4.);
    float density=1.-exp(-.00039*max(0.,length(vViewPosition)-7.));
    outgoingLight=mix(outgoingLight,vec3(.615,.698,.814)+vec3(.49,.207,.079)*along,density);
    outgoingLight+=vec3(.089,.048,.021)*along*smoothstep(9.,38.,length(vViewPosition));
    #include <opaque_fragment>`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor = rough;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor = metal;')
   .replace('#include <normal_fragment_maps>','normal=artisanalNormal(-vViewPosition,normal,relief);')
  if(village)s.uniforms.rain=m.userData.rain
  if(village)s.fragmentShader='uniform float rain,bayTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    if(vRest.y<1.8&&vRest.x> -39.65&&vRest.x< -21.95&&vRest.z> -61.&&vRest.z< -51.){
     vec2 win=vec2(vRest.x+.34*(vRest.z+53.5),vRest.y+.59*(-53.5-vRest.z));
     float grid=smoothstep(.009,.063,abs(fract(win.x*.85)-.5))*smoothstep(.01,.069,abs(fract(win.y*1.76)-.5));
     float light=(1.-smoothstep(2.27,2.53,win.y))*smoothstep(.09,.22,win.y);
     float airy=texture2D(paper,win*.23+vec2(.01*sin(bayTime),.0)).r;
     light*=mix(grid,.97,1.-smoothstep(1.24,1.35,abs(win.x+31.)))*(.19+1.3*airy);
     outgoingLight+=diffuseColor.rgb*vec3(1.72,1.35,.81)*light*(1.-rain*.95);
    }
    #include <opaque_fragment>`).replace('vec3(5140.,0.,4510.)','vec3(3640.,114.,4710.)')
     // This adds light to linear RGB prior to the main fog pass. Keep the
    // local scattering near zero on the trees shared with the meadow.
    .replace('exp(-.00039*','exp(-.000035*')
    .replace('clay*occlusion*sunlit','clay*(.38+.62*occlusion)*(.42+.58*sunlit)')
    .replace('if(kind==7.||kind==13.){',`if(kind==7.||kind==13.){if(kind==13.&&vRest.y<.17){float thread=sin(vRest.z*482.);clay*=.95+.1*thread+.15*(dust.g-.5);relief+=thread*.0004;}`)
 }
 return m
}
