// Real walking surfaces stay in atlas. The loose upper centimetre uses
// the same height triangle split, even across the bank at the dry ford.
import * as T from '../vendor/three.module.min.js'
import {random,sin,cos,tau,min,max,hypot,abs} from '../sculpt.mjs.js'
import {workClay77} from './dunes77-court.mjs.js'
import {step as ease} from '../dune/basin.mjs.js'
const {floor,round}=Math
const byte=t=>min(255,max(0,round(t)))
const hsv=n=>new T.Color(n)
const pale=hsv(0xeac486),silt=hsv(0x936646),sage=hsv(0x858239)
const kiln=hsv(0xbe7850),loam=hsv(0x805c46),marl=hsv(0xffdda1)
const tracks=[[31,-23],[-39,-28],[-19,-43],[34,-7],[-29,5],[0,31]]
export const gate=x=>{
 const mix=ease(4160,4261,x)
 const lane=1176-26*ease(4119,4161,x)
 return lane+(1176+.296*(x-4210)+18*sin(.016*x)-lane)*mix
}
let maps
// A periodic network of settling cracks, then dust across the joints.
// Unbroken crests fade where the deposit is hard. Both normals and
// diffuse detail come from this same cell field; no light baked in.
export function* prepareClay77(){
 if(maps)return maps
 const N=256,L=N*N,D=16,r=random(78813),heights=new Float32Array(L)
 const a=new Uint8Array(4*L),norm=new Uint8Array(4*L)
 const seeds=Array.from({length:D*D},()=>[.09+.82*r(),.09+.82*r(),r()-.5])
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const k=j*N+i,x=tau*i/N,z=tau*j/N
  const u=i*D/N+.119*sin(4*x+6*z)+.047*cos(12*x-19*z)+.018*cos(55*x-27*z)
  const v=j*D/N+.106*cos(3*x-6*z)+.059*sin(17*x+9*z)+.019*sin(38*x+51*z)
  let first=9,second=10,tint=0
  for(let y=floor(v)-1;y<=floor(v)+1;y++)for(let p=floor(u)-1;p<=floor(u)+1;p++){
   const seed=seeds[((y+D)%D)*D+(p+D)%D],dx=p+seed[0]-u,dz=y+seed[1]-v,d=dx*dx+dz*dz
   if(d<first){second=first;first=d;tint=seed[2]}else if(d<second)second=d
  }
  const clay=.44+.326*sin(2*x+z+.76*cos(2*x-4*z))+.19*cos(4*x-2*z)
  const crack=(1-ease(.006,.105,second-first))*clay
  const pocket=.43+.24*cos(5*x+3*z)+.19*sin(x-4*z)
  const step=14*z-3*x+.78*sin(2*x-z)+.62*cos(3*x+z)+.19*cos(9*x-4*z)
  const crest=sin(step+.48*sin(step))*(1-clay)
  const grit=r()-.5,flake=r(),inclusion=flake<.029?-99:flake>.945?61:0
  const tone=182+38*crest-102*crack+52*grit+24*tint*clay+35*pocket+inclusion
  heights[k]=.83*crest-.92*crack+.29*grit+.0047*inclusion+.36*tint*clay
  a[4*k]=byte(tone+4);a[4*k+1]=byte(tone);a[4*k+2]=byte(tone+29*tint*clay);a[4*k+3]=255
  if(i===N-1&&j%32===31)yield
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const y=(x,z)=>heights[((j+N+z)%N)*N+(i+N+x)%N],k=4*(j*N+i)
  const u=y(-1,0)-y(1,0),v=y(0,-1)-y(0,1),s=127/hypot(u,v,2.07)
  norm[k]=byte(128+u*s);norm[k+1]=byte(128+v*s);norm[k+2]=byte(128+2.07*s);norm[k+3]=255
 }
 const tex=data=>{
  const t=new T.DataTexture(data,N,N)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t
 }
 maps={map:tex(a),normalMap:tex(norm)}
 return maps
}
const segment=(x,z,a,b)=>{
 const u=max(0,min(1,(x*a+z*b)/(a*a+b*b)))
 return hypot(x-a*u,z-b*u)
}
function court(out,x,z,H,w,t){
 let lane=999
 for(const [a,b] of tracks)lane=min(lane,segment(x,z,a,b))
 const d=lane+.29*w+.084*t
 const grass=ease(2.09,4.31,d)*ease(9,16,hypot(x,z))*ease(-.52,.29,cos(.51*x+.219*z)+.77*w)
 const verge=1-ease(.4,2.813,d),runoff=.38+.071*w+.169*t
 const square=1-ease(8.04,13.61,hypot(x,z))
 out.copy(pale).lerp(silt,.36+.132*w+.128*verge+.08*square).lerp(sage,.613*grass)
 return (.77+.172*verge+.053*w+.064*t)*max(1-ease(3.1,9.83,d),runoff,square)
   *(1-ease(1.12,3.13,abs(H-152)))*ease(-.18,2.1,hypot(x+39,z+28)-6.447)
}
function ford(out,x,z,H,w,t){
 const c=x<0?.879293:.682318,s=x<0?.476283:.731055,u=c*x+s*z,v=-s*x+c*z
 const bar=v-(5.19*sin(.038*u+.52)+2.72*cos(.079*u+.91)+1.41*w)
 const braid=min(abs(bar-4.38*sin(.093*u+.54)),abs(bar*.924+9.2*sin(.061*u+.6)+2.78*cos(.147*u)))
 const incision=1-ease(1.03,5.43,braid+1.069*t)
 const trough=1-ease(.29,1.76,abs(braid-5.04-.247*w))
 const track=1-ease(.921,2.19,abs(x+.21*w)+max(0,abs(z-16)-16))
 out.copy(kiln).lerp(pale,.478+.292*trough+.16*t).lerp(loam,.69*incision+.11*track)
 return (.49+.104*w+.116*track+.072*t+.21*trough)*(1-ease(30,54,abs(bar)+w*4))*(1-ease(4,23,abs(H-260)))
}
function spring(out,x,z,H,w,t){
 const route=abs(z+1150-gate(4160+x))+.331*w
 const rim=1-ease(.311,1.79,abs(route-3.67)),edge=1-ease(.213,3.17,abs(route-9.46))
 const water=hypot(x+32,z+9)
 const pumps=1-ease(3.87,13.14,water+.81*w)
 const walk=1-ease(.67,3.29,abs(z+9-.238*(x+32))+.31*w+max(0,abs(x+19)-12.51))
 const floor=1-ease(3.28,10.37,route+.582*w)
 out.copy(marl).lerp(kiln,.23+.18*floor+.13*t-.213*edge).lerp(loam,.21*walk+.42*rim+.49*pumps)
 return (.631+.121*w-.177*rim-.132*walk+.158*edge)*ease(3.52,5.94,water)*(1-ease(4.1,16.62,abs(H-142)))
}
const zones={
 8:[court,-56,50,-46,42,1,.803,-.596,3.417],
 13:[ford,-148,84,-108,84,2,.879,.476,4.319],
 23:[spring,-60,100,-70,84,2,.968,.249,3.728]
}
export function alluvium77(o){
 const [paint,left,right,back,front,spacing,c,s,D]=zones[o.id]
 const W=(right-left)/spacing+1,n=W*((front-back)/spacing+1)
 const P=new Float32Array(3*n),C=new Float32Array(4*n),UV=new Float32Array(2*n),indices=[],color=new T.Color()
 for(let z=back;z<=front;z+=spacing)for(let x=left;x<=right;x+=spacing){
  const k=(z-back)/spacing*W+(x-left)/spacing,H=o.y(x,z)
  const a=c*x+s*z,b=c*z-s*x
  const u=.62*sin(.123*a+.191*b)+.38*cos(.371*x-.056*z)+.23*cos(.349*b-.903*a)
  const v=.43*sin(.39*b+.14*a)+.39*cos(.743*b-.117*a)+.19*sin(1.461*a+.144*b)
  const opacity=paint(color,x,z,H,u,v)*ease(.1,spacing*5,min(x-left,right-x,z-back,front-z))
  color.multiplyScalar(1.013+.123*u+.09*v+.073*sin(.42*b+.163*a+u))
  P[3*k]=x;P[3*k+1]=H+.008+.004*u;P[3*k+2]=z
  C[4*k]=color.r;C[4*k+1]=color.g;C[4*k+2]=color.b;C[4*k+3]=min(o.id===8?.963:.87,max(0,opacity))
  UV[2*k]=(a+.281*v)/D;UV[2*k+1]=(.899*b+.263*u+.173*(H-o.Y))/D
  if(!k||z===back||x===left)continue
  const A=k-W-1,B=k-1,E=k-W
  if(opacity>0||C[A*4+3]||C[B*4+3]||C[E*4+3])indices.push(A,B,E,E,B,k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,4));g.setAttribute('uv',new T.BufferAttribute(UV,2))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({...maps,vertexColors:true,transparent:true,depthWrite:false,
  roughness:.894,normalScale:new T.Vector2(.69,.73),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 if(o.id===8)workClay77(m)
 const skin=new T.Mesh(g,m)
 skin.name=o.label+'・風砂與路床';skin.receiveShadow=true;skin.renderOrder=-2;o.root.add(skin)
 return skin
}
