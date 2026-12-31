// The four supplied views define a flying wing with a narrow pressure lip,
// a single control arch and no cockpit. Forward +Z. One metre per unit.
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {airSurface} from '../art/air-surface89.mjs.js'
const {sin,cos,PI,sqrt,pow,exp,abs,min,max,hypot}=Math
const tau=PI*2,white=0xfff8e9,blue=0xbfced2,slate=0x536477,seal=0x384759,bronze=0xc19d68,hide=0x80432c
export const rest92={y:.284,z:-.142}
export const yoke92=Object.freeze({x:.179,y:.614,z:.316})
const flank=3.279
const exactClamp=t=>max(0,min(1,t))
const fade=t=>{t=exactClamp(t);return t*t*(3-2*t)}
const gaussian=t=>exp(-t*t)
function cloth92(){
 const mat=airSurface(false),compile=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>'ivory-wing92'
 mat.onBeforeCompile=(s,r)=>{
  compile(s,r)
  s.fragmentShader=s.fragmentShader.replace('grain89*.32','grain89*.087')
  .replace('#include <opaque_fragment>',`
   vec3 rim92=normalize(vViewPosition);
   float edge92=1.-clamp(abs(dot(normal,rim92)),0.,1.);
   outgoingLight+=vec3(.037,.078,.131)*edge92*edge92;
   // Retain camber in the sun without changing the rest of the scene.
   vec3 high92=max(vec3(0.),outgoingLight-.551);
   outgoingLight-=high92-high92/(vec3(1.)+high92*2.18);
   #include <opaque_fragment>`)
 }
 return mat
}
// Each skin shares indexed vertices up to the parting line. Upper and lower
// lips join on the same leading edge. Control surfaces have their own caps.
function skin(){
 const pos=[],index=[],rgb=[],colour=new T.Color(),loops=[]
 function surface(n,m,shape,shade,reverse=false,wrap=false){
  const start=pos.length/3
  if(wrap)for(let i=0;i<=n;i++){const a=start+i*(m+1);loops.push([a,a+m])}
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const u=i/n,v=j/m
   pos.push(...shape(u,v))
   const [value,factor]=shade(u,v)
   colour.setHex(value);rgb.push(colour.r*factor,colour.g*factor,colour.b*factor)
   if(!i||!j)continue
   const a=start+i*(m+1)+j,b=a-1,c=a-m-1,d=c-1
   if(reverse)index.push(d,a,b,d,c,a);else index.push(d,b,a,d,a,c)
  }
 }
 function attach(root,mat,name){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index);g.computeVertexNormals()
  const A=new T.Vector3(),B=new T.Vector3(),ns=g.attributes.normal
  for(const [i,j] of loops){
   A.fromBufferAttribute(ns,i).add(B.fromBufferAttribute(ns,j)).normalize()
   ns.setXYZ(i,A.x,A.y,A.z);ns.setXYZ(j,A.x,A.y,A.z)
  }
  const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh
 }
 return {surface,attach}
}
function section(side,u,v,h){
 const tip=fade((u-.687)/.313),cap=sqrt(max(.001,1-((max(0,u-.916))/.084)**2))
 const w=(1.852-.58*u-.48*u*u+.124*tip)*(.125+.875*cap)
 const peak=.939-.39*u-.707*u**3+.046*tip
 // Recess the leading edge into the outer fairing. Keep the root
 // outboard of the duct until the closed bulkhead behind the intake.
 const inset=fade(1-u/.108)
 const z=peak-w*v-(1-cap)*.224-.106*inset*(1-v)**3
 const roll=.077-.047*sin(u*PI)+.089*tip+.125*tip*tip
 const camber=.093*(1-.43*u)*sin(PI*v)
 const thick=(.137-.082*u)*pow(max(0,sin(PI*pow(v,.68))),.59)*(.14+.86*cap)
 return [side*(.186+u*(flank-.186)+.116*inset*fade((z-.41)/.29)),roll+camber+h*(thick+.007)-.05*v,z]
}
function wing(root,side,mat,rail){
 const base=skin(),flap=skin(),u1=.108,u2=.683,hinge=.771
 const P=(u,v,a)=>section(side,u,v,a),V=p=>new T.Vector3(...p)
 const left=V(P(u1,hinge,0)),right=V(P(u2,hinge,0)),axis=right.clone().sub(left).normalize()
 function panel(s,l,r,start,end,n,m){
  const uv=(u,v,h)=>P(l+(r-l)*u,start+(end-start)*v,h)
  for(const h of [1,-1])s.surface(n,m,(u,v)=>uv(u,v,h),
   (u,v)=>[h>0?white:0xe5e5dd,(h>0?.973:.908)+.04*sin(PI*v)-.085*gaussian(u*9)],side*h<0)
  for(const u of [0,1])s.surface(m,2,(v,h)=>uv(u,v,2*h-1),()=>[blue,.794],(u===0)===(side<0))
  for(const v of [0,1])s.surface(n,2,(u,h)=>uv(u,v,2*h-1),()=>[v===0?white:blue,v===0?.97:.772],(v===0)===(side>0))
 }
 panel(base,0,u1,0,1,8,32)
 panel(base,u1,u2,0,hinge,32,25)
 panel(base,u2,1,0,1,33,32)
 panel(flap,u1+.0018,u2-.0018,hinge+.004,1,32,9)
 for(const h of [1,-1]){
  for(const u of [u1,u2]){
   for(let j=0;j<25;j++)rail.beam(P(u,j/25,h),P(u,(j+1)/25,h),.0047,0x879093,5,.0047,false)
  }
  for(let i=0;i<32;i++)rail.beam(P(u1+(u2-u1)*i/32,hinge,h),P(u1+(u2-u1)*(i+1)/32,hinge,h),.0055,slate,6,.0055,false)
 }
 for(const u of [.174,.637]){
  const p=P(u,hinge,-1),q=P(u,hinge+.163,-1)
  rail.beam(p,q,.021,blue,8,.01)
  rail.ell(...p,.027,.034,.12,white,12,7)
 }
 // Fixed tip fence and anti-chafe binding follow the actual airfoil.
 for(let i=0;i<8;i++){
  const a=i/8,b=(i+1)/8
  const crest=t=>{const p=P(u2,.512+.458*t,1);p[1]+=.107*sin(PI*t);return p}
  rail.quad(P(u2,.512+.458*a,1),crest(a),crest(b),P(u2,.512+.458*b,1),white)
  rail.beam(crest(a),crest(b),.008,blue,6)
 }
 base.attach(root,mat,side>0?'左翼・弧翼端':'右翼・弧翼端')
 const tab=flap.attach(root,mat,'隨壓坡偏轉的升降副翼')
 tab.geometry.translate(-left.x,-left.y,-left.z);tab.position.copy(left)
 return (pitch,bank,speed)=>tab.quaternion.setFromAxisAngle(axis,side*max(-.204,min(.204,-pitch*.18+bank*side*.137))*speed)
}
// A continuous split-lip section, recessed cobalt guide and two curved skids.
// Unlike a propeller there is no rotating detail in the throat.
export function ivoryWing92(plane){
 const mat=cloth92(),rig=batch(),cowl=skin(),rim=batch()
 const panels=[-1,1].map(s=>wing(plane,s,mat,rig))
 const stations=[
 [-1.032,.026,.019,.039,0xb6c3c7],[-1,.112,.044,.037,blue],
 [-.817,.259,.112,.063,white],[-.575,.336,.202,.041,white],
 [-.32,.37,.28,-.009,white],[.164,.404,.328,-.048,white],
 [.577,.404,.335,-.066,white],[.829,.361,.286,-.051,white],
 [.975,.342,.243,-.014,white],[1.004,.321,.229,-.01,white],
 [1.011,.295,.213,-.008,0xfdf1d9],[.994,.277,.193,-.01,0xe0c797],
 [.956,.271,.18,-.013,0x867061],[.849,.247,.151,-.032,0x4a4045],
 [.763,.213,.129,-.031,0x242837],[.744,.192,.112,-.033,0x32415c],
 [.77,.148,.092,-.034,0x263762],[.813,.107,.072,-.036,0x355892],
 [.837,.06,.046,-.035,0x476b9f],[.842,0,0,-.034,0x6190bd]]
 function inlet(u,v){
  const [z,w,h,f]=stations[Math.round(u*(stations.length-1))],a=v*tau
  const x=sin(a)*w*(1+.19*cos(a))
  return [x,f+h*cos(a),z-.104*(x/.4)**2*fade((z-.44)/.46)]
 }
 cowl.surface(stations.length-1,52,inlet,(u,v)=>[stations[Math.round(u*(stations.length-1))][4],.91+.083*cos(v*tau)],false,true)
 // A continuous tube keeps the outside of bends sealed in cockpit view.
 function bentPipe(curve,n,m,r,shade){
  const frames=curve.computeFrenetFrames(n,false),spine=curve.getSpacedPoints(n)
  cowl.surface(n,m,(u,v)=>{
   const i=Math.round(u*n),a=v*tau,w=typeof r==='function'?r(u):r
   return spine[i].clone().addScaledVector(frames.normals[i],w*cos(a)).addScaledVector(frames.binormals[i],w*sin(a)).toArray()
  },shade,true,true)
 }
 rim.ell(0,.04,-1.017,.067,.022,.024,blue,9,4)
 const Y=rest92.y,Z=rest92.z,H=Y+yoke92.y,G=Z+yoke92.z
 for(const s of [-1,1]){
  // Small shock-mounted skids and the cradled lower fin.
  const curve=new T.CatmullRomCurve3([[.214,-.196,.573],[.295,-.281,.514],[.338,-.456,.317],[.319,-.515,.087],[.285,-.48,-.062]].map(([x,y,z])=>new T.Vector3(s*x,y,z)))
  bentPipe(curve,22,12,t=>.044-.022*t,()=>[white,.884])
  rig.ell(s*.319,-.51,.124,.031,.017,.124,slate,12,5)
  // Reinforced foot wells and two bent posts on either side of the pilot.
  rig.ell(s*.114,Y-.015,Z+s*.032,.096,.018,.224,blue,18,7)
  for(let j=0;j<6;j++)rig.box(s*.114,Y+.002,Z+s*.032+.042*(j-2.5),.137,.005,.009,0x97a7ad)
  const pts=[[.348,.148,-.533],[.341,.425,-.324],[.277,H-.093,G-.116],[.248,H-.018,G-.038],[.221,H,G],
   [.239,H-.084,G+.125],[.278,.386,.472],[.289,.181,.548]]
  const bar=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(s*x,y,z)))
  bentPipe(bar,64,16,.0196,(u,v)=>[abs(u-.14)<.017||abs(u-.849)<.015?bronze:white,.94+.033*cos(tau*v)])
  for(const j of [0,7])rig.ell(...bar.getPoint(j/7).toArray(),.058,.039,.084,blue,12,7)
  // Grip centreline shared with the IK solver, in the traveller frame.
  const ax=(u,y=0)=>[s*u,H+y,G]
  rig.beam(ax(.128),ax(.234),.0122,hide,16)
  for(const a of [.126,.227])rig.beam(ax(a),ax(a+.009),.016,bronze,13)
  for(let q=0;q<6;q++)rig.beam(ax(.139+q*.013),ax(.143+q*.013),.0125,0x9d603e,9)
 }
 const sling=new T.QuadraticBezierCurve3(new T.Vector3(-.134,H,G),new T.Vector3(0,H-.116,G-.01),new T.Vector3(.134,H,G))
 bentPipe(sling,64,14,(u)=>.013-.00031*cos(tau*15*u),(u,v)=>[hide,.8+.086*sin(tau*(15*u-v))+.062*sin(v*tau)])
 cowl.attach(plane,mat,'進氣唇緣、深罩、彎管與握帶')
 rig.attach(plane,airSurface(false),'承力架、握把與腳踏',true)
 rim.attach(plane,mat,'尾部覆片')
 return (speed,_,pitch,bank)=>{for(const panel of panels)panel(pitch,bank,speed)}
}
