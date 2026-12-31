import * as T from '../vendor/three.module.min.js'
// One complete tree per cell assignment. Keep original position, normal and
// colour buffers for both distances. Never separate two edges of the same band.
const trunks=new WeakMap()
export function recordStem(batch,x,z){
 let list=trunks.get(batch)
 if(!list)trunks.set(batch,list=[])
 const row={x,z,start:batch.idx.length,far:[],end:0}
 list.push(row)
 let prev
 return (ring,first)=>{
  if(first)prev=null
  // Keep both ends, the bend of each root and every trunk cross-section.
  const next=ring.filter((_,j)=>!(j%2))
  if(prev)for(let i=0;i<next.length;i++){
   const j=i?i-1:next.length-1
   row.far.push(prev[j],next[j],prev[i],next[j],next[i],prev[i])
  }
  prev=next
  row.end=batch.idx.length
 }
}
export function stemBeds(mesh,batch,size){
 const list=trunks.get(batch),cells=new Map(),g=mesh.geometry,I=g.index.array
 if(!list?.length||list[0].start!==0)return ()=>{}
 const point=new T.Vector3(),pos=g.attributes.position
 for(let i=0;i<list.length;i++){
  const t=list[i],id=Math.floor(t.x/size)*8192+Math.floor(t.z/size)
  let c=cells.get(id)
  if(!c)cells.set(id,c={near:[],far:[],box:new T.Box3(),edge:136+id%37})
  c.far.push(...t.far)
  const end=list[i+1]?.start??I.length
  for(let k=t.start;k<end;k++){
   c.near.push(I[k])
   if(k>=t.end)c.far.push(I[k]) // every fork and hanging vine
   c.box.expandByPoint(point.fromBufferAttribute(pos,I[k]))
  }
 }
 const patches=[]
 for(const {near,far,box,edge} of cells.values()){
  const geom=new T.BufferGeometry()
  for(const key in g.attributes)geom.setAttribute(key,g.attributes[key])
  const index=new I.constructor(near.length+far.length)
  index.set(near);index.set(far,near.length)
  geom.setIndex(new T.BufferAttribute(index,1));geom.setDrawRange(0,near.length)
  geom.boundingBox=box.expandByScalar(1)
  geom.boundingSphere=box.getBoundingSphere(new T.Sphere())
  if(!patches.length)mesh.geometry=geom
  else{
   const sub=new T.Mesh(geom,mesh.material)
   sub.name=mesh.name;sub.layers.mask=mesh.layers.mask
   sub.castShadow=mesh.castShadow;sub.receiveShadow=mesh.receiveShadow
   sub.matrixAutoUpdate=false;mesh.add(sub)
  }
  patches.push({geom,box,edge,full:near.length,low:far.length,near:true})
 }
 trunks.delete(batch)
 return p=>{
  if(!mesh.visible)return
  for(const c of patches){
   const close=c.box.distanceToPoint(p)<c.edge+(c.near?28:0)
   if(close===c.near)continue
   c.near=close
   c.geom.setDrawRange(close?0:c.full,close?c.full:c.low)
  }
 }
}
