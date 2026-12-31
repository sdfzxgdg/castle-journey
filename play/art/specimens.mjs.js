import {asset137} from '../asset137.js'
import * as T from '../vendor/three.module.min.js'
// Compact little-endian draw buffers exported from our editable Blender files.
// Shared geometries are immutable. Only skeletons and poses belong to instances.
const bank=new Map()
export const specimen=name=>bank.get(name)?.geometry
export const catalog=()=>Array.from(bank.keys())
const gamma52=Float32Array.from({length:256},(_,i)=>(i/255)**2.2)
// Blender exports interleaved skin, pigment and bone channels in twenty
// bytes. Unpack position once and leave normalized weights as bytes.
function compact52(data,start,{n,count,bones}){
 if(n>65535||!Array.isArray(bones)||!bones.length||bones.length>255||
    count>n*18||start%2||start+n*20+count*2>data.byteLength)throw Error('生物模型長度錯誤')
 const geom=new T.BufferGeometry(),bytes=new Uint8Array(data,start,n*20),normals=new Int8Array(data,start,n*20)
 const XYZ=new Int16Array(data,start,n*10),v=new Float32Array(9*n),w=new Uint8Array(n*8)
 for(let i=0;i<n;i++){
  const j=i*20,k=i*9
  for(let a=0;a<3;a++){
   v[k+a]=XYZ[i*10+a]/8192;v[k+3+a]=normals[j+6+a]/127
   v[k+6+a]=gamma52[bytes[j+9+a]]
  }
  let total=0
  for(let a=0;a<4;a++){
   const b=bytes[j+12+a]
   if(b>=bones.length)throw Error('生物關節超出範圍')
   w[i*8+a]=b
   const f=bytes[j+16+a]
   w[i*8+4+a]=f;total+=f
  }
  if(total!==255)throw Error('生物權重不合')
 }
 const vertices=new T.InterleavedBuffer(v,9),skin=new T.InterleavedBuffer(w,8)
 for(const [i,key] of ['position','normal','color'].entries())geom.setAttribute(key,new T.InterleavedBufferAttribute(vertices,3,3*i))
 geom.setAttribute('skinIndex',new T.InterleavedBufferAttribute(skin,4,0))
 geom.setAttribute('skinWeight',new T.InterleavedBufferAttribute(skin,4,4,true))
 const ids=new Uint16Array(data,start+n*20,count)
 if(ids.some(i=>i>=n))throw Error('生物三角面錯誤')
 geom.setIndex(new T.BufferAttribute(ids.slice(),1))
 return geom
}
export function unpack(input){
 const data=input instanceof ArrayBuffer?input:input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength)
 const start=new DataView(data).getUint32(0,true)+4
 if(start%4||start>data.byteLength||start>1048576)throw Error('模型索引長度錯誤')
 const header=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,start-4)))
 if(data.byteLength!==start+header.size)throw Error('模型長度不合')
 const fresh=new Map()
 let pos=0
 for(const item of header.objects){
  const {name,n,count,bones,offset}=item
  if(fresh.has(name)||!name||pos!==offset||!Number.isInteger(n)||n<=0||!Number.isInteger(count)||count%3||count<=0)throw Error('模型記錄錯誤 '+name)
  if(item.format===52){
   const geometry=compact52(data,start+pos,item)
   geometry.name=name;geometry.userData.shared47=true;geometry.computeBoundingSphere()
   fresh.set(name,{geometry,bones});pos+=n*20+count*2
   continue
  }
  const g=new T.BufferGeometry(),f=new T.InterleavedBuffer(new Float32Array(data,start+pos,9*n),9)
  for(const [i,k] of ['position','normal','color'].entries())g.setAttribute(k,new T.InterleavedBufferAttribute(f,3,3*i))
  pos+=36*n
  const indices=new Uint32Array(data,start+pos,count)
  g.setIndex(new T.BufferAttribute(indices,1))
  pos+=4*count
  if(bones){
   const weights=new T.InterleavedBuffer(new Float32Array(data,start+pos,n*8),8)
   g.setAttribute('skinIndex',new T.InterleavedBufferAttribute(weights,4,0))
   g.setAttribute('skinWeight',new T.InterleavedBufferAttribute(weights,4,4));pos+=32*n
  }
  g.name=name;g.userData.shared47=true;g.computeBoundingSphere()
  fresh.set(name,{geometry:g,bones})
 }
 if(pos!==header.size)throw Error('模型資料不完整')
 for(const [k,v] of fresh)bank.set(k,v)
 return header
}
export const library=['scenery','ungulates','residents','woods49','timber52']
export async function loadScenery(){
 await Promise.all(library.map(async file=>{
  const r=await asset137('assets/earth/'+file+'.bin')
  if(!r.ok)throw Error('缺少模型 '+file)
  unpack(await r.arrayBuffer())
 }))
}
export function animateSpecimen(name,material){
 const base=bank.get(name)
 if(!base?.bones)return null
 const mesh=new T.SkinnedMesh(base.geometry,material),joints={},bones=[]
 for(const [key,parent,x,y,z] of base.bones){
  const bone=new T.Bone(),above=joints[parent]
  bone.name=key;bone.position.set(x,y,z)
  if(above)bone.position.sub(above.userData.rest)
  bone.userData.rest=new T.Vector3(x,y,z)
  ;(above||mesh).add(bone)
  bones.push(bone);joints[key]=bone
 }
 mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones))
 mesh.castShadow=mesh.receiveShadow=true
 mesh.name=name;mesh.frustumCulled=false
 return {mesh,joints}
}
