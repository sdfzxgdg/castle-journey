// Round water court. The drum is already live in yard52. The bearings
// stay in the same shadow-casting wooden batch and at the same LOD as the
// existing support braces, without coupling the axle to the static frame.
import {sin,cos,tau,random} from '../sculpt.mjs.js'
const oak=0x70422e,wood=0x985f39,iron=0x45372b,honey=0xb47741,bronze=0xbc8845
export function bearings77(b,stone,P){
 for(const s of [-1,1]){
  const Z=3.9*s
  const post=(x,h,z=0)=>P(-3+x,h,Z+z)
  // The existing collision cylinder has a radius of 399 mm.
  stone.beam(post(0,-.42),post(0,1.088),.394,0xa0764c,10,.382)
  stone.beam(post(0,1.048),post(0,1.223),.395,0xc9a674,10,.386)
  b.box(...post(0,3.208),.435,4.056,.44,wood)
  b.box(...post(0,5.228,-.727*s),.448,.296,1.875,oak)
  b.box(...post(0,5.378),.761,.134,.361,honey)
  // Side plates and through pins pick up the existing diagonal.
  for(const y of [1.328,3.68,4.942]){
   b.box(...post(0,y),.486,.144,.482,iron)
   b.beam(post(-.266,y),post(.266,y),.049,bronze,8)
  }
  for(const sign of [-1,1]){
   b.beam(post(sign*.128,4.822),post(sign*.322,5.354),.065,honey,6,.056)
   b.beam(post(sign*.29,5.298),post(sign*.29,5.486),.038,iron,6)
  }
  // Bore 0.333 m, shaft 0.31 m. Even the chords of this 20-gon clear
  // the shaft. Neither the handwheel nor its crank crosses the bearing.
  const ring=(t,r,z)=>post(cos(t)*r,5.88+sin(t)*r,z)
  for(let i=0;i<20;i++){
   const a=tau*i/20,v=tau*(i+1)/20,u=.142
   const A=ring(a,.333,-u),B=ring(v,.333,-u),C=ring(v,.333,u),D=ring(a,.333,u)
   b.quad(A,B,C,D,iron,.65)
   b.quad(ring(a,.473,u),ring(v,.473,u),ring(v,.473,-u),ring(a,.473,-u),iron,.91)
   for(let sign of [-1,1]){
    const z=sign*u
    b.quad(ring(a,.333,z),ring(a,.473,z),ring(v,.473,z),ring(v,.333,z),bronze,.871+.117*cos(i))
   }
  }
 }
}
// Stagger the ashlar where the coping meets the flat facets of the tank.
// Local offsets stay inside the existing cap and its footprint.
export function tank77(o,b){
 const rnd=random(82165)
 const colors=[0xad7850,0xb7845b,0xcf9767,0xb07d54,0xc39367]
 const y=o.y(-39,-28)
 for(let j=1;j<26;j++){
  if(j===13)continue
  const angle=tau*j/26,U=sin(angle),V=cos(angle)
  const P=(u,h,d)=>[-39+U*(6+d)+V*u,y+h,-28+V*(6+d)-U*u]
  for(let i=0;i<3;i++){
   const l=[-.059,.291,.626][i],top=[.272,.605,.938][i]
   const split=i%2?[-.758,-.383+.21*rnd(),.758]:[-.758,.172+.21*rnd(),.758]
   for(let k=1;k<split.length;k++){
    const a=split[k-1]+.009,d=split[k]-.008,lip=.394+.022*rnd()
    const tone=colors[Math.floor(rnd()*colors.length)],wet=i?.965:.658
    // The original body forms the recessed mortar, up to d = .37.
    const corners=(step,w)=>[P(a+step,l+step,w),P(d-step,l+step,w),P(d-step,top-step,w),P(a+step,top-step,w)]
    const base=corners(0,.362),front=corners(.024,lip)
    b.quad(...front,tone,wet)
    for(let n=0;n<4;n++){
     const v=(n+1)%4
     b.quad(base[n],base[v],front[v],front[n],tone,wet*(n===2?1.14:.717))
    }
   }
  }
 }
}
