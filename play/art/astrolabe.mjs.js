// The original cloud garden ends on a low eastern parapet. A new span
// climbs over the old sill and descends into the root-borne stone chamber.
// Both construction and movement below use the same tread function.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,shade} from '../sculpt.mjs.js'
import {profile,sweep} from './anatomy.mjs.js'
import {patina} from '../patina.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,PI,atan2,hypot,abs,min,max,floor}=Math
const X=184.6,Z=8.23,landing=147.43,bridge=1.71,radius=9.57
const first=147.98,rise=.1575,tread=.334,rungs=11,drop=160.6,decline=.149,upper=11*rise,steps=26
const final=drop+steps*.414
const clamp=(a,b,x)=>max(a,min(b,x))
const smooth=(a,b,v)=>{let t=clamp(0,1,(v-a)/(b-a));return t*t*(3-2*t)}
const ochre=0xa97b43,brass=0xc7a163,soil=0x5f5240,teal=0x3e7479,shadow=0x284347
const lime=[0xb3a785,0xb9ae92,0xd3c7a5,0xe0cda1,0x988969]
const riseCount=x=>x<first?0:min(rungs,1+floor((x-first)/tread))
const dropCount=x=>x<drop?0:min(steps,1+floor((x-drop)/.414))
export const treadHeight=x=>rise*riseCount(x)-decline*dropCount(x)
const path=[[125.3,-1.45],[131.23,-.14],[134.42,1.67],[134.58,5.27],
 [137.09,7.21],[142.8,Z],[147.45,Z],[152.29,Z],[159.1,Z],[166.16,Z],[173.23,Z],[179.01,Z],[181.36,Z]]
const uv=(a,r,y)=>[X+cos(a)*r,y,Z+sin(a)*r]

