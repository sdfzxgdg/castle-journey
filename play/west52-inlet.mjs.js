import {waterPlants77} from './art/shore77-waterline.mjs.js'
import {dockWood77,closePlank77,settle77,shed77,blade77,wrap77,line77} from './art/shore77-marsh.mjs.js'
import {craft} from './wayfarer.mjs.js'
import {batch} from './sculpt.mjs.js'
import {bay,toSlip,toDoor,portFloor} from './west52-ground.mjs.js'
import {ferry} from './west52.mjs.js'
import {marsh} from './watershed.mjs.js'
import {crossing,hullPose} from './west52-boat.mjs.js'
import {posts,boom} from './west52-row.mjs.js'
import {waterY} from './atlas.mjs.js'
const {sin,cos,min,max,hypot,abs,PI}=Math
const red=0xa4422f,pine=0x9f653e,oak=0x654435,navy=0x324a55,brass=0xc1994d,wet=0x493b2e,rope=0xd4ba80,cream=0xecd3a5
const boards=[0x9c704b,0xa8794f,0x8f633f,0xa67a56,0x9d663f]
function skiff(api){
 const {T,materials:m,parent,motion,tracked,r,pick}=api
 const hull=batch(),rims=batch(),foam=batch(),boat=new T.Group();parent.add(boat);boat.name='雙槳小艇'
 const pt=(side,u,q,inside=0)=>{
  const z=(u-.5)*5.87
  const fullness=.043+.986*(1-Math.pow(2*u-1,2))**.87
  const width=fullness*(.521+.49*Math.pow(q,.757))
  return [side*max(.018,width-inside),-.191+.712*q+.374*(2*u-1)**4,z]
 }
 const edge=[0x553421,0x763c29,0x903a2b,0x31494f,0xf1d3a4]
 for(const s of [-1,1]){
  for(let i=0;i<32;i++){
   const u=i/32,v=(i+1)/32
   for(let j=0;j<5;j++){
    const a=j/5,b=(j+1)/5
    hull.quad(pt(s,u,a),pt(s,v,a),pt(s,v,b),pt(s,u,b),edge[j])
    hull.quad(pt(s,u,a,.069),pt(s,v,a,.069),pt(s,v,b,.069),pt(s,u,b,.069),pick(boards))
    if(j===4)rims.beam(pt(s,u,b),pt(s,v,b),.059,oak,6)
    if(i%4===0)rims.beam(pt(s,u,a,.113),pt(s,u,b,.113),.047,oak,6)
   }
   const x=pt(s,u,0),y=pt(s,v,0)
   hull.quad(x,y,[0,y[1],y[2]],[0,x[1],x[2]],wet)
   if(i%2===0)rims.ell(...pt(s,u,.886),.018,.015,.019,brass,6,4)
  }
  // Lay the rubbing strake over the lapped red planks. Each rib
  // terminates inside the gunwale; the brass ends face outboard.
  for(let i=0;i<32;i++){
   const a=i/32,b=(i+1)/32
   rims.beam(pt(s,a,.603),pt(s,b,.603),.023,oak,5,.023,false)
   if(i%4===0)rims.beam(pt(s,a,.782,.075),pt(s,a,.981),.037,brass,6)
  }
 }
 // One fore and one aft thwart. Both are supported at the hull, instead
 // of drawing both seats twice, and the coils lie on the lower boards.
 for(const j of [-1,1]){
  const u=.5+j*.217,z=(u-.5)*5.87,w=pt(1,u,.78,.055)[0]*1.97
  for(const s of [-1,1]){
   hull.box(0,.369,z+s*.129,w,.101,.245,pine)
   const x=s*(w/2-.1)
   hull.box(x,.296,z,.144,.092,.554,oak)
   rims.beam([s*.454,.077,z],[x,.282,z],.053,oak,6)
   for(const k of [-1,1])rims.ell(x,.424,z+k*.122,.022,.009,.022,brass,6,4)
  }
  // The stem closes the gap between the inboard and outboard skins.
  rims.beam([0,.14,j*2.887],[0,.961,j*2.928],.071,oak,8,.08)
  rims.beam([0,.896,j*2.926],[0,.984,j*2.931],.086,brass,8,.071)
  const tip=(d,t)=>[d*pt(1,.5+j*t/5.87,1,.033)[0],.521+.374*(2*t/5.87)**4,t*j]
  for(let k=0;k<6;k++){
   const a=2.28+k*.108,b=a+.105
   hull.quad(tip(-1,a),tip(1,a),tip(1,b),tip(-1,b),k%2?pine:oak)
  }
  rims.box(0,.734,j*2.499,.083,.132,.098,brass)
  rims.beam([-.156,.796,j*2.499],[.156,.796,j*2.499],.031,brass,8)
  const loop=t=>{
   const r=.121+.0054*t
   return [.187*j+r*cos(t),.121+.0006*t,.75*j+.79*r*sin(t)]
  }
  for(let k=0;k<48;k++)rims.beam(loop(k*PI/8),loop((k+1)*PI/8),.018,rope,5,.018,false)
 }
 for(let i=-3;i<=3;i++)hull.box(i*.146,.061,0,.143,.071,4.11-.34*abs(i),pick(boards))
 hull.box(0,.368,0,1.82,.102,.597,pine)
 for(let s of [-1,1])rims.box(.78*s,.216,0,.098,.354,.39,oak)
 const paddles=[]
 for(let s of [-1,1]){
  const b=batch()
  // Carry one continuous shaft over the raised gunwale. Hand, ferrule,
  // blade tip and water rings lie on the same moving paddle.
  const pole=x=>[x*s,.046-.345*(x+.719),0]
  b.beam(pole(-.725),pole(1.42),.041,0xc28146,9,.054)
  b.beam(pole(-.854),pole(-.521),.055,oak,9,.055)
  b.ell(1.47*s,-.709,0,.484,.046,.127,pine,13,6)
  b.ell(1.48*s,-.696,0,.469,.036,.048,cream,10,5)
  b.beam(pole(-.16),pole(.153),.052,wet,9,.058)
  for(const d of [-1,1]){
   const x=d*.136
   b.beam(pole(x),pole(x+.029),.065,brass,9)
  }
  const o=b.attach(boat,m.trim,'繫槳與槳葉');o.position.set(s*1.048,.875,.035)
  paddles.push({s,o})
  // Seat the leathered shaft inside the fork at the actual oarlock.
  rims.box(1.024*s,.554,.035,.141,.079,.249,oak)
  for(const d of [-1,1]){
   rims.beam([1.041*s,.562,.035+d*.084],[1.048*s,.748,.035+d*.093],.021,brass,7)
   rims.ell(1.048*s,.748,.035+d*.093,.03,.027,.031,brass,7,4)
  }
 }
 rims.beam([0,.421,1.89],[0,.44,2.79],.064,oak)
 hull.attach(boat,m.timber,'榫接木殼',true)
 rims.attach(boat,m.trim,'槳耳與壓條',false)
 for(let i=0;i<92;i++){
  const t=r(),s=i%2?1:-1,x=s*(.77+t*1.71+.24*r()),z=-.41-4.82*t
  const l=.07+.281*r()
  foam.quad([x,0,z],[x+.042,0,z],[x+s*l*.37+.04,0,z-l],[x+s*l*.37,0,z-l],0xf3fff8)
 }
 const wakeMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide})
 const wake=foam.attach(parent,wakeMat,'槳邊碎浪')
 const spray=waterMarks(T,parent,boat,paddles)
 let seated=null
 tracked(boat,-83,1,17,381)
 motion.push((age,t)=>{
  const h=ferry.row,q=hullPose(t),x=q.x-bay.x,z=q.z-bay.z
  const effort=h?h.effort:ferry.moving?Math.min(1,10*ferry.progress,10*(1-ferry.progress)):0
  boat.position.set(x,q.y,z);boat.rotation.set(q.pitch,q.a,q.roll,'YXZ')
  const sign=h?.sign??((ferry.to?1:-1)*(ferry.flip?-1:1))
  for(let {s,o} of paddles){
   const phase=ferry.phase+.03*s
   const cmd=h?max(-1,min(1,h.drive+s*sign*h.turn)):1
   const wetStroke=h?abs(cmd):effort
   o.rotation.y=s*(ferry.riding?.38*sign*cmd*sin(phase):1.537)
   o.rotation.z=s*(.021-.195*wetStroke*cos(phase)+.079*(1-wetStroke))
  }
  const show=ferry.riding&&!ferry.interior
  if(show){
   if(!seated)seated=rower(T,boat,paddles)
   seated.pose(t,sign,ferry.phase,effort)
   let world=boat
   while(world&&!world.userData.row70)world=world.parent
   world?.userData.row70({seat:true,parent:seated.root,legacy:seated.pelvis,limbs:seated.limbs,u:1,time:t,tilt:.083+.174*sin(ferry.phase)*effort})
  }
  if(seated)seated.root.visible=show
  const wash=h?min(1,abs(h.speed)*.285):effort
  spray(t,wash,effort)
  wake.visible=boat.visible&&wash>.026
  if(wake.visible){
   wakeMat.opacity=wash*(.37+.07*sin(t*9.33))
   wake.position.set(x,waterY(q.x,q.z)+.034,z);wake.rotation.y=q.a+(sign===1?0:PI)+(h&&h.speed<0?PI:0)
   wake.scale.z=.94+.066*sin(t*4.21)
  }
 })
}
export function inlet(api){
 const {layer,materials:m,r,pick,wall,post,at,motion}=api
 const wood=layer(dockWood77(m.timber),'白樁・東岸棧橋與斜艇道',-67,1,17,598)
 const tackle=layer(m.trim,'繫纜與水尺',-71,1,24,188)
 const leaves=layer(m.leaf,'蘆汊・風口花穗',-79,1,31,299,false)
 const mud=layer(m.stone,'砂洲・牡蠣殼與濕痕',-77,.3,13,239)
 const lights=layer(m.glow,'水道燈',-77,1,13,407,false)
 function mooring(x,z,h,colour=cream,d=.153,contact=true){
  const y=min(at(x,z),h-.53)
  wood.beam([x,y-.482,z],[x,h,z],d,oak,8,d*.95)
  const tide=min(.993,h-.32)
  if(y<tide)wood.beam([x,y-.249,z],[x,tide,z],d*1.03,wet,8,d*1.017)
  tackle.beam([x,h-.327,z],[x,h-.053,z],d,colour,8)
  tackle.beam([x,h-.061,z],[x,h+.026,z],d*1.146,navy,8)
  if(d===.115)wrap77(tackle,x,h,z,d)
  else for(let j=0;j<3;j++)tackle.beam([x,h-.456+j*.041,z],[x,h-.414+j*.041,z],d+.017,rope,9)
  if(contact)post(x,z,d+.032,y-.49,h+.06)
 }
 function gangway(x,z,u,v,w,f,n,rail){
  const dx=u-x,dz=v-z,l=hypot(dx,dz)
  const point=(k,off=0,h=0)=>{
   const a=x+k*dx/n-dz/l*off,b=z+k*dz/n+dx/l*off
   return [a,f(a,b)+h,b]
  }
  for(let j=0;j<n;j++){
   const i=j+.014,k=j+.986
   closePlank77(wood,point,i,k,w)
   // Upward winding keeps the receiver on the sunward side of the sloped deck.
   wood.quad(point(i,w),point(k,w),point(k,-w),point(i,-w),pick(boards))
   for(const side of [-1,1]){
    const a=side*w
    const q=side>0?k:i,p=side>0?i:k
    wood.quad(point(q,a),point(p,a),point(p,a,-.203),point(q,a,-.203),oak)
    if(j%2===0)tackle.beam(point(j+.5,a*.817,-.009),point(j+.5,a*.817,.008),.022,0x463933,5,.02)
   }
  }
  for(const s of [-1,1]){
   const off=s*(w-.06)
   for(let j=0;j<n;j+=7){
    const k=min(n,j+7),a=point(j,off,-.196),b=point(k,off,-.196)
    wood.beam(a,b,.143,oak,4)
    if(s<0)settle77(wood,point,j,w)
    if(!rail)continue
    const free=(a[0]<-54.93&&a[0]>-60.9&&a[2]<31)||(a[0]<-60&&a[2]>33)||(a[0]>-91&&a[0]<-85&&a[2]>-6.704)
    const tip=point(j,off,.823)
    if(!free)mooring(tip[0],tip[2],tip[1],cream,.115)
    const next=point(k,off,.823)
    if(!free&&k<n&&!(b[0]<-55.07&&b[0]>-61.24&&b[2]<31)&&!(b[0]<-60&&b[2]>33)&&!(b[0]>-91&&b[0]<-85&&b[2]>-6.704)){
     line77(tackle,tip,next,rope)
     const angle=-Math.atan2(b[2]-a[2],b[0]-a[0])
     wall((a[0]+b[0])/2,(a[2]+b[2])/2,hypot(a[0]-b[0],a[2]-b[2]),.064,min(a[1],b[1]),max(tip[1],next[1]),angle)
    }
   }
  }
 }
 gangway(-66.4,32,-30.4,32,2.03,toSlip,114,true)
 gangway(-57.36,24,-57.36,29.98,1.52,(_,z)=>portFloor(-57.36,z,0),19,false)
 gangway(-94,-13.1,-94,-2.41,3.7,(_,z)=>toDoor(z),35,true)
 gangway(-90.3,-4.07,-85.36,-4.07,1.47,(x,z)=>portFloor(x,max(-5.537,min(-2.603,z)),0)??.688,16,false)
 for(const [x,z,j] of posts){
  if(at(x,z)>1.36)continue
  mooring(x,z,1.67,j%2?red:cream,.078,false)
  for(let h=0;h<9;h++)tackle.box(x,.34+h*.122,z,.167,.036,.163,h===5?cream:red)
 }
 // Timber boat shed off the east bank. The broad end is open to
 // water. A smaller red skiff lies keel-up in a high timber cradle.
 const x=-49.82,z=12.67
 shed77(wood,tackle,x,z)
 for(const s of [-1,1]){
  const u=x+s*6.32
  wood.quad([u,5.02,z-7.89],[u,5.02,z+7.89],[x,8.31,z+7.89],[x,8.31,z-7.89],navy)
  for(let k=0;k<6;k++){
   const v=z-7.25+k*2.9
   mooring(u,v,5.011,cream,.207)
   wood.beam([u,4.81,v],[x,8.21,v],.124,pine,6)
   if(k<5){
    for(let j=0;j<9;j++)wood.box(u,3.82,v+.174+j*.321,.207,2.19,.307,j%3?0x4a6261:0x566866)
    wall(u,v+1.45,.19,2.9,2.71,5.09)
   }
  }
  for(let j=0;j<=30;j++){
   const v=z-7.89+j*.526
   tackle.beam([u,5.079,v],[x,8.368,v],.039,0x5a7276,5)
  }
  wood.box(u,5.029,z,.336,.269,16.03,cream)
  wood.box(x,5.014,z+s*7.31,12.642,.241,.271,cream)
  wood.beam([x,5,z+s*7.29],[x,8.313,z+s*7.29],.131,cream)
  lights.ell(x+s*4.729,4.617,z+7.331,.194,.237,.204,0xffda73)
 }
 wood.box(x,8.281,z,.287,.249,16.12,cream)
 wall(x,z,12.8,15.8,4.72,8.32)
 for(let s of [-1,1]){
  const px=x+s*2.69
  wood.box(px,1.14,z,3.41,.38,15.78,pine)
  wall(px,z,3.51,15.78,.93,1.34)
  for(let j=0;j<5;j++)mooring(px,z-7.53+j*3.41,1.17,wet,.125)
  for(let i=0;i<24;i++){
   const P=(k,side,h)=>{
    const t=(k-12)/12,w=1.18*(1-t*t)
    return [px+w*side*(1-.62*h),1.311+.548*h+.3*t**4,z+t*4.03]
   }
   for(const side of [-1,1]){
    wood.quad(P(i,side,0),P(i+1,side,0),P(i+1,side,1),P(i,side,1),s===1?red:0x3c5d66)
    wood.quad(P(i,side,1),P(i+1,side,1),P(i+1,0,1),P(i,0,1),s===1?0x853829:0x314659)
    tackle.beam(P(i,side,0),P(i+1,side,0),.053,cream,5)
   }
  }
 }
 // The dry lane behind the house never intersects the low crossing.
 const spine=[[-94,-35.1],[-94,-36.7],[-43,-36.7],[-17,-29.9],[-11,-15]]
 for(let j=0;j<spine.length-1;j++){
  const [x,z]=spine[j],[u,v]=spine[j+1],n=Math.ceil(hypot(u-x,v-z)*1.13),angle=Math.atan2(x-u,z-v)
  for(let k=0;k<n;k++){
   const a=x+(u-x)*k/n,b=z+(v-z)*k/n,h=at(a,b)
   mud.ell(a,h-.099,b,1.446+r()*.2,.159,.71+r()*.14,0x968a68,8,4,angle,.065)
   if(k%3===0){
    const e=a+cos(angle)*2.231,f=b-sin(angle)*2.231
    mooring(e,f,at(e,f)+.717,cream,.091,false)
   }
  }
 }
 for(let i=0;i<620;i++){
  const x=-132+r()*111,z=-7+r()*64,y=at(x,z)
  if(y<-1.27||y>2.3||abs(x-z+84)<6.9||x>-71&&z>=23.2&&z<37||x< -82&&x>-104&&z<6.8||x>-56&&z<21)continue
  // Leave the swept area of the 5.87 m hull and both oars open.
  let pass=true
  for(let j=0;j<=19;j++){
   const q=crossing(j/19,0)
   if(hypot(q.x-bay.x-x,q.z-bay.z-z)<4.86){pass=false;break}
  }
  if(!pass)continue
  const s=.94+r()*1.09
  for(let j=0;j<5;j++){
   const a=x-.513+r(),w=z-.53+r(),h=y+s*(.79+r()*.426)
   const foot=[a,at(a,w)-.083,w],end=[a-.227,foot[1]+h-y+.083,w+.086]
   leaves.beam(foot,end,.016,pick([0x696735,0x948348,0x92944c]),4,.009,false)
   for(let m=0;m<3;m++){
    const turn=r()*6.28
    blade77(leaves,foot,end,turn,.843-.197*m,pick([0x5e743d,0x798638,0x8e8741]))
   }
   if(j%2===0){
    const [x,y,z]=end,grain=j===0?0xb8854c:0xcdb576
    for(let v of [0,1.571]){
     const u=cos(v)*.049,w=sin(v)*.049
     leaves.quad([x+.031,y-.18,z],[x+u,y+.074,z+w],[x-.106,y+.329,z+.064],[x-u-.046,y+.109,z-w],grain)
    }
   }
  }
 }
 for(let j=0;j<340;j++){
  const x=-61-r()*23,z=x+84+6.17*(r()-.5),y=at(x,z)
  mud.ell(x,y+.006,z,.026+.101*r(),.019+.027*r(),.061+r()*.081,pick([0xc6b798,0xd8c7a9,0x93866b,0x7b7564]),6,3,r()*PI,.147)
 }
 const lane=Array.from({length:32},(_,j)=>crossing(j/31,0))
 waterPlants77(leaves,at,true,(x,z)=>lane.some(q=>hypot(q.x-bay.x-x,q.z-bay.z-z)<5.49))
 for(const group of [wood,tackle,mud,leaves,lights])group.finish()
 skiff(api);potLine(api)
}

