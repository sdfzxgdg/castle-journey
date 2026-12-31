// The two oaks in the supplied bank are authored as tapering rings. Keep
// all branch joints and endpoints; only thin their sides at distance.
// Scope the new index and the two instance pools to this cape alone.
import * as T from '../vendor/three.module.min.js'
import {specimen} from './specimens.mjs.js'
function farCrown(g){
 const ix=g.index?.array
 if(!ix||g.attributes.position.count!==1145||ix.length!==5463)return null
 const out=[]
 let src=0,root=0
 function part(sides,count,keep,levels){
  // A different export may no longer have this topology. Leave that
  // tree at full detail rather than interpreting a different branch.
  const n=sides*count,end=src+(2*(count-1)*sides+sides-2)*3
  const split=ix[src+2]-root
  if(ix[src]!==root+sides-1||ix[src+1]!==root||(split!==sides&&split!==sides*2-1))return false
  for(let j=src;j<end;j++)if(ix[j]<root||ix[j]>=root+n)return false
  let prior
  for(const k of levels){
   const row=keep.map(u=>root+sides*k+u)
   if(prior)for(let j=0;j<row.length;j++){
    const u=(j+1)%row.length
    out.push(prior[j],prior[u],row[u],prior[j],row[u],row[j])
   }
   prior=row
  }
  for(let j=2;j<prior.length;j++)out.push(prior[0],prior[j-1],prior[j])
  root+=n;src=end
  return true
 }
 if(!part(13,11,[0,2,4,6,8,10,12],[0,1,3,5,7,9,10]))return null
 for(let i=0;i<8;i++)if(!part(6,3,[0,2,4],[0,1,2]))return null
 for(let i=0;i<13;i++){
  if(!part(7,3,[0,2,4,6],[0,1,2]))return null
  for(let j=0;j<3;j++)if(!part(5,3,[0,2,4],[0,1,2]))return null
 }
 if(src!==ix.length)return null
 const coarse=new T.BufferGeometry()
 for(const [k,v] of Object.entries(g.attributes))coarse.setAttribute(k,v)
 coarse.setIndex(out);coarse.boundingSphere=g.boundingSphere?.clone()||null
 return coarse
}
export function capeWood52(group){
 const pools=[]
 for(const stem of [...group.children]){
  if(stem.name!=='枝幹'||!stem.isInstancedMesh||!stem.instanceColor)continue
  const g=stem.geometry
  if(g!==specimen('Oak0')&&g!==specimen('Oak1'))continue
  const coarse=farCrown(g)
  if(!coarse)continue
  const far=new T.InstancedMesh(coarse,stem.material,stem.count)
  far.name='汐見岬・遠樹枝'
  far.boundingSphere=stem.boundingSphere.clone()
  far.instanceColor=stem.instanceColor.clone()
  far.receiveShadow=stem.receiveShadow
  far.castShadow=stem.castShadow
  far.count=0
  group.add(far)
  pools.push({far,stem,n:stem.count,matrix:stem.instanceMatrix.array.slice(),tint:stem.instanceColor.array.slice()})
 }
 let ox=-1e6,oz=0,oy=0,prior
 return ({x,y,z},high)=>{
  const changed=(x-ox)**2+(z-oz)**2+(y-oy)**2>4.36**2||high!==prior
  for(const {far,stem,n,matrix,tint} of pools){
   if(changed){
    stem.count=far.count=0
    for(let i=0;i<n;i++){
     const j=16*i,D=(x-matrix[j+12])**2+(z-matrix[j+14])**2+(y-matrix[j+13]-4)**2
     const m=D<(high?45:34)**2?stem:far
     m.instanceMatrix.array.set(matrix.subarray(j,j+16),m.count*16)
     m.instanceColor.array.set(tint.subarray(i*3,i*3+3),m.count*3)
     m.count++
    }
    for(const m of [stem,far]){
     m.instanceMatrix.needsUpdate=true
     m.instanceColor.needsUpdate=true
    }
   }
   far.visible=stem.visible&&far.count>0
   stem.visible=stem.visible&&stem.count>0
  }
  if(changed){ox=x;oy=y;oz=z;prior=high}
 }
}
