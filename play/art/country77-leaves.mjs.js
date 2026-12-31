// Oak sprays seen from underneath. Growth starts at the first fork.
// One additional cut-out atlas, shared with shadow silhouettes. The
// scatter sockets and the number of rendered planes stay unchanged.
import * as T from '../vendor/three.module.min.js'
import {leaves} from './canopy.mjs.js'
const {min,max,abs,sin,cos,floor}=Math
let foliage
export function broadLeaf77(){
 if(foliage)return foliage
 const n=512,rgba=new Uint8ClampedArray(n*n*4)
 let seed=7057393
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const paint=(i,r,g,b)=>{rgba[i]=r;rgba[i+1]=g;rgba[i+2]=b;rgba[i+3]=255}
 function stem(x,y,a,H,width){
  const c=cos(a),s=sin(a),N=Math.ceil(1.5*H)
  for(let j=0;j<=N;j++){
   const t=j/N,h=t*H,w=width*(1-t*.42)+.49
   const u=x+c*h,v=y+s*h
   for(let b=max(0,floor(v-w));b<=min(n-1,v+w);b++)for(let f=max(0,floor(u-w));f<=min(n-1,u+w);f++){
    if((f-u)**2+(b-v)**2<=w*w)paint((b*n+f)*4,116,93,58)
   }
  }
 }
 function leaf(u,v,a,size,tone){
  const c=cos(a),s=sin(a),w=size*(.334+.22*random())
  const x=u+c*size,y=v+s*size,A=abs(c)*size+abs(s)*w,B=abs(s)*size+abs(c)*w
  const red=.858+.157*random(),blue=.676+.305*random(),seed=random()
  const curve=(seed-.5)*.313
  for(let j=max(0,floor(y-B));j<=min(n-1,y+B);j++){
   for(let i=max(0,floor(x-A));i<=min(n-1,x+A);i++){
    const t=((i-x)*c+(j-y)*s)/size
    if(abs(t)>1)continue
    const q=((j-y)*c-(i-x)*s)/w-curve*(1-t*t),f=abs(q)
    const vein=(t-.262*f)*12+seed
    const lobe=sin(vein*2-.443*q)*(.073+.026*seed)
    if(t*t+q*q*(.99-.275*t+lobe*1.69)>1)continue
    const line=max(0,1-f*w*1.552)*.192
    const rib=max(0,abs(cos(vein))-.876)*(1.1-f)*.886
    const shade=tone*(1.+.112*t-.146*q+line+rib-.081*q*q)
    paint((j*n+i)*4,shade*red,shade,shade*blue)
   }
  }
 }
 function twig(x,y,a,L,light){
  const c=cos(a),s=sin(a),m=7+floor(3*random())
  const edge=(q,h)=>h>0?(n-q-29)/(h+.00001):(q-29)/(.00001-h)
  L=min(L,edge(x,c),edge(y,s))
  if(L<7)return
  stem(x,y,a,L,1.11)
  for(let i=0;i<m;i++){
   const t=(i+.46)/m
   const A=a+(i%2?-1:1)*(1.5-.88*t+.371*random())
   leaf(x+c*t*L,y+s*t*L,A,7.29+7.23*random(),light*(.735+.163*t+.302*random()))
  }
  leaf(x+c*L,y+s*L,a,9.32+random()*3.82,light*1.124)
 }
 let x=262,y=24
 for(let i=0;i<15;i++){
  const side=i%2?1:-1
  const mid=1.596+.095*sin(i*1.78)
  stem(x,y,mid,32,5.6-i*.305)
  const span=130+73*sin(.26+i*.266)+random()*24
  const a=1.57-side*(1.05+.254*random()-.017*i)
  const c=cos(a),s=sin(a)
  stem(x,y,a,span,2.13)
  const m=7+floor(span/56),glow=165+random()*83
  for(let j=0;j<m;j++){
   const t=(j+.6)/m
   const b=a+(j%2?1:-1)*(.69+.364*random())
   const len=(46.5+56*random())*(1.1-.245*t)
   twig(x+c*span*t,y+s*span*t,b,len,glow*(.895+.21*t))
  }
  x+=cos(mid)*25.7;y+=sin(mid)*25.7
 }
 twig(x,y,1.38,62,212)
 stem(262,0,1.571,29,7.14)
 const source=rgba.slice()
 for(let j=n+1;j<n*n-n-1;j++)if(!source[j*4+3]){
  for(const off of [1,-1,n,-n,n+1,n-1,-n+1,-n-1]){
   const k=(j+off)*4
   if(source[k+3]){rgba.set(source.subarray(k,k+3),j*4);break}
  }
 }
 const map=new T.DataTexture(new Uint8Array(rgba.buffer),n,n,T.RGBAFormat)
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=2;map.needsUpdate=true
 const origin=leaves('Oak')
 const mat=origin.clone()
 mat.map=map;mat.name='路旁的櫟葉'
 mat.onBeforeCompile=origin.onBeforeCompile
 mat.userData.shared47=map.userData.shared47=true
 foliage=mat
 return mat
}
