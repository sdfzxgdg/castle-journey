// Spatial pages for the exterior city. Geometry and walk surfaces stay
// fixed. A page is hidden only if it misses the camera or a whole inflated
// bound projects into a *solid* part of the existing stone terraces.
// The shadow view has independent coverage including off-camera casters.
import * as T from '../vendor/three.module.min.js'
import {skyX,skyZ,tiers,skyBands,skyBase} from '../atlas.mjs.js'
const {min,max,floor,abs,sqrt}=Math
const city=new T.Vector3(skyX,0,skyZ)
// Each tier really has a capped cylinder, and is supported by all tiers
// below it. Stay well inside the inscribed radius of the 192-sided walls.
// The last three cylinders fit inside the continuous lower hemisphere.
// The shadow projection used to jump almost tenfold when crossing
// r=832, because it started following the sea 800 m below the sill.
// The hull is close to masonry on *either* side of the rim. Distance
// here controls the size of the shadow map only, never landing support.
export function lightReach(r,y,eyeY,aboveGround,inside){
 if(inside)return eyeY-y
 if(r>1568||y<91||y>2580)return aboveGround
 let near=Infinity
 for(const [radius,sill] of skyBands){
  const delta=max(0,r-radius)
  // Include the facade as well as the walkable upper surface.
  near=min(near,Math.hypot(delta,max(0,y-sill-73,sill-103-y)))
 }
 // Low forks to treetop and the underside of the hanging island.
 near=min(near,Math.hypot(max(0,r-543),max(0,y-1760,1320-y)),
  Math.max(0,Math.hypot(r,max(0,810-y))-499)+max(0,y-810))
 return min(aboveGround,max(4,eyeY-y+22)+.528*near)
}
const opaque=tiers.map(([r,h])=>[r-4,782,h-4]).concat([[443,623,806],[346,476,806],[167,368,806]])
// The raised garden and gallery have real meadow lids but hollow sides.
// Only cull downward sightlines through the actual, inset top discs.
// Projecting the entire world-space box (instead of a sphere) keeps long,
// shallow pages below the terrace from leaking through the old test.
const lids=[[skyBase+194,227],[skyBase+139,312],...[...tiers].reverse().map(([r,y])=>[y,r-5])]
export function beneathLid(eye,box){
 const {min:l,max:h}=box
 if(eye.y<=h.y+4)return false
 for(let i=eye.hasGarden119?0:2;i<lids.length;i++){
  const y=lids[i][0]
  if(y<=h.y+.4)break
  if(y>=eye.y-3)continue
  const r=lids[i][1],t=(eye.y-y)/(eye.y-l.y),u=(eye.y-y)/(eye.y-h.y)
  const w=(h.x-l.x)*.5,d=(h.z-l.z)*.5
  const x=l.x+w-skyX-eye.x,z=l.z+d-skyZ-eye.z
  // Both projected rectangles must fit. Their convex hull then also fits.
  if((abs(eye.x+t*x)+w*t)**2+(abs(eye.z+t*z)+d*t)**2>=r*r)continue
  if((abs(eye.x+u*x)+w*u)**2+(abs(eye.z+u*z)+d*u)**2<r*r)return true
 }
 return false
}
export function occult(eye,X,Y,Z,R){
 const vx=X-eye.x,vy=Y-eye.y,vz=Z-eye.z
 const n=vx*vx+vz*vz,axis=n>1e-8?-(vx*eye.x+vz*eye.z)/n:1
 // The envelope of a segment from eye to any point in the sphere is
 // a cone with radius t*R at fraction t. Test interior witnesses only.
 for(const [r,a,b] of opaque){
  if(max(eye.y,Y+R)<=a||min(eye.y,Y-R)>=b)continue
  let lo=.002,hi=.998
  if(vy>R)lo=max(lo,(a-eye.y)/(vy-R))
  else if(vy<R)hi=min(hi,(a-eye.y)/(vy-R))
  else if(eye.y<=a)continue
  if(vy< -R)lo=max(lo,(b-eye.y)/(vy+R))
  else if(vy> -R)hi=min(hi,(b-eye.y)/(vy+R))
  else if(eye.y>=b)continue
  if(lo>=hi)continue
  const t=min(hi,max(lo,axis)),m=r-t*R
  if(m>0&&(eye.x+t*vx)**2+(eye.z+t*vz)**2<m*m)return true
 }
 return false
}
function pages(mesh,lift=0,local=null,cell=124){
 const g=mesh.geometry,I=g.index.array,P=g.attributes.position.array
 if(mesh.material.transparent||mesh.isInstancedMesh||mesh.isSkinnedMesh||g.groups.length||mesh.layers.mask!==1||g.drawRange.start!==0||g.drawRange.count!==Infinity)throw Error('Sky page format')
 const byCell=new Map(),grid=1/(3*cell),rise=1/(3*min(cell,83))
 const roof=new T.Vector3()
 function code(i){
  const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3
  return floor((P[a]+P[b]+P[c])*grid)*16777216+floor((P[a+1]+P[b+1]+P[c+1])*rise)*4096+floor((P[a+2]+P[b+2]+P[c+2])*grid)
 }
 for(let i=0;i<I.length;i+=3){
  const k=code(i)
  let s=byCell.get(k)
  if(!s)byCell.set(k,s={size:0,box:new T.Box3(),use:3,next:0})
  s.size+=3
 }
 const list=[...byCell.values()]
 const ordered=new I.constructor(I.length)
 let start=0
 for(const s of list){s.start=s.next=start;start+=s.size}
 for(let i=0;i<I.length;i+=3){
  const s=byCell.get(code(i))
  for(let j=i;j<i+3;j++){
   ordered[s.next++]=I[j]
   s.box.expandByPoint(roof.fromArray(P,3*I[j]))
  }
 }
 for(const s of list){
  if(local)s.box.applyMatrix4(local)
  s.box.min.y+=lift;s.box.max.y+=lift
  const ball=s.box.expandByScalar(1.3).getBoundingSphere(new T.Sphere())
  s.X=ball.center.x;s.Y=ball.center.y;s.Z=ball.center.z;s.R=ball.radius
  s.box.translate(city)
  s.indices=ordered.subarray(s.start,s.next)
 }
 if(local)mesh.userData.bedWindows52=true
 const shadow=mesh.castShadow||local
 const attr=g.index.setUsage(T.DynamicDrawUsage)
 let color=I.length,begin=0,casts=I.length
 if(shadow){
  mesh.onBeforeShadow=()=>g.setDrawRange(begin,casts)
  mesh.onAfterShadow=()=>g.setDrawRange(0,color)
 }
 return (view,lamp,eye)=>{
  if(local&&!mesh.visible)return
  let dirty=false,only=0,both=0,end=0
  for(const s of list){
   const light=shadow&&(!local||mesh.castShadow)&&lamp.intersectsBox(s.box)
   const seen=view.intersectsBox(s.box)&&!beneathLid(eye,s.box)&&!occult(eye,s.X,s.Y,s.Z,s.R)
   const u=seen?(light?3:1):light?2:0
   if(s.use!==u){dirty=true;s.use=u}
   if(u===1)only+=s.size
   if(u===3)both+=s.size
   if(u===2)end+=s.size
  }
  if(!dirty)return
  begin=only;color=only+both;casts=both+end
  if(!local)mesh.castShadow=shadow&&casts>0
  // One index upload, shared attributes. One contiguous span per pass.
  // Distant views over the forest often change just the last few cells.
  // A hidden page has no retained slot. Preserve any not-yet-drawn upload.
  let l=0,m=only,n=color,lo=I.length,hi=0
  for(const s of list){
   if(!s.use){s.slot=-1;continue}
   const dest=s.use===1?l:s.use===3?m:n
   if(s.use===1)l+=s.size
   else if(s.use===3)m+=s.size
   else n+=s.size
   if(dest===s.slot)continue
   s.slot=dest;I.set(s.indices,dest)
   lo=min(lo,dest);hi=max(hi,dest+s.size)
  }
  if(hi>lo){
   for(const r of attr.updateRanges){lo=min(lo,r.start);hi=max(hi,r.start+r.count)}
   attr.clearUpdateRanges();attr.addUpdateRange(lo,hi-lo);attr.needsUpdate=true
  }
  g.setDrawRange(0,color)
 }
}
// A planted bed can wrap around both sides of the same tower. Select
// its local clusters once per eye, keeping the *union* of eye and sun.
// Matrix and tint must stay paired. No scene-node fanout per cluster.
function plantWindows(mesh,local,step){
 mesh.userData.bedWindows52=true
 const M=mesh.instanceMatrix,C=mesh.instanceColor
 if(!C||mesh.morphTexture)throw Error('Unsupported planting')
 M.setUsage(T.DynamicDrawUsage);C.setUsage(T.DynamicDrawUsage)
 const parts=new Map(),matrix=new T.Matrix4(),p=new T.Vector3()
 const clusters=[]
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,matrix)
  p.setFromMatrixPosition(matrix)
  const code=floor(p.x/step)*16777216+floor(p.y/step)*4096+floor(p.z/step)
  let s=parts.get(code)
  if(!s){s={ids:[],box:new T.Box3(),scale:0,used:true};parts.set(code,s);clusters.push(s)}
  s.box.expandByPoint(p)
  s.scale=max(s.scale,matrix.getMaxScaleOnAxis())
  s.ids.push(i)
 }
 const rawM=M.array.slice(),rawC=C.array.slice()
 let count=0
 // Each packet lives in its owning courtyard before transformation.
 for(const s of clusters){
  const start=count
  s.box.applyMatrix4(local)
  for(const i of s.ids){
   for(let j=0;j<16;j++)M.array[count*16+j]=rawM[i*16+j]
   for(let j=0;j<3;j++)C.array[count*3+j]=rawC[i*3+j]
   count++
  }
  s.count=count-start;s.ids=null
  s.m=M.array.slice(start*16,count*16);s.c=C.array.slice(start*3,count*3)
  s.box.translate(city)
 }
 let geo
 return (view,lamp,eye)=>{
  if(!mesh.visible)return
  if(geo!==mesh.geometry){
   geo=mesh.geometry
   if(!geo.boundingSphere)geo.computeBoundingSphere()
   const r=geo.boundingSphere.radius+geo.boundingSphere.center.length()+.055
   for(const s of clusters){
    s.extent=s.box.clone().expandByScalar(s.scale*r+.42)
    s.sphere=s.extent.getBoundingSphere(new T.Sphere())
    s.sphere.center.sub(city)
   }
  }
  let changed=false
  for(const s of clusters){
   const {center:p,radius:r}=s.sphere
   const use=(mesh.castShadow&&lamp.intersectsBox(s.extent))||
    (view.intersectsBox(s.extent)&&!beneathLid(eye,s.extent)&&!occult(eye,p.x,p.y,p.z,r))
   if(use!==s.used){changed=true;s.used=use}
  }
  if(!changed)return
  let i=0
  for(const s of clusters)if(s.used){
   M.array.set(s.m,i*16);C.array.set(s.c,i*3)
   i+=s.count
  }
  mesh.count=i
  if(i)for(const a of [M,C]){a.clearUpdateRanges();a.addUpdateRange(0,i*a.itemSize);a.needsUpdate=true}
 }
}
// Use a conservative 1200-pixel vertical reference so the small items
// stay in the nearer half of the view on a high-density display. The
// aperture has an asymmetric projection. Its virtual eye gets its own
// selection and never inherits the position of the pilot outside.
export function smallGarden(root){
 const items=[]
 root.updateWorldMatrix(true,true)
 const origin=new T.Matrix4().makeTranslation(-skyX,0,-skyZ)
 root.traverse(o=>{
  if(!o.userData.flowerWidth52)return
  const g=o.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  const local=origin.clone().multiply(o.matrixWorld)
  const bound=g.boundingSphere.clone().applyMatrix4(local)
  items.push({o,bound,width:o.userData.flowerWidth52*local.getMaxScaleOnAxis()})
 })
 return (eye,camera)=>{
  const m=camera.projectionMatrix.elements
  // In a portal projection x and y magnifications are independent.
  const scale=600*max(abs(m[0])*camera.aspect,abs(m[5]))
  for(const {o,bound,width} of items){
   const d=eye.distanceTo(bound.center)-bound.radius
   o.visible=d<scale*width/(o.visible?.69:.75)
  }
 }
}
export function islandScreen(root,meshes,cover,elevated=[],lift=0,beds=[]){
 const small=smallGarden(root),parts=meshes.map(m=>pages(m))
 for(const mesh of elevated){
  // The high-city spatial index holds the authored index array. Never
  // reorder it for visibility or sun passes. Only the draw buffer changes.
  mesh.geometry.setIndex(mesh.geometry.index.clone())
  parts.push(pages(mesh,lift))
 }
 // Direct children only. No gardener joints, lift, birds, waterfalls,
 // private rooms or other moving groups are in these fixed-height beds.
 const shift=new T.Matrix4().makeTranslation(-skyX,0,-skyZ)
 for(const bed of beds){
  bed.updateWorldMatrix(true,false)
  const frame=shift.clone().multiply(bed.matrixWorld)
  for(const o of bed.children){
   if(!o.isMesh||o.isSkinnedMesh||!o.geometry.index||o.material.transparent||o.layers.mask!==1)continue
   const g=o.geometry
   if(g.index.usage===T.DynamicDrawUsage||g.drawRange.count!==Infinity||g.groups.length||g.index.count*(o.count??1)<26000)continue
   if(/^1[67] ·/.test(o.name))continue
   o.updateMatrix()
   const mat=frame.clone().multiply(o.matrix)
   if(o.isInstancedMesh)parts.push(plantWindows(o,mat,9))
   else {
    // The landing solver keeps the original triangle order and indices.
    g.setIndex(g.index.clone())
    parts.push(pages(o,0,mat,/^\d/.test(o.name)?38:12))
   }
  }
 }
 const view=new T.Frustum(),P=new T.Matrix4(),eye=new T.Vector3()
 return (camera,sun)=>{
  if(!root.visible)return
  camera.updateWorldMatrix(true,false)
  view.setFromProjectionMatrix(P.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  sun.updateMatrixWorld(true);sun.target.updateMatrixWorld(true);sun.shadow.updateMatrices(sun)
  const shade=sun.shadow.getFrustum()
  eye.setFromMatrixPosition(camera.matrixWorld).sub(city)
  // The raised city can move into a separate interior scene.
  const upper=beds[1]
  eye.hasGarden119=!!(upper?.visible&&upper.parent?.visible&&upper.parent.parent===root)
  small(eye,camera)
  for(const p of parts)p(view,shade,eye)
  cover(root,view,shade,eye)
 }
}
