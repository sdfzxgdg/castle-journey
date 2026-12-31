import {wakeRoom,followCurrent} from './keel52.mjs.js'
import {medusae} from './moon-jellies.mjs.js'
import {portrait,coat52} from './sea-portrait.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,sin,cos,tau,PI,hypot,min,max,abs,clamp01} from '../sculpt.mjs.js'
import {response} from '../echo-sea.mjs.js'
import {height} from '../atlas.mjs.js'
// All lengths in metres. Samples run from caudal peduncle towards the nose.
// An interpolated girth profile gives each species its own continuous skin.
function skin(b,rows,back,belly,detail=24){
 let last
 for(let j=0;j<=(rows.length-1)*4;j++){
  const k=min(rows.length-2,Math.floor(j/4)),t=j/4-k
  const [z,y,w,h]=rows[k].map((a,i)=>{
   const m=rows[max(0,k-1)][i],p=rows[k+1][i],q=rows[min(rows.length-1,k+2)][i]
   return a+.5*t*(p-m+t*(2*m-5*a+4*p-q+t*(3*(a-p)+q-m)))
  })
  const ring=[]
  for(let i=0;i<detail;i++){
   const a=i*tau/detail,v=sin(a)
   ring.push(b.pt(w*cos(a),y+h*v,z,v<-.25?belly:back,.88+.16*v+.043*sin(5.4*a+j*1.33)))
  }
  if(last)b.band(ring,last)
  last=ring
 }
}
function foil(b,root,mid,end,w,c){
 let tail
 for(let i=0;i<=14;i++){
  const u=i/14,s=1-u,t=sin(PI*(.04+.96*u))**.68
  const [x,y,z]=root.map((a,k)=>a*s*s+2*mid[k]*s*u+end[k]*u*u)
  const row=[]
  for(let j=0;j<12;j++){
   const a=tau*j/12
   row.push(b.pt(x,y+sin(a)*.17*w*t,z+w*cos(a)*t,c,.78+.2*sin(a)))
  }
  if(tail)b.band(row,tail)
  tail=row
 }
}
function eye(b,s,x,y,z,r){
 const P=(u,v,h)=>[s*(x-.58*u+.815*h),y+v,z+.815*u+.58*h]
 // Sloped orbital bone, dark limbus, small amber iris and wet pupil.
 // Ring and brow share the cheek tangent rather than two floating balls.
 let prev
 for(const [w,d,c] of [[1.52,-.019,0x374556],[1.33,.013,0x697377],[1.07,.024,0x586269],
   [.98,.013,0x1f252b],[.84,.032,0xb9873b],[.68,.037,0xcfaa65],[.551,.051,0x131b23],[.004,.068,0x10131b]]){
  const row=[]
  for(let i=0;i<18;i++){
   const a=tau*i/18,l=r*cos(a)*w,h=r*.842*sin(a)*w
   row.push(b.pt(...P(l,h,d),c,.87+.22*cos(a)*cos(a)-.24*sin(a)))
  }
  if(prev)b.band(prev,row)
  prev=row
 }
 b.ell(...P(.014,.019,.069),.009,.011,.012,0xeeffff,7,4)
}
function scute(b,sections,s,j){
 const z=.816-.611*j,h=.389-.026*j,w=.318-.013*j
 const p=(u,v,r)=>{
  const a=z+w*u,d=.111+h*v
  let i=1
  while(i<sections.length-1&&sections[i][0]<a)i++
  const A=sections[i-1],B=sections[i],t=(a-A[0])/(B[0]-A[0])
  const y=A[1]+t*(B[1]-A[1]),H=A[3]+t*(B[3]-A[3]),R=A[2]+t*(B[2]-A[2])
  return [s*(R*Math.sqrt(max(.11,1-((d-y)/H)**2))+r),d,a]
 }
 const outline=[[-1.09,.17],[-.74,.69],[-.34,1.035],[.16,.81],[.91,.062],[.79,-.407],[.08,-.781],[-.53,-.699],[-.937,-.28]]
 let prev
 for(const [k,m,c] of [[1,-.026,0x222e39],[.916,.053,0x645739],[.813,.081,0x8e845e],[.637,.071,0x766b4f],[.048,.096,0x68614c]]){
  const row=[]
  for(const [u,v] of outline)row.push(b.pt(...p(k*u,k*v,m),c,.796+.189*v+.091*u))
  if(prev)b.band(row,prev)
  prev=row
 }
}
export function ancient(){
 const b=batch(),slate=0x425364,bone=0x878874,rust=0x91493c
 // Wide, heavy cheek plates and a blunt, low mouth. The four folded
 // flank shields sit between the branchial cover and a narrow peduncle.
 const sections=[[-2.83,.017,.095,.11],[-2.57,.034,.213,.315],[-2.14,.061,.366,.432],
 [-1.52,.084,.51,.627],[-.86,.073,.677,.763],[.15,.024,.739,.906],
 [.89,.023,.805,.885],[1.54,.023,.789,.789],[2.09,-.011,.717,.671],
 [2.51,-.053,.502,.48],[2.772,-.093,.377,.293],[2.94,-.124,.124,.114],
 [2.968,-.137,.012,.014]]
 skin(b,sections,slate,bone,29)
 function fan(org,edge,n){
  let old
  for(let i=0;i<=n;i++){
   const t=i/n,k=.52-.46*cos(t*PI)
   const A=org(k),B=edge(k)
   const strips=[]
   for(let j=0;j<=6;j++){
    const u=j/6,p=A.map((v,l)=>v+(B[l]-v)*u)
    const f=(i%2?.97:.66)+.21*u
    strips.push(b.pt(p[0]+.021*u*sin(t*PI*15),p[1],p[2],j>5?0xc26a4f:rust,f))
   }
   if(old)b.band(old,strips,false);old=strips
   if(i%3===1)b.beam(A,B,.0125,0xcb8261,4,.007)
  }
 }
 fan(k=>[0,-.33+.66*k,-2.34-.033*cos(k*4)],
  k=>[.013*sin(k*5),-.927+1.891*k,-3.371-.186*sin(k*PI)+.047*cos(33*k)],26)
 for(const [a,d,h] of [[1.01,-.65,.89],[-.73,-2.21,.68]]){
  const base=t=>[0,h*(1-.23*t),a+t*(d-a)]
  fan(base,t=>[0,base(t)[1]+(.61+.061*cos(22*t))*sin(t*PI)**.77,d+(a-d)*(1-t)**1.83],19)
 }
 for(const s of [-1,1]){
  // Articulated cheek rim, operculum and lower throat folds.
  b.ell(s*.681,.079,1.66,.17,.579,.532,0x3e5065,16,8,-s*.17)
  b.ell(s*.642,.064,1.85,.184,.496,.502,0x677582,15,9,-s*.28)
  b.ell(s*.622,-.06,2.06,.149,.405,.357,0x4c626b,12,7)
  eye(b,s,.498,.151,2.414,.099)
  for(let j=0;j<4;j++)scute(b,sections,s,j)
  let last
  for(let j=0;j<11;j++){
   const k=j/10,p=[s*(.014+k*.531),-.147-.13*k+.045*sin(k*4),2.967-.52*k*k]
   if(last)b.beam(last,p,.03,0x1f2129,6,.027)
   last=p
  }
  for(let k=0;k<3;k++)b.beam([s*.49,-.25-k*.068,2.469],[s*.61,-.44-k*.072,1.68],.047,0x938f74,6,.033)
  for(const [z,y,w,length] of [[.991,-.249,1.13,1.113],[-1.051,-.29,.81,.91]]){
   const root=[s*(w*.61),y,z],mid=[s*w*1.083,y-.17,z-.12],end=[s*w*1.416,y-.967,z-length]
   b.ell(...root,.179,.211,.23,0x485671,12,7)
   foil(b,root,mid,end,.317,0x864f49)
   for(let j=-3;j<=3;j++){
    const v=j*.235
    let last
    for(let k=0;k<=11;k++){
     const u=k/11,L=1-u,r=.317*sin(PI*(.04+.96*u))**.68
     const p=root.map((a,i)=>a*L*L+2*mid[i]*u*L+end[i]*u*u)
     p[1]+=.182*r*Math.sqrt(1-v*v)
     p[2]+=r*v
     if(last)b.beam(last,p,.011-.007*u,0xbb745c,4,.01-.007*u,false)
     last=p
    }
   }
  }
 }
 b.ell(0,-.235,2.781,.344,.12,.225,0x8b8a6d,16,7)
 return b
}
export function flex(kind,time){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide})
 const masked=kind===1&&!!portrait('Turtle')?.attributes?.flipper52
 m.customProgramCacheKey=()=>'pelagic52'+kind+(masked?'paddles':'')
 m.onBeforeCompile=s=>{
  s.uniforms.swimTime=time
  s.vertexShader=(masked?'attribute float flipper52;':'')+'varying vec3 rest47;varying vec3 glintWorld;uniform float swimTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   rest47=position;
   float a46=swimTime;
   ${kind===0?`
   float tail47=smoothstep(.22,8.72,-position.z);
   float t47=a46*1.27+position.z*.34;
   float air52=smoothstep(-5.91,-1.68,modelMatrix[3].y);
   transformed.y+=tail47*(1.89*(1.-.63*air52)*sin(t47)-.92*air52);
   transformed.z+=tail47*.22*sin(t47)*sin(t47);
   float fin47=smoothstep(1.54,4.47,abs(position.x))*(1.-smoothstep(3.2,5.1,-position.z));
   transformed.y+=fin47*(.84*cos(a46*.84)-.24*sin(position.x*.85));
   transformed.x+=sign(position.x)*fin47*.067*sin(a46*.91);
   `:kind===1?`
   float blade52=${masked?'(1.-step(.2,abs(flipper52-1.)))':'smoothstep(.793,1.01,abs(position.x))'};
   float wing47=blade52*smoothstep(.712,1.8,abs(position.x))*(1.-smoothstep(.41,.84,-position.z));
   float phase47=a46*2.147-.77*abs(position.x)+position.z*.16;
   float press=.67*sin(phase47)-.15*cos(phase47*2.);
   float side47=sign(position.x),span47=blade52*max(0.,abs(position.x)-.61);
   transformed.y+=sin(press)*span47;
   transformed.x+=side47*span47*(cos(press)-1.);
   transformed.z+=wing47*.333*cos(phase47);
   float rear52=${masked?'(1.-step(.2,abs(flipper52-2.)))*':''}smoothstep(.33,.762,abs(position.x))*smoothstep(.66,.949,-position.z);
   transformed.y+=rear52*.119*sin(a46*1.43+side47);
   transformed.z+=rear52*.081*cos(a46*1.43+side47);
   transformed.y+=${masked?'step(2.8,flipper52)*':''}smoothstep(1.02,1.48,position.z)*.058*sin(a46*.93);
   `:kind===2?`
   float pump47=smoothstep(.31,3.58,-position.z);
   float breath52=smoothstep(2.21,2.891,position.z)*(1.-smoothstep(-.235,-.084,position.y));
   transformed.y-=breath52*.054*(1.+sin(a46*1.994));
   transformed.x+=sign(position.x)*.037*(1.-smoothstep(.06,.41,abs(1.748-position.z)))*sin(a46*1.994);
   transformed.x+=pump47*1.22*sin(a46*2.41+position.z*1.23);
   transformed.z+=pump47*.14*sin(a46*4.81+.65*position.z);
   transformed.y+=smoothstep(.91,1.82,abs(position.x))*.22*cos(a46*2.39);`:kind===4?`
   float span47=smoothstep(1.46,10.21,abs(position.x));
   float stroke47=sin(a46-span47*1.84+position.z*.23);
   transformed.y+=span47*3.27*stroke47;
   transformed.x+=smoothstep(3.,12.,-position.z)*1.22*sin(a46*.72+.62*position.z);
   transformed.x-=sign(position.x)*span47*stroke47*stroke47*.54;
   `:`
   float kick47=a46*7.61+position.z*4.15+instanceMatrix[3].x*.68+instanceMatrix[3].z*.33;
   transformed.x+=smoothstep(-.29,1.06,-position.z)*.361*sin(kick47);
   transformed.z+=smoothstep(.51,1.05,-position.z)*.073*abs(sin(kick47));`}
   vec4 ph47=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    ph47=instanceMatrix*ph47;
   #endif
   glintWorld=(modelMatrix*ph47).xyz;
   `)
  s.fragmentShader='varying vec3 rest47;varying vec3 glintWorld;uniform float swimTime;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(length(vViewPosition)<.17)discard;
    vec3 q47=rest47;
    vec2 ca47=glintWorld.xz*1.32+glintWorld.y*vec2(.41,.56)+vec2(.31,.23)*swimTime;
    ca47+=.78*cos(ca47.yx+swimTime*.264);
    float ridge47=abs(sin(ca47.y)+cos(ca47.x)+.48*cos(-.76*ca47.x+1.14*ca47.y));
    float light47=1.-smoothstep(.019,.269,ridge47);
    float freckle47=sin(q47.z*26.+4.*sin(q47.x*13.2+4.8*q47.y))*sin(q47.x*41.-q47.y*19.);
    float pearl47=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.04);
    float skin47=smoothstep(.016,.09,diffuseColor.g);
    float close52=1.-smoothstep(6.25,24.,length(vViewPosition));
    diffuseColor.rgb*=1.+skin47*(.103*freckle47*close52+.25*light47);
    roughnessFactor=.265+.261*skin47+.056*freckle47;
    ${coat52[kind]}
    vec3 bent52=cross(dFdx(vViewPosition),dFdy(vViewPosition));
    bent52*=inversesqrt(max(dot(bent52,bent52),.00000000001));
    normal=normalize(mix(normal,bent52*sign(dot(normal,bent52)),.317));
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.167,.214,.223)+vec3(.32,.49,.48)*pearl47+light47*vec3(.21,.36,.327));
   `)
 }
 return m
}
export function shoals(root,time,n){
 const inst=new T.InstancedMesh(portrait('Mackerel'),flex(3,time),n)
 // Cool silver flanks, a few warm glints. Avoid the old four-colour
 // cycle marching along the school. A fixed index keeps each fish stable.
 const pearl=new T.Color()
 for(let i=0;i<n;i++){
  const tint=.5+.5*sin(2.4*i+.31*sin(.62*i)),gloss=1.18+.14*cos(4.16*i)
  inst.setColorAt(i,pearl.setRGB(.76+.21*tint,.952+.03*tint,1-.18*tint).multiplyScalar(gloss))
 }
 inst.frustumCulled=false;root.add(inst);return inst
}
// Keep the supplied detailed mesh close. A distant fish uses the same
// mass distribution, silver back and forked tail at a fraction of the
// vertex cost. Each range is one draw with the original motion shader.
let silvery
function glint(){
 if(silvery)return silvery
 const b=batch()
 // Match the finished portrait's tail stock, high shoulder and narrow
 // jaw. A 30% taller tail used to pop into view at the range boundary.
 const rows=[[-.946,.011,.041],[-.529,.068,.084],[-.20,.126,.17],
  [.104,.156,.195],[.431,.133,.164],[.736,.043,.008]]
 let prev
 for(const [z,r,h] of rows){
  const points=[]
  for(let j=0;j<6;j++){
   const a=tau*j/6,t=sin(a)
   points.push(b.pt(cos(a)*r,(z<-.2?.003:.019)+t*h*1.1547,z,
    t>.32?0x235e72:t<-.32?0xccefed:0xa4bab0,.94+.046*cos(a*3)))
  }
  if(prev)b.band(points,prev)
  prev=points
 }
 for(const s of [-1,1]){
  b.quad([0,s*.035,-.909],[.011,s*.301,-1.214],[0,s*.102,-1.066],[0,0,-.943],0xefb353)
  b.quad([s*.093,-.075,.291],[s*.32,-.157,-.169],[s*.21,-.124,-.249],[s*.134,-.042,.06],0x8eafa1)
  b.quad([s*.055,-.105,.239],[s*.147,-.293,.07],[s*.104,-.19,.092],[s*.05,-.132,.108],0xb29c5b)
 }
 for(let j=1;j<5;j++)b.idx.push(prev[0],prev[j],prev[j+1])
 b.quad([0,.14,.098],[0,.281,-.072],[0,.209,-.124],[0,.138,-.144],0x486769)
 silvery=b.geometry();return silvery
}
export function shoalRange(root,near){
 const water=wakeRoom(near.count),court=root.position.x===8040&&root.position.z===4690
 const count=near.count,far=new T.InstancedMesh(glint(),near.material,count)
 const detailed=new Uint8Array(count)
 const bank=near.instanceColor?.array.slice(),a=near.instanceMatrix.array,f=far.instanceMatrix.array
 if(bank)far.setColorAt(0,new T.Color(0xffffff))
 const colors=far.instanceColor?.array
 far.name='潮中的銀背';far.frustumCulled=false;far.visible=false;root.add(far)
 return (p,visible=true,quality=true)=>{
  near.visible=far.visible=false
  if(!visible)return
  const x=p.x-root.position.x,z=p.z-root.position.z,y=p.y-root.position.y
  const steer=water.track(p,root.userData.seaHeading52??root.parent?.userData.seaHeading52)
  const limit=quality?16:10
  let high=0,low=0
  for(let i=0;i<count;i++){
   const j=i*16
   if(court)followCurrent(a,j)
   const d2=(a[j+12]-x)**2+(a[j+13]-y)**2+(a[j+14]-z)**2
   if(d2>(quality?136:96)**2){detailed[i]=0;continue}
   if(steer&&d2<24*24){
    const scale=hypot(a[j+8],a[j+9],a[j+10])
    const sy=a[j+13]+root.position.y
    const y=water.level(i,a[j+12]+root.position.x,sy,a[j+14]+root.position.z,1.08*scale,1.11*scale,1.11*scale)
    a[j+13]=y-root.position.y
    water.turn(i,a,j,abs(y-sy)>.009)
   }
   // Keep a swimmer on the far mesh until it is clearly over the line.
   // Key by simulation index, never by the compacted draw order.
   const radius=detailed[i]?limit:limit-.72
   const close=d2<radius*radius,store=close?a:f,c=close?near.instanceColor?.array:colors
   detailed[i]=close?1:0
   const index=close?high++:low++
   if(!close||index!==i)for(let k=0;k<16;k++)store[index*16+k]=a[j+k]
   if(bank)for(let k=0;k<3;k++)c[index*3+k]=bank[i*3+k]
  }
  for(const o of [near,far]){
   o.count=o===near?high:low;o.visible=o.count>0
   if(o.visible){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
  }
 }
}
// A rotation of sardine-sized swimmers feeds by the first rock shelf.
// The two ranges share geometry with the deep shoals and grow more
// compact as a ship passes, leaving a clear lane through the middle.
export function coastalShoals(root,time){
 const n=56,small=shoals(root,time,n),silver=shoalRange(root,small),node=new T.Object3D()
 small.name='灣口銀鯖'
 const groups=[[8345.25,4225.5,9.51,8.89],[8040,4500.3,15.37,7.78]]
 return (t,p,quality)=>{
  let seen=false
  for(let j=0;j<groups.length;j++){
   const [x,z,R,D]=groups[j]
   if(hypot(x-p.x,z-p.z)>97||p.y>39||p.y< -32)continue
   seen=true
   const turn=t*.247+j*2.38
   for(let i=0;i<n;i++){
    const phase=turn+i*.016+sin(i*.977)*.064,side=cos(i*2.478),head=sin(i*1.23)
    let X=x+(R+3.27*side)*sin(phase),Z=z+(D+2.82*head)*cos(phase)
    let y=-1.64-.81*sin(.64*t+.29*i)-.57*side
    const dx=X-p.x,dz=Z-p.z
    const a=clamp01(1-hypot(dx,dz,p.y-y)/12)
    const s=a*a*(3-2*a)
    // A rising back never resets the fish to the centre of the shoal.
    // If a sidestep meets the bank, shorten only that sidestep.
    const u=4.89*s*Math.tanh(dx+.75*side),v=2.56*s*Math.tanh(dz+.63*head)
    let k=1
    if(s>0&&height(X+u,Z+v)>-.82){
     let lo=0,hi=1
     for(let q=0;q<7;q++){
      const m=(lo+hi)*.5
      if(height(X+m*u,Z+m*v)<-.82)lo=m;else hi=m
     }
     k=lo
    }
    X+=u*k;Z+=v*k
    y=max(height(X,Z)+.39,y-2.8*s)
    node.position.set(X-root.position.x,min(y,-.4),Z-root.position.z)
    node.rotation.set(.14*head,Math.atan2(R*cos(phase),-D*sin(phase))+.14*sin(t*5+i*.47)+.47*side*s,
       -.14+.44*sin(.52*t+phase+.1*i),'YXZ')
    node.scale.setScalar(.196+.047*side);node.updateMatrix();small.setMatrixAt(i,node.matrix)
   }
  }
  silver(p,seen,quality)
 }
}
const mix52=(a,b,t)=>a+(b-a)*t
// The blow clears the rostrum at the apex of a real breathing arc.
function breath(root){
 const g=new T.BufferGeometry(),n=86,P=new T.BufferAttribute(new Float32Array(n*3),3)
 g.setAttribute('position',P.setUsage(T.DynamicDrawUsage))
 const mist=new T.Points(g,new T.PointsMaterial({color:0xe3f6f4,transparent:true,depthWrite:false,size:.135}))
 mist.name='長鰭鯨・換氣';mist.frustumCulled=false;mist.visible=false;root.add(mist)
 const nose=new T.Vector3()
 return (k,m)=>{
  mist.visible=m.visible&&k>0&&k<1
  if(!mist.visible)return
  nose.set(0,1.38,3.12).multiplyScalar(m.scale.x).applyQuaternion(m.quaternion).add(m.position)
  if(nose.y<=.014){mist.visible=false;return}
  mist.position.copy(nose)
  mist.material.opacity=.68*sin(k*PI)*clamp01(nose.y/.163)
  for(let j=0;j<n;j++){
   const a=j*2.399,jet=5.27+2.26*sin(a*1.32),u=k*1.64-(j%11)*.038
   const t=max(0,u),R=(.37+.96*sin(3*a))*t
   P.setXYZ(j,R*cos(a)+t*t*.46,max(.016-nose.y,t*(jet-4.91*t)),R*sin(a)-.86*t)
  }
  P.needsUpdate=true
 }
}
export function marine(root){
 const residents=[],jelly=medusae(root),spray=breath(root)
 const before=new T.Vector3(),velocity=new T.Vector3()
 let previous=NaN,delta=0
 let outer=NaN
 for(const [kind,g,n] of [[0,portrait('Longfin'),1],[1,portrait('Turtle'),5],[2,ancient().geometry(),3]]){
  for(let i=0;i<n;i++){
   const phase={value:0},m=new T.Mesh(g,flex(kind,phase))
   m.name=['長鰭鯨','青海龜','盾甲魚'][kind];root.add(m)
   m.scale.setScalar(kind===0?1.18:kind===1?.83+.24*(i%3):.77+.21*i)
   let depth=0,route=0,side=0
   residents.push((t,p)=>{
    const whale=kind===0,turtle=kind===1
    if(whale&&(!Number.isFinite(outer)||t<outer))outer=t
    const age=t-outer
    const pulse=t*(1+.038*sin(4.52*i))+.61*sin(t*.59+i)
    const a=pulse*[.106,.241,.147][kind]+i*2.06
    const R=whale?36:turtle?7.7:[5.84,9.52,6.37][i],D=whale?11:turtle?5.3:5.4
    const x=R*sin(a),z=(whale?-147:turtle?[-181,-154,-139,-25,17][i]:[-152,-68,-26][i])+D*cos(a)
    let y=(whale?-9.81:turtle?[-2.41,-11.26,-32.63,-39.12,-53.18][i]:[-30.61,-37.27,-54.32][i])+1.24*sin(1.92*a)
    // Wrap the clock at depth, midway between breaths. Wrapping on
    // ascent used to move a turtle 26 cm in a single 60 Hz frame.
    const surfaceAge=(age+.5)%35-17.5
    let vertical=2.38*cos(1.92*a),breathe=0
    if(whale){
     const inhale=Math.exp(-.056*surfaceAge*surfaceAge)
     const rise=-1.19-y
     y+=rise*inhale
     const da=.106*(1.+.61*.59*cos(t*.59))
     vertical=2.38*cos(1.92*a)*(1-inhale)-.112*rise*surfaceAge*inhale/da
    }else if(turtle&&i===0){
     const ageT=(t+15.5)%29-14.5
     breathe=Math.exp(-.044*ageT*ageT)
     y=mix52(y,-.323,breathe)
    }
    const dist=hypot(p.x-8040-x,p.y-y,p.z-4690-z)
    const call=response(t,x,y,z)
    const pause=turtle?.44+.55*(.5+.5*sin(t*.43+i)):1
    phase.value=(turtle?.868:1)*t*(1.+.087*cos(i+.69*kind))+1.4*i+call*.22+pause*.42*sin(t*.97+i*3.)
    m.visible=dist<(whale?195:128)
    // Split above and below the vessel's predicted line. Commit to
    // one side through the encounter; a camera turn never flips it.
    // A fixed +Z escape previously pushed the turtle into a returning fin.
    const dx=8040+x-p.x,dz=4690+z-p.z
    const reach=whale?13.9:turtle?7.79:9.51
    const intercept=min(2.37,max(0,(dx*velocity.x+dz*velocity.z)/(1+velocity.x**2+velocity.z**2)))
    const react=min(whale?1.31:.97,intercept)
    const separation=hypot(dx-velocity.x*react,dz-velocity.z*react)
    const high=whale?6.89:turtle?4.14:5.24
    const vY=y-p.y-velocity.y*intercept
    const pressure=clamp01((reach+11.73-separation)/10.87)
    const arc=pressure*pressure*(3-2*pressure)*clamp01((high+5.82-abs(vY))/5.11)
    if(arc<.004||delta>.49)side=0
    if(arc>.004&&(!side||hypot(dx,dz)>reach+4.11))side=vY>0&&p.y+velocity.y*intercept+high<-(whale?1.25:.32)?1:-1
    const goal=side*min(1.61*high,max(0,high-side*vY))*arc
    depth+=(goal-depth)*(delta>.49?1:1-Math.exp(-(abs(goal)>abs(depth)?4.68:2.04)*delta))
    const steer=.47*arc*(1-abs(depth)/(1.92*high))
    route+=((steer*(dx>0?1:-1))-route)*(delta>.49?1:1-Math.exp(-2.31*delta))
    const xx=x+route*(whale?2.11:1.48),zz=z
    const yy=min(whale?-.82:turtle?-.305:-11,y+depth+.51*call)
    m.position.set(xx,max(height(8040+xx,4690+zz)+(whale?4.8:1.84),yy),zz)
    // The whale approaches the top almost level. The centre rises on
    // a gentle arc and flattens out before the blow, with tail submerged.
    const pitch=-Math.atan2(vertical,hypot(R*cos(a),D*sin(a)))-.11*call
    const pitchT=mix52(min(.261,max(-.236,pitch)),-.19,breathe)
    m.rotation.set(whale?max(-.17,min(.116,pitch))*.96*(1-.76*Math.exp(-.36*surfaceAge*surfaceAge)):turtle?pitchT:pitch,
     Math.atan2(R*cos(a),-D*sin(a)),.18*sin(a)-call*.33+.19*arc,'YXZ')
    if(whale)spray(abs(depth)>.35?0:(surfaceAge+.59)/1.31,m)
   })
  }
 }
 return (t,p,quality=true)=>{
  delta=t-previous
  if(!(delta>=0&&delta<.491)){
   velocity.set(0,0,0);delta=1
  }else if(delta>.001){
   const k=1-Math.exp(-8.41*delta)
   if(before.distanceTo(p)>max(6,72*delta))velocity.set(0,0,0)
   else velocity.multiplyScalar(1-k).addScaledVector(before.subVectors(p,before),k/delta).clampLength(0,40)
  }
  previous=t;before.copy(p)
  jelly(t,p,quality);for(const f of residents)f(t,p)
 }
}
