// The surface and navigation use the same diagonal of every 8 m terrain
// cell. Flood from the old lake seeds only, never across a dry saddle.
// All Y values in the wet triangulation are world metres.
import {estuary} from '../dune/mill-river.mjs.js'
const {floor,hypot,max,min}=Math
const W=1401,step=8
export const bodies=[]
const wetFaces=new Map()
export const creek=(z)=>183.65-.13*max(0,min(1,(z-2896)/64))
const tideRamp=(x,z)=>{
 const f=max(0,min(1,(1.83-hypot((x-2068)/64,(z-4709)/46))/.88))
 return f*f*(3-2*f)
}
export function tideWeight(x,z){
 if(x<1936||x>2200||z<4608||z>4816)return 0
 const X=floor(x/8)*8,Z=floor(z/8)*8,u=(x-X)/8,v=(z-Z)/8
 return u+v<=1?tideRamp(X,Z)*(1-u-v)+tideRamp(X+8,Z)*u+tideRamp(X,Z+8)*v:
 tideRamp(X+8,Z+8)*(u+v-1)+tideRamp(X+8,Z)*(1-v)+tideRamp(X,Z+8)*(1-u)
}
// Displace a small part of the same sea instead of placing a higher
// second disc over the tidal marsh. The edge always reaches zero.
export function flatOcean(T){
 const P=[],uv=[],indices=[]
 const x=[-10400],z=[-12100]
 for(let i=1936;i<=2200;i+=8)x.push(i)
 for(let i=4608;i<=4816;i+=8)z.push(i)
 x.push(21600);z.push(19900)
 for(let j=0;j<z.length;j++)for(let i=0;i<x.length;i++){
  const a=i+j*x.length,b=a+x.length
  P.push(x[i]-5600,3900-z[j],0);uv.push(-2,tideRamp(x[i],z[j]))
  if(j+1<z.length&&i+1<x.length)indices.push(a,b,a+1,b,b+1,a+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeBoundingSphere()
 return g
}
export function wetLevel(x,z){
 const u=x/step,v=z/step,i=floor(u),j=floor(v)
 if(i<0||j<0||i>=1400||j>=975)return 0
 const b=wetFaces.get((i+j*W)*2+(u-i+v-j>1?1:0))
 if(!b)return 0
 return b.level?b.level(z):b.river?creek(z):b.y
}
export function inundate(field,seeds){
 bodies.length=0;wetFaces.clear()
 for(const l of seeds){
  const river=l.x===6448,level=l.level||(z=>river?creek(z):l.y)
  const P=[],depth=[],indices=[],edge=[],b={...l,river,P,depth,indices,edge}
  const active=new Set(),cache=new Map(),done=new Set()
  const wet=k=>{
   const z=floor(k/W)*step
   return (!l.channel||z>=estuary)&&field[k]*.1<level(z)-1e-6
  }
  for(let j=floor((l.z-l.rZ)/step);j*step<=l.z+l.rZ;j++)for(let i=floor((l.x-l.rX)/step);i*step<=l.x+l.rX;i++){
   const k=i+j*W
   if(wet(k)&&hypot((i*step-l.x)/l.rX,(j*step-l.z)/l.rZ)<1)active.add(k)
  }
  for(const k of active){
   for(const dk of [1,-1,W,-W,W-1,1-W])if(wet(k+dk))active.add(k+dk)
   if(active.size>15000)throw Error('Unbounded basin '+l.x)
  }
  const vertex=k=>{
   if(cache.has(k))return cache.get(k)
   const x=k%W*step,z=floor(k/W)*step,y=level(z),d=y-field[k]*.1
   const v={k,x,y,z,d};cache.set(k,v);return v
  }
  function cross(a,b){
   // Evaluate intersections in a consistent direction on shared edges.
   if(b.k<a.k)return cross(b,a)
   if(Math.abs(a.d)<1e-6)return a
   if(Math.abs(b.d)<1e-6)return b
   const k=a.k+'_'+b.k
   if(cache.has(k))return cache.get(k)
   const t=a.d/(a.d-b.d),v={k,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,d:0}
   cache.set(k,v);return v
  }
  function index(v){
   if(v.index===undefined){v.index=P.length/3;P.push(v.x,v.y,v.z);depth.push(max(0,v.d),river?1:0)}
   return v.index
  }
  function face(k,upper){
   if(l.channel&&floor(k/W)*step<estuary)return
   const id=k*2+upper
   if(done.has(id))return
   done.add(id)
   const vs=(upper?[k+W,k+W+1,k+1]:[k,k+W,k+1]).map(vertex),polygon=[],shore=[]
   for(let i=0;i<3;i++){
    const a=vs[i],c=vs[(i+1)%3],ina=a.d>1e-6,inc=c.d>1e-6
    if(ina)polygon.push(index(a))
    if(ina!==inc){const v=cross(a,c);polygon.push(index(v));shore.push(v)}
   }
   if(shore.length===2&&shore[0]!==shore[1])edge.push(shore.map(({x,y,z})=>[x,y,z]))
   if(polygon.length>=3){
    if(wetFaces.has(id))throw Error('Overlapping basins')
    wetFaces.set(id,b)
    for(let i=1;i<polygon.length-1;i++)if(new Set([polygon[0],polygon[i],polygon[i+1]]).size===3)
     indices.push(polygon[0],polygon[i],polygon[i+1])
   }
  }
  for(const k of active){face(k,0);face(k-1,0);face(k-W,0);face(k-W,1);face(k-1,1);face(k-W-1,1)}
  const bounds=[Infinity,Infinity,-Infinity,-Infinity]
  for(let i=0;i<P.length;i+=3){
   bounds[0]=min(bounds[0],P[i]);bounds[1]=min(bounds[1],P[i+2])
   bounds[2]=max(bounds[2],P[i]);bounds[3]=max(bounds[3],P[i+2])
  }
  b.bounds=bounds
  bodies.push(b)
 }
}
// No far or low-quality substitution of a different shoreline. Keep the
// exact mesh on just the terrain tiles touched by a lake or tidal channel.
const tideBounds=[1936,4608,2200,4816]
export function meetsWater(x,z,width,depth){
 const hit=([X,Z,M,N])=>x<=M+8&&x+width>=X-8&&z<=N+8&&z+depth>=Z-8
 return hit(tideBounds)||bodies.some(b=>hit(b.bounds))
}
export function addWater(T,scene,material){
 const basins=[]
 for(const b of bodies){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.P,3));g.setIndex(b.indices)
  g.setAttribute('uv',new T.Float32BufferAttribute(b.depth,2));g.computeBoundingSphere()
  // Near the forest ford, the air and focus passes must stop at the lake
  // surface, not at each submerged blade or the slopes of the lake bed.
  // Keep the actual transparency and live uniforms, including reflections.
  // The coastal compositor still needs the original opaque depth behind it.
  const skin=b.x===5910&&b.y===176?new T.ShaderMaterial({
   uniforms:material.uniforms,vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,
   side:material.side,transparent:material.transparent,depthWrite:true
  }):material
  const plane=new T.Mesh(g,skin)
  plane.name=b.channel?'風谷・連續灌溉溪':b.river?'樹根潭・連續溪床':'地形水域 '+b.x
  plane.renderOrder=3;scene.add(plane);basins.push(plane)
 }
 return (p,reach)=>{
  for(const plane of basins){
   const sphere=plane.geometry.boundingSphere
   // Fade in fog before the terrain tile behind the water can disappear.
   plane.visible=hypot(p.x-sphere.center.x,p.z-sphere.center.z)<reach+sphere.radius
  }
 }
}
