// Local littoral detail for the two sheltered sand beaches. A shared
// ripple profile is bent along each shore's own height contours. The
// game-wide terrain, water, launch surfaces and ground shader stay intact.
import * as T from '../vendor/three.module.min.js'
import {random,sin,cos,tau,min,max,hypot} from '../sculpt.mjs.js'
const {abs,sqrt,PI}=Math
const ease=(a,b,t)=>{const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
let maps
function ripples(){
 if(maps)return maps
 const size=256,L=size*size,H=new Float32Array(L),a=new Uint8Array(4*L),n=new Uint8Array(4*L)
 const r=random(77128)
 // The windward side is longer than the lee side. Break and merge
 // adjacent crests before computing the normal field. Both axes wrap.
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=tau*i/size,z=tau*j/size,k=j*size+i
  const arcs=sin(3*x+z+.82*sin(2*z)),eddy=sin(x-2*z+1.17*arcs)
  const angle=13*z-2*x+1.13*eddy+1.71*arcs+.23*cos(11*x+2*z)
  const lift=.47+.28*sin(2*x+3*z)+.17*cos(8*x-4*z+.38*sin(3*x))
  const swell=sin(angle+.49*sin(angle))+.26*sin(angle+5*z-3*x+1.44*arcs)
  const sand=r()-.5,grit=r(),breakup=sin(x+3*z+sin(3*x-z))
  H[k]=1.27*swell*lift+.19*breakup+.19*sand
  const light=193+51*swell*lift+11*breakup+63*sand+10*arcs
  const d=grit<.928?0:grit<.967?43:-81
  a[4*k]=min(255,max(0,light+d));a[4*k+1]=min(255,max(0,light+.87*d));a[4*k+2]=min(255,max(0,light+.67*d));a[4*k+3]=255
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const h=(x,z)=>H[((z+size)%size)*size+(x+size)%size],k=(j*size+i)*4
  const dx=.36*(h(i-1,j)-h(i+1,j)),dz=.39*(h(i,j-1)-h(i,j+1)),t=127/hypot(1,dx,dz)
  n[k]=128+dx*t;n[k+1]=128+dz*t;n[k+2]=128+t;n[k+3]=255
 }
 const texture=data=>{
  const q=new T.DataTexture(data,size,size)
  q.wrapS=q.wrapT=T.RepeatWrapping;q.magFilter=T.LinearFilter
  q.minFilter=T.LinearMipmapLinearFilter;q.generateMipmaps=true;q.anisotropy=4;q.needsUpdate=true
  return q
 }
 maps={map:texture(a),normalMap:texture(n)}
 return maps
}
// Match the existing launch and net house paths so the sand veneer
// exposes the places worn smooth by feet, skids and trolley wheels.
function wheelway(i,j){
 const step=min(1,max(0,(.66-i)/36))
 const bend=3.17-23.45*step*step*(1.4-.4*step)+1.24*sin(.15*i+.4)
 const path=abs(j-bend)+max(0,abs(i+17.8)-18.7)
 const turn=abs(j+20+1.06*(i+36)+.92*sin(i*.24))+max(0,abs(i+55)-20)
 const hut=abs(j+.19*i-3.6+1.23*cos(.26*i))+max(0,abs(i+23)-37)
 const skid=min(abs(i-29.9-.39*sin(.48*j)),abs(i+29.73-.44*cos(.33*j)))+max(0,abs(j+14)-15)
 return min(path,turn,hut,abs(skid-.74)*2.19)
}
function windBed(o,cove){
 const left=cove?-74:-85,right=cove?64:79,start=cove?-55:-46,end=cove?5:13
 const q=right-left+1,N=q*(end-start+1)
 const p=new Float32Array(3*N),color=new Float32Array(4*N),uv=new Float32Array(2*N),idx=[]
 const clean=new T.Color(cove?0xf4c982:0xe4c68e),damp=new T.Color(cove?0x987458:0x946f53),t=new T.Color()
 for(let j=start;j<=end;j++)for(let i=left;i<=right;i++){
  const k=(j-start)*q+i-left,y=o.y(i,j)
  const along=.67*cos(i*.223+j*.09)+.51*sin(i*.417-.224*j)+.31*cos(.92*i+.12*j)
  const band=y+.164*along+.129*cos(.13*i+.42*j)
  const crest=sin(3.47*y+.37*j+.53*along)
  const wash=1-ease(.74,2.73,band),dry=ease(.27,1.12,band)
  const stop=min(ease(left,left+7,i),ease(right,right-7,i),ease(start,start+6,j),ease(end,end-7,j),ease(.057,.571,y))
  const bank=cove?1-ease(3.65,4.38,band):1-ease(3.39,4.88,band)
  const path=cove?abs(j+25.8+.083*(i-39)+1.88*sin(i*.143)):wheelway(i,j)
  const tread=(1-ease(.29,1.96,path+.132*along))*ease(cove?6:4,cove?22:13,cove?i:abs(i))
  const strength=(.51+.14*dry+.11*along-.289*tread)*bank*stop
  const salt=.136*(1-ease(.017,.146,abs(band-1.872-.062*crest)))
  const weather=.989+.129*along+.071*crest+salt-.101*tread
  t.copy(clean).lerp(damp,.82*wash).multiplyScalar(weather)
  p[3*k]=i;p[3*k+1]=y+.006+.004*crest;p[3*k+2]=j
  uv[2*k]=(i+.22*j+.127*along)/3.775
  uv[2*k+1]=(.734*j+.784*y+.193*along+.073*sin(i*.728))/3.775
  color[4*k]=t.r;color[4*k+1]=t.g;color[4*k+2]=t.b;color[4*k+3]=max(0,strength)
  if(i===left||j===start)continue
  const A=k-q-1,B=k-1,C=k-q
  if(strength>0||color[4*A+3]>0||color[4*B+3]>0||color[4*C+3]>0)idx.push(A,B,C,B,k,C)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('color',new T.BufferAttribute(color,4))
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const sand=new T.MeshStandardMaterial({...ripples(),vertexColors:true,roughness:.83,metalness:0,
  normalScale:new T.Vector2(.79,.74),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const m=new T.Mesh(g,sand)
 m.name=cove?'石灰灣・風砂與舊潮線':'潟湖・濕砂與風紋'
 m.receiveShadow=true;m.renderOrder=-2;o.frame.add(m)
 o.plans.push((d,full)=>{
  sand.opacity=1-ease(full?93:77,full?147:111,sqrt(d))
  m.visible=sand.opacity>.015
 })
 return m
}
// Low, rolled shingle embedded in the local sand. A sloped ellipse and
// two weathered shoulders replace the upright four- and five-sided cones.
export function shingle(o,b,x,z,r,t,c){
 const U=cos(t),V=sin(t),depth=r*(.31+.091*sin(x*5.34)),N=r>.117?7:5
 const point=(u,v,h,f)=>{
  const X=x+r*(u*U-v*V),Z=z+r*(u*V+v*U)
  return b.pt(X,o.y(X,Z)+depth*h,Z,c,f)
 }
 const cap=point(.119,-.063,1,1.035)
 for(let j=0;j<N;j++){
  const a=tau*j/N,d=.93+.131*cos(3*a+x*.27),u=1.123*d*cos(a),v=.673*d*sin(a)
  point(u*.713+.041,v*.653,.66+.133*sin(a),.93+.163*cos(a+t))
  point(u,v,-.29,.631)
 }
 for(let j=0;j<N;j++){
  const u=cap+1+2*j,v=cap+1+2*((j+1)%N)
  b.idx.push(cap,v,u,u,v,v+1,u,v+1,u+1)
 }
}
// Corrugated fan shells settle hinge first. The lower lips disappear
// below the same terrain triangles as the adjacent slabs.
function valve(o,b,x,z,r,a,warm){
 const F=(u,t)=>{
  const d=r*t*(1+.079*cos(2.3*u))
  const X=x+d*sin(a+u),Z=z+d*cos(a+u)
  return [X,o.y(X,Z)+r*(.243*sin(2.433*t)-.049+.066*t*cos(15*u)),Z]
 }
 const shell=warm?0xe8af83:0xf8e0b4
 for(let j=0;j<10;j++){
  const u=(j-5)*.205,v=u+.205
  b.quad(F(u,.049),F(v,.049),F(v,.786),F(u,.786),shell,j%2?1.06:.776)
  b.quad(F(u,.786),F(v,.786),F(v,1),F(u,1),warm?0xf2c7a5:0xe3c398,j%2?1.09:.896)
 }
}
// A broken storm strand near the limit of the last swash. The tide
// appears and disappears along the contour. Keep the castle landing,
// seaplane rails, pier ramps and resident movement corridors uncovered.
function deposit(o,cove,q){
 const r=random(cove?75143:12943),hues=cove?[0xb69a76,0x937561,0xead2a9,0xb9ab8c,0xa98570]:[0x8e714e,0xdebb85,0xa78053,0xf4d6ab,0xb08e5d]
 const contours=cove?[[2.83,-61,51,4.37],[1.73,-57,50,3.68]]:[[2.12,-48,42,4.2],[1.31,-51,46,4.47]]
 for(const [rise,left,right,gap] of contours)for(let x=left;x<right;x+=gap){
  const a=x+.73*sin(x*27.4)
  if(abs(a)<8.36||abs(a+57)<4.03||abs(a-51)<3.91)continue
  let lo=-52,hi=3
  const level=rise+.149*sin(a*.518)+.102*cos(.853*a)
  for(let j=0;j<10;j++){
   const z=(lo+hi)/2
   if(o.y(a,z)<level)lo=z;else hi=z
  }
  if(hi>1||lo< -51||abs(o.y(a,hi)-level)>.19)continue
  const tangent=Math.atan2(o.y(a-.217,hi)-o.y(a+.217,hi),o.y(a,hi+.217)-o.y(a,hi-.217))
  const c=cos(tangent),s=sin(tangent)
  const P=(u,v)=>[a+c*u-s*v,hi+s*u+c*v]
  const strength=.4+.6*r()
  for(let j=0;j<10;j++){
   const d=r()*2.247-1.013,v=(r()-.5)*1.153*strength+.167*cos(d*2.71)
   const [X,Z]=P(d,v)
   if(abs(X)<7.9)continue
   const R=(.029+.123*r()**2)*strength
   if(j===1||j===7)valve(o,q,X,Z,R+.037,tangent+.51+r()*1.19,j===1)
   else shingle(o,q,X,Z,R,tangent+.414*(r()-.5),hues[(j+3)%5])
  }
  if(r()<.56){
   const L=.434+.533*r()
   const stem=(u,f)=>{
    const [X,Z]=P(u*L-.64,.168*sin(u*6)+f*.028*(1-.87*u)+.387)
    return [X,o.y(X,Z)+.012+.022*sin(PI*u),Z]
   }
   for(let j=0;j<6;j++)q.quad(stem(j/6,-1),stem(j/6,1),stem((j+1)/6,1),stem((j+1)/6,-1),j%2?0x907151:0x86724e)
  }
 }
}
export function strand77(o,b=o.near){
 const cove=o.id===5
 const skin=windBed(o,cove)
 deposit(o,cove,b)
 return skin
}
