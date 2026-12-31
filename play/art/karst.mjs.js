// Low outcrops form broken wedges in the pasture. Neighbouring halves
// share the exact irregular fracture, then weather by different amounts.
import {recordStone} from '../src/stone-contact.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {batch,sin,cos,tau,max,min,random,abs} from '../sculpt.mjs.js'
import {scatter} from './canopy.mjs.js'
import * as T from '../vendor/three.module.min.js'
const stone=(b,r,x,z,w,h,d,az,base,vertices=null)=>{
 const X=cos(az),Z=sin(az),y=height(x,z)
 const pitch=.064+r()*.124,yaw=.081-.23*r(),sx=r()*.42-.21,sz=r()*.27-.135
 const split=w>.735,cut=r()*.54-.27,m=.38*r()-.19
 const outline=[]
 const N=split?18:10
 let low=y
 for(let j=0;j<N;j++){
  const a=(j+r()*.46)*tau/N,k=.85+.236*r()+.047*cos(3*a)
  const u=cos(a)*k,v=sin(a)*k
  low=min(low,height(x+X*u*w+Z*v*d,z-Z*u*w+X*v*d))
  outline.push([u,v,.09*cos(a*3+.6)+.087*r()])
 }
 function clip(A,side){
  if(!side)return A
  const out=[]
  for(let i=0;i<N;i++){
   const p=A[i],q=A[(i+1)%N],a=(p[0]-m*p[1]-cut)*side,v=(q[0]-m*q[1]-cut)*side
   if(a>=0)out.push(p)
   if(a*v<0){
    const t=a/(a-v)
    out.push(p.map((s,j)=>s+(q[j]-s)*t))
   }
  }
  return out
 }
 for(const side of split?[-1,1]:[0]){
  const rim=clip(outline,side)
  const peak=side<0?.772+.188*r():.959
  const core=side?(side+cut)*.451:sx
  let prev
  for(const [k,t,light] of (split?[[.87,-.4,.28],[1,.212,.5],[.97,.433,.8],[.9,.627,.82],[.677,.854,1],[.41,.976,1.093],[.12,1,1.072]]:[[.86,-.4,.42],[1,.32,.69],[.641,.765,.99],[.22,1,1.03]])){
   const row=rim.map(([u,v,bend])=>{
    const joint=side&&abs(u-v*m-cut)<.0001
    const factor=joint&&t<.64?.997:k+.08*(r()-.5)
    const U=core+(u-core)*factor+side*.011+t*sx*.57,V=sz+(v-sz)*factor+.054*t
    const a=x+X*w*U+Z*d*V,c=z-Z*w*U+X*d*V
    const H=t<0?low-.42*h-.083:y+h*(peak*t+pitch*U-yaw*V+bend*(.44+.63*k)+.058*r())
    const shadow=joint&&t<.79?.49:1
    const mat=t>.427&&U*.34+.34*V+.53*bend+r()*.39>.404?0x777640:base
    const id=b.pt(a,H,c,mat,light*shadow*(.882+r()*.197))
    if(vertices)vertices.set(id,[Math.fround(a),Math.fround(H),Math.fround(c)])
    return id
   })
   if(prev)b.band(prev,row)
   prev=row
  }
  for(let j=2;j<prev.length;j++)b.idx.push(prev[0],prev[j],prev[j-1])
 }
}
export function outcrop(b,x,z,w,h,d,a,base,soil){
 const r=random((x*2413+z*737)*153)
 const start=b.idx.length,vertices=h>=.10&&h<=1.24&&w>.20?new Map():null
 stone(b,r,x,z,w,h,d,a,base,vertices)
 const y=height(x,z)
 const contact=vertices&&recordStone(x,z,y,vertices,b.idx,start)
 if(h>.26)block(x,z,.89*min(w,d),y-.79,y+h*1.05,contact)
 if(w<.72)return
 soil.paint(x,z,w*1.46,d*1.45,.387)
 // Shale slips down the downhill face, never hanging off a slope.
 const direction=Math.atan2(height(x,z-1)-height(x,z+1),height(x-1,z)-height(x+1,z))
 for(let j=0;j<9;j++){
  const l=direction+(r()-.5)*3.44,U=w*(.56+1.39*r()),s=.042+.129*r()
  stone(b,r,x+U*cos(l),z+U*sin(l),s,.46*s,s*.695,a+.47*r(),j%2?0x786b56:0xa49175)
 }
}
// Copper stems carry alternating, folded leaflets. The youngest blossoms
// stay pink until they open at the pale tips of the outer sprays.
function spray(seed){
 const b=batch(),r=random(seed)
 for(let i=0;i<9;i++){
  const a=i*2.39+.32*r(),x=cos(a),z=sin(a),h=.46+.56*r(),d=.377+.39*r()
  const p=(t,u,v)=>[x*d*t*t-z*u+t*.15,h*t*(1.39-.47*t)+v,z*d*t*t+x*u]
  b.beam(p(-.36,0,0),p(.45,0,0),.018,0x674a2c,4,.012,false)
  b.beam(p(.45,0,0),p(1,0,0),.012,0x765936,4,.004,false)
  for(let j=0;j<10;j++){
   const t=.247+.072*j,s=(j%2?1:-1)*(.128+.113*r()),L=t+.147
   const color=(i+j)%3?0x759542:0x406531
   const A=p(t,0,0),B=p(L,s,.064),C=p((L+t)/2,s*.58,.079)
   b.quad(A,p(t-.041,s*.62,.026),B,C,color,.62+.46*t)
   b.quad(A,C,B,p(L+.033,s*.35,.019),color,.82+.5*t)
  }
  if(i%3===0)continue
  const bloom=i%2?0xf7c7c4:0xfff3e5
  const q=(a,t,l)=>p(1+t*.067*cos(a),t*.105*sin(a),l+t*.067*cos(a))
  for(let j=0;j<5;j++){
   const a=tau*j/5
   b.quad(q(0,0,0),q(a-.56,.8,.046),q(a,1,.048),q(a+.56,.8,.044),bloom,1+r()*.18)
  }
  b.ell(...p(1,0,.032),.032,.028,.032,0xf3a32b,5,2)
 }
 return b.geometry()
}
export function eglantine(parent,coords){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const r=random(484899)
 const rows=[]
 for(const [x,z,w,a=0]of coords){
  for(let i=0;i<6;i++){
   const d=w*r()*.628,q=2.4*i+a
   const X=x+cos(q)*d,Z=z+sin(q)*d,H=height(X,Z)
   const s=w*(.61+.491*r())-.437*d
   rows.push([X,H-.057,Z,s,s*(.84+.343*r()),s*.82,r()<.45?0xfffdc5:0xe3eabf,r()*tau])
  }
 }
 return scatter(parent,spray(1402),rows,mat,'牧欄・野薔薇',false)
}
