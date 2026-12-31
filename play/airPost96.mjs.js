// Hand-cut stencils recur on each postal seal in the traveller's journal.
// Nothing solid is added to the path or to a possible old save position.
import * as T from './vendor/three.module.min.js'
import {batch,tau} from './sculpt.mjs.js'
const {sin,cos,abs,PI}=Math
const brass=0xe4ac53,ink=0x392d29,pine=0x8f5334,ivory=0xffedbd
function canopy(q,w,h,d){
 const bell=q.craft==='bell',p=[],uv=[],indices=[],N=80,M=32
 for(let j=0;j<=M;j++){
  const b=PI*j/M,r=sin(b)*(bell?1+.25*cos(b):1)
  for(let i=0;i<=N;i++){
   const a=tau*(i/N-.25),k=r*(1-.027*cos(16*a))
   p.push(k*w*cos(a),h*cos(b),k*d*sin(a))
   uv.push(i/N,j/M)
   const n=p.length/3-1
   if(i&&j)indices.push(n-N-2,n-N-1,n,n-N-2,n,n-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
 // The geometric seam on the tail shares a position but not a texture coordinate.
 const normal=g.attributes.normal
 for(let j=0;j<=M;j++){
  const a=(N+1)*j,b=a+N
  const v=new T.Vector3().fromBufferAttribute(normal,a).add(new T.Vector3().fromBufferAttribute(normal,b)).normalize()
  normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z)
 }
 const m=new T.MeshStandardMaterial({roughness:.88,color:q.dye})
 if(typeof document!=='undefined'){
  const cv=document.createElement('canvas');cv.width=512;cv.height=256
  const c=cv.getContext('2d')
  c.fillStyle=q.dye;c.fillRect(0,0,512,256)
  for(let i=0;i<16;i++){
   c.fillStyle=i%2?'#511f1814':'#fff1cb18';c.fillRect(i*32,0,32,256)
   c.fillStyle='#381e224d';c.fillRect(i*32,0,1,256)
   c.fillStyle='#ffebbd80';c.fillRect(i*32+1,0,1,256)
   c.fillStyle=q.trim;c.beginPath();c.moveTo(i*32,190)
   c.lineTo(i*32+16,201);c.lineTo(i*32+32,190);c.lineTo(i*32+32,208);c.lineTo(i*32,208);c.fill()
  }
  for(const y of [0,203]){
   c.fillStyle=q.trim;c.fillRect(0,y,512,52)
   c.fillStyle='#fff0bd';c.fillRect(0,y?208:44,512,4)
  }
  for(const x of [128,384]){
   c.save();c.translate(x,bell?118:128);c.scale(h/d,1)
   for(const [r,color] of [[54,'#f9d58a'],[51,q.dye],[47,'#fff0bf']]){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,tau);c.fill()
   }
   c.scale(2.53,2.53);c.translate(-16,-16)
   c.lineWidth=1.9;c.lineJoin='round';c.lineCap='round';c.strokeStyle=q.dye;c.stroke(new Path2D(q.seal))
   c.restore()
  }
  for(let y=1;y<256;y+=3){c.fillStyle='#491f1410';c.fillRect(0,y,512,1)}
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=2
  m.map=tex;m.color.setHex(0xffffff)
 }
 const mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=true;return mesh
}
const ring=(a,y,r)=>[r*cos(a),y,r*sin(a)]
function lantern(b,lights,q){
 // Hanging paper lantern with an open bamboo skirt, a little wind harp
 // or a cradle of leaves. Every pendant starts at a hoop joint.
 const flower=q.id==='poppy',flute=q.id==='reed',leaf=q.id==='fern'
 for(let j=0;j<12;j++){
  const a=j*tau/12,k=a+tau/12
  b.beam(ring(a,2.14,1.44),ring(a,.68,1.05),.027,ivory)
  b.beam(ring(a,.68,1.05),ring(k,.68,1.05),.057,brass)
  b.beam(ring(a,.68,1.05),ring(a,.17,.89),.036,pine)
  b.beam(ring(a,.17,.89),ring(k,.17,.89),.041,brass)
  b.quad(ring(a,.68,1.05),ring(k,.68,1.05),ring(k,.17,.89),ring(a,.17,.89),j%2?q.trim:q.dye)
  if(flower||leaf){
   const tip=ring(a,leaf?1.42:.91,leaf?2.21:1.93),mid=ring(a,.96,1.69),end=ring(a,.23,.9)
   for(const s of [-1,1]){
    const side=ring(a+s*.235,.76,1.48)
    b.quad(end,side,tip,mid,s<0?q.trim:leaf?0x467f4e:0xd44460)
   }
   b.beam(end,mid,.016,ivory);b.beam(mid,tip,.014,ivory)
  }
  if(j%2)continue
  const h=(flute?1.35:1)+.55*sin(a*2)
  b.beam(ring(a,.2,.89),ring(a,-.24,.89),.017,ink)
  b.beam(ring(a,-.23,.89),ring(a,-h,.89),flute?.098:.035,flute?0xdaac66:brass,9)
  lights.ell(...ring(a,-h,.89),.1,.15,.1,ivory)
 }
 lights.ell(0,1.16,0,.47,.66,.47,0xffae47,16,9)
 b.beam([0,.1,0],[0,1.95,0],.073,ink)
 b.beam([0,.03,0],[0,.2,0],.91,brass,16)
}
function courier(b,lights,q){
 // Longitudinal keels and overlapping gunwales are bent around the same ribs.
 const boat=q.craft==='boat',length=boat?3.2:2.17,beam=boat?1.05:.68
 for(const s of [-1,1]){
  let prev
  for(let j=0;j<=14;j++){
   const u=j/7-1,r=beam*(1-u*u),t=abs(u)**3
   const rib=[0,.52,.83,1].map((w,k)=>[s*w*r,.34*t-.68+k*.25,u*length])
   if(prev){
    for(let k=1;k<4;k++)b.quad(prev[k-1],prev[k],rib[k],rib[k-1],[0,ink,pine,q.dye][k])
    b.beam(prev[3],rib[3],.058,brass)
   }
   prev=rib
  }
  for(const dir of [-1,1]){
   const z=dir*length*.49
   b.beam([s*.73*beam,.1,z],[s*(boat?1.63:.98),1.8,z],.035,ivory)
   b.beam([s*.73*beam,.11,z],[s*(boat?.78:.11),1.8,z],.03,pine)
  }
 }
 b.box(0,.086,0,beam*1.37,.089,length,0xb98250)
 if(boat){
  b.box(0,.59,-.26,1.35,1.06,1.95,0x542e27)
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const z=-.87+.61*j
    b.box(s*.68,.72,z,.06,.58,.52,brass)
    lights.box(s*.716,.72,z,.04,.46,.4,0xffc469)
    b.box(s*.75,.72,z,.04,.49,.032,pine)
   }
   b.quad([0,1.48,-1.52],[s*.92,1.08,-1.52],[s*.92,1.08,1],[0,1.48,1],q.dye)
   b.beam([s*.92,1.08,-1.52],[s*.92,1.08,1],.055,brass)
  }
  b.beam([0,1.48,-1.52],[0,1.48,1],.067,brass)
  if(q.id==='copper'){
   for(const s of [-1,1]){
    b.beam([s*.53,.91,-.89],[s*.53,2.04,-.89],.17,ink,12)
    b.beam([s*.53,1.92,-.89],[s*.53,2.09,-.89],.22,brass,12)
   }
  }else if(q.id==='lamp'){
   b.beam([0,.22,1.88],[0,1.22,1.88],.43,ivory,12,.28)
   b.beam([0,.59,1.88],[0,.82,1.88],.39,q.dye,12,.36)
   lights.beam([0,1.22,1.88],[0,1.72,1.88],.28,ivory,12)
   b.beam([0,1.72,1.88],[0,2.11,1.88],.42,q.dye,12,.04)
  }else{
   const shells=q.id==='shell'
   for(let j=0;j<7;j++){
    const a=tau*j/7
    b.ell(.36*cos(a),.32+.1*sin(a),1.48+.36*sin(a),.2,.32,.25,shells?0xf4a483:0x4f8f8c,8,5,-a)
   }
   b.beam([0,.21,2.75],[0,1.57,2.75],.051,pine)
   b.quad([0,1.57,2.75],[0,1.21,2.75],[.41,1.23,2.2],[.47,1.53,2.02],q.trim)
  }
 }else{
  for(const s of [-1,1]){
   // A pair of swept, tensioned wings with rib caps and a forked tail.
   const aft=q.id==='wing'?1.48:q.id==='grain'?.56:.94
   const pt=(u,v)=>[s*(.45+u*4.03),.54+u*u*.78+.13*sin(v*PI),.93-u*u*aft-v*(1.78-u*u*1.25)]
   for(let j=0;j<9;j++){
    const u=j/9,v=(j+1)/9
    for(const t of [0,.5])b.quad(pt(u,t),pt(v,t),pt(v,t+.5),pt(u,t+.5),j>6?q.dye:j===6?q.trim:ivory)
    b.beam(pt(u,0),pt(v,0),.041,brass)
    b.beam(pt(u,0),pt(u,.5),.021,pine);b.beam(pt(u,.5),pt(u,1),.021,pine)
   }
   b.beam([0,-.35,0],pt(.66,.5),.048,pine)
   b.beam([0,-.22,-1.12],[s*.7,1.52,-3.73],.043,pine)
   b.quad([0,-.19,-1.26],[s*.67,1.5,-3.72],[s*1.4,1.24,-4.26],[s*.54,.48,-1.88],q.dye)
  }
  b.ell(0,.25,.12,.61,.62,.84,0x21505b,16,8)
  b.beam([0,.24,-.81],[0,.24,.99],.056,brass)
  lights.ell(0,.2,1.55,.21,.21,.25,ivory)
 }
}
// The response is local to each craft. One stamped paper envelope wheels
// under its keel among petals, snow crystals, seed husks or floating lights.
export function airPost(q){
 const root=new T.Group(),b=batch(),lights=batch(),vanes=batch(),flutter=batch()
 root.name='post96.'+q.id
 const bell=q.craft==='bell',boat=q.craft==='boat'
 const skin=canopy(q,...(boat?[1.16,1.4,3.45]:bell?[2.44,2.97,2.44]:[1.74,1.51,3.37]))
 skin.position.set(boat?-1.38:0,bell?4.25:2.72,0)
 root.add(skin)
 if(boat){const twin=skin.clone();twin.position.x=1.38;root.add(twin)}
 if(bell)lantern(b,lights,q)
 else courier(b,lights,q)
 const top=skin.position.y+(bell?2.86:boat?1.31:1.43)
 for(const x of boat?[-1.38,1.38]:[0]){
  b.beam([x,top,0],[x,top+.23,0],.27,brass,14,.11)
  b.beam([x,top+.2,0],[x,top+.55,0],.044,ink)
  lights.ell(x,top+.54,0,.143,.18,.143,ivory)
 }
 const paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68})
 const lit=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffbe68,emissiveIntensity:.25,side:T.DoubleSide})
 b.attach(root,paint,'frame96',true);lights.attach(root,lit,'lamp96')
 const spinner=new T.Group()
 if(bell)spinner.position.set(0,1.26,0)
 else spinner.position.set(0,.31,boat?-3.47:-2.5)
 if(!bell){
  const mount=batch()
  mount.beam([0,.04,boat?-2.51:-1.84],[0,.31,spinner.position.z],.1,brass,10)
  mount.attach(root,paint,'shaft96')
 }
 for(let i=0;i<(bell?6:3);i++){
  const a=tau*i/(bell?6:3)
  if(bell){
   const pt=(r,t,h)=>[r*cos(a+t),h,r*sin(a+t)]
   vanes.beam([0,0,0],pt(1.62,0,0),.017,brass)
   vanes.quad(pt(1.35,-.16,.11),pt(1.79,0,.11),pt(1.98,.26,-.32),pt(1.41,.2,-.19),i%2?ivory:q.trim)
  }else{
   const pt=(r,t,z)=>[r*cos(a+t),r*sin(a+t),z]
   vanes.quad(pt(.04,-.21,.034),pt(1.04,-.1,.091),pt(1.11,.17,-.04),pt(.04,.41,-.021),pine)
   vanes.quad(pt(1.04,-.1,.091),pt(1.17,-.1,.093),pt(1.2,.17,-.04),pt(1.11,.17,-.04),q.trim)
  }
 }
 vanes.ell(0,0,0,.18,.18,.18,brass)
 vanes.attach(spinner,paint,'vanes96');root.add(spinner)
 flutter.box(0,0,0,1.29,.82,.042,ivory)
 for(const s of [-1,1]){
  flutter.beam([-.645,.39,s*.025],[0,-.069,s*.037],.022,pine)
  flutter.beam([.645,.39,s*.025],[0,-.069,s*.037],.022,pine)
  flutter.ell(0,-.066,s*.05,.11,.11,.038,0xb83725)
 }
 const mail=flutter.attach(root,paint,'mail96')
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial({emissive:0x392616}),24)
 dust.frustumCulled=false;root.add(dust)
 const tmp=new T.Object3D(),snow=q.id==='snow',arc=q.id==='moon'||q.id==='sun'
 const petals=q.id==='poppy'||q.id==='fern'||q.id==='grain'||q.id==='reed'
 const dustColor=[q.dye,ivory,q.trim]
 for(let i=0;i<dust.count;i++)dust.setColorAt(i,new T.Color(dustColor[i%3]))
 function animate(t,u,still,night){
  const flash=u<1?sin(PI*u):0
  lit.emissiveIntensity=.17+night*.66+flash*.59
  spinner.rotation[bell?'y':'z']=still?0:t*(bell?1.31:6.17)
  mail.visible=u<1;dust.visible=u<1&&!still
  if(!mail.visible)return
  const k=still?.5:u
  mail.position.set(2.53*sin(k*tau),-1.52-1.92*sin(PI*k),1.71*cos(k*tau))
  mail.rotation.set(.19,-1.31-k*tau,.31*sin(k*11))
  mail.scale.setScalar(still?1:Math.min(1,u*11,(1-u)*9))
  if(!dust.visible)return
  for(let i=0;i<dust.count;i++){
   const a=i*2.4+k*(snow?1:4),r=flash*(2.21+(i%5)*.52)
   tmp.position.set(r*cos(a),arc?-1.5+r*.61*sin(a):-.84-k*4.28+.82*cos(3*a),arc?-.16:r*sin(a))
   const s=flash*(.058+i%3*.038)
   tmp.scale.set(s*(petals?1.67:1),s*(snow?.4:.8),s*.48)
   tmp.rotation.set(a,k*14+i,a*2)
   tmp.updateMatrix();dust.setMatrixAt(i,tmp.matrix)
  }
  dust.instanceMatrix.needsUpdate=true
 }
 return {root,animate}
}

