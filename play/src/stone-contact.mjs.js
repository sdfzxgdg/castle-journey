// Only measured, low outdoor stone batches opt in. All samples are taken
// from the same Float32 vertices used by the renderer, including fractures.
const {min,max,hypot,floor}=Math
const patches=new Map(),cell=(x,z)=>floor(x/8)*2048+floor(z/8)
export function resetStones(){patches.clear()}
export function recordStone(x,z,y,vertices,indices,start){
 const triangles=[]
 let loX=Infinity,loZ=Infinity,hiX=-Infinity,hiZ=-Infinity,top=-Infinity,r=0
 for(const [a,b,c] of vertices.values()){
  loX=min(loX,a);loZ=min(loZ,c);hiX=max(hiX,a);hiZ=max(hiZ,c)
  top=max(top,b);r=max(r,hypot(a-x,c-z))
 }
 if(top-y<.095||top-y>1.24||min(hiX-loX,hiZ-loZ)<.31)return null
 for(let i=start;i<indices.length;i+=3){
  const a=vertices.get(indices[i]),b=vertices.get(indices[i+1]),c=vertices.get(indices[i+2])
  const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2]
  triangles.push({a,b,c,ux,uz,vx,vz,det:ux*vz-uz*vx,
   x0:min(a[0],b[0],c[0]),x1:max(a[0],b[0],c[0]),z0:min(a[2],b[2],c[2]),z1:max(a[2],b[2],c[2]),
   top:max(a[1],b[1],c[1])})
 }
 function surface(a,b){
  let highest=-Infinity
  for(const t of triangles){
   if(a<t.x0||a>t.x1||b<t.z0||b>t.z1||t.top<=highest||Math.abs(t.det)<1e-12)continue
   const dx=a-t.a[0],dz=b-t.a[2]
   const u=(dx*t.vz-dz*t.vx)/t.det,v=(dz*t.ux-dx*t.uz)/t.det
   if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)
    highest=max(highest,t.a[1]+u*(t.b[1]-t.a[1])+v*(t.c[1]-t.a[1]))
  }
  return highest
 }
 function soleAt(a,b){
  const centre=surface(a,b)
  if(centre>=top-.12)return centre
  // A fracture in a single outcrop can be narrower than the boot.
  // Bridge only a measured pair of opposite lips within its footprint.
  for(const r of [.036,.082])for(const [dx,dz] of [[r,0],[0,r]]){
   const lo=surface(a-dx,b-dz),hi=surface(a+dx,b+dz)
   if(min(lo,hi)>centre+.075&&Math.abs(lo-hi)<.18)return (lo+hi)*.5
  }
  return centre
 }
 // Distance to the projected faces above the boot. Use the intersections
 // with the cut plane as well as the original sides of each triangle.
 function meshDistance(a,base,b){
  if(surface(a,b)>=base)return 0
  let distance=Infinity
  function segment(x0,z0,x1,z1){
   const dx=x1-x0,dz=z1-z0,k=max(0,min(1,((a-x0)*dx+(b-z0)*dz)/(dx*dx+dz*dz||1)))
   distance=min(distance,hypot(a-x0-dx*k,b-z0-dz*k))
  }
  for(const t of triangles){
   if(t.top<base||a<t.x0-distance||a>t.x1+distance||b<t.z0-distance||b>t.z1+distance)continue
   let sx,sz
   const edge=(p,q)=>{
    if(p[1]<base&&q[1]<base)return
    if(p[1]>=base&&q[1]>=base){segment(p[0],p[2],q[0],q[2]);return}
    const k=(base-p[1])/(q[1]-p[1]),X=p[0]+(q[0]-p[0])*k,Z=p[2]+(q[2]-p[2])*k
    const high=p[1]>=base?p:q
    segment(high[0],high[2],X,Z)
    if(sx!==undefined)segment(sx,sz,X,Z)
    sx=X;sz=Z
   }
   edge(t.a,t.b);edge(t.b,t.c);edge(t.c,t.a)
  }
  return distance
 }
 const patch={id:'rock/'+x+'/'+z,x,z,r,rise:top-y,width:hiX-loX,depth:hiZ-loZ,terrainContact:true,
  top,soleAt,meshDistance,loX,loZ,hiX,hiZ}
 for(let i=floor((loX-.5)/8);i<=floor((hiX+.5)/8);i++)
 for(let j=floor((loZ-.5)/8);j<=floor((hiZ+.5)/8);j++){
  const key=i*2048+j
  if(!patches.has(key))patches.set(key,[])
  patches.get(key).push(patch)
 }
 return patch
}
export function stoneAt(x,z,base,r=.3){
 const near=patches.get(cell(x,z))
 if(!near)return null
 let pick=null,best=Infinity
 for(const p of near){
  if(x<p.loX-r||x>p.hiX+r||z<p.loZ-r||z>p.hiZ+r||p.top<=base+.007)continue
  const y=p.soleAt(x,z)
  const d=y>base+.001?base-y:r>0?p.meshDistance(x,base,z):Infinity
  if(d<=r&&d<best){pick=p;best=d}
 }
 return pick
}
