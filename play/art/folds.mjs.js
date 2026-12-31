// A west-facing cirque, its terminal moraine, and the wind gap beyond
// the airfield. All elevation is baked into the same field as the tread,
// sea floor, collision mesh, world map, moving castle and route solver.
import {cottageGrade,lane as homesteadPath} from './homestead.mjs.js'
import {roads} from '../routes.mjs.js'
const {abs,hypot,min,max,floor,exp,round,sin,cos,sqrt}=Math
export const stepAt=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
function randomPoint(x,y){
 let k=Math.imul(x,1640531535)^Math.imul(y,0x51d7348d)
 k=Math.imul(k^k>>>16,0x45d9f3b);k=Math.imul(k^k>>>16,0x45d9f3b)
 return ((k^k>>>16)>>>0)/2147483648-1
}
export function reliefNoise(x,z){
 const i=floor(x),j=floor(z),a=x-i,b=z-j,u=a*a*(3-2*a),v=b*b*(3-2*b)
 return (randomPoint(i,j)*(1-u)+randomPoint(i+1,j)*u)*(1-v)+(randomPoint(i,j+1)*(1-u)+randomPoint(i+1,j+1)*u)*v
}
const bell=(x,z,w,d)=>exp(-((x/w)**2+(z/d)**2))
export const bridle=(x,z)=>{
 const a=x-1500,b=z-6530
 const lane=abs(b+a*.2708333333-(.54+3.26*stepAt(24,48,abs(a)))*sin(a*.096)*sin(a*.052+.22)-7*sin(a*.037)*stepAt(60,130,a))
 const spur=abs(a-.666667*b+3.1*sin(b*.099))*.831
 return min(homesteadPath(x,z),hypot(lane,max(0,-a-115,a-481)),hypot(spur,max(0,-b-104,b-2)))
}
export const aerodrome=(x,z)=>[(x-1980)*.5-(z-6400)*.8660254,(z-6400)*.5+(x-1980)*.8660254]
const lines=roads.flatMap(path=>path.slice(1).map(([x,z],k)=>{
 const [a,b]=path[k],u=x-a,v=z-b
 return [a,b,u,v,1/(u*u+v*v)]
})).filter(([x,z,u,v,d])=>isFinite(d)&&min(x,x+u)<3200&&max(z,z+v)>5260)
export function gapToRoad(x,z){
 let r=1e6
 for(const [a,b,u,v,s] of lines){
  const dx=x-a,dz=z-b,t=min(1,max(0,(dx*u+dz*v)*s))
  r=min(r,(dx-t*u)**2+(dz-t*v)**2)
 }
 return sqrt(r)
}
export function raiseDowns(field){
 const q=stepAt,N=reliefNoise
 for(let j=663;j<930;j++)for(let i=81;i<367;i++){
  const k=j*1401+i,x=i*8,z=j*8,h=.1*field[k]
  if(h<12)continue
  const mask=q(12,57,h)*q(740,930,x)*(1-q(2520,2900,x))*q(5330,5620,z)*(1-q(7130,7410,z))
  if(mask<.002)continue
  const [along,side]=aerodrome(x,z)
  const run=q(0,53,max(abs(along)-228,-69-side,side-135))
  const lake=q(1.07,1.42,hypot((x-1380)/175,(z-6310)/99))
  if(!run||!lake)continue
  const a=x-1500,b=z-6530
  const road=gapToRoad(x,z),U=N(x/137,z/129),V=N(x/53+.8*U,z/63),W=N(x/27,z/31)
  const bedding=.55*U+.29*V+.16*W
  const fold=22*N(x/177-4,z/184)+13*V+6*W
  const crest=x-1017-.18*(z-6590)-fold
  const cut=z+crest*.26+33*sin(x*.0091)+14*U
  const fault=min(1.2,.68*abs(N(crest*.012+.39,cut*.0107))+.32*abs(N(crest*.026,cut*.025))+.16*abs(W))
  const cirque=(109*bell(crest,z-6580,103,172)+147*bell(crest+16,z-6835,142,192)
   +90*bell(crest-51,z-7043,103,128))*(1.33-.93*fault)
  const lower=66*bell(crest-165-.17*(z-6590),z-6660,95,264)*(1+.7*bedding)
  const westSpur=92*bell(x-1338+fold,z-6970,166,179)*(1.3-.94*fault)
  const nest=bell(crest-40,z-6720,228,425)
  const knife=nest*max(0,18*cos((cut+35*U)*.052)+12*V)*(.55+abs(bedding))
  const windGap=79*bell(x-2410-.26*(z-6140)+fold,z-6100,231,179)+59*bell(x-2375-fold,z-6500,167,194)
  const distant=98*bell(x-1540-.51*(z-5630)+fold,z-5540,123,175)
  const guard=q(5,31,road)*q(112,246,hypot(a,b))
  // Windbreak behind the works. The crest splits into two descending
  // spurs. A shallow saddle leads out towards the upland road.
  const offset=side-.154*along+fold,bank=bell(along+174,offset-260,152,89)
  const ridge=bell(along+79,offset-456,249,109),outlier=bell(along-94,offset-298,113,85)
  const lee=(29*bank+67*ridge+35*outlier)*(1+.29*U+.32*V+.11*W)
  // The near side of the cirque has been breached. Its two shoulders
  // diverge along the drainage divide, so the grassland looks out into a
  // saddle rather than a row of separate grey crowns.
  const talweg=z+.39*(x-1123)-6691+13*V+8*W
  const gap=q(6040,6333,z)*(1-q(1331,1494,x))*q(688,899,x)
  const basin=gap*(1-q(21,447,abs(talweg)*(.99+.21*U)))
  const bench=1-q(0,160,abs(talweg+56))
  const scarp=(.82+.18*q(0,100,abs(talweg-14)))
  const slip=(.196+.095*abs(fault))*gap+.377*basin+.121*gap*bench
    -.16*gap*q(15,120,abs(talweg))*scarp-.052*bell(x-1072,z-6884,64,91)*gap
  
  const downcut=1-min(.68,slip)
  const ridgeWeight=1.-.15*gap
  const range=guard*((cirque+lower+westSpur)*downcut+knife*ridgeWeight*.58+lee+(windGap+distant)*(1.17-.65*fault+.37*bedding))
  // A compact apron remains level around the parked castle and the five
  // existing stops. Small swales then grow into a curved grazing slope.
  const verge=q(3.3,19,bridle(x,z))*q(3.5,18,road)*q(15,32,hypot(a,b))
  const hill=(4.8*bell(a-38,b+73,94,43)+6.3*bell(a+42,b-76,57,42)+9.1*bell(a+115,b+21,59,76)
   +10.9*bell(a-109,b-94,89,86)+13.1*bell(a-246,b+147,101,56)+6*bell(a-289,b-17,82,54))
  const undulation=(3.2*U+1.6*V+.36*W+.11*N(x/14,z/14))*q(37,143,hypot(a,b))
  const keep=min(q(9,19,hypot(x-1555,z-6515)),q(4,13,hypot(x-1476,z-6494)),
   q(8,27,hypot(x-1515,z-6521)),q(96,185,hypot(x-2068,z-4709)))
  // The alpine lake is fed from a fork in the shadow of the cirque.
  // Keep the flood edge intact; the ends of the spur face open sea.
  const gully=bell(x-1398-.355*(z-6124)+fold,z-6060,84,67)
  const crags=(58*bell(x-1291-fold,z-6108,104,75)+111*bell(x-1355-.164*(z-6001),z-5958,139,104)
    +68*bell(x-1483+fold,z-6026,121,76)+24*bell(x-1548,z-6142,76,49))*(1.29-.51*gully+.57*bedding-.616*fault)
  // The sheep terraces slip down toward the gate and disappear into
  // the castle's swept path. Preserve the flat boarding apron.
  const lane=b+a*.27083333,heel=q(12,23,abs(lane))*q(18,28,hypot(a,b))
  const bankRise=heel*(2.37*bell(a-6,b-24+.252*a,27,12)
    +3.7*bell(a+47,b-44-.25*a,28,21)+1.76*bell(a-18,b+28+.14*a,43,16))
  const rise=.87*range+(hill+undulation)*verge*keep+bankRise+crags*guard*q(28,65,h)
  field[k]=round(10*(h+mask*lake*run*rise))
 }
 cottageGrade(field)
}
