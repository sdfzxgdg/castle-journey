// A hot exhaust column starts at a physical socket, then detaches from
// the rig. Use one depth-tested, depth-read-only draw in all five stacks.
// The noise field already drives the sky; no downloaded sprites or maps.
import * as T from './vendor/three.module.min.js'
import {daylight} from './almanac.mjs.js'
const {sin,cos,min,max,hypot,exp,floor}=Math
const cap=175,interval=.106
const vertex=`
attribute vec4 billow;
attribute vec4 dye;
varying vec2 face;
varying vec4 tint;
varying vec3 hardLight;
uniform vec3 sun;
void main(){
 vec4 local=viewMatrix*vec4(billow.xyz,1.);
 float a=dye.y;
 mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
 face=position.xy;
 local.xy+=spin*(face*vec2(.93,1.166))*billow.w;
 hardLight=mat3(viewMatrix)*sun;
 hardLight.xy=hardLight.xy*spin;
 tint=vec4(dye.x,dye.z,dye.w,smoothstep(.193,1.13,-local.z/max(.21,billow.w)));
 gl_Position=projectionMatrix*local;
}`
const fragment=`
uniform sampler2D grain;
uniform vec3 light;
varying vec2 face;
varying vec4 tint;
varying vec3 hardLight;
void main(){
 float edge=dot(face,face);
 if(edge>.99||tint.w<.001)discard;
 vec2 p=tint.y*vec2(.297,.531)+face*.012;
 vec2 shift=vec2(.007*tint.z,-.019*tint.z);
 float body=texture2D(grain,p-shift).r;
 float drift=texture2D(grain,p*2.27+shift*.58).r;
 float fine=texture2D(grain,p*5.11+shift*.37).r;
 float billow=.506*body+.322*drift+.172*fine-.47;
 float roll=clamp(1.-edge+billow*.82,0.,1.);
 float density=roll*roll*(1.-smoothstep(.33,.956,edge))*(.88+.55*billow);
 vec3 normal=normalize(vec3(face,max(.001,roll)));
 float sunlit=clamp(.56+.47*dot(hardLight,normal)+billow*.58,.08,1.);
 vec3 dark=mix(vec3(.078,.061,.052),vec3(.277,.274,.269),smoothstep(.07,.82,tint.z));
 vec3 c=mix(dark,vec3(.838,.778,.68),sunlit*(.416+.495*tint.z));
 gl_FragColor=vec4(light*c,density*tint.x*tint.w);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const unit=x=>min(1,max(0,x))
export function stackPlume(scene,noise){
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
 const attribute=name=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4)
  geo.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
  return a
 }
 const pos=attribute('billow'),dye=attribute('dye'),light=new T.Vector3()
 const mat=new T.ShaderMaterial({
  uniforms:{grain:{value:noise},sun:{value:daylight.sun},light:{value:light}},
  transparent:true,depthWrite:false,vertexShader:vertex,fragmentShader:fragment
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.name='五管・爐煙';mesh.frustumCulled=false;mesh.visible=false;geo.instanceCount=0
 scene.add(mesh)
 const ls=Array.from({length:cap},()=>({p:new T.Vector3(),dir:new T.Vector3(),t:-1e4,life:0}))
 const state=Array.from({length:5},()=>({a:new T.Vector3(),p:new T.Vector3(),d:new T.Vector3()}))
 let rig,bank,stacks=[],idx=0,sample=-1,next=0,cycle=0
 function clear(){
  for(const l of ls)l.t=-1e4
  sample=-1;idx=0;cycle=0
  mesh.visible=false;geo.instanceCount=0
 }
 function update(t,s,carrier,camera,fine){
  if(!carrier?.exhaust?.length||!s||s.mini||t<sample||s.error||
    hypot(s.x-camera.position.x,s.y-camera.position.y,s.z-camera.position.z)>337){
   if(sample>=0)clear()
   return
  }
  if(carrier!==rig){
   clear();rig=carrier;stacks=[]
   bank=rig.model.children.find(o=>o.name.startsWith('05 · Splayed'))
  }
  const model=rig.model
  if(!bank||!model.visible||!model.parent?.visible){clear();return}
  // A split removes the inertial mounts. Their bank holds exactly the
  // same local geometry in the parked state. Do not use a stale mount.
  if(!stacks.length||stacks[0]?.parent!==model){
   stacks=model.children.filter(o=>o.name?.startsWith('stack ')).sort((a,b)=>a.name.localeCompare(b.name))
  }
  if(sample>=0&&t-sample>.37)clear()
  const count=state.length
  model.updateWorldMatrix(true,false)
  for(let j=0;j<count;j++){
   const socket=rig.exhaust[j],o=stacks[j]||bank,v=state[j]
   o.updateWorldMatrix(false,false)
   v.p.copy(socket.p).applyMatrix4(o.matrixWorld)
   v.d.copy(socket.d).transformDirection(o.matrixWorld)
  }
  if(sample>=0&&state[0].p.distanceTo(state[0].a)>max(4,188*(t-sample)))clear()
  if(sample<0){
   next=0
   for(const v of state)v.a.copy(v.p)
  }
  const dt=sample<0?0:t-sample
  const rpm=min(1,Math.abs(s.v||0)*.044)
  const rate=interval*(fine?1:1.79)*(1-rpm*.214)
  for(;next<=dt+1e-6;next+=rate,cycle++){
   const stamp=t-dt+next,u=dt>0?unit(next/dt):1
   for(let k=0;k<count;k++){
    // A short soot-rich draft leaves each pipe in sequence. The two
    // outer stacks have a lighter idle load than the central boiler.
    if(!fine&&(k+cycle)%2||!rpm&&(k===0||k===4)&&cycle%3===1)continue
    const v=state[k],l=ls[idx]
    idx=(idx+1)%cap
    l.p.lerpVectors(v.a,v.p,u)
    l.dir.copy(v.d)
    l.t=stamp;l.seat=k;l.seed=cycle*1.482+k*1.033
    l.speed=.89+.24*sin(.47*l.seed)+.86*rpm
    l.hot=.75+.2*sin(stamp*3.37+k*4.14)+.17*rpm
    l.life=2.12+.471*sin(l.seed)+.155*(k%2)
    l.drift=daylight.wind*(1.49+.19*sin(stamp*.43))+.23*sin(l.seed*3)
    l.wake=.13*min(15,max(-15,s.v||0))
    l.dx=sin(s.yaw)*l.wake;l.dz=cos(s.yaw)*l.wake
   }
  }
  next-=dt;sample=t
  for(const v of state)v.a.copy(v.p)
  const sun=daylight.heat
  light.set(.081+1.092*sun,.104+.963*sun,.187+.8*sun)
  let n=0
  for(let j=0;j<cap;j++){
   const l=ls[(idx+j)%cap],age=t-l.t
   if(age<-.0001||age>=l.life)continue
   const f=unit(age/l.life),flow=1-exp(-2.94*age),hot=l.speed*flow*.416
   const a=l.seed,d=l.dir,o=l.p
   const gust=l.drift*(age-.31*flow),waft=.229*sin(2.46*age+a)*age
   const x=o.x+hot*d.x+gust+.25*waft+.41*l.dx*flow
   const z=o.z+hot*d.z+.314*gust+waft+.41*l.dz*flow
   const y=o.y+hot*d.y+age*(2.087+.24*l.speed+.214*cos(a))-.251*age*age
   const w=(.205+age*(.638+.137*sin(a)))*(.91+.131*l.speed)
   const strength=l.hot*(1-f)**1.16*(fine?.264:.487)*(l.seat%2?1:.732)
   pos.setXYZW(n,x,y,z,w)
   dye.setXYZW(n++,strength,a*.36+age*(.558+.69*sin(a*3)),a%15.17,f)
  }
  pos.needsUpdate=dye.needsUpdate=true;geo.instanceCount=n;mesh.visible=n>0
 }
 update.mesh=mesh
 return update
}
