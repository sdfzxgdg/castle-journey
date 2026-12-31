// Local metres and material channels match the baked port. Keep all the
// joinery, bronze, foliage and fabric of one frontage in one indexed draw.
import {batch} from '../sculpt.mjs.js'
export function workshop(T){
 const layers=new Map()
 function part(tag){
  if(!layers.has(tag))layers.set(tag,batch())
  return layers.get(tag)
 }
 function build(){
  let N=0,F=0
  const groups=[]
  for(const [kind,q] of layers){
   if(!q.idx.length)continue
   const g=q.geometry()
   groups.push([kind,g])
   N+=g.attributes.position.count;F+=g.index.count
  }
  const p=new Float32Array(3*N),n=new Int8Array(3*N),a=new Uint8Array(4*N),b=new Uint8Array(2*N)
  const faces=N<65536?new Uint16Array(F):new Uint32Array(F)
  const c=new T.Color()
  let j=0,k=0
  for(const [kind,g] of groups){
   const {position,normal,color}=g.attributes
   p.set(position.array,3*j)
   for(let i=0;i<g.index.count;i++)faces[k++]=j+g.index.array[i]
   for(let i=0;i<position.count;i++,j++){
    c.fromBufferAttribute(color,i)
    const hex=c.getHex()
    a[4*j]=hex>>>16;a[4*j+1]=(hex>>>8)&255;a[4*j+2]=hex&255;a[4*j+3]=kind
    for(let h=0;h<3;h++)n[3*j+h]=Math.round(normal.array[3*i+h]*127)
    const up=normal.getY(i)
    b[2*j]=224+Math.round(up*24);b[2*j+1]=up<-.14?54:230
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,stride] of [['position',p,3],['normal',n,3],['paint',a,4],['bake',b,2]]){
   g.setAttribute(name,new T.BufferAttribute(data,stride,name!=='position'))
  }
  g.setIndex(new T.BufferAttribute(faces,1));g.computeBoundingSphere()
  return g
 }
 return {part,build}
}
// Edit the local display mesh only. Buffer attributes and the original asset
// stay shared and intact. Reject incomplete matches after a source re-export.
export function cut(T,target,choose,accept){
 if(!target)return false
 const g=target.geometry,{position,paint}=g.attributes,ids=g.index.array
 const keep=[],a=paint.array,p=position.array
 for(let j=0;j<ids.length;j+=3){
  const i=ids[j],k=4*i
  if(choose(a[k+3],a[k]*65536+a[k+1]*256+a[k+2],i,p,ids[j+1],ids[j+2]))continue
  keep.push(i,ids[j+1],ids[j+2])
 }
 const removed=(ids.length-keep.length)/3
 if(!accept(removed))return false
 const local=new T.BufferGeometry()
 for(const [key,v] of Object.entries(g.attributes))local.setAttribute(key,v)
 local.setIndex(keep);local.name=g.name
 local.boundingSphere=g.boundingSphere.clone()
 target.geometry=local
 return true
}
