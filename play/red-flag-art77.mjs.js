// Shared cloth and staff. Only the pennant nearest the walker needs vertex
// updates. Each fixture has its own physical pivot, with distances in metres.
import * as T from './vendor/three.module.min.js'
import {sparkle125} from './sparkle125.mjs.js'
import {batch,random} from './sculpt.mjs.js'
const {sin,cos,PI,max,min,abs,hypot}=Math
const tau=2*PI
const timber=0x805335,oak=0xc09059,iron=0x334648,brass=0xd7a34a,cream=0xffedbb
const vermilion=0xd51f24,shadow=0xa62321,blue=0x25777e,sea=0x66c6c8
const ease=u=>{u=min(1,max(0,u));return u*u*(3-2*u)}
const mesh=(g,m,parent,name)=>{
 const o=new T.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;parent.add(o)
 return o
}
function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
function rim(b,x,y,z,r,w,c,n=16){
 const p=i=>[x+r*cos(tau*i/n),y+r*sin(tau*i/n),z]
 for(let i=0;i<n;i++)b.beam(p(i),p(i+1),w,c,5,w,false)
}
function staff(){
 const b=batch()
 b.beam([0,-.18,0],[0,3.32,0],.069,timber,10,.036)
 b.beam([0,-.16,0],[0,.26,0],.093,iron,10,.086)
 for(const [y,w,r,c] of [[.22,.049,.096,brass],[.93,.093,.076,iron],[1.07,.024,.069,brass],[2.33,.054,.056,brass],[3.22,.065,.052,brass],[3.31,.06,.048,iron]]){
  b.beam([0,y,0],[0,y+w,0],r,c,10)
 }
 b.ell(0,3.397,0,.095,.104,.095,brass,9,5)
 b.beam([-.047,3.243,0],[-.103,1.018,.029],.009,cream,5)
 b.beam([-.103,1.018,.029],[.066,1.018,.029],.018,iron,5)
 for(let i=0;i<3;i++){
  const a=.17*i
  b.beam([.037,3.237-a*2.53,0],[.1,3.237-a*2.53,0],.016,cream,5)
 }
 return b.geometry()
}
function seal(){
 const b=batch()
 // The extra enameled medallion stays after the encounter, so completion
 // is visible even without a change of colour or a pop-up.
 for(const s of [-1,1]){
  b.beam([0,0,s*.049],[0,0,s*.083],.194,brass,16,.184)
  b.beam([0,0,s*.081],[0,0,s*.089],.153,blue,16)
  b.beam([-.091,.006,s*.093],[-.029,-.059,s*.093],.018,cream,5)
  b.beam([-.029,-.059,s*.093],[.094,.077,s*.093],.018,cream,5)
 }
 return b.geometry()
}
function pennant(){
 const b=batch()
 // A doubled hoist, stitched borders and a split fly. The ivory lozenge
 // is sewn in the same cloth grid, so it wrinkles without z-fighting.
 const columns=28,rows=16
 const point=(i,j)=>{
  const u=i/columns,v=j/rows
  const x=.082+1.72*u-.33*u**5*(1-abs(2*v-1))
  return [x,-.86*v-.079*sin(PI*u)-.062*u,.105*u*sin(u*9+.41*v)]
 }
 for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
  const d=abs(i-9.5)/4.8+abs(j-7.5)/6.8
  const c=i===0?cream:i===1||i===27||!j||j===15?shadow:d<1&&d>.31?cream:vermilion
  b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c,1-.09*(j/rows))
 }
 const g=b.geometry();g.boundingSphere.radius+=.42
 return g
}
function flutter(g,base,time,scale){
 const a=g.getAttribute('position'),b=base.getAttribute('position').array
 for(let i=0;i<b.length;i+=3){
  const x=b[i],y=b[i+1],u=(x-.082)/1.72,a0=x*5.55-time*4.8-.66*y
  a.array[i]=x-u*.049*(1-cos(a0))
  a.array[i+1]=y+u*scale*(.046*sin(a0*.74)+.031*cos(3*time+4.2*x))
  a.array[i+2]=b[i+2]+u*scale*(.106*sin(a0)+.064*cos(time*2.64-2*x))
 }
 a.needsUpdate=true;g.computeVertexNormals()
}
function bracket(b,x,y){
 b.beam([0,y,0],[x,y,0],.041,timber,7)
 b.beam([0,y-.29,0],[x*.58,y,0],.032,oak,6)
 b.beam([x-.11,y,0],[x+.017,y,0],.049,brass,7)
}
// Wind drives the small field whirligig. Both hinged wings are linked to
// the same spindle as the folded vanes rather than two independent loops.
function birdToy(root,m){
 const brace=batch(),spindle=batch(),bird=batch()
 bracket(brace,.92,1.04)
 brace.beam([.39,1.04,0],[.39,1.61,0],.042,oak,6)
 brace.beam([.39,1.58,-.16],[.39,1.58,.17],.046,iron,8)
 brace.attach(root,m,'里山・風車架',true)
 for(let i=0;i<6;i++){
  const a=i*PI/3,c=i%2?cream:blue
  const p=(r,d,z)=>[r*cos(a)-d*sin(a),r*sin(a)+d*cos(a),z]
  spindle.quad(p(.041,-.016,.01),p(.38,-.137,-.04),p(.407,.03,.023),p(.065,.018,.032),c)
  spindle.quad(p(.065,.018,.032),p(.407,.03,.023),p(.31,.132,.081),p(.041,.033,.039),i%2?brass:sea)
 }
 spindle.ell(0,0,0,.078,.078,.083,brass)
 const rotor=spindle.attach(root,m,'里山・六葉竹風車',true)
 rotor.position.set(.39,1.58,-.15)
 bird.beam([.79,1.05,0],[.79,1.33,0],.024,brass,6)
 bird.ell(.83,1.34,0,.183,.097,.079,cream)
 bird.ell(.96,1.432,0,.092,.092,.087,blue)
 bird.beam([1.02,1.432,0],[1.137,1.419,0],.041,brass,6,.005)
 bird.ell(.993,1.456,-.08,.014,.014,.008,iron,6,4)
 bird.attach(root,m,'里山・木鳥',true)
 const wings=[-1,1].map(s=>{
  const b=batch()
  for(let i=0;i<4;i++)b.beam([.019,0,0],[-.155+.068*i,0,s*(.19+.026*i)],.021,i<2?blue:oak,6,.042)
  const wing=b.attach(root,m,'里山・木翼',true)
  wing.position.set(.84,1.37,s*.049)
  return wing
 })
 return (age,still)=>{
  const p=1-(1-min(age/6,1))**2,angle=tau*(still?1:6)*p
  rotor.rotation.z=-angle
  for(let i=0;i<2;i++)wings[i].rotation.x=(i?1:-1)*(.43+.63*sin(angle))
 }
}
// Short strings are suspended independently. A longer paper strip lags
// behind the shells when the walker shakes the bell.
function shells(root,m){
 const b=batch();bracket(b,1.04,2.104)
 for(let j=0;j<7;j++)b.beam([.236+j*.12,2.15,0],[.236+j*.12,2.066,0],.015,cream,6)
 b.attach(root,m,'黃屋・風鈴木架',true)
 const drops=[]
 for(let j=0;j<5;j++){
  const d=batch(),L=[.26,.43,.31,.53,.24][j]
  d.beam([0,0,0],[0,-L-.142,0],.006,cream,5)
  d.ell(0,-L-.02,0,.026,.031,.022,j%2?brass:blue)
  for(let k=-4;k<4;k++){
   const shell=(v,l)=>[.106*l*sin(v*.228),-L-.05-.138*l*cos(v*.228),(.05-.041*(v/4)**2)*l+.008*(v%2)]
   d.quad(shell(k,.13),shell(k+1,.13),shell(k+1,1),shell(k,1),j%2?0xf4c89b:cream,k%2?.83:1)
  }
  if(j===2){
   d.beam([0,-L-.14,0],[0,-L-.242,0],.006,cream,5)
   d.box(0,-L-.434,0,.129,.398,.011,blue)
   d.box(0,-L-.587,0,.133,.022,.015,cream)
  }
  const f=d.attach(root,m,'黃屋・貝殼與短箋',true)
  f.position.set(.24+j*.18,2.074,0);drops.push(f)
 }
 return (age,still,t)=>{
  const force=(1-ease((age-1.3)/4.4))*(still?.24:1)
  for(let j=0;j<drops.length;j++){
   const phase=age*(4.71+j*.53)+j*.87
   drops[j].rotation.x=.08+(still?0:.044*sin(t*1.73+j))+force*.49*sin(phase)
   drops[j].rotation.z=.042*cos(j)+force*.266*cos(phase-.2)
   drops[j].rotation.y=.23+force*(j===2?1.9:.69)*sin(phase*.66)
  }
 }
}
function orrery(root,m,q){
 const b=batch()
 bracket(b,.88,1.018)
 b.beam([.58,1.042,0],[.58,1.211,0],.054,iron,8)
 rim(b,.58,1.582,0,.45,.03,brass,32)
 for(let j=0;j<12;j++){
  const p=r=>[.58+cos(tau*j/12)*r,1.582+sin(tau*j/12)*r,0]
  b.beam(p(.399),p(.444),.011,cream,5)
 }
 b.attach(root,m,'外環・星盤座',true)
 const rings=[]
 for(let j=0;j<2;j++){
  const ring=batch(),r=.35-.092*j
  rim(ring,0,0,0,r,.023,j?brass:blue,28)
  ring.beam([0,-r-.067,0],[0,-r,0],.012,iron,6)
  ring.beam([0,r,0],[0,r+.067,0],.012,iron,6)
  const f=ring.attach(root,m,'外環・黃道圈',true)
  f.position.set(.58,1.582,0);rings.push(f)
 }
 const star=batch()
 star.beam([0,-.26,0],[0,.26,0],.018,iron,6)
 star.ell(0,0,0,.093,.093,.093,brass)
 for(let j=0;j<8;j++){
  const a=PI*j/4,r=j%2?.122:.192
  star.beam([.041*cos(a),.041*sin(a),0],[r*cos(a),r*sin(a),0],.04,cream,5,.004)
 }
 star.beam([0,0,0],[0,0,.304],.046,brass,7,.005)
 const needle=star.attach(root,m,'外環・金星指針',true)
 needle.position.set(.58,1.582,0)
 return (age,still)=>{
  const u=ease(age/(still?2.3:4.8)),v=ease((age-6)/2.9),a=(1-u+v)
  rings[0].rotation.y=.71*a+(still?0:tau*u)
  rings[1].rotation.y=-.96*a-(still?0:tau*u)
  needle.rotation.y=q.bearing-root.rotation.y+1.55*a
 }
}
function petals(root,m){
 const b=batch(),rng=random(1616)
 // A basket tied to the staff. The visible weave follows the taper.
 b.beam([.26,.71,0],[.26,1.02,0],.121,timber,13,.215)
 for(let j=0;j<9;j++)b.beam([.26,.72+j*.034,0],[.26,.735+j*.034,0],.133+j*.011,j%2?oak:brass,14)
 for(let j=0;j<11;j++){
  const a=j*tau/11,p=(r,y)=>[.26+cos(a)*r,y,sin(a)*r]
  b.beam(p(.146,.715),p(.228,1.035),.011,cream,5)
 }
 b.beam([.03,.805,0],[.29,.73,0],.044,timber,6)
 b.ell(.26,1.03,0,.21,.062,.203,vermilion,11,5)
 b.attach(root,m,'花田・竹籃',true)
 const flake=batch()
 for(const s of [-1,1])flake.quad([0,0,-.084],[s*.047,.029,-.025],[s*.041,.018,.057],[0,.013,.094],s>0?0xf3452b:0xff9823)
 const mesh=new T.InstancedMesh(flake.geometry(),m,42),p=new T.Object3D()
 mesh.frustumCulled=false;mesh.name='花田・風中的紅花瓣';root.add(mesh)
 const items=Array.from({length:mesh.count},()=>[rng()*.86,rng()*tau,3.4+rng()*1.45,5.55+4.28*rng(),rng()*.84+.78])
 return (age,still)=>{
  mesh.visible=age<5.8
  if(!mesh.visible)return
  for(let i=0;i<items.length;i++){
   const [delay,phase,period,dist,size]=items[i]
   const u=max(0,min(1,(age-delay)/period)),s=sin(PI*u)
   p.position.set(.26-u*2.11+s*sin(phase+u*7),1.06+1.24*s+s*.44*sin(phase+u*5)-u*u*.98,dist*u)
   p.rotation.set(phase+u*6,phase+u*(still?4:15),phase-u*7)
   p.scale.setScalar(size*ease(u*17)*ease((1-u)*6))
   p.updateMatrix();mesh.setMatrixAt(i,p.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
function buoy(root,m,drop){
 const b=batch()
 b.beam([0,0,0],[0,-drop,0],.026,iron,6)
 b.beam([0,-drop-.42,0],[0,-drop+.2,0],.34,iron,8,.29)
 b.ell(0,-.025,0,.497,.38,.497,vermilion,14,7)
 b.beam([0,-.111,0],[0,.118,0],.51,cream,14)
 b.attach(root,m,'潮庭・錨鍊與紅浮標',true)
}
const fixture={3:birdToy,6:shells,9:orrery,16:petals}
export function flagField(scene,sites){
 const shared={
  shaft:staff(),cloth:pennant(),badge:seal(),
  oak:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),
  linen:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x390704})
 }
 const rigs=new Map()
 function build(q){
  const {id,pole,look}=q,dive=id===21
  const root=group(scene,'尋旗・'+q.label,pole.x,dive?q.y-4.7:pole.y,pole.z)
  root.rotation.y=[3,6,9].includes(id)?Math.atan2(pole.x-q.x,pole.z-q.z):look+(q.side<0?PI:0)
  const size=dive?1.83:1
  root.scale.setScalar(size)
  if(dive)buoy(root,shared.oak,(root.position.y-pole.y)/size)
  mesh(shared.shaft,shared.oak,root,'紅旗・繫索').castShadow=false
  const flag=mesh(shared.cloth.clone(),shared.linen.clone(),root,'紅旗・燕尾旗')
  flag.position.y=3.24
  const badge=mesh(shared.badge,shared.oak,root,'紅旗・銅印')
  badge.position.y=1.23
  const custom=fixture[id]?.(root,shared.oak,q)
  return {root,flag,badge,custom,frame:-1}
 }
 function draw(t,p,still,done,times,show=true){
  for(const q of sites){
   let rig=rigs.get(q.id)
   const d=(p.x-q.x)**2+(p.z-q.z)**2+(p.y-q.y)**2
   if(d>380**2){if(rig)rig.root.visible=false;continue}
   if(!rig){rig=build(q);rigs.set(q.id,rig)}
   const {root,flag,badge,custom}=rig
   root.visible=true
   const age=times.has(q.id)?min(20,max(0,t-times.get(q.id))):20
   const recorded=done.has(q.id)
   // Replaying a station can animate its mechanism, but never relights
   // a collected flag. A reload starts with no pending fade.
   if(!recorded||!show||still)rig.fadeAt=null
   else if(rig.available===true)rig.fadeAt=t-age
   rig.available=show&&!recorded
   badge.visible=recorded
   // Only unrecorded stops catch light. The actual cloth still obeys
   // depth, fog and occlusion; no screen-space pointer through the forest.
   const distance=Math.sqrt(d)
   const reach=1-ease((distance-12)/69)
   const glow=badge.visible||!show?0:reach*(still?.75:.68+.22*sin(2.54*t+q.id))
   if(show&&!badge.visible&&distance<78&&!rig.spark)rig.spark=sparkle125(root,.81,2.48,3.15,78)
   rig.spark?.(distance,t+q.id,still,show,!recorded?1:rig.fadeAt==null?0:1-ease((t-rig.fadeAt)/.41))
   flag.material.emissive.setRGB(.041+glow*.91,.002+glow*.068,.001+glow*.027)
   if(d>92**2)continue
   const frame=still?0:Math.floor(t*24)
   if(frame!==rig.frame){
    rig.frame=frame
    flutter(flag.geometry,shared.cloth,still?0:t+q.id,q.id===21?.49:1)
   }
   badge.rotation.y=still?0:tau*ease(age/1.33)
   custom?.(age,still,t)
  }
 }
 return {draw,reset(){for(const rig of rigs.values()){rig.root.visible=false;rig.available=false;rig.fadeAt=null}}}
}
