import {milkGlass,beacon} from './art/tide-lantern124.mjs.js'
import {outerReef} from './inhabitants/rift104.mjs.js'
import {song} from './echo-sea.mjs.js'
import {immersed,livingReef,flow} from './art/reef.mjs.js'
import {portrait} from './inhabitants/sea-portrait.mjs.js'
import {baySwimmers} from './inhabitants/bay-swimmers.mjs.js'
import {breakers} from './inhabitants/breakers.mjs.js'
import {marine,shoals,flex,shoalRange,coastalShoals} from './inhabitants/pelagic.mjs.js'
import {sunwater} from './inhabitants/sunwater.mjs.js'
import {conservatory} from './inhabitants/nautilus.mjs.js'
// The deep reef is visible only from below. Fixed collision protects the
// four open radial lanes. Moving schools bend away from the submersible.
import * as T from './vendor/three.module.min.js'
import {tideRun} from './tiderun.mjs.js'
import {block,height} from './atlas.mjs.js'
import {batch,naturalMaterial,random,tau,PI,sin,cos,hypot,max,min,abs,clamp01} from './sculpt.mjs.js'
const X=8040,Z=4690
export function soundGarden(scene,noise){
 const root=new T.Group()
 root.name='深水庭院';root.position.set(X,0,Z);root.visible=false;scene.add(root)
 const r=random(9417),pick=p=>p[Math.floor(r()*p.length)]
 const limestone=batch(),opal=batch(),fans=batch()
 const deep=0x2f5970,marble=0xc7ccb0,reef=0xce6846,sky=0x7cf8ec
 const mat=immersed(naturalMaterial(noise,'stone'),'ridge')
 const luminous=milkGlass()
 // Kelp along the edges, leaving the centre of the diving lane open.
 const drift=random(9017)
 for(let i=0;i<112;i++){
  const k=.2+.64*drift(),x=166-148*k+17*sin(k*6.28)+(i%2?1:-1)*(25+16*drift()),z=-468+416*k
  const y=height(X+x,Z+z)
  if(y>-10)continue
  const h=3+drift()*6
  for(let j=0;j<4;j++){
   const u=x+.7*sin(j),v=z+.6*cos(j)
   fans.beam([u,y-.5,v],[u+sin(i+j),y+h*(.62+j*.11),v+1],.24,j%2?0x258672:0x327b62,4,.05)
  }
 }
 const rim=(x,z,w,a,v)=>[x+w*sin(a),v,z+w*cos(a)]
 for(let i=0;i<13;i++){
  const a=i*2.399+.2,R=87+56*r(),x=R*sin(a),z=R*cos(a)
  if(abs(x)<22||abs(z)<21)continue
  const b=height(X+x,Z+z),h=min(-b-12,27+26*r()),w=8+7*r(),t=b+h
  if(h<14)continue
  const color=pick([0x629888,0x6e9294,0x645791,0xa56872])
  limestone.beam([x,b-3,z],[x,t-3,z],w,deep,15,w*.61)
  block(X+x,Z+z,w,b-3,t+5)
  for(let k=0;k<4;k++){
   const y=b+h*k*.23
   limestone.beam([x,y,z],[x,y+2,z],w*(1.14-.09*k),marble,16,w*(1.25-.09*k))
  }
  for(let j=0;j<12;j++){
   const u=j*PI/6
   const A=rim(x,z,.76*w,u,b+.63*h)
   let prev=A
   for(let k=1;k<=7;k++){
    const f=k/7,P=rim(x,z,w*(.76+.54*sin(f*PI)-.63*f),u+.25*f,b+.63*h+.37*h*f)
    limestone.beam(prev,P,.55,0xd9a862,6,.61)
    if(k===4)opal.ell(...P,.6,1.33,.6,sky)
    prev=P
   }
   const V=rim(x,z,w*.812,u,b+.42*h)
   opal.ell(...V,.71,2.8,.71,i%2?0xffbd58:0x75ffd9)
  }
  limestone.ell(x,t-7,z,w,9,w,color,19,10)
  opal.ell(x,t+3,z,1.5,2.3,1.5,0xe4fadb)
 }
 // Fluted arches span the protected open axes. Spines are anchored in
 // the foundations of the original ring. The central cylinder is free.
 for(let j=1;j<4;j++){
  let a=j*PI*.5
  const P=(u,v,w=0)=>[46*sin(a)+u*cos(a)+w*sin(a),-46+v,46*cos(a)-u*sin(a)+w*cos(a)]
  for(let side of [-1,1]){
   for(let k=0;k<3;k++){
    let u=(9.27+1.1*k)*side
    limestone.beam(P(u,-30,k),P(u,7-k,k),1.1,marble,10,.61)
    opal.beam(P(u,-28,k+.77),P(u,6-k,k+.77),.14,0x48edce,6)
   }
   for(let n=0;n<7;n++){
    const A=PI*.5*n/7
    const Q=PI*.5*(n+1)/7
    const pt=(t,d,w=0)=>P(side*d*cos(t),5+d*1.29*sin(t),w)
    for(let d of [9,11,13]){
     let q=pt(A,d),e=pt(Q,d)
     limestone.beam(q,e,d===11?1.38:.86,d===11?0x4d9691:0xe69c4a,9)
     if(d===9)opal.beam(pt(A,d,-1),pt(Q,d,-1),.29,sky,6)
     if(d===11)block(X+q[0],Z+q[2],2.7,q[1]-2.65,q[1]+3.5)
    }
   }
   // Register the keystone last as before. End both ribs at the apex.
   const crown=P(0,5+11*1.29)
   block(X+crown[0],Z+crown[2],2.7,crown[1]-2.65,crown[1]+3.5)
   for(let n=0;n<5;n++){
    const x=side*(13+n*1.9)
    let V=P(x,8+7*cos(n*.78),2.45)
    limestone.beam(P(x,-28,2.45),V,1.12,0x44827e,12,.84)
    beacon(limestone,P,x,8+7*cos(n*.78))
    opal.ell(...V,.83,1.37,.83,0xffcd78,12,7)
    block(X+V[0],Z+V[2],1.37,-74,V[1]+1.37)
   }
  }
  const orb=P(0,21.72)
  limestone.ell(...orb,3.86,3.55,3.86,0x297fa0,13,9)
  opal.ell(...P(0,21.88,-2.16),2.97,2.87,2.97,0x64e7d7,12,9)
  block(X+orb[0],Z+orb[2],4.5,orb[1]-4.5,orb[1]+4.5)
 }
 // Fan coral and cups, separated from the sandy dive basin.
 for(let i=0;i<165;i++){
  const a=i*2.4,R=24+82*r(),x=sin(a)*R,z=cos(a)*R
  const b=height(x+X,z+Z),c=pick([reef,0xe34456,0xe29644,0xb2559a,0xf0938d])
  if(b>-22)continue
  const h=1.8+5*r(),w=.62+r()
  limestone.ell(x,b,z,w*2.18,h*.48,w*2,0x244858,9,5,a,.16)
  for(let j=0;j<5;j++){
   const angle=a+j*2.4,scale=.56+r()*.47
   let p=rim(x,z,j*.24,angle,b+h*.27)
   if(i%2===0){
    const end=rim(x,z,j*.31,angle,b+h*scale)
    limestone.beam(p,end,.22,c,7,.58)
    opal.ell(...end,.43,.11,.43,i%4===0?0xff7755:0xffc955,7,3)
   }else{
    for(let k=1;k<=3;k++){
     let Q=[p[0]+cos(angle)*.53,p[1]+scale*h*.26,p[2]+sin(angle)*.46]
     limestone.beam(p,Q,.22-k*.032,c,5,.18-k*.025)
     if(k===2)limestone.beam(p,[Q[0]-.39,Q[1]+.34,Q[2]+.53],.14,c,5,.053)
     p=Q
    }
   }
  }
  if(abs(x)>6&&abs(z)>6)block(X+x,Z+z,1.83,b,b+h*.78)
  for(let j=0;j<7;j++){
   const dx=x+2.81*cos(j),dz=z+2.81*sin(j),H=1.9+7.8*r()
   for(let k=0;k<5;k++){
    let q=(l,side)=>[dx+(.44*sin(l+.63*i)+.2*side)*l/3,b+H*l/5,dz+l*.19]
    fans.quad(q(k,-1),q(k,1),q(k+1,1),q(k+1,-1),i%3?0x2b9969:0x39847e)
   }
  }
 }
 limestone.attach(root,mat,'海床石庭')
 opal.attach(root,luminous,'珊瑚燈')
 fans.attach(root,immersed(naturalMaterial(noise,'leaf'),'frond'),'海扇')
 // The sand now belongs to the physical graded shelf. Caustic timing
 // is shared with the ground pass; sunwater supplies the suspended light.
 const time={value:0}
 const swimmers=[]
 const little=shoals(root,time,278),silver=shoalRange(root,little)
 
 const swell=breakers(scene),shoal=baySwimmers(scene,swell)
 // The breathing surface is visible from land and low flight too.
 // Keep the heavier submerged architecture independent of this layer.
 const upper=new T.Group()
 upper.name='浪下生態';upper.position.copy(root.position);scene.add(upper)
 const pelagic=marine(upper),scatter=sunwater(root),palace=conservatory(root,noise)
 const sprats=coastalShoals(scene,time)
 const current=tideRun(root,mat,luminous,little),reefLife=livingReef(root),outer=outerReef(root,mat,noise)
 const temp=new T.Object3D()
 for(let i=0;i<little.count;i++){
  let school=i%4,k=.24+r()*.51
  swimmers.push([school*1.5+r()*.65,12+school*4+r()*4,-23-school*12+r()*6,k])
 }
 // Curved ray fins, with a travelling bend from shoulder to wingtip.
 const big=[]
 for(let j=0;j<3;j++){
  const phase={value:0},ray=new T.Mesh(portrait('Manta'),flex(4,phase))
  ray.userData.subject104='蝠魟'
  ray.name='深海魟';root.add(ray);ray.scale.setScalar(j===0?1:.57)
  let bank=1,sway=0,prior=-1
  big.push((t,p)=>{
   phase.value=t*(1.31+.091*j)+j*2.6+.27*sin(t*.73+j)
   // Wing span is 20.6 m. The broad saddle beyond the arch is open
   // between its crown (-98) and the two lantern piers (-46).
   const a=-1.72+t*(.111+.004*j)+j*2.041,R=15.4+j*2.46
   const x=R*cos(a),z=6.18*sin(a)-73.3,level=-19.2+j*3+1.93*cos(a*1.62)
   const dx=p.x-X-x,dz=p.z-Z-z,dy=p.y-level,near=hypot(dx,dz)
   const dt=clamp01(t-prior);prior=t
   if(near>25||dt>.53)bank=dy>0&&level< -13.6?-1:1
   const k=clamp01((27-near)/10)*clamp01((14-abs(dy))/6)
   const desired=bank*k*k*(3-2*k)*7.3
   sway+=(desired-sway)*(1-Math.exp(-4.1*dt))
   ray.position.set(x,level+sway,z)
   ray.rotation.set(.08*sin(a),Math.atan2(-R*sin(a),6.18*cos(a)),.13*cos(a)+.037*sway,'YXZ')
   ray.visible=near<143&&p.y<23
  })
 }
 return (t,p,camera,quality=true)=>{
  swell(t,p);shoal.step(t,p,camera,quality)
  flow.value=t
  const x=p.x-X,z=p.z-Z
  const range=hypot(x,z)
  time.value=t;sprats(t,p,quality)
  upper.visible=p.y<51&&range<365
  if(upper.visible)pelagic(t,p,quality)
  root.visible=p.y<1&&range<380
  if(!root.visible)return
  reefLife(p);outer(t,p,quality);current(t,p,quality);scatter(t,p,camera);palace(t)
  // A pulse reaches successive rows, not the entire shoal at once.
  // Displace around the school tangent before applying the normal
  // hull and reef clearance. A turn away is followed by a slower return.
  const age86=t-song.stamp,origin=song.origin
  let answering=0
  for(let i=0;i<swimmers.length;i++){
   const [d,R,Y,w]=swimmers[i],a=d+t*(.32-.043*(i%4))
   let dx=cos(a)*R,dz=sin(a)*R-16,dy=Y+1.6*sin(a*3)+.41*sin(i+.84*t)
   let bank=0,roll=0
   if(age86>0&&age86<4.6){
    const sx=dx-origin.x,sz=dz-origin.z,distance=hypot(sx,dy-origin.y,sz)
    const phase=(age86-distance/32-.015*(i%6))/2.25
    if(phase>0&&phase<1&&distance<62){
     const strength=clamp01((62-distance)/36),sign=Math.tanh((sx*cos(a)+sz*sin(a))*.33)
     const crest=sin(phase*Math.PI)
     const spread=sign*strength*crest*crest
     dx+=cos(a)*spread*2.86;dz+=sin(a)*spread*2.86
     bank=spread*cos(phase*Math.PI)*1.8
     roll=.68*spread
     answering++
    }
   }
   const gap=hypot(dx-x,dy-p.y,dz-z),radius=clamp01((8-gap)/6),avoid=radius*radius*(3-2*radius)*1.91
   temp.position.set(dx+(dx-x)*avoid,dy+(dy-p.y)*avoid+.65*sin(i)*avoid,dz+(dz-z)*avoid)
   temp.rotation.set(.13*sin(i+t),-a+.21*sin(i+t*6.4)+bank,.13*cos(a)+roll)
   temp.scale.set(w,w*(.79+.33*sin(i*.58)),w*(.99+.14*sin(i*4)));temp.updateMatrix();little.setMatrixAt(i,temp.matrix)
  }
  scene.userData.answer86=answering
  silver(p,true,quality)
  for(const f of big)f(t,p)
 }
}

