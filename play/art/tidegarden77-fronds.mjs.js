// Only the ten formerly unregistered cup-rocks on the centre line are
// translated. Keep the eight-spoke stone, its lamps, and their holdfasts
// together. Existing collision elsewhere is never moved or removed.
import * as T from '../vendor/three.module.min.js'
import {block} from '../atlas.mjs.js'
import {floor77} from './tidegarden77-piers.mjs.js'
import {reefFinish77} from './tidegarden77-patina.mjs.js'
const {sin,cos,abs,min,max,hypot}=Math
const planting=new Map([
 [0,[-12.26,48.73]],[17,[12.84,-103.64]],[21,[12.31,36.87]],[55,[12.19,58.45]],
 [72,[-12.97,-42.84]],[89,[-12.62,40.87]],[106,[12.37,-33.44]],
 [123,[-12.51,25.78]],[144,[12.63,43.02]],[161,[12.39,-54.11]]
])
const installed=new WeakSet()
const centre=(a,i,n,stride=1)=>{
 const v=new T.Vector3(),u=new T.Vector3()
 for(let j=0;j<n;j++)v.add(u.fromBufferAttribute(a,i+j*stride))
 return v.divideScalar(n)
}
function shift(a,i,n,x,y,z){
 for(let j=i;j<i+n;j++)a.setXYZ(j,a.getX(j)+x,a.getY(j)+y,a.getZ(j)+z)
}
// Re-use the old seven-sided, 28-vertex lamp as a hollow lip over each
// of its own matching seven-sided cups. No replacement glow or draw call.
function osculum(B,L,C,i,j,phase){
 const t=centre(B,i+1,7,2),p=centre(B,i,7,2)
 const length=t.distanceTo(p)
 const h=min(.194,length*.28),dir=t.clone().sub(p).normalize()
 const radius=.73+.14*cos(phase),u=new T.Vector3(),v=new T.Vector3()
 for(let k=0;k<7;k++){
  u.fromBufferAttribute(B,i+1+2*k).sub(t).multiplyScalar(radius*(1+.063*sin(phase+k*4.5)))
  const fold=h*(1+.13*sin(phase*.71+3*k))
  v.copy(t).add(u).addScaledVector(dir,-h)
  B.setXYZ(i+1+2*k,v.x,v.y,v.z)
  for(let a=0;a<4;a++){
   const R=[1,1.041,.796,.537][a],dist=[-h,.213*fold,.307*fold,-.986*h][a]
   v.copy(t).addScaledVector(u,R).addScaledVector(dir,dist)
   const ix=j+7*a+k
   L.setXYZ(ix,v.x,v.y,v.z)
   const f=[.19,.54,.58,.045][a]*(1+.185*cos(phase+k*2.1))
   C.setXYZ(ix,f,f*(.49+.096*sin(phase)),.149*f)
  }
 }
}
const herb=[0x47845b,0x3f917a,0x82a34e,0x438a72,0x6b9d72]
function ribbon(A,C,flex,k,phase,x,z,H){
 const f0=floor77(x,z),tint=new T.Color(herb[k/20%5|0])
 const width=min(.343,.069*H),tilt=.28*sin(phase),wave=.66*sin(2.34*phase)
 for(let j=0;j<20;j++){
  const t=((j>>2)+(j%4>=2?1:0))*.2,s=(j%4===0||j%4===3)?-1:1
  const angle=phase*.51+1.182*t+.49*sin(5.6*t+wave)
  const w=width*(.051+.938*sin((.046+t*.953)*Math.PI)**.71)
  const flow=.096*t*t+.064*t*sin(4.24*t+wave)
  const X=x+H*flow+cos(angle)*w*s,Z=z+H*(flow*.476+t*tilt*.31)+sin(angle)*w*s
  const y=t===0?floor77(X,Z)-.122:f0-.126+H*(.733*t+.036*sin(phase)*t)-w*s*.24
  const f=(.44+.71*t)*(.91+.127*s)
  A.setXYZ(k+j,X,y,Z)
  C.setXYZ(k+j,tint.r*f,tint.g*f,tint.b*f)
  flex[k+j]=.039*H*t*t
 }
}
export function ribbon77(garden,clock){
 if(installed.has(garden))return
 const fans=garden.getObjectByName('海扇'),stones=garden.getObjectByName('海床石庭'),lights=garden.getObjectByName('珊瑚燈')
 if(!fans||!stones||!lights)return
 const a=fans.geometry.attributes,b=stones.geometry.attributes,l=lights.geometry.attributes
 // Verify all three measured layouts first. A changed source must never
 // cause a partial edit or an unpaired displacement of a flower or light.
 const rows=[]
 let s=b.position.count-31120,t=l.position.count-11620
 const first=a.position.count-165*140
 if(min(first,s,t)<0)return
 for(let n=0;n<165;n++){
  const k=first+n*140
  const x=a.position.getX(k)-2.81,z=a.position.getZ(k),y=a.position.getY(k)
  if(abs(x-b.position.getX(s))+abs(z-b.position.getZ(s))>.002)return
  if(n%2===0&&abs(x-l.position.getX(t))+abs(z-l.position.getZ(t))>.002)return
  if(planting.has(n)!==(abs(x)<=6))return
  rows.push({n,k,x,y,z,s,t})
  s+=n%2?254:124
  if(n%2===0)t+=140
 }
 installed.add(garden)
 const flex=new Float32Array(a.position.count)
 const A=a.position,B=b.position,L=l.position
 for(let j=1;j<first;j+=2)flex[j]=.137
 for(const {n,k,x,y,z,s,t} of rows){
  let dx=0,dz=0
  if(planting.has(n)){
   const [u,v]=planting.get(n)
   dx=u-x;dz=v-z
   const base=floor77(u,v),dy=base-y
   shift(B,s,n%2?254:124,dx,dy,dz)
   if(n%2===0)shift(L,t,140,dx,dy,dz)
   // Carve a core wholly inside the lower half of the actual faceted
   // ellipsoid. The flexible upper stems are not solid barricades.
   let radius=Infinity,h=0
   for(let i=s+18;i<s+36;i++){
    radius=min(radius,hypot(B.getX(i)-u,B.getZ(i)-v))
    h=max(h,B.getY(i)-base)
   }
   block(8040+u,4690+v,radius*.78,base-.36,base+h*.85)
  }
  if(n%2===0)for(let j=0;j<5;j++)osculum(B,L,l.color,s+54+j*14,t+j*28,n+j*2.395)
  for(let j=0;j<7;j++){
   const i=k+20*j
   ribbon(A,a.color,flex,i,.77*n+2.17*j,A.getX(i)+dx,A.getZ(i)+dz,A.getY(i+18)-y)
  }
 }
 for(const mesh of [fans,stones,lights]){
  const geo=mesh.geometry
  geo.attributes.position.needsUpdate=true
  geo.attributes.color.needsUpdate=true
  geo.computeVertexNormals();geo.computeBoundingSphere()
 }
 fans.geometry.setAttribute('flex77',new T.BufferAttribute(flex,1))
 fans.geometry.boundingSphere.radius+=.56
 fans.material=reefFinish77(clock,true)
}
