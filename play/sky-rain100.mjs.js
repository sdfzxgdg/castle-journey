// A garden waterwork, in the local metres of the archived ring garden.
// The open trough runs down +Z to the existing rainwell, not to a second pool.
// No quest flags or save keys. Leaving the ward keeps the handles where they were.
import * as T from './vendor/three.module.min.js'
import {batch,random,tau} from './sculpt.mjs.js'
import {patina} from './patina.mjs.js'

const {sin,cos,abs,atan2,hypot,min,max,exp,sqrt}=Math
const X=47,Z=-45.11,Y=234,A=.9,U=sin(A),V=cos(A)
const source=-14.1,end=-2.02,axle=-8.92
const trough=z=>1.009-.033*(z-end)
const rim=[0xcfbf95,0xc6b789,0xbcb188,0xd6caab,0xada580]
const copper=0xb66c39,brass=0xe7ad52,oxide=0x458278,deep=0x234746,cedar=0x844f31
const saturate=t=>max(0,min(1,t))
const stations=[
 {id:'gate',x:-.82,z:-14.67,r:3.14,look:[-.86,1.68,-14.54]},
 {id:'wheel',x:-.79,z:axle,r:3.68,look:[-.63,trough(axle)+.724,axle]},
 {id:'rose',x:-2.09,z:-2.04,r:4.18,look:[0,1.27,0]}
]
function hoop(b,x,y,z,r,size,color,n=20,axis=0){
 const p=a=>axis?[x+sin(a)*r,y,z+cos(a)*r]:[x,y+sin(a)*r,z+cos(a)*r]
 for(let j=0;j<n;j++)b.beam(p(j*tau/n),p((j+1)*tau/n),size,color,6,size,false)
}
function crank(b,x,y,z,r){
 hoop(b,x,y,z,r,.032,brass)
 for(let i=0;i<5;i++)b.beam([x,y,z],[x,y+sin(i*tau/5)*r,z+cos(i*tau/5)*r],.023,copper)
 b.beam([x-.063,y,z],[x+.036,y,z],.083,oxide,9,.096)
 b.beam([x,y+r,z],[x-.16,y+r,z],.038,cedar,8,.049)
}
function build(group){
 const rand=random(443),pick=()=>rim[Math.floor(rand()*rim.length)]
 const stone=batch(),hardware=batch(),leaves=batch(),gate=batch(),turn=batch(),wheel=batch(),catcher=batch(),valve=batch()
 const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.36,side:T.DoubleSide})
 const greens=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.15,side:T.DoubleSide,emissive:0x0b333c,emissiveIntensity:.66})
 // Staggered piers with a low cap and separate hollow, glazed channel sections.
 for(const z of [-14.5,-12.45,-10.64,axle,-7.15,-5.31,-3.48]){
  const h=trough(z)-.1
  stone.box(0,.045,z,.78,.29,.69,pick())
  for(let j=0;j<3;j++)stone.box(0,.19+(h-.33)*(j+.5)/3,z,.52-.038*j,(h-.33)/3-.006,.43,pick(),.032*(rand()-.5))
  stone.box(0,h-.074,z,.75,.153,.6,pick())
  stone.box(0,h-.164,z,.61,.063,.49,0x61927b)
  for(const s of [-1,1])hardware.beam([.26*s,h-.31,z],[.27*s,h,z+s*.39],.031,oxide)
 }
 const count=17,span=(end-source)/count
 for(let i=0;i<count;i++){
  const a=source+i*span,b=a+span,z=(a+b)*.5
  const slab=(x,w,h,th,c)=>{
   const t=(u,l)=>[x+u*w*.5,trough(l)+h,l],q=(u,l)=>[x+u*w*.5,trough(l)+h-th,l]
   hardware.quad(t(-1,a),t(-1,b),t(1,b),t(1,a),c)
   for(const k of [-1,1])hardware.quad(t(k,a),q(k,a),q(k,b),t(k,b),c,.82)
   hardware.quad(q(-1,a),q(1,a),q(1,b),q(-1,b),c,.5)
   for(const l of [a,b])hardware.quad(q(-1,l),t(-1,l),t(1,l),q(1,l),c)
  }
  slab(0,.726,0,.104,0x315960)
  for(const s of [-1,1]){
   slab(.321*s,.083,.172,.172,i%3===0?0x3a877f:0x3a747a)
   slab(.321*s,.089,.193,.021,i%4===0?brass:0x86b6a5)
   hardware.box(.365*s,trough(a)+.033,a,.02,.271,.051,oxide)
   hardware.ell(.38*s,trough(a)+.084,a,.024,.024,.024,brass,6,3)
  }
 }
 // The collector is supported by a stone spring box. The two columns
 // carry a stepped arch of individual voussoirs above the brass gate.
 const mid=-14.72
 for(let j=0;j<6;j++){
  stone.box(0,.067+j*.27,mid,1.34+(j===0?.21:0),.267,1.13,pick())
  for(const s of [-1,1])stone.box(.61*s,.249+j*.309,mid,.353,.301,1.22,pick())
 }
 for(const s of [-1,1]){
  stone.box(s*.61,1.958,mid,.467,.145,1.3,0xb3ae8c)
  hardware.beam([s*.422,1.395,source],[s*.422,2.31,source],.048,oxide,8)
  hardware.beam([s*.422,2.31,source],[s*.422,2.35,source],.093,brass,8)
 }
 for(let j=0;j<11;j++){
  const p=(t,r,z)=>[cos(t*Math.PI/11)*r,2.026+sin(t*Math.PI/11)*r,mid+z]
  const a=j+.009,b=j+.991,H=j===5?.852:.803
  for(const s of [-1,1]){
   const k=.468*s
   stone.quad(p(a,.49,k),p(a,H,k),p(b,H,k),p(b,.49,k),pick())
   const r=s===1?H:.49
   stone.quad(p(a,r,-.468),p(b,r,-.468),p(b,r,.468),p(a,r,.468),pick())
   const t=s===1?a:b
   stone.quad(p(t,.49,-.468),p(t,H,-.468),p(t,H,.468),p(t,.49,.468),0x9a906e)
  }
 }
 rock.side=T.DoubleSide
 hardware.box(0,1.565,-14.16,.82,.336,.062,deep)
 gate.box(0,1.56,source,.804,.35,.063,oxide)
 for(let i=-2;i<=2;i++)gate.box(i*.148,1.56,source+.034,.025,.313,.02,copper)
 gate.box(0,1.718,source,.821,.052,.104,brass)
 hardware.beam([-.87,1.59,mid],[0,1.59,mid],.067,deep,9)
 crank(turn,0,0,0,.358)
 // A linked slider shows the sluice position from the uphill side too.
 hardware.box(-.823,1.58,-14.21,.072,1.112,.196,deep)
 for(let j=0;j<10;j++)hardware.box(-.863,1.248+j*.086,-14.193,.012,.014,j%3?.055:.106,brass)
 gate.beam([-.895,1.462,-14.21],[-.895,1.722,-14.21],.025,copper)
 gate.beam([-.895,1.722,-14.21],[-.422,1.722,-14.1],.024,brass)
 gate.ell(-.902,1.457,-14.21,.034,.089,.059,0x39bec1)
 for(let j=0;j<5;j++){
  const a=tau*j/5
  gate.ell(-.902,1.456+.12*sin(a),-14.21+.12*cos(a),.024,.058,.043,brass,7,4)
 }
 // Verdigris pump casing, separate journal bearings and a removable shoe.
 const cy=trough(axle)+.724
 for(const s of [-1,1]){
  const x=.431*s
  hardware.beam([x*.54,.28,axle],[x,cy,axle],.075,oxide,8)
  for(const side of [-1,1])hardware.beam([x*.58,.78,axle+side*.21],[x,cy-.02,axle],.031,brass)
  hardware.beam([x-.08,cy,axle],[x+.08,cy,axle],.143,oxide,12)
  for(let j=0;j<10;j++){
   const a=tau*j/10
   wheel.beam([s*.167,0,0],[s*.167,.59*sin(a),.59*cos(a)],.033,copper,6,.023)
   if(s<0)continue
   const edge=(r,k)=>[k*.226,r*sin(a),r*cos(a)]
   wheel.quad(edge(.51,-1),edge(.51,1),edge(.692,1),edge(.692,-1),j%2?cedar:0xa3673c)
   wheel.beam(edge(.69,-1),edge(.69,1),.016,brass,5)
  }
  hoop(wheel,s*.168,0,0,.562,.039,oxide)
 }
 wheel.beam([-.706,0,0],[.62,0,0],.067,brass,10)
 wheel.beam([-.677,0,0],[-.594,0,0],.273,cedar,20)
 hoop(wheel,-.681,0,0,.246,.024,brass)
 wheel.beam([-.691,0,0],[-.712,0,0],.098,oxide,9)
 catcher.beam([0,0,0],[0,.277,.097],.043,oxide)
 catcher.beam([0,0,0],[0,-.486,-.12],.032,copper)
 catcher.ell(0,-.51,-.125,.061,.105,.062,0xc53e2b)
 hardware.beam([-.683,cy-.545,axle],[0,cy-.545,axle],.049,brass)
 // Water feeds the far nozzle through the narrow copper pressure line.
 hardware.beam([.552,cy,axle],[.552,.571,axle],.117,oxide,9)
 hardware.beam([.552,.571,axle],[.552,.571,-2.58],.064,copper,10)
 for(const z of [axle,-7.15,-5.31,-3.48]){
  hardware.beam([.31,.571,z],[.566,.571,z],.043,oxide,8)
  hardware.beam([.552,.571,z],[.552,.571,z+.104],.089,brass,9)
 }
 const tap=[-2.09,1.134,-2.04]
 hardware.beam([-1.72,.904,-1.68],tap,.112,oxide,10)
 hardware.beam(tap,[-2.32,1.134,-2.04],.055,brass,9)
 crank(valve,0,0,0,.228)
 // Folded lily leaves, water lilies and a radial bronze rose in the basin.
 const bloom=batch()
 for(let i=0;i<19;i++){
  const a=i*2.4,r=1.17+.96*rand(),x=r*sin(a),z=r*cos(a),w=.18+.097*rand()
  if(z<-.9&&abs(x)<.49)continue
  const petal=(t,k,h)=>[x+k*sin(t),h,z+k*cos(t)]
  for(let j=0;j<9;j++)leaves.quad(petal(a,.012,.768),petal(a+j*.635,w,.776),petal(a+(j+1)*.635,w,.779),petal(a,.011,.768),j%2?0x52804e:0x629255)
  if(i%4===1)for(let j=0;j<9;j++){
   const b=j*tau/9
   leaves.quad(petal(b,.009,.789),petal(b-.51,.076,.831),petal(b,.124,.903),petal(b+.51,.076,.839),j%2?0xf9c5a1:0xf6e7ce)
   if(j===0)leaves.ell(x,.816,z,.04,.047,.04,brass,6,4)
  }
 }
 hardware.beam([0,.728,0],[0,1.061,0],.33,oxide,14,.157)
 hoop(hardware,0,1.06,0,.212,.033,brass,16,1)
 for(let i=0;i<9;i++){
  const a=tau*i/9
  const petal=(u,r,h)=>[r*sin(u),h,r*cos(u)]
  for(let s of [-1,1]){
   const col=s>0?0xc67431:0xf2b65a
   bloom.quad(petal(a,.094,0),petal(a+s*.41,.399,.066),petal(a,.61,.314),petal(a,.337,.116),col)
   bloom.quad(petal(a,.094,0),petal(a+s*.31,.308,.014),petal(a,.48,.111),petal(a,.26,.064),0x70b79c)
  }
  hardware.beam(petal(a,.065,1.061),petal(a,.173,1.19),.029,copper,7,.038)
 }
 // Thin trails of ivy hang from the wettest joints, clear of the gears.
 for(const z of [-15.22,-12.53,-7.16,-5.31]){
  let x=z<source?-.818:-.388,y=z<source?2.09:trough(z)+.132
  for(let i=0;i<14;i++){
   const q=[x-.015*rand(),y-.068,z+.074*sin(i*.53)]
   leaves.beam([x,y,z],q,.009,0x624827,4)
   leaves.ell(q[0]-.021,q[1],q[2]+.081*(i%2?1:-1),.044,.068,.093,i%3?0x547832:0x8eae4f,6,3,i)
   ;[x,y]=q
  }
 }
 const marks=stone.attach(group,rock,'月泉・集雨石龕與承墩',true)
 patina(marks,'wall')
 hardware.attach(group,metal,'月泉・藍釉槽、軸座與回水管',true)
 leaves.attach(group,greens,'月泉・淺井睡蓮與垂藤')
 const gateMesh=gate.attach(group,metal,'月泉・銅閘')
 const crankMesh=turn.attach(group,metal,'月泉・水閘手輪')
 crankMesh.position.set(-.888,1.59,mid)
 const mill=wheel.attach(group,metal,'月泉・水輪',true)
 mill.position.set(0,cy,axle)
 const brake=catcher.attach(group,metal,'月泉・煞柄')
 brake.position.set(-.664,cy-.545,axle)
 const release=valve.attach(group,metal,'月泉・井邊手輪')
 release.position.set(-2.33,1.134,-2.04)
 const flower=bloom.attach(group,metal,'月泉・銅花')
 flower.position.y=1.072
 return {glass,gateMesh,crankMesh,mill,brake,release,flower}
}

