import * as T from '../vendor/three.module.min.js'
import {skyX,skyZ} from '../atlas.mjs.js'
import {wells} from '../dune/basin.mjs.js'
// A/B switch baked into both shaders. No new uniforms or quality mode.
const cullWeather97=true
// Altitude of the shadow cast by the terrain. Recompute only as the sun
// moves, independently of camera motion. Gentle slopes use the near atlas.
const mapCode=`
vec2 terrainUV(vec2 p){return (clamp(p,vec2(0.),vec2(11200.,7800.))*.125+.5)/vec2(1401.,976.);}
float metres(vec2 rg){return dot(rg,vec2(2040.,7.96875));}
vec2 rainUV(vec2 p){return (p/64.+.5)/vec2(177.,123.);}
`
const sunMap=`
varying vec2 v;
uniform vec3 lightDir;
uniform sampler2D topography;
${mapCode}
void main(){
 vec2 p=(v*vec2(701.,489.)-.5)*16.;
 float h=metres(texture2D(topography,terrainUV(p)).rg);
 float horizon=h-32.,occlusion=0.;
 vec2 dir=lightDir.xz/max(.001,length(lightDir.xz));
 float slope=lightDir.y/max(.001,length(lightDir.xz));
 // Denser sampling close to the receiver.
 float r=12.;
 for(int i=0;i<21;i++){
  vec2 q=p+r*dir;
  float H=metres(texture2D(topography,terrainUV(q)).rg);
  float ridge=H-r*slope;
  if(ridge>horizon){horizon=ridge;occlusion=r;}
  r=r*1.228+3.;
 }
 // Reuse the horizon target's spare channel for open-sky exposure.
 // Four neighbouring heights estimate the solid angle of nearby ridges.
 // This term stays fixed as the camera turns or drops to the valley floor.
 vec2 pitch120=vec2(48.,0.);
 vec4 banks120=vec4(
  metres(texture2D(topography,terrainUV(p+pitch120.xy)).rg),
  metres(texture2D(topography,terrainUV(p-pitch120.xy)).rg),
  metres(texture2D(topography,terrainUV(p+pitch120.yx)).rg),
  metres(texture2D(topography,terrainUV(p-pitch120.yx)).rg));
 vec4 crowd120=clamp((banks120-h-1.5)/48.,0.,1.);
 float enclosure120=dot(crowd120,vec4(.25));
 float n=floor(clamp((horizon+40.)*32.,0.,65535.));
 gl_FragColor=vec4(floor(n/256.),mod(n,256.),min(255.,sqrt(occlusion)*4.),255.*enclosure120)/255.;
}
`
const integrate=`
#include <packing>
varying vec2 v;
uniform sampler2D topography,horizon87,forecast87,distances,seaDepth,weather85,shadow87;
uniform vec2 halfLens;
uniform vec3 projection,distantEye52,lightDir;
uniform mat3 distantFrame52;
uniform mat4 toSun;
uniform vec4 front85,zone87,air87;
uniform float nearSea,detail,rain,hasMap87,localOverride;
uniform vec2 roomDepth52;
${mapCode}
float shadowRay(vec3 q){
 vec3 b=(toSun*vec4(q,1.)).xyz;
 vec3 edge=min(b,1.-b);
 float fade=smoothstep(.005,.105,min(min(edge.x,edge.y),edge.z))*hasMap87;
 if(fade<.001)return 1.;
 float z=unpackRGBAToDepth(texture2D(shadow87,b.xy));
 return 1.-fade*smoothstep(.0002,.0024,b.z-z);
}
void main(){
 float depth=texture2D(distances,v).r;
 if(roomDepth52.x>0.&&depth<=.125){gl_FragColor=vec4(0.);return;}
 if(nearSea>.001)depth=min(depth,texture2D(seaDepth,v).r);
 float z=projection.x/max(.000001,1.-depth*(1.-projection.x/projection.y));
 vec3 ray=distantFrame52*vec3((v*2.-1.)*halfLens,-1.);
 float L=min(2700.,z*length(ray));
 ray=normalize(ray);
 float mountain=zone87.x,dry=zone87.y,spore=zone87.z;
 float mist=0.,shafts=0.,slate=0.;
 float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 int steps=detail>.5?16:8;
 float inc=1./float(steps);
 vec3 beam=lightDir/max(.16,lightDir.y);
 for(int i=0;i<20;i++){
  if(i>=steps)break;
  float u=(float(i)+.46+.08*dither)*inc;
  float delta=(float(i)*2.+1.)*inc*inc*L;
  float t=u*u*L;
  vec3 p=distantEye52+ray*t;
  if(p.y>920.)continue;
  vec2 uv=terrainUV(p.xz);
  vec3 relief=texture2D(topography,uv).rgb;
  float dh=max(0.,p.y-metres(relief.rg));
  float top=1.-smoothstep(394.,890.,p.y);
  vec2 drift=(p.xz-.75*front85.xy)*vec2(.0064,.0058);
  float vapour=textureLod(weather85,drift+p.y*.0017,1.3).b;
  float river=texture2D(forecast87,rainUV(p.xz)).r;
  if(localOverride>=0.)river=mix(river,localOverride,1.-smoothstep(116.,171.,distance(p.xz,vec2(3640.,4668.))));
  float shower=mix(rain,river,smoothstep(46.,234.,t))*top;
  // Vertical rain bands drift across the valley. The field below is
  // the same one queried at the walker, independent of the camera.
  float rainVeil=shower*(.64+.86*vapour)*smoothstep(380.,730.,704.-p.y+345.);
  if(shower>.025){
   vec2 streak=(p.xz+vec2(.28,.095)*p.y-front85.xy)*vec2(.0038,.0018);
   rainVeil*=.75+1.55*smoothstep(.28,.72,textureLod(weather85,streak,2.).b)*smoothstep(80.,620.,t);
  }
  float nearGround=exp(-dh*(.021+.026*mountain));
  float hair=1.-smoothstep(56.,266.,t);
  float density=(.000054+nearGround*(.00039+.00009*relief.b+.00017*dry)+
    hair*(.00256*mountain*(1.-.85*smoothstep(24.,83.,dh))+.00082*spore+.000087*air87.x+.00026*air87.y))*
    (.47+1.13*vapour)*top;
  density+=.00107*rainVeil;
  float tau=density*delta*exp(-t*.00091)*smoothstep(.7,5.,t);
  float ridge=metres(texture2D(horizon87,(p.xz/16.+.5)/vec2(701.,489.)).rg)-40.;
  float lit=smoothstep(-3.,6.,p.y-ridge)*shadowRay(p);
  // Only shafts consume lit. Keep mist and the independent rain integral.
  if(!${cullWeather97}||(tau!=0.&&lit!=0.)){
   vec2 cloud=(p.xz+beam.xz*(704.-p.y)-front85.xy)*vec2(.00034,.000388);
   lit*=1.-.85*smoothstep(.435,.738,textureLod(weather85,cloud,2.4).b);
   if(!${cullWeather97}||max(mountain,spore)!=0.){
    vec2 leaf=(p.xz+beam.xz*(217.-p.y)-front85.xy*.024);
    float canopy=smoothstep(.403,.702,textureLod(weather85,leaf*.026,2.12).b);
    lit*=mix(1.,.026+1.96*canopy*canopy,max(mountain,spore));
   }
  }
  float luminance=lit*(1.-.78*shower);
  shafts+=tau*luminance*(.36+hair*(.82+3.7*mountain+.15*spore));
  mist+=tau;
  slate+=rainVeil*delta*.00142;
 }
 gl_FragColor=vec4(1.-exp(-vec3(mist,shafts,slate)),min(1.,log2(1.+z)/15.));
}
`
// The alpha channel stores logarithmic stop distance. Reject samples
// from the other side of a silhouette before upsampling the air column.
export const fogShader87=`
uniform sampler2D media87,horizon87;
uniform vec4 zone87,air87;
uniform float enabled87;
uniform vec3 islandCloud92;
uniform vec2 invAir87;
vec4 gather87(vec2 uv,float d,float w){
 vec4 q=texture2D(media87,uv);
 // A short, smooth tail keeps sloping treetops continuous without
 // averaging the distant sky into nearby geometry.
 float dz=(q.a-d)*24.;
 float weight=w/((1.+dz*dz)*(1.+dz*dz));
 return vec4(q.rgb,1.)*weight;
}
vec3 column87(vec2 uv,float z){
 vec2 u=uv/invAir87-.5,b=(floor(u)+.5)*invAir87,f=fract(u);
 float d=min(1.,log2(1.+z)/15.);
 vec4 q=gather87(b,d,(1.-f.x)*(1.-f.y))+gather87(b+vec2(invAir87.x,0.),d,f.x*(1.-f.y))+
        gather87(b+vec2(0.,invAir87.y),d,(1.-f.x)*f.y)+gather87(b+invAir87,d,f.x*f.y);
 // A thin tree can have four background neighbours. Avoid amplifying
 // their light or dropping the air column to zero at a leaf edge.
 vec3 media=q.rgb/max(.00001,q.a);
 float forest=zone87.x*(1.-smoothstep(225.,280.,distantEye52.y));
 float confidence=smoothstep(.012,.44,q.a);
 vec3 localAir=vec3(.24,.072,rain*.09)*(1.-exp(-z*.0105));
 // A short analytic extinction tail follows the full-resolution depth
 // behind the first rows. Never reconstruct a distant tree silhouette
 // from the coarse shadow integration grid.
 vec3 nearby=mix(media,localAir,forest*(1.-confidence));
 float travel=min(z,720.);
 float reach=1.-exp(-travel*(.00212+.00109*rain));
 vec3 distant=vec3(reach,.33*reach,.001*travel*rain);
 return mix(nearby,distant,forest*smoothstep(30.,112.,z)*.91);
}
// Integrate the length lit by each skylight up to the real scene depth.
// A gentle shear keeps scattered light near the well and off the far wall.
float skylight88(vec3 eye,vec3 dir,float limit88,vec3 hole){
 vec2 tilt=lightDir.xz*.077;
 vec2 d=dir.xz-tilt*dir.y;
 vec2 a=eye.xz-hole.xy+tilt*(213.-eye.y);
 float inv=1./max(.000001,dot(d,d));
 float t=-dot(d,a)*inv;
 float chord=hole.z*hole.z-dot(a+d*t,a+d*t);
 if(chord<=0.)return 0.;
 float extent=sqrt(chord*inv);
 float low=max(0.,t-extent),high=min(limit88,t+extent);
 float slope=abs(dir.y)<.0001?.0001:dir.y;
 high=min(high,(slope>0.?222.-eye.y:63.-eye.y)/slope);
 if(low>=high)return 0.;
 vec3 q=eye+dir*(low+high)*.5;
 float soft=smoothstep(.0,.59,chord/(hole.z*hole.z));
 float streak=.84+.11*sin(q.x*.76+q.z*.36)+.05*cos(q.z*2.91-q.x*.94);
 return soft*streak*(high-low)/(.94*hole.z+13.)*(.62+.38*smoothstep(65.,190.,q.y));
}
vec3 airColumn87(vec3 color,float distance87,vec3 ray,vec2 uv){
 vec3 q=column87(uv,distance87);
 vec3 world=distantEye52+ray*distance87;
 float y=dot(color,vec3(.24,.66,.10));
 float night=cycle52.z,solar=cycle52.x*(1.-.75*rain);
 float facing=max(0.,dot(normalize(ray),lightDir));
 float low=1.-smoothstep(.24,.88,lightDir.y);
 float skyPixel=smoothstep(projection.y*.978,projection.y*.999,distance87);
 float surface=(1.-skyPixel)*exp(-.85*haze*haze*distance87*distance87);
 float room=zone87.w;
 vec4 mask=texture2D(horizon87,(world.xz/16.+.5)/vec2(701.,489.));
 float ridge=dot(mask.rg,vec2(2040.,7.96875))-40.;
 float soften=2.3+12.*mask.b;
 float shadow=smoothstep(-soften,soften,ridge-world.y);
 float skyView=1.-.81*shadow;
 float sunlit=smoothstep(.046,.48,y);
 float warm=clamp(low*.64+.35*cycle52.y,0.,1.);
 vec3 sunColor=mix(vec3(1.,.894,.657),vec3(1.,.522,.216),warm);
 vec3 sunAir=mix(vec3(.24,.48,.712),sunColor,.19+.25*facing);
 sunAir=mix(sunAir,vec3(.206,.464,.336),.61*zone87.x);
 sunAir=mix(sunAir,vec3(.089,.465,.438),.85*zone87.z);
 sunAir=mix(sunAir,vec3(.171,.276,.411),min(1.,rain*.53+q.b*.98));
 sunAir=mix(sunAir,vec3(.017,.031,.062),night);
 // Directional falloff, with cool shade retained in warm daylight.
 float sunScreen=solar*surface;
 vec2 against=world.xz+lightDir.xz*(217.-world.y)/max(.16,lightDir.y)-front85.xy*.024;
 float grove=max(zone87.x,zone87.z*.63);
 float subCanopy=grove*(1.-smoothstep(218.,248.,world.y));
 // The two leaf terms both vanish outside the canopy or without direct sun.
 float leaves=(${cullWeather97}&&(sunScreen==0.||subCanopy==0.))?0.:textureLod(weather85,against*.026,2.12).b;
 float breaks=smoothstep(.47,.77,leaves);
 // The island is above the ground cloud deck. From a low, distant eye
 // adjacent crown and facade samples can be tens of metres apart. The
 // fine shadow field was making even a solid wall sparkle. Filter the
 // shadow lookup, not the scene, and stop it above the 704 m layer.
 float receiver92=0.,mip92=2.;
 if(islandCloud92.z>0.&&distance87>870.&&world.y>210.&&world.y<2100.){
  float radius92=distance(world.xz,islandCloud92.xy);
  receiver92=islandCloud92.z*(1.-smoothstep(932.,1090.,radius92))*
             smoothstep(210.,312.,world.y)*(1.-smoothstep(1940.,2100.,world.y));
  float footprint92=distance87*projection.z*.0036*float(textureSize(weather85,0).x);
  mip92=mix(2.,clamp(log2(max(1.,footprint92)),2.,7.),receiver92);
 }
 float softCloud=(${cullWeather97}&&sunScreen==0.)?0.:textureLod(weather85,against*.0036,mip92).b;
 float bright=smoothstep(.412,.718,softCloud);
 // At the long end, narrow girders span many shadow texels.
 bright=mix(bright,.37,receiver92*(.88+.12*smoothstep(660.,774.,world.y)));
 float pools=mix(bright,breaks,subCanopy);
 // Preserve a cool black point in shade. The late sun illuminates the
 // crown openings and crests rather than whitening the whole frame.
 color*=1.+sunScreen*(pools-.37)*skyView*(.51+.45*subCanopy)*vec3(1.,.85,.55);
 color+=sunScreen*sunColor*breaks*breaks*subCanopy*skyView*.096*smoothstep(.012,.108,y);
 float water=(1.-smoothstep(.25,1.4,abs(world.y)))*air87.x;
 // The surface shader already reflects the sun from the actual wave
 // normal. Green pixels here also include reeds, wet sand and hulls.
 color*=1.+sunScreen*(mix(vec3(-.15,-.071,.035),vec3(.239,.185,.067),sunlit)*skyView
              -shadow*vec3(.51,.40,.265));
 // Cooler sky fill over shaded slopes, warm light along exposed edges.
 // Exclude sunlit highlights, reflected waves and the elevated islands.
 float land120=surface*(1.-room)*(1.-water)*(1.-smoothstep(610.,790.,world.y));
 float shade120=1.-sunlit*skyView;
 color*=1.-land120*mask.a*vec3(.47,.37,.26)*(.37+.63*shade120);
 color+=land120*shade120*(1.-mask.a)*min(vec3(.115),color)*
         (vec3(.007,.076,.17)*solar+vec3(.076,.148,.26)*night);
 q.rg*=1.-receiver92*.48;
 float scatter=q.r*(1.-room*.62)*(1.-skyPixel*(.74-.44*q.b))*(1.-.76*water);
 // Forward scattering peaks when looking toward the low sun.
 float glint120=facing*facing;
 glint120*=glint120;glint120*=glint120;
 float rim120=glint120*low*solar*(1.-skyPixel)*skyView*(1.-room);
 vec3 haze=mix(color,sunAir,scatter*(.65+.14*rain));
 haze+=sunColor*rim120*(.026+.18*q.g)*smoothstep(12.,202.,distance87);
 float shaft=q.g*solar*(1.-room*.89)*(.237+.33*pow(facing,5.)+.146*low)*(1.-skyPixel*.76);
 shaft*=mix(1.,.21,zone87.z)*(1.-.68*water);
 shaft*=.26+.74*smoothstep(8.,91.,distance87)+zone87.x*.71;
 float understory=zone87.x*(1.-smoothstep(227.,276.,distantEye52.y));
 shaft*=1.-.52*understory*smoothstep(49.,155.,distance87);
 shaft=min(shaft,.16+.077*zone87.x);
 haze+=sunColor*shaft*(1.-.43*sunlit);
 if(room>.001){
  float well88=0.;
  ${wells.map(([x,z,r])=>'well88+=skylight88(distantEye52,ray,distance87,vec3('+x+'.,'+z+'.,'+r+'.));').join('\n')}
  float scattering=room*(1.-exp(-.091*well88))*(.08+.92*solar);
  haze=mix(haze,mix(vec3(.44,.81,.98),sunColor,.66),scattering);
 }
 return mix(color,haze,smoothstep(.55,4.,distance87));
}
`
export function airPass87(renderer,uniforms,material,screen,scene,camera,type){
 const target=new T.WebGLRenderTarget(2,2,{type,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const horizon=new T.WebGLRenderTarget(701,489,{depthBuffer:false})
 const sun=new T.Vector3(0,-5,0)
 const extra={media87:{value:target.texture},invAir87:{value:new T.Vector2()},horizon87:{value:horizon.texture},
  zone87:{value:new T.Vector4()},air87:{value:new T.Vector4()},enabled87:{value:0},
  islandCloud92:{value:new T.Vector3(skyX,skyZ,0)}}
 Object.assign(uniforms,extra)
 const params={...uniforms,topography:{value:null},shadow87:{value:null},toSun:{value:new T.Matrix4()},
  forecast87:{value:null},hasMap87:{value:0},localOverride:{value:-1}}
 const beam=material(integrate,params)
 const land=material(sunMap,{lightDir:uniforms.lightDir,topography:params.topography})
 const pass=(mat,to)=>{screen.material=mat;renderer.setRenderTarget(to);renderer.render(scene,camera)}
 return (area,size,quality,active)=>{
  const gain=active&&area?area.gain:0
  extra.enabled87.value=gain
  if(!gain)return
  const eye=uniforms.distantEye52.value
  extra.islandCloud92.value.z=(1-T.MathUtils.smoothstep(eye.y,460,735))*
   T.MathUtils.smoothstep(Math.hypot(eye.x-skyX,eye.z-skyZ),1040,1620)
  params.topography.value=area.relief
  params.forecast87.value=area.field
  params.localOverride.value=area.tour
  extra.zone87.value=area.zone;extra.air87.value=area.air
  const light=uniforms.lightDir.value
  if(sun.distanceToSquared(light)>.00000225){
   sun.copy(light);pass(land,horizon)
  }
  const shadow=area.sun.shadow
  params.hasMap87.value=quality&&shadow.map?1:0
  params.shadow87.value=shadow.map?.texture||null
  params.toSun.value.copy(shadow.matrix)
  const scale=Math.max(quality?3.25:5,size.x/(quality?672:320))
  const w=Math.ceil(size.x/scale),h=Math.ceil(size.y/scale)
  target.setSize(w,h);extra.invAir87.value.set(1/w,1/h)
  pass(beam,target)
 }
}