// The mountain lake has its own visibility and collision footprint. Flying
// over it should never instantiate a distant underwater palace.
export function mountainLake(scene,noise){
 const mat=immersed(naturalMaterial(noise,'stone'),'ridge'),luminous=milkGlass()
 const time={value:0},temp=new T.Object3D(),r=random(59102520)
 const pool=new T.Group(),roots=batch()
 pool.position.set(5910,176,2520);scene.add(pool)
 const koiCount=92,koi=shoals(pool,time,koiCount)
 koi.frustumCulled=false
 for(let i=0;i<koi.count;i++)koi.setColorAt(i,new T.Color(i%3?0xffbd64:0xffda84).multiplyScalar(2.38))
 // The near lake is a translated group. Work in its local coordinates
 // so the original swimming transforms stay untouched. The shader
 // displaces the tail by at most hypot(.361,.073) local units.
 const koiTint=koi.instanceColor.array.slice(),koiView=new T.Frustum(),poolClip=new T.Matrix4()
 if(!koi.geometry.boundingSphere)koi.geometry.computeBoundingSphere()
 const ball=koi.geometry.boundingSphere
 const tailRadius=ball.radius+ball.center.length()+.39,koiBall=new T.Sphere()
 const renderIds=Uint8Array.from({length:koiCount},(_,i)=>i)
 koi.instanceMatrix.setUsage(T.DynamicDrawUsage)
 koi.instanceColor.setUsage(T.DynamicDrawUsage)
 // The lake receives daylight from above. An old, partly submerged tree spans
 // the two banks of a clear swim-through in front of the dive, not the berth.
 const heart=batch(),moss=batch(),lakeR=random(661)
 const LA=(d,l,y)=>[-.576683*d+.816969*l,y,-.816969*d-.576683*l]
 const bed=(d,l)=>{const [x,,z]=LA(d,l,0);return height(5910+x,2520+z)-176}
 const holt=(a,b,w,k)=>heart.beam(a,b,w,0x70492f,11,k)
 for(const side of [-1,1]){
  const path=[]
  for(let j=0;j<15;j++){
   const a=j*PI/28,l=side*11.76*cos(a),d=29+side*1.5*cos(a)+.7*sin(4*a)
   const p=LA(d,l,-16.4+12.83*sin(a)+.38*sin(5*a))
   const w=1.74-.9*sin(a)+.1*sin(a*8),[x,y,z]=p
   if(j)holt(path[j-1].point,p,path[j-1].w,w)
   const veins=[];path.push({point:p,w,veins})
   block(5910+x,2520+z,w,176+y-w,176+y+w)
   for(let n=0;n<5;n++){
    const b=6.28*n/5+.2*sin(j*.77)
    let v=LA(d+w*.85*cos(b),l+w*.76*sin(b)*cos(a),y+w*.74*sin(b)*sin(a))
    if(j)heart.beam(path[j-1].veins[n],v,w*.23,n%2?0x967047:0x433831,6,w*.184)
    veins.push(v)
    if(n===1)heart.ell(...v,w*1.24,.46,w*.91,0x638139,9,4,j,.22)
   }
   if(j>7){
    let len=.9+lakeR()*3.37
    for(let k=0;k<8;k++){
     const Q=(t,u)=>LA(d-.62+.19*sin(.7*t+j),l+.21*sin(t*.75)+u,y-.14-t*len/8)
     heart.quad(Q(k,-.11),Q(k,.11),Q(k+1,.065),Q(k+1,-.12),0x498346)
    }
   }
  }
  for(let n=0;n<9;n++){
   const l=side*(10.4+lakeR()*7),d=19+n*2.41,b=bed(d,l)
   const fork=LA(d,l,b+2.6)
   holt(path[4+n%3].point,fork,.78,.43)
   holt(fork,LA(d+3,l+side*3,bed(d+3,l+side*3)-.27),.52,.13)
   heart.ell(...LA(d,l,b-.24),1.97,1.27,2.22,0x556751,11,5,n,.22)
   for(let j=0;j<4;j++){
    const D=d+lakeR()-.5,L=l+lakeR()*3-1.3
    const Y=b+1.2+lakeR()*3.7
    heart.beam(LA(D,L,b-.25),LA(D+.26,L,Y),.061,0x88a948,5,.032)
    moss.ell(...LA(D+.26,L,Y),.138,.162,.129,j%2?0xfce49e:0x96f8da,7,4)
   }
  }
 }
 heart.attach(pool,mat,'沉木拱廊');moss.attach(pool,luminous,'水下穗光')
 for(let i=0;i<93;i++){
  const a=tau*r(),u=cos(a)*(34+43*r()),v=sin(a)*(36+29*r())
  const y=height(5910+u,2520+v)-176
  if(y>-4)continue
  for(let j=0;j<8;j++){
   const q=j*2.4,H=2+r()*6,top=min(y+H,-.1)
   const P=(n,k)=>[u+cos(q)*1.8+sin(n+q)*n*.17+k,y+(top-y)*n/5,v+sin(q)*1.69+k*cos(q)]
   for(let n=0;n<5;n++)roots.quad(P(n,-.17),P(n+1,-.19),P(n+1,.15),P(n,.21),j%2?0x539248:0x348450)
  }
 }
 roots.attach(pool,mat,'湖底水草')
 return (t,p,camera)=>{
  pool.visible=hypot(p.x-5910,p.z-2520)<213&&p.y<185
  if(pool.visible){
   time.value=t
   const screen=camera?.isPerspectiveCamera&&!koi.castShadow&&koi.layers.mask===1
   if(screen){
    camera.updateWorldMatrix(true,false);pool.updateWorldMatrix(true,false)
    poolClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(pool.matrixWorld)
    koiView.setFromProjectionMatrix(poolClip)
   }
   let written=0,tintChanged=false
   // Always evaluate all original indices, including after an empty frame.
   for(let i=0;i<koiCount;i++){
    const a=t*.44+i*.029+(i%3)*2.1,R=9+i%14
    const x=R*cos(a),y=-4.6-i%3*3.8+1.35*cos(a+i*8),z=R*sin(a)
    if(i<33){
     const u=t*.48+i*.044
     const [X,Y,Z]=LA(31+3*cos(u)+2.79*sin(2.4*i),7.2*sin(u)+.8*cos(i*3.71),-11+1.33*sin(1.9*u)+1.12*sin(2.92*i))
     temp.position.set(X,Y,Z)
     temp.rotation.set(.12*sin(u),.97+Math.atan2(3*sin(u),7.2*cos(u))+.08*sin(i+t*6),.21*cos(a))
    }else{
     temp.position.set(x,y,z);temp.rotation.set(.2*sin(t+.78*i),-a+.17*sin(t*5+i),.21*cos(a))
    }
    temp.scale.setScalar(.49+.55*(i%5)/5)
    if(screen){
     koiBall.center.copy(temp.position);koiBall.radius=temp.scale.x*tailRadius+.12
     if(!koiView.intersectsSphere(koiBall))continue
    }
    temp.updateMatrix();koi.setMatrixAt(written,temp.matrix)
    if(renderIds[written]!==i){
     for(let k=0;k<3;k++)koi.instanceColor.array[written*3+k]=koiTint[i*3+k]
     renderIds[written]=i;tintChanged=true
    }
    written++
   }
   koi.count=written
   if(tintChanged)koi.instanceColor.needsUpdate=true
   if(written)koi.instanceMatrix.needsUpdate=true
  }
 }
}
