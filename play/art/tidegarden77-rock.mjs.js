// Only the old, unprotected flower-bearing Granite set. Its asymmetric
// profile is not a sphere. Intersect the inward halfspaces of its mesh
// over each vertical interval, then reserve both open radial channels.
import * as T from '../vendor/three.module.min.js'
import {collision,block} from '../atlas.mjs.js'
import {floor77} from './tidegarden77-piers.mjs.js'
const {min,max,abs,hypot,sign}=Math
const open=8.61
const protectedGardens=new WeakSet()
// Each conserved ten-petal colony has one root, 10 × (8 rows × 3) petal
// vertices and 10 × (4-sided stem + 5 × 4 anther) light vertices. Match
// both actual root positions before translating a whole colony as a unit.
// The waterway stays wider than a fully opened fin swept at ±2 m offset.
function reserveChannel(garden){
 const petals=garden.getObjectByName('海花')?.geometry,filaments=garden.getObjectByName('珊瑚窗燈')?.geometry
 if(!petals||!filaments)return
 const A=petals.attributes.position,B=filaments.attributes.position
 const u=new T.Vector3(),v=new T.Vector3(),m=new T.Matrix4()
 const match=(arr,i,n,x,y,z)=>{
  if(i<0)return false
  u.fromBufferAttribute(arr,i).add(v.fromBufferAttribute(arr,i+n)).multiplyScalar(.5)
  return abs(u.x-x)+abs(u.z-z)+abs(u.y-y-5)<.001
 }
 const move=(a,i,n,dx,dy,dz)=>{
  for(let j=i;j<i+n;j++)a.setXYZ(j,a.getX(j)+dx,a.getY(j)+dy,a.getZ(j)+dz)
  a.needsUpdate=true
 }
 // Let neighbouring crowns grow on different ledges of the bank rather
 // than collapsing them into one spot after the dive lane is cleared.
 const offsets=new Map([[0,[0,1.02]],[5,[.12,2.68]],[16,[3.79,-2.1]],[26,[0,-4.85]],[29,[.08,-.62]],[64,[1.36,-1.09]]])
 let touched=false
 for(const g of garden.children){
  if(!g.isInstancedMesh||!g.name.startsWith('斷岩・Granite'))continue
  const p=g.geometry.attributes.position
  let changed=false
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,m)
   const a=m.elements,x=a[12],y=a[13],z=a[14]
   if(y> -60||abs(a[5]-6)>.001||abs(hypot(a[0],a[2])-4.2)>.001)continue
   let edge=Infinity
   for(let j=0;j<p.count;j++)edge=min(edge,sign(x)*u.fromBufferAttribute(p,j).applyMatrix4(m).x)
   if(edge>=open&&y-floor77(x,z)<4)continue
   for(let k=0;k<68;k++){
    const ai=A.count-(68-k)*240,bi=B.count-(68-k)*280
    if(!match(A,ai,120,x,y,z)||!match(B,bi,4,x,y,z))continue
    const [side,dz]=offsets.get(k)||[0,0],dx=edge<open?sign(x)*(open-edge+.19+side):0
    let bottom=Infinity
    for(let j=0;j<p.count;j++){
     u.fromBufferAttribute(p,j).applyMatrix4(m)
     bottom=min(bottom,u.y-floor77(u.x+dx,u.z+dz))
    }
    const dy=min(0,-.65-bottom)
    if(!dx&&!dy&&!dz)break
    a[12]+=dx;a[13]+=dy;a[14]+=dz
    g.setMatrixAt(i,m)
    move(A,ai,240,dx,dy,dz);move(B,bi,280,dx,dy,dz)
    changed=true;touched=true;break
   }
  }
  if(changed){g.instanceMatrix.needsUpdate=true;g.computeBoundingSphere()}
 }
 if(touched){petals.computeBoundingSphere();filaments.computeBoundingSphere()}
}
const meshPlanes=new WeakMap()
function sectionPlanes(geometry){
 if(meshPlanes.has(geometry))return meshPlanes.get(geometry)
 const g=geometry.attributes.position,ix=geometry.index
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const planes=[]
 for(let j=0;j<(ix?ix.count:g.count);j+=3){
  a.fromBufferAttribute(g,ix?ix.getX(j):j)
  b.fromBufferAttribute(g,ix?ix.getX(j+1):j+1).sub(a)
  c.fromBufferAttribute(g,ix?ix.getX(j+2):j+2).sub(a)
  b.cross(c)
  if(b.lengthSq()<1.e-16)continue
  b.normalize()
  if(b.dot(a)<0)b.negate()
  planes.push([b.x,b.y,b.z,b.dot(a)])
 }
 meshPlanes.set(geometry,planes)
 return planes
}
const clampAxis=v=>sign(v)*max(abs(v),.5*(open+abs(v)+3.38))
export function protectRocks77(garden){
 if(!garden||protectedGardens.has(garden))return []
 protectedGardens.add(garden)
 reserveChannel(garden)
 const contacts=[],m=new T.Matrix4()
 for(const g of garden.children){
  if(!g.isInstancedMesh||!g.name.startsWith('斷岩・Granite'))continue
  const planes=sectionPlanes(g.geometry)
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,m)
   const a=m.elements,x=a[12],y=a[13],z=a[14]
   // The flower rocks have 4.2 x 6 x 4.4 axes and yaw only.
   if(abs(hypot(a[0],a[2])-4.2)>.001||abs(a[5]-6)>.001||abs(hypot(a[8],a[10])-4.4)>.001||
     abs(a[1])+abs(a[9])>.0001||abs(x)<5.54||abs(z)<5.54||y> -59)continue
   const X=clampAxis(x),Z=clampAxis(z)
   const u=((X-x)*a[0]+(Z-z)*a[2])/4.2**2,v=((X-x)*a[8]+(Z-z)*a[10])/4.4**2
   const room=min(abs(X),abs(Z))-open,depth=floor77(X,Z)
   for(let k=-4;k<6;k++){
    const lo=max(y+k,depth-.37),hi=y+k+1
    if(hi<lo+.037)continue
    let R=room
    for(const [nx,ny,nz,t] of planes){
     const face=t-u*nx-v*nz-ny*((ny>0?hi:lo)-y)/6
     R=min(R,face/max(.000001,hypot(nx/4.2,nz/4.4))-.048)
     if(R<.199)break
    }
    if(R<.199||collision(X+8040,lo,Z+4690,.02,hi-lo))continue
    block(X+8040,Z+4690,R,lo,hi)
    contacts.push({mesh:g,index:i,x:X,z:Z,lo,hi,radius:R})
   }
  }
 }
 return contacts
}
