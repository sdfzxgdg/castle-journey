import * as T from '../vendor/three.module.min.js'
export function daylight(scene,n){
 const dawn=n===9||n===1,den=n<=3
 const [fill,key]=[[0,0],[.38,.23],[.54,.6],[.45,.35]][n]||[1.65,2.2]
 const sun=new T.DirectionalLight(dawn?0xffcc91:0xffedc9,key)
 sun.position.set(dawn?1:-6,dawn?3:7,5)
 if(n>=4){
  sun.position.normalize().multiplyScalar(45)
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
  Object.assign(sun.shadow.camera,{left:-26,right:26,bottom:-26,top:26,near:.1,far:104})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.028;sun.shadow.bias=-.00024
  sun.shadow.radius=2
 }
 scene.add(sun,new T.HemisphereLight(den?0xc1e8ff:0xfffdf3,den?0x6a7b91:0xabac8b,fill))
 scene.fog=new T.FogExp2(den?(n===1?0x686478:0x3d6274):dawn?0xffddbb:0xc3e3eb,n===3?.026:.012)
 const clock={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(160,36,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clock,warm:{value:+dawn}},
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
 fragmentShader:`varying vec3 ray; uniform float clock,warm;
 float hash(vec2 a){vec3 p=fract(vec3(a.xyx)*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 x){
 vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 float banks(vec2 p){
 float f=0.,a=.54;
 for(int i=0;i<5;i++){f+=a*noise(p);a*=.5;p=mat2(1.65,1.27,-1.27,1.65)*p+1.43;}return f;}
 void main(){
 vec3 r=normalize(ray);
 float y=max(0.,r.y),sun=length(r-normalize(vec3(.085,.095,1.)));
 vec3 horizon=mix(vec3(.91,.94,.88),vec3(1.,.57,.32),warm);
 vec3 c=mix(horizon,mix(vec3(.075,.387,.72),vec3(.11,.22,.54),warm),smoothstep(.0,.68,pow(y,.73)));
 vec2 p=r.xz/(abs(r.y)+.095)*2.4+vec2(clock*.012,0.);
 float f=banks(p);
 float edge=smoothstep(.45,.61,f)*smoothstep(0.,.14,y);
 vec3 foam=mix(vec3(.53,.63,.81),vec3(1.,.98,.87),smoothstep(.39,.67,banks(p+r.xz*.14)));
 c=mix(c,foam*mix(vec3(1.),vec3(1.,.79,.68),warm),edge*.94);
 c=mix(c,mix(vec3(.29,.44,.61),horizon,smoothstep(.21,.68,f)),smoothstep(.0,.26,-r.y+.1*(f-.43)));
 c+=vec3(1.,.61,.24)*(.37*exp(-sun*6.)+2.1*(1.-smoothstep(.025,.028,sun)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
 }))
 sky.name='高空積雲與遠方天際';sky.frustumCulled=false;sky.renderOrder=99;scene.add(sky)
 return t=>{clock.value=t}
}
