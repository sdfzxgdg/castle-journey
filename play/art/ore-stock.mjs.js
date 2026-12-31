// Local coordinates follow +Z along the line. The lift floor stays level;
// each axle follows the actual height and slope of its part of the track.
import * as T from '../vendor/three.module.min.js'
import {oreTrack,oreLength} from '../ore-line96.mjs.js'
import {railAt,pass} from '../ore-topology.mjs.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {haloes} from './lamplight.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,PI,abs,hypot,atan2,max,min}=Math
const steel=0x4b5254,iron=0x292c31,brass=0xc5914b,cream=0xffdf9c,wood=0x754732
const heightAt=v=>railAt(pass,min(1,max(0,v))).y-max(0,v-1)*78.678
const run=hypot(pass.top[0]-pass.low[0],pass.top[2]-pass.low[2])
const wrap=()=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town')
export const floorAt=line=>line.id===2?1.124:2.412
function wheels(b,r,g){
 // Flanged rims, hubs and brass counterweights rotate as a single axle.
 b.beam([-g-.18,0,0],[g+.18,0,0],.074,iron,11)
 for(const s of [-1,1]){
  const x=s*g,c=(t,w,d)=>[x+t*s,w*cos(d),w*sin(d)]
  for(let i=0;i<20;i++){
   const a=tau*i/20,v=a+tau/20
   b.quad(c(-.12,r,a),c(.097,r,a),c(.097,r,v),c(-.12,r,v),0x74716b)
   b.quad(c(.097,r,a),c(.097,r-.058,a),c(.097,r-.058,v),c(.097,r,v),steel)
   b.quad(c(-.105,r,a),c(-.105,r+.041,a),c(-.105,r+.041,v),c(-.105,r,v),iron)
   b.quad(c(-.105,r+.041,a),c(-.143,r+.041,a),c(-.143,r+.041,v),c(-.105,r+.041,v),steel)
   if(i%2===0)b.beam([x,0,0],c(.02,r-.038,a),.035,0x9f472d,6)
  }
  b.beam([x,0,0],c(.169,.0,0),.109,steel,13)
  b.ell(...c(.179,.219,0),.048,.087,.087,brass,11,6)
 }
}
function wagon(b,lamps,halo){
 const z=0,g=0x484447,r=random(551)
 b.box(0,.967,z,2.596,.331,4.287,g)
 b.box(0,.822,1.92,.562,.274,.685,steel)
 for(const s of [-1,1]){
  b.box(1.13*s,.853,0,.143,.194,4.272,steel)
  for(const j of [-1,1]){
   b.beam([s*1.052,.562,j*1.39],[s*1.052,.862,j*1.39],.136,steel,7)
   b.box(s*1.547,.817,j*1.39,.137,.161,.575,iron)
   b.ell(s*1.579,.718,j*1.39,.073,.089,.094,brass,8,5)
  }
 }
 for(const side of [-1,1]){
  const A=1.191*side,C=1.484*side
  b.quad([A,1.06,z-1.941],[A,1.06,z+1.941],[C,1.959,z+1.941],[C,1.959,z-1.941],0x863c2a)
  b.box(0,1.507,z+side*1.919,2.944,.932,.12,0x733428)
  for(let j=-2;j<=2;j++)b.beam([A,1.066,z+j*.931],[C,1.996,z+j*.931],.067,steel,5)
  b.box(C,1.968,z,.127,.116,4.119,steel)
  for(let j=-2;j<=2;j++){
   b.box(C,1.871,z+j*.931,.128,.184,.138,steel)
   b.ell(C+side*.071,1.887,z+j*.931,.04,.052,.052,brass,7,4)
  }
  b.box(0,1.969,z+side*1.944,3.112,.105,.113,steel)
  const u=1.253*side
  lamps.ell(u,1.569,z-2.081,.082,.112,.098,0xff6033,8,5)
  halo.push([u,1.571,z-2.108,1.76,1.76,0xff4c1d])
 }
 for(let i=0;i<61;i++){
  const x=2.153*r()-1.077,d=3.117*r()-1.559
  b.ell(x,1.767+.291*r()-.21*(1-abs(x))-.065*d*d,z+d,.347,.338,.443,i%4?0x30292c:0x535057,7,4,i,.21)
 }
}
function coach(b,light,halo,h,lift){
 const arc=(j,z)=>[-1.659+3.318*j/22,h+2.091+.373*sin(PI*j/22),z]
 const paint=lift?0xbc482c:0x2b5650,shade=lift?0x862f21:0x183c39
 b.box(0,h-.137,0,3.053,.226,4.772,iron)
 for(let k=0;k<15;k++)b.box((k-7)*.1924,h-.023,0,.19,.053,4.598,k%2?0x855132:0x926341)
 for(const s of [-1,1]){
  // A glazed band above a panelled skirt, clear in both directions.
  const z=2.286*s
  b.box(0,h+.425,z,2.967,.926,.154,paint)
  b.box(0,h+.882,z,3.072,.063,.171,cream)
  b.box(0,h+1.949,z,2.984,.237,.153,shade)
  b.box(0,h+.302,z+s*.091,3.017,.089,.051,brass)
  for(let k=-5;k<=5;k++)b.ell(k*.251,h+.311,z+s*.126,.022,.023,.021,0x725337,6,4)
  for(const d of [-1,1]){
   const u=d*1.43,f=s*1.622
   b.box(u,h+1.057,z,.144,2.185,.124,shade)
   b.box(u,h+1.051,s*.956,.137,2.111,.093,shade)
   b.box(u,h+.448,f,.121,.944,1.371,paint)
   b.box(u,h+.875,f,.146,.086,1.373,cream)
   b.box(d*1.164,h+.432,f,.548,.109,1.302,wood)
   b.box(d*1.163,h+.478,f,.549,.103,1.213,0x63422f)
   b.beam([u,h+.875,s*.957],[u,h+1.741,s*.957],.035,brass,8)
   b.box(d*.839,h+1.367,z,.049,.953,.068,brass)
   b.box(d*.828,h+.428,z+.091*s,.552,.446,.051,shade)
   const U=.832*d,V=z+.145*s,Y=h+.557
   b.beam([U,Y,V],[U,Y,V+.118*s],.148,brass,12)
   light.ell(U,Y,V+.137*s,.115,.115,.053,s>0?0xffd889:0xff8056,12,6)
   halo.push([U,Y,V+.158*s,1.315,1.315,s>0?0xffb567:0xff7351])
  }
  b.box(1.434*s,h+1.971,0,.107,.184,4.616,paint)
  b.box(1.445*s,h+1.895,0,.128,.056,4.645,cream)
  // Close the barrel ends with narrow timber staves. A brass sweep
  // follows the existing roof rib and leaves the main window clear.
  for(let j=0;j<22;j++){
   const x=arc(j,s*2.315),u=arc(j+1,s*2.315)
   b.quad([x[0],h+2.059,x[2]],[u[0],h+2.059,u[2]],u,x,j%2?0x724934:0x7d5034)
  }
  b.box(0,h+2.028,s*2.191,2.862,.042,.055,brass)
  b.box(0,h+1.87,s*2.191,2.862,.058,.061,wood)
  // The old floating latch now sits on a screwed catch at the sill.
  for(const d of [-1,1]){
   const x=.874*d
   b.box(x,h+.462,s*2.18,.749,.634,.067,shade)
   for(let k=-2;k<=2;k++)b.box(x+.119*k,h+.462,s*2.135,.111,.486,.032,k%2?0x6b422e:wood)
   for(let k of [-1,1]){
    b.box(x,h+.447+k*.25,s*2.105,.693,.061,.062,wood)
    for(let j of [-1,1])b.ell(x+.296*j,h+.447+k*.25,s*2.071,.013,.013,.01,brass,6,4)
   }
   b.beam([x,h+.878,s*2.137],[x,h+.931,s*2.137],.046,steel,9)
   b.beam([x,h+.928,s*2.137],[x+.112*d,h+.928,s*2.137],.022,brass,8)
  }
  // A small cream-faced pressure dial and copper inlet pipe below
  // each window. Keep the centre of the passenger sightline open.
  const Y=h+.502
  b.box(0,h+.43,s*2.167,.827,.657,.104,iron)
  b.beam([0,h+.02,s*2.056],[0,Y,s*2.056],.039,brass,8)
  b.beam([0,Y,s*2.162],[0,Y,s*2.014],.241,brass,24)
  b.beam([0,Y,s*2.013],[0,Y,s*2.005],.209,cream,24)
  for(let j=-6;j<=6;j++){
   const a=j*.349
   const p=r=>[sin(a)*r,Y+cos(a)*r,s*1.999]
   b.beam(p(j%3?.16:.136),p(.188),.008,j===6?0xa43d24:iron,5)
  }
  b.beam([0,Y,s*1.99],[.116*s,Y+.104,s*1.99],.012,0xb4351b,6,.004)
  b.ell(0,Y,s*1.987,.024,.024,.019,steel,8,5)
  b.box(1.041*s,h-.353,0,.14,.218,4.516,steel)
  b.beam([1.25*s,h-.772,0],[1.25*s,h-.152,0],.194,shade,10)
  b.box(s*1.542,h-.19,0,.128,.261,4.911,paint)
  b.beam([s*.74,h-.272,z],[s*.74,h-.272,z+.35*s],.13,iron,13)
 }
 // Bowed barrel canopy, spaced ribs and bent copper gutters.
 for(let j=0;j<22;j++){
  b.quad(arc(j,-2.512),arc(j+1,-2.512),arc(j+1,2.512),arc(j,2.512),0x2b353a)
  for(const d of [-2.511,-1,1,2.511])b.beam(arc(j,d),arc(j+1,d),.043,abs(d)>1?brass:0x495257,6)
 }
 for(const d of [-1,1]){
  const x=1.518*d
  b.beam([x,h+2.06,-2.54],[x,h+2.06,2.54],.043,brass,8)
  b.box(0,h+2.523,d*.626,.87,.222,.637,shade)
  for(let k=-2;k<=2;k++)b.box(k*.162,h+2.644,d*.626,.083,.03,.497,steel)
 }
 b.beam([0,h+1.981,0],[0,h+2.464,0],.048,brass,9)
 b.box(0,h+1.984,0,.476,.118,.668,wood)
 light.ell(0,h+1.923,0,.17,.095,.216,0xffdf8f,10,5)
 // The pole handles, door pockets and padded seat backs belong to
 // the cab; the freight wagon has its own undercarriage and yaw.
 for(const s of [-1,1]){
  for(const d of [-1,1]){
   b.box(s*1.287,h+.665,d*1.59,.122,.319,1.211,0x583d34)
   for(let i=0;i<4;i++)b.box(s*1.213,h+.693,d*(1.161+i*.284),.049,.305,.267,0x956141)
   b.beam([s*1.032,h+.288,d*1.599],[s*1.032,h+.411,d*1.599],.09,iron,7)
   b.box(s*1.364,h+.191,d*1.598,.074,.041,1.224,brass)
   b.box(s*1.518,h+.472,d*1.593,.071,.601,1.073,shade)
   b.box(s*1.559,h+.472,d*1.593,.021,.47,.928,paint)
   b.box(s*1.571,h+.735,d*1.593,.029,.041,1.055,brass)
   const x=s*1.177,z=d*2.053
   b.beam([x,h+.84,z],[x,h+1.851,z],.031,brass,8)
   for(const y of [.953,1.776])b.beam([x,h+y,z],[x,h+y,z+d*.181],.039,brass,7)
   if(!lift){
    const a=d*1.534
    b.box(s*.966,.697,a,.173,.399,.481,steel)
    for(let j=0;j<3;j++){
     const v=.612+.057*j,r=.714-j*.116
     for(const k of [-1,1])b.beam([s*1.548,v,a],[s*1.548,v+.089,a+k*r],.033,j===2?steel:iron,6)
    }
    b.box(s*1.551,.588,a,.111,.286,.185,steel)
    b.ell(s*1.608,.466,a,.079,.115,.115,brass,10,5)
   }
  }
  // Enamel sill with a grab rail and two clamped brass fittings.
  const z=s*2.132
  b.box(0,h+.844,z,2.574,.066,.201,wood)
  b.beam([-.59,h+.987,z],[.59,h+.987,z],.022,brass,8)
  for(const d of [-1,1])b.beam([d*.528,h+.862,z],[d*.528,h+.987,z],.031,brass,7)
 }
 // Fixed side opposite the boarding steps.
 const side=lift?-1:1
 b.box(side*1.429,h+.38,0,.134,.779,1.922,paint)
 b.box(side*1.43,h+.78,0,.177,.072,1.93,cream)
 for(let j=-3;j<=3;j++)b.box(side*1.349,h+.415,j*.247,.044,.677,.23,j%2?wood:0x926440)
 b.beam([side*1.382,h+1.777,-2.17],[side*1.382,h+1.777,2.17],.032,brass,8)
}
export function stock(scene,line){
 const lift=line.id===10,h=floorAt(line),side=lift?1:-1
 const root=new T.Group(),b=batch(),light=batch(),halo=[]
 root.name=lift?'雪嶺・斜坡纜車':'礦橋・運礦慢車'
 scene.add(root)
 coach(b,light,halo,h,lift)
 const material=wrap(),axles=[],pistons=[]
 b.attach(root,material,'銅扣、風窗與雙向車頭',true)
 light.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'琥珀尾燈')
 const signal={value:.514}
 haloes(root,halo,signal)
 const tipper=new T.Group()
 let coupling
 if(!lift){
  const body=batch(),lit=batch(),red=[]
  wagon(body,lit,red)
  tipper.name='沿軌轉向的礦斗'
  root.add(tipper)
  body.attach(tipper,material,'箍帶、卸礦板與輪架',true)
  lit.attach(tipper,new T.MeshBasicMaterial({vertexColors:true}),'礦斗尾燈')
  haloes(tipper,red,signal)
  const link=batch()
  link.box(0,0,0,.29,.183,1,steel)
  link.box(0,.102,0,.124,.063,.67,brass)
  coupling=link.attach(root,material,'鉸接牽引桿')
 }
 const wheel=batch(),radius=lift?.366:.437
 wheels(wheel,radius,lift?1.193:1.297)
 const axle=wheel.geometry()
 for(const z of (lift?[-1.48,1.48]:[-6.992,-4.181,-1.534,1.534])){
  const w=new T.Mesh(axle,material)
  root.add(w)
  w.position.z=z
  w.name='輪軸 '+z
  axles.push({w,z})
  if(lift)for(const d of [-1,1]){
   const post=new T.Mesh(new T.CylinderGeometry(.123,.143,1,11),new T.MeshLambertMaterial({color:steel}))
   post.position.set(d*.88,0,z);root.add(post)
   pistons.push({post,w})
  }
 }
 const steps=batch(),count=lift?8:4
 for(let i=0;i<count;i++){
  const x=side*(1.324+.875*i/count)
  steps.box(x,-h*(i+1)/(count+1),0,.227,.11,1.62,i%2?wood:0x955f33)
  for(const d of [-1,1])steps.box(x,-h*(i+1)/(count+1)+.031,d*.781,.245,.041,.077,brass)
 }
 for(const d of [-1,1]){
  const point=(v,y)=>[side*(1.262+.952*v),y-h*(v*.883+.05),d*.811]
  steps.beam(point(0,-.09),point(1,-.09),.089,steel,6)
  steps.beam(point(.091,.831),point(.938,.831),.044,brass,8)
  for(let u of [.099,.929])steps.beam(point(u,-.049),point(u,.851),.035,steel,7)
 }
 const gates=[]
 for(const s of [-1,1]){
  const gate=batch()
  gate.box(0,.357,0,.081,.715,.894,lift?0xad4328:0x244944)
  gate.box(0,.723,0,.101,.079,.934,cream)
  for(const d of [-1,1]){
   gate.box(0,.383,.418*d,.09,.703,.056,wood)
   gate.box(0,.091,.381*d,.098,.099,.084,brass)
  }
  gate.beam([.074*side,.541,-.289*s],[.074*side,.541,-.167*s],.036,brass,8)
  const g=gate.attach(root,material,'月台側滑門')
  g.position.set(side*1.323,h,0)
  gates.push([s,g])
 }
 const inv=new T.Quaternion(),joint=new T.Vector3(),axis=new T.Vector3(0,0,1)
 const ladder=steps.attach(root,material,'收折登車踏板')
 ladder.position.y=h
 return (q,u,open,phase)=>{
  root.visible=!!q
  if(!q)return
  root.position.set(q.x,q.y,q.z)
  root.rotation.set(q.pitch||0,q.a,0,'YXZ')
  signal.value=.293+.391*daylight.night
  ladder.visible=open>.014
  ladder.scale.x=ladder.scale.y=open
  ladder.position.x=side*1.297*(1-open)
  for(const [s,g] of gates)g.position.z=s*(.461+open*.974)
  // Project the wagon and each axle back into the coach frame. A rigid
  // 8 m assembly cuts a full wheel width off the tightest bend.
  const m=u*oreLength
  inv.copy(root.quaternion).invert()
  const local=(o,z)=>{
   const p=oreTrack(m+z)
   o.position.set(p.x-q.x,p.y-q.y,p.z-q.z).applyQuaternion(inv)
   o.rotation.set(p.pitch,p.a,0,'YXZ')
   o.quaternion.premultiply(inv)
  }
  if(!lift){
   local(tipper,-5.598)
   joint.set(0,.82,2.101).applyQuaternion(tipper.quaternion).add(tipper.position)
   joint.y-=.82;joint.z+=2.22
   coupling.position.copy(joint).multiplyScalar(.5)
   coupling.position.y+=.82;coupling.position.z-=2.22
   coupling.scale.z=joint.length()+.113
   coupling.quaternion.setFromUnitVectors(axis,joint.normalize())
  }
  for(const {w,z} of axles){
   if(lift){
    const v=u+z/run
    // Rail head and tread radii are normal to the incline. Keep the
    // floor level and extend the suspension vertically at each axle.
    const a=heightAt(v-.001),b=heightAt(v+.001)
    const grade=(b-a)/(.002*run)
    w.position.y=(a+b)*.5-q.y+.309+(.082+radius)*hypot(1,grade)
   }else{
    local(w,z);w.translateY(radius)
   }
   if(lift)w.rotation.x=phase/radius
   else w.rotateX(phase/radius)
  }
  for(const {post,w} of pistons){
   const top=h-.201
   post.position.y=(top+w.position.y)*.5
   post.scale.y=max(.055,top-w.position.y)
  }
 }
}
