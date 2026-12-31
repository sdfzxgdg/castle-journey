// One optical frame per real cantilever. Only the observer passes through the
// window. The terrain, ships, wing linkages and exhaust remain in world space.
import {landing52 as k,pilotSash as w} from './src/rig/loggia.mjs.js'
import {galleryZ,stair} from './cabin-plan.mjs.js'
const {min,max}=Math
const ease=u=>(u=min(1,max(0,u)),u*u*(3-2*u))
// Reject only actual cabin fragments hidden behind the outboard wall.
// A depth-only wall would overwrite the mountain/sky depth on the open
// side of the gallery, splitting the atmospheric pass along its silhouette.
function reveal(T,room){
 const port=new T.Group(),eye={value:new T.Vector3()},basis={value:new T.Matrix3()}
 port.name='Gallery • open return';port.position.set(k.reveal,0,galleryZ)
 port.visible=false;room.add(port)
 const rotation=new T.Matrix4(),turn=new T.Quaternion()
 const seen=new WeakSet(),off=new T.Vector3(),guestEye={value:off}
 function bind(root,mobile=false){
  root.traverse(o=>{
   const m=o.material
   if(!m||seen.has(m))return
   seen.add(m)
   // A traveller's materials also dress the outdoor and playable models.
   // Only use the doorway for a draw in this room's scene, even if we
   // left the balcony directly and its last lens is still on the rail.
   if(mobile){
    const before=m.onBeforeRender
    m.onBeforeRender=function(renderer,scene){
     before.apply(this,arguments)
     guestEye.value=scene===room.parent?eye.value:off
    }
   }
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-gallery90'
   m.onBeforeCompile=function(s,renderer){
    compile.call(this,s,renderer)
    s.uniforms.galleryEye=mobile?guestEye:eye;s.uniforms.galleryBasis=basis
    s.vertexShader='uniform mat3 galleryBasis; varying vec3 galleryRay;\n'+
      s.vertexShader.replace(/void\s+main\s*\(/,'void cabinVertex90(')+`
      void main(){
       cabinVertex90();
       vec2 xy=(gl_Position.xy+projectionMatrix[2].xy*gl_Position.w)/vec2(projectionMatrix[0].x,projectionMatrix[1].y);
       galleryRay=galleryBasis*vec3(xy,-gl_Position.w);
      }`
    s.fragmentShader='uniform vec3 galleryEye; varying vec3 galleryRay;\n'+
      s.fragmentShader.replace(/void\s+main\s*\(/,'void cabinPixel90(')+`
      void main(){
       if(galleryEye.x>0.&&galleryRay.x < -galleryEye.x){
        vec2 atDoor=galleryEye.yz-galleryRay.yz*(galleryEye.x/galleryRay.x);
        if(abs(atDoor.y)>.791||atDoor.x<.049||atDoor.x>2.711)discard;
       }
       cabinPixel90();
      }`
   }
   m.needsUpdate=true
  })
 }
 room.userData.bindGallery90=()=>{bind(room);delete room.userData.bindGallery90}
 room.userData.bindResident109=base=>bind(base,true)
 port.aim=(local,unship,inside)=>{
  if(!port.visible){eye.value.set(0,0,0);return}
  eye.value.copy(local).sub(port.position)
  basis.value.setFromMatrix4(rotation.makeRotationFromQuaternion(turn.copy(unship).multiply(inside.quaternion)))
 }
 return port
}

export function castleEye52(T,room){
 const frame=reveal(T,room),inside=new T.PerspectiveCamera(),up=new T.Vector3(0,1,0)
 const local=new T.Vector3(),helm=new T.Vector3(),walk=new T.Vector3()
 const A=new T.Quaternion(),B=new T.Quaternion(),unship=new T.Quaternion()
 const facade=new T.Quaternion().setFromEuler(new T.Euler(0,w.yaw,w.list,'YXZ'))
 const turn=new T.Quaternion(),anchor=new T.Vector3(),other=new T.Vector3()
 // The helm is on the four-window dwelling, not the eye on the upper drum.
 // The projecting starboard loggia is braced to the fourth dwelling. It
 // returns square to the keel so its glass shares the telescope's bearing.
 function place(camera,rig,s,fromRoom=true,still=false){
  const bow=rig.cabins[0].mesh,wing=rig.cabins[3].mesh,glass=rig.window52
  unship.setFromAxisAngle(up,-s.yaw)
  if(fromRoom){
   inside.position.copy(camera.position);inside.quaternion.copy(camera.quaternion)
   inside.fov=camera.fov;inside.aspect=camera.aspect;inside.near=camera.near;inside.far=camera.far
   inside.projectionMatrix.copy(camera.projectionMatrix)
   inside.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
   local.copy(camera.position).sub(room.position).applyQuaternion(unship)
  }else local.set(0,1.61,.28)
  const loft=ease((local.y-2.08)/(stair.upper-1.04))
  const low=ease((.83-local.y)/(stair.lower-1.32))
  // Complete the exchange before either corner of the gallery can
  // come underfoot. Otherwise the forward rail slides as you sidestep.
  const t=ease((-local.z-.943)/2.055)
  frame.visible=fromRoom&&local.x>frame.position.x+.036&&Math.abs(local.z-k.z)<1.53&&local.y>.9&&local.y<2.27
  if(fromRoom)frame.aim(local,unship,inside)
  bow.getWorldQuaternion(A).multiply(facade);wing.getWorldQuaternion(B)
  bow.getWorldPosition(anchor);wing.getWorldPosition(other)
  helm.set(local.x*w.scale,w.axis+(local.y-w.middle)*w.scale,w.face+(local.z-w.z)*w.scale)
  walk.set(k.dx+(local.x-k.x)*k.scale,k.dy+local.y*k.scale,k.dz+(local.z-k.z)*k.scale)
  helm.applyQuaternion(A).add(anchor);walk.applyQuaternion(B).add(other)
  camera.position.copy(helm).lerp(walk,t)
  turn.copy(A).slerp(B,t)
  if(!still)camera.quaternion.premultiply(unship).premultiply(turn)
  // Short near plane for the return moulding. Indoors keep depth precision
  // for distant coastlines. The cabin uses its own normal near distance.
  camera.near=t>.91&&Math.abs(local.x-k.reveal)<.32?.009:.056;camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  // World-space cut in the exterior finish only. It follows the live joint
  // and clips the solid boiler behind the sight glass, never passing scenery.
  anchor.lerp(other,t)
  reframe(camera,rig)
  const side=frame.visible,lim=glass.bound.value
  lim.set(-.951-5.1*t,.951+(k.dx+(k.reveal-k.x)*k.scale-.951)*t,w.cut+3.2*t,side?-1:1)
  if(loft||low){
   lim.x-=loft*3.1+low*3.8;lim.y+=(loft+low)*3.2;lim.z+=(loft+low)*1.8
  }
  return inside
 }
 function reframe(camera,rig){
  rig.window52.pose.value.makeRotationFromQuaternion(turn).setPosition(anchor).invert().multiply(camera.matrixWorld)
 }
 return {inside,place,reframe}
}
