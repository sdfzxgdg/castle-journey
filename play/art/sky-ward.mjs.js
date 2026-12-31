// High garden. The radius and level of every ledge come from the same
// table as landing support. Keep the entire runway sector free on level 0.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,shade} from '../sculpt.mjs.js'
import {garlands} from './terrace-greens.mjs.js'
import {ashlar} from './sky-ashlar.mjs.js'
import {scatter,sprays,leaves} from './canopy.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {deck} from '../atlas.mjs.js'
const {min,max,cos,sin,abs,hypot,floor,ceil}=Math
const P=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const stone=[0xc6af8f,0xafa387,0xdac498,0xb5ab88,0x948d76,0xbfa783]
const copper=[0x39655f,0x527365,0x52665d,0x608478]
const green=[0x6d8d32,0x355532,0x40652f,0x355544,0x5e7c29,0x547734]
const sparse=[0x7a913a,0x76a039,0x325934,0x365934,0x8a9142]
export function courtyardShade(){
 const n=1024,k=n/1664,p=new Uint8Array(n*n).fill(255)
 const tex=new T.DataTexture(p,n,n,T.RedFormat)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 function patina(x,z,w,d,q){
  const u=n*.5+k*x,v=n*.5+k*z,h=k*w+.56,l=k*d+.56
  for(let i=max(0,floor(u-h));i<min(n,ceil(u+h));i++)for(let j=max(0,floor(v-l));j<min(n,ceil(v+l));j++){
   const f=1.-((i+.5-u)/h)**2-((j+.5-v)/l)**2
   if(f>0)p[i+j*n]=max(73,p[i+j*n]*(1.-q*f*f))
  }
 }
 function stamp(x,z,r,b,t){
  const y=deck(hypot(x,z))
  if(y==null||t<y||b>y+1.48||r<.31)return
  patina(x,z,r*2.37+1.34,r*2.44+1.32,.66)
  const f=min(13.6,(t-y)*.334)
  patina(x+f*.94,z+f*.783,r*2.62+f,r*2.22+f,.36)
 }
 return {tex,stamp,patina}
}
export function hangingWard(root,tiers,pad,stop,soils,tree){
 const stones=batch(),oxide=batch(),lit=batch(),sprigs=[],cypress=[],flowers=[],r=random(125938)
 const pick=a=>a[floor(a.length*r())]
 const trunk=(q,h,w,col)=>{
  const [x,y,z]=q,lean=(r()-.51)*h*.081
  tree.beam([x,y-.28,z],[x+lean,y+h*.85,z-.199],w*.211,0x584431,6,w*.081)
  stop(x,z,w*.257,y,y+h*.774)
  const top=.9+.2*r()
  for(let k=0;k<5;k++){
   const f=k*.171
   cypress.push([x+f*lean,y+h*(.23+f),z,w*(1.24-.891*f),h*(.34-.092*f)*top,w*(1.283-.958*f),shade(col,.77+f*.51),k*2.31])
  }
 }
 function belvedere(a,R,y,w,h,kind){
  const [x,,z]=P(a,R,y),H=h*.712,col=pick(stone),Q=(x,l,z)=>P(a+x/R,R+z,y+l)
  stones.beam([x,y-.23,z],[x,y+H*.855,z],w,w>7?0xa69377:col,14,w*.91)
  for(let [f,g,k] of [[.076,.051,1.12],[.34,.024,1.01],[.596,.028,1.02],[.78,.093,1.176],[.826,.05,1.22]]){
   stones.beam([x,y+H*f,z],[x,y+H*(f+g),z],k*w,col,14,(k+.047)*w)
  }
  // True openings in the lookout lanterns. Broken rims have no invented
  // cone over the missing crown.
  const dark=0x645742
  stones.beam([x,y+H*.834,z],[x,y+H*1.197,z],w*.639,dark,11,w*.592)
  for(let j=0;j<10;j++){
   const f=tau*j/10,pt=(Y,k)=>[x+k*w*sin(f),y+Y*H,z+k*w*cos(f)]
   stones.beam(pt(.859,1.018),pt(1.2,1.037),w*.121,pick(stone),6,w*.14)
   stones.box(...pt(1.192,1.04),w*.446,.095*H,w*.31,col,f)
   if(j%3===1&&kind!==1)lit.box(...pt(1.038,.636),w*.19,.139*H,.149,0xffcd6f,f)
   if(j%2===1)stones.box(...pt(.511,.964),w*.181,.148*H,.247,0x453f37,f)
  }
  stones.beam([x,y+1.18*H,z],[x,y+1.25*H,z],1.19*w,0xc4b497,15,1.31*w)
  const Y=y+H*1.244
  if(kind){
   const C=pick(copper)
   oxide.beam([x,Y,z],[x,Y+.92,z],1.341*w,0x415444,14,1.33*w)
   oxide.beam([x,Y+.81,z],[x,Y+w*.6,z],1.331*w,C,14,.914*w)
   oxide.beam([x,Y+w*.6,z],[x,Y+w*1.157,z],.914*w,C,14,w*.294)
   oxide.beam([x,Y+w*1.1,z],[x,Y+w*1.786,z],.218*w,0xb09550,9,.038*w)
  }else for(let k=0;k<6;k++){
   const q=Q(w*cos(2.388*k),H*1.294,w*sin(2.388*k))
   sprigs.push([...q,w*.85,w*.573,w*.669,pick(green),k])
  }
  stop(x,z,w*1.16,y,Y+(kind?w*1.81:w*.8))
 }
 // Bring changes of silhouette to the void between the formal galleries.
 for(let n=0;n+1<tiers.length;n++){
  const [R,y]=tiers[n],B=tiers[n+1][0]
  const length=tau*B
  for(let i=0,N=Math.round(length/89);i<N;i++){
   const a=(i+.18*r())*tau/N,b=cos(a-pad),dr=(R-B)
   if(!n&&b>.978)continue
   if(n===1&&b>.994)continue
   const alt=sin(3*a+1.43*n)+.47*sin(9*a-.28*n)
   const radius=B+dr*(.19+.28*r()),W=min(12,dr*.12)
   if(alt>.628&&r()<.68){
    const w=W*(.49+.466*r())
    belvedere(a,radius,y,w,(26+26*r())*min(1,.57+.049*w),r()<.8)
   }
   // Connected groves with occasional wind breaks. Leave traversable
   // gaps on the broad meadow, including a clear band around the gate.
   const q=B+dr*(.35+.35*r()),count=alt<-.27?3:7
   for(let j=0;j<count;j++){
    const u=a+(j-.5*count)*(.016+.008*abs(sin(i*.69)))+.005*r()
    if(!n&&cos(u-pad)>.98)continue
    const R0=q+(.52-r())*17
    const [x,,z]=P(u,R0,y)
    const span=2.2+r()*6.85
    const col=pick(green)
    if(j%3===0&&alt>.14)trunk([x,y,z],11+15*r(),1.33+r()*2.07,pick(green))
    for(let k=0;k<3;k++){
     let A=2.39*k+i
     sprigs.push([x+sin(A)*span*.63,y+span*(.103+.257*r()),z+cos(A)*span*.671,span*(.894+.513*r()),span*(.416+.393*r()),span*.82,col,A])
    }
    soils.patina(x,z,span*1.98,span*1.661,.447)
   }
  }
 }
 // Hanging gardens and lamps in the curtain arches. The pier faces
 // shelter bronze lamp niches and deep cracks carrying creepers.
 for(let n=1;n<tiers.length;n++){
  const [R,h]=tiers[n],y=tiers[n-1][1],N=Math.round(tau*R/48)
  for(let j=0;j<N;j++){
   const a=tau*j/N,U=(x,Y,d)=>P(a+x/R,R+d,y+Y),v=r()
   for(let id of v<.45?[-1,1]:[v<.71?-1:1]){
    const b=id*(11+4*r()),Y=h-y-7,run=11+r()**1.67*48
    for(let k=0;k<8;k++){
     const t=(k+.31)*.125,x=b+sin(t*6+a)*1.61
     const p=U(x,Y-run*t,8.7+1.33*sin(k))
     const z=(1-t)*6.813+.533
     sprigs.push([...p,z,run*.226,z*.849,pick(green),x])
    }
   }
   if(n<5&&v<.67){
    const w=1.16+.81*r(),X=(j%2?1:-1)*7.2
    const x=U(X,14,3.31)
    oxide.box(...x,w*2.1,6.2,w,0x504534,a)
    lit.box(...U(X,14,3.35+.56*w),w,3.3,.28,0xffdf89,a)
   }
  }
 }
 // Two dry meadow promontories are visible across the footbridge.
 for(let side of [-1,1]){
  for(let j=0;j<70;j++){
   const u=pad+side*(.11+r()*.164)
   const R=720+r()*79,k=2+5*r(),X=P(u,R,810+.312*k)
   flowers.push([...X,k,k*.61,k*1.3,pick(sparse),u])
   soils.patina(X[0],X[2],k*1.62,k*1.41,.47)
  }
 }
 const watch=stones.attach(root,ashlar('arch'),'露臺・瞭望鐘樓',true)
 const roof=oxide.attach(root,new T.MeshStandardMaterial({vertexColors:true,metalness:.312,roughness:.81,side:T.DoubleSide}),'高庭・銅瓦與燈罩',true)
 const light=lit.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'拱腹的燈龕')
 const plant=garlands(root,sprigs,'Hedge','破牆上的常春藤',2640)
 const column=garlands(root,cypress,'Hedge','城牆陰影下的柏樹',3910)
 const banks=scatter(root,sprays('Hedge',1),flowers,leaves(),'花庭草岸',false)
 return (d,p,lite)=>{
  plant(d,p,lite)
  column(d,p,lite)
  watch.visible=roof.visible=d<3910
  banks.visible=d<1850
  light.visible=d<3100
  light.material.color.setScalar(.18+.934*daylight.night+.18*daylight.dusk)
 }
}
