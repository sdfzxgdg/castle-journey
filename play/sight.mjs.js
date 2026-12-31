// Filter large instanced draws without adding one draw call per spatial cell.
// Preserve the shadow neighbourhood in all directions. The original transforms
// never move, so the world bounds remain valid as the instance count shrinks.
export function visibility(T,X,Z){
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),dir=new T.Vector3()
 const last=new T.Vector3(1e8,0,0),old=new T.Vector3()
 let high=null,fov=0,aspect=0
 function moved(camera,q){
  camera.getWorldDirection(dir)
  if(q===high&&camera.position.distanceToSquared(last)<4&&dir.dot(old)>.998&&
    camera.fov===fov&&camera.aspect===aspect)return false
  high=q;fov=camera.fov;aspect=camera.aspect;last.copy(camera.position);old.copy(dir)
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  return true
 }
 function filter(mesh,dist,forest){
  let n=mesh.count
  if(n<68)return null
  const byCell=new Map(),m=mesh.instanceMatrix.array,c=mesh.instanceColor.array
  for(let i=0;i<n;i++){
   const j=16*i,x=m[j+12],y=m[j+13],z=m[j+14]
   const key=Math.floor(x/21)*512+Math.floor(z/21)
   let cell=byCell.get(key)
   if(!cell){cell={indices:[],bounds:new T.Box3(),on:-1};byCell.set(key,cell)}
   const r=Math.hypot(m[j],m[j+1],m[j+2],m[j+4],m[j+5],m[j+6],m[j+8],m[j+9],m[j+10])
   cell.bounds.expandByPoint(new T.Vector3(X+x-r,y-r,Z+z-r))
   cell.bounds.expandByPoint(new T.Vector3(X+x+r,y+r,Z+z+r))
   cell.indices.push(i)
  }
  let cells=[...byCell.values()]
  if(cells.length<2)return null
  for(const cell of cells){
   cell.s=cell.bounds.getBoundingSphere(new T.Sphere())
   cell.m=new Float32Array(cell.indices.length*16);cell.c=new Float32Array(cell.indices.length*3)
   for(let [to,i] of cell.indices.entries()){
    for(let k=0;k<16;k++)cell.m[16*to+k]=m[16*i+k]
    for(let k=0;k<3;k++)cell.c[3*to+k]=c[3*i+k]
   }
   delete cell.indices;delete cell.bounds
  }
  for(const a of [mesh.instanceMatrix,mesh.instanceColor])a.setUsage(T.DynamicDrawUsage)
  const temp=new T.Sphere()
  return function select(p,near){
   let changed=false
   const reach=Math.min(dist?dist*(high?1:.7):Infinity,forest&&near?(high?153:123):Infinity)
   for(let cell of cells){
    const s=cell.s,d=s.center.distanceTo(last)
    temp.copy(s);temp.radius+=4+d*.078
    const keep=d<=reach+s.radius+1&&(
     s.center.distanceToSquared(p)<(s.radius+44)**2||frustum.intersectsSphere(temp))
    if(keep!==cell.on){cell.on=keep;changed=true}
   }
   if(!changed)return
   let a=0
   for(const cell of cells)if(cell.on){m.set(cell.m,a*16);c.set(cell.c,a*3);a+=cell.c.length/3}
   mesh.count=a
   for(const b of [mesh.instanceMatrix,mesh.instanceColor]){
    b.clearUpdateRanges();if(a)b.addUpdateRange(0,a*b.itemSize);b.needsUpdate=true
   }
  }
 }
 return {filter,moved}
}
