import {asset137} from '../asset137.js'
// A coarse participating medium in real world coordinates. Its mask and
// lighting come from studio/cloud-shelf52.cpp. Only the western sea uses
// this buffer and no opaque geometry is drawn a second time.
import * as T from '../vendor/three.module.min.js'
import {skyX,skyZ} from '../atlas.mjs.js'
const N=256,H=60,voxels=N*N*H
export function readShelf(bytes,expand=true){
 const fail=()=>{throw Error('西海雲層資料不完整')}
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<10||bytes.byteLength>voxels*6+8)fail()
 const a=new Uint8Array(bytes),v=new DataView(bytes),word=i=>v.getUint16(i,true)
 if(a[0]!==65||a[1]!==73||a[2]!==82||a[3]!==53||word(4)!==N||word(6)!==H)fail()
 const values=expand&&new Uint8Array(voxels*4)
 let dst=0,off=8
 while(off<a.length){
  if(off+2>a.length)fail()
  const tag=word(off),n=tag&32767;off+=2
  if(!n||dst+n>voxels)fail()
  if(tag&32768){
   if(off+4*n>a.length)fail()
   if(expand)values.set(a.subarray(off,off+4*n),dst*4)
   off+=4*n
  }
  dst+=n
 }
 if(dst!==voxels)fail()
 return values
}
export async function shelfAsset(){
 const r=await asset137('assets/earth/ring52.bin')
 if(!r.ok)throw Error('找不到西海雲層')
 const a=await r.arrayBuffer()
 readShelf(a,false)
 return a
}
function decode(raw){
 const tex=new T.Data3DTexture(readShelf(raw),N,N,H)
 tex.format=T.RGBAFormat;tex.type=T.UnsignedByteType
 tex.magFilter=tex.minFilter=T.LinearFilter
 tex.generateMipmaps=false;tex.unpackAlignment=1;tex.needsUpdate=true
 return tex
}
// The thin banks disappear gradually into meteorological fog, well
// before the long-distance silhouette would be entirely opaque.
export function weatherWeight(x,y,z,haze){
 const ease=v=>(v=Math.min(1,Math.max(0,v)),v*v*(3-2*v))
 return (1-ease((Math.hypot(x-skyX,z-skyZ)-3080)/1620))*(1-ease((haze-.00049)/.00087))*
  ease((y-7)/78)*(1-ease((y-2540)/1240))
}
const trace=`
precision highp sampler3D;
uniform sampler3D cumulus52;
uniform sampler2D distances,grain;
uniform mat3 distantFrame52;
uniform vec3 distantEye52,lightDir,projection,cycle52;
uniform vec2 origin52,halfLens;
uniform float tm,inner52,amount52,count52,haze;
varying vec2 v;
// Light shafts traced in island space through the same light lattice as
// the branches. The sun, not the camera, determines where the shade falls.
uniform sampler3D crownField52;
uniform float arbor52;
vec4 airUnder52(vec3 eye,vec3 ray,float stop,vec4 over){
 if(arbor52<.001||stop<7.)return over;
 vec3 h=eye-vec3(origin52.x,1350.,origin52.y);
 vec3 v=ray*vec3(1.,2.16,1.);
 vec3 o=h*vec3(1.,2.16,1.);
 float k=dot(v,v),d=dot(v,o),disc=d*d-k*(dot(o,o)-600.*600.);
 if(disc<=0.)return over;
 vec2 ends=(-d+vec2(-1.,1.)*sqrt(disc))/k;
 float a=max(0.,ends.x),end=min(stop,ends.y);
 if(a>=end)return over;
 float dt=(end-a)/14.,trans=1.;
 float j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float t=a+dt*(.3+.4*j);
 float glare=pow(max(0.,dot(ray,lightDir)),3.1);
 vec3 beam=mix(vec3(1.263,.973,.596),vec3(1.451,.721,.276),cycle52.y);
 vec3 lit=vec3(0.);
 for(int i=0;i<14;i++){
  vec3 p=h+ray*t;
  float side=1.-smoothstep(.51,1.,length(p*vec3(1.,2.16,1.))/600.);
  float slope=max(0.,(45.-p.y)/max(.25,lightDir.y));
  vec3 hook=p+lightDir*slope;
  vec2 uv=(hook.xz+hook.y*vec2(.613,-.557))*.000213;
  float m=texture2D(grain,uv+vec2(tm*.000021,0.)).r;
  float grain52=texture2D(grain,uv*3.267+.014*m).r;
  vec2 curl=vec2(m-.5,grain52-.5);
  vec3 q=vec3((hook.xz+curl*28.)/1536.+.5,(hook.y+54.)/576.);
  vec4 cage=texture(crownField52,q);
  float direct=mix(cage.g,mix(cage.b,cage.r,step(0.,lightDir.x)),clamp(abs(lightDir.x)*1.22,0.,1.));
  float filtered=smoothstep(.08,.91,direct+.19*grain52+.12*m-.149);
  float scatter=(.341+.772*grain52+.32*m)*side*.000445*arbor52;
  float opacity=1.-exp(-dt*scatter);
  vec3 light=vec3(.061,.071,.112)+beam*(.07*cage.a+filtered*(.46+1.351*glare));
  lit+=light*opacity*trans;
  trans*=1.-opacity;
  t+=dt;
 }
 over.rgb=over.rgb*trans+lit;
 over.a=1.-(1.-over.a)*trans;
 return over;
}
vec4 crossBank52(vec3 eye,vec3 dir,float stop){
 vec3 pos=eye-vec3(origin52.x,272.,origin52.y);
 // Keep drift in the world. Leave approaches clear even at maximum wind.
 pos.x-=35.*sin(tm*.019);pos.z-=17.*sin(tm*.023);
 vec3 inv=1./mix(sign(dir)*max(abs(dir),vec3(.0001)),vec3(.0001),lessThan(abs(dir),vec3(.00001)));
 vec3 f0=(vec3(-3304.,0.,-3304.)-pos)*inv,f1=(vec3(3304.,955.,3304.)-pos)*inv;
 vec3 lo=min(f0,f1),hi=max(f0,f1);
 float a=max(0.,max(lo.x,max(lo.y,lo.z)));
 float b=min(min(stop,5690.),min(hi.x,min(hi.y,hi.z)));
 if(b<=a+1.)return vec4(0.);
 float dx=max(14.,(b-a)/count52);
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float t=a+(.346+.308*jitter)*dx;
 float noon=clamp(1.-abs(lightDir.x)*1.12,0.,1.);
 float hot=pow(max(0.,dot(lightDir,dir)),7.);
 vec3 cool=mix(vec3(.119,.224,.364),vec3(.134,.105,.238),cycle52.y);
 vec3 beam=mix(vec3(.968,.831,.702),vec3(1.035,.446,.152),cycle52.y);
 vec3 out52=vec3(0.);
 float open=1.;
 for(int i=0;i<64;i++){
  if(t>b||open<.018)break;
  vec3 p=pos+dir*t;
  vec2 uv=p.xz+vec2(.914,-.536)*p.y;
  vec2 drift=vec2(tm*.00024,tm*-.00014);
  float s=texture2D(grain,uv*.0000413+drift).r;
  vec2 bend=vec2(s-.5,texture2D(grain,uv*.0000286-.316-drift).r-.5);
  vec3 u=vec3((p.xz+bend*73.)*(1./7168.)+.5,(p.y+32.*bend.y)/960.);
  vec4 c=texture(cumulus52,u);
  if(c.x>.011){
   float o=texture2D(grain,vec2(uv.y-p.x*.44,uv.x+p.y)*.000119+.00019*tm+s*.002).r;
   float micro=texture2D(grain,uv*.000342+o*.003).r;
   float whorl=.34*s+.57*o+.33*micro-.652;
   // Cross the volume with a short pocket of visibility and leave a
   // broken passage up from the sea between both berths.
   float clear=smoothstep(76.,449.,t);
   float notch=smoothstep(303.,651.,p.z)*(1.-smoothstep(98.,398.,
      abs(p.x-.327*p.z+48.*sin(p.z*.0067)+83.*whorl)));
   float bank=smoothstep(.052,.63,c.x+.42*whorl);
   float depth=bank*(.25+.75*c.x)*clear*(1.-.991*notch);
   float alpha=1.-exp(-depth*dx*.0082);
   float lit=mix(mix(c.a,c.g,step(0.,lightDir.x)),c.b,noon);
   float sw=clamp(.047+.23*u.z+lit*(.69+.29*whorl)-.12*c.x,0.,1.);
   float scatter=clamp(.257+.779*u.z+.22*whorl,0.,1.);
   vec3 L=cool*(1.09+.436*scatter)+beam*(sw*sw+.165*scatter+.058);
   L+=beam*(hot*.355+.148)*lit*lit;
   L*=mix(vec3(1.),vec3(.121,.162,.302),cycle52.z);
   L=mix(L,vec3(.637,.771,.885)*(.137+.863*cycle52.x),.62*smoothstep(.287,1.55,t*haze));
   out52+=open*L*alpha;
   open*=1.-alpha;
  }
  t+=dx;
 }
 // Near the lower cloud base the mist may obscure the underside but
 // must never erase a destination that is still in guiding range.
 float keep=1.-.27*(1.-smoothstep(0.,340.,abs(distantEye52.y-552.)));
 return vec4(out52,1.-open)*(amount52*keep);
}
void main(){
 vec3 d=vec3((v*2.-1.)*halfLens,-1.);
 float depth=texture2D(distances,v).x;
 if((inner52>.5&&depth<=.125)||depth<.00001){gl_FragColor=vec4(0.);return;}
 float stop=length(d)*projection.x/max(.0000001,1.-depth*(1.-projection.x/projection.y));
 vec3 ray=distantFrame52*normalize(d);
 vec4 over=crossBank52(distantEye52,ray,stop);
 // Far hills below the cloud deck see a thin veil before the island.
 // Keep both radiance and extinction premultiplied. Leave the cloud
 // bank intact behind the silhouette and during the approach.
 vec3 end130=distantEye52+ray*stop;
 float far130=smoothstep(1040.,1620.,length(distantEye52.xz-origin52))*
              (1.-smoothstep(460.,735.,distantEye52.y));
 float island130=(1.-smoothstep(890.,1100.,length(end130.xz-origin52)))*
                 smoothstep(220.,315.,end130.y);
 over*=1.-.84*far130*island130;
 gl_FragColor=airUnder52(distantEye52,ray,stop,over);
}`
// Reject adjacent samples across the castle silhouette and across doors.
// A matching near edge is always preferred to a cloud seen through stone.
export const shelfUniforms=`
uniform sampler2D clouds52;
uniform vec2 step52;
uniform float drawShelf52;`
export const shelfComposite=`
 if(drawShelf52>.5&&z>7.){
  vec2 q=v/step52-.5,f=fract(q),corner=(floor(q)+.5)*step52;
  vec4 light52=vec4(0.);
  float w52=0.;
  for(int i=0;i<4;i++){
   vec2 pick=vec2(float(i%2),float(i/2));
   vec2 uv=corner+pick*step52;
   float z52=rangeZ(uv);
   vec2 share=mix(1.-f,f,pick);
   float weight=share.x*share.y*(1.-smoothstep(.09,.44,abs(z-z52)/max(z,z52)));
   light52+=texture2D(clouds52,uv)*weight;
   w52+=weight;
  }
  if(w52>.016){
   light52/=w52;
   if(light52.a>0.){c=c*(1.-light52.a)+light52.rgb;g=lum(c);}
  }
 }`
