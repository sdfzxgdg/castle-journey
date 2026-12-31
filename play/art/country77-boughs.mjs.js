// Open grown oaks: a second leader emerges from a neck of the trunk.
// Sprays stay on their Blender sockets. The root flare belongs on the
// ground only, so do not duplicate the root system above the fork.
import * as T from '../vendor/three.module.min.js'
import {height} from '../atlas.mjs.js'
const heads=new WeakMap()
export function leader77(source){
 if(!source)return
 if(heads.has(source))return heads.get(source)
 const a=source.attributes.position,idx=source.index.array
 // Cull isolated basal buttresses by connected component. No assumptions
 // about export order, split normals or the index width of the source.
 const labels=Int32Array.from({length:a.count},(_,i)=>i)
 const group=i=>labels[i]===i?i:(labels[i]=group(labels[i]))
 for(let i=0;i<idx.length;i+=3){
  labels[group(idx[i+1])]=group(idx[i])
  labels[group(idx[i+2])]=group(idx[i])
 }
 const high=new Float32Array(a.count),p=[],rgb=[],out=[],map=new Map()
 for(let i=0;i<a.count;i++){
  const id=group(i)
  high[id]=Math.max(high[id],a.getY(i))
 }
 for(const i of idx){
  if(high[group(i)]<.172)continue
  if(!map.has(i)){
   let x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   if(y<.148){
    const r=y<0?.326:.748+.252*y/.148
    x*=r;z*=r
    if(y<0)y=(y+.093)*.147
   }
   map.set(i,p.length/3)
   p.push(x,y,z)
   const c=source.attributes.color
   rgb.push(c.getX(i),c.getY(i),c.getZ(i))
  }
  out.push(map.get(i))
 }
 const limb=new T.BufferGeometry()
 limb.name=source.name+'・枝頸'
 limb.setAttribute('position',new T.Float32BufferAttribute(p,3))
 limb.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 limb.setIndex(out);limb.computeVertexNormals();limb.computeBoundingSphere()
 heads.set(source,limb)
 return limb
}
const {sin,cos,atan2,hypot}=Math
export function openLeaders77(rows,x,y,z,w,h,seed){
 const knot=sin(4.731*x+2.787*z)*.5+.5
 if(knot<=.209)return
 const stem=seed*Math.PI*2,c=cos(stem),s=sin(stem),d=w*(.82+.31*seed)
 // The 3rd and 4th trunk rings of Oak0 and Oak1 have a common centre.
 // In steep terrain place the outer tips on the sunny downhill edge.
 const dx=height(x-2,z)-height(x+2,z),dz=height(x,z-2)-height(x,z+2)
 const bank=hypot(dx,dz)*.25
 const wind=1.448+.371*sin(x*.028+z*.046)+.578*sin(z*5.11)
 const bearing=bank>.162?atan2(dx,dz)-.55+.25*sin(x*.034):wind
 const branch=h*(.354+.321*knot),span=w*(.673+.156*knot)
 const hue=knot>.827?0x71913b:0x60783b
 function neck(u,v,t,b,L,H,W,col,lean,roll){
  rows.push([x+u*w*c+v*d*s,y+h*t,z+v*d*c-u*w*s,L,H,W,col,b,lean,roll])
 }
 neck(.065,.062,.273,bearing,span,branch,span*(.85+.14*knot),hue,.414+.09*knot,-.321)
 if(knot>.81&&bank<.44)
  neck(.099,.066,.364,bearing+2.41,span*.79,branch*.647,span*.71,0x769040,.639,.246)
}
