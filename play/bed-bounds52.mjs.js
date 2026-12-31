// Retain the exact uploaded vertex attributes and normals. A long strip of
// road-spanning geology used to be redrawn in its entirety in both the eye
// and 64 m shadow views. Give each set of faces a conservative local bound.
// Only opaque, fixed-index, non-skinned and non-instanced batches opt in.
import * as T from './vendor/three.module.min.js'
export function separateBeds(mesh,size,reach=1){
 const g=mesh.geometry,pos=g.attributes.position,I=g.index.array
 if(mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.material.transparent||g.groups.length||Array.isArray(mesh.material)||I.length%3||g.drawRange.start||g.drawRange.count!==Infinity)throw Error('Unsupported terrain batch')
 const set=new Map(),div=1/(3*size),p=new T.Vector3()
 function code(i){
  const a=I[i],b=I[i+1],c=I[i+2]
  return Math.floor((pos.getX(a)+pos.getX(b)+pos.getX(c))*div)*8192+Math.floor((pos.getZ(a)+pos.getZ(b)+pos.getZ(c))*div)
 }
 for(let i=0;i<I.length;i+=3){
  const k=code(i)
  let s=set.get(k)
  if(!s)set.set(k,s={n:0,box:new T.Box3()})
  s.n+=3
 }
 if(set.size===1)return mesh
 for(const s of set.values()){s.index=new I.constructor(s.n);s.n=0}
 for(let i=0;i<I.length;i+=3){
  const a=set.get(code(i))
  for(let j=i;j<i+3;j++){
   a.index[a.n++]=I[j]
   a.box.expandByPoint(p.fromBufferAttribute(pos,I[j]))
  }
 }
 let j=0
 for(const a of set.values()){
  const geo=new T.BufferGeometry()
  for(const k in g.attributes)geo.setAttribute(k,g.attributes[k])
  geo.setIndex(new T.BufferAttribute(a.index,1))
  geo.boundingBox=a.box.expandByScalar(reach)
  geo.boundingSphere=a.box.getBoundingSphere(new T.Sphere())
  if(!j++)mesh.geometry=geo
  else{
   const m=new T.Mesh(geo,mesh.material)
   m.name=mesh.name
   m.castShadow=mesh.castShadow;m.receiveShadow=mesh.receiveShadow
   m.layers.mask=mesh.layers.mask;m.renderOrder=mesh.renderOrder
   m.matrixAutoUpdate=false
   // Three tests each descendant of a visible object independently.
   // The parent's sector visibility continues to hide the whole group.
   mesh.add(m)
  }
 }
 return mesh
}
