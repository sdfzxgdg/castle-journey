// Project one real landing through the other. Local +Z on both thresholds
// points toward the visitor. Looking into one therefore looks *out* of its
// partner. Only the visible aperture is drawn, and never recursively.
import * as T from '../vendor/three.module.min.js'
import {gates} from '../crossings.mjs.js'
const {min,max,abs,hypot,cos,sin,PI}=Math
export function landing(x,y,z,bearing,scale){
 const s=sin(bearing),c=cos(bearing)
 // Set the membrane inside the back arch, beyond the centre of the floor.
 return {x:x-s*1.782*scale,y:y+.077*scale,z:z-c*1.782*scale,a:bearing,s,c,scale,w:3.26*scale,h:7.356*scale}
}
export function across(src,dest,eye,cam){
 const scale=dest.scale/src.scale,dx=eye.x-src.x,dz=eye.z-src.z
 const d=scale*(dx*src.s+dz*src.c)
 if(d<.062)return null
 const u=scale*(dx*src.c-dz*src.s),v=scale*(eye.y-src.y)
 cam.position.set(dest.x-u*dest.c-d*dest.s,dest.y+v,dest.z+u*dest.s-d*dest.c)
 cam.rotation.set(0,dest.a+PI,0)
 // Start clipping just after the far opening. This removes the back of
 // the destination frame without destroying the parallax in its columns.
 cam.near=d+.079;cam.far=max(441,d+302)
 const k=cam.near/d
 cam.projectionMatrix.makePerspective((-dest.w-u)*k,(dest.w-u)*k,(dest.h-v)*k,-v*k,cam.near,cam.far)
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 cam.updateMatrixWorld()
 return d
}
function pane(anchor,world,mat){
 const screen=new T.Mesh(new T.PlaneGeometry(anchor.w*2,anchor.h),mat)
 screen.name='月泉門・遠端景觀'
 screen.position.set(anchor.x,anchor.y+anchor.h*.5,anchor.z)
 screen.rotation.y=anchor.a;screen.visible=false
 world.add(screen)
 return screen
}
export function doorView(renderer,world,sun,sky,ring){
 if(!renderer)return ()=>false
 const stop=ring.palace.liftSite
 const low=landing(gates.sky.x,gates.sky.y,gates.sky.z,Math.atan2(19,35),1)
 const high=landing(stop.x,stop.y,stop.z,stop.a+PI,stop.scale)
 const cam=new T.PerspectiveCamera()
 const coords=new T.Vector3(),lastEye=new T.Vector3(),dir=new T.Vector3(),original=new T.Vector3()
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{farSide:{value:null},tm:{value:0},veil:{value:0},exposure:{value:1}},
  vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform sampler2D farSide;uniform float tm,veil,exposure;
   void main(){
    vec2 p=vec2((q.x-.5)*2.,max(0.,q.y-.577)*2.36);
    float edge=min(q.y*2.22,1.-length(p));
    if(edge<=.003)discard;
    float glint=sin(q.x*15.+q.y*8.+tm*1.87)+.7*sin(q.y*31.-q.x*4.-tm*2.49);
    float rim=1.-smoothstep(.02,.169+.025*glint,edge);
    vec2 ripple=vec2(sin(q.y*32.+tm),cos(q.x*24.+tm*1.7))*rim*.009;
    vec3 paneCol=texture2D(farSide,clamp(q+ripple,.001,.999)).rgb;
    float light=pow(max(0.,glint*.58),3.);
    vec3 glow=mix(vec3(.117,.418,.393),vec3(.97,.828,.452),light);
    vec3 col=paneCol*exposure*(1.-.056*rim)+glow*rim*(.341+.38*light);
    col+=vec3(.008,.017,.016)*clamp(.35+.18*glint,0.,1.);
    gl_FragColor=vec4(col,veil*smoothstep(.003,.022,edge));
   }`
 })
 const floor=pane(low,world,mat),top=pane(high,world,mat)
 // A 32 m on-foot shadow cannot cover both terraces. The portal reuses
 // one small, independent shadow map centred on the far end. An oblique
 // camera changes the projected view, not the direction of the sunlight.
 // Drop the map out of the light before the local visibility and sun pass.
 const originalSun=new T.Vector3(),originalTarget=new T.Vector3()
 const daylight=new T.Vector3(),bakedDir=new T.Vector3()
 let shade=null,baked=null,bakedTime=-1e5
 function relight(dest,clock,normal){
  if(!shade){
   shade=normal.clone()
   shade.mapSize.set(1024,1024)
   shade.autoUpdate=false
   Object.assign(shade.camera,{left:-32,right:32,top:32,bottom:-32,near:3,far:185.6})
   shade.camera.updateProjectionMatrix()
   shade.bias=-.00031;shade.normalBias=.052
  }
  daylight.subVectors(originalSun,originalTarget).normalize()
  const dirty=!shade.map||baked!==dest||clock<bakedTime||clock-bakedTime>1.25||daylight.distanceToSquared(bakedDir)>.000012
  if(dirty)bakedDir.copy(daylight)
  sun.shadow=shade
  const aim=sun.target.position.set(dest.x+dest.s*16.64,dest.y+1.24,dest.z+dest.c*16.64)
  sun.position.copy(aim).addScaledVector(bakedDir,90.88)
  renderer.shadowMap.needsUpdate=shade.needsUpdate=dirty
  return dirty
 }
 let last=null,stamp=-1e5,canvas,priorQuality
 function hidden(){last=null;return false}
 return (t,p,camera,quality)=>{
  floor.visible=top.visible=false
  const going=!ring.palace.active
  const src=going?low:high,target=going?high:low
  if(abs(p.y-src.y)>10||abs(p.x-src.x)>31||abs(p.z-src.z)>31)return hidden()
  const e=camera.position
  coords.set(src.x,src.y+src.h*.43,src.z).sub(e)
  const dot=-(coords.x*src.s+coords.z*src.c),dist=coords.length()
  const f=camera.getWorldDirection(dir).dot(coords)
  if(dot<.13||dist>34||dist>4&&f<.075*dist)return hidden()
  const side=going?floor:top
  const shadows=!!(quality&&renderer.shadowMap.enabled&&sun.castShadow)
  mat.uniforms.exposure.value=shadows?1:going?.782:1
  mat.uniforms.tm.value=t
  mat.uniforms.veil.value=min(1,max(0,(34-dist)*.12),max(0,(dot-.13)*3))
  const movement=lastEye.distanceToSquared(e)
  // Shorter intervals for close passing parallax, especially sideways.
  const delay=movement>.0036?(quality?(dist<5.8?.038:.087):.142):.235
  if(last===src&&priorQuality===quality&&stamp<=t&&t-stamp<delay){
   side.visible=true;return false
  }
  if(!across(src,target,e,cam))return hidden()
  const w=quality?384:192,h=quality?432:216
  if(!canvas)canvas=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false})
  else if(canvas.width!==w)canvas.setSize(w,h)
  const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate
  const local=sun.shadow,pending=renderer.shadowMap.needsUpdate
  originalSun.copy(sun.position);originalTarget.copy(sun.target.position)
  original.copy(sky.position)
  try{
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
   const refresh=shadows&&relight(target,t,local)
   sky.position.copy(cam.position)
   // Only this district needs a second visibility pass. Distant areas lie
   // beyond the virtual camera's far plane. The ordinary pass follows it.
   ring(cam.position,t,quality,true)
   ring.screen(cam,sun)
   renderer.setRenderTarget(canvas)
   renderer.render(world,cam)
   mat.uniforms.farSide.value=canvas.texture
   if(refresh){baked=target;bakedTime=t}
   stamp=t;lastEye.copy(e);last=src;priorQuality=quality;side.visible=true
  }catch(err){
   last=baked=null
   throw err
  }finally{
   sky.position.copy(original)
   if(shadows){
    sun.shadow=local
    sun.position.copy(originalSun);sun.target.position.copy(originalTarget)
    sun.updateMatrixWorld(true);sun.target.updateMatrixWorld(true)
   }
   renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=pending
   renderer.setRenderTarget(old)
  }
  return true
 }
}

