import * as T from '../vendor/three.module.min.js'
import {random,PI,tau,cos,sin,max,min,hypot} from '../sculpt.mjs.js'
import {song} from '../echo-sea.mjs.js'
export function sunwater(root){
 const dust=new T.BufferGeometry(),r=random(711),P=[]
 for(let i=0;i<1830;i++)P.push((r()-.5)*86,r()*65,-214+r()*276)
 dust.setAttribute('position',new T.Float32BufferAttribute(P,3))
 const clock={value:0},water={value:0}
 const cloud=new T.Points(dust,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:clock,water},
 vertexShader:`uniform float tm;uniform float water;varying float m;void main(){
   vec3 a=position;float speed=fract(a.x*7.2);
   a.y=mod(a.y+tm*(.12+speed*.54),65.)-65.;
   a.x+=.82*sin(tm*.29+position.z)+sin(position.y*.8+tm*.66);
   vec4 p=modelViewMatrix*vec4(a,1.);
   gl_Position=projectionMatrix*p;gl_PointSize=clamp((50.+speed*49.)/max(1.,-p.z),1.,6.);
   m=water*(1.-smoothstep(4.,49.,-p.z))*(.21+.46*speed);
 }`,fragmentShader:`varying float m;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.83,.993,.86,m*(1.-smoothstep(.1,.5,r)));}`}))
 cloud.frustumCulled=false;root.add(cloud)
 // Gradually expanding bands of scattered light. Distance and depth
 // attenuation prevent a bright wall when looking along a column.
 const g=new T.PlaneGeometry(1,1),shafts=new T.InstancedMesh(g,new T.ShaderMaterial({
  uniforms:{tm:clock,water},side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 q;varying float l;varying float seed;varying vec2 edge99;void main(){
   q=uv;vec3 a=position;a.x*=1.62-uv.y;
   vec4 p=modelViewMatrix*instanceMatrix*vec4(a,1.);
   seed=instanceMatrix[3].z;l=-p.z;gl_Position=projectionMatrix*p;
   // The sea can replace a distant opaque hit without seeing this additive
   // column. Feather shallow shafts toward the true world tangent before
   // that cut. Vary the span per column and preserve deep garden lighting.
   float span99=.05+.04*fract(seed*.317);
   edge99=vec2(-dot(viewMatrix[1].xyz,p.xyz)/span99,smoothstep(8.,18.,-cameraPosition.y));
  }`,
  fragmentShader:`uniform float tm;uniform float water;varying vec2 q;varying float l;varying float seed;varying vec2 edge99;
   void main(){
    float k=smoothstep(1.,10.,l)*(1.-smoothstep(40.,95.,l));
    k*=mix(smoothstep(0.,max(1.,l),edge99.x),1.,edge99.y);
    float x=q.x+.034*sin(tm*.47+seed);
    float a=pow(max(0.,sin(3.14159*x)),3.)*(.58+.32*cos(24.*x+seed+tm*.44)+.094*sin(87.*x-tm));
    gl_FragColor=vec4(.43,.91,.83,water*.105*k*a*smoothstep(.015,.88,q.y)*(1.-smoothstep(.776,.925,q.y)));
   }`
 }),42)
 const node=new T.Object3D()
 for(let i=0;i<42;i++){
  node.position.set(52*r()-26,-29,-195+5.7*i)
  node.rotation.set(.11,r()*1.8-.9,-.33,'YXZ')
  node.scale.set(4+r()*14,74,1);node.updateMatrix();shafts.setMatrixAt(i,node.matrix)
 }
 shafts.frustumCulled=false;root.add(shafts)
 const pulse=new T.Mesh(new T.SphereGeometry(1,56,28),new T.ShaderMaterial({
  uniforms:{fade:{value:0}},side:T.BackSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float fade;varying vec3 n;varying vec3 v;void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(.43,.94,1.,fade*(.056+.81*a));}`
 }))
 root.add(pulse)
 const echo=new T.Mesh(new T.TorusGeometry(1,.012,5,88),new T.MeshBasicMaterial({color:0xffe793,transparent:true,depthWrite:false}));root.add(echo)
 return (t,p,camera)=>{
  const y=camera?.position?.y??p.y
  const k=max(0,min(1,(-y-.035)/1.47))
  water.value=k*k*(3-2*k)
  shafts.visible=cloud.visible=water.value>0
  if(!cloud.visible){pulse.visible=echo.visible=false;return}
  clock.value=t
  const age=t-song.stamp
  pulse.visible=echo.visible=age>=0&&age<2.95
  if(pulse.visible){
   pulse.position.copy(song.origin);pulse.scale.setScalar(.12+age*32);pulse.material.uniforms.fade.value=water.value*(1-age/2.95)
   echo.position.copy(song.origin);echo.position.z+=age*32
   echo.scale.setScalar(.3+age*9);echo.material.opacity=.7*water.value*(1-age/2.95)
  }
 }
}
