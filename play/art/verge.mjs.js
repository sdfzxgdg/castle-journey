import {batch,random,sin,cos,tau,shade} from '../sculpt.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {scatter} from './canopy.mjs.js'
// A single draw for an entire bank of wind-bent meadow grasses. Detached
// marker diamonds have been replaced with stems, sepals and tapered petals.
const cache=new Map()
export function cluster(style='grass',far=false){
 const thin=far&&style==='rush',key=thin?'rush-displacement':style
 if(cache.has(key))return cache.get(key)
 const r=random(52711),b=batch(),snow=style==='snow',scarlet=style==='poppy',bloom=style==='bloom'||scarlet
 const n=scarlet?11:bloom?14:style==='rush'?34:22
 for(let i=0;i<n;i++){
  const a=2.399*i+r()*.61,R=r()**.55*.94,x=R*cos(a),z=R*sin(a)
  const A=a+r()*1.9-.95,u=cos(A),v=sin(A)
  const h=(.48+r()*.56)*(1.-.38*R),d=h*(.16+r()*.58)
  const c=snow?0x909972:bloom?0x72963c:r()<.39?0xfff1cb:0xc1d99a
  const width=(bloom?.013:style==='rush'?.022:.024)*(.72+r()*.53)
  const point=(t,w=0)=>[x+d*u*t*t+.13*t*t-w*width*v,h*t,z+d*v*t*t+w*width*u]
  const mid=.37+.19*r(),w=bloom?.47:.79
  b.quad(point(-.28,-.48),point(-.28,.48),point(mid,w),point(mid,-w),c,.53)
  if(thin){
   // Preserve every tip and seed head. Only the bend below the tip is
   // simplified once its width falls below a pixel.
   b.idx.push(b.pt(...point(mid,-w),c,.86),b.pt(...point(mid,w),c,.86),b.pt(...point(1),c,.99))
  }else{
   b.quad(point(mid,-w),point(mid,w),point(.85,.31),point(.85,-.31),c,.88)
   b.quad(point(.85,-.31),point(.85,.31),point(1),point(1),c,.99)
  }
  if(bloom||style==='rush'&&i%7===0){
   const e=point(1),C=scarlet?[0xf73c0f,0xee6120,0xe55516,0xff9113][i%4]:bloom?[0xfff6ca,0xffb42d,0xffaa76,0xffc0bf,0xfaf6e8][i%5]:0xc79a5b
   if(!bloom){
    b.beam(e,[e[0]+.03,e[1]+.29,e[2]],.038,0x98663c,5,.024);continue
   }
   const [cx,cy,cz]=e,H=scarlet?.081+r()*.042:.066+r()*.06
   const petal=(a,t,h)=>[cx+H*cos(a)*t,cy+H*(h+.36*sin(a)*t),cz+H*sin(a)*t]
   for(let l=0;l<6;l++){
    const f=l*tau/6+a
    if(scarlet){
     const c=shade(C,.72+.22*r()),a=petal(f+.38,.59,.104),z=petal(f-.36,.65,.082)
     b.quad(e,a,petal(f,.81,.19),z,c,.8)
     b.quad(z,a,petal(f+.19,.95,.424),petal(f-.21,1.06,.51),c,1.16)
    }else b.quad(e,petal(f+.44,.8,.35),petal(f,1.08,.44),petal(f-.44,.8,.35),C,.8+.39*r())
   }
   if(!scarlet)b.ell(cx,cy+.022,cz,.036,.029,.036,0xffc451,5,3)
   else b.quad(petal(0,.36,.16),petal(1.571,.36,.16),petal(3.14,.36,.16),petal(4.71,.36,.16),0x65220d)
  }
 }
 const g=b.geometry()
 g.userData.shared47=true;cache.set(key,g);return g
}
const blades=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
blades.userData.shared47=true
blades.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 totalEmissiveRadiance+=diffuseColor.rgb*.195;`)}
export function field(scene,rows,type='grass'){
 return scatter(scene,cluster(type),rows,blades,'路旁・'+type,false)
}