// The same original traveller as the walking rig. The two target points
// are on the actual oar grips, solved in torso space with a bent elbow.
function rower(T,boat,paddles){
 const rig=craft(T,boat)
 const {root,pelvis,body,head,eyes,hat,bag,limbs}=rig
 root.name='旅人・隨槳收放'
 pelvis.position.y=.541
 const grip=new T.Vector3(),axis=new T.Vector3(),pole=new T.Vector3(),kink=new T.Vector3()
 const local=new T.Matrix4(),down=new T.Vector3(0,-1,0),upper=new T.Quaternion()
 for(const l of limbs){
  l.hip.rotation.set(-1.49,.107*l.s,.027*l.s)
  l.shin.rotation.x=1.129;l.boot.rotation.x=.361
  l.hand.morphTargetInfluences[0]=.927
 }
 function pose(t,d,phase,work){
  root.rotation.y=d>0?0:PI
  root.position.z=-d*.124
  body.rotation.x=.083+.174*sin(phase)*work
  head.rotation.x=-body.rotation.x*.77+.038*cos(t)
  head.rotation.y=.143*sin(t*.961)
  eyes.scale.y=1-.94*max(0,1-abs(t%3.71-.112)*14)
  hat.rotation.x=-.06+.013*cos(phase)
  bag.rotation.x=-.061-.041*sin(phase)
  rig.fit()
  for(const node of [root,pelvis,body])node.updateMatrix()
  local.copy(root.matrix).multiply(pelvis.matrix).multiply(body.matrix).invert()
  for(const {s,shoulder,elbow} of limbs){
   const o=paddles[d*s<0?0:1].o
   o.updateMatrix()
   grip.set(-s*d*.719,.046,0).applyMatrix4(o.matrix).applyMatrix4(local).sub(shoulder.position)
   const a=.279,b=.287,L=min(a+b-.00002,max(.037,grip.length())),h=(L*L+a*a-b*b)/(2*L)
   axis.copy(grip).normalize()
   pole.set(.748*s,-.271,-.632)
   pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   kink.copy(axis).multiplyScalar(h).addScaledVector(pole,Math.sqrt(max(0,a*a-h*h)))
   shoulder.quaternion.setFromUnitVectors(down,grip.copy(kink).normalize())
   upper.copy(shoulder.quaternion).invert()
   elbow.quaternion.setFromUnitVectors(down,axis.multiplyScalar(L).sub(kink).normalize().applyQuaternion(upper))
  }
 }
 return {root,pose,pelvis,limbs}
}

