import {velvetNormals} from './collar77.mjs.js'
// A ribbed, turned facing between the living wrist and the wool lining.
// Body-local layout. Call once after sew(), then after hands() each visible pose.
export function innerCuff77(T,body){
 const rows=12,N=60,furN=76,K=N*rows
 const V=()=>new T.Vector3(),rig=body.userData.rig
 const parts=['R','L'].map(k=>{
  const fur=body.getObjectByName('Shearling '+k),hand=body.getObjectByName(k+' Palm')
  return {fur,hand,thumb:body.getObjectByName(k+' Thumb'),elbow:rig.palette[rig.index['Elbow'+k]],joint:rig.keyed['Elbow'+k]}
 })
 const geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(K*6),3).setUsage(T.DynamicDrawUsage)
 const uv=new T.BufferAttribute(new Float32Array(K*4),2),indices=[]
 const rib=new Float32Array(N)
 const welt=[.25,.46,.79,1,.935,.79,.64,.67,.6,.47,.32,.185]
 for(let side=0;side<2;side++)for(let i=0;i<N;i++){
  const a=i*2*Math.PI/N
  rib[i]=.00072*Math.cos(20*a)+.00064*Math.sin(5*a)+.00026*Math.cos(9*a)
  for(let j=0;j<rows;j++){
   const k=side*K+j*N+i,d=(i+1)%N-i
   uv.setXY(k,welt[j],j)
   if(j<rows-1)indices.push(k,k+d,k+N,k+d,k+N+d,k+N)
  }
 }
 geo.setAttribute('position',pos);geo.setAttribute('uv',uv);geo.setIndex(indices)
 // The elbow and hand always lie in the traveller's torso envelope.
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,.79,0),1.32)
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,
  vertexShader:`
   varying vec3 n,v; varying vec4 knit;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float a=6.28318530718*float(gl_VertexID%60)/60.;
    knit=vec4(uv,cos(a),sin(a));
    n=normalMatrix*normal;v=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 n,v; varying vec4 knit;
   void main(){
    vec3 normal=normalize(n);
    if(dot(normal,v)<0.)normal=-normal;
    float u=atan(knit.w,knit.z)*3.18309886;
    float rib=.5+.5*cos(u*6.2831853);
    float rows=knit.y*.76+max(0.,knit.y-6.)*2.2;
    float phase=rows+.78*abs(fract(u*2.)-.5);
    float stitch=cos(phase*6.2831853)*(.67+.33*cos(u*12.56637));
    float visible=1.-smoothstep(.13,.62,length(fwidth(knit.zw))*3.1831+fwidth(rows));
    float soft=smoothstep(-.78,.77,dot(normal,normalize(vec3(-.36,.59,.76))));
    float tint=knit.x*(.54+.51*soft)*(1.+visible*(.22*(rib-.5)+.176*stitch));
    gl_FragColor=vec4(vec3(.244,.142,.063)*tint,1.);
    #include <colorspace_fragment>
   }`
 })
 // Both shearling meshes use the same body-local identity, even when the
 // player rolls up one sleeve. Inherit their visibility without a new rig part.
 const lining=new T.Mesh(geo,mat)
 lining.name='Double knit · wrist lining'
 parts[0].fur.add(lining)
 const center=V(),mouth=V(),axis=V(),x=V(),y=V(),v=V(),w=V(),rim=V()
 const p2=V(),p3=V(),p4=V(),ray=V(),near=V(),base=V(),control=V(),toward=V()
 const ring=Array.from({length:furN},V)
 function stitch(k,row,p,off){
  v.copy(p).addScaledVector(ray,off)
  pos.setXYZ(k+N*row,v.x,v.y,v.z)
 }
 function sample(out,attr,row,i,matrix){
  const a=(i/3)|0,b=(a+1)%20
  out.fromBufferAttribute(attr,row*20+a).lerp(w.fromBufferAttribute(attr,row*20+b),i%3/3).applyMatrix4(matrix)
 }
 function fit(side){
  const {hand,fur,thumb,elbow,joint}=parts[side],handMatrix=hand.parent.matrix
  const skin=hand.geometry.attributes.position,fleece=fur.geometry.attributes.position
  center.set(0,0,0);mouth.set(0,0,0)
  for(let i=0;i<20;i++)center.add(v.fromBufferAttribute(skin,60+i))
  center.multiplyScalar(1/20).applyMatrix4(handMatrix)
  // The lining turns out at the near throat of the wool. It moves toward the
  // inside row as the wool drops, keeping the seam behind the heel of the hand.
  axis.setFromMatrixPosition(joint).sub(v.setFromMatrixPosition(handMatrix)).normalize()
  for(let i=0;i<furN;i+=19)mouth.add(v.fromBufferAttribute(fleece,25*furN+i))
  const depth=mouth.multiplyScalar(.25).applyMatrix4(elbow).sub(v.setFromMatrixPosition(handMatrix)).dot(axis)
  // As the elbow rotates behind the wrist, compress the lining into the
  // near turn rather than carrying a long tube across the upper fold.
  const tuck=v.copy(thumb.position).applyMatrix4(handMatrix).sub(w.setFromMatrixPosition(handMatrix)).dot(axis)
  const thumbRoom=Math.max(0,Math.min(1,(tuck+.014)*95))*Math.max(0,Math.min(1,(.013-depth)*83))
  const open=Math.max(thumbRoom,Math.min(1,(axis.z+.33)/.46))
  const throat=25+Math.min(4,Math.max(0,(.006-depth)*139))+Math.min(2.15,Math.max(0,(depth-.021)*126))
  const row=throat+(30-throat)*open*open*(3-2*open),r=Math.floor(row)
  mouth.set(0,0,0)
  for(let i=0;i<furN;i++){
   const j=r*furN+i
   mouth.add(ring[i].fromBufferAttribute(fleece,j).lerp(w.fromBufferAttribute(fleece,j+furN),row-r).applyMatrix4(elbow))
  }
  mouth.multiplyScalar(1/furN)
  x.subVectors(ring[0],mouth).addScaledVector(axis,-x.dot(axis)).normalize()
  y.crossVectors(axis,x)
  if(y.dot(v.subVectors(ring[19],mouth))<0)y.negate()
  for(let i=0;i<N;i++){
   sample(p2,skin,2,i,handMatrix);sample(p3,skin,3,i,handMatrix);sample(p4,skin,4,i,handMatrix)
   ray.subVectors(p3,center).normalize()
   const t=(Math.atan2(ray.dot(y),ray.dot(x))/(2*Math.PI)+1)*furN,j=Math.floor(t)
   rim.copy(ring[j%furN]).lerp(ring[(j+1)%furN],t-j)
   toward.subVectors(rim,mouth).normalize()
   rim.addScaledVector(toward,.0037)
   // Start beneath the wrist skin and roll the hem twice. The palm and
   // fingertip vertices are read-only. Neither wrist scale nor angle changes.
   const k=side*K+i,bump=rib[i]
   near.lerpVectors(p3,p4,.63)
   stitch(k,0,p3,-.0026)
   stitch(k,1,near,-.0018)
   stitch(k,2,near,.0014+.3*bump)
   stitch(k,3,near,.0045+.71*bump)
   stitch(k,4,base.lerpVectors(p3,p4,.44),.0066+bump)
   stitch(k,5,base.lerpVectors(p3,p4,.18),.0072+bump)
   stitch(k,6,p3,.0084+bump)
   base.copy(p3).addScaledVector(ray,.0084+bump)
   // If the moving fleece narrows to less than the rolled welt, bury its
   // seam inside the wool instead of folding it back through the welt.
   const opening=v.copy(rim).sub(base).dot(toward)
   const compressed=Math.max(0,Math.min(1,(.027-v.dot(axis))/.018))
   rim.addScaledVector(toward,compressed*Math.max(0,.013-opening))
   control.copy(p2).addScaledVector(ray,.011+1.65*bump)
   control.lerp(rim,.31)
   const arc=Math.min(1,Math.max(0,(v.copy(rim).sub(base).dot(axis)-.012)*30))
   control.lerp(v.lerpVectors(rim,base,.5).addScaledVector(axis,.003).addScaledVector(ray,.002*compressed),1-arc)
   for(let m=1;m<=5;m++){
    const t=m/5,h=1-t
    v.copy(base).multiplyScalar(h*h).addScaledVector(control,2*h*t).addScaledVector(rim,t*t)
    pos.setXYZ(k+N*(m+6),v.x,v.y,v.z)
   }
  }
 }
 return ()=>{
  fit(0);fit(1)
  pos.needsUpdate=true;velvetNormals(geo)
 }
}
