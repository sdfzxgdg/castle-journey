import * as T from '../vendor/three.module.min.js'
import {sprays} from '../art/canopy.mjs.js'
import {batch} from '../sculpt.mjs.js'
const reductions=new WeakMap()
const {min,max,sqrt,floor}=Math
// Merge only neighbours of the same source shape, retaining measured
// coordinates, pigment and normals. The close model and contact stay intact.
function clustered(geo,n){
 let cache=reductions.get(geo)
 if(!cache){cache=new Map();reductions.set(geo,cache)}
 if(cache.has(n))return cache.get(n)
 const {position:p,color:c,normal:norm}=geo.attributes,indices=geo.index.array
 if(!geo.boundingBox)geo.computeBoundingBox()
 const box=geo.boundingBox,origin=box.min,dim=box.getSize(new T.Vector3())
 const cell=(a,m,d)=>floor((a-m)*n/max(.001,d)+.5)
 const groups=new Map(),P=[],C=[],N=[],count=[],out=[],bucket=new Int32Array(p.count)
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
  const key=cell(u,origin.x,dim.x)+256*cell(v,origin.y,dim.y)+65536*cell(w,origin.z,dim.z)
  let k=groups.get(key)
  if(k===undefined){
   k=count.length;groups.set(key,k);count.push(0)
   P.push(0,0,0);C.push(0,0,0);N.push(0,0,0)
  }
  bucket[i]=k;count[k]++
  const j=k*3
  P[j]+=u;P[j+1]+=v;P[j+2]+=w
  C[j]+=c.getX(i);C[j+1]+=c.getY(i);C[j+2]+=c.getZ(i)
  N[j]+=norm.getX(i);N[j+1]+=norm.getY(i);N[j+2]+=norm.getZ(i)
 }
 for(let i=0;i<indices.length;i+=3){
  const a=bucket[indices[i]],b=bucket[indices[i+1]],d=bucket[indices[i+2]]
  if(a!==b&&b!==d&&a!==d)out.push(a,b,d)
 }
 for(let k=0;k<count.length;k++)for(let j=3*k;j<3*k+3;j++){P[j]/=count[k];C[j]/=count[k]}
 const g=new T.BufferGeometry()
 for(const [name,v] of [['position',P],['color',C],['normal',N]])g.setAttribute(name,new T.Float32BufferAttribute(v,3))
 g.setIndex(out);g.normalizeNormals();g.computeBoundingSphere()
 cache.set(n,g)
 return g
}
let stem
function twig(){
 if(stem)return stem
 const b=batch(),wood=0xdec2ab
 b.beam([0,-.06,0],[.036,.46,0],.041,wood,6,.021,false)
 for(let j=0;j<4;j++){
  const a=j*2.395
  b.beam([.018,.22+j*.061,0],[.29*Math.cos(a),.59+j*.063,.31*Math.sin(a)],.019,wood,4,.006,false)
 }
 stem=b.geometry()
 return stem
}
// Densely packed draw ranges per material. There is no per-plant scene
// object, no draw per sector and no clone of the species source mesh.
function bank(group,mesh,kind){
 const rock=kind==='rock',trunk=kind==='trunk'
 const src=mesh.instanceMatrix.array.slice(),C=mesh.instanceColor.array.slice(),n=mesh.count
 const size=new Float32Array(n)
 for(let i=0;i<n;i++){
  const j=i*16,L=u=>src[j+u]**2+src[j+u+1]**2+src[j+u+2]**2
  size[i]=sqrt(max(L(0),L(4),L(8)))
 }
 const clone=g=>{
  const b=new T.InstancedMesh(g,mesh.material,n)
  b.name=mesh.name+'・遠';b.receiveShadow=mesh.receiveShadow
  b.setColorAt(0,new T.Color());b.castShadow=false
  b.boundingSphere=mesh.boundingSphere?.clone()??null
  if(b.boundingSphere)b.boundingSphere.radius+=4
  group.add(b);return b
 }
 const leafKey=mesh.name.slice('細葉・'.length)
 const key=leafKey==='Blossom'?'Ivy':leafKey
 const medium=clone(rock?clustered(mesh.geometry,4):trunk?twig():sprays(key,1))
 const far=trunk?null:clone(rock?clustered(mesh.geometry,2):sprays(key,2))
 const units=far?[mesh,medium,far]:[mesh,medium]
 for(const o of units){
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.instanceColor.setUsage(T.DynamicDrawUsage)
  o.visible=false
 }
 return (x,y,z,quality)=>{
  const gain=quality?1:1.36
  for(const o of units)o.count=0
  let shadow=false
  for(let i=0;i<n;i++){
   const j=i*16,s=size[i]
   const d=gain*sqrt((src[j+12]-x)**2+(src[j+13]-y)**2+(src[j+14]-z)**2)
   if(d>min(1280,rock?82+s*129:trunk?67+s*39:55+s*102))continue
   const near=d<(rock?41+10*s:trunk?47+2*s:49+7*s)
   const target=near?mesh:!far||d<(rock?67+30*s:104+14*s)?medium:far
   shadow=shadow||near&&d<132
   const at=target.count++,a=target.instanceMatrix.array,c=target.instanceColor.array
   for(let k=0;k<16;k++)a[at*16+k]=src[j+k]
   for(let k=0;k<3;k++)c[at*3+k]=C[i*3+k]
  }
  mesh.castShadow=shadow
  for(const o of units){
   o.visible=o.count>0
   if(!o.visible)continue
   o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,o.count*16);o.instanceMatrix.needsUpdate=true
   o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,o.count*3);o.instanceColor.needsUpdate=true
  }
 }
}
export function shoreDetail(group,id){
 const rows=[],walls=[],mid=[]
 for(const mesh of [...group.children]){
  if(mesh.isInstancedMesh){
   const kind=mesh.name.startsWith('斷岩・')?'rock':mesh.name==='枝幹'?'trunk':mesh.name.startsWith('細葉・')?'leaves':''
   if(kind)rows.push(bank(group,mesh,kind))
  }
  if(!mesh.isMesh||mesh.isInstancedMesh)continue
  if(id===5&&mesh.name.endsWith('・海蝕')){
   const g=mesh.geometry
   walls.push([mesh,g,clustered(g,81),clustered(g,38)])
  }
  if(mesh.name.endsWith('・風向林')||mesh.name.endsWith('・結構')||mesh.name.endsWith('・航標'))mid.push(mesh)
 }
 let X=1e5,Y=1e5,Z=1e5,Q
 return (p,quality)=>{
  const x=p.x-group.position.x,y=p.y||0,z=p.z-group.position.z
  if((X-x)**2+(Y-y)**2+(Z-z)**2<2.42**2&&Q===quality)return
  X=x;Y=y;Z=z;Q=quality
  const d=sqrt(x*x+y*y+z*z)*(quality?1:1.22)
  for(const f of rows)f(x,y,z,quality)
  for(const [m,near,middle,far] of walls){
   m.geometry=d<490?near:d<930?middle:far;m.castShadow=d<355
  }
  for(const m of mid){
   m.visible=d<(id===5?1490:id===12?1050:1810)
   m.castShadow=d<355
  }
 }
}
