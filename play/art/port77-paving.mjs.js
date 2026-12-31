// Cut each piece of inlay at every land.bin triangle boundary. The same
// footing is used by a pedestrian, shipyard cableway and hotel terrace.
// Input coordinates are local [x,z,rise] in metres. These are thin covers
// over an existing walking surface. They do not register new contacts.
export function paving(o,b){
 function lay(vertices,tone,f=1){
  function patch(poly,k){
   for(;k<3;k++){
    const weight=k===0?p=>o.X+p[0]:k===1?p=>o.Z+p[1]:p=>o.X+o.Z+p[0]+p[1]
    let low=Infinity,high=-Infinity
    for(const p of poly){const v=weight(p);low=Math.min(low,v);high=Math.max(high,v)}
    const line=8*(Math.floor((low+1e-6)/8)+1)
    if(high-line<1e-6)continue
    const left=[],right=[]
    for(let i=0;i<poly.length;i++){
     const a=poly[i],c=poly[(i+1)%poly.length],u=weight(a)-line,v=weight(c)-line
     if(u<=1e-8)left.push(a)
     if(u>=-1e-8)right.push(a)
     if(u*v<0&&Math.abs(u)>1e-8&&Math.abs(v)>1e-8){
      const t=u/(u-v),q=a.map((x,j)=>x+t*(c[j]-x))
      left.push(q);right.push(q)
     }
    }
    if(left.length>=3)patch(left,k+1)
    if(right.length>=3)patch(right,k)
    return
   }
   let area=0
   for(let j=0;j<poly.length;j++){
    const a=poly[j],c=poly[(j+1)%poly.length]
    area+=a[0]*c[1]-c[0]*a[1]
   }
   if(Math.abs(area)<1e-7)return
   const points=poly.map(([x,z,h])=>b.pt(x,o.y(x,z)+h,z,tone,f))
   for(let j=1;j<points.length-1;j++){
    if(area>0)b.idx.push(points[0],points[j+1],points[j])
    else b.idx.push(points[0],points[j],points[j+1])
   }
  }
  patch(vertices,0)
 }
 function band(p,a,c,l,r,h,tint,f=1){
  lay([p(a,l,h),p(a,r,h),p(c,r,h),p(c,l,h)],tint,f)
 }
 return {lay,band}
}
