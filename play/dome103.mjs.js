// The helm and upper rooms have their own optical transform. Here we stand
// outside, on top of the actual animated brass signal cap. Never parent
// fittings to the transferable rig or include them in its stock geometry.
import {craft} from './cabin-craft.mjs.js'
const {sin,cos,PI,hypot,abs}=Math
const bronze=0x906039,brass=0xe7b069,teal=0x3b706b,black=0x29373c,steel=0x69787b,sienna=0x98492d

function ladder(T,parent){
 const group=new T.Group()
 group.name='工作室・往信號塔的鐵梯'
 group.position.set(1.953,0,2.847)
 const m=craft(T,group)
 for(const x of [-.244,.244]){
  m.rod([x,.061,0],[x,2.467,0],.026,teal)
  for(const y of [.13,1.015,1.98,2.42]){
   m.rod([x,y,0],[x,y,.094],.024,black)
   m.rod([x,y,.055],[x,y,.093],.059,bronze)
   m.rod([x,y-.04,0],[x,y+.04,0],.033,brass)
  }
 }
 for(let i=0;i<9;i++){
  const y=.269+.251*i
  m.rod([-.253,y,0],[.253,y,0],.02,steel)
  m.rod([-.161,y,0],[.161,y,0],.023,i===8?brass:bronze)
 }
 m.box(0,2.612,-.368,.703,.051,.63,black,'iron')
 m.box(0,2.579,-.368,.633,.029,.556,teal,'iron')
 m.ring(0,2.552,-.343,.135,.011,brass,PI/2)
 m.rod([0,2.545,-.498],[0,2.545,-.188],.014,brass)
 m.bake();parent.add(group)
 return group
}

function platform(T){
 const group=new T.Group()
 group.name='信號塔・頂蓋瞭望台'
 const m=craft(T,group,{deck:-.47}),radius=.857
 const wheel=(r,y)=>[r,y]
 m.pot(0,0,0,1,1,teal,[wheel(0,.002),wheel(.455,.002),wheel(.488,.031),wheel(.819,.04),wheel(.877,.061),wheel(.877,.102),wheel(0,.102)],'iron')
 m.ring(0,.064,0,.877,.018,bronze,PI/2)
 m.ring(0,.117,0,.802,.01,brass,PI/2)
 m.ring(0,.12,0,.375,.016,black,PI/2)
 m.pot(0,.101,0,1,1,steel,[[0,0],[.346,0],[.346,.017],[0,.017]],'iron')
 m.box(0,.127,.263,.156,.02,.048,bronze,'iron')
 m.box(0,.136,.251,.107,.014,.013,brass,'iron')
 for(let i=0;i<12;i++){
  const a=(i+.5)*PI/6,u=sin(a),v=cos(a)
  const at=(r,y)=>[r*u,y,r*v]
  // Twelve welded brackets sit on the rim of the original cap.
  m.rod(at(.475,-.057),at(.829,.05),.025,black,'iron',.021)
  m.rod(at(radius,.092),at(radius,.789),.018,teal,'iron',.014)
  m.rod(at(radius,.087),at(radius,.159),.043,bronze,'iron',.033)
  m.rod(at(radius,.388),at(radius,.442),.026,bronze)
  m.rod(at(radius,.733),at(radius,.797),.026,brass)
  m.oval(...at(radius,.783),.032,.032,.032,brass,'iron')
  m.box(...at(.593,.108),.016,.008,.391,black,'iron',0,a)
  for(const r of [.448,.731])m.oval(...at(r,.116),.013,.007,.013,brass,'iron')
 }
 m.ring(0,.777,0,radius,.024,brass,PI/2)
 m.ring(0,.413,0,radius,.011,bronze,PI/2)
 // A recessed compass to the right of the forward sightline. Its needle
 // has a free bearing against the rotating tower, unlike the fixed dial.
 const x=.426,z=.728
 m.rod([x,.413,z],[x,.817,z],.022,teal)
 m.pot(x,.795,z,1,1,bronze,[[0,0],[.066,0],[.108,.04],[.108,.067],[0,.067]],'iron')
 m.pot(x,.862,z,1,1,0xffedba,[[0,0],[.098,0],[.098,.005],[0,.005]],'clay')
 m.ring(x,.869,z,.102,.008,brass,PI/2)
 for(let i=0;i<32;i++){
  const a=i*PI/16,r=i%8?.087:.081
  m.box(x+r*sin(a),.868,z+r*cos(a),i%8?.002:.005,.002,i%8?.009:.026,black,'iron',0,a)
 }
 m.bake()
 const needle=new T.Group(),pin=craft(T,needle)
 needle.position.set(x,.874,z)
 for(const side of [-1,1])pin.rod([0,0,0],[0,0,.08*side],.0085,side>0?sienna:steel,'iron',.0008)
 pin.oval(0,.004,0,.011,.01,.011,brass,'iron')
 pin.bake();group.add(needle)
 return {group,needle}
}

export function dome103(T,scene,bridge){
 let fitting,access,cap
 const anchor=new T.Vector3(),axis=new T.Vector3(),normal=new T.Vector3(),up=new T.Vector3(0,1,0)
 const inverse=new T.Quaternion()
 function near(p){
  if(p?.level!==1||p.zone!=='工作室'||p.seat||p.scope)return false
  if(!access){
   const parent=bridge.room.getObjectByName('上層・工作桌寢具')
   if(parent)access=ladder(T,parent)
  }
  return !cap&&!!access&&p.z>1.75&&p.x>.92&&hypot(p.x-1.953,p.z-2.847)<1.31
 }
 function enter(rig){
  if(!near(bridge.read()))return false
  // src/rig/inertia splits the cap out from the static signal wires.
  // Reject a missing or changed part instead of guessing a world offset.
  const mesh=rig?.model?.getObjectByName('cap 2'),box=mesh?.geometry?.boundingBox
  if(!mesh?.visible||!box)return false
  box.getCenter(anchor);anchor.y=box.max.y
  if(hypot(anchor.x-.504,anchor.y-10.4685,anchor.z+.604)>.003||abs(box.max.x-box.min.x-.998)>.004)return false
  cap=mesh
  if(!fitting){fitting=platform(T);scene.add(fitting.group)}
  sync()
  return true
 }
 function sync(){
  cap.updateWorldMatrix(true,false)
  const {group,needle}=fitting
  group.position.copy(anchor).applyMatrix4(cap.matrixWorld)
  cap.getWorldQuaternion(group.quaternion)
  inverse.copy(group.quaternion).invert()
  axis.set(0,0,-1).applyQuaternion(inverse)
  needle.rotation.y=Math.atan2(axis.x,axis.z)
  group.visible=true
  group.updateMatrixWorld(true)
 }
 function view(camera,yaw,pitch,still=false){
  if(!cap)return false
  sync()
  const {group}=fitting
  normal.copy(up).applyQuaternion(group.quaternion)
  camera.position.copy(group.position).addScaledVector(normal,1.168)
  // The traveller balances at the neck. Keep the lens at the real station
  // but pass only a little of the vessel's roll to the horizon.
  camera.up.copy(up).lerp(normal,still?0:.14).normalize()
  camera.lookAt(axis.set(sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch)).add(camera.position))
  camera.up.copy(up)
  camera.updateMatrixWorld(true)
  return true
 }
 function leave(){cap=null;if(fitting)fitting.group.visible=false}
 return {near,enter,view,leave,get active(){return !!cap}}
}
