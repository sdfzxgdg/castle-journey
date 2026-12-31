// Rigid pieces are batched once per surface. Local axes, bevel widths, board
// lengths and cloth weave all use metres, including the underside of the loft.
const cache=new WeakMap()
const {PI,sin,cos,max,min,abs,sign}=Math
function supplies(T){
 if(cache.has(T))return cache.get(T)
 function texture(id){
  let n=71317
  const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
  const N=256,a=new Uint8Array(N*N*4)
  // Nested, seamless wear, shared by surfaces of the same material. Long
  // scratches and irregular lime washes stay visible at arm's length.
  const fields=[4,8,32,64].map(n=>{
   const grid=Float32Array.from({length:n*n},()=>rand()-.5)
   return (i,j)=>{
    const X=i*n/N,Y=j*n/N,x=X|0,y=Y|0,dx=X-x,dy=Y-y
    const a=dx*dx*(3-2*dx),b=dy*dy*(3-2*dy)
    const row=k=>grid[k*n+x]*(1-a)+grid[k*n+(x+1)%n]*a
    return row(y)*(1-b)+row((y+1)%n)*b
   }
  })
  for(let i=0;i<N*N;i++){
   const x=(i%N)*PI/128,y=(i>>8)*PI/128
   const ix=i%N,iy=i>>8
   const d0=fields[0](ix,iy),d1=fields[1](ix,iy),d2=fields[2](ix,iy),d3=fields[3](ix,iy)
   const twist=cos(x*2+y)+.8*sin(3*x-2*y)+.2*sin(5*x+3*y)+.36*d0+.226*d1
   const knot=Math.exp(-Math.pow(1.5*sin((x+.38)*.5),2)*25-Math.pow(1.1*sin((y+1.7)*.5),2)*32)
   const u=10*x+.79*twist+2.35*knot+.177*cos(y*2+7*x)
   const g=id==='oak'?209+16*sin(u)+6*sin(4*u)+12*sin(11*u-y)+16*(rand()-.5)-64*knot-31*Math.pow(.5+.5*sin(2*u),15)+18*d0+14*d1+16*d3:
    id==='linen'?213+13*sin(93*x)+12*sin(87*y)+24*(rand()-.5)+10*sin(93*x)*sin(87*y):
    id==='iron'?222+7*sin(25*y+.5*twist)+15*(rand()-.5)-25*Math.pow(.5+.5*sin(24*x+twist),32)+22*d0+24*d1+27*d2+17*d3:
    216+32*(rand()-.5)+24*d0+19*d1+22*d2+15*d3
   const patina=id==='iron'?max(0,d0+d1*.6+d2*.53-.298)*49:0
   const clamp=n=>min(254,max(62,n))
   a.set([clamp(g-patina*.85),clamp(g+patina*.28),clamp(g+.16*patina),255],4*i)
  }
  const tex=new T.DataTexture(a,N,N);tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
 }
 const out={cube:new T.BoxGeometry(),soft:new T.BoxGeometry(1,1,1,3,3,3),ball:new T.SphereGeometry(1,13,8)}
 for(const id of ['oak','iron','linen','lime'])out[id]=texture(id)
 cache.set(T,out)
 return out
}
export function craft(T,parent,{deck=0,bevel=true,daylight}={}){
 let seed=9713
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const kit=supplies(T),{cube,ball,soft}=kit
 const mats={},parts=new Map()
 for(const [id,r,m] of [['oak',.71,0],['iron',.39,.48],['clay',.31,.037],['lime',.94,0],['linen',.96,0]]){
  const mat=new T.MeshStandardMaterial({roughness:r,metalness:m,side:T.DoubleSide,map:kit[id]??null,vertexColors:true})
  if(id==='oak'||id==='lime'){
   mat.bumpMap=kit[id];mat.bumpScale=id==='lime'?.008:.012
  }
  if(id==='iron')mat.roughnessMap=kit.iron
  mats[id]=mat
  if(daylight)daylight.bind(mat,deck)
  parts.set(id,{p:[],n:[],c:[],u:[],idx:[]})
 }
 const pt=new T.Vector3(),rot=new T.Euler(),mat=new T.Matrix4(),quat=new T.Quaternion(),normal=new T.Matrix3()
 const local=new T.Vector3(),sn=new T.Vector3(),size=new T.Vector3(),c=new T.Color()
 function add(g,x,y,z,w,h,d,color,id='oak',rx=0,ry=0,rz=0){
  const out=parts.get(id),base=out.p.length/3
  c.set(color);size.set(w,h,d)
  mat.compose(pt.set(x,y,z),quat.setFromEuler(rot.set(rx,ry,rz)),size);normal.getNormalMatrix(mat)
  const a=g.attributes,cut=min(.017,min(w,h,d)*.144)
  const offX=sin(x*19.341+z*17.51+y*23.025),offY=cos(x*53.101+y*10.7+z*3.2)
  const block=g===cube||g===soft
  for(let i=0;i<a.position.count;i++){
   local.fromBufferAttribute(a.position,i)
   if(g===soft){
    sn.set(abs(local.x)>.4?sign(local.x):0,abs(local.y)>.4?sign(local.y):0,abs(local.z)>.4?sign(local.z):0).normalize()
    local.set(sign(local.x)*(.5-cut/w)+sn.x*cut/w,sign(local.y)*(.5-cut/h)+sn.y*cut/h,sign(local.z)*(.5-cut/d)+sn.z*cut/d)
    sn.applyQuaternion(quat)
   }else sn.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal)
   pt.copy(local).applyMatrix4(mat);out.p.push(pt.x,pt.y,pt.z)
   const shade=(.76+.24*min(1,max(0,(pt.y-deck)*1.72)))*(.98+.02*offX)
   out.c.push(c.r*shade,c.g*shade,c.b*shade)
   out.n.push(sn.x,sn.y,sn.z)
   if(block){
    const side=abs(a.normal.getX(i))>.5,top=abs(a.normal.getY(i))>.5
    const wa=side?d:w,wb=top?d:h,aa=side?local.z:local.x,bb=top?local.z:local.y
    const along=wa>wb&&id==='oak'
    const tx=(along?bb*wb:aa*wa),ty=(along?aa*wa:bb*wb)
    out.u.push(tx*(id==='oak'?2.44:1.59)+offX,ty*(id==='oak'?.66:1.59)+offY)
   }else out.u.push(a.uv.getX(i)*max(.48,w*.76)+offX,a.uv.getY(i)*max(.48,h*.8)+offY)
  }
  if(g.index)for(const i of g.index.array)out.idx.push(i+base)
  else for(let i=0;i<a.position.count;i++)out.idx.push(i+base)
 }
 const box=(x,y,z,w,h,d,...a)=>add(bevel&&min(w,h,d)>.046&&max(w,h,d)>.147?soft:cube,x,y,z,w,h,d,...a),oval=(...a)=>add(ball,...a)
 function pot(x,y,z,r,h,color,profile,id='clay'){
  add(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),r>.3?36:19),x,y,z,r,h,r,color,id)
 }
 function rod(a,b,r,c,id='iron',r2=r){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),l=v.length(),p=A.lerp(B,.5)
  const g=new T.CylinderGeometry(r2,r,l,r>.074?16:9)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  add(g,p.x,p.y,p.z,1,1,1,c,id)
 }
 function ring(x,y,z,r,t,c,rx=0,ry=0,id='iron'){
  add(new T.TorusGeometry(r,t,r>.11?8:6,r>.23?36:r>.08?22:17),x,y,z,1,1,1,c,id,rx,ry)
 }
 function curve(points,r,c,id='iron',detail=14){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),detail,r,7,false)
  add(g,0,0,0,1,1,1,c,id)
 }
 // Drapes, pillows, quilts and enamelled bent sheets. Folds are silhouettes.
 function sheet(f,columns,rows,color,id='linen'){
  const g=new T.PlaneGeometry(1,1,columns,rows)
  const a=g.attributes
  for(let j=0;j<a.position.count;j++){
   const u=a.uv.getX(j),v=a.uv.getY(j)
   a.position.setXYZ(j,...f(u,v))
  }
  g.computeVertexNormals()
  add(g,0,0,0,1,1,1,color,id)
 }
 function bake(){
  for(const [k,v] of parts){
   if(!v.p.length)continue
   const g=new T.BufferGeometry()
   for(const [name,key,n] of [['position','p',3],['normal','n',3],['color','c',3],['uv','u',2]])g.setAttribute(name,new T.Float32BufferAttribute(v[key],n))
   g.setIndex(v.idx);g.computeBoundingSphere()
   const mesh=new T.Mesh(g,mats[k]);mesh.name='堡內・'+k;parent.add(mesh)
   v.p.length=v.n.length=v.u.length=v.c.length=v.idx.length=0
  }
 }
 return {box,rod,ring,oval,pot,curve,sheet,add,bake,rnd}
}
