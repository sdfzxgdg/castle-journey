// A material chart on the original moving pieces. Each cast plate uses
// one alloy. The old nearest-vertex transfer snapped among several atlas
// tiles *inside* a triangle and stretched a few coordinates across a door.
export function stampBowSurface(T,jobs,shell,liner){
 const pos=new T.Vector3(),n=new T.Vector3(),rgba=new T.Color()
 for(const {mesh,source,tone} of jobs){
  const base=source==='bowl'?shell:liner
  const g=mesh.geometry,p=g.attributes.position,count=p.count
  const color=new Float32Array(count*3),rub=new Float32Array(count*3),chart=new Float32Array(count*4)
  const name=mesh.name,deck=/oak footplate|standing floor/.test(name)
  const side=name.includes('pocket cover'),rear=name.includes('dished service head')
  const rim=name.includes('forged lower'),shutter=name.includes('jaw shutter')||name==='returned inner apron hem'
  const face=deck?6:rim?11:side?14:shutter?13:rear?1:5
  const paint=deck?0xaa754d:rim?0xba874f:rear?0x966043:side?0x825438:shutter?0x986440:0x614637
  rgba.setHex(paint)
  // Transform to the closed pose once. The texture remains attached to
  // each shutter through its slide, the return stroke and all later uses.
  mesh.updateMatrix()
  const normal=new T.Matrix3().getNormalMatrix(mesh.matrix)
  for(let i=0;i<count;i++){
   pos.fromBufferAttribute(p,i).applyMatrix4(mesh.matrix)
   n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normal)
   const {x,y,z}=pos
   const broad=Math.abs(n.y)>.73,across=Math.abs(n.x)>.78
   const u=deck?x*1.43+.69:rear?x*1.13+.52:shutter||side?Math.atan2(x,z)*2.69+.5:
    (across?z:x)*1.19+.72
   const v=deck?z*.94+.072:rear?y*1.34-.513:shutter||side?y*1.28+.12*z-.32:
    (broad?z:y)*1.1-.31
   const shade=tone*(.78+.092*n.y+.115*Math.min(1,y*.7)+.034*Math.cos(6*y+4*x))
   color.set([rgba.r*shade,rgba.g*shade,rgba.b*shade],3*i)
   rub.set([.21+u*.73,.54+v*.66,deck?-1:rim?.17:.91],3*i)
   chart.set([u,v,face+1,4],4*i)
  }
  g.setAttribute('color',new T.BufferAttribute(color,3))
  g.setAttribute('patina',new T.BufferAttribute(rub,3))
  g.setAttribute('surf',new T.BufferAttribute(chart,4))
  g.setAttribute('joinWash',new T.BufferAttribute(new Float32Array(3*count),3))
  g.wear=base.geometry.wear;mesh.material=base.material
 }
}

// Existing aft guard. The latch dogs and four short radial stays are
// forged into the same brass mesh as the old inspection bezel.
export function reinforceBezel(T,trim){
 const pieces=[trim.geometry]
 const place=(g,x,y,z,a=0)=>{
  g.rotateZ(a);g.translate(x,y,z);pieces.push(g)
 }
 for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12
  const u=Math.cos(a),v=Math.sin(a)
  const b=new T.CylinderGeometry(.023,.026,.031,7)
  b.rotateX(Math.PI*.5)
  place(b,.253*u,.253*v,-.046,a)
  if(i%3!==0)continue
  const r=.49,x=r*u,y=r*v*1.09
  // Follow its curvature all the way from the bezel to the flange.
  const back=q=>.35-.362*Math.sqrt(1-(q/.766)**2)-.009
  for(let j=0;j<6;j++){
   const s=.281+j*.075,t=s+.075,k=(s+t)*.5
   const dr=.075*(i%6===0?1:1.09),dz=back(t)-back(s)
   const stay=new T.BoxGeometry(Math.hypot(dr,dz)+.003,.052,.031)
   stay.rotateY(-Math.atan2(dz,dr))
   place(stay,k*u,k*v*1.09,(back(t)+back(s))*.5,a)
  }
  const pin=new T.CylinderGeometry(.034,.038,.062,8)
  pin.rotateX(Math.PI*.5)
  place(pin,x,y,.043,a)
 }
 const vertices=[],normals=[],idx=[]
 for(const g of pieces){
  const base=vertices.length/3
  for(const n of g.attributes.position.array)vertices.push(n)
  for(const n of g.attributes.normal.array)normals.push(n)
  for(const n of g.index.array)idx.push(n+base)
  g.dispose()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setIndex(idx);g.computeBoundingSphere();trim.geometry=g
 trim.castShadow=true;trim.receiveShadow=true
}

// Form the existing lower apron around the stowed drawplate. One
// curved pressing and its transverse pin, one rigid body and draw.
// The origin is the pin centre. The rolling bead and pressed channels
// are shallower than the running gap under the moving carriage.
export function formApron(T){
 const v=[],idx=[],n=20,m=12,stride=n+1,count=stride*(m+1)
 const face=(a,b,c,d)=>idx.push(a,b,d,b,c,d)
 for(const inside of [false,true]){
  for(let j=0;j<=m;j++){
   const t=j/m,w=.55+.076*t+.04*Math.sin(Math.PI*t)
   for(let i=0;i<=n;i++){
    const s=i*2/n-1
    const bead=(i===2||i===18||j===10)?.006:0
    v.push(s*w,.316*t+.036*t*t+.016*s*s+(inside?.012:-.012-bead),
      t*(1.077-.071*s*s))
   }
  }
 }
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const a=j*stride+i,b=a+count
  if(i<n&&j<m){
   face(a,a+1,a+1+stride,a+stride)
   face(b,b+stride,b+stride+1,b+1)
  }
  if(i<n){
   if(!j)face(a,b,b+1,a+1)
   if(j===m)face(a,a+1,b+1,b)
  }
  if(j<m){
   if(!i)face(a,a+stride,b+stride,b)
   if(i===n)face(a,b,b+stride,a+stride)
  }
 }
 const pin=new T.CylinderGeometry(.024,.024,1.21,12)
 pin.rotateZ(Math.PI/2)
 const base=v.length/3
 for(const p of pin.attributes.position.array)v.push(p)
 for(const i of pin.index.array)idx.push(base+i)
 pin.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 return g
}
