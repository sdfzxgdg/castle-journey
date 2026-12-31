import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,sin,cos,hypot,abs,min,max,PI} from '../sculpt.mjs.js'
import {ashlar} from './sky-ashlar.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {scatter,sprays,leaves} from './canopy.mjs.js'
import {block,parcel} from '../atlas.mjs.js'

// The public stair and the courtyard share the original 810-metre sill.
// Longitudinal joints end at drains. Transverse paths are open through
// actual arch bays and lead all the way to the seaward lip of the deck.
const honey=[0xcfbf9e,0xc6b08d,0xb0a78a,0xbdaa91,0xd6c5a1,0xb5a686]
const shadeLime=[0x897859,0xa89470,0xb09f82,0xc0a67f]
const green=[0x4b772e,0x335728,0x5d782a,0x829041,0x315a36]
const brass=0xbd9252,copper=0x457773,slate=0x40504a,ivory=0xe2d2ab
export function courtSystems(frame,angle){
 const C=cos(angle),S=sin(angle),rng=random(114914),pick=bank=>bank[Math.floor(rng()*bank.length)]
 const at=(u,v)=>[1603+C*u+S*v,3370-S*u+C*v]
 const post=(x,z,r,b,t)=>block(...at(x,z),r,b+810,t+810)
 const solid=(x,z,w,d,b,t,a=0)=>parcel(...at(x,z),w,d,b+810,t+810,-angle-a)
 const flags=batch(),stone=batch(),metal=batch(),bark=batch(),petals=batch(),herbs=batch(),motes=batch()
 const caps=[],strands=[],trails=[],trees=[],yard=[]
 const foliage=(x,y,z,w,h,d,col=pick(green),a=6.28*rng())=>[x,y,z,w,h,d,col,a]
 // Vary eroded corners, cap heights and chamfers, still traversable on a
 // single floor. Keep even the lowest joint above the original terrace.
 function slab(x0,x1,z0,z1,h,c,bed=.001){
  const chip=min(.126,(x1-x0)*.182,(z1-z0)*.182)
  const a=.011+rng()*chip,d=.018+rng()*chip,k=.012+rng()*chip,l=.022+rng()*chip
  const q=[[x0,z0+a],[x0,z1-d],[x0+d,z1],[x1-k,z1],[x1,z1-k],[x1,z0+l],[x1-l,z0],[x0+a,z0]]
  const u=(x0+x1)*.5,v=(z0+z1)*.5,rim=min(.017,h*.43)
  const A=q.map(([x,z])=>[x,bed,z]),B=q.map(([x,z])=>[x+Math.sign(u-x)*rim,h,z+Math.sign(v-z)*rim])
  for(let j=0;j<8;j++){
   const next=(j+1)%8
   flags.quad(A[j],A[next],B[next],B[j],c,.63+.16*rng())
  }
  const n=B.map(p=>flags.pt(...p,c,1+.061*(rng()-.5)))
  for(let k=1;k<7;k++)flags.idx.push(n[0],n[k],n[k+1])
 }
 function stones(x,X,z,Z,style=0){
  flags.box((x+X)/2,-.011,(z+Z)/2,X-x,.029,Z-z,0x594f37)
  for(let a=z;a<Z-.015;){
   let step=.57+rng()*.45
   if(style===1)step=.452+.27*rng()
   if(style===2)step*=1.346
   let b=min(Z,a+step)
   if(Z-b<.27)b=Z
   for(let f=x;f<X-.025;){
    let width=(.78+rng()*.87)*(style===2?1.52:style===1?.69:1)
    if(f===x)width*=.54+.41*rng()
    let e=min(X,f+width)
    if(X-e<.34)e=X
    const h=.021+.017*rng(),gap=.006+rng()*.013
    let c=pick(honey)
    const K=(a+b)*.5,J=(e+f)*.5
    if(style===1&&rng()<.31)c=pick(shadeLime)
    if(style===2&&abs(J)<1.7&&K< -14)c=rng()<.502?0x779287:0x95a18b
    slab(f+gap,e-gap,a+gap,b-gap,h,c)
    if(style!==2&&rng()<.072){
     const z=(a+b)*.5
     trails.push(foliage(f,.012,z,.068+rng()*.07,.076,.233,0x69833b,0))
    }
    f=e
   }
   a=b
  }
 }
 function paving(){
  stones(-10.73,10.73,-43,29,2)
  // One cross walk, cut through the two garden beds. Existing foot travel
  // and the clear pad stay on the native collision support.
  for(let sign of [-1,1]){
   const range=(a,b,...p)=>sign===1?stones(a,b,...p):stones(-b,-a,...p)
   range(10.73,28.56,-9.71,-5.19,1)
   range(28.56,34.85,-45,44.9,0)
   range(12,18,34.27,44.9,1)
   for(let [start,end] of [[-41.98,-9.71],[-5.19,29]]){
    for(let a=start;a<end-.012;){
     const b=min(a+1.426,end)
     slab(sign*10.997-.24,sign*10.997+.24,a+.008,b-.008,.067,pick(shadeLime))
     if(a<end-1.32&&rng()<.19){
      for(let i=0;i<8;i++)metal.box(sign*10.997,.068,a+.139+i*.128,.363,.024,.052,slate)
     }
     a=b
    }
   }
   for(let x of [2.38,2.48,9.91]){
    metal.box(sign*x,.042,-6.99,.041,.012,71.704,x===2.48?brass:copper)
   }
  }
  stones(-18,18,29,34.27)
  stones(-6.08,6.08,34.27,44.9,1)
  stones(-37.8,37.8,44.9,53.83)
  for(let side of [-1,1]){
   for(let j=0;j<7;j++){
    const z=24.16-6.107*j
    metal.ell(side*2.426,.059,z,.127,.024,.296,brass,6,2,0)
   }
  }
  // Fragments of the instrument on the ground are flush inlays.
  for(const rad of [4.13,4.27,6.57,6.91]){
   const P=(a,r)=>[r*sin(a),.047,r*cos(a)+10]
   for(let j=0;j<72;j++){
    const a=j*tau/72,b=a+tau/72-.0024
    const d=rad===6.57?.335:.074
    metal.quad(P(a,rad),P(b,rad),P(b,rad+d),P(a,rad+d),j%3||rad!==6.57?brass:slate)
   }
  }
 }
 function parapet(){
  // The natural edge curves away from the tangent of the approach.
  // Rail and wall both use the same circle, with return buttresses.
  const R=816.9,zero=hypot(363,670)
  const P=(a,y,m=0)=>[(R+m)*sin(a),y,(R+m)*cos(a)-zero]
  const n=46,seg=2.32/R
  for(let j=-n;j<n;j++){
   const a=j*seg,b=(j+1)*seg,t=(a+b)*.5
   const [x,,z]=P(t,0)
   const low=pick(shadeLime),cap=pick(honey)
   stone.box(x,.256,z,2.308,.54,.78,low,t)
   stone.box(x,.556,z,2.312,.136,.846,cap,t)
   stone.box(x,1.055,z,2.31,.169,.526,ivory,t)
   for(let i=0;i<7;i++){
    const A=a+(i+.36)*seg/7,q=P(A,.576),q2=P(A,1.016)
    stone.beam(q,q2,.103,pick(honey),7,.077)
   }
   const pier=j%4===0,[u,,v]=P(a,0)
   if(pier){
    const h=1.406+.11*cos(j*5.37)
    stone.box(u,h*.5,v,1.05,h,1.125,cap,a)
    stone.box(u,h,v,1.25,.181,1.21,ivory,a)
    stone.box(u,.09,v,1.28,.24,1.261,low,a)
    if(j%12===0){
     metal.beam(P(a,h),P(a,h+.2),.274,slate,12,.174)
     metal.beam(P(a,h+.2),P(a,h+.611),.169,brass,8,.21)
     motes.ell(u,h+.47,v,.213,.237,.213,0xffcc75,8,4)
     metal.beam(P(a,h+.656),P(a,h+.896),.311,copper,8,.037)
    }
    post(u,v,.61,0,h+.21)
   }
   solid(x,z,2.35,.759,-.21,1.13,t)
   if(rng()<.66){
    for(let i=0;i<6;i++){
     const A=a+rng()*seg,[u,,v]=P(A,1,.24+rng()*.14)
     strands.push(foliage(u,1.136,v,.53,.22,.45))
     if(i%2===0)strands.push(foliage(u,.75,v,.36,.98,.34))
    }
   }
  }
 }
 function finish(){
  const stoneMat=ashlar('pier')
  const fitted=flags.attach(frame,ashlar('flags'),'泊地・榫縫與青銅導引')
  const limestone=stone.attach(frame,stoneMat,'泊地・外海護牆與疊拱',true)
  const alloy=metal.attach(frame,new T.MeshStandardMaterial({vertexColors:true,metalness:.49,roughness:.62,side:T.DoubleSide}),'泊地・銅槽及風向嵌線',true)
  const elm=bark.attach(frame,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark'),'崖梢與柱根',true)
  const flowers=petals.attach(frame,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'白石旁的野薔薇')
  const blades=herbs.attach(frame,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'飄動草坡')
  const glass=motes.attach(frame,new T.MeshBasicMaterial({vertexColors:true}),'觀景牆銅燈')
  const plumes=scatter(frame,sprays('Hedge'),caps,leaves(),'柱間桂樹')
  const ivy=scatter(frame,sprays('Ivy'),strands,leaves(),'灰縫垂藤')
  const clover=scatter(frame,sprays('Hedge',1),trails,leaves(),'花台邊')
  const orchard=scatter(frame,sprays('Hedge',1),trees,leaves(),'迎風傘冠')
  const foot=scatter(frame,sprays('Ivy'),yard,leaves(),'砌石樹下')
  return (d,t)=>{
   frame.visible=d<1450
   if(!frame.visible)return
   for(const o of [flowers,blades,clover,foot])if(o)o.visible=d<176
   for(const o of [fitted,alloy,glass,ivy])if(o)o.visible=d<593
   for(const o of [plumes,orchard])if(o){
    o.geometry=sprays('Hedge',d<235?0:d<618?1:2)
    o.castShadow=d<98
   }
   if(ivy)ivy.castShadow=d<68
   if(orchard)orchard.visible=d<820
   for(const o of [limestone,elm])if(o)o.castShadow=d<270
  }
 }
 return {flags,stone,metal,bark,petals,herbs,motes,caps,strands,trails,trees,yard,rng,pick,foliage,post,solid,paving,parapet,finish}
}
