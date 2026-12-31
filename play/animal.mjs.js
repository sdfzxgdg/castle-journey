// Poseable creatures. Axis +Y is height; +Z points from tail to muzzle.
const {sin,cos,PI,hypot,sqrt,max,min}=Math
export function tissue(T,root){
 const sphere=new T.SphereGeometry(1,16,12),mats=new Map()
 function mat(c){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.89,side:T.DoubleSide}))
  return mats.get(c)
 }
 function piece(g,c,parent=root){
  const m=new T.Mesh(g,mat(c));m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 function group(x=0,y=0,z=0,parent=root){
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
 }
 function oval(x,y,z,w,h,d,color,parent=root){
  const m=piece(sphere,color,parent);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 function cone(x,y,z,r,len,color,parent=root){
  const o=piece(new T.ConeGeometry(r,len,12),color,parent);o.position.set(x,y,z);return o
 }
 function link(top,bottom,col,parent=root,sides=12){
  const m=piece(new T.CylinderGeometry(bottom,top,1,sides),col,parent),up=new T.Vector3(0,1,0),vec=new T.Vector3()
  return (a,b)=>{
   const A=a.position||a,B=b.position||b
   vec.copy(B).sub(A);m.position.copy(B).add(A).multiplyScalar(.5);m.scale.y=vec.length()
   if(m.scale.y>1e-6)m.quaternion.setFromUnitVectors(up,vec.normalize())
  }
 }
 // loft with cubic interpolation, suitable for the ribcage, neck, sleeves and tail
 function loft(xs,color,parent=root,N=22,fiber=0){
  const g=new T.BufferGeometry(),p=[],ix=[],c=[]
  const n=(xs.length-1)*4
  for(let j=0;j<=n;j++){
   let k=Math.min(xs.length-2,Math.floor(j/4)),f=j/4-k
   const [z,y,w,h,x=0]=xs[k].map((b,l)=>{
    let a=xs[max(0,k-1)][l],d=xs[k+1][l],e=xs[min(xs.length-1,k+2)][l]
    return b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))
   })
   for(let i=0;i<N;i++){
    const A=i*2*PI/N,r=1+fiber*(cos(8*A+j*.25)*.45+sin(15*A+j*.32)*.36),q=.765+.18*sin(A)+.036*sin(j*.71+i*4.8)
    p.push(x+cos(A)*w*r,y+sin(A)*h*r,z);c.push(q,q,q)
    if(j){let a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;ix.push(a,b,a+N,b,b+N,a+N)}
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals()
  const m=piece(g,color,parent);m.material=mat(color).clone();m.material.vertexColors=true;return m
 }
 return {piece,group,oval,cone,link,loft}
}
export function decode(data,kind,scale=1){
 const raw=atob(data),buf=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i)
 const arr=new kind(buf.buffer)
 return scale===1?arr:Float32Array.from(arr,v=>v/scale)
}
export const smooth=(a,b,v)=>{let t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export const easeTo=(x,y,rate,dt)=>x+(y-x)*(1-Math.exp(-rate*dt))
