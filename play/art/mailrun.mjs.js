// The post under the clock. A willow broom with a steamed shaft,
// bound rushes, upright leather cantle and a pair of delivery parcels.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
import {fit52} from '../wayfarer-wear.mjs.js'
import {post,distance} from '../port-broom.mjs.js'
const {sin,cos,PI,hypot,abs,sqrt,min,max,atan2}=Math,tau=2*PI
const brass=0xc99246,light=0xf4c574,cord=0xeec489,ash=0x9c5c34,hide=0x70372b,elm=0x572e21,iron=0x35424b,teal=0x1e6263,ivory=0xffedc9,rust=0xbb3826
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v),mix=(a,b,v)=>a+v*(b-a)
const amber=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.57,metalness:.078})
const willow=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const paint=(b,p,name,metal=false)=>b.attach(p,metal?amber:willow,name,true)
const fork=z=>.017+.145*smooth((z+.006)/.531)+.026*sin(z*4.7)-.033*smooth((z-.83)/.26)
const wood=z=>[.014*sin(4*z)-.009*sin(7*z),fork(z),z]
const point=()=>new T.Vector3()
function tether(posting){
 const b=batch(),t=batch()
 const loc=(x,y,z)=>[x+.985,y,z+.26]
 b.beam(loc(0,-.18,0),loc(0,.178,0),.162,iron,12,.127)
 b.beam(loc(0,.148,0),loc(0,1.831,0),.085,teal,12,.067)
 for(let y of [.084,.218,1.24,1.362,1.728,1.79])b.beam(loc(0,y,0),loc(0,y+.035,0),y<.2?.178:.093,brass,12)
 b.ell(...loc(0,1.871,0),.093,.102,.093,brass,13,7)
 b.beam(loc(-.359,1.337,0),loc(.36,1.337,0),.023,iron,10)
 b.beam(loc(-.337,1.337,0),loc(-.337,1.46,0),.026,brass,10)
 b.beam(loc(0,.951,0),loc(-.298,1.321,0),.019,iron,8)
 b.beam(loc(0,1.275,0),loc(.342,1.64,0),.028,teal,8)
 b.beam(loc(-.145,1.641,0),loc(.856,1.641,0),.036,iron,8,.022)
 for(let z of [-1,1]){
  // Enamel hanging sign, embossed closed envelope and feather.
  const d=z*.044
  if(z===1)b.box(...loc(.457,1.352,0),.615,.386,.078,teal)
  b.box(...loc(.457,1.352,d),.546,.324,.016,ivory)
  if(z===1)b.beam(loc(.199,1.522,0),loc(.199,1.632,0),.012,iron,6)
  if(z===1)b.beam(loc(.729,1.522,0),loc(.729,1.632,0),.012,iron,6)
  const L=(x,y)=>loc(x,1.356+y,d*1.26)
  for(let side of [-1,1]){
   b.beam(L(.458,-.036),L(.458+.248*side,.137),.007,0xb87347,5)
   b.beam(L(.419+.037*side,.004),L(.458+.247*side,-.137),.005,0xb87347,5)
  }
  b.ell(...L(.456,-.028),.044,.047,.011,rust,13,8)
 }
 b.beam(loc(0,.716,0),loc(.346,.913,0),.026,brass,9)
 const pebble=[0x755e50,0xb09479,0x9a8065]
 for(let j=0;j<25;j++){
  let a=tau*j/25
  const p=(u,r)=>[r*cos(u),height(post.x+r*cos(u),post.z+r*sin(u))-height(post.x,post.z)+.011,r*sin(u)]
  t.quad(p(a,.717),p(a+.232,.717),p(a+.232,.862),p(a,.862),pebble[j%3])
 }
 paint(t,posting,'郵車石坪')
 paint(b,posting,'雙面琺瑯郵羽與繫鉤',true)
}
function broom(parent){
 const b=batch(),truss=batch(),metal=batch(),rng=random(6722)
 // A continuous bent stick. Ferrules and the two hand wraps are on
 // its actual curve; the two wrist targets below read this function too.
 for(let j=0;j<64;j++){
  const z=-.948+j*.031
  const grip=z>.272&&z<.495
  const w=grip?.029:.0228+.0036*cos(5.53*z)
  b.beam(wood(z),wood(z+.032),w,grip?hide:ash,13,.997*w,false)
 }
 for(const z of [-.759,-.611,-.44,.136,.258,.492,.552,.963])
  metal.beam(wood(z),wood(z+.027),.0335,brass,16,.0334)
 b.ell(...wood(1.013),.037,.035,.043,elm,12,7)
 const ring=(z,r,y,d,n,col)=>{
  for(let j=0;j<16;j++){
   const v=a=>[r*cos(a),y+r*.82*sin(a),z+.003*sin(a*2)]
   metal.beam(v(tau*j/16),v(tau*(j+1)/16),d,col,n,d,false)
  }
 }
 // Folded bundles, bound before the long ends fan out. Each stalk
 // has a continuous taper. Only the loose tips are allowed to separate.
 let row
 for(let j=0;j<=21;j++){
  const a=j/21,z=-.45-1.004*a,y=-.068*a*a
  const w=.045*(1-a)+.189*sin(PI*(.161+.71*a))*smooth(a*3)+.051*smooth(a*4)
  const next=[]
  for(let k=0;k<24;k++){
   const v=tau*k/24,h=.79+.19*sin(v*3+.16*j)
   next.push(truss.pt(w*h*cos(v),w*.72*h*sin(v)+y,z-.047*sin(5*v)*a,0x80401e,.84+.124*sin(k*.7)))
  }
  if(row)truss.band(row,next)
  row=next
 }
 const grades=[0xb97934,0x9c5025,0xb36d35,0x724224,0xd69955,0xd58741,0x88522d,0x57321d]
 for(let i=0;i<124;i++){
  const a=tau*(i*.618033%1),length=.83+.312*rng(),s=.442+.648*sqrt(rng()),twist=.41*rng()-.17,bend=rng()-.51
  const straw=u=>{
   const r=s*(.047+(.154+.088*u)*smooth(1.58*u))*(1+.085*sin(4*a+.82*u))
   return [r*cos(a+twist*u)+u*u*.057*bend,-.006-.066*u*u+.828*r*sin(a+twist*u)+.113*bend*u*u,-.448-u*length]
  }
  for(let k=0;k<5;k++){
   const w=.0038+(.011*(1-k/5))
   truss.beam(straw(k/5),straw((k+1)/5),w,grades[i%8],4,k===4?.0011:w-.0022,false)
  }
 }
 for(const [z,r] of [[-.447,.057],[-.551,.082],[-.618,.106],[-.735,.144]]){
  for(let j=-1;j<=1;j++)ring(z+.014*j,r,-.008,.0091,6,j===0?light:hide)
 }
 // Shaped saddlery and the folded red mail bag behind the seat.
 b.ell(0,.017,-.087,.082,.050,.185,hide,18,11)
 b.ell(0,.038,-.212,.112,.049,.079,elm,16,9)
 for(const j of [-1,1]){
  b.box(j*.091,.057,-.384,.121,.179,.174,j===-1?0xc77642:0x9a4828)
  b.box(j*.091,.146,-.39,.131,.031,.189,hide)
  b.box(j*.091,.076,-.48,.019,.159,.011,elm)
  metal.box(j*.091,.065,-.489,.028,.031,.007,brass)
  metal.ell(j*.091,.067,-.495,.006,.006,.003,light,7,4)
 }
 b.beam([-.135,.177,-.367],[.148,.177,-.367],.044,ivory,17)
 for(let j of [-1,1])b.beam([.051*j,.177,-.367],[.077*j,.177,-.367],.046,hide,12)
 // Tiny copper handbell and a waxed pin, a highlight against the sky.
 metal.beam([0,.147,.713],[.047,.213,.713],.011,brass,7)
 metal.beam([.047,.213,.713],[.047,.165,.713],.021,light,11,.046)
 metal.ell(.047,.16,.713,.013,.015,.012,elm,9,6)
 paint(b,parent,'曲柄桃木與油布郵袋')
 paint(truss,parent,'蘆梢與束枝')
 paint(metal,parent,'黃銅圈與小鈴',true)
 const ribbons=[]
 for(const side of [-1,1]){
  let base=parent
  for(let k=0;k<4;k++){
   const f=batch()
   f.box(0,0,-.061,.045,.006,.127,k===3?0xea6438:side>0?0xa43120:0xc54327)
   if(k===3)f.box(0,.001,-.095,.046,.007,.011,cord)
   const m=paint(f,base,'緞尾')
   if(k===0)m.position.set(.128*side,.104,-.766)
   else m.position.z=-.122
   ribbons.push({m,k,side});base=m
  }
 }
 return ribbons
}
// Rider shares the existing mesh buffers and hand shapes. Its joints
// form an independent pose, so a camera switch can't change the walk rig.
function riding(root,rig){
 const nodes=new Map()
 const tree=o=>{
  const m=o.clone(false)
  nodes.set(o,m)
  for(const sub of o.children)m.add(tree(sub))
  return m
 }
 const pelvis=tree(rig.pelvis)
 root.add(pelvis)
 const [body,head,bag,hat,eyes]=[rig.body,rig.head,rig.bag,rig.hat,rig.eyes].map(x=>nodes.get(x))
 const scarf=rig.scarf.map(x=>nodes.get(x))
 const limbs=rig.limbs.map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,k==='s'?v:nodes.get(v)])))
 const fit=fit52(T,body,scarf,limbs,true)
 const down=new T.Vector3(0,-1,0),delta=point(),pole=point(),a=point(),b=point(),dir=point(),goal=point()
 const upper=new T.Quaternion(),lower=new T.Quaternion(),unwind=new T.Quaternion(),neutral=new T.Quaternion(),wrist=new T.Quaternion()
 // Aim the wrist at a distinct wrap. A soft out-and-back elbow hint
 // prevents the forearm from cutting through the sleeve or handle.
 function reach({s,shoulder,elbow,hand},mixIn,tilt){
  const z=s>0?.398:.282,v=wood(z)
  a.set(s*.185,.153+.026+.351*cos(tilt),-.109+.351*sin(tilt))
  const r=goal.set(v[0]+s*.032,v[1]+.075,z).sub(a)
  const d=max(.058,min(.50385,r.length()))
  dir.copy(r).normalize()
  const u=(d*d+.279**2-.225**2)/(2*d),n=sqrt(max(0,.279**2-u*u))
  pole.set(.79*s,-.54,-.52);pole.addScaledVector(dir,-pole.dot(dir)).normalize()
  delta.copy(dir).multiplyScalar(u).addScaledVector(pole,n)
  upper.setFromUnitVectors(down,b.copy(delta).normalize())
  lower.setFromUnitVectors(down,b.copy(dir).multiplyScalar(d).sub(delta).normalize())
  unwind.copy(body.quaternion).invert()
  shoulder.quaternion.copy(neutral).slerp(unwind.multiply(upper),mixIn)
  elbow.quaternion.copy(neutral).slerp(unwind.copy(upper).invert().multiply(lower),mixIn)
  wrist.setFromAxisAngle(down,-.03*s)
  hand.quaternion.copy(neutral).slerp(unwind.copy(lower).invert().multiply(wrist),mixIn)
  hand.morphTargetInfluences[0]=.276+mixIn*.708
 }
 return {pelvis,limbs,head,pose(f,u,eye,t){
  const speed=f.lead,tilt=.374+.159*speed+.016*sin(t*2.62)
  head.visible=!eye;bag.visible=!eye
  pelvis.position.set(0,mix(.877,.153,u),mix(0,-.109,u))
  body.rotation.set(tilt*u,0,0)
  bag.rotation.x=-.066-.02*sin(t*2.73)
  head.rotation.set(-tilt*u*.72+.026*sin(t*1.671),f.turn*.16,-f.bank*.51,'YXZ')
  hat.rotation.x=-.076-.113*speed+.031*speed*sin(t*9.411)
  eyes.scale.y=1-.95*max(0,1-abs((t+.42)%3.71-.12)*15)
  for(const l of limbs){
   const {s,hip,shin,boot}=l
   const rhythm=.044*sin(t*3.22+s)+.031*f.turn*s
   hip.rotation.set(-u*(.846-.252*speed+rhythm),-.071*u*s,u*s*(.225-.034*speed),'YXZ')
   shin.rotation.x=u*(1.343+.171*speed-.091*s+2.1*rhythm)
   boot.rotation.x=u*(-.117-.131*s)
   reach(l,u,tilt)
  }
  for(let k=0;k<scarf.length;k++){
   const cycle=sin(t*(4.82+3.4*speed)-k*.962)
   scarf[k].rotation.set(k===0?.541+.679*speed:.078*cycle,0,k===0?-.67+.241*speed:.133+.105*cos(t*3.29-k)+.061*f.turn)
  }
  fit()
 }}
}
export function postalRun(scene,rig,pilot){
 const stand=new T.Group(),base=new T.Group(),cart=new T.Group(),rider=new T.Group(),handle=new T.Group()
 const ground=height(post.x,post.z)
 stand.position.set(post.x,ground,post.z)
 stand.name='港邊郵羽';base.name='飛行掃帚';rider.name='乘帚旅人'
 scene.add(stand,base);base.add(cart,rider);cart.add(handle)
 tether(stand)
 const ribbons=broom(handle),model=riding(rider,rig)
 const aim=point(),seen=point(),target=point(),eyeDir=point()
 function pose(t,p,first=false,still=false){
  const f=pilot.state
  stand.visible=distance(p)<212
  base.visible=!!f||distance(p)<116
  if(!base.visible)return
  const u=smooth(((f?.mounted||0)-.14)/.86)
  const draw=smooth((f?.mounted||0)*1.54)
  const bank=f?.bank||0
  base.position.set(f?.x??post.x,f?.y??ground+.785,f?.z??post.z)
  base.rotation.set(-(f?.pitch||0),f?.yaw||0,bank,'YXZ')
  const wind=f?.lead||0
  cart.position.set(.684*(1-draw),.889*(1-draw)+.376*sin(draw*PI),.168*(1-draw))
  cart.rotation.set(-1.318*(1-draw),-.378*(1-draw),.046*sin(.69*t)*(1-draw),'YXZ')
  for(const {m,k,side} of ribbons){
   const n=sin(t*(still?2.2:7.44)-k*1.04+side)
   m.rotation.set(k===0?-.51+.64*wind:.112*n,k===0?.148*side+bank*.131:.081*n,.064*cos(t*5.18+k))
  }
  rider.visible=!!f
  if(f){
   rider.position.set((1-u)*(f.from.x-f.x),-(1-u)*(f.y-f.from.y)+sin(u*PI)*.167,(1-u)*(f.from.z-f.z))
   rider.rotation.y=atan2(sin(f.from.yaw),cos(f.from.yaw))*(1-u)
   model.pose(f,u,first,t)
   rig.rider70?.({flight:true,parent:rider,legacy:model.pelvis,limbs:model.limbs,u,eye:first,time:t,speed:f.lead,bank:f.bank,tilt:(.374+.159*f.lead)*u})
  }
 }
 function view(camera,t,p,eye,orbit,pitch,zoom,still){
  const f=pilot.state
  const close=eye&&f.mounted>.98
  pose(t,p,close,still)
  const yaw=f.yaw+orbit,s=sin(yaw),c=cos(yaw)
  if(close){
   base.updateWorldMatrix(true,true)
   model.head.getWorldPosition(seen)
   const elevation=pitch-.31*f.pitch
   camera.position.copy(seen).add(eyeDir.set(.101*s,.088,.101*c))
   camera.lookAt(target.set(camera.position.x+s,camera.position.y-Math.tan(elevation),camera.position.z+c))
   if(!still)camera.rotateZ(f.bank*.31)
  }else{
   const u=smooth(f.mounted),speed=f.lead
   aim.set(f.x+(1-u)*(f.from.x-f.x),f.y+.47,f.z+(1-u)*(f.from.z-f.z))
   const angle=min(1.32,max(-.47,pitch+.097)),k=cos(angle)
   const len=max(2.09,min(10.66,(3.96+.88*speed)*zoom))
   target.set(-s*k,sin(angle),-c*k)
   // Contract the arm before the lens enters a roof or terrace. The pilot
   // can keep turning even when there isn't space for the full orbit.
   let d=len
   for(let w=.365;w<len+.16;w+=.174){
    seen.copy(aim).addScaledVector(target,w)
    if(seen.y<pilot.top(seen.x,seen.z,.21)+.244){d=max(.445,w-.26);break}
   }
   camera.position.copy(aim).addScaledVector(target,d)
   camera.lookAt(aim)
   if(!still)camera.rotateZ(f.bank*.092)
  }
 }
 // The upright and its bracket stay on the street when the broom leaves.
 // Keep pedestrian contact local. Do not turn this post into a false roof.
 function contact(x,y,z,r,h){
  return y<ground+2.13&&y+h>ground-.18&&(x-post.x-1.084)**2+(z-post.z-.26)**2<(r+.186)**2
 }
 return {pose,view,contact,model,base,handle}
}
