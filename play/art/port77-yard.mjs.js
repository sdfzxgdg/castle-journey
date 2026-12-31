import {cos,sin,PI,min,max,shade} from '../sculpt.mjs.js'
import {iron,ore,steel,zinc,oak,tar,ochre} from './dock52-craft.mjs.js'
import {paving} from './port77-paving.mjs.js'
const black=0x292822,wear=0x847466,old=0x79412a,matte=0x634d40
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// Narrow-gauge timber trolleys connect the open bay to a transfer plate
// before the passenger walk. The siding skirts the drums, planer's bench
// and inspection cover, west of the two much wider castle launch rails.
function route(z){return -26.27+9.091*smooth((z+6)/14)-10.58*smooth((z-17.68)/10.74)}
function trolley(z,x,h){
 const slope=(route(z+.04)-route(z-.04))/.08,dx=x/Math.hypot(1,slope)
 return [route(z)+dx,z-slope*dx,h]
}
function siding(o,b,n){
 const {lay,band}=paving(o,b),detail=paving(o,n)
 const P=trolley
 // A continuous iron lip and recessed running groove. The paving under
 // the transfer line is cut and re-set in smaller blocks between rails.
 for(let i=0;i<118;i++){
  const a=-31.04+i*.51,z=a+.51
  const amber=.97+.08*sin(.7*i)+.048*cos(2.3*i)
  band(P,a,z,-.963,.963,.006,0x594737,amber)
  for(let j=0;j<3;j++){
   const u=(j-1)*.261
   band(P,a+.011,z-.012,u-.124,u+.124,.012,j===1?0x695345:0x866e5a,amber+.067*sin(i+j*3.29))
  }
  for(const s of [-1,1]){
   const f=(l,r,h,c,k=1)=>band(P,a,z,l*s,r*s,h,c,k)
   f(.39,.736,.013,black)
   f(.406,.461,.017,old,amber)
   f(.524,.609,.023,zinc,amber)
   f(.612,.658,.02,steel)
   f(.665,.709,.014,old)
   f(.727,.951,.01,wear,amber)
   if(i%4!==3)detail.band(P,a+.011,z-.27,s*.854,s*.91,.016,ochre,.75+.21*cos(i*3.41))
   if(i%2===0){
    detail.band(P,a+.127,a+.287,.621*s,.813*s,.023,iron)
    detail.band(P,a+.163,a+.231,.68*s,.763*s,.027,0xb19770)
   }
  }
 }
 // Flanged pull-line fairleads, recessed into existing (walkable) slope.
 for(const z of [-28.71,-7.63,8.56,16.43,21.48,24.33,28.545]){
  band(P,z-.288,z+.284,-.231,.231,.016,black)
  for(const s of [-1,1]){
   band(P,z-.225,z+.233,s*.193,s*.238,.023,iron)
   band(P,z-.192,z+.171,s*.112,s*.169,.022,old)
  }
  for(let i=0;i<5;i++)band(P,z-.097+.037*i,z-.06+.037*i,-.111,.111,.019+.004*sin(.67*i),i<2?0x978a6f:steel)
 }
 // The low-end transfer plate is flush, with diagonal tread and a
 // separate retaining strip, clear of the berth ramp and control desk.
 for(const z of [-30.65,28.55]){
  for(const side of [-1,1]){
   band(P,z-.462,z+.447,side*.714,side*1.333,.024,0x594439)
   for(let j=0;j<8;j++){
    const a=z-.421+j*.1
    detail.lay([P(a,side*.736,.027),P(a+.056,side*.736,.027),P(a+.069,side*1.29,.027),P(a+.018,side*1.29,.027)],j%3?steel:0xb47934)
   }
  }
 }
 // Replaceable course around the existing drain, including a separate
 // inner iron ring. Do not paint over its original slats or screws.
 const D=(t,r,h)=>[-23.256+r*cos(PI*t/16),21.431+r*sin(PI*t/16),h]
 for(let j=0;j<32;j++){
  band(D,j,j+1,.498,.549,.015,steel)
  band(D,j+.019,j+.981,.551,.804,.011,j%3?0x826a59:0x967f66,.92+.1*cos(j))
  if(j%4===0)detail.band(D,j+.263,j+.662,.603,.664,.018,0x583c2d)
 }
}
// Timber truss tie plates, cast-iron flanges, and storm louvres sit
// over the five original gable grilles without narrowing the low gate.
function gables(o,b,n){
 for(const [x,z,w,d,h] of [[-74,4,39,46,13],[-112,-44,24,46,10],[-29,-46,47,29,15],[18,-54,35,37,12],[57,1,24,33,12]]){
  const y=o.y(x,z),front=z+d*.5,H=y+h,Y=H+.081*w,R=.063*w
  const arc=(j,r,v)=>[x+r*cos(j*PI/12),Y+r*sin(j*PI/12),front+v]
  for(let j=0;j<24;j++){
   const ring=(r,R,a,v,c)=>b.quad(arc(j,r,a),arc(j+1,r,a),arc(j+1,R,v),arc(j,R,v),c)
   ring(R,R,.16,.445,0x393632)
   ring(R,R+.142,.446,.462,0x987353)
   ring(R+.142,R+.162,.462,.159,steel)
   if(j%2===0)n.beam(arc(j,R+.089,.461),arc(j,R+.089,.489),.046,zinc,6)
  }
  for(let j=-5;j<=5;j++){
   const dy=j*.158*R,dx=Math.sqrt(R*R-dy*dy)
   const p=(s,a)=>[x+s*dx,Y+dy+.058*R*a,front+.294-.101*a]
   b.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),j%3?0x55757a:0x506a70)
   n.beam(p(-1,-1),p(1,-1),.023,0xb48f6b,4)
  }
  b.beam([x,Y-R,front+.481],[x,Y+R,front+.481],.061,iron,5)
  for(const s of [-1,1]){
   const A=x+s*w*.289,B=x+s*w*.401
   const K=front+.588
   b.beam([A,H-.41,K],[B,H+1.14,K],.13,iron,5)
   b.beam([A,H-.41,K],[x+s*(R+.44),H+w*.177,K],.131,steel,5)
   b.box(A,H-.235,K,.893,.754,.202,old)
   for(const t of [-1,1])for(const side of [-1,1]){
    const U=A+t*.276,V=H-.235+.19*side
    n.beam([U,V,K+.09],[U,V,K+.166],.052,zinc,6)
   }
   // Lintel brackets are short of the corridor and above every door.
   for(const v of [.144,.339]){
    const u=x+s*w*v,D=front+1.342
    b.beam([u,y+8.484,front+.074],[u,y+7.721,D],.061,iron,6)
    b.beam([u,y+7.793,D],[u,y+7.793,front+.139],.059,steel,5)
    b.box(u,y+8.362,front+.094,.191,.602,.175,old)
   }
  }
  b.box(x,y+7.582,front+1.477,w*.779,.129,.108,ore)
  for(let i=-2;i<=2;i++){
   const u=x+w*.116*i
   for(let j=-1;j<=1;j++)b.box(u+j*w*.026,y+h-.975,front+.354,.084,1.47,.129,0x738889)
   n.box(u,y+h-.947,front+.367,w*.109,.059,.222,0x7b6954)
   b.box(u,y+h-1.711,front+.371,w*.114,.147,.386,0x8c7260)
  }
 }
}
export function yard77(o,b,n){siding(o,b,n);gables(o,b,n)}
