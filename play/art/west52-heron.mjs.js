// The wetland study (V3, plate 17) has a folded S, fine bill and long
// trailing feet. The gull used at the summit keeps its own short-neck rig.
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
const {sin,cos,PI,sqrt,max,min,atan2}=Math, tau=PI*2
const ivory=0xf6f2dc, sliver=0xc9c9bb, ash=0x97a4ad, soot=0x313e4b, gold=0xe4ab46
const dark=0x202832, ink=0x101519, reed=0x9c7944
const throat=12,crown=throat+2,mandible=crown+1,wing=mandible+1,hip=wing+4,count=hip+6
const down=new T.Vector3(0,-1,0),unit=new T.Vector3()
const leg=.319
let source
function pattern(){
 const b=batch(),joint=[],weight=[],opened=[]
 let last=0,marker=0
 // A single palette drives the bill hinge, throat, legs and both wings.
 // The vertex indices of the folded and spread feathers are identical.
 function section(n,end=last){
  for(;marker<b.idx.length;marker++)end=max(end,b.idx[marker]+1)
  for(;last<end;last++){joint.push(n,0,0,0);weight.push(1,0,0,0)}
 }
 let prev
 for(const [z,y,w,h] of [[-.416,-.03,.004,.004],[-.299,.004,.077,.056],[-.169,.024,.131,.118],[0,.006,.149,.153],[.125,.018,.134,.167],[.208,.027,.095,.138],[.259,.057,.039,.072],[.259,.076,.001,.002]]){
  const row=[]
  for(let i=0;i<18;i++){
   const a=tau*i/18,l=sin(a)
   row.push(b.pt(w*cos(a),y+h*l,z,z>.125||l<-.12?ivory:l>.17?ash:sliver,.81+.18*l))
  }
  if(prev)b.band(row,prev)
  prev=row
 }
 for(let i=-4;i<=4;i++){
  const x=i*.018,s=.003*i*i
  b.quad([x,.04,-.19],[x-.023,.032,-.21],[x*1.14-.027,-.041+s,-.441+s],[x*1.14,-.045+s,-.447+s],i%2?0xa9b3be:0x8296a2)
 }
 for(const s of [-1,1]){
  b.ell(s*.062,-.102,-.037,.046,.081,.066,sliver,9,6)
  for(let i=0;i<6;i++){
   const a=.17*i+.04
   b.beam([s*.072*cos(a),.098,.181+.073*sin(a)],[s*(.116-.012*i),-.070-.013*i,.151+.015*i],.0104,i%2?soot:sliver,5,.0008)
  }
 }
 section(0)
 prev=null
 for(let k=0;k<=throat;k++){
  const u=k/throat,r=.046+.036*(1-u)**4+.005*cos(u*tau),row=[]
  for(let j=0;j<16;j++){
   const a=tau*j/16.0,t=sin(a),d=t>0&&Math.abs(cos(a))<.16
   const c=u<.72&&(d&&k%3!==2||j%4===3&&t>.45&&k%3===1)?soot:t<-.43?sliver:ivory
   row.push(b.pt(r*cos(a),.542*u,r*(1.16-.1*u)*t,c,.97-.09*t-.16*(1-u)**2))
  }
  if(prev)b.band(prev,row)
  section(1+k,row.at(-1)+1)
  prev=row
 }
 // Bone 12 and the crown sit on the same point. The head rotates while
 // the last throat vertebra continues the neck tangent.
 b.ell(0,.004,.036,.054,.057,.094,ivory,17,10)
 b.ell(0,-.017,.076,.041,.03,.059,sliver,11,6)
 const segments=[[.079,.036,.011,.014],[.132,.027,.012,.013],[.209,.016,.010,.012],[.278,.008,.006,.009],[.319,.0007,.001,.003]]
 for(const lower of [false,true]){
  prev=null
  for(const [z,w,h,y] of segments){
   const row=[]
   for(let j=0;j<10;j++){
    const a=j*tau/10
    row.push(b.pt(w*cos(a),y+(lower?-h:h)*.87+.89*h*sin(a)-.018,z-(lower?.005:0),
     lower?0xb67a32:j===2||j===3?0xf4ce63:gold,.9+.12*sin(a)))
   }
   if(prev)b.band(row,prev)
   prev=row
  }
  if(!lower)for(const s of [-1,1]){
   b.ell(s*.049,.015,.06,.009,.013,.013,soot,9,5)
   b.ell(s*.052,.016,.061,.008,.0107,.0107,0xe2b648,9,5)
   b.ell(s*.057,.016,.063,.0046,.0073,.0073,ink,8,5)
   b.ell(s*.0613,.019,.065,.0018,.0025,.0025,0xffffff,6,4)
   b.beam([s*.047,.025,.073],[s*.032,.041,-.038],.011,soot,8,.014)
   b.beam([s*.032,.041,-.038],[s*.018,.027,-.118],.014,dark,7,.005)
   b.beam([s*.018,.027,-.118],[s*.027,-.046,-.204],.005,soot,5,.0006)
   b.beam([s*.018,.027,-.105],[s*.006,-.018,-.235],.0041,soot,5,.0005)
   b.beam([s*.026,.001,.134],[s*.022,.002,.157],.0029,reed,5,.0011)
  }
  section(lower?mandible:crown)
 }
 // Three flights of overlapping coverts. A primary ends at an actual
 // feather tip, so the fan has a broken outer edge in silhouette.
 for(const s of [-1,1]){
  const first=wing+(s<0?0:2)
  function point(u,v,c,f,lift){
   const root=max(.001,sin(PI*u)),h=root**.78
   const x=.068+.098*h-.047*u**4+.019*sin(v*PI)+lift
   const y=.079-.164*u**1.6+(.083-.216*v)*h
   const z=.213-.698*u-.034*v
   const i=b.pt(s*x,y,z,c,f)
   opened[i]=[s*(.062+u*.954),.065+.076*root+.036*sin(v*PI)+lift-.066*u**3,.172+.082*root-.183*u**3-(.182+.273*h)*v]
   const bnd=min(1,max(0,(u-.378)/.175))
   joint.push(first,first+1,0,0);weight.push(1-bnd,bnd,0,0);last++
   return i
  }
  let prior
  for(let i=0;i<=18;i++){
   const row=[]
   for(let j=0;j<=5;j++)row.push(point(i*.96/18,j*.137,ash,.916-.114*j/5,0))
   if(prior)b.band(prior,row,false)
   prior=row
  }
  for(let k=0;k<3;k++){
   const n=[14,13,11][k],a=[.006,.01,.022][k],length=[.988,.792,.623][k]
   for(let j=0;j<n;j++){
    const u=a+(j+.5)*(length-a)/n,w=(length-a)/n*.728
    const tint=k===0?(u>.54?(j%2?soot:dark):0x586775):k===1?(j%2?0x788795:0x8899a8):j%2?0xadbbc1:0xa6b1b7
    const start=[.329,.138,.01][k],end=[1,.766,.462][k]-.033*cos(j*5.8)
    const v=start+(end-start)*.78,off=.008+k*.006
    const l=point(max(.001,u-1.3*w),start,tint,.71,off)
    const m=point(min(.995,u+.55*w),start,tint,.9,off)
    const p=point(u-w*.64,v,tint,.84,off)
    const q=point(min(.998,u+w*.94),v,tint,.98,off+.001)
    const top=point(min(1,u+.39*w),end,tint,1.07,off+.004)
    b.idx.push(l,m,p,p,m,q,p,q,top)
   }
  }
 }
 for(const s of [-1,1]){
  const i=hip+(s<0?0:3)
  b.beam([0,0,0],[0,-leg,0],.0158,0x877e63,8,.0105)
  b.ell(0,-leg,0,.015,.019,.015,0x8a683b,8,5)
  section(i)
  b.beam([0,0,0],[0,-leg,0],.0104,reed,8,.0089)
  for(let j=0;j<6;j++)b.beam([0,-leg+.019*j,0],[0,-leg+.019*j+.0031,0],.010,0x6b5538,6,.010,false)
  section(i+1)
  for(const [x,z] of [[0,-.052],[-.055,.086],[.003,.135],[.054,.072]]){
   b.beam([0,.011,0],[x,.002,z],.0072,0xb58e4f,6,.0048)
   b.beam([x,.002,z],[x*1.12,0,z*1.117],.0048,soot,5,.0005)
  }
  section(i+2)
 }
 const geo=b.geometry(),alt=geo.clone(),pa=alt.attributes.position
 opened.forEach((v,i)=>pa.setXYZ(i,...v))
 alt.computeVertexNormals()
 geo.morphAttributes.position=[pa];geo.morphAttributes.normal=[alt.attributes.normal]
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joint,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.858,side:T.DoubleSide})
 return {geo,mat}
}