function passage(stone,metal,leaf,root,light,base,r){
 const Y=x=>base+treadHeight(x)
 const slab=(a,b,y,low,c)=>{
  const x=(a+b)*.5
  stone.box(x,(low+y)*.5,Z,b-a+.003,y-low,bridge*2+.327,c)
  stone.box(a+.025,y-.044,Z,.05,.074,bridge*2+.35,0xe4d5af)
  for(const s of [-1,1])metal.box(x,y+.002,Z+s*1.43,b-a,.009,.047,brass)
 }
 for(let j=0;j<rungs;j++){
  const a=first+j*tread,b=a+tread
  slab(a,b,Y(a+.01),base-.12,lime[(j*3)%5])
 }
 for(let j=0;j<steps;j++){
  const a=drop+j*.414,b=a+.414
  slab(a,b,Y(a+.01),Y(a+.01)-.589,lime[(j*2)%5])
 }
 for(const [A,B] of [[landing,first],[first+tread*rungs,drop],[final,X-radius+.52]]){
  const n=Math.ceil((B-A)*.9)
  for(let j=0;j<n;j++){
   const a=A+(B-A)*j/n,b=A+(B-A)*(j+1)/n
   slab(a,b,Y(a+.01),Y(a+.01)-.7,lime[(j*7+1)%5])
  }
 }
 for(const s of [-1,1]){
  let last
  for(let j=0;j<=52;j++){
   const x=landing+(X-radius-landing)*j/52,h=Y(x),z=Z+1.837*s
   const q=[x,h+.873,z]
   if(last){stone.beam(last,q,.084,0xcfc097,7);metal.beam([last[0],last[1]-.365,z],[x,h+.508,z],.027,ochre,6)}
   if(!(j%2)){
    stone.beam([x,h-.39,z],q,.133,0xa7946d,9,.081)
    metal.ell(...q,.093,.127,.093,teal,8,5)
   }
   last=q
  }
  for(let i=0;i<39;i++){
   const x=150+r()*24.6,z=Z+s*(1.73+.26*r()),y=Y(x)
   const L=1.9*r()**2
   leaf.ell(x,y-.07,z,.43,.081,.221,[0x63723a,0x667f3e,0x465e32][i%3],8,4,i,.26)
   let a=[x,y,z]
   for(let k=0;k<5;k++){
    const b=[x+.143*sin(i+k),y-L*(k+1)/5,z+s*(.163+.034*sin(i-k*.56))]
    root.beam(a,b,.015,soil,5,.008);a=b
    leaf.ell(...b,.096,.14,.102,i%3?0x639246:0x457240,6,4,k,.24)
   }
  }
 }
 // Gates open onto a short vaulted stair. The repeated voussoirs wrap
 // around the actual walk volume and leave 3.4 m clear across the bridge.
 for(const [i,x] of [149.15,154.43,159.22,163.41,167.58,171.33,174.85].entries()){
  const y=Y(x),U=i===0||i===6?2.43:2.162,H=2.64
  for(const s of [-1,1]){
   const z=Z+s*U
   stone.beam([x,y-.62,z],[x,y+H,z],.358,lime[(i+1)%5],13,.26)
   for(const b of [0,H])stone.box(x,y+b,z,.716,.293,.713,lime[(i+3)%5])
   metal.beam([x,y+H-.43,z],[x,y+H-.344,z],.29,brass,13,.295)
   light.ell(x-.179,y+1.57,z-.194*s,.117,.19,.126,0xb5eccc,8,5)
  }
  for(let k=0;k<17;k++){
   const q=(j,d,v)=>[x+d,y+H+sin(PI*j/17)*(U+v),Z+cos(PI*j/17)*(U+v)]
   const a=k,b=k+1,h=k===8?.452:.331,c=lime[(k+i)%4]
   stone.quad(q(a,-.28,-.266),q(b,-.28,-.266),q(b,-.28,h),q(a,-.28,h),c)
   stone.quad(q(b,.28,-.266),q(a,.28,-.266),q(a,.28,h),q(b,.28,h),c)
   stone.quad(q(a,-.28,-.266),q(a,.28,-.266),q(b,.28,-.266),q(b,-.28,-.266),0x776e56)
   stone.quad(q(b,-.28,h),q(b,.28,h),q(a,.28,h),q(a,-.28,h),0xbcaf8c)
   if(i>=2&&i<6){
    const x1=[163.41,167.58,171.33,174.85][i-2]
    const e=(k,v)=>[x1,Y(x1)+H+sin(PI*k/17)*(U+v),Z+cos(PI*k/17)*(U+v)]
    stone.quad(q(a,0,.17),q(b,0,.17),e(b,.17),e(a,.17),k%2?0x747566:0x706c5b)
   }
  }
  if(i===4||i===2||i===6){
   for(const s of [-1,1])for(let k=0;k<4;k++){
    const z=Z+s*(U+.23*k)
    sweep(root,[[x-2.2,y+4.2,z-s*.93],[x+.16*k,y+5.6-k*.3,z-s*.7],
     [x-.24*k,y+3.24,z],[x+.48,y+1.56,z+s*.16],[x+1,y-1.54,z+s*.317],
     [x+3,y-5.3-k,z-s*1.7]],[.19,.16,.23,.21,.176,.006],k%2?0x604a31:0x766041,8,16,1,[1,0,0],.14)
   }
  }
 }
 // A quiet guide through the fallen drums. All flush with the original garden.
}
function roundhouse(stone,metal,leaf,root,light,Y,r){
 const y=Y,wall=9.72
 for(let i=0;i<48;i++){
  const a=tau*i/48,b=tau*(i+1)/48
  for(const [R,radius,dy,tone] of [[0,2.3,0,0x28484b],[2.3,3.93,0,0x636754],[3.93,6.9,0,0x71847e],[6.9,9.92,0,0x4d6058]]){
   stone.quad(uv(a,R,y+dy),uv(b,R,y+dy),uv(b,radius,y+dy),uv(a,radius,y+dy),shade(tone,.81+.26*r()))
   metal.beam(uv(a,radius,y+.008),uv(b,radius,y+.008),.016,brass,5)
  }
  stone.quad(uv(a,9.9,y),uv(b,9.9,y),uv(b,8.4,y-5.6),uv(a,8.4,y-5.6),lime[i%5])
  stone.quad(uv(a,8.4,y-5.6),uv(b,8.4,y-5.6),uv(b,4.4,y-8.6),uv(a,4.4,y-8.6),shadow)
  if(!(i%2)){
   metal.beam(uv(a,3.46,y+.008),uv(a,5.04,y+.008),.017,ochre,6)
   const u=uv(a,4.3,y+.013)
   metal.ell(...u,.087,.014,.087,brass,8,3)
  }
  if(i%3===0){
   const b=.13+3*r()
   // The root directly under the west opening must stay below the slab.
   // Others start outside the sill, then wrap under the anchor course.
   sweep(root,[uv(a,9.94,y+(i===24?-.91:.55)),uv(a+.09,10.2,y-2.42),uv(a+.24,8.35,y-5.86),
    uv(a+.38,4.82,y-9.4),uv(a+.41,3.3,y-14.4-b)],[.55,.77,.61,.33,.02],0x523f2f,9,12,1,[0,0,1],.19)
  }
 }
 const n=13
 for(let i=0;i<n;i++){
  const a=tau*i/n,b=tau*(i+1)/n
  const splay=i!==6
  const q=(u,h,offset=0)=>uv(a+(b-a)*u,wall+offset,y+h)
  const base=q(0,0),top=q(0,6.12)
  stone.beam(base,top,.524,lime[i%4],15,.39)
  for(const v of [.29,1.21,5.63,6.23])stone.beam(q(0,v-.112),q(0,v+.112),.54,v===5.63?brass:lime[(i+1)%4],16,.57)
  if(splay){
   stone.quad(q(0,-.01),q(1,-.01),q(1,1.04),q(0,1.04),0x525c52)
   stone.beam(q(0,1.08),q(1,1.08),.178,teal,8)
   for(let k=0;k<4;k++){
    const u=(k+1)/5
    metal.beam(q(u,1.08),q(u,4.93+.51*sin(PI*u)),.038,ochre,6)
   }
  }
  const arch=(j,h,d)=>q(.5-.5*cos(PI*j/13),4.36+1.9*sin(PI*j/13)+h,d)
  for(let k=0;k<13;k++){
   const c=k%2?0xa09680:0xc6b28b
   stone.quad(arch(k,0,-.19),arch(k+1,0,-.19),arch(k+1,.411,-.19),arch(k,.411,-.19),c)
   stone.quad(arch(k,0,-.19),arch(k+1,0,-.19),arch(k+1,0,.24),arch(k,0,.24),0x776d55)
   stone.quad(arch(k,.413,-.19),arch(k+1,.413,-.19),q((k+1)/13,7.02),q(k/13,7.02),0x59604f)
  }
  for(let k=0;k<5;k++){
   const H=k/5,J=(k+1)/5
   const p=(u,t)=>uv(a+u*(b-a),9.72-7.85*t,y+6.89+5.5*sin(PI*.5*t))
   for(let v=0;v<4;v++){
    const u=v/4,w=u+.25
    stone.quad(p(u,H),p(w,H),p(w,J),p(u,J),i%3?0x364b46:0x40584e)
   }
   metal.beam(p(0,H),p(0,J),.154,ochre,10,.119)
  }
  if(i%2)for(let k=0;k<3;k++){
   const angle=a+(i===7?.101:0)-.036*k
   sweep(root,[uv(angle,10.2,y-1.41),uv(angle,9.52,y+1.08),
    uv(angle-.053,9.07,y+4.91),uv(angle+.12,8.93,y+6.6),uv(angle+.49,6.04,y+9.05),uv(angle+.53,2.4,y+11.76)],
    [.23,.21,.384,.41,.35,.087],0x453e2f,9,16,1,[1,0,0],.179)
  }
  for(let k=0;k<8;k++){
   const u=r(),h=1.09+.52*r(),d=.36*r()
   if(splay){
    leaf.ell(...q(u,h,-d),.39,.19,.335,k%2?0x407547:0x709044,9,4,k,.2)
    if(k%2)leaf.ell(...q(u,h+.17,-d),.101,.083,.107,0xffd784,7,4)
   }
  }
  light.ell(...q(0,3.26,-.409),.116,.253,.118,0xaddecd,9,5)
 }
 // Load-bearing pedestal and meridian scale. The player can walk the whole ring.
 const cone=(Y0,Y1,R,S,C,out=metal)=>out.beam([X,y+Y0,Z],[X,y+Y1,Z],R,C,46,S)
 cone(0,.197,2.081,2.03,shadow,stone);cone(.197,.267,1.913,1.946,brass)
 cone(.26,.479,1.716,1.649,teal);cone(.471,.534,1.711,1.689,ochre)
 cone(.534,.734,1.468,1.25,shadow);cone(.734,.801,1.27,1.29,0x4fa9a0,light)
 cone(.793,.911,.93,.782,0x8a774d)
 for(let j=0;j<39;j++){
  const a=tau*j/39
  metal.beam(uv(a,1.77,y+.203),uv(a,1.59,y+.499),.066,j%3?ochre:brass,7)
  if(j%3===0)light.beam(uv(a,.836,y+.87),uv(a,1.429,y+.746),.023,0xabfcdf,6)
 }
}
function armillary(group,Y){
 const axle=new T.Group();axle.position.set(X,Y+2.698,Z);group.add(axle)
 const glass=new T.OctahedronGeometry(.837,0),spark=new T.MeshStandardMaterial({color:0x4facbb,
  emissive:0x21acb4,emissiveIntensity:.76,roughness:.17,metalness:.27,flatShading:true})
 const crystal=new T.Mesh(glass,spark);crystal.scale.set(.73,1.31,.696);crystal.rotation.y=.42;crystal.name='飛行石晶核';axle.add(crystal)
 const outline=new T.LineSegments(new T.EdgesGeometry(glass),new T.LineBasicMaterial({color:0xcafdf1}))
 crystal.add(outline)
 const orbits=[]
 for(let i=0;i<3;i++){
  const b=batch(),R=1.15+.219*i
  const point=(j,v,z)=>[cos(tau*j/56)*(R+v),sin(tau*j/56)*(R+v),z]
  for(let j=0;j<56;j++){
   const c=i===1?0x76a195:j%7===0?0xe1c583:0xb6854a
   b.beam(point(j,0,0),point(j+1,0,0),.028,c,8)
   if(i===2&&j%2===0)b.beam(point(j,-.14,0),point(j,.04,0),.015,brass,7)
   if(j%(i===2?14:28)===0)b.ell(...point(j,0,0),.08,.08,.08,brass,9,6)
  }
  const ring=b.attach(axle,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.55}),'渾儀銅環',true)
  orbits.push(ring)
 }
 const lamp=new T.PointLight(0x5aefdb,6.4,13,.96);lamp.position.set(X,Y+2.86,Z);group.add(lamp)
 lamp.visible=false
 const halo=new T.Mesh(new T.RingGeometry(.938,1,68),new T.MeshBasicMaterial({color:0x96ffff,
  transparent:true,opacity:.71,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
 halo.rotation.x=-PI/2;halo.position.set(X,Y+.022,Z);group.add(halo)
 let cue=-100,phase=0
 function update(t,dt){
  const age=t-cue,wave=smooth(0,1.88,age)*(1-smooth(9.6,13.6,age))
  phase+=min(.12,dt)*(.06+wave*1.04)
  axle.position.y=Y+2.691+.118*sin(t*.67)+1.28*wave
  crystal.rotation.y=.421+.31*phase
  spark.emissiveIntensity=.56+wave*(.93+.32*sin(t*2.1))
  for(const [i,ring] of orbits.entries()){
   ring.rotation.set(.72*i+.34*phase,1.34+i*1.096+(.61-.091*i)*phase,i*1.2+phase*(i%2?.71:-.36))
  }
  lamp.position.y=axle.position.y;lamp.intensity=6.8+24*wave
  const q=(age*.46)%1
  halo.visible=q>=0&&wave>.04
  halo.scale.setScalar(2.11+q*6.42);halo.material.opacity=.63*wave*(1-q)
 }
 return {update,lightAt:([x,y,z])=>{lamp.visible=hypot(x-X,y-Y,z-Z)<(lamp.visible?195:155)},lift:()=>axle.position.y-Y,ring:t=>{if(t-cue>13.6)cue=t}}
}
export function astrolabe(city,walker){
 const gate=walker.floor(landing,Z,252.1)
 if(!Number.isFinite(gate))throw Error('East passage has no supporting terrace')
 const base=gate+.028,Y=base+treadHeight(final),r=random(4581)
 const group=new T.Group();city.group.add(group);group.name='花庭東廊與飛行石控制室'
 const stone=batch(),metal=batch(),leaf=batch(),root=batch(),light=batch()
 passage(stone,metal,leaf,root,light,base,r);roundhouse(stone,metal,leaf,root,light,Y,r)
 for(let j=0;j<6;j++){
  const [x,z]=path[j],[u,v]=path[j+1]
  const n=Math.ceil(hypot(u-x,v-z)/.76)
  for(let i=0;i<n;i++){
   const f=i/n,X=x+(u-x)*f,Z=z+(v-z)*f,h=walker.floor(X,Z,gate)
   if(!Number.isFinite(h)||abs(h-gate)>.34)continue
   const c=0xbcac7e
   stone.ell(X,h+.023,Z,.285+r()*.19,.048,.282+r()*.063,c,8,4,i,.11)
   if(!(i%4))light.ell(X,h+.071,Z,.064,.018,.063,0x96cfc6,8,4)
  }
 }
 const mat=(mr,rough=.78)=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:mr,roughness:rough})
 const rock=stone.attach(group,mat(.018),'苔灰穹頂與分層石橋',true)
 patina(rock,'wall')
 rock.userData.upperCity='floor'
 metal.attach(group,mat(.41,.56),'渾儀分度與銅材',true).userData.upperCity='solid'
 const bark=root.attach(group,mat(0,.92),'攀附窗架的古根',true)
 patina(bark,'wall')
 bark.userData.upperCity='solid'
 leaf.attach(group,mat(0,.93),'岩縫蕨葉').userData.flowerWidth52=.584
 const glow=light.attach(group,new T.MeshBasicMaterial({vertexColors:true}),'引路螢石')
 const dial=armillary(group,Y)
 let route=false,index=0,when=0,subject=null
 const room=(x,z)=>hypot(x-X,z-Z)
 const raised=([x,y,z])=>x>=landing&&abs(z-Z)<11&&abs(y-(base+treadHeight(x)))<.235
 const summit=([x,y,z])=>hypot(x-125.3,z+1.45)<5.12&&abs(y-base)<.75
 const stair=([x,y,z])=>raised([x,y,z])&&x<X-radius+.17
 const fits=(x,z)=>{
  const d=room(x,z)
  return (d<radius-.67&&d>2.43)||(x>=landing&&x<=X-radius+1.37&&abs(z-Z)<bridge-.22)
 }
 function movePart(dx,dz){
  const p=walker.p,x=p[0]+dx,z=p[2]+dz
  const leaving=raised(p)
  if(!leaving&&!(p[0]<landing&&x>=landing&&abs(p[1]-gate)<.33&&abs(z-Z)<bridge+.3))return walker.move(dx,dz)
  if(x<landing&&abs(z-Z)<bridge-.18){
   const q=walker.floor(x,z,gate)
   if(!Number.isFinite(q)||abs(q-p[1])>.19)return false
   walker.p=[x,q,z]
  }else{
   if(!fits(x,z))return false
   const q=base+treadHeight(x)
   if(abs(q-p[1])>.179)return false
   walker.p=[x,q,z]
  }
  walker.total+=hypot(dx,dz);walker.blocked=''
  return true
 }
 function move(dx,dz){
  if(movePart(dx,dz))return true
  if(!raised(walker.p))return false
  return abs(dx)>.0001&&movePart(dx,0)||abs(dz)>.0001&&movePart(0,dz)
 }
 function ahead(){
  if(!route)return null
  const [x,y,z]=walker.p
  if(abs(y-base)>4||x<120||z< -7||z>21){route=false;return null}
  const gap=i=>hypot(path[i][0]-x,path[i][1]-z)
  if(index<path.length&&gap(index)>8){
   for(let i=1;i<path.length;i++)if(gap(i)<gap(index))index=i
  }
  while(index<path.length&&gap(index)<.171)index++
  if(index>=path.length)return null
  const [a,b]=path[index],facing=atan2(a-x,b-z)
  return {x:a,z:b,facing,label:'飛行石控制室',az:facing,tilt:x<147?.025:x<153?-.21:x<170?.21:-.126}
 }
 function read(){
  const p=walker.p,[x,y,z]=p,d=room(x,z)
  if(raised(p)){
   if(stair(p))return {name:x<159?'東側風橋':'古根石廊',hint:'W + Q 沿石階下到控制室'}
   return {name:'飛行石控制室',hint:d<5.08?'E 轉動渾儀':'W + Q 靠近中央的飛行石',lift:dial.lift()}
  }
  if(route&&x>=123&&abs(y-base)<.8)return {name:'樹梢花庭',hint:'W + Q 沿螢石往東廊'}
  if(summit(p))return {name:'樹梢花庭',hint:'E 望向東廊的螢石'}
  return null
 }
 function action(){
  const p=walker.p,[x,y,z]=p,d=room(x,z)
  subject=null
  if(summit(p)){
   route=true;index=1;subject={yaw:atan2(path[1][0]-x,path[1][1]-z),pitch:-.022}
   return '螢石通往飛行石控制室　·　W + Q 沿途前往'
  }
  if(raised(p)){
   if(d<5.08){
    dial.ring(when);subject={yaw:atan2(X-x,Z-z),pitch:-atan2(1.48,d)}
    return '銅環開始轉動，根脈傳來微光'
   }
   if(x<X-radius+1.3&&x>=landing){
    let best=6
    for(let i=7;i<=10;i++)if(path[i][0]<=x+.21)best=i
    index=best+1;route=true
   }
   subject={yaw:atan2(X-x,Z-z),pitch:.07}
   return '看見渾儀了　·　走近飛行石'
  }
  return null
 }
 function tick(t,dt,eye=walker.p){
  when=t
  dial.lightAt(eye)
  const [x,y,z]=eye
  group.visible=true
  if(group.visible){
   dial.update(t,dt)
   glow.material.color.setScalar(.78+.21*daylight.night+.11*sin(t*2.31))
  }
  if(route&&(x<118||abs(y-base)>5))route=false
 }
 return {move,read,action,atEast:()=>summit(walker.p),lightAt:dial.lightAt,plan:{x:X,z:Z,y:Y,r:radius,path,width:2*bridge},subject:()=>subject,ahead,tick,chosen:()=>route}
}
