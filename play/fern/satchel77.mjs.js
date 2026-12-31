// Fit the original unposed bag only once. Return an updater for the leather
// alone so the camera can load and release the harness without moving joints.
const ease=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)}
export function fitSatchel77(name,g){
 const leather=name==='Leather piping and fasteners'
 if(!leather&&name!=='Sunseed satchel')return
 const p=g.attributes.position,weights=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=Math.sign(x)
  let u=x,v=y,w=z
  // In the current fitting, the two canvas shells are followed by the
  // pockets, their flaps and studs. Move these together, retaining thickness.
  if(!leather&&p.count===8984&&i>=2248)w-=.071
  else if(z<.032)w-=.106*ease((Math.abs(x)-.079)/.104)*ease((.032-z)/.163)*ease((z+.389)/.206)
  if(leather){
   const peak=ease((y-.795)/.081),sling=ease((y-.534)/.171)
   const face=ease((z+.069)/.191)*sling
   const chest=ease((z+.115)/.231)*sling*(1-peak)
   const crest=peak*ease((z+.142)/.200)
   const pit=ease((y-.512)/.116)*(1-ease((y-.609)/.096))*ease((z+.055)/.162)
   const tuck=ease((y-.486)/.073)*(1-ease((y-.591)/.099))*ease((z+.154)/.254)
   u-=side*(.040*chest+.044*crest+.058*pit)
   v+=.025*face*(1-ease((y-.794)/.07))
   w-=.012*tuck+.017*(1-ease((y-.647)/.065))*face*(1-peak)
   w+=(.022*ease((y-.793)/.041)+.016*ease((.1645-z)/.04)*ease((y-.748)/.042))*ease((z+.031)/.135)
   // The buckles have uniform weights. Only the adjoining leather bends.
   const press=face*(1-ease((y-.794)/.105))
   if(chest||crest||pit||tuck||press){
    weights.push(i*3,u,w,-side*(.006*crest+.014*pit)+(x<0?.039*chest:0),
     x>0?chest:0,-.012*tuck,x<0?-.001*press:-.022*press)
   }
  }
  p.setXYZ(i,u,v,w)
 }
 if(!leather)return
 const W=Float32Array.from(weights),a=p.array
 let last=0
 return raised=>{
  const q=Math.max(0,Math.min(.90,raised||0))
  if(q===last)return
  last=q
  // The supporting arm first closes onto the left buckle. The two straps
  // can then slide inboard as the shoulders roll up beneath the camera.
  const close=ease((q-4/60)/.15),front=ease((q-14/60)/.25)
  const level=ease((q-.35)/(19/60))
  const left=.015*close*(1-level)-.039*level
  const press=close*(1-ease((q-32/60)/(22/60)))
  for(let j=0;j<W.length;j+=7){
   const i=W[j]
   a[i]=W[j+1]+W[j+3]*front+W[j+4]*left
   a[i+2]=W[j+2]+W[j+5]*front+W[j+6]*press
  }
  p.needsUpdate=true;normals(g)
 }
}
// Index order and Float32 accumulation match BufferGeometry.computeVertexNormals.
// Skip tangents, UVs and all material or joint data. This mesh is indexed.
function normals(g){
 const p=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index.array
 n.fill(0)
 for(let t=0;t<ix.length;t+=3){
  const a=3*ix[t],b=3*ix[t+1],c=3*ix[t+2]
  const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2]
  const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2]
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
  n[a]+=x;n[a+1]+=y;n[a+2]+=z
  n[b]+=x;n[b+1]+=y;n[b+2]+=z
  n[c]+=x;n[c+1]+=y;n[c+2]+=z
 }
 for(let j=0;j<n.length;j+=3){
  const x=n[j],y=n[j+1],z=n[j+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1)
  n[j]=x*k;n[j+1]=y*k;n[j+2]=z*k
 }
 g.attributes.normal.needsUpdate=true
}
