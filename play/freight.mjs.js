import {MeshStandardMaterial,DoubleSide} from './vendor/three.module.min.js'
import {batch,shade,sin,cos,min,max} from './sculpt.mjs.js'
import {iron,linen,ink,buoy,pine,cypress,vermilion} from './quays.mjs.js'
import {hullRoom} from './inhabitants/coast-rooms.mjs.js'
import {shipping} from './art/dock52-handling.mjs.js'
import {slipyard} from './art/dock52-slip.mjs.js'
import {workingQuay52} from './art/wharf52-works.mjs.js'
const steel=0x46595a,soot=0x3c3832,trim=0x837466,vent=0x2e4e51
function wallDetail(o,x,z,w,d,h,Y,open,roof){
 const {trim:b,near:n,main:m}=o
 const H=Y+h,Z=z+d*.5,P=H+.22*w
 // Coal shadow, inset fan lights and clerestory. The warm bay to the
 // north has a run of northlights; the repair hall has a through ridge.
 if(open||x===18){
  const L=d*.67
  m.box(x,P+.29,z,4.93,1.63,L,vent)
  m.box(x,P+1.16,z,5.79,.33,L+.77,roof)
  for(const s of [-1,1]){
   for(let j=0;j<9;j++)b.box(x+s*2.443,P+.33,z+L*(j/8-.5),.14,1.53,.172,trim)
   n.box(x+s*2.489,P+.47,z,.11,.085,L,iron)
  }
 }else if(x===-29||x===57){
  for(const side of [-1,1])for(let j=0;j<3;j++){
   const point=(u,c,r=0)=>[x+side*w*u,H+w*(.22-.429*u)+r,z+d*(j/3-.439)+c]
   const L=d*.195
   const A=point(.084,0),B=point(.43,0),C=point(.43,L,1.67),D=point(.084,L,1.67)
   m.quad(A,B,C,D,0x506f6c)
   m.quad(C,D,point(.084,L),point(.43,L),ink)
   for(const r of [.084,.43]){
    m.quad(point(r,0),point(r,L,1.67),point(r,L),point(r,0),steel)
    b.beam(point(r,0,.061),point(r,L,1.73),.119,iron,5)
   }
   for(let i=1;i<6;i++)n.beam(point(.084+i*.0576,0,.052),point(.084+i*.0576,L,1.71),.069,trim,5)
  }
 }
 for(const s of [-1,1]){
  const U=x+s*(w*.5+(open?.47:.248))
  const T=Y+(open?2.02:1.27)
  b.box(U,T-.14,z,.41,.28,d+.49,trim)
  b.box(U,T-.49,z,.17,.57,d+.46,0x857666)
  b.box(U,H-.49,z,.58,.242,d*1.077,soot)
  for(const k of [1,-1]){
   const V=z+k*(d*.5-.69)
   b.box(U+s*.23,Y+h*.427,V,.241,h*1.121,.242,0x476968)
   n.beam([U+s*.23,T-.64,V],[U+s*.44,T-.861,V],.124,iron,6)
   n.beam([U+s*.23,H-.93,V],[U+s*.431,H-.43,V],.147,soot,6)
  }
  for(let i=0;i<9;i++){
   const J=d/9,V=z+(i-4)*J
   const left=Y+h*.7-.86
   b.box(U,left-.12,V,.361,.23,J-.23,0x9d927c)
   for(let j=-1;j<=1;j++){
    const v=V+J*.236*j
    n.box(U+s*.047,left+.837,v,.162,1.72,.075,iron)
   }
   if(open||i%3===0){
    b.box(U+s*.091,Y+h*.46,V-J*.5,.383,h+.56,.363,soot)
    n.box(U+s*.239,Y+h*.46,V-J*.5,.183,h+.57,.494,steel)
   }
   // Tide-worn lime leaches out beneath the masonry coping. Paint the
   // irregular damp edge against the stone, never in front of a window.
   if(open||x===57){
    const point=(v,t)=>[U+s*.161,t,v]
    for(let j=0;j<5;j++){
     const A=V+(j/5-.5)*J,B=A+J*.16
     const S=T-.293,L=min(.86,.091+.363*(1+sin(i*.816+j*12.116)))
     n.quad(point(A,S),point(B,S),point(B-.067,S-.53*L),point(A+.18,S-L),j%3?0x9c9080:0xc4b497,.73)
    }
   }
  }
  // Heavy timber lintels and masonry reveals stay outside the walk-in gate.
  const dx=x+s*w*(open?.426:.389)
  b.box(dx,Y+h*.5,Z+.261,1.27,h,.67,0x87482f)
  b.box(dx,Y+.96,Z+.382,1.51,2.12,.779,trim)
  b.box(dx,H-.57,Z+.36,1.6,.791,.913,0x74422d)
  b.beam([dx,H-.871,Z+.9],[x,P-.567,Z+.751],.121,iron,6)
  for(const side of [-1,1])b.box(dx+.58*side,Y+h*.5,Z+.619,.149,h,.095,0x995835)
 }
 m.box(x,H-.219,Z+.361,w*.943,.42,.715,soot)
 const r=w*.063,c=H+.081*w
 for(let i=0;i<16;i++){
  const p=(j,R)=>[x+R*cos(.392699*j),c+R*sin(.392699*j),Z+.155]
  b.quad([x,c,Z+.155],p(i,r),p(i+1,r),[x,c,Z+.155],ink)
  b.quad(p(i,r),p(i+1,r),p(i+1,r+.256),p(i,r+.256),0xb7966f)
  if(i%2===0)n.beam([x,c,Z+.19],p(i,r),.058,steel,4)
 }
 b.box(x,Y+7.64,Z+.69,w*.78,.164,1.529,vent)
 for(let i=-2;i<=2;i++)n.box(x+w*.149*i,Y+7.46,Z+.99,.161,.35,.356,0x774128)
}

