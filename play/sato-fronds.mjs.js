// Preserve the Blender origins, trunks, twigs, painted colours and collider
// coordinates. The closed leaf masses on these four sets of old trees were
// useful in the modelling viewport but too smooth on the playable road.
// Decode only the isolated leaf islands once, not the entire scene graph.
import {leaves,sprays,scatter} from './art/canopy.mjs.js'
import {daylight} from './almanac.mjs.js'
import {riceYear} from './sato-household.mjs.js'
const slots=new Map([
 ['Grove / Hills -1',[34]],['Grove / Hills 1',[34]],
 ['Grove / Canopy walk',[20,34]],['Grove / Crown in sunlight',[23,47]]
])
const cache=new WeakMap(),form=new Map()
export function sortBoughs(T,g){
 const sizes=slots.get(g.name)
 if(!sizes||!g.index)return {g,leaves:[]}
 if(cache.has(g))return cache.get(g)
 const {paint,position}=g.attributes,v=position.array,I=g.index.array,c=paint.array
 const parent=new Int32Array(position.count).fill(-1)
 // Negative numbers encode component size. Blender need not export vertices
 // in modelling order. Never use object order as a branch identifier.
 function root(i){
  let r=i
  while(parent[r]>=0)r=parent[r]
  while(i!==r){const j=parent[i];parent[i]=r;i=j}
  return r
 }
 function link(u,w){
  let a=root(u),b=root(w)
  if(a===b)return
  if(parent[a]>parent[b]){const s=a;a=b;b=s}
  parent[a]+=parent[b];parent[b]=a
 }
 for(let k=0;k<I.length;k+=3){
  const a=I[k],b=I[k+1],d=I[k+2]
  if(c[4*a+3]!==8||c[4*b+3]!==8||c[4*d+3]!==8)continue
  link(a,b);link(b,d)
 }
 const stems=new Map()
 for(let i=0;i<position.count;i++){
  if(c[i*4+3]!==8)continue
  const id=root(i),n=-parent[id];if(!sizes.includes(n))continue
  const s=3*i,x=v[s],y=v[s+1],z=v[s+2]
  let a=stems.get(id)
  if(!a){a=[x,y,z,x,y,z,0,0,0,0,n,x,x];stems.set(id,a)}
  if(y<a[1]){a[0]=x;a[1]=y;a[2]=z}
  if(y>a[4]){a[3]=x;a[4]=y;a[5]=z}
  a[11]=Math.min(a[11],x);a[12]=Math.max(a[12],x)
  a[6]+=c[4*i];a[7]+=c[4*i+1];a[8]+=c[4*i+2];a[9]++
 }
 const buds=[]
 for(const [id,a] of stems){
  // Two poles on the original canopy define its axis and true radius.
  const [u,y,w,x,t,z,r,g,b,n]=a,hh=(t-y)*.5
  if(hh<.055||Math.abs(x-u)+Math.abs(z-w)>.04){stems.delete(id);continue}
  const upright=n===34&&hh>.62*(a[12]-a[11])
  const ratio=n===23?.592:n===47?.519:n===20?.77:upright?2.28:.665
  const W=hh/ratio,angle=x*.663+z*.651+y*.87
  const hue=new T.Color().setRGB(r/(n*255),g/(n*255),b/(n*255),T.SRGBColorSpace)
  hue.multiplyScalar(n===34?(upright?2.16:1.7):n===47?1.17:1.07)
  buds.push([x,y+hh,z,W*(n===23?1.43:1.22),hh*1.37,W*1.17,hue,angle,.14*Math.cos(angle),.087*Math.sin(1.7*angle)])
 }
 if(!buds.length)return {g,leaves:[]}
 const source=new T.BufferGeometry()
 source.name=g.name
 for(const [key,a] of Object.entries(g.attributes))source.setAttribute(key,a)
 const out=new I.constructor(I.length)
 let count=0
 for(let i=0;i<I.length;i+=3){
  if(stems.has(root(I[i])))continue
  out[count++]=I[i];out[count++]=I[i+1];out[count++]=I[i+2]
 }
 source.setIndex(new T.BufferAttribute(out.subarray(0,count),1))
 source.boundingSphere=g.boundingSphere
 const result={g:source,leaves:buds}
 cache.set(g,result);return result
}
function rosette(level){
 if(form.has(level))return form.get(level)
 const g=sprays('Hedge',level).clone().translate(0,-.479,0).scale(1.1,1.49,1.1)
 g.computeBoundingSphere();form.set(level,g);return g
}
// Beyond the verge the deflection in the middle of a fan projects to
// a few pixels. Preserve all nineteen fans, colours and UV silhouettes,
// but use the chord halfway through the deflection. Never change the
// shared geometry or remove a crown to meet a triangle count.
function distantFronds(level){
 const key=level+10
 if(form.has(key))return form.get(key)
 const g=rosette(level).clone(),p=g.attributes.position,I=[]
 if(p.count%6)return rosette(level)
 for(let i=0;i<p.count;i+=6){
  for(let k=i;k<i+2;k++){
   const h=(p.getY(k+2)-.5*(p.getY(k)+p.getY(k+4)))*.49
   p.setY(k,p.getY(k)+h);p.setY(k+4,p.getY(k+4)+h)
  }
  I.push(i,i+1,i+4,i+1,i+5,i+4)
 }
 g.setIndex(I);g.computeBoundingSphere();g.userData={...g.userData,chord:true};form.set(key,g)
 return g
}
export function orchardWalk(T,group,models){
 const fields=[],caps=[],neutral=new T.Color(),autumn=new T.Color(1.42,.78,.542)
 // Keep the season tint local to the valley, never modify the common
 // tree material shared with the grasslands and the port.
 const mat=leaves().clone()
 mat.name='里山・迎風的榕與杉'
 mat.onBeforeCompile=leaves().onBeforeCompile
 for(const model of models){
  const {g,leaves:rows}=sortBoughs(T,model.g)
  fields.push({...model,g})
  if(!rows.length)continue
  const crown=scatter(group,rosette(0),rows,mat,model.name+' / 葉梢')
  const c=crown.boundingSphere
  const base=rosette(0).boundingSphere
  const extra=[1,2].map(i=>{const b=rosette(i).boundingSphere;return b.radius+b.center.distanceTo(base.center)-base.radius})
  c.radius+=Math.max(0,...extra)*Math.max(...rows.map(row=>Math.max(row[3],row[4],row[5])))+.2
  // A bounding sphere around both ends of a hill often includes the
  // camera, even when the nearest actual bough is ninety metres away.
  // Keep a coarse distance test over occupied 8 m cells only.
  const grid=new Map()
  for(const [x,y,z] of rows){
   const i=Math.floor(x/8),j=Math.floor(y/8),k=Math.floor(z/8)
   grid.set((i*64+j)*64+k,[i*8+4,j*8+4,k*8+4])
  }
  c.radius+=.148*Math.max(...rows.map(row=>Math.max(row[3],row[4],row[5])))
  caps.push({crown,c,far:model.far,cells:[...grid.values()],tight:model.name==='Grove / Canopy walk'})
 }
 neutral.setRGB(1,1,1)
 let date=null
 function tick(x,y,z,q){
  if(daylight.day!==date){
   date=daylight.day
   const {ripe,winter}=riceYear()
   mat.color.copy(neutral).lerp(autumn,.51*ripe*(1-.8*winter))
  }
  for(const {crown,c,far,cells,tight} of caps){
   const d=Math.hypot(c.center.x-x,c.center.y-y,c.center.z-z)-c.radius
   crown.visible=d<far
   if(!crown.visible)continue
   crown.castShadow=d<61
   const level=d>(q?375:190)?2:d>(q?118:54)?1:0
   const radius=(tight?22:36)*(q?1:.78)+(crown.geometry.userData.chord?-1:2)
   const near=d<radius&&cells.some(([u,h,v])=>(x-u)**2+(y-h)**2+(z-v)**2<radius*radius)
   crown.geometry=near?rosette(level):distantFronds(level)
  }
 }
 return {fields,tick}
}