// Weathered shellfish floats along the open edge of the harbour. A dark
// waterline and paired stripes make the outer reach visible from the seat.
function potLine({T,parent,materials,tracked,motion,at}){
 const dots=[]
 for(let i=0;i<56;i++){
  const a=i*PI/28,x=boom.x+boom.w*sin(a),z=boom.z+boom.d*cos(a)
  if(at(x,z)>.047)continue
  dots.push([x,z,a])
 }
 const shape=batch()
 shape.ell(0,.023,0,.271,.287,.271,red,12,7)
 shape.beam([0,.063,0],[0,.154,0],.278,cream,12,.255)
 shape.beam([0,.114,0],[0,.763,0],.031,oak,8)
 shape.beam([0,.419,0],[0,.777,0],.067,cream,9,.047)
 shape.beam([0,.587,0],[0,.686,0],.071,red,9,.065)
 const demo=new T.Object3D()
 const inst=new T.InstancedMesh(shape.geometry(),materials.trim,dots.length)
 inst.name='潮口外的蚵架浮標';inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
 parent.add(inst);tracked(inst,boom.x,0,boom.z,401,false)
 inst.boundingSphere=new T.Sphere(new T.Vector3(boom.x,1,boom.z),85)
 motion.push((_,t)=>{
  if(!inst.visible)return
  for(let i=0;i<dots.length;i++){
   const [x,z,a]=dots[i]
   demo.position.set(x,waterY(x+bay.x,z+bay.z)+.043*sin(1.973*t+13*a),z)
   demo.rotation.set(.176*sin(2.142*t+19*a),a,.098*cos(1.263*t+6*a))
   demo.updateMatrix();inst.setMatrixAt(i,demo.matrix)
  }
  inst.instanceMatrix.needsUpdate=true
 })
}

