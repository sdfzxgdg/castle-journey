import {flightPrograms} from './forest-flight114.mjs.js?v=137s7'
import {cloudShelf,shelfUniforms,shelfComposite} from './cloud-shelf52.mjs.js'
import {fogShader87,airPass87} from './air-pass87.mjs.js'
import {air85} from './weather85.mjs.js'
import {solarView,sunlightSky} from './sky-dome.mjs.js'
import {weatherGL} from '../almanac.mjs.js'
import * as T from '../vendor/three.module.min.js'
// Screen-space grounding in metres. One linear scene target, a small highlight
// pyramid and a full resolution composite. Text, compass and menus stay in CSS.
const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const combine=`
varying vec2 v;
uniform vec2 pix;
uniform vec3 projection;
uniform vec2 roomDepth52;
${shelfUniforms}
uniform mat3 distantFrame52;
uniform vec3 distantEye52,lightDir;
uniform float tm,rain,distant52;
uniform sampler2D grain;
${sunlightSky.replaceAll('cameraPosition','distantEye52')}
${weatherGL}
${air85}
${solarView.replaceAll('cameraPosition','distantEye52')}
uniform sampler2D image,distances,soft;
uniform float wet,inside,detail,haze;
uniform vec3 film77,focus77;
uniform float nearSea;
uniform vec3 seaUp;
uniform float rippleTime;
uniform vec2 halfLens;
uniform sampler2D seaColour,seaDepth;
${fogShader87}
float lum(vec3 a){return dot(a,vec3(.24,.66,.10));}
float rangeZ(vec2 p){
 float d=texture2D(distances,p).r;
 // Cabinetry occupies a short band of the same buffer. Gaps retain
 // the original exterior depth, including near wings and distant islands.
 if(d>=1.)return projection.y;
 if(roomDepth52.x>0.&&d<=.125)
  return roomDepth52.x/(1.-d*8.*(1.-roomDepth52.x/roomDepth52.y));
 return projection.x/(1.-d*(1.-projection.x/projection.y));
}
float sideSlope(vec2 q,float depth,float spacing){
 float d=depth-rangeZ(q);
 // Avoiding shadows from the sky, far silhouettes and near-screen cuts.
 return d*inversesqrt(spacing*spacing+d*d)*(1.-smoothstep(spacing*2.25,spacing*7.3,abs(d)));
}
float pairAO(vec2 dir,float n,float depth){
 vec2 d=dir*pix*n;
 float spacing=depth*n*projection.z;
 float a=sideSlope(v-d,depth,spacing),b=sideSlope(v+d,depth,spacing);
 return clamp((a+b-.088)*.85,0.,1.);
}
float occlusion(float z){
 if(z>=475.)return 0.;
 float k=clamp(10./pow(max(.3,z),.45),.46,2.);
 float ao=0.;
 vec2 axis=vec2(.92388,.382683);
 mat2 rotate=mat2(.707107,.707107,-.707107,.707107);
 for(int j=0;j<4;j++){
   // Sub-pixel contacts have already merged on the far side of a valley.
   float broad=pairAO(axis,4.1*k+1.,z);
   float local=z<178.?pairAO(axis,2.,z):broad;
   float outer=z<276.?pairAO(axis,12.5*k+1.,z):broad;
   ao+=mix(broad,local,.28*(1.-smoothstep(70.,178.,z)))+
       (outer-broad)*.27*(1.-smoothstep(130.,276.,z));
   axis=rotate*axis;
 }
 return min(.54,ao*.224)*(1.-smoothstep(180.,475.,z))*exp(-2.33*haze*haze*z*z);
}
vec3 curve(vec3 x){
 x=max(vec3(0.),x);
 // Broad shoulder for the pale sky. Keep shadow detail in damp forests.
 return x*(1.29*x+.155)/(x*(1.08*x+.38)+.118);
}
void main(){
 vec3 c=texture2D(image,v).rgb;
 float z=rangeZ(v);
 // Thin lens approximation. The selected ray and projected circle of
 // confusion are in film coordinates, shared by preview and negative.
 if(film77.x>.5&&z>.14){
  float focalDepth=max(.2,rangeZ(focus77.xy));
  float diopters=abs(1./focalDepth-1./max(.2,z));
  float radius=min(5.35,diopters*film77.z*film77.z*.00255)*focus77.z;
  if(radius>.46){
   float weight=2.0;
   vec3 total=c*weight;
   for(int k=0;k<7;k++){
    float a=2.39996*float(k);
    vec2 at=v+vec2(cos(a),sin(a))*pix*radius*sqrt((float(k)+.62)/7.);
    float w=1.-smoothstep(.04,.31,abs(rangeZ(at)-z)/z);
    total+=w*texture2D(image,at).rgb;weight+=w;
   }
   c=mix(c,total/weight,smoothstep(.46,1.,radius));
  }
 }
 // At long range a constant fog colour can turn the floating island
 // into a bright cutout. Use the true sky in that viewing direction,
 // with no extra scene or sky render and no replacement at the horizon.
 float visible52=1.;
 if(distant52>.0&&z<projection.y*.984&&z>602.&&z*haze>.842){
  vec3 sight=distantFrame52*normalize(vec3((v*2.-1.)*halfLens,-1.));
  float fill52=smoothstep(.842,2.243,z*haze)*smoothstep(.024,.091,sight.y)*smoothstep(602.,1164.,z);
  if(fill52>.0002){
   vec3 back52=sRGBTransferEOTF(vec4(celestial52(sight),1.)).rgb;
   c=mix(c,back52,fill52);visible52=1.-fill52;
  }
 }
 float g=lum(c);
 if(detail>.5){
  vec3 a=texture2D(image,v+vec2(pix.x,0.)).rgb;
  vec3 b=texture2D(image,v-vec2(pix.x,0.)).rgb;
  vec3 d=texture2D(image,v+vec2(0.,pix.y)).rgb;
  vec3 e=texture2D(image,v-vec2(0.,pix.y)).rgb;
  vec3 median=(a+b+d+e)*.25;
  float limit=.012+.14*g;
  c+=.26*visible52*clamp(c-median,vec3(-limit),vec3(limit));
  float shade=occlusion(z);
  c*=1.-vec3(.92,.90,.84)*shade*(1.-wet*.20);
  vec3 glow=texture2D(soft,v).rgb;
  c+=mix(min(c,vec3(3.))*smoothstep(.41,1.43,g),glow,visible52)*(.133+.135*inside+.05*wet);
 }
 // Air and cloud lighting must end at the visible surface. Testing opaque
 // depth here would project the outline of submerged terrain onto open sea.
 float plane85=z;
 if(nearSea>.001){
  float seaZ=texture2D(seaDepth,v).r;
  float z0=projection.x/(1.-seaZ*(1.-projection.x/projection.y));
  if(z0<z&&seaZ<.999999){
   plane85=z0;
   vec4 water=texture2D(seaColour,v);
   vec3 ray97=distantFrame52*vec3((v*2.-1.)*halfLens,-1.);
   float ray=length(ray97);
   float path=max(0.,(z-z0)*ray);
   // The tidal surface rises above y=0. Use the ray's pitch, not
   // the camera's absolute height over an assumed level ocean.
   float incidence=clamp(-ray97.y/ray,.01,1.);
   float suspended97=silt97(distantEye52.xz+ray97.xz*z0);
   float mirror=.049+.84*pow(1.-incidence,4.35);
   float clear=nearBed97(nearSea,z0);
   // Beer-Lambert attenuation from the visible fragment to the wave.
   // Red is lost fastest. A bright wake softens the transmittance locally.
   vec3 loss97=vec3(.263,.116,.076)+suspended97*vec3(.71,.57,.79);
   vec3 transmit=(1.-mirror)*exp(-loss97*path);
   float lace=smoothstep(.48,.86,min(water.g,water.r));
   transmit*=1.-.551*lace;
   vec3 through=c;
   if(detail>.5&&path>.066&&path<20.){
    // Sub-pixel refraction. Reject a sample that crosses the waterline.
    vec2 shift=vec2(sin(z0*.826+water.b*5.64),cos(z0*.961+water.g*6.22));
    vec2 uv=clamp(v+shift*pix*(.72*min(path,2.3)),vec2(.001),vec2(.999));
    float z1=rangeZ(uv);
    if(z1>z0&&abs(z-z1)<max(.37,path*.083))through=mix(c,texture2D(image,uv).rgb,.276);
   }
   if(path<37.&&clear>.01&&z<140.){
    vec3 bottom85=distantEye52+ray97*z;
    float focal85=focus85(bottom85.xz+.21*bottom85.y*lightDir.xz);
    float sun85=cycle52.x*(1.-.91*rain)*(1.-mirror)*smoothstep(.05,.9,path)*(1.-smoothstep(9.,35.,path));
    sun85*=1.-.91*suspended97;
    through=through*(1.+sun85*(1.22*focal85-.16))+sun85*focal85*vec3(.102,.238,.136);
   }
   vec3 out52=mix(water.rgb,through,transmit);
   c=mix(mix(c,water.rgb,water.a),out52,clear);
  }
 }
 // Total internal reflection below the air/water interface. Project a
 // reflected world ray into this frame, using the same vertical as the
 // camera (including roll). Reject off-screen and above-water returns.
 if(nearSea<-.001){
  float ds=texture2D(seaDepth,v).r;
  float z0=projection.x/(1.-ds*(1.-projection.x/projection.y));
  if(z0<z&&ds<.999999){
   vec3 base=texture2D(seaColour,v).rgb;
   vec3 a=normalize(vec3((v*2.-1.)*halfLens,-1.));
   float up=max(.0,dot(a,seaUp));
   vec3 b=reflect(a,seaUp);
   vec2 tap=.5+.5*b.xy/(max(.01,-b.z)*halfLens);
   float track=-nearSea/max(.011,up);
   float l=track*14.+sin(track*7.+a.x*3.+rippleTime*1.5);
   vec2 shift=vec2(sin(l*.78+a.x*31.+rippleTime),cos(l*1.53+a.x*7.8-rippleTime*1.6));
   tap+=shift*vec2(.013,.019)*smoothstep(.034,.19,up);
   vec2 border=min(tap,1.-tap);
   float vis=smoothstep(.0,.093,min(border.x,border.y))*smoothstep(.01,.27,-b.z);
   tap=clamp(tap,vec2(.001),vec2(.999));
   float z1=rangeZ(tap);
   float elev=dot(vec3((tap*2.-1.)*halfLens,-1.),seaUp)*z1;
   vis*=smoothstep(.04,1.,-nearSea-elev)*smoothstep(.04,.82,z1-z0);
   float tir=1.-smoothstep(.55,.72,up+.049*shift.y);
   float strength=.65*vis*tir*(1.-smoothstep(4.,7.8,-nearSea))*(1.-smoothstep(14.,40.,track));
   vec3 reflected=texture2D(image,tap).rgb*vec3(.54,.88,.953);
   c=mix(base,reflected,strength);
   g=lum(c);
  }
 }
 // Reconstruct the receiving surface in metres, including the real
 // sea depth in the near pass. Exclude the cabin's depth range.
 if(distant52>.5&&plane85<projection.y*.981&&(roomDepth52.x<=.0||texture2D(distances,v).r>.125)){
   vec3 dir85=distantFrame52*vec3((v*2.-1.)*halfLens,-1.);
   vec3 pos85=distantEye52+dir85*plane85;
   float airLoss85=exp(-1.56*haze*haze*plane85*plane85);
   float light85=cycle52.x*(1.-rain);
   float shadow85=penumbra85(pos85);
   c*=1.+airLoss85*(vec3(.109,.071,.028)*light85-vec3(.342,.279,.174)*shadow85);
   // Warm, low aerial scattering with a cool blue distance falloff.
   float lo85=1.-smoothstep(56.,345.,pos85.y);
   float far85=1.-exp(-.00164*plane85);
   float scatter85=far85*(.114+lo85*.137+.346*cycle52.y+.485*rain)*(1.-cycle52.z);
   vec3 haze85=mix(vec3(.316,.518,.738),vec3(.995,.485,.243),cycle52.y*(1.-rain));
   c=mix(c,haze85,.321*scatter85*sqrt(airLoss85));
   g=lum(c);
 }
 // Integrate a thin cloud layer at flight height, stopping each ray at
 // the first real surface. Keep the separate western storm volume.
 if(distant52>.5&&distantEye52.y>380.&&drawShelf52<.01&&detail>.5&&roomDepth52.x<=0.){
   vec3 travel85=distantFrame52*vec3((v*2.-1.)*halfLens,-1.);
   float layer85=0.;
   for(int i85=0;i85<5;i85++){
    float at85=51.+float(i85)*102.;
    vec3 loc85=distantEye52+travel85*at85;
    float edge85=1.-smoothstep(21.,104.,abs(loc85.y-704.));
    if(edge85>.01&&z>at85){
     float density85=vapor85(windUV85(loc85.xz));
     layer85+=smoothstep(.523,.807,density85)*smoothstep(at85,at85+100.,z)*edge85;
    }
   }
   vec3 tint85=mix(vec3(.044,.075,.151),vec3(.76,.843,.959),cycle52.x);
   tint85=mix(tint85,vec3(.83,.461,.296),cycle52.y*.53);
   c=mix(c,tint85,smoothstep(380.,590.,distantEye52.y)*.64*(1.-exp(-.53*layer85)));
   g=lum(c);
 }
 ${shelfComposite}
 if(enabled87>0.&&(roomDepth52.x<=0.||texture2D(distances,v).r>.125)){
   vec3 r87=distantFrame52*vec3((v*2.-1.)*halfLens,-1.);
   c=mix(c,airColumn87(c,plane85,r87,v),enabled87);
   g=lum(c);
 }
 vec3 dusk=vec3(.006,.011,.024);
 float light=smoothstep(.025,.48,g);
 c*=mix(vec3(.98,1.0,1.055),vec3(1.06,1.013,.955),light);
 c+=dusk*(1.-smoothstep(.003,.28,g))*.34;
 if(film77.x>.5){
  c*=exp2(film77.y);
  c*=mix(vec3(.970,1.006,1.032),vec3(1.042,1.003,.962),smoothstep(.02,.61,lum(c)));
  c+=vec3(.0034,.0021,.0009);
 }
 vec3 toned=mix(c,curve(c*.992),.54);
 float y=lum(toned);
 toned=mix(vec3(y),toned,1.079-.07*wet);
 vec2 r=(v-.5)*vec2(1.07,1.);
 toned*=1.-.175*dot(r,r);
 // Tiny screen-space dither only after encoding.
 vec3 srgb=sRGBTransferOETF(vec4(max(toned,vec3(0.)),1.)).rgb;
 float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 gl_FragColor=vec4(srgb+dither*(1.+3.2*film77.x)/255.,1.);
}`
const reduce=`
varying vec2 v;
uniform vec2 pix;
uniform sampler2D source;
uniform float extract;
vec3 light(vec2 p){
 vec3 x=texture2D(source,p).rgb;
 float l=dot(x,vec3(.24,.66,.10));
 return min(x,vec3(3.))*mix(1.,smoothstep(.41,1.43,l),extract);
}
void main(){
 vec2 d=pix*1.41;
 vec3 q=light(v)*4.+light(v+d)+light(v-d)+light(v+vec2(d.x,-d.y))+light(v+vec2(-d.x,d.y));
 q+=2.*(light(v+vec2(d.x,0.))+light(v-vec2(d.x,0.))+light(v+vec2(0.,d.y))+light(v-vec2(0.,d.y)));
 gl_FragColor=vec4(q*.0625,1.);
}`
export function gallery(renderer,shelfData,phone=false,prepare=null){
 const size=new T.Vector2()
 const hdr=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')
 const type=hdr?T.HalfFloatType:T.UnsignedByteType
 const full=new T.WebGLRenderTarget(8,8,{type,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),samples:2})
 const waterPass=new T.Scene(),wakePass=[]
 const surface=new T.WebGLRenderTarget(2,2,{type,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)})
 // At low altitude the sea is composited after the main scene. Reuse
 // its depth and the opaque depth for a single late shower draw there.
 const rainPass=new T.Scene()
 let cover=null,shower=null
 const small=new T.WebGLRenderTarget(2,2,{type,depthBuffer:false}),blur=new T.WebGLRenderTarget(2,2,{type,depthBuffer:false})
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene()
 const material=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite:false,depthTest:false,toneMapped:false})
 const skyKeys=['tm','lightDir','rain','grain','dome','weather85','front85','evening','cycle52','haze52','sunAlt52']
 const skyInputs=Object.fromEntries(skyKeys.map(k=>[k,{value:null}]))
 const final=material(combine,{...skyInputs,film77:{value:new T.Vector3()},focus77:{value:new T.Vector3(.5,.5,1)}, roomDepth52:{value:new T.Vector2()},distantEye52:{value:new T.Vector3()},distantFrame52:{value:new T.Matrix3()},distant52:{value:0},seaColour:{value:surface.texture},seaDepth:{value:surface.depthTexture},nearSea:{value:0},seaUp:{value:new T.Vector3()},rippleTime:{value:0},halfLens:{value:new T.Vector2()},pix:{value:new T.Vector2()},projection:{value:new T.Vector3()},image:{value:full.texture},distances:{value:full.depthTexture},soft:{value:blur.texture},wet:{value:0},inside:{value:0},detail:{value:1},haze:{value:0}})
 const paintShelf=cloudShelf(renderer,shelfData,vertexShader,final)
 const light=material(reduce,{source:{value:full.texture},pix:{value:new T.Vector2()},extract:{value:1}})
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),final);screen.frustumCulled=false;scene.add(screen)
 let primeForest=true
 const air87=airPass87(renderer,final.uniforms,material,screen,scene,camera,type)
 renderer.info.autoReset=false
 const scan=(from,to,first)=>{
  screen.material=light
  light.uniforms.source.value=from.texture;light.uniforms.pix.value.set(1/from.width,1/from.height)
  light.uniforms.extract.value=first?1:0
  renderer.setRenderTarget(to);renderer.render(scene,camera)
 }
 return (world,view,quality,wet,inside,cabin=null,cabinEye=view,film=null,plate=null)=>{
  if(plate)size.set(plate.width,plate.height)
  else renderer.getDrawingBufferSize(size)
  // Avoid a multisample colour/depth resolve on lightweight touch frames.
  const samples=phone&&!quality?0:2
  if(full.samples!==samples){full.dispose();full.samples=samples}
  if(full.width!==size.x||full.height!==size.y){
   full.setSize(size.x,size.y);small.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4));blur.setSize(Math.ceil(size.x/8),Math.ceil(size.y/8))
  }
  // The cabin camera stays attached to the outdoor scene. When a separate
  // walking scene draws, that parent is not traversed by the renderer.
  if(inside)view.updateWorldMatrix(true,false)
  renderer.info.reset()
  const ocean=world.userData.surface52
  const h=view.position.y
  const sea=ocean&&ocean.visible&&!inside&&!cabin&&((!wet&&h>.004&&h<106)||(wet&&h<-.04&&h>-7.8&&quality))
  // Only the water mesh and active foam move to the second target. No repeat draw
  // of the opaque world and no water pass at altitude, indoors or below the near-surface zone.
  renderer.setRenderTarget(full)
  if(phone&&ocean&&!plate&&!cabin&&!inside)world.userData.prepareFlight137?.(view)
  if(prepare&&!plate&&!cabin&&!inside&&!prepare())prepare=null
  // The near ocean is composited from its own colour and depth.
  // Non-depth-writing foam belongs on that surface, not the seabed.
  // Share the existing buffers, draw each active strip once. Preserve
  // the ordinary world path below the surface and on inland lakes.
  const wakes=sea&&!wet?world.userData.seaWake52:null
  for(const m of wakePass)if(m)m.visible=false
  if(wakes)for(let i=0;i<wakes.length;i++){
   const w=wakes[i]
   if(!w.visible||!w.userData.seaLevel52)continue
   let m=wakePass[i]
   if(!m){
    m=wakePass[i]=new T.Mesh(w.geometry,w.material)
    m.frustumCulled=false;waterPass.add(m)
   }
   m.geometry=w.geometry;m.material=w.material;m.renderOrder=w.renderOrder
   m.visible=true;w.visible=false
  }
  const rain=sea&&!wet&&world.userData.rain90?.visible?world.userData.rain90:null
  if(rain)rain.visible=false
  if(sea)ocean.visible=false
  if(primeForest&&ocean&&!inside){primeForest=false;flightPrograms(renderer,world,view)}
  try{renderer.render(world,view)}
  finally{
   if(rain)rain.visible=true
   if(sea)ocean.visible=true
   if(wakes)for(let i=0;i<wakes.length;i++)if(wakePass[i]?.visible)wakes[i].visible=true
  }
  if(cabin){
   // Restrict just the cabin pass to one eighth of the depth range.
   // Near/far planes, clipping and shadows on the main pass are untouched.
   // The world pixel under an open window keeps its own metric depth.
   const automatic=renderer.autoClear,gl=renderer.getContext()
   try{renderer.autoClear=false;gl.depthRange(0,.125);renderer.render(cabin,cabinEye)}
   finally{gl.depthRange(0,1);renderer.autoClear=automatic}
  }
  if(sea){
   if(surface.width!==size.x||surface.height!==size.y)surface.setSize(size.x,size.y)
   if(!cover){
    cover=new T.Mesh(ocean.geometry,ocean.material);cover.matrixAutoUpdate=false;cover.frustumCulled=false
    waterPass.add(cover)
   }
   cover.geometry=ocean.geometry;cover.material=ocean.material
   ocean.updateWorldMatrix(true,false)
   cover.matrix.copy(ocean.matrixWorld);cover.matrixWorldNeedsUpdate=true
   const m=cover.material,b=m.blending,w=m.depthWrite
   try{
    m.blending=T.NoBlending;m.depthWrite=true
    renderer.setRenderTarget(surface);renderer.render(waterPass,view)
   }finally{m.blending=b;m.depthWrite=w}
  }
  if(quality){scan(full,small,true);scan(small,blur,false)}
  const u=final.uniforms
  u.film77.value.set(film?.active?1:0,film?.ev||0,film?.focal||38)
  if(film?.active&&film.frame){
   const gate=film.frame,pt=film.spot||{x:.5,y:.5}
   const x=plate?pt.x:gate.x+pt.x*gate.w,y=plate?pt.y:gate.y+pt.y*gate.h
   u.focus77.value.set(x,1-y,Math.min(1.68,size.y*(plate?1:gate.h)/(gate.filmHeight*28)))
  }
  const arc=world.userData.sky52
  u.roomDepth52.value.set(cabin?cabinEye.near:0,cabin?cabinEye.far:1)
  u.distant52.value=arc&&!wet&&!inside?1:0
  if(arc){
   u.distantEye52.value.setFromMatrixPosition(view.matrixWorld)
   u.distantFrame52.value.setFromMatrix4(view.matrixWorld)
   for(const key of skyKeys)u[key].value=arc[key]?.value??null
  }
  u.nearSea.value=sea?h:0
  if(sea&&h<0){
   const a=view.matrixWorld.elements
   u.seaUp.value.set(a[1],a[5],a[9])
   u.rippleTime.value=ocean.material.uniforms.tm.value
  }
  u.halfLens.value.set(1/view.projectionMatrix.elements[0],1/view.projectionMatrix.elements[5])
  u.pix.value.set(1/size.x,1/size.y);u.projection.value.set(view.near,view.far,2/(size.y*view.projectionMatrix.elements[5]))
  u.haze.value=world.fog?.density||0;u.wet.value=wet?1:0;u.inside.value=inside?1:0;u.detail.value=quality?1:0
  paintShelf(size,arc&&!wet&&!inside,cabin,quality,world.userData.crown52)
  air87(world.userData.valley87,size,quality,arc&&!wet&&!inside)
  screen.material=final;renderer.setRenderTarget(plate);renderer.render(scene,camera)
  if(rain){
   if(!shower){
    const m=new T.ShaderMaterial({
     transparent:true,depthTest:false,depthWrite:false,
     uniforms:{...rain.material.uniforms,distances:u.distances,seaDepth:u.seaDepth,pix:u.pix},
     vertexShader:rain.material.vertexShader,
     fragmentShader:`varying float opacity,glint52;
       uniform sampler2D distances,seaDepth;uniform vec2 pix;
       void main(){
        vec2 at=gl_FragCoord.xy*pix;
        if(gl_FragCoord.z>=min(texture2D(distances,at).r,texture2D(seaDepth,at).r))discard;
        gl_FragColor=vec4(mix(vec3(.81,.927,.995),vec3(1.,.879,.61),glint52),opacity);
       }`
    })
    shower=new T.LineSegments(rain.geometry,m)
    shower.frustumCulled=false;shower.matrixAutoUpdate=false;rainPass.add(shower)
   }
   rain.updateWorldMatrix(true,false)
   shower.matrix.copy(rain.matrixWorld);shower.matrixWorldNeedsUpdate=true
   const automatic=renderer.autoClear
   try{renderer.autoClear=false;renderer.render(rainPass,view)}
   finally{renderer.autoClear=automatic}
  }
 }
}
