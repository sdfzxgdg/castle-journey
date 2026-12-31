// Close birds only. The working harbours, other species and distant flocks
// keep their own paths and original rigs. Facing +Z, Y up.
import * as T from '../vendor/three.module.min.js'
import {arcWing,reedNeck,neckEnd} from './reed77-feathers.mjs.js'
import {portrait,trunk,shoreFoot,reedFoot,upper,lower} from './reed77-form.mjs.js'
import {soft} from './anatomy.mjs.js'
const {min,max,cos,sin,PI,hypot,sqrt}=Math
const cache=new Map(),down=new T.Vector3(0,-1,0),v=new T.Vector3()
const mix=(a,b,f)=>a+(b-a)*f
function model(wader){
 if(cache.has(wader))return cache.get(wader)
 const paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.852})
 const form={paint,trunk:trunk(wader),portrait:portrait(wader),wing:arcWing(wader),
   ...(wader?{neck:reedNeck(),...reedFoot()}:{left:shoreFoot(-1),right:shoreFoot(1)})}
 cache.set(wader,form)
 return form
}
function wade(j,size,f,step){
 const {s,hip,hock,toe}=j
 let x=s*.051,y=-.589,z=-.041,yaw=0,lift=0
 if(step){
  // During stance, subtract the exact length of the arc already walked.
  // The stance foot remains over one point on the actual feeding circle.
  const stride=1.19,phase=(step.time*stride+step.phase+(s>0?.5:0))%1,stance=.537
  const settle=soft(stance,1,phase),a=(stance*.5-phase+settle)*.446/stride
  const radius=1.741/size,side=step.side
  lift=sin(PI*max(0,(phase-stance)/(1-stance)))**2
  yaw=-a*side
  z=(radius+side*x)*sin(a)
  x=side*((radius+side*x)*cos(a)-radius)
  y=-.506-.079/size+lift*.068
 }
 // Flight already eases at the source. Easing again makes the long
 // middle toe whip backwards halfway through take-off.
 const fold=f*(1-.184*(1-f))
 x=mix(x,s*.042,fold);y=mix(y,-.218,fold);z=mix(z,-.588,fold)
 // A tall stance with a little give at the hock. On a long step the
 // upper joint travels under the coverts instead of stretching the leg.
 const reach=sqrt(max(0,(upper+lower-.0018)**2-(z+.044)**2-(x-s*.052)**2))
 hip.position.set(s*.052,min(mix(-.033,-.111,fold),y+reach),-.044)
 toe.position.set(x,y,z)
 const dx=x-hip.position.x,dy=y-hip.position.y,dz=z-hip.position.z
 const distance=hypot(dx,dy,dz),length=hypot(dy,dz)
 const ratio=.5+.5*(upper*upper-lower*lower)/(distance*distance)
 const offset=sqrt(max(0,upper*upper-ratio*ratio*distance*distance))/length
 hock.position.copy(hip.position).lerp(toe.position,ratio)
 hock.position.y-=offset*dz;hock.position.z+=offset*dy
 hip.quaternion.setFromUnitVectors(down,v.subVectors(hock.position,hip.position).normalize())
 hock.quaternion.setFromUnitVectors(down,v.subVectors(toe.position,hock.position).normalize())
 toe.rotation.set(mix(lift*.285,2.768,fold),yaw*(1-fold),0,'YXZ')
}
export function reed77(parent,wader=true){
 const o=new T.Group(),spec=model(wader),wings=[],feet=[]
 o.name=wader?'沿湖涉禽':'銀背鷗'
 parent.add(o)
 const part=(k,name,x=0,y=0,z=0)=>{
  const m=new T.Mesh(spec[k],spec.paint)
  m.position.set(x,y,z);m.name=name;m.receiveShadow=m.castShadow=true;o.add(m)
  return m
 }
 const body=part('trunk','胸脊與尾羽')
 const head=part('portrait','眉冠、眼與喙')
 // The port's brass caps fit the separate left/right foot geometry in
 // this order. All offsets and contact vertices remain in the same frame.
 const legs=part(wader?'upper':'left','左腿',0,-.079,-.045)
 const mate=part(wader?'upper':'right','右腿',0,-.079,-.045)
 const neck=wader?part('neck','弓頸與胸羽'):null
 for(const s of [-1,1]){
  if(wader)feet.push({s,hip:s<0?legs:mate,hock:part('lower','跗蹠'),toe:part('toe','趾爪')})
  const wing=part('wing',s<0?'左翼':'右翼',s*.065,.064,.033)
  wing.scale.x=s
  wings.push({s,wing})
 }
 function pose(phase,fly,glide,turn=0,step=null){
  const f=min(1,max(0,fly)),fold=soft(.014,.865,f),beat=1-.909*glide
  body.morphTargetInfluences[0]=fold
  if(wader){
   const dip=(step?.dip||0)*(1-fold)
   neck.morphTargetInfluences[0]=fold;neck.morphTargetInfluences[1]=dip
   const [rest,flight,feed]=neckEnd
   const at=i=>mix(rest[i],flight[i],fold)+(feed[i]-rest[i])*dip
   head.position.set(0,at(0),at(1))
   head.rotation.set(.037+.043*cos(phase*.144)+1.231*dip,turn*.218+.078*sin(phase*.133),-.071*turn,'YXZ')
   for(const j of feet)wade(j,o.scale.y,f,step)
  }else{
   head.position.set(0,.217-.049*fold,.157+.055*fold)
   head.rotation.set(-.052+.055*cos(phase*.189),turn*.337+.13*sin(phase*.132),-.06*turn,'YXZ')
   legs.rotation.x=mate.rotation.x=1.237*soft(.04,.814,f)
   legs.morphTargetInfluences[0]=mate.morphTargetInfluences[0]=soft(.119,.91,f)
  }
  const arm=(.185+beat*(.797*sin(phase)+.117*sin(2*phase)))*fold
  const lag=cos(phase)*beat*.813
  for(const {s,wing} of wings){
   const lift=wing.morphTargetInfluences
   lift[0]=fold*(1-Math.abs(lag));lift[1]=fold*max(0,-lag);lift[2]=fold*max(0,lag)
   wing.rotation.set(-.096*fold*beat*cos(phase),0,s*arm+.087*turn*fold,'ZXY')
  }
 }
 pose(0,0,0)
 return {o,head,legs,mate,pose,feet,neck,wings}
}
