// Service rail, beaching trolley and the sheltered canvas shop. All
// entrance floats / flying controls stay on the original mooring line.
import {shade,cos,sin,PI} from '../sculpt.mjs.js'
import {iron,mahogany,paper,linen,brass,cedar,ink,ropes} from '../quays.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {abutment,hawser,sheave,bundle} from './dock52-craft.mjs.js'

export function canvas(o,x,z,w,d,h,stripe){
 const {main:b,trim:t,near:n,y,solid,mark}=o
 const Y=y(x,z)+h,high=w*.247,half=d*.5
 const P=(a,k)=>[x+w*(.5*a+.009*sin(k*2.1)),
    Y+high*(1-Math.abs(a))-.46*sin(Math.abs(a)*PI)-.43*(1-k*k)-.092*sin(6*PI*a)**2*(1-.54*k*k),z+k*half]
 for(let i=0;i<24;i++)for(let j=0;j<8;j++){
  const a=i/12-1,g=(i+1)/12-1,k=j/4-1
  const c=i===0||i===23?stripe:shade(0xffe9bf,.93+.036*(i%3)+.021*cos(.5*j+i))
  b.quad(P(a,k),P(g,k),P(g,k+.25),P(a,k+.25),c)
  if(j===0){
   const p=P(a,-1),q=P(g,-1)
   const m=[q[0],q[1]-.21-.046*cos(i*PI),q[2]],u=[p[0],p[1]-.21+.046*cos(i*PI),p[2]]
   t.quad(p,q,m,u,c)
   n.beam(u,m,.022,i<2||i>21?stripe:0xc69457,5)
  }
  if(i%4===0)n.beam(P(a,k),P(a,k+.25),i===12?.075:.032,i===12?stripe:0xad8356,5,.03,false)
 }
 // A scalloped, double-stitched rear panel. Its lower edge follows
 // the beach. The full north apron and both side approaches remain open.
 const rear=(a,f)=>{
  const [u,Y,v]=P(a,1),gusset=.064*sin(8*PI*a)+.047*cos(17*PI*a+.2*f)+.11*sin(f*PI)
  return [u,Y+(y(u,v)-Y-.26)*f,v+gusset*Math.sqrt(f)]
 }
 for(let j=0;j<3;j++)for(let i=0;i<48;i++){
  const a=i/24-1,q=(i+1)/24-1,u=j/3,v=u+1/3
  const color=shade(j===2?0xcda777:0xedd1a1,.88+.08*cos(i*.37)+.05*sin(i*1.51))
  b.quad(rear(a,u),rear(q,u),rear(q,v),rear(a,v),color)
  if(!(i%8))n.beam(rear(a,u),rear(a,v),.021,0x90643f,5,.019,false)
 }
 for(let s of [-1,1])for(let u of [-1,0,1]){
  const a=P(u,s),B=y(a[0],a[2])
  t.beam([a[0],B-.33,a[2]],[a[0],a[1]+.28,a[2]],.12,mahogany,7,.096)
  n.beam([a[0],a[1]-.2,a[2]],[a[0],a[1]-.04,a[2]],.139,linen,8)
  n.beam([a[0],a[1]+.28,a[2]],[a[0],a[1]+.39,a[2]],.126,brass,8)
  solid(a[0],a[2],.138,B-.42,a[1]+.22)
  if(u||s>0){
   const X=a[0]+u*1.77,Z=a[2]+s*2.02,H=y(X,Z)
   n.beam([X,H-.07,Z],[X,H+.32,Z],.087,iron,5)
   ropes(n,a,[X,H+.24,Z],.16,.026,mahogany)
  }
 }
 for(let u of [-1,0,1])for(let i=0;i<8;i++){
  const rib=k=>{let [X,H,Z]=P(u,k);return [X,H-.079,Z]}
  t.beam(rib(i/4-1),rib((i+1)/4-1),.093,u===0?cedar:0xbd915f,6,.093,false)
 }
 for(const u of [-1,1]){
  const side=(k,f)=>{
   const [X,H,Z]=P(u,k)
   const drop=Math.min(H-y(X,Z)-.28,.64+.11*cos(4*PI*k)+f*.07)
   return [X+u*.064*f,H-f*drop,Z]
  }
  for(let j=0;j<16;j++){
   const k=j/8-1,a=side(k,1),q=side(k+.125,1)
   b.quad(side(k,0),side(k+.125,0),q,a,0xc6a276)
   t.beam(a,q,.101,paper,6,.103,false)
   if(j%4===0)n.beam(a,side(k+.038,1),.12,mahogany,6)
  }
  // Two tapered tie-backs reveal the gable instead of a flat dark door.
  const fold=(a,f)=>{
   const [X,H,Z]=P(a,-1)
   return [X*(1-f)+(x+u*(.48*w-.12+.21*cos(a*32)))*f,H+(y(X,Z)+.11-H)*f,Z+.13*sin(3*PI*f+14*a)]
  }
  for(let j=0;j<6;j++)for(let k=0;k<5;k++){
   const a=u*(1-j/12),c=u*(1-(j+1)/12),f=k/5
   b.quad(fold(a,f),fold(c,f),fold(c,f+.2),fold(a,f+.2),j===5?stripe:shade(linen,.91+.12*(j%2)))
  }
  t.beam(fold(u,.68),fold(.5*u,.68),.097,mahogany,6)
 }
 mark(x,z,w*.7,d*.67,.45)
 o.lot(x,z+d*.5,w,.21,Y-h-1,Y+high)
}

