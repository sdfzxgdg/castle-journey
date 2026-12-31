import {millSeats,cutTowpath} from './dune/village-plan.mjs.js'
import {riverFloor} from './dune/mill-river.mjs.js'
import {inletGrade,lakeGrade,uplandGrade52} from './west52-ground.mjs.js'
// Local regrading in metres, shared by land, navigation and soundings.
const {sin,cos,hypot,abs,min,max,round}=Math
const ease=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
export const millPond={x:5556,z:3622,rX:166,rZ:132,y:87.7}
export const marsh={x:2068,z:4709,rX:58,rZ:41,y:0}
export function coastRange(field){
 function grade(x,z,w,h,fn){
  for(let j=Math.floor((z-h)/8);j*8<=z+h;j++)for(let i=Math.floor((x-w)/8);i*8<=x+w;i++){
   const k=i+1401*j
   field[k]=round(10*fn(i*8-x,j*8-z,field[k]*.1))
  }
 }
 // Green terraces open north to a widening tidal inlet. Keep the east pass and west trail.
 grade(5480,1550,410,1500,riverFloor)
 millSeats(field)
 cutTowpath(field)
 grade(5556,3622,189,158,(x,z,y)=>{
  const r=hypot(x/166,z/132),u=x+26,v=z-8
  if(r>1.15)return y
  const shoal=.76+.04*sin(z*.09)+.054*cos(x*.071)
  const ridge=ease(1.11,.94,r)*ease(.81,.94,r)
  const bank=mix(y,max(89.6,y),ridge)
  const shore=ease(.94,shoal,r)
  const keep=max(ease(1.21,.98,hypot((u-2)/89,v/76)),ease(24,13,abs(v+.65*u)))
  const race=ease(15,5,abs(u-45))*ease(43,21,abs(v))*ease(-42,-26,v)
  const channel=max(race,ease(13,4,abs(v-19))*ease(36,46,u)*ease(123,104,u))
  const cut=max(shore*(1-keep),channel)
  return mix(bank,84.2+1.3*sin(.055*x)*cos(.08*z),cut)
 })
 grade(2160,4680,164,112,inletGrade)
 grade(7250,2190,235,205,lakeGrade)
 // A level promontory carries the stair, with old woods behind it.
 grade(7611,2122,48,48,(x,z,y)=>mix(y,305,ease(42,20,hypot(x,z))))
 // A separate launch ramp beside the freight dock.
 grade(4124,6296,55,93,(x,z,y)=>mix(y,min(y,-2.8-z*.17),ease(37,13,abs(x))*ease(-77,-41,z)*ease(87,45,z)))
 // The high lake headland hides the tower footing on the approach.
 grade(7576,2045,65,52,(x,z,y)=>y+19*ease(1,0,hypot(x/60,z/45)))
 grade(7660,2110,346,294,uplandGrade52)
 // Keep the existing drop point and cut a gently descending offshore saddle.
 grade(8140,4430,174,209,(x,z,y)=>{
  const k=(z+208)/416,d=abs(x-(66-148*k+17*sin(k*6.28)))
  return mix(y,min(y,-8-56*k),ease(64,19,d)*ease(.04,.3,k)*ease(.99,.79,k))
 })
}