function warehouse(o,x,z,w,d,h,wall,roof,lamp=false){
 const {main:b,trim:t,near:f,y,mark,lot}=o,Y=y(x,z),peak=Y+h+w*.22,bottom=Y-14
 const W=w/2,Z=z+d/2
 const open=x===-74&&z===4
 if(open)hullRoom(o,x,z,w,d,h,Y,wall)
 else{
  b.box(x,(Y+h+bottom)/2,z,w,Y+h-bottom,d,wall)
  b.box(x,Y-2.1,z,w+.38,5.74,d+.34,0x6c6660)
  lot(x,z,w+.2,d+.2,bottom,peak)
 }
 mark(x,z,w*.82,d*.88)
 wallDetail(o,x,z,w,d,h,Y,open,roof)
 for(let k of [-1,1]){
  const front=z+d*.5*k
  b.quad([x-W,Y+h,front],[x+W,Y+h,front],[x,peak,front],[x,peak,front],wall)
  b.quad([x,peak,z-d*.55],[x,peak,z+d*.55],[x+k*(W+.7),Y+h-.31,z+d*.55],[x+k*(W+.7),Y+h-.31,z-d*.55],roof)
  t.beam([x,peak+.12,front+k*.4],[x+k*(W+.6),Y+h-.18,front+k*.4],.28,iron,5)
  t.box(x+k*W,Y+h-.23,z,.62,.42,d*1.11,iron)
  for(let j=0;j<=9;j++){
   const X=x+k*(W+(open?.38:.1)),v=z-d*.5+j*d/9
   t.box(X,Y+h*.44,v,.39,h+1.4,.26,steel)
   if(j<9){
    t.box(X,Y+h*.7,v+.5*d/9,.24,1.73,d/9-.23,(j+x)%5?0x315661:0x506664)
    f.box(X,Y+h*.7,v+.5*d/9,.334,.09,d/9,0x92aaaa)
   }
   t.beam([x,peak+.09,v],[x+k*(W+.68),Y+h-.27,v],.078,shade(roof,.81),5)
  }
 }
 if(!open)t.box(x,Y+3.35,Z+.13,w*.59,7.14,.26,0x272e31)
 for(let k of [-1,1]){
  const u=x+k*w*(open?.291:.22)
  t.box(u,Y+3.36,Z+.37,w*.215,7.12,.27,0x426975)
  for(let j=0;j<6;j++)f.box(u+(j-2.5)*w*.034,Y+3.3,Z+.53,.06,6.92,.05,0x293e4c)
  t.beam([u-w*.099,Y+.1,Z+.57],[u+w*.099,Y+6.6,Z+.57],.104,iron,5)
 }
 t.box(x,Y+7.14,Z+.42,w*.75,.31,.8,steel)
 for(let j=-2;j<=2;j++)t.box(x+j*w*.116,Y+h-.98,Z+.24,w*.107,1.42,.18,lamp?0xe6bc64:ink)
}
function oilTank(o,b,x,z,Y,h,index){
 const {trim:t,near:n}=o
 // Rolled shell and zinc roof. Split the gradient at the raised seams
 // so that the lower edge of each steel course catches its own shadow.
 const pt=(i,H,R)=>[x+R*sin(i*Math.PI/12),Y+H,z+R*cos(i*Math.PI/12)]
 const band=(i,a,r,d,s,col,k=1)=>b.quad(pt(i,a,r),pt(i+1,a,r),pt(i+1,d,s),pt(i,d,s),col,k)
 const paint=[0xb16a3f,0xc3a16e,0xa96948][index]
 // Shared normals around the drum, hard edges around its straps. The
 // paint darkens under each overhang and weathers towards the foot.
 let bottom=.83
 for(let j=0;j<4;j++){
  const edge=j===3?h:3+j*(h-4)/2
  let lower
  for(const [u,f] of [[bottom,.75],[bottom+.21,.92],[edge-.31,1],[edge,.69]]){
   const row=[]
   for(let i=0;i<24;i++){
    const fade=.88+.045*j+.058*cos(i*1.08+index)+.052*sin(i*3.1+u)
    row.push(b.pt(...pt(i,u,8.4),paint,f*fade))
   }
   if(lower)b.band(row,lower)
   lower=row
  }
  bottom=edge+.38
 }
 for(let i=0;i<24;i++){
  const light=.95+.063*cos(i*1.08+index)
  band(i,index===2?-4.64:-4,8.69,.67,8.69,0x5e5346)
  band(i,.67,8.69,.83,8.4,0x837664)
  for(let j=0;j<3;j++){
   const edge=3+j*(h-4)/2
   band(i,edge,8.4,edge+.09,8.55,soot)
   band(i,edge+.09,8.55,edge+.32,8.55,steel)
   band(i,edge+.32,8.55,edge+.38,8.4,0x83918b)
  }
  band(i,h,8.4,h+.16,8.67,iron)
  band(i,h+.16,8.67,h+.31,8.67,steel)
  band(i,h+.31,8.67,h+.97,1.26,0x557272,light)
  if(i%2===0)n.beam(pt(i,h+.32,8.67),pt(i,h+.99,1.26),.064,steel,4,.05,false)
 }
 // Mushroom breather, walkway rim, raised ladder grabs and the three
 // pairs of brackets behind the ladder. The ground envelope is unchanged.
 const vent=(lo,hi,r,s,c)=>t.beam([x,Y+h+lo,z],[x,Y+h+hi,z],r,c,12,s)
 vent(.92,1.08,1.39,1.39,iron)
 vent(1.08,1.31,.83,.83,soot)
 vent(1.31,1.53,1.26,.67,0x8b5440)
 for(const s of [-1,1]){
  let last=s*.28
  for(const i of [.28,1,2,3]){
   const a=i*s
   n.beam(pt(a,h+.34,8.24),pt(a,h+1.42,8.24),.065,iron,5)
   if(i>=1)for(const H of [h+.91,h+1.41])n.beam(pt(last,H,8.24),pt(a,H,8.24),.047,steel,5)
   last=a
  }
 }
 for(let k=0;k<h/.46;k++)n.box(x,Y+k*.46,z+8.67,1.16,.079,.104,0x906737)
 for(const s of [-1,1]){
  const X=x+s*.6
  t.box(X,Y+h*.5+.71,z+8.67,.13,h+1.42,.123,iron)
  n.beam([X,Y+h+1.41,z+8.67],[X,Y+h+1.41,z+8.19],.074,0xd48c39,6)
  for(let k=0;k<3;k++)n.box(X,Y+3.19+k*(h-4)/2,z+8.52,.15,.135,.41,iron)
 }
}
export function freight(o){
 const {trim:t,main:b,y,r,solid,lot}=o
 warehouse(o,-74,4,39,46,13,0xb26339,0x45666d)
 warehouse(o,-112,-44,24,46,10,0xa76741,steel)
 warehouse(o,-29,-46,47,29,15,0x9c4e36,0x597671)
 warehouse(o,18,-54,35,37,12,0xb67149,0x964426)
 warehouse(o,57,1,24,33,12,0xd0b58d,0x346473)
 const drums=batch()
 for(let i=0;i<3;i++){
  const x=82+i*21,z=-22-i*11,Y=y(x,z),h=i===1?23:15
  oilTank(o,drums,x,z,Y,h,i)
  solid(x,z,8.8,Y-4,Y+h)
 }
 // Neither waterfront material is suitable here. Both carry masonry joints.
 o.part(drums,'南岸・油槽鋼板',new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.59,metalness:.16}))
 for(let u of [-88,-77]){
  const h=u===-88?41:33
  b.beam([u,6,-44],[u,h,-44],3.48,0x803e26,14,1.88)
  solid(u,-44,3.2,6,h+1)
  for(let k=0;k<3;k++)b.beam([u,h-k*5,-44],[u,h+1.6-k*5,-44],2.17+.19*k,linen,14)
 }
 // Preserve the neighbouring windbreak and rock random stream.
 for(let i=0;i<12;i++)r()
 shipping(o);slipyard(o)
 // A retaining wall and a broken rail-side windbreak anchor the workshops
 // into the hillside. Keep the crane, slip and running rails uncluttered.
 for(let j=0;j<43;j++){
  const x=-137+j*6.5,z=-75-5*sin(.081*x),h=y(x,z)
  b.box(x,h-3,z,6.58,10,2.7,0x887567)
  t.box(x,h+1.93,z,6.7,.4,3.04,0xbcac90)
  lot(x,z,6.6,2.69,h-8,h+2.1)
  if(j%3!==0)pine(o,x+4*r(),z-7-r()*18,7+10*r(),4+4*r())
 }
 for(let sign of [-1,1]){
  for(let j=0;j<15;j++){
   const u=sign*(131+r()*26),v=-43+6.48*j
   if(j%4===1)cypress(o,u,v,12+8*r(),2.34)
   else pine(o,u,v,9+r()*13,4+r()*5)
  }
 }
 for(let s of [-1,1])buoy(o,s*25,134,s<0?vermilion:0x1b7a69,1.3,s>0)
 workingQuay52(o)
}

