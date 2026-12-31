// River wind over the red span. The original glider has a carp's
// double-forked tail and broad fins. The folding slips follow drawing 39.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {soft,sweep} from '../art/anatomy.mjs.js'
const {sin,cos,PI,hypot,atan2,max,min,abs}=Math
const cream=0xffe7b3,brass=0xf0ae58,jade=0x4a9589,deep=0x295674,ink=0x202033
const m=()=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x221b22})
const newV=(...p)=>new T.Vector3(...p)
const anchors=[[34,32,25],[28,17,35],[16,11,40],[4,9.52,44],[-8,7.85,41],[-19,13,33],
 [-25,31,23],[-19,46,11],[-4,53,-1],[14,54,3],[33,48,12]]
const course=new T.CatmullRomCurve3(anchors.map(a=>newV(...a)),true)
const extent=course.getLength(),closing=course.getLengths(330)[90]
const wrap=u=>u-Math.floor(u)
const location=(s,q)=>course.getPointAt(wrap(s/extent),q)
function slips(parent){
 const b=batch(),cream=0xffead1,fold=0xe7bc96,milk=0xfff6e5
 // A real crease across the shoulders and two tapering paper legs.
 // The span bends at the fold. The head and trunk stay the same size.
 for(const s of [-1,1]){
  const collar=[0,.018,.32],hip=[0,.011,-.087],arm=[s*.091,-.012,.137],knee=[s*.092,.014,-.128]
  const shoulder=[s*.113,.042,.318],root=[s*.058,.034,.039],tip=[s*.558,.048,.335]
  b.quad(collar,shoulder,arm,root,fold)
  b.quad(collar,root,knee,hip,cream)
  b.quad(arm,root,knee,[s*.097,.014,-.071],milk)
  const midpoint=[s*.277,.068,.324],bend=[s*.311,.021,.234]
  b.quad(shoulder,midpoint,bend,arm,milk)
  b.quad(midpoint,tip,[s*.537,.042,.324],bend,cream)
  const foot=[s*.082,.072,-.531],folded=[s*.083,.027,-.286]
  b.quad(hip,knee,folded,[s*.041,.024,-.281],cream)
  b.quad([s*.041,.024,-.281],folded,foot,[s*.08,.072,-.53],milk)
 }
 b.ell(0,.023,.391,.081,.006,.084,cream,18,6)
 const paper=m(),gust={value:0}
 paper.emissive.setHex(0x725542)
 paper.onBeforeCompile=shader=>{
  shader.uniforms.paperWind=gust
  shader.vertexShader='uniform float paperWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float aw=paperWind+dot(instanceMatrix[3].xyz,vec3(.27,.43,.46));
   float ca=position.x<.0?1.1:-.8;
   float k=1.16*(abs(position.x)-.094)*sin(aw*1.07+.22*ca);
   float radius=max(.0,abs(position.x)-.10);
   transformed.x+=sign(position.x)*radius*(cos(k)-1.);
   transformed.y+=radius*sin(k);
   float tail=max(.0,-position.z-.075);
   transformed.y+=tail*.267*sin(aw*1.25-7.*tail+ca);
   transformed.x+=tail*.104*cos(aw-5.*tail);
  `)
 }
 paper.customProgramCacheKey=()=> 'paper-fold-52'
 const mesh=new T.InstancedMesh(b.geometry(),paper,23),o=new T.Object3D(),r=random(714)
 mesh.name='沿著河風翻面的一串紙鳥';mesh.frustumCulled=false;parent.add(mesh)
 // Stagger turns in a loose spiral. The flock scatters up in high wind
 // and converges naturally as it dives to the protected river channel.
 const rows=Array.from({length:mesh.count},(_,i)=>({l:2.85+i*.827+.275*r(),a:i*2.39996+.21*r(),w:1.94+r()*1.51,k:.638+r()*.481}))
 const center=newV(),front=newV(),axis=newV(),side=newV(),up=newV(0,1,0)
 return (t,s)=>{
  gust.value=t*9.05
  for(let i=0;i<rows.length;i++){
   const {l,a,w,k}=rows[i],q=s-l+sin(t*1.643+a)*.354
   location(q,center);location(q+.479,front)
   axis.subVectors(front,center).normalize();side.crossVectors(up,axis).normalize()
   const high=soft(16,42,center.y),spread=w*(1+high*1.43),turn=t*1.214+a
   o.position.copy(center).addScaledVector(side,spread*sin(turn));o.position.y+=spread*.617*cos(turn)
   front.copy(o.position).addScaledVector(axis,5.42).addScaledVector(side,spread*.956*cos(turn))
   front.y-=spread*.638*sin(turn)
   o.lookAt(front);o.rotateZ(.932*sin(t*2.911+a));o.rotateX(.454*sin(t*6.49+a))
   o.scale.setScalar(k)
   o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
function glider(parent){
 const body=batch(),head=batch(),fins=[],sail=batch()
 const base=new T.Group()
 base.name='河風行者・斑紋飛鯉';parent.add(base)
 // Vary both the flanks and the dorsal curve. The saddle sails,
 // pectoral rays and tail fork are real surfaces at eye level.
 const clock={value:0},r=random(357)
 const spine=[[1.125,.045,.031,-.013],[.94,.319,.18,.014],[.691,.487,.332,.056],[.38,.633,.467,.093],
  [0,.668,.547,.072],[-.561,.641,.548,.047],[-1.166,.512,.419,.009],[-1.78,.392,.347,.016],
  [-2.236,.317,.254,.044],[-2.708,.191,.15,.038],[-3.08,.096,.095,.034],[-3.221,.053,.038,.041]]
 let prev
 for(let j=0;j<spine.length;j++){
  const [z,w,h,cy]=spine[j],ring=[]
  for(let k=0;k<30;k++){
   const a=k*tau/30,l=sin(a),c=l<-.16?cream:l>.59?deep:l>.36&&j%4===1?brass:jade
   ring.push(body.pt(w*cos(a),cy+h*l,z,c,.91+l*.093))
  }
  if(prev)body.band(prev,ring)
  prev=ring
 }
 const mat=m()
 mat.customProgramCacheKey=()=> 'wind-glider-52'
 mat.onBeforeCompile=s=>{
  s.uniforms.rippleTime=clock
  s.vertexShader='uniform float rippleTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float b=smoothstep(.414,4.58,-position.z);
   transformed.x+=.737*b*sin(position.z*1.62+rippleTime*4.927);
   transformed.y+=.182*b*cos(position.z*1.07+rippleTime*3.918);
  `)
 }
 for(const s of [-1,1]){
  head.ell(.412*s,.139,.613,.121,.131,.176,brass,18,12)
  head.ell(.442*s,.151,.657,.112,.104,.139,ink,19,11)
  head.ell(.498*s,.191,.743,.043,.04,.033,0xf2ffff,11,6)
  sweep(head,[[.189*s,.283,.764],[.385*s,.331,.519],[.554*s,.349,.194],[.725*s,.318,-.185]],
   [.042,.066,.059,.008],brass,9,14)
  sweep(head,[[.168*s,.084,.941],[.378*s,.063,.814],[.568*s,-.082,.411],[.545*s,-.148,.312]],
   [.011,.023,.017,.004],ink,8,13)
  for(let i=0;i<2;i++)sweep(head,[[s*.257,.026,.937],[s*.533,-.123,.894],[s*.926,-.246,.409],
   [s*(1.106+.147*i),-.19-.133*i,-.136],[s*(1.617-.236*i),-.261-.221*i,-.871]],
   [.027,.024,.019,.012,.003],cream,7,21)
  for(let i=0;i<3;i++)sweep(head,[[s*.283,.285,.719],[s*.426,.562,.236-i*.167],[s*.329,.529,-.271-i*.274]],
   [.036,.097,.007],i%2?brass:0xa1d3c2,8,9,.52,[1,0,0])
  for(let i=3;i<9;i++){
   const [z,w,h,cy]=spine[i]
   for(let j=0;j<6;j++){
    const a=.289*j-.513,x=s*w*cos(a),y=cy+h*sin(a)
    body.ell(x,y,z+.061*sin(j),.048,.052+r()*.073,.071+r()*.133,i%2&&j%3===1?0xff9749:0xe9ce84,8,6)
   }
  }
  for(let i=0;i<=8;i++){
   const u=i/8,H=s*(.252+u*1.147)
   sweep(body,[[0,.052,-2.876],[.091*s,.045+H*.208,-3.38],[.188*s,.045+H*.571,-3.75-.117*u],
    [.357*s,.045+H*.771,-4.213-.603*u]],
    [.077,.131,.129,.015],i===8?brass:i%2?0x488893:0x6cacac,8,11,.37,[1,0,0])
  }
  const fin=new T.Group(),b=batch()
  fin.position.set(.493*s,.026,-.145);base.add(fin)
  let previous
  for(let i=0;i<=14;i++){
   const u=i/14,w=1.967-1.237*u
   const a=[.064*s,-.117*u,-.592*u],v=[w*.52*s,.081-.31*u,-.112-.95*u],d=[w*s,.361-.52*u,-.517-1.04*u]
   const q=[a,v,d]
   if(previous)for(let j=0;j<2;j++)b.quad(previous[j],q[j],q[j+1],previous[j+1],j?i%2?0x91d3bf:0x7cc0bc:deep)
   previous=q
   sweep(b,q,[.055,.031,.008],i===0?brass:cream,7,7)
  }
  b.attach(fin,m(),'扇鰭骨');fins.push({s,fin})
 }
 for(let j=0;j<9;j++){
  const u=j/8
  sweep(body,[[0,.435-.261*u,-.132-2*u],[0,.791-.316*u,-.686-1.93*u],[0,.877-.507*u,-1.078-1.879*u]],
   [.089,.162,.017],j%3?0x6bac96:brass,8,7,.254,[1,0,0])
 }
 head.attach(base,m(),'墨眼、額斑與銀鬚');body.attach(base,mat,'雙岔尾與長背帆')
 const a=newV(),b=newV(),target=newV()
 return (t,s)=>{
  clock.value=t;location(s,a);location(s+.95,b)
  base.position.copy(a);base.lookAt(b)
  base.rotateZ(.238*sin(.88*t)+.139*cos(.46*t))
  for(const {s,fin} of fins)fin.rotation.z=s*(.193+.415*sin(t*3.749))
  return location(s+.544,target)
 }
}
export function redSpan(scene){
 const root=new T.Group();root.name='紅橋夜航';scene.add(root)
 const glide=glider(root),follow=slips(root)
 let age=0,face=null,pos=newV(),valid=false,seen=false
 const where=p=>p.z>32.4&&p.z<63.9&&Math.abs(p.x-4)<3.94&&p.y>1.5
 return {
  tick(dt,p){
   root.visible=p.z>15&&p.x>-68
   if(!root.visible)return
   if(p.z<74||age>0)age+=dt
   const distance=closing-23.614+age*4.744
   pos=glide(age,distance);follow(age,distance)
   valid=where(p)&&pos.y<29&&hypot(pos.x-p.x,pos.z-p.z)>3.284
  },
  action(p){
   face=null
   if(!where(p)||!valid)return null
   // Look just ahead of its nose. Do not lock the camera to the moving animal.
   const q=location(closing-23.614+(age+.517)*4.744,newV())
   face={yaw:atan2(q.x-p.x,q.z-p.z),pitch:-atan2(q.y-p.y,hypot(q.x-p.x,q.z-p.z))}
   seen=true
   return '紙鳥沿河風追上飛鯉'
  },
  read:p=>where(p)&&valid?{seen,x:pos.x,y:pos.y,z:pos.z}:null,
  subject:()=>face
 }
}
