// V3 / 36, 37. Replanting on the high bank and a passing memory in
// the damaged wood. Neither encounter takes steering away from the player.
import * as T from '../vendor/three.module.min.js'
import {animateSpecimen} from '../art/specimens.mjs.js'
import {herdAnimal,coat,restingShadow} from '../art/herd.mjs.js'
import {sweep,soft} from '../art/anatomy.mjs.js'
import {batch,shade,random,tau,sin,cos} from '../sculpt.mjs.js'
import {daylight as sky} from '../almanac.mjs.js'
import {height} from '../atlas.mjs.js'
import {line} from '../ridge.mjs.js'
const {max,min,sqrt,hypot,abs,atan2,PI,floor}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const root=(k,r,f=0)=>{
 const q=line.at(k),v=line.at(k+.8)
 const dx=(v.x-q.x)/.8,dz=(v.z-q.z)/.8,x=q.x-r*dz,z=q.z+r*dx
 return {x,z,get y(){return height(x,z)},angle:atan2(dz,-dx)+f}
}
const groupSite=root(371,8.2),shadowSite=root(455,11.7)
export const coppice=groupSite
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
function clean(root,alpha){
 root.visible=alpha>.006
 if(!root.visible)return
 root.traverse(o=>{if(o.isMesh&&o.material.userData.fade52){
  const m=o.material
  m.opacity=alpha;m.depthWrite=alpha>.29
 }})
}
function translucent(material){
 const m=material.clone()
 m.transparent=true;m.forceSinglePass=true
 m.customProgramCacheKey=material.customProgramCacheKey.bind(material)
 m.onBeforeCompile=material.onBeforeCompile
 m.userData.fade52=true
 return m
}
function branch(b,x,y,z,n,r){
 const dx=.062*r,side=.018*n
 sweep(b,[[x,y,z],[x+dx,y+r*.32,z+side],[x-dx,y+.66*r,z-side],[x+.043,y+r,z]],[.034*r,.016*r,.011*r,.0031],0x735331,6,5)
 for(let i=0;i<n;i++){
  const a=2.3998*i+.39*n,o=y+r*(.38+.51*i/n),h=o+r*(.047+.039*sin(i*7)),w=(1.18-.48*i/n)*.238*r
  const pos=(u,v=0)=>[x+w*(cos(a)*u+sin(a)*v),o+(h-o)*u+.071*r*sin(u*PI)-abs(v)*.072*r,z+w*(sin(a)*u-cos(a)*v)]
  const c=shade(i%2?0x85a235:0x5f802c,.72+.38*i/n)
  b.quad(pos(0),pos(.31,-.29),pos(1),pos(.54),c)
  b.quad(pos(0),pos(.54),pos(1),pos(.41,.34),c,1.21)
 }
}
function sapling(parent,seed){
 const b=batch();branch(b,0,.061,0,11+seed,1.02+seed*.113)
 b.ell(0,0,0,.106,.127,.103,0x473020,11,6,0,.19)
 for(let i=0;i<8;i++){
  let x=.083*sin(i*2.1),z=.08*cos(i*2.1)
  b.beam([x*.79,.02,z*.74],[1.24*x,-.175,z*1.4],.015,0x6f4825,5,.003)
 }
 return b.attach(parent,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),'帶土根苗',true)
}
// Both chains are solved in the actor's metre-space. Constrain the wrist
// and the back foot before applying the motion of the rib cage.
function limb(upper,lower,end,pole){
 const A=upper.userData.rest,B=lower.userData.rest,C=end.userData.rest
 const l=B.distanceTo(A),r=C.distanceTo(B),p0=B.clone().sub(A).normalize(),p1=C.clone().sub(B).normalize()
 const u=V(),v=V(),h=V(),origin=V(),q=new T.Quaternion(),R=new T.Quaternion()
 return (goal,container)=>{
  // All joints are under the mesh; bone matrices are in animated local space.
  const base=container.matrixWorld
  q.setFromRotationMatrix(base)
  origin.copy(upper.position).applyMatrix4(base)
  u.subVectors(goal,origin)
  const D=min(l+r-.0005,max(abs(l-r)+.0001,u.length()))
  u.normalize()
  h.copy(pole).addScaledVector(u,-u.dot(pole)).normalize()
  const k=(l*l-r*r+D*D)/(2*D)
  h.multiplyScalar(sqrt(max(.000001,l*l-k*k))).addScaledVector(u,k)
  v.copy(u).multiplyScalar(D).sub(h).normalize()
  R.setFromUnitVectors(p0,h.normalize())
  upper.quaternion.copy(q.invert()).multiply(R)
  q.setFromUnitVectors(p1,v)
  lower.quaternion.copy(R.invert()).multiply(q)
  end.quaternion.copy(q.invert())
 }
}
export function planter(scene,anchor,index,size=1,groundAt=height){
 const g=new T.Group();scene.add(g)
 const mat=translucent(coat('Planter'))
 mat.color.set([0xf9ecdf,0xc7b9b2,0xffe3c8][index%3])
 const {joints:j,mesh}=animateSpecimen('Planter',mat)
 g.name='再生林・長臂植樹者';g.add(mesh);g.scale.setScalar(size)
 const footShade=restingShadow(g,false)
 const plant=sapling(scene,index)
 const arms=[],legs=[]
 const sites=[-1,1].map(s=>{
  const k=s<0?'L':'R'
  arms.push(limb(j['Arm'+k],j['Elbow'+k],j['Wrist'+k],V(s*.42,.21,-1)))
  legs.push(limb(j['Hip'+k],j['Knee'+k],j['Ankle'+k],V(s*.14,.18,1)))
  return j['Wrist'+k].userData.rest.clone()
 })
 const angle=anchor.angle,S=sin(angle),C=cos(angle),hand=V(),heel=V(),cargo=V()
 const Y=(x,z)=>(groundAt(g.position.x+size*(S*z+C*x),g.position.z+size*(C*z-S*x))-g.position.y)/size
 // Stop at a particular hummock. Put down the root ball, work soil inward
 // on both sides, withdraw both hands. The little tree stays where it landed.
 let placed=false,lastCarry=null
 function pose(t,age,attention,fade){
  clean(g,fade)
  if(!g.visible){plant.visible=false;return}
  const duration=6.7+index*.47,phase=min(1,age/duration),slide=soft(0,1,phase)
  const dist=(-1+slide)*2.77,cycle=slide*4,breath=sin(t*2.14+index),swing=sin(cycle*tau)
  const dig=soft(duration-.31,duration+1.21,age)*(1-soft(duration+4.1,duration+5.17,age))
  const pack=dig*max(0,sin((age-duration-1.35)*5.4))
  const crouch=dig*.176+.014*breath-.053*pack
  const reach=soft(duration-.23,duration+2.06,age),letGo=soft(duration+2.12,duration+2.81,age)
  const pace=sin(PI*phase)
  g.position.set(anchor.x+dist*S*size,0,anchor.z+dist*C*size)
  g.position.y=groundAt(g.position.x,g.position.z)
  g.rotation.y=angle
  footShade(Y)
  j.Sacrum.position.y=.902-.33*crouch+.012*pace*sin(cycle*tau*2)
  j.Sacrum.rotation.y=.062*pace*swing
  j.Sternum.rotation.set(-.027+.31*dig+.006*breath,.031*pace*swing,-.028*swing*pace+.013*breath)
  j.Sternum.position.y=.279-.67*crouch
  j.Neck.rotation.x=.107+.22*dig+.034*sin(t*.65)-.29*attention
  j.Head.rotation.y=.17*cos(.69*t+index)+attention*.32-.23*(1-letGo)
  j.Head.rotation.z=.028*sin(t*2)
  j.Jaw.rotation.x=.013+.049*attention
  for(const s of ['L','R'])j['Lid'+s].scale.y=1-.93*max(0,cos(t*1.69+index))**162
  // Use strictly local transforms: no precision loss from a six-kilometre offset.
  j.Sacrum.matrixWorld.identity()
  for(const o of [j.Sacrum,j.Sternum]){
   o.updateMatrix()
   if(o===j.Sacrum)o.matrixWorld.copy(o.matrix)
   else o.matrixWorld.multiplyMatrices(j.Sacrum.matrixWorld,o.matrix)
  }
  for(let i=0;i<2;i++){
   const side=i?1:-1
   const stride=(off,span)=>{
    let u=cycle+off-floor(cycle+off)
    return span*(soft(.61,1,u)-u+.305)*(.47+.53*pace)
   }
   const lift=off=>.113*pace*sin(PI*soft(.61,1,cycle+off-floor(cycle+off)))
   const x=.331*side,z=-.648+stride(i*.5,.693)
   heel.set(x,Y(x,z)+.189+lift(i*.5),z)
   legs[i](heel,j.Sacrum)
   const wx=side*(.596-.26*dig),wz=.478+stride(.5-i*.5,.692)+.246*dig
   hand.set(wx,Y(wx,wz)+.231+lift(.5-i*.5)+.084*pack,wz)
   if(i===0){
    const X=-.394+.14*reach,Z=.74+.077*reach
    cargo.set(X,Y(X,Z)+.108+.379*(1-reach)+(.011*breath-.041*swing*pace)*(1-reach),Z)
    hand.lerp(sites[i].copy(cargo).add(V(-.082,.154,-.083)),1-letGo)
   }
   arms[i](hand,j.Sternum)
  }
  plant.visible=!placed?fade>.41:true
  if(!placed){
   plant.position.set(g.position.x+(cargo.x*C+cargo.z*S)*size,g.position.y+cargo.y*size,g.position.z+(cargo.z*C-cargo.x*S)*size)
   plant.rotation.set((.17*sin(t*1.59+index)+.146*swing*pace)*(1-reach),angle,.065*sin(2.42*t)*(1-reach))
   plant.scale.setScalar(size)
   if(reach>.99999){placed=true;lastCarry=plant.position.toArray()}
  }
  g.updateMatrixWorld(true)
  return {planted:placed,spot:lastCarry,attention,age,phase,hand:hand.toArray()}
 }
 return {g,mesh,j,pose,plant,reset(){placed=false;lastCarry=null;g.visible=plant.visible=false}}
}
// The dark tendrils have their own joints. The attachment moves with its
// supporting bone, while only the tips drift in the surface current.
export function omen(scene){
 const animal=herdAnimal(scene,false,false,2.27,17,false,true,'Omen')
 const {root:g,mesh,joints:j}=animal
 g.name='焚林的過客'
 mesh.material=translucent(mesh.material)
 const r=random(8528),pulse={value:0}
 for(const [joint,count] of [[j.Chest,92],[j.Poll,24]]){
  const b=batch(),spawn=joint.userData.rest
  const Q=joint===j.Poll
  for(let i=0;i<count;i++){
   const u=r(),a=i*2.39996,A=sin(a),B=cos(a)
   const x0=(Q?.226:.343)*A,y0=(Q?.699:.744)+(Q?.213:.389)*B,z0=Q?.656+.212*u:-.61+1.138*u
   if(B<-.24&&Math.abs(A)<.54)continue
   const pts=[],size=.305+.443*r(),phase=r()*6
   for(let k=0;k<=7;k++){
    let f=k/7
    const dx=.049*sin(phase+12*f)+(.052+.126*f)*A
    const dy=.062*cos(phase+.52+11*f)+(.053+.166*f)*B
    pts.push([x0-spawn.x+dx,y0-spawn.y+dy-.28*f*f,z0-spawn.z-size*.85*f+.03*cos(7*f)])
   }
   sweep(b,pts,t=>.026*(1-t*.97)*(1+.21*sin(t*36+phase)),u=>shade(i%4?0x271f35:0x403041,.61+.49*u),7,14,1,[0,1,0],.104)
  }
  const m=translucent(new T.MeshStandardMaterial({vertexColors:true,roughness:.38,side:T.DoubleSide}))
  m.customProgramCacheKey=()=>'scarthread52'
  m.onBeforeCompile=s=>{
   s.uniforms.pulse=pulse
   s.vertexShader='uniform float pulse;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float s=sin(position.z*13.+position.x*10.+position.y*26.+pulse*3.4);
    transformed+=vec3(.019*s,.021*cos(pulse*3.1+position.z*12.+position.x*18.),.012*s);
   `)
  }
  b.attach(joint,m,'纏絲與血痂',true)
 }
 return {...animal,show(t,a){clean(g,a);pulse.value=t}}
}
export function renewal(scene){
 let planters=null,passer=null,dusk=0,age=0,alarm=0,previous=null,glance=0,run=0,done=false
 let current=null,watching=null,active=false
 function reset(){
  if(planters)for(const p of planters)p.reset()
  if(passer)passer.root.visible=false
  dusk=age=alarm=glance=run=0;current=watching=previous=null;done=false;active=false
 }
 function update(dt,p,foot,boost){
  const D=gap(p,groupSite),Y=gap(p,shadowSite)
  if(!foot||min(D,Y)>104){
   if(active)reset()
   return
  }
  active=true
  const moved=previous?gap(p,previous)/max(.0001,dt):0
  previous={x:p.x,z:p.z}
  const approach=boost&&moved>2.8||moved>6
  const level=soft(-.204,-.062,sky.altitude)*(1-soft(.204,.471,sky.altitude))
  dusk+=min(dt*.52,max(-dt*.66,level-dusk))
  alarm=max(0,alarm-dt)
  if(D<18&&approach||D<3.15)alarm=2.6
  if(D<31&&dusk>.44&&!alarm)age+=dt
  if(Y<37&&D>40&&!done&&!approach)glance+=dt
  if(glance>.574&&!done){
   run+=dt
   if(run>12.7)done=true
  }
 }
 function draw(t,p,foot){
  const D=gap(p,groupSite),Y=gap(p,shadowSite)
  if(!active)return
  const alpha=foot?dusk*(1-soft(29,56,D)):0
  if(alpha>.006&&!planters){
   planters=[planter(scene,groupSite,0,1.24),planter(scene,root(365,11.2,.61),1,.97),planter(scene,root(377,7.94,-.4),2,.84)]
  }
  if(planters)for(let i=0;i<3;i++){
   const state=planters[i].pose(t,max(0,age-i*2.46),min(1,alarm*2),alpha)
   if(!i)current=state?{...state,x:planters[i].g.position.x,z:planters[i].g.position.z}:null
  }
  const moment=foot&&Y<54&&run>0&&!done
  const spectral=moment?soft(.05,1.51,run)*(1-soft(10.05,12.46,run))*(1-soft(37,54,Y)):0
  if(!passer&&spectral>.01)passer=omen(scene)
  watching=null
  if(passer){
   passer.show(t,spectral)
   if(passer.root.visible){
    const a=soft(0,12.6,run),w=root(447+a*14,10.3-.71*sin(a*PI))
    passer.root.position.set(w.x,w.y,w.z);passer.root.rotation.y=-2.178
    passer.pose(t,.44,sin(PI*a)*.86,a*14/(passer.stride*2.27),.09*sin(t*.812))
    watching={x:w.x,z:w.z,alpha:spectral}
   }
  }
 }
 function near(p){
  if(current&&gap(groupSite,p)<22)return {x:current.x,z:current.z,title:'再生林',hint:alarm?'樹苗停在半空，林猿聽見你的腳步了':current.planted?'新種下的幼樹在風裡搖動':'停步望向坡上，林猿正把樹苗送回土裡'}
  if(watching&&gap(shadowSite,p)<32)return {...watching,title:'炭枝谷',hint:'林坡有黑影掠過，牠會自己走遠'}
 }
 function contact(x,y,z,r,h){
  if(!active||x<6080||x>6300||z>2860||z<2650)return false
  if(planters)for(const a of planters){
   const p=a.g.position
   if(a.g.visible&&y+h>p.y&&y<p.y+2.3&&hypot(p.x-x,p.z-z)<r+.69)return true
  }
  const q=passer?.root
  return !!q?.visible&&y+h>q.position.y&&y<q.position.y+2.92&&hypot(x-q.position.x,z-q.position.z)<r+1.39
 }
 return {reset,update,draw,near,contact,state:()=>({plant:current,shadow:watching})}
}

