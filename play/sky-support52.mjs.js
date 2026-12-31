// The upper city has tunnels and overlapping decks. A radial height
// field cannot distinguish these. Everything below uses model metres from
// the upper city's origin. Its mesh arrays stay in place; the index holds
// only a packed mesh/triangle reference per face and small cell offsets.
const {abs,floor,min,max,ceil}=Math
const lateral=448,bottom=-32,ceiling=480
const bands=[]
let cells=0,cityIndex=null
for(let span=8;span<=648;span*=3){
 const side=ceil(2*lateral/span),length=ceil((ceiling-bottom)/span)
 bands.push({side,length,span,inv:1/span,base:cells,plane:side*side})
 cells+=side*side*length
}
// These are the load-bearing road, lawn, stair and terrace groups of the
// supplied walk model. Canopy, ice, railings and roofs still stop a hull.
const grounds=new Set([4,5,11,22,23,24,25,26,28,32,33,35,36,37,38])
export function resetUpperCity(){cityIndex=null}
export function registerUpperCity(city){
 if(!city?.group){resetUpperCity();return null}
 const geometry=[]
 let total=0
 city.group.traverseVisible(o=>{
  if(!o.isMesh||o.material?.visible===false)return
  const extra=o.userData?.upperCity
  const id=extra==='floor'?43:extra==='solid'?44:parseInt(o.name,10)
  // Named city batches only. Exclude horizon/sky, the detached gallery,
  // animated garden visitors and the thin overlay of tiny wildflowers.
  if(!(id>0&&id<42||id===43&&extra==='floor'||id===44&&extra==='solid')||id===16||id===17)return
  const g=o.geometry,p=g.attributes.position,idx=g.index?.array
  if(!p||p.itemSize!==3)return
  const from=g.drawRange.start,to=min(idx?.length??p.count,from+g.drawRange.count)
  if(to-from<3)return
  if(from<0||to>=0x1000000||geometry.length>=255)throw Error('upper city mesh bounds')
  geometry.push({id,p:p.array,idx,from,to,ground:id===43||grounds.has(id)})
  total+=floor((to-from)/3)
 })
 if(!total){resetUpperCity();return null}
 // A face belongs to exactly one cell, at the finest scale where its
 // full bounding box fits a cell. Expand queries by half a cell instead
 // of duplicating triangles over an entire tower or an arch.
 const starts=new Uint32Array(cells+1)
 const keys=new Uint32Array(total),ids=new Uint32Array(total)
 let count=0
 for(let q=0;q<geometry.length;q++){
  const {p,idx,from,to}=geometry[q]
  for(let j=from;j+2<to;j+=3){
   const a=3*(idx?idx[j]:j),b=3*(idx?idx[j+1]:j+1),c=3*(idx?idx[j+2]:j+2)
   const y0=min(p[a+1],p[b+1],p[c+1]),y1=max(p[a+1],p[b+1],p[c+1])
   if(y1<=-18)continue // buried inside the fourth, fully solid deck
   const x0=min(p[a],p[b],p[c]),x1=max(p[a],p[b],p[c])
   const z0=min(p[a+2],p[b+2],p[c+2]),z1=max(p[a+2],p[b+2],p[c+2])
   const size=max(x1-x0,y1-y0,z1-z0)
   const g=bands[size<=8?0:size<=24?1:size<=72?2:size<=216?3:4]
   const i=floor((lateral+.5*(x0+x1))*g.inv),k=floor((lateral+.5*(z0+z1))*g.inv)
   const h=max(0,floor((.5*(y0+y1)-bottom)*g.inv))
   if(i<0||k<0||i>=g.side||k>=g.side||h>=g.length||size>g.span)
    throw Error('upper city bounds '+geometry[q].id)
   const key=g.base+i+k*g.side+h*g.plane
   keys[count]=key
   ids[count++]=(q<<24)|j
   starts[key]++
  }
 }
 let used=0,sum=0
 for(let i=0;i<cells;i++){const n=starts[i];if(n)used++;sum+=n;starts[i]=sum}
 starts[cells]=count
 const refs=new Uint32Array(count)
 for(let i=0;i<count;i++)refs[--starts[keys[i]]]=ids[i]
 cityIndex={geometry,starts,refs}
 return {triangles:count,groups:geometry.length,occupied:used,bytes:refs.byteLength+starts.byteLength}
}

