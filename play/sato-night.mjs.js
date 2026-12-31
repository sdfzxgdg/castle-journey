import {daylight} from './almanac.mjs.js'
import {roadBeam52} from './sato-wetway.mjs.js'
import {batch} from './sculpt.mjs.js'
const {abs,max,min,cos,sin,hypot,PI}=Math
let mist
function halo(T,parent,n,size,color){
 if(!mist){
  const px=new Uint8Array(48*48*4)
  for(let i=0;i<48*48;i++){
   const x=(i%48-23.5)/23.5,y=((i/48|0)-23.5)/23.5
   const q=max(0,1-x*x-y*y)
   px.set([255,255,255,Math.round(255*q*q*(.237+.763*q**9))],4*i)
  }
  mist=new T.DataTexture(px,48,48);mist.minFilter=mist.magFilter=T.LinearFilter;mist.needsUpdate=true
 }
 const g=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(n*3),3)
 g.setAttribute('position',attr)
 const m=new T.Points(g,new T.PointsMaterial({size,color,transparent:true,map:mist,depthWrite:false,blending:T.AdditiveBlending}))
 parent.add(m);m.frustumCulled=false;m.visible=false
 return {m,attr}
}
function light(){
 return min(1,.055+.81*(1-daylight.heat)+.117*daylight.night+.315*daylight.rain)
}

// The lantern is cantilevered from the existing round sign. No new obstacle
// at the passenger transfer point. The bulb faces the waiting side.
export function stopLantern(T,post){
 const q=batch(),brass=0xb78839,steel=0x34443d,brown=0x645040
 q.beam([0,-.03,0],[0,.157,0],.161,steel,12,.117)
 q.beam([0,.115,0],[0,2.056,0],.061,brown,12,.048)
 q.beam([0,1.941,-.069],[0,2.804,-.069],.047,steel,10,.036)
 for(const y of [.181,1.54,1.671])q.beam([0,y,0],[0,y+.042,0],.069,brass,12)
 q.beam([0,2.691,-.069],[0,2.883,.349],.027,steel,8)
 q.beam([0,2.796,-.069],[0,2.913,.218],.029,steel,8)
 q.beam([0,2.918,.218],[0,2.878,.364],.029,steel,8)
 q.beam([0,2.913,.358],[0,2.798,.358],.056,brass,12)
 q.beam([0,2.819,.358],[0,2.759,.358],.137,steel,14,.204)
 q.beam([0,2.759,.358],[0,2.742,.358],.219,brass,14)
 q.beam([0,2.526,.358],[0,2.547,.358],.083,steel,12,.108)
 for(let i=0;i<6;i++){
  const x=.091*sin(i*PI/3),z=.091*cos(i*PI/3)
  q.beam([x,2.535,z+.358],[x*1.24,2.752,z*1.24+.358],.007,steel,5)
 }
 for(let i=0;i<36;i++){
  const a=2*PI*i/36,b=2*PI*(i+1)/36
  q.beam([.315*sin(a),2.05+.315*cos(a),.052],[.315*sin(b),2.05+.315*cos(b),.052],.017,steel,6)
 }
 for(const y of [1.828,2.272])q.ell(0,y,.049,.016,.016,.014,brass,8,4)
 q.attach(post,new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.105}),'路邊的搪瓷與燈座',true)
 const face=new T.Mesh(new T.CylinderGeometry(.34,.34,.08,36),new T.MeshStandardMaterial({color:0xe6d8b9,roughness:.58,emissive:0xffc777}))
 face.rotation.x=PI/2;face.position.set(0,2.05,0);post.add(face);face.castShadow=face.receiveShadow=true
 const lamp=new T.Mesh(new T.SphereGeometry(1,14,8),new T.MeshStandardMaterial({color:0xe0ce99,roughness:.43,emissive:0xffb64e}))
 lamp.scale.set(.102,.126,.102);lamp.position.set(0,2.637,.358);post.add(lamp)
 const glow=halo(T,post,1,3.14,0xffbc64)
 glow.m.name='暖燈映雨';glow.attr.setXYZ(0,0,2.611,.359)
 return visible=>{
  post.visible=visible
  if(!visible)return
  const lit=light()
  face.material.emissiveIntensity=lit*.481;lamp.material.emissiveIntensity=lit*1.427
  glow.m.visible=lit>.163
  glow.m.material.opacity=lit*(.377+.247*daylight.rain)
 }
}

// Derive the two emitting points from the user's current deformed optic
// geometry. Weight is reduced when standing. No idle glow at the hidden
// turnaround, no hard-coded eyes on top of the creature.
export function approachLights(T,rig){
 const pair=halo(T,rig,2,3.54,0xffbb51),mid=new T.Vector3()
 pair.m.name='車道 / 迎面的水霧'
 function attach(result,ids){
  if(ids.length!==2)return false
  mid.set(0,0,0)
  for(let j=0;j<2;j++){
   const p=result.meshes[ids[j]].verts
   let x=0,y=0,z=0,tip=-99
   for(let i=0;i<p.length;i+=3){
    x+=p[i];y+=p[i+1];z+=p[i+2];tip=max(tip,p[i+2])
   }
   x*=3/p.length;y*=3/p.length;z*=3/p.length
   pair.attr.setXYZ(j,x,y,tip+.021)
   mid.x+=x*.5;mid.y+=y*.5;mid.z+=z*.5
  }
  pair.attr.needsUpdate=true;return true
 }
 const a=new T.Vector3()
 function tick(visible,door,mark){
  if(!visible||!mid.lengthSq()){
   roadBeam52.value.set(0,0,0,0);pair.m.visible=false;return
  }
  const gain=light()*(1-.41*door)
  pair.m.visible=gain>.118
  pair.m.material.opacity=gain*(.225+.381*daylight.rain)
  // Use actual pitch and banking when the road climbs to the ridge.
  rig.updateMatrix();a.copy(mid).applyMatrix4(rig.matrix)
  const dx=rig.matrix.elements[8],dz=rig.matrix.elements[10],k=gain/max(.01,hypot(dx,dz))
  roadBeam52.value.set(a.x-3640,a.z-4710,dx*k,dz*k)
 }
 return {attach,tick}
}