export function cloudShelf(renderer,raw,vertexShader,final){
 const u=final.uniforms
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 u.clouds52={value:target.texture};u.drawShelf52={value:0};u.step52={value:new T.Vector2()}
 const orbit=new T.OrthographicCamera(-1,1,1,-1,0,1),bank=new T.Scene()
 const shared=['tm','distances','grain','projection','distantFrame52','distantEye52','lightDir','cycle52','haze','halfLens']
 const a={...Object.fromEntries(shared.map(k=>[k,u[k]])),origin52:{value:new T.Vector2(skyX,skyZ)},
  arbor52:{value:0},crownField52:{value:null},cumulus52:{value:null},amount52:{value:0},inner52:{value:0},count52:{value:0}}
 const brush=new T.ShaderMaterial({uniforms:a,vertexShader,fragmentShader:trace,depthTest:false,depthWrite:false,toneMapped:false})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),brush)
 quad.frustumCulled=false;bank.add(quad)
 return (size,enabled,inside,quality,field=null)=>{
  const {x,y,z}=u.distantEye52.value
  u.drawShelf52.value=0
  if(!enabled||!raw)return
  const weight=weatherWeight(x,y,z,u.haze.value)
  if(weight<.006)return
  if(!a.cumulus52.value){
   try{a.cumulus52.value=decode(raw)}
   catch{raw=null;return}
  }
  a.crownField52.value=field
  a.arbor52.value=quality&&field?weight*Math.max(0,Math.min(1,(2550-Math.hypot(x-skyX,y-1280,z-skyZ))/1200))*u.cycle52.value.x:0
  const factor=Math.min(quality?.397:.285,(quality?573:348)/Math.max(size.x,size.y))
  const w=Math.max(1,Math.ceil(size.x*factor)),h=Math.max(1,Math.ceil(size.y*factor))
  if(target.width!==w||target.height!==h)target.setSize(w,h)
  a.amount52.value=weight;a.inner52.value=inside?1:0;a.count52.value=quality?51:35
  renderer.setRenderTarget(target);renderer.render(bank,orbit)
  u.drawShelf52.value=1;u.step52.value.set(1/w,1/h)
 }
}
