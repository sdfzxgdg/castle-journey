import {forestSprays} from './art/crown114.mjs.js'
import {standingCrown} from './art/forest108.mjs.js'
// Static instance rows belong to one draw per level. Keep the source immutable
// and change only the slots that actually crossed a boundary. A removal swaps
// the last live row into the gap, so no tree can be drawn at two levels.
import * as T from './vendor/three.module.min.js'
const source=m=>({matrix:m.instanceMatrix.array.slice(),color:m.instanceColor.array.slice()})
function draw(mesh,rows){
 const n=mesh.count,ids=new Int32Array(n),slots=new Int32Array(n).fill(-1)
 const M=mesh.instanceMatrix,C=mesh.instanceColor
 M.setUsage(T.DynamicDrawUsage);C.setUsage(T.DynamicDrawUsage)
 // Separate sparse edits in large draws without issuing a GL call per tree.
 // Sparse crown changes used to upload the untouched rows between two distant trees.
 // Keep contiguous runs mergeable by Three and bound the work for huge groups.
 const regions=Math.max(1,Math.min(96,Math.ceil(n/48))),width=Math.ceil(n/regions)
 const first=new Int32Array(regions).fill(n),last=new Int32Array(regions).fill(-1)
 let dirty=false
 mesh.visible=false;mesh.count=0
 function write(i,slot){
  ids[slot]=i;slots[i]=slot
  for(let k=0;k<16;k++)M.array[16*slot+k]=rows.matrix[16*i+k]
  for(let k=0;k<3;k++)C.array[3*slot+k]=rows.color[3*i+k]
  const k=Math.floor(slot/width)
  first[k]=Math.min(first[k],slot);last[k]=Math.max(last[k],slot);dirty=true
 }
 function put(i,keep){
  const slot=slots[i]
  if(keep){
   if(slot<0)write(i,mesh.count++)
  }else if(slot>=0){
   const tail=--mesh.count
   if(slot<tail)write(ids[tail],slot)
   slots[i]=-1
  }
 }
 function commit(){
  mesh.visible=mesh.count>0
  if(!dirty)return
  // A culled draw may have missed its previous upload. Preserve that range.
  for(const prev of M.updateRanges){
   const start=prev.start/16,end=start+prev.count/16-1
   const k=Math.floor(start/width)
   first[k]=Math.min(first[k],start);last[k]=Math.max(last[k],end)
  }
  M.clearUpdateRanges();C.clearUpdateRanges()
  for(let k=0;k<regions;k++)if(last[k]>=first[k]){
   const count=last[k]-first[k]+1
   M.addUpdateRange(first[k]*16,count*16);C.addUpdateRange(first[k]*3,count*3)
   first[k]=n;last[k]=-1
  }
  M.needsUpdate=C.needsUpdate=true
  dirty=false
 }
 return {put,commit}
}
function companion(group,model,g){
 const m=new T.InstancedMesh(g,model.material,model.count)
 m.customDepthMaterial=model.customDepthMaterial
 m.name=model.name;m.layers.mask=model.layers.mask
 m.receiveShadow=model.receiveShadow;m.castShadow=model.castShadow
 m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(model.count*3),3)
 m.boundingSphere=model.boundingSphere.clone()
 group.add(m)
 return m
}
// The entrance mixes small plants and many pieces per crown. Group neighbouring
// fragments into small patches, not a single 275 m switch for the whole district.
export function forestEntrance(group){
 const eye=new T.Frustum(),proj=new T.Matrix4(),transform=new T.Matrix4()
 const local=new T.Sphere(),world=new T.Sphere(),pad=new T.Sphere(),batches=[]
 const dir=new T.Vector3(),old=new T.Vector3(),last=new T.Vector3(1e8,0,0)
 const observer={value:new T.Vector3()}
 let quality,fogRange=0,fov,aspect,far
 function add(mesh,simple,reach){
  const rows=source(mesh),cells=new Map()
  const shrub=mesh.name==='bush'||mesh.name==='leaves'
  if(shrub)simple=forestSprays(mesh,observer)
  const geom=mesh.geometry
  if(!geom.boundingSphere)geom.computeBoundingSphere()
  local.copy(geom.boundingSphere)
  if(simple){
   if(!simple.boundingSphere)simple.computeBoundingSphere()
   local.union(simple.boundingSphere)
  }
  const bounds=new T.Sphere()
  for(let i=0;i<mesh.count;i++){
   transform.fromArray(rows.matrix,i*16)
   world.copy(local).applyMatrix4(transform)
   world.radius+=.15+.025*transform.getMaxScaleOnAxis()
   bounds.union(world);world.center.add(group.position)
   const x=Math.floor(world.center.x/13),z=Math.floor(world.center.z/13),key=x*1024+z
   let cell=cells.get(key)
   if(!cell){
    cell={sphere:new T.Sphere(),ids:[],level:0}
    cells.set(key,cell)
   }
   cell.ids.push(i);cell.sphere.union(world)
  }
  mesh.boundingSphere=bounds
  const low=simple&&draw(companion(group,mesh,simple),rows)
  batches.push({high:draw(mesh,rows),low,reach,shrub,cells:[...cells.values()]})
 }
 function update(p,q,camera,distance){
  // The forest mist thins gradually on departure. Do not reveal the entire
  // understorey at once when rising above the trail or flying back out.
  const range=(q?153:123)+Math.max(0,distance-84)*2.75+Math.max(0,camera.position.y-208)*3.5
  observer.value.copy(camera.position)
  camera.getWorldDirection(dir)
  if(q===quality&&Math.abs(range-fogRange)<2&&camera.position.distanceToSquared(last)<1&&dir.dot(old)>.9995&&
    camera.fov===fov&&camera.aspect===aspect&&camera.far===far)return
  quality=q;fogRange=range;fov=camera.fov;aspect=camera.aspect;far=camera.far
  old.copy(dir);last.copy(camera.position)
  eye.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const {high,low,reach,shrub,cells} of batches){
   const limit=Math.min(reach?reach*(q?1:.7):Infinity,range)
   for(const cell of cells){
    const s=cell.sphere,d=s.center.distanceTo(last)
    pad.copy(s);pad.radius+=3+d*.052
    const on=d<=limit+s.radius+(cell.level?7:1)&&
      (s.center.distanceToSquared(p)<(s.radius+44)**2||eye.intersectsSphere(pad))
    const level=!on?0:low&&(shrub?d>160+s.radius+(cell.level===2?8:0):!q||d>275+(cell.level===2?14:0))?1:2
    if(level===cell.level)continue
    cell.level=level
    for(const i of cell.ids){
     high.put(i,level===2)
     if(low)low.put(i,level===1)
    }
   }
   high.commit();if(low)low.commit()
  }
 }
 return {add,update}
}

