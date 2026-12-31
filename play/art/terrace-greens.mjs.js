// The original hedges used a single distance for a vertical slice from
// the parapet to the crown. A lookout over a 1.64 km island can resolve
// very different scales inside that slice. Keep stable local packets.
import * as T from '../vendor/three.module.min.js'
import {skyX,skyZ} from '../atlas.mjs.js'
import {sprays,leaves} from './canopy.mjs.js'
import {occult,beneathLid} from './sky-pages52.mjs.js'
const {min,max,sqrt,floor}=Math
const site=new T.Vector3(skyX,0,skyZ)
const patches=new WeakMap()
export function projectGarden(root,view,lamp,eye){
 const atlases=patches.get(root)
 if(!atlases)return
 for(const draw of atlases)draw(view,lamp,eye)
}
export function windCrops(root,rows,slots,paint,title,limit,bands,shade=false){
 if(!rows.length)return ()=>{}
 const cells=new Map(),a=new T.Object3D(),tint=new T.Color()
 let unit=0
 for(const g of slots){
  if(!g.boundingSphere)g.computeBoundingSphere()
  unit=max(unit,g.boundingSphere.radius+g.boundingSphere.center.length()+.034)
 }
 // Geometry is independent of order. Write each packet once, preserving
 // the source transform and tint across culling and all detail levels.
 for(const row of rows){
  const [x,y,z,w,h,d]=row,k=floor(x/81)*2048+floor(y/74)*42+floor(z/81)
  let c=cells.get(k)
  if(!c)cells.set(k,c={items:[],box:new T.Box3(),span:new T.Box3(),level:2,last:-2})
  c.items.push(row)
  const r=max(w,h,d)*unit
  c.span.expandByPoint(a.position.set(x,y,z))
  c.box.expandByPoint(a.position.set(x-r,y-r,z-r))
  c.box.expandByPoint(a.position.set(x+r,y+r,z+r))
 }
 const M=new Float32Array(16*rows.length),C=new Float32Array(3*rows.length)
 const all=[...cells.values()]
 let j=0
 const total=new T.Box3()
 for(const c of all){
  const start=j
  for(const [x,y,z,w,h,d,col,yaw=0,pitch=0,roll=0] of c.items){
   a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(pitch,yaw,roll,'YXZ');a.updateMatrix()
   a.matrix.toArray(M,16*j);tint.set(col).toArray(C,3*j);j++
  }
  c.n=j-start;c.items=null;c.M=M.subarray(start*16,j*16);c.C=C.subarray(start*3,j*3)
  total.union(c.box)
  c.ball=c.box.getBoundingSphere(new T.Sphere())
  c.box.translate(site)
 }
 const objects=slots.map((g,i)=>{
  const o=new T.InstancedMesh(g,paint,rows.length)
  o.name=title+'・'+(i+1);o.receiveShadow=true
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*rows.length),3).setUsage(T.DynamicDrawUsage)
  o.boundingSphere=total.getBoundingSphere(new T.Sphere())
  o.visible=false;o.count=0;root.add(o)
  return o
 })
 // Unprojected CPU tools see the full low-detail model.
 const low=objects.at(-1)
 low.instanceMatrix.array.set(M);low.instanceColor.array.set(C);low.count=rows.length;low.visible=true
 let on=true,active=false,lite=false
 const jobs=patches.get(root)??[]
 patches.set(root,jobs)
 jobs.push((view,lamp,eye)=>{
  if(!on)return
  let changed=false,shadow=false
  for(const c of all){
   const {center:u,radius}=c.ball,i=c.level
   const sun=shade&&i===0&&!lite&&lamp.intersectsBox(c.box)
   const seen=view.intersectsBox(c.box)&&!beneathLid(eye,c.box)&&!occult(eye,u.x,u.y,u.z,radius)
   const state=sun||seen?i:-1
   if(state!==c.last){changed=true;c.last=state}
   shadow||=sun
  }
  objects[0].castShadow=shadow
  if(!changed){
   if(!active)for(const o of objects)o.visible=o.count>0
   active=true
   return
  }
  for(const o of objects)o.count=0
  for(const c of all){
   if(c.last<0)continue
   const o=objects[c.last],k=o.count
   o.instanceMatrix.array.set(c.M,16*k);o.instanceColor.array.set(c.C,3*k)
   o.count+=c.n
  }
  for(const o of objects){
   o.visible=o.count>0
   if(o.visible)for(const b of [o.instanceMatrix,o.instanceColor]){
    b.clearUpdateRanges();b.addUpdateRange(0,b.itemSize*o.count);b.needsUpdate=true
   }
  }
  active=true
 })
 return (d,p,minimal=false)=>{
  lite=minimal
  on=d<limit
  if(!on){active=false;for(const o of objects)o.visible=false;return}
  if(!active)for(const o of objects)o.visible=o.count>0
  const x=p.x-skyX,z=p.z-skyZ,y=p.y
  for(const c of all){
   const {min:l,max:h}=c.span
   const dx=max(0,x-h.x,l.x-x),dy=max(0,y-h.y,l.y-y),dz=max(0,z-h.z,l.z-z)
   const r=sqrt(dx*dx+dy*dy+dz*dz)*(minimal?1.43:1)
   c.level=r<bands[0]+(c.level===0?26:0)?0:r<bands[1]+(c.level<2?47:0)?1:2
  }
 }
}
export function garlands(root,rows,type,title,limit,shade=false){
 return windCrops(root,rows,[0,1,2].map(j=>sprays(type,j)),leaves(),title,limit,[shade?201:76,572],shade)
}