export function takeout(o){
 const {trim:b,near:n,y}=o
 const pier=wharfs.find(a=>a.id===5)
 abutment(o,pier,b,n,0x905e37)
 const ironTop=0x7f8073,tar=0x4e372e
 const P=(u,z,h)=>[84+u,y(84+u,z)+h,z]
 for(const i of [-1,1]){
  const m=2.21*i
  for(let j=0;j<28;j++){
   const z=-18-2*j
   const a=P(m,z,.085),c=P(m,z-2,.085)
   b.beam(a,c,.121,iron,5,.121,false)
   n.beam(P(m,z,.183),P(m,z-2,.183),.082,ironTop,4,.082,false)
   if(i===1){
    b.beam(P(-3.12,z,.012),P(0,z,.012),.15,tar,4,.149,false)
    b.beam(P(0,z,.012),P(3.12,z,.012),.15,tar,4,.149,false)
   }
   if(j<20){
    const [X,Y,Z]=P(m,z,.121)
    n.box(X,Y,Z,.55,.083,.239,0x5c4c39)
    for(let s of [-1,1])n.box(X+.193*s,Y+.061,Z,.061,.08,.079,ironTop)
   }
  }
  const L=y(84+m,-23)+.69
  b.beam([84+m,L,-19.1],[84+m,L,-27.8],.194,tar,4)
  for(const z of [-20,-26]){
   const [X,Y,Z]=P(m,z,.414)
   sheave(n,X,Y,Z,.252,.254,iron,ironTop)
   b.box(X,L,Z,.38,.33,.47,0x98734f)
   b.beam([X,L,Z],[X+.194*i,L+1.06,Z],.129,cedar,6)
   b.beam([X-.65*i,L,Z],[X-.15*i,L+1.05,Z],.103,mahogany,6)
   if(i>0)b.beam([X,L,Z],[X-4.42,L,Z],.166,mahogany,5)
  }
  // Paired curved skids protect the floats on the beaching trolley.
  for(let j=0;j<10;j++){
   const A=k=>[84+m-.13*i,L+.97+.38*(2*k-1)**4,-19-9*k]
   b.beam(A(j/10),A((j+1)/10),.196,0x6d5540,6,.19,false)
   n.beam(A(j/10).map((v,k)=>k===1?v+.17:v),A((j+1)/10).map((v,k)=>k===1?v+.17:v),.092,ink,5,.091,false)
  }
  o.lot(84+m,-23.5,.71,8.93,L-.72,L+1.26)
  for(const z of [-20,-26])o.lot(84,z,4.5,.32,L-.66,L+.31)
 }
 const W=y(84,-15)
 b.box(84,W+.33,-15,3.11,.83,1.54,0x938578)
 for(let u of [-1,1]){
  b.beam([84+u,W,-15.55],[84+u,W+1.92,-15],.176,0x954432,5)
  b.beam([84+u,W,-14.46],[84+u,W+1.92,-15],.176,iron,5)
 }
 sheave(b,84,W+1.72,-15,.79,1.71,tar,ironTop,19)
 for(let j=0;j<11;j++){
  const x=83.35+.122*j
  n.beam([x,W+1.72,-15],[x+.094,W+1.72,-15],.651,0x907554,17,.649,false)
 }
 b.beam([84,W+1.27,-15.42],P(0,-20,.71),.052,0x745434,5)
 o.lot(84,-15,3.13,1.61,W-.41,W+2.61)
 for(const [x,z,w,d,h] of [[76,-22,2,1.74,1.36],[77,-23.81,1.38,1.09,.77],[75.1,-25,1.41,1.33,1.26],[59.4,-16,1.23,2.41,1.43]]){
  const base=y(x,z)
  bundle(n,x,base-.109,z,w,h,d,x>76?0xa26338:0x83502e)
  o.lot(x,z,w,d,base-.14,base+h-.09)
  o.mark(x,z,w,d)
 }
 hawser(n,75.1,y(75.1,-25)+1.17,-25,.44,0xe1c083,4)
 hawser(n,59.4,y(59.4,-16)+1.36,-16,.49,0xcd9c5e,3)
}
