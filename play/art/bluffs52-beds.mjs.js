import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {min,max,sin,cos,hypot,atan2,abs,floor,PI}=Math
const tau=PI*2
// Broken shale pockets share a bedding direction with the cut, but are
// grounded on the surveyed mesh. Each crown has a dip, a split and a
// darker basal weather line. No identical scattered boulders on the hill.
export function slate52(b,at,x,z,w,d,h,a,c,r,rocky=true){
 const k=rocky?8:6,y=at(x,z),S=sin(a),C=cos(a),phase=r()*tau
 const points=[]
 for(let j=0;j<k;j++){
  const u=phase+j*tau/k,A=cos(u),B=sin(u)
  const dx=Math.sign(A)*abs(A)**.79*w*(.826+.269*r()),dz=Math.sign(B)*abs(B)**.84*d*(.828+.243*r())
  const X=dx*C+dz*S,Z=-dx*S+dz*C
  const v=at(x+X,z+Z)
  points.push([X,Z,v,.713+.248*A+.134*B+.217*(r()-.5)])
 }
 let prev
 const levels=rocky?[[-.31,1.06,.47],[.176,1,.684],[.513,.958,.747],[.657,.873,.573],[.721,.911,.899],[1,.738,1.04]]:
  [[-.42,1.19,.44],[.542,.983,.832],[1,.568,1.05]]
 for(const [t,f,g] of levels){
  const line=[]
  for(let j=0;j<k;j++){
   const [u,v,p,tilt]=points[j],jitter=.037*sin(j*3.377+phase*3.68+t)
   const X=x+u*(f+jitter)+t*w*.071,Z=z+v*(f+jitter)-t*d*.039
   const local=at(X,Z),stone=y+h*tilt
   const root=min(y,p),H=t<0?min(local-.17,root+t*h):min(local+h*1.44,root+(stone-root)*t)
   line.push(b.pt(X,H,Z,c,g*(.96+.12*tilt)))
  }
  if(prev)b.band(prev,line)
  prev=line
 }
 const top=b.pt(x+.131*w*C,y+h*.978,z-.118*w*S,c,1.04)
 for(let j=0;j<k;j++)b.idx.push(top,prev[(j+1)%k],prev[j])
}