// A short meniscus follows the actual plank section at the waterline.
// Oar rings first touch the blade, then remain behind in world space.
function waterMarks(T,parent,boat,paddles){
 const geom=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(1638),3)
 const tint=new T.BufferAttribute(new Float32Array(2184),4),indices=new T.BufferAttribute(new Uint16Array(1668),1)
 geom.setAttribute('position',verts);geom.setAttribute('color',tint);geom.setIndex(indices)
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
 const mesh=new T.Mesh(geom,mat);mesh.name='船舷水線與入槳漣漪';mesh.frustumCulled=false;parent.add(mesh)
 const point=new T.Vector3(),rings=[]
 let n=0,j=0,last=-1
 function pair(x,z,w,d,level,a,connect){
  verts.setXYZ(n,x,level,z);verts.setXYZ(n+1,x+w,level,z+d)
  tint.setXYZW(n,.902,1,1,a);tint.setXYZW(n+1,.693,.913,1,0)
  if(connect){
   indices.array.set([n-2,n-1,n,n-1,n+1,n],j);j+=6
  }
  n+=2
 }
 return (t,wash,effort)=>{
  mesh.visible=boat.visible
  if(!mesh.visible)return
  if(t<last||t>last+1.269){rings.length=0;for(const a of paddles)a.wet=-1}
  last=t;boat.updateMatrix();n=j=0
  for(const {s,o} of paddles){
   for(let k=0;k<=21;k++){
    const q=k/21,u=(q*2-1)*.862,f=.043+.986*(1-u*u)**.87
    const y=waterY(boat.position.x+bay.x,boat.position.z+bay.z)
    const h=min(1,max(0,(y-boat.position.y+.191-.374*u**4)/.712))
    const width=f*(.521+.49*h**.757)-.017
    point.set(s*width,y-boat.position.y,u*2.935).applyMatrix4(boat.matrix)
    const w=s*(.134+wash*(.393-.261*q)+.047*cos(12*u-3.8*t))
    const a=(.233+.283*wash)*sin(q*PI)**.431
    pair(point.x,point.z,w*boat.matrix.elements[0],w*boat.matrix.elements[2],
     waterY(point.x+bay.x,point.z+bay.z)+.034,a,k!==0)
   }
   if(effort<.111||!ferry.riding)continue
   o.updateMatrix()
   point.set(s*1.627,-.709,0).applyMatrix4(o.matrix).applyMatrix4(boat.matrix)
   const y=waterY(point.x+bay.x,point.z+bay.z)
   if(point.y>y+.027||t<(o.wet??-1)+.222)continue
   o.wet=t;rings.push({x:point.x,z:point.z,start:t})
  }
  while(rings.length>11||rings.length&&t-rings[0].start>1.059)rings.shift()
  for(const r of rings){
   const age=(t-r.start)/1.06
   for(let k=0;k<=17;k++){
    const a=k*2*PI/17,w=.117+.633*age+.013*sin(a*4+t*8),th=.112-.061*age
    const x=r.x+w*sin(a),z=r.z+w*cos(a)
    pair(x,z,th*sin(a),th*cos(a),waterY(bay.x+x,bay.z+z)+.043,(1-age)*(.57+.192*sin(3*a)),k!==0)
   }
  }
  geom.setDrawRange(0,j);verts.needsUpdate=tint.needsUpdate=indices.needsUpdate=true
 }
}
