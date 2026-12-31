// Blender preserves authoring groups, several of which span both sides
// of the road. Partition only the index stream. The same vertices, colours
// and normals are used by main and shadow views, with no new seam or LOD.
const cells=new Map([
 ['Grove / Canopy walk',[4,2]],['Grove / Hills -1',[1,3]],['Grove / Hills 1',[1,3]],
 ['Meadow / Azalea and hydrangea',[4,1]],['Meadow / Ditch banks',[1,3]],['Meadow / Ditch cobbles',[2,3]],
 ['Grove / Crown in sunlight',[2,2]],['Grove / Leaning bamboo',[2,1]],
 ['Home / Tea and kitchen',[2,1]]
])
const split=new WeakMap()
export function fieldParts(T,g){
 const shape=cells.get(g.name)
 if(!shape||!g.index)return [g]
 if(split.has(g))return split.get(g)
 g.computeBoundingBox()
 const [nx,nz]=shape,b=g.boundingBox,X=b.min.x,Z=b.min.z
 const fx=nx/(b.max.x-X+1e-4),fz=nz/(b.max.z-Z+1e-4)
 const a=g.index.array,v=g.attributes.position.array
 const bins=Array.from({length:nx*nz},()=>({start:0,size:0,box:new T.Box3()}))
 const part=new Uint8Array(a.length/3),p=new T.Vector3()
 for(let i=0;i<a.length;i+=3){
  const x=a[i]*3,y=a[i+1]*3,z=a[i+2]*3
  const u=(((v[x]+v[y]+v[z])/3-X)*fx)|0,w=(((v[x+2]+v[y+2]+v[z+2])/3-Z)*fz)|0
  const slot=part[i/3]=u+nx*w
  const h=bins[slot];h.size+=3
  h.box.expandByPoint(p.fromArray(v,x)).expandByPoint(p.fromArray(v,y)).expandByPoint(p.fromArray(v,z))
 }
 let total=0
 for(const h of bins){h.lo=h.start=total;total+=h.size}
 const packed=new a.constructor(total)
 for(let i=0;i<a.length;i+=3){
  const h=bins[part[i/3]]
  packed[h.start++]=a[i];packed[h.start++]=a[i+1];packed[h.start++]=a[i+2]
 }
 const result=[]
 for(const h of bins){
  if(!h.size)continue
  const o=new T.BufferGeometry()
  for(const [key,attr] of Object.entries(g.attributes))o.setAttribute(key,attr)
  o.setIndex(new T.BufferAttribute(packed.subarray(h.lo,h.start),1))
  o.boundingBox=h.box;o.boundingSphere=h.box.getBoundingSphere(new T.Sphere())
  o.name=g.name
  result.push(o)
 }
 split.set(g,result)
 return result
}
