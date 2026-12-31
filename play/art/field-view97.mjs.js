// Explicit opt-in for the static world-coordinate buffers of floorLife
// and fleabane. No shadow casters, water layers or animal transforms.
// The draw prefix is a stable subsequence of immutable source rows.
import * as T from '../vendor/three.module.min.js'
export function fieldView97(){
 const batches=new Map(),frustum=new T.Frustum(),vp=new T.Matrix4(),prev=new T.Matrix4()
 function add(mesh,wind=false){
  if(!mesh||mesh.count<16||mesh.castShadow||mesh.layers.mask!==1||!mesh.instanceColor)return
  const n=mesh.count,matrix=mesh.instanceMatrix,tint=mesh.instanceColor
  const src=matrix.array.slice(),rgb=tint.array.slice(),bounds=new Float32Array(n*4)
  const ids=new Uint32Array(n)
  for(let j=0;j<n;j++)ids[j]=j
  matrix.setUsage(T.DynamicDrawUsage);tint.setUsage(T.DynamicDrawUsage)
  batches.set(mesh,{n,src,rgb,bounds,ids,wind,geometry:null,dirty:true})
  mesh.addEventListener('dispose',()=>batches.delete(mesh))
 }
 function updateBounds(g,t){
  // Root-relative radii contain every shrunken grass pose too. Its
  // shader only shortens Y and adds horizontal wind (< 1.23 * X scale
  // at maximum wind 1.79). Re-evaluate when the full blade LOD changes.
  if(!g.boundingSphere)g.computeBoundingSphere()
  const radius=g.boundingSphere.center.length()+g.boundingSphere.radius
  for(let j=0;j<t.n;j++){
   const a=t.src,i=j*16,l=j*4
   const sx=Math.hypot(a[i],a[i+1],a[i+2])
   const scale=Math.max(sx,Math.hypot(a[i+4],a[i+5],a[i+6]),Math.hypot(a[i+8],a[i+9],a[i+10]))
   t.bounds[l]=a[i+12];t.bounds[l+1]=a[i+13];t.bounds[l+2]=a[i+14]
   t.bounds[l+3]=radius*scale+(t.wind?1.4*sx:0)+.28
  }
  t.geometry=g
 }
 function compact(m,t,all){
  const b=t.bounds,src=t.src,rgb=t.rgb,ids=t.ids
  const M=m.instanceMatrix.array,C=m.instanceColor.array,F=frustum.planes
  let n=0,first=t.n,last=-1
  outer:for(let j=0;j<t.n;j++){
   if(!all){
    const k=4*j,x=b[k],y=b[k+1],z=b[k+2],r=b[k+3]
    for(let p=0;p<6;p++){
     const plane=F[p],a=plane.normal
     if(a.x*x+a.y*y+a.z*z+plane.constant < -r)continue outer
    }
   }
   if(ids[n]!==j){
    ids[n]=j
    for(let k=0;k<16;k++)M[n*16+k]=src[j*16+k]
    for(let k=0;k<3;k++)C[n*3+k]=rgb[j*3+k]
    first=Math.min(first,n);last=n
   }
   n++
  }
  m.count=n
  // Keep outstanding ranges until the renderer consumes them. A zero
  // count or an off-camera batch need not get uploaded in this frame.
  if(last>=0)for(const a of [m.instanceMatrix,m.instanceColor]){
   if(a.updateRanges.length){a.clearUpdateRanges();a.addUpdateRange(0,a.array.length)}
   else a.addUpdateRange(first*a.itemSize,(last-first+1)*a.itemSize)
   a.needsUpdate=true
  }
 }
 function screen(camera){
  camera.updateWorldMatrix(true,false)
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const changed=!vp.equals(prev)
  if(changed){prev.copy(vp);frustum.setFromProjectionMatrix(vp)}
  for(const [m,t] of batches){
   if(!m.visible){t.dirty=true;continue}
   if(m.castShadow||m.layers.mask!==1){
    if(m.count!==t.n)compact(m,t,true)
    t.dirty=true;continue
   }
   if(!changed&&!t.dirty&&t.geometry===m.geometry)continue
   // scatter() stores the original full-batch sphere. Never derive
   // an exclusion bound from the compact prefix.
   if(!frustum.intersectsObject(m)){t.dirty=true;continue}
   if(t.geometry!==m.geometry)updateBounds(m.geometry,t)
   compact(m,t,false);t.dirty=false
  }
 }
 return {add,screen}
}
