// Static, world-space woody and flowering plants only. Keep the union of
// the camera, the directional sun and (for an actual lake redraw) its
// reflected frustum. Unmanaged mirror layers always keep the full stand.
import * as T from './vendor/three.module.min.js'
export function detailedStands(waterLayer=0){
 const reflected=new T.Frustum(),waterMask=waterLayer?1<<waterLayer:0
 const active=[],store=new WeakMap(),eye=new T.Frustum(),projection=new T.Matrix4()
 const transform=new T.Matrix4()
 function enable(m){
  if(!store.has(m)&&(m.count<8||!m.instanceColor||(m.layers.mask&~waterMask)!==1))return
  let t=store.get(m)
  if(!t){
   const matrix=m.instanceMatrix,color=m.instanceColor
   matrix.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage)
   t={mesh:m,n:m.count,base:matrix.array.slice(),tint:color.array.slice(),
      selected:new Uint8Array(m.count).fill(1),balls:new Map()}
   store.set(m,t)
  }
  t.casts=m.castShadow;active.push(t)
 }
 function bounds(t){
  const m=t.mesh,g=m.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  const list=[],union=new T.Sphere()
  for(let j=0;j<t.n;j++){
   transform.fromArray(t.base,j*16)
   const s=g.boundingSphere.clone().applyMatrix4(transform)
   // Leaf shader displaces the tips up to .019 local units.
   s.radius+=1+.026*transform.getMaxScaleOnAxis()
   union.union(s);list.push(s)
  }
  const record={list,union}
  t.balls.set(g,record);return record
 }
 function select(t,sun,mirrorEye){
  const m=t.mesh,{list,union}=t.balls.get(m.geometry)??bounds(t)
  m.boundingSphere=union
  const other=(m.layers.mask&~waterMask)!==1
  const lake=!!(m.layers.mask&waterMask)&&mirrorEye
  const nearSun=t.casts&&sun.intersectsSphere(union)
  if(waterMask&&!other&&!nearSun&&!eye.intersectsSphere(union)&&!(lake&&reflected.intersectsSphere(union))){
   m.visible=false;return
  }
  let changed=false,casts=false,any=false
  for(let j=0;j<t.n;j++){
   const s=list[j],shade=t.casts&&(other||nearSun&&sun.intersectsSphere(s))
   const keep=+(other||shade||eye.intersectsSphere(s)||!!(lake&&reflected.intersectsSphere(s)))
   casts||=shade;any||=!!keep
   if(t.selected[j]!==keep){t.selected[j]=keep;changed=true}
  }
  m.visible=any;m.castShadow=casts
  if(!changed)return
  let n=0
  const M=m.instanceMatrix.array,C=m.instanceColor.array
  for(let i=0;i<t.n;i++)if(t.selected[i]){
   for(let j=0;j<16;j++)M[n*16+j]=t.base[i*16+j]
   for(let j=0;j<3;j++)C[n*3+j]=t.tint[i*3+j]
   n++
  }
  m.count=n
  if(n)for(const a of [m.instanceMatrix,m.instanceColor]){
   a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
  }
 }
 function screen(camera,light,mirror=null){
  if(!active.length)return
  camera.updateWorldMatrix(true,false)
  eye.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  light.updateMatrixWorld(true);light.target.updateMatrixWorld(true)
  light.shadow.updateMatrices(light)
  const sun=light.shadow.getFrustum()
  if(mirror)reflected.setFromProjectionMatrix(projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse))
  for(const t of active)select(t,sun,!!mirror)
 }
 return {enable,screen,reset(){
  // The outdoor retile owns range and shadow policy. Restore its state
  // before it picks the next leaf resolution, even after a hidden frame.
  if(waterMask)for(const t of active){t.mesh.visible=true;t.mesh.castShadow=t.casts}
  active.length=0
 }}
}
