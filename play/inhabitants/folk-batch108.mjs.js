// Keep the supplied five meshes, ink masks and articulated head pivots.
// At a distance index the same vertices on a coarser grid. In particular,
// never move the feet when fading or replace the face with a flat sprite.
import {porcelain} from './forest-skin.mjs.js'
import {decode} from '../animal.mjs.js'
import {folk} from '../assets/actors/forest-folk.mjs.js'
function simplify(g){
 const p=g.attributes.position,grid=new Map(),remap=[],reduced=[]
 for(let i=0;i<p.count;i++){
  const k=Math.round(21*p.getX(i))*65536+Math.round(21*p.getY(i))*256+Math.round(21*p.getZ(i))
  const j=grid.get(k)
  if(j===undefined||p.getY(i)<p.getY(j))grid.set(k,i)
  remap.push(k)
 }
 const index=g.index.array
 for(let i=0;i<index.length;i+=3){
  const a=grid.get(remap[index[i]]),b=grid.get(remap[index[i+1]]),c=grid.get(remap[index[i+2]])
  if(a!==b&&a!==c&&b!==c)reduced.push(a,b,c)
 }
 return reduced
}
function shape(T,data){
 const P=decode(data.p,Int16Array,8192),I=decode(data.i,Uint16Array)
 const C=decode(data.c,Uint8Array,255),indices=[[],[]]
 for(let k=0;k<I.length;k+=3)indices[+(I[k]>=data.n)].push(I[k],I[k+1],I[k+2])
 return indices.map((index,i)=>{
  const base=i?data.n:0,end=i?P.length:3*data.n,g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(P.slice(base*3,end),3))
  g.setAttribute('color',new T.BufferAttribute(C.slice(base*3,end),3))
  g.setIndex(index.map(v=>v-base));g.computeVertexNormals()
  if(i)g.translate(...data.hinge.map(v=>-v))
  const m=porcelain(T,g,i)
  m.side=T.FrontSide;m.transparent=true
  const distant=new T.BufferGeometry()
  distant.setIndex(simplify(g))
  return {g,m,low:distant.index}
 })
}
export function family(T){
 const shapes=[],batches=[],pose=new T.Object3D(),neck=new T.Object3D()
 const load=i=>shapes[i]??(shapes[i]=shape(T,folk[i]))
 let next=0,showing=false
 function warm(){if(next<5)load(next++)}
 function create(scene,i,lod){
  // Sites are fixed, with at most one instance per site. Reserve the largest
  // possible per-shape count for this route, not an actor per site.
  const capacity=32
  const fade=new T.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage)
  const pair=load(i).map(({g,m,low})=>{
   const geo=new T.BufferGeometry()
   for(const [name,attr] of Object.entries(g.attributes))geo.setAttribute(name,attr)
   geo.setIndex(lod?low:g.index)
   geo.setAttribute('folkFade',fade)
   // The photo pass reads material.opacity. Keep the faint fringe separate
   // so invisible neighbours cannot contribute to the fieldbook ID.
   let mat=m
   if(lod===2){
    mat=m.clone();mat.onBeforeCompile=m.onBeforeCompile;mat.customProgramCacheKey=m.customProgramCacheKey
    mat.opacity=.1
   }
   const mesh=new T.InstancedMesh(geo,mat,capacity)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.name='風稜・探頭的木靈';mesh.userData.subject104='木靈';mesh.layers.enable(7)
   mesh.receiveShadow=true;mesh.castShadow=lod===0;mesh.renderOrder=4
   mesh.count=0;scene.add(mesh)
   return mesh
  })
  return {pair,fade,count:0}
 }
 function place(scene,a,yaw,tilt,alpha,d){
  const i=a.index%5,lod=alpha<.12?2:d>16?1:0,key=i+5*lod
  const b=batches[key]??(batches[key]=create(scene,i,lod)),n=b.count++
  pose.position.set(a.x,a.y,a.z);pose.rotation.y=yaw;pose.scale.setScalar(a.size);pose.updateMatrix()
  neck.position.fromArray(folk[i].hinge)
  neck.rotation.set(.085*Math.sin(tilt*2),-.23*tilt,tilt,'YXZ');neck.updateMatrix()
  b.pair[0].setMatrixAt(n,pose.matrix)
  b.pair[1].setMatrixAt(n,pose.matrix.multiply(neck.matrix))
  b.fade.setX(n,alpha)
 }
 function begin(){for(const b of batches)if(b)b.count=0}
 function end(){
  showing=false
  for(const b of batches)if(b){
   for(const mesh of b.pair){
    mesh.count=b.count;mesh.visible=b.count>0
    if(!mesh.visible)continue
    showing=true;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()
   }
   if(b.count)b.fade.needsUpdate=true
  }
 }
 function hide(){if(showing){begin();end()}}
 return {warm,place,begin,end,hide}
}