// A continuous leaf fan is attached to each sampled root, regardless of the
// slope. The same vertex weight is used on both faces of a blade.
export function bank52(parent,at,seed,name,coastal=false){
 const r=random(seed),b=batch(),wind=new T.Vector3()
 const colors=coastal?[0x738347,0x68853a,0x7e9e42,0x85a548,0x547133]:[0x75884a,0x6b8449,0x97a34f,0x8e8e32,0x68803c]
 const color=a=>a[floor(r()*a.length)]
 const petal=coastal?[0xffcd88,0xfaf3da,0xff9871,0xedc54c]:[0xeadfbb,0xe6b64a,0xb59ab9,0xf4d77d]
 function tuft(x,z,radius,H,flower=false,long=false){
  const yaw=r()*tau,L=(long?7:4)+floor(3*r()),g=color(colors)
  for(let j=0;j<L;j++){
   const a=yaw+j*2.399,S=sin(a),C=cos(a),D=(.31+.64*r())*radius
   const X=x+D*.81*C,Z=z+D*.81*S,Y=at(X,Z),h=H*(.541+.69*r())
   const dx=(coastal?.129:.297)*h,dy=(long?.481:.121)*h*C,dz=h*(long?.388:.197)*S
   const w=(coastal?.035:.024)*(.61+r())*(1+.491*h)
   const c=j%3?g:color(colors)
   const point=(t,u,k=1)=>b.pt(X+dx*t*t+dy*t+w*S*u,Y-.047+(h+.047)*(t-.178*t*t*t),Z+dz*t-w*C*u,c,k)
   const low=point(0,-.55,.429),low1=point(0,.63,.419),mid=point(.51,.716,.879),mid1=point(.51,-.88,.914)
   b.idx.push(low,low1,mid,low,mid,mid1)
   if(long){
    const m=point(.811,.415,1.118),n=point(.811,-.431,1.111),tip=point(1.083,.103,1.163)
    b.idx.push(mid1,mid,m,mid1,m,n,n,m,tip)
   }else b.idx.push(mid1,mid,point(1,0,1.13))
  }
  if(flower){
   const y=at(x,z),h=H*1.18,a=yaw+.62,X=x+.23*h,Z=z+.081*h,c=color(petal)
   b.quad([x-.009,y-.043,z],[x+.009,y-.043,z],[X+.008,y+h,Z],[X-.008,y+h,Z],g)
   for(let j=0;j<5;j++){
    const a=yaw+j*1.256637
    const point=(t,l,b)=>[X+cos(a+t)*l,y+h+b,Z+sin(a+t)*l]
    b.quad(point(0,0,-.015),point(.519,.051,.009),point(.07,.081,.031),point(-.4,.051,.012),c)
   }
  }
 }
 function finish(){
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  mat.customProgramCacheKey=()=> 'bluffs-wind52'
  mat.onBeforeCompile=s=>{
   s.uniforms.gust52={value:wind}
   s.vertexShader='uniform vec3 gust52; attribute float sway52;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float f52=sin(dot(position.xz,vec2(.437,.317))-2.677*gust52.x);
    float g52=sin(dot(position.xz,vec2(-.331,.68))-4.171*gust52.x);
    transformed.xz+=gust52.yz*sway52*(.47+.611*f52+.17*g52);
    transformed.y-=.034*sway52*max(0.,f52);
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.132,.149,.075);
   `)
  }
  const o=b.attach(parent,mat,name,false)
  const g=o.geometry,p=g.attributes.position
  const w=new Float32Array(p.count)
  for(let i=0;i<w.length;i++){
   const y=min(1.11,max(0,p.getY(i)-at(p.getX(i),p.getZ(i))))
   w[i]=y*y
  }
  g.setAttribute('sway52',new T.BufferAttribute(w,1))
  function update(distance,t,premium=true){
   o.visible=distance<(premium?147:104)
   if(o.visible){
    const k=min(1.47,daylight.wind)
    wind.set(t,k*(coastal?.12:.22),k*(coastal?-.065:.081))
   }
  }
  return update
 }
 return {tuft,finish,r}
}
export function capeBeds52(group,at,block,crags,grass,flowers,material,road){
 const r=random(615877),bank=bank52(group,at,862059,'螺旋灣・海桐下的草花',true)
 const shale=batch(),horizon=batch()
 for(const [type,x,,z,w,H,d,c] of crags){
  const y=at(x,z),dry=y>2.76
  const gx=at(x+1,z)-at(x-1,z),gz=at(x,z+1)-at(x,z-1)
  const s=hypot(gx,gz)*.5
  const a=dry?atan2(gx,gz):-.47+.41*sin(.16*x+.117*z)
  const h=H*(dry?.27+.22*r():.398+.321*r())
  // At the wash line, gravel collects along the sides of exposed
  // ledges. Keep the sheltered pockets and two eroded slots clear.
  const wave=sin(.128*(x-8254)+.062*(z-4180)+.542*sin(.167*(z-4180)))+.46*cos(.186*(x-8254)+.114*(z-4180))
  if(!dry&&z>4206&&x<8319&&wave<.27+.493*sin(.33*z+.37*x))continue
  const width=w*(dry?.829:.811),depth=d*(dry?.49:.542)
  const tint=dry?(s>.84?0x92826c:0x7b775e):y<.48?0x4f5552:c
  if(x<8127||x>8393||z<4047||z>4313)continue
  slate52(dry?shale:horizon,at,x,z,width,depth,h,a,tint,r,dry&&w>1.43)
  if(h>1.215&&y>.3&&s<1.42&&x<8316&&hypot(x-8250,z-4140)>23&&hypot(x-8254,z-4180)>24&&z<4261)
   block(x,z,min(width,depth)*.764,y-.46,y+.815*h)
 }
 // Break up the foot of the cut. Leave the wire poles, drains and
 // retaining wall where they were surveyed on the first pass.
 for(let j=423;j<509;j+=2){
  const [x,,z]=road[j],[u,,v]=road[j-1]
  const k=hypot(x-u,z-v),dx=(z-v)/k,dz=-(x-u)/k
  for(let i=0;i<8;i++){
   const d=3.53+r()*(j<489?9.22:1.64),U=x+d*dx+.463*r(),V=z+d*dz+.611*r()
   if(j<490&&i<2){
    const w=.31+r()*.89
    slate52(shale,at,U,V,w,.617*w,.619*w,-atan2(dz,dx)+PI/2,0x746c55,r)
   }else bank.tuft(U,V,.33+r()*.28,.28+r()*.416,i===4,true)
  }
 }
 // Only the larger stems get flowers. Shorter dry fans grow across steep
 // runs; attached leaves follow the slope rather than a level decal.
 for(const [x,,z,w,h] of grass)bank.tuft(x,z,w*.834,h*.87)
 for(const [x,,z,w,h] of flowers)bank.tuft(x,z,w,h*.96,true,true)
 const hillside=shale.attach(group,material,'斷層・海崖頁岩',true)
 const shore=horizon.attach(group,material,'潮下・潮間帶礫灘',true)
 const wind=bank.finish()
 return (d,t,quality)=>{
  hillside.visible=d<451;shore.visible=d<697
  hillside.castShadow=shore.castShadow=d<144
  wind(d,t,quality)
 }
}

// Replacement for the west side's old unrelated scatter. Each dipping
// limestone bed starts behind the foot of the next. Roots and cuts use
// height() on both sides of the one-metre cape / atlas terrain seam.
export function fishingPoint52(b,at,block){
 const r=random(8214061)
 for(const [u,v,w,d,h,A] of [[-156,-2,19.7,11.54,3.46,.36],[-141,7,25,9,3.67,.31],[-157,23,16,8.5,4.47,.49],
  [-173,41,11.71,8.38,3.87,.61],[-163,57,17.7,10.43,5.21,.59],[-138,74,13.38,7.83,4.46,.41],
  [-148,89,24.27,10.4,3.71,.52],[-159,99,11.14,6.22,3.49,.38],[-151,119,13.67,5.4,3.16,.67],
  [-141,134,12.72,5.4,1.68,.27],[-128,138,15.3,4.47,1.973,.177],[-122,146,8.16,3.8,.94,.328]]){
  const x=8250+u,z=4140+v,c=0x8b7a5f
  for(let i=0;i<=23;i++){
   const a=i*2.399
   const U=x+(i?cos(a)*w*1.074:0),V=z+(i?sin(a)*d*1.128:0)
   const f=i?(.077+r()*.351):1,H=h*f,y=at(U,V)
   if(y< -2.91)continue
   const color=y<1.61?0x454c46:i%4===1?0x726b5b:c
   slate52(b,at,U,V,w*f,d*f,H,A+.117*sin(i),color,r,f*w>2.09)
   if(H>.93)block(U,V,d*f*.869,y-1.89,y+H*.81)
  }
 }
}