// Legs are a pair of fixed length links. The visible backwards hinge
// is the hock. The knee is above it, inside the breast plumage.
function reach(bones,i,s,x,y,z){
 const dz=z+.04,dy=y+.076,dx=x-s*.059
 const r=max(.002,Math.hypot(dx,dy,dz)),v=max(.001,Math.hypot(dy,dz))
 const bend=sqrt(max(0,leg*leg-.25*r*r))
 const a=bones[i],b=bones[i+1],f=bones[i+2]
 a.position.set(s*.059,-.076,-.04)
 b.position.set(x-dx*.5,y-dy*.5-bend*dz/v,z-dz*.5+bend*dy/v)
 f.position.set(x,y,z)
 a.quaternion.setFromUnitVectors(down,unit.subVectors(b.position,a.position).normalize())
 b.quaternion.setFromUnitVectors(down,unit.subVectors(f.position,b.position).normalize())
}
export function heron52(parent,size=1){
 const {geo,mat}=source??=pattern()
 const o=new T.SkinnedMesh(geo,mat),bones=Array.from({length:count},()=>new T.Bone())
 o.name='蘆汊白鷺・候潮'
 o.add(...bones)
 o.bind(new T.Skeleton(bones),new T.Matrix4())
 o.scale.setScalar(size);o.receiveShadow=true
 o.boundingSphere=new T.Sphere(new T.Vector3(),1.42)
 parent.add(o)
 const tip=new T.Vector3()
 function pose(b,t){
  const {x,y,z,yaw,fly,scoop,glide}=b
  const q=t*b.rate+b.phase,spread=b.wings,rock=fly*(1-glide)
  o.position.set(x,y,z)
  o.rotation.y=yaw
  o.morphTargetInfluences[0]=spread
  const S=sin(yaw),C=cos(yaw)
  for(let j=0;j<2;j++){
   const s=j*2-1,i=hip+3*j
   const f=b.feet[j],dx=(f.x-x)/size,dz=(f.z-z)/size
   const u=C*dx-S*dz,v=S*dx+C*dz,w=(f.y-y)/size
   // Fold the hock, then stream the pair back rather than dangling
   // their feet under the body throughout an entire circuit.
   reach(bones,i,s,u+(s*.047-u)*fly,w+(-.193-w)*fly,v+(-.647-v)*fly)
   const toe=bones[i+2]
   toe.rotation.set((-f.gZ*cos(f.a)-f.gX*sin(f.a)-.44*f.lift)*(1-fly)+2.76*fly,(f.a-yaw)*(1-fly),(f.gX*cos(f.a)-f.gZ*sin(f.a))*(1-fly),'YXZ')
   const shoulder=bones[wing+2*j],wrist=bones[wing+2*j+1]
   const bend=(.68*sin(q)+.133*sin(q*2))*(1-glide)+.265
   const hand=(.76*sin(q-.91)+.135*sin(2*q-1.82))*(1-glide)+.125
   shoulder.rotation.z=s*bend*spread
   wrist.rotation.z=s*hand*spread
   // Rotate about the wrist on the already raised humerus.
   wrist.position.set(s*.491*(cos(bend*spread)-cos(hand*spread)),.491*(sin(bend*spread)-sin(hand*spread)),0)
  }
  const mood=1-fly
  const a=.048+.11*sin(t*2.1+b.phase)+b.watch*.13
  const pitch=(a+(1.188-a)*scoop)*mood+.121*fly
  const wet=(b.billY-y)/size
  const firstY=.053,firstZ=.183
  const strikeY=wet-.022+.319*sin(pitch)+.014*cos(pitch)
  const up=.496+.031*b.watch+.006*sin(t*2.03+b.phase)
  const depth=up+(strikeY-up)*scoop
  const dy=(depth-firstY)*mood+.106*fly
  const far=sqrt(max(.036,.572**2-(strikeY-firstY)**2))
  const dz=(.109+(far-.109)*scoop)*mood+.271*fly
  // Straighten along a rotating arc instead of interpolating the head
  // directly through the chest halfway through a strike.
  const a0=atan2(.109,up-firstY),a1=atan2(far,strikeY-firstY)
  const rotate=a0+(a1-a0)*scoop
  const d=max(.01,Math.hypot(dy,dz)),length=((up-firstY)+.014+(.572-(up-firstY)-.014)*scoop)*mood+d*fly
  const cy=cos(rotate)*mood+dy/d*fly,sz=sin(rotate)*mood+dz/d*fly
  const amp=(.047*(1-scoop)+.005)*mood+.054*fly
  for(let k=0;k<=throat;k++){
   const u=k/throat,bone=bones[1+k],ds=amp*sin(tau*u)
   const phi=atan2(sz*length+cy*amp*tau*cos(tau*u),cy*length-sz*amp*tau*cos(tau*u))
   bone.rotation.x=phi
   bone.position.set(0,firstY+cy*length*u-sz*ds-.542*u*cos(phi),firstZ+sz*length*u+cy*ds-.542*u*sin(phi))
  }
  const h=bones[crown],jaw=bones[mandible]
  h.position.set(0,firstY+cy*length,firstZ+sz*length)
  h.rotation.set(pitch,(.143*sin(t*1.19+b.phase)+b.glance)*(1-scoop)*mood,.072*cos(t*1.8)*(1-scoop)*mood,'YXZ')
  jaw.position.copy(h.position);jaw.rotation.copy(h.rotation);jaw.rotation.x+=.094*sin(PI*scoop)+.035*rock
  tip.set(0,-.014,.319).applyQuaternion(h.quaternion).add(h.position).multiplyScalar(size).applyQuaternion(o.quaternion).add(o.position)
 }
 return {o,pose,tip}
}
