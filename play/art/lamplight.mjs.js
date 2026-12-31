import * as T from '../vendor/three.module.min.js'
import {finishSurface} from './weathering.mjs.js'
// Paper lanterns use a warm diffuse lobe reflected in the wet road. A fully
// opaque surface still occludes a lantern. No per-light shadowmap allocation.
export function lampInk(mat,progress,type='town',shape='road'){
 if(type)finishSurface(mat,type)
 const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>key+'-lamp47-'+shape
 mat.onBeforeCompile=function(s,r){
  previous.call(this,s,r)
  s.uniforms.curfew47=progress
  s.vertexShader='varying vec3 lanternPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
  vec4 qLantern=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   qLantern=instanceMatrix*qLantern;
  #endif
  lanternPos=(modelMatrix*qLantern).xyz;
  #include <project_vertex>`)
  s.fragmentShader='uniform float curfew47; varying vec3 lanternPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 L47=lanternPos;
    vec3 dL47=normalize(cameraPosition-L47);
    float bridge47=1.-smoothstep(64.,65.,L47.z);
    float river47=smoothstep(95.,104.,L47.z);
    float front47=smoothstep(16.,26.,L47.z);
    float face47=abs(L47.x-4.);
    vec2 asp47=vec2(face47,L47.z);
    float shopz47=mod(L47.z-69.+2.97,5.94)-2.97;
    float pole47=mod(L47.z-31.+4.7,9.4)-4.7;
    vec3 lamp47=mix(vec3(3.25,2.34,abs(shopz47)-1.88),vec3(3.6,3.12+max(0.,1.6-.0045*pow(abs(L47.z-46.),2.)),pole47),bridge47);
    vec3 reach47=vec3(face47-lamp47.x,L47.y-lamp47.y,lamp47.z);
    float pool47=1./(1.+1.03*dot(reach47,reach47));
    float sink47=1.-smoothstep(.1,1.26,abs(L47.y-.24-bridge47*max(0.,1.48-.005*pow(abs(L47.z-45.),2.))));
    float puddle47=.7+.23*sin(L47.x*6.81+sin(L47.z*3.24))*sin(L47.z*5.4)+.086*sin(119.*L47.z)*sin(49.*L47.x);
    float gloss47=pow(clamp(1.-abs(dL47.y),0.,1.),3.);
    float fall47=1./(1.+.36*dot(reach47.xz,reach47.xz));
    float lit47=pool47*2.06+sink47*fall47*(.31+.61*gloss47)*puddle47;
    vec3 spill47=vec3(1.,.42,.126)*curfew47*(1.-river47)*front47;
    vec3 baseL47=outgoingLight;
    float alcove47=1.-bridge47;
    float door47=(1.-smoothstep(1.44,2.51,abs(shopz47)))*smoothstep(1.3,6.6,face47);
    lit47+=alcove47*door47*.66*(1.-smoothstep(0.,1.9,abs(1.64-L47.y)));
    float shopGlow47=alcove47*.163*(1.-smoothstep(4.,6.,L47.y))*door47;
    outgoingLight=baseL47*mix(vec3(1.),vec3(.65,.59,.79),curfew47*front47*.85);
    outgoingLight+=spill47*(baseL47*(lit47*2.35+shopGlow47)+lit47*.182+shopGlow47*.11);
    outgoingLight+=vec3(.076,.074,.119)*sink47*gloss47*puddle47;
    #include <opaque_fragment>`)
 }
 return mat
}
// Crossed billboards look at the render camera and scale in metres.
export function haloes(scene,rows,amount,soft=false){
 if(!rows.length)return
 const mat=new T.ShaderMaterial({
  vertexShader:`varying vec2 st;varying vec3 hue;
  void main(){vec4 origin=modelViewMatrix*instanceMatrix[3];
  vec2 scale=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
  origin.xy+=position.xy*scale;gl_Position=projectionMatrix*origin;
  st=uv*2.-1.;hue=instanceColor;}`,
  fragmentShader:`varying vec2 st;varying vec3 hue;uniform float intensity;void main(){
   float d=dot(st,st);
   float shape=exp(-6.25*d)*max(0.,1.-d);
   gl_FragColor=vec4(hue,shape*intensity);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
  transparent:true,blending:soft?T.NormalBlending:T.AdditiveBlending,depthWrite:false,uniforms:{intensity:amount}
 })
 const m=new T.InstancedMesh(new T.PlaneGeometry(),mat,rows.length),C=new T.Color(),obj=new T.Object3D()
 const move=(i,x,y,z,w,h)=>{obj.position.set(x,y,z);obj.scale.set(w,h,1);obj.updateMatrix();m.setMatrixAt(i,obj.matrix)}
 rows.forEach(([x,y,z,w,h,c],i)=>{move(i,x,y,z,w,h);m.setColorAt(i,C.set(c))})
 m.name=soft?'細汽霧':'紙燈暈';scene.add(m);m.computeBoundingSphere()
 return {m,move}
}