// Each cross section inherits the one upstream. Closing the gate does
// not stop the wheel or the spillway until the tail of the column passes.
function race(group,glass){
 const fluid=batch(),n=64,ds=(end-source)/n,velocity=2.46,level=new Float32Array(n+1)
 const fall=sqrt(2*(trough(end)+.05-.746)/9.81)
 const banks=[-.267,-.217,.19,.247,.267]
 for(let i=0;i<=n+9;i++){
  const t=max(0,i-n)*fall/9,z=source+min(i,n)*ds+velocity*t
  const row=banks.map((x,k)=>fluid.pt(x,trough(min(end,z))+.065-4.905*t*t,z,[0x60bcc8,0x309cb5,0x58b6c2,0xc7f4ea,0x8ce9ec][k]))
  if(i)fluid.band(row.map(k=>k-5),row,false)
 }
 const mesh=fluid.attach(group,glass,'月泉・順槽流水')
 const attr=mesh.geometry.attributes.position
 attr.setUsage(T.DynamicDrawUsage)
 let total=0
 return (dt,inlet,t)=>{
  if(!total&&!inlet){mesh.visible=false;return 0}
  const steps=Math.ceil(dt/.05)||1,f=velocity*dt/steps/ds
  for(let j=0;j<steps;j++){
   for(let k=n;k>0;k--)level[k]+=(level[k-1]-level[k])*f
   level[0]=inlet
  }
  total=0
  for(let i=0;i<=n+9;i++){
   const b=level[min(n,i)],tFall=max(0,i-n)*fall/9
   const h=trough(source+ds*min(i,n))+.084*b-.001-4.905*tFall*tFall
   const phase=i*.96-t*12.4,w=b>.005?min(1,b*6):0
   total+=w
   for(let k=0;k<5;k++){
    const x=k===3?.193+.041*sin(phase*.32):banks[k]
    attr.setX(5*i+k,x*w*(1-.7*tFall))
    attr.setY(5*i+k,h+.008*sin(phase+k*.3))
   }
  }
  mesh.visible=!!total
  if(!total)level.fill(0)
  else attr.needsUpdate=true
  return level[Math.round((axle-source)/ds)]
 }
}
// The rose is fed by the mill, not by the player's button alone.
// Flight time and horizontal reach both change with launch speed.
function sprays(group,glass){
 const jets=batch(),gravity=9.81,ends=[],pieces=15
 for(let i=0;i<9;i++){
  const a=i*tau/9
  for(let j=0;j<=pieces;j++){
   const row=[]
   for(let k=0;k<5;k++)row.push(jets.pt(0,0,0,k===0?0xe4ffff:0x85d7de))
   if(j)jets.band(row,row.map(k=>k-5))
  }
  ends.push([sin(a),cos(a)])
 }
 const wet=glass.clone()
 wet.transparent=true;wet.opacity=.81;wet.depthWrite=false;wet.side=T.FrontSide
 wet.emissive.setHex(0x56919b);wet.emissiveIntensity=.76
 const mesh=jets.attach(group,wet,'月泉・九瓣雨幕')
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1.68,0),2.8)
 const {position:v,normal}=mesh.geometry.attributes
 // The mesh starts with all vertices at the nozzle. Its baked normals
 // are zero. Transport the ring normal with the falling tangent.
 v.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 return (power,time)=>{
  mesh.visible=power>.03
  if(!mesh.visible)return
  let q=0
  for(let i=0;i<9;i++){
   const [sx,sz]=ends[i],vy=(4.76+.32*sin(time*3.42+i*.72))*power
   const vx=1.288*power,duration=(vy+sqrt(vy*vy+2*gravity*.454))/gravity
   for(let j=0;j<=pieces;j++){
    const t=duration*j/pieces,r=.168+t*vx,y=1.19+vy*t-.5*gravity*t*t
    const w=(.019+.005*sin(j*3-time*13))*(1+.46*j/pieces)*min(1,power*3)
    const tilt=atan2(vy-gravity*t,vx)
    for(let k=0;k<5;k++){
     const a=tau*k/5,u=cos(a),d=-sin(tilt)*sin(a)
     const nx=sx*d+sz*u,ny=cos(tilt)*sin(a),nz=sz*d-sx*u
     normal.setXYZ(q,nx,ny,nz)
     v.setXYZ(q++,sx*r+w*nx,y+w*ny,sz*r+w*nz)
    }
   }
  }
  normal.needsUpdate=v.needsUpdate=true
 }
}
export function skyRain(city){
 const group=new T.Group()
 group.position.set(X,Y,Z);group.rotation.y=A;group.name='月泉・舊引水道'
 city.group.add(group)
 const {glass,gateMesh,crankMesh,mill,brake,release,flower}=build(group)
 const stream=race(group,glass),spray=sprays(group,glass)
 // Nine folded metal leaves hinge outward around a fixed inner collar.
 // Update a single batched mesh rather than introducing nine scene nodes.
 const petals=flower.geometry.attributes.position,folded=petals.array.slice()
 petals.setUsage(T.DynamicDrawUsage)
 flower.geometry.boundingSphere=new T.Sphere(new T.Vector3(),.86)
 let lastAngle=-1
 function unfold(value){
  if(abs(value-lastAngle)<.003)return
  lastAngle=value
  const angle=(1-value)*.83,c=cos(angle),s=sin(angle)
  for(let k=0;k<petals.count;k++){
   const a=tau*Math.floor(k/16)/9,u=sin(a),v=cos(a)
   const x=folded[3*k],z=folded[3*k+2],y=folded[3*k+1]
   const r=u*x+v*z-.094,offset=r*(c-1)-y*s
   petals.setXYZ(k,x+u*offset,y*c+r*s,z+v*offset)
  }
  petals.needsUpdate=true
  flower.geometry.computeVertexNormals()
 }
 let gate=false,free=false,open=false,depth=0,speed=0,water=0,pressure=0,knob=0,latch=0,face=null
 const localX=(x,z)=>(x-X)*V-(z-Z)*U
 const localZ=(x,z)=>(x-X)*U+(z-Z)*V
 function solid(x,z){
  if(abs(x-X)>15||abs(z-Z)>13)return false
  const a=localX(x,z),b=localZ(x,z)
  if(b< -15.64||b> -1.18)return false
  return b< -3&&abs(a)<.65||b< -13.87&&a> -1.41&&a<1.1||
   abs(b-axle)<.96&&abs(a)<.97||hypot(a+2.2,b+2.04)<.53
 }
 function near([x,y,z]){
  if(abs(y-Y)>.69||abs(x-X)>17||abs(z-Z)>15)return null
  const a=localX(x,z),b=localZ(x,z)
  let best=null,gap=Infinity
  for(const s of stations){
   const d=hypot(a-s.x,b-s.z)
   if(d<s.r&&d<gap){best=s;gap=d}
  }
  return best
 }
 function read(p){
  const s=near(p)
  if(!s)return null
  const label=s.id==='gate'?(gate?'關上月泉水閘':'轉開月泉水閘'):
    s.id==='wheel'?(free?'扣回水輪煞柄':'鬆開水輪煞柄'):(open?'收起井中雨幕':'打開井中銅花')
  return {name:'月泉引水道',hint:'E '+label+'　·　Q + W 往古樹環道　·　C + W 原路返回',
    moonRun:{near:s.id,gate,free,open,water,pressure,speed}}
 }
 function action(p){
  const s=near(p)
  if(!s)return null
  const [a,h,b]=s.look
  const x=X+a*V+b*U-p[0],z=Z-a*U+b*V-p[2]
  face={yaw:atan2(x,z),pitch:atan2(p[1]+1.64-Y-h,max(.77,hypot(x,z)))}
  if(s.id==='gate'){
   gate=!gate
   return !gate?'水閘落下。槽裡還有最後一段水。':free?'水流正往水輪去。沿著陶槽找圓井。':'順著藍瓦槽往前，水輪下有一支紅柄。'
  }
  if(s.id==='wheel'){
   free=!free
   return !free?'煞柄扣上，水輪會慢慢停下。':!gate?'煞柄已鬆。循陶槽往高處找水閘。':
    open?'水輪帶動唧筒，看看井裡有什麼變化。':'水輪一轉，井邊那只銅閥就有水了。'
  }
  open=!open
  return !open?'銅花收攏，雨落回井裡。':!gate?'還沒有水。循藍瓦槽往高處找水閘。':
   !free?'水輪還沒轉。沿陶槽找紅色煞柄。':'葉片托起水珠，井裡下起一場小雨。'
 }
 function tick(t,dt,p){
  const d2=(p[0]-41)**2+(p[2]+50)**2+(p[1]-Y)**2
  group.visible=d2<185*185
  if(!group.visible)return
  const approach=(a,b,k)=>a+(b-a)*min(1,k*dt)
  depth=approach(depth,+gate,3.7);if(depth<.001)depth=0
  latch=approach(latch,+free,8)
  knob=approach(knob,+open,6)
  gateMesh.position.y=.336*depth
  crankMesh.rotation.x=-4.3*depth
  brake.rotation.x=latch*1.08
  release.rotation.x=knob*3.4
  water=stream(dt,depth,t)
  speed=approach(speed,free?water:0,free?1.3:2.77)
  mill.rotation.x=(mill.rotation.x-2.89*speed*dt)%tau
  pressure=approach(pressure,speed*knob,2.15)
  unfold(knob*.24+pressure*.76)
  spray(pressure,t)
 }
 return {tick,read,action,solid,subject:()=>face}
}