// Outside the entrance, distance belongs to the tree, not to the edge of a
// 155/441 m tile. The camera and sun see the same selected crown and trunk.
export function forestCanopy(scene){
 const groups=[],eye=new T.Frustum(),proj=new T.Matrix4()
 function add(trunk,{low,detail,leaf,body},close,sparse){
  const rows=source(leaf),balls=[],transform=new T.Matrix4()
  const shape=new T.Box3(),box=new T.Box3(),bounds=new T.Sphere()
  const oak=low.geometry.type==='IcosahedronGeometry'
  const growth=oak?standingCrown(close,leaf,low):null
  if(growth){close=growth.near;sparse=growth.far}
  const full=companion(scene,leaf,close),thin=companion(scene,leaf,sparse)
  full.customDepthMaterial=leaf.customDepthMaterial
  for(const g of [low.geometry,detail.geometry,close,leaf.geometry,sparse,body?.geometry]){
   if(!g)continue
   if(!g.boundingBox)g.computeBoundingBox()
   shape.union(g.boundingBox)
  }
  // Include the trunk base, the distant crown and the leaf shader's breeze.
  shape.expandByPoint(new T.Vector3(-1,-.12,-1))
  shape.expandByPoint(new T.Vector3(1,1.08,1))
  for(let i=0;i<leaf.count;i++){
   transform.fromArray(rows.matrix,i*16)
   const s=box.copy(shape).applyMatrix4(transform).getBoundingSphere(new T.Sphere())
   s.radius+=1+.026*transform.getMaxScaleOnAxis()
   bounds.union(s)
   const x=transform.elements[12],z=transform.elements[14],y=transform.elements[13]+.68*transform.elements[5]
   // A stable few metres of variation also separate similarly spaced trees.
   const offset=7*Math.sin(x*1.7+z*2.3)
   balls.push({s,x,y,z,offset,level:0,wood:false,stem:false})
  }
  for(const m of [full,thin,leaf])m.boundingSphere=bounds
  thin.castShadow=false
  const draws=[null,draw(low,source(low)),draw(detail,source(detail)),draw(thin,rows),draw(leaf,rows),draw(full,rows)]
  groups.push({growth,balls,bounds,draws,wood:body&&draw(body,source(body)),stem:draw(trunk,source(trunk))})
 }
 function screen(camera,sun,q){
  if(!groups.length)return
  camera.updateWorldMatrix(true,false)
  eye.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  sun.updateMatrixWorld(true);sun.target.updateMatrixWorld(true);sun.shadow.updateMatrices(sun)
  const shade=sun.shadow.getFrustum(),pos=camera.position
  const horizon=q?3580:2290,bark=q?1310:750
  for(const group of groups){
   const {growth,balls,bounds,draws,wood,stem}=group
   growth?.set(pos,q)
   const inRange=pos.distanceToSquared(bounds.center)<(bounds.radius+horizon+30)**2
   if(!inRange&&!group.active)continue
   group.active=inRange
   for(let i=0;i<balls.length;i++){
    const tree=balls[i],old=tree.level
    const dx=pos.x-tree.x,dy=pos.y-tree.y,dz=pos.z-tree.z
    const d2=dx*dx+dy*dy+dz*dz
    let level=0,branch=false,trunk=false,core=false
    if(inRange&&d2<(horizon+(old||tree.core?24:0))**2){
     const seen=eye.intersectsSphere(tree.s)
     if(seen||d2<285*285&&shade.intersectsSphere(tree.s)){
      const d=Math.sqrt(d2)+tree.offset
      // Enter at the inner threshold, leave slightly farther out. There is
      // no global change at 233 m altitude when descending over the forest.
      if(growth){
       const projected=Math.sqrt(d2)/(q?1:.71)
       level=projected<121+(old===5?6:0)?5:projected<190+(old>=4?9:0)?4:
         projected<419+(old>=3?12:0)?3:0
       core=seen&&projected>152-(tree.core?9:0)
      }else level=q&&d<154+(old>=5?11:0)?5:
            d<(q?218:154)+(old>=4?14:0)?4:
            d<(q?355:261)+(old>=3?17:0)?3:
            d<(q?544:390)+(old>=2?23:0)?2:1
      if(!seen&&level<4)level=0
      // From above, fine branch forks are behind the crown. Keep the
      // same near approach on foot and retain a continuous visible trunk.
      const overhead=T.MathUtils.smoothstep(dy,36,91)
      branch=!!wood&&level>=4&&d<(q?174-81*overhead:115-49*overhead)+(tree.wood?13:0)
      trunk=(core||!!level)&&!branch&&d<bark+(tree.stem?22:0)
     }
    }
    if(growth&&core!==!!tree.core){draws[1].put(i,core);tree.core=core}
    if(level!==old){
     if(old)draws[old].put(i,false)
     if(level)draws[level].put(i,true)
     tree.level=level
    }
    if(branch!==tree.wood){wood.put(i,branch);tree.wood=branch}
    if(trunk!==tree.stem){stem.put(i,trunk);tree.stem=trunk}
   }
   for(let j=1;j<draws.length;j++)draws[j].commit()
   if(wood)wood.commit()
   stem.commit()
  }
 }
 return {add,screen}
}
