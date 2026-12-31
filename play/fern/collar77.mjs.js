// Re-evaluate the indexed cloth normals after a deformation. The index, position
// and destination buffers are reused. The accumulation and winding are identical
// to BufferGeometry.computeVertexNormals. Keep Three's path for unusual layouts.
export function velvetNormals(g){
 const a=g.attributes.position,b=g.attributes.normal,ix=g.index?.array
 if(!ix||!b||a.normalized||b.normalized||a.count!==b.count||
    !(a.array instanceof Float32Array)||!(b.array instanceof Float32Array)||
    a.itemSize!==3||b.itemSize!==3||a.isInterleavedBufferAttribute||b.isInterleavedBufferAttribute){
  g.computeVertexNormals();return
 }
 const p=a.array,n=b.array;n.fill(0)
 for(let i=0;i<ix.length;i+=3){
  const l=ix[i]*3,m=ix[i+1]*3,r=ix[i+2]*3
  const dx=p[r]-p[m],dy=p[r+1]-p[m+1],dz=p[r+2]-p[m+2]
  const ux=p[l]-p[m],uy=p[l+1]-p[m+1],uz=p[l+2]-p[m+2]
  const x=dy*uz-dz*uy,y=dz*ux-dx*uz,z=dx*uy-dy*ux
  n[l]+=x;n[l+1]+=y;n[l+2]+=z
  n[m]+=x;n[m+1]+=y;n[m+2]+=z
  n[r]+=x;n[r+1]+=y;n[r+2]+=z
 }
 for(let i=0;i<n.length;i+=3){
  const x=n[i],y=n[i+1],z=n[i+2],inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
  n[i]=x*inv;n[i+1]=y*inv;n[i+2]=z*inv
 }
 b.needsUpdate=true
}
// Return the edge of the actual neck ring onto a recessed knit yoke. Only
// the eye view removes the head and its collar. The outer row is welded by
// position to the moving garment, not fixed to a guessed shoulder height.
export function neckFacing(T,coat,start,count,depth,material=coat.material){
 const src=coat.geometry.attributes.position,geo=new T.BufferGeometry()
 const p=new T.BufferAttribute(new Float32Array((3*count+1)*3),3).setUsage(T.DynamicDrawUsage)
 const index=[],uv=[],colors=[],center=count*3
 for(let j=0;j<3;j++)for(let i=0;i<count;i++){
  const a=i*Math.PI*2/count,r=[1,.92,.8][j],tone=[.86,.68,.46][j]
  uv.push(.5+r*.45*Math.sin(a),.5+r*.45*Math.cos(a));colors.push(tone,tone,tone)
  const k=j*count+i,l=j*count+(i+1)%count
  if(j<2)index.push(k,l,k+count,l,l+count,k+count)
  else index.push(k,l,center)
 }
 uv.push(.5,.5);colors.push(.39,.39,.39)
 geo.setAttribute('position',p);geo.setIndex(index)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const yoke=new T.Mesh(geo,material),mid=new T.Vector3(),v=new T.Vector3(),view=new T.Matrix4()
 yoke.name='Turned neckline';yoke.frustumCulled=false;yoke.visible=false;coat.add(yoke)
 function fit(fore,camera){
  yoke.visible=true
  mid.set(0,0,0)
  for(let i=0;i<count;i++)mid.add(v.fromBufferAttribute(src,start+i))
  mid.divideScalar(count)
  for(let i=0;i<count;i++){
   v.fromBufferAttribute(src,start+i)
   p.setXYZ(i,v.x,v.y,v.z)
   v.lerp(mid,.08);p.setXYZ(count+i,v.x,v.y+depth*.18,v.z)
   v.lerp(mid,.13);p.setXYZ(2*count+i,v.x,v.y-depth,v.z)
  }
  p.setXYZ(center,mid.x,mid.y-depth*.72,mid.z)
  p.needsUpdate=true;velvetNormals(geo)
  if(!camera)return
  // The helm rotates and translates the room, while fore is room-local.
  // Measure the bottom frustum plane in *coat space* for either scene.
  camera.updateWorldMatrix(true,false);coat.updateWorldMatrix(true,false)
  const projection=camera.projectionMatrix.elements
  const slope=(projection[9]-1)/projection[5]
  const m=view.multiplyMatrices(camera.matrixWorldInverse,fore.matrixWorld).elements
  const perMeter=m[9]+slope*m[10]
  if(perMeter<.1)return
  view.multiplyMatrices(camera.matrixWorldInverse,coat.matrixWorld)
  let shift=0
  for(let i=0;i<count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(view)
   shift=Math.max(shift,(v.y+slope*v.z)/perMeter+.018)
  }
  if(shift>0)fore.translateZ(-Math.min(.27,shift))
 }
 return {fit,hide(){yoke.visible=false}}
}
// A soft contact between two garments. Split compression between the
// sleeve and collar in chest space; forearm length, grip and hand stay put.
// The exported puff sleeve has one joint blend per ring.
export function collar77(T,model,rig){
 const {min,max,sqrt}=Math,V=()=>new T.Vector3(),M=()=>new T.Matrix4()
 const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
 const p=V(),elbow=V(),chest=M(),press=(a,k)=>a<-.018?0:.5*(a+sqrt(a*a+k))
 const sleeves=['R','L'].map((side,j)=>{
  const m=model.getObjectByName('Lantern sleeve '+side)
  const geo=m.geometry.clone(),{ids,mix4,position}=geo.attributes
  const batches=[]
  for(let i=0;i<position.count;i+=56){
   const parts=[]
   for(let k=0;k<4;k++){
    const weight=mix4.getComponent(i,k)
    if(weight)parts.push({weight,pose:rig.palette[ids.getComponent(i,k)]})
   }
   batches.push({parts,from:M(),to:M(),first:i})
  }
  position.setUsage(T.DynamicDrawUsage)
  const fur=model.getObjectByName('Shearling '+side)
  const fleece=fur.geometry.clone()
  fleece.attributes.position.setUsage(T.DynamicDrawUsage)
  return {m,geo,side,s:j?1:-1,saved:null,batches,out:V(),d:0,fur,fleece,wool:null,from:M(),to:M()}
 })
 // Restore the shared resting or rolled sleeve before a new tray or
 // shutter pose can request another fit.
 function reset(){
  for(const r of sleeves){
   if(r.saved){r.m.geometry=r.saved;r.saved=null}
   if(r.wool){r.fur.geometry=r.wool;r.wool=null}
  }
 }
 // The shoulder seams lie over the round upper coat. Load the
 // visible side of each sleeve against the leather on the way up.
 function pad(p,s){
  const x=s*p.x,y=p.y,z=p.z
  if(x<-.034||z<-.313||y<.424||y>.952||x>.287||z>.281)return 0
  const load=ease((y-.424)/.087)*ease((.952-y)/.054)*ease((x+.034)/.114)*ease((z+.313)/.128)
  const low=ease((.712-y)/.134),high=ease((y-.817)/.075)
  const back=ease((.072-z)/.125)
  const inside=.249-.006*low-.053*high-.021*back*ease((y-.658)/.139)
  const depth=max(0,z)
  const radial=sqrt(x*x+depth*depth+.000001)
  const delta=inside-radial
  if(delta<-.021)return 0
  const push=press(delta,.000131)*load/radial
  p.x+=s*x*push;p.z+=depth*push
  return push
 }
 function cuffs(){
  for(const r of sleeves){
   const {s,fur,fleece,from,to}=r
   from.copy(chest).multiply(rig.palette[rig.index['Elbow'+r.side]])
   to.copy(from).invert()
   const src=fur.geometry.attributes.position,dst=fleece.attributes.position
   let used=false
   for(let i=0;i<src.count;i++){
    p.fromBufferAttribute(src,i).applyMatrix4(from)
    if(!pad(p,s))continue
    if(!used){used=true;dst.array.set(src.array)}
    p.applyMatrix4(to)
    dst.setXYZ(i,p.x,p.y,p.z)
   }
   if(used){
    r.wool=fur.geometry;fur.geometry=fleece
    dst.needsUpdate=true;velvetNormals(fleece)
   }
  }
 }
 function fit(cue){
  chest.copy(rig.palette[rig.index.Chest]).invert()
  for(const r of sleeves){
   const {side,s,m,out,batches,geo}=r
   elbow.setFromMatrixPosition(rig.keyed['Elbow'+side]).applyMatrix4(chest)
   const up=ease((elbow.y-.706)/.188)
   const forward=ease((elbow.z+.01)/.18)
   out.set(s*(.403+up*.442),-.974+up*.641,.715*forward*up+.066*forward).normalize()
   r.d=.098+.017*up
   r.saved=m.geometry
   const src=r.saved.attributes.position,dst=geo.attributes.position
   for(const {parts,from,to,first} of batches){
    const a=from.elements
    a.fill(0)
    for(const {weight,pose} of parts){
     const b=pose.elements
     for(let j=0;j<16;j++)a[j]+=weight*b[j]
    }
    from.premultiply(chest);to.copy(from).invert()
    for(let i=first;i<first+56;i++){
     p.fromBufferAttribute(src,i).applyMatrix4(from)
     const y=p.y-.9,depth=r.d+.003-(out.x*p.x+out.y*y+out.z*p.z)
     if(depth>-.018)p.addScaledVector(out,press(depth,.000106))
     if(pad(p,s)||depth>-.018){
      p.applyMatrix4(to)
      dst.setXYZ(i,p.x,p.y,p.z)
     }else dst.setXYZ(i,src.getX(i),src.getY(i),src.getZ(i))
    }
   }
   m.geometry=geo
   dst.needsUpdate=true;velvetNormals(geo)
  }
 }
 function settle(point){
  for(const {out,d} of sleeves){
   const over=out.x*point.x+out.y*(point.y-.9)+out.z*point.z-d+.003
   if(over>-.018)point.addScaledVector(out,-press(over,.000139))
  }
  return point
 }
 // When the traveller nods, the jaw compresses the neckband after
 // shoulder fitting. Let this last small fold yield sideways.
 function chin(point,cue){
  for(const {out,d} of sleeves){
   const over=out.x*point.x+out.y*(point.y-.9)+out.z*point.z-d+.002
   if(over>-.012)point.x-=press(over,.000059)/out.x
  }
  if(cue.run>0&&point.x>.104){
   const tuck=ease((point.x-.104)/.108)*ease((point.z-.03)/.087)*ease(cue.run*1.56)
   point.x-=.029*tuck
   point.z-=.008*tuck
  }
  if(cue.pull&&point.x<0){
   const high=ease((point.y-.938)/.055)*ease((.038-point.z)/.083)
   point.x+=.028*high*ease((-point.x-.07)/.081)*ease(cue.grab||0)
  }
 }
 return {reset,fit,settle,chin,cuffs}
}