// Clip a triangle against the two horizontal caps before testing the
// remaining horizontal polygon. This catches grazing the centre of a span
// even if no vertex or vertical edge penetrates the circular hull.
const A=new Float64Array(18),B=new Float64Array(18)
function clip(input,n,out,h,side){
 let m=0
 for(let j=n-3,i=0;i<n;j=i,i+=3){
  const a=input[j+1],b=input[i+1],inside=side*(b-h)>=0
  if((side*(a-h)>=0)!==inside){
   const f=(h-a)/(b-a)
   out[m++]=input[j]+(input[i]-input[j])*f;out[m++]=h
   out[m++]=input[j+2]+(input[i+2]-input[j+2])*f
  }
  if(inside){out[m++]=input[i];out[m++]=b;out[m++]=input[i+2]}
 }
 return m
}
function intersects(ax,ay,az,bx,by,bz,cx,cy,cz,lo,hi,r2){
 A[0]=ax;A[1]=ay;A[2]=az;A[3]=bx;A[4]=by;A[5]=bz;A[6]=cx;A[7]=cy;A[8]=cz
 let n=9,p=A
 if(min(ay,by,cy)<lo){n=clip(A,n,B,lo,1);p=B}
 if(max(ay,by,cy)>hi){const next=p===A?B:A;n=clip(p,n,next,hi,-1);p=next}
 let pos=false,neg=false
 for(let j=n-3,i=0;i<n;j=i,i+=3){
  const x=p[j],z=p[j+2],u=p[i]-x,v=p[i+2]-z
  const d=u*u+v*v,t=d?min(1,max(0,-(x*u+z*v)/d)):0
  const dx=x+t*u,dz=z+t*v
  if(dx*dx+dz*dz<r2)return true
  const cross=x*v-z*u
  if(cross>0)pos=true
  if(cross<0)neg=true
 }
 return n>=9&&pos!==neg
}
// Radius zero requests the highest supporting surface. A positive radius
// requests the first actual obstruction in a vertical cylinder.
function query(x,z,lo,hi,r){
 const {geometry,refs,starts}=cityIndex
 const r2=r*r
 let best=-Infinity
 for(let k=0;k<bands.length;k++){
  const {side,length,span,inv,base,plane}=bands[k]
  const u0=max(0,floor((lateral+x-r)*inv-.5)),u1=min(side-1,floor((lateral+x+r)*inv+.5))
  const v0=max(0,floor((lateral+z-r)*inv-.5)),v1=min(side-1,floor((lateral+z+r)*inv+.5))
  const b0=max(0,floor((max(lo,best)-bottom)*inv-.5)),b1=min(length-1,floor((hi-bottom)*inv+.5))
  for(let h=b1;h>=b0&&best<bottom+(h+1.5)*span;h--)for(let j=v0;j<=v1;j++){
   const cell=base+h*plane+j*side
   for(let t=starts[cell+u0],end=starts[cell+u1+1];t<end;t++){
    const ref=refs[t],group=geometry[ref>>>24],start=ref&0xffffff
    if(!r&&!group.ground)continue
    const {idx,p}=group
    const a=3*(idx?idx[start]:start),b=3*(idx?idx[start+1]:start+1),c=3*(idx?idx[start+2]:start+2)
    const ay=p[a+1],by=p[b+1],cy=p[c+1]
    if(max(ay,by,cy)<max(lo,best)||min(ay,by,cy)>hi)continue
    const ax=p[a]-x,bx=p[b]-x,cx=p[c]-x
    if(min(ax,bx,cx)>r||max(ax,bx,cx)<-r)continue
    const az=p[a+2]-z,bz=p[b+2]-z,cz=p[c+2]-z
    if(min(az,bz,cz)>r||max(az,bz,cz)<-r)continue
    if(r){
     // Brass rings, corner inlays and arrows project up to 5.5 cm above
     // the planks. Keep them flush under a foot or the gangway test.
     // Bollards, steps and the actual deck still block from below.
     if(group.id===35&&lo>76.067&&max(ay,by,cy)<76.151)continue
     // At the bollard approach the ramp ends 8 cm above the ring. A
     // 6 cm tread probe may still overlap its lip from the lower side.
     if(group.id===33&&r<=.33&&hi-lo>1.5&&abs(x)<8.65&&abs(z-390)<.43&&
        lo>75.998&&max(ay,by,cy)<76.086)continue
     if(intersects(ax,ay,az,bx,by,bz,cx,cy,cz,lo,hi,r2))return true
     continue
    }
    // Very thin gold inlays over the southern boarding boards share a
    // single physical surface. Never stand on its flags or mooring rope.
    if(group.id===35&&(ay<76.02||ay>76.16||by<76.02||by>76.16||cy<76.02||cy>76.16))continue
    const ux=bx-ax,uz=bz-az,vx=cx-ax,vz=cz-az,D=ux*vz-uz*vx
    if(abs(D)<1e-8)continue
    const u=(az*vx-ax*vz)/D,v=(ax*uz-az*ux)/D
    if(u<-.000001||v<-.000001||u+v>1.000001)continue
    const uy=by-ay,vy=cy-ay,hx=uy*vz-uz*vy,hz=ux*vy-uy*vx
    if(hx*hx+hz*hz>.58*D*D)continue
    const y=group.id===35?76.08:ay+u*uy+v*vy
    if(y>=lo&&y<=hi&&y>best)best=y
   }
  }
 }
 return r?false:best
}
export function upperCityHit(x,y,z,r,h,foot=false){
 if(!cityIndex||r<=0||h<=0||y+h<=-18||y>451||abs(x)>437+r||abs(z)>437+r)return false
 const clearance=foot?.185:r>=2?.133:.022
 return query(x,z,y+min(h*.2,clearance),y+h-.0001,r)
}
const circle=Array.from({length:8},(_,i)=>[7.41*Math.cos(i*Math.PI/4),7.41*Math.sin(i*Math.PI/4)])
export function upperCityFloor(x,z,y,layer){
 if(!cityIndex||y<-.01||abs(x)>437||abs(z)>437)return null
 const top=query(x,z,0,min(264,y+.093),0)
 if(!Number.isFinite(top))return null
 // Don't present the tiled edge of a broken arch as a safe landing. The
 // pilot tests the entire approach against real triangles separately.
 if(layer==='landing')for(const [u,v] of circle){
  const level=query(x+u,z+v,top-.55,top+.55,0)
  if(!Number.isFinite(level))return null
 }
 return top
}

