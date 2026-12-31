// The woodland floor at the traveler's eye height, in metres. Each rosette
// is one shared shape, no per-leaf drawables, transparent cards or decals.
import {batch,random,tau,shade} from '../sculpt.mjs.js'
const {sin,cos,min,max,pow,sqrt,PI}=Math

// Replace the rigid triangular bedding in this wood only. The old and new
// tuft use the same footprint, seed of placement and instance transforms.
export function forestSedge77(){
 const g=batch(),r=random(81171)
 for(let i=0;i<33;i++){
  const a=i*2.39996+1.2*r(),w=i<16?.015+.011*r():.009+.008*r()
  const R=sqrt(r()),S=sin(a),C=cos(a),x=R*S,z=R*C
  let h=(.76+.47*r())*(.91-.49*R),bend=.16+.33*R,arc=r()*.21-.117,co=shade(i%7?0xf3f6d0:0xf4c089,.72+.36*r())
  const at=(t,s)=>{
   const m=bend*t*t,q=arc*t*t+w*s*(1-.92*t*t)
   return g.pt(x+m*S+C*q,h*(1.7*t-.84*t**3),z+C*m-S*q,co,.275+.85*t+.04*s)
  }
  let pair=[at(0,-1),at(0,1)]
  for(const t of [.412,.742]){
   const row=[at(t,-1),at(t,1)]
   g.band(pair,row,false);pair=row
  }
  g.idx.push(pair[0],at(1,0),pair[1])
 }
 const geo=g.geometry(),n=geo.attributes.normal
 for(let i=0;i<n.count;i++){
  let x=n.getX(i)*.31,z=n.getZ(i)*.31
  n.setXYZ(i,x,sqrt(1-x*x-z*z),z)
 }
 return geo
}
function fern77(g,r){
 // Differing fertilities, not repeated flat fans. Paired pinnae are
 // bolted to the same central rachis with a crease along each leaf.
 for(let i=0;i<8;i++){
  const a=i*2.4+r()*.47,S=sin(a),C=cos(a)
  const L=.4+.24*r(),up=i<3?.418+r()*.201:.271+.125*r()
  const sc=.28*r()-.14,bend=.82+.17*r()
  const co=shade([0x619342,0x709638,0x588647,0x678c34,0x4a8637][i%5],.8+.26*r())
  function at(t,d=0,e=0){
   let q=(d+sc*t*t),m=L*t*(.62+.38*t)
   return [S*m+C*q,up*(1.81*t-bend*1.24*t*t-.35*t**4)-.016+e,C*m-S*q]
  }
  let pair
  for(let j=0;j<=10;j++){
   const t=j*.1,w=.009-.007*t,n=.41+.87*t
   const l=g.pt(...at(t,-w),0xa4bd51,n),m=g.pt(...at(t,w),0xa7bd55,n)
   if(pair)g.band(pair,[l,m],false)
   pair=[l,m]
   if(j<2)continue
   for(const side of [-1,1]){
    const f=t-(side===1?.024:.051),tilt=.05*r()-.026
    const W=side*L*(.069+.154*sin(PI*f**.68))*(1.06-f*.35)
    const y=(.048+.034*f)*(j===10?1.4:1)
    let root=g.pt(...at(f),co,.66*n),lobe=g.pt(...at(f-.018,.53*W,tilt*.5),co,.93*n)
    let crease=g.pt(...at(f+.014,.48*W,.011+tilt*.5),co,1.28*n)
    let eye=g.pt(...at(f+.055,.43*W,tilt*.5),co,.81*n)
    let end=g.pt(...at(f+y,W,tilt-.012),co,n*1.03)
    g.idx.push(root,lobe,crease,root,crease,eye,crease,lobe,end,crease,end,eye)
   }
  }
 }
 // One unfurling tip, curling back on itself near the centre.
 let last=[0,-.009,0]
 for(let j=0;j<=8;j++){
  const a=5.32*j/8-.91,L=.043-.0038*j
  let p=[-.062+L*sin(a),.384-L*cos(a),.064-.006*j]
  g.beam(last,p,.0068-.00054*j,0x9bb54c,4,.0061-.00054*j,false);last=p
 }
}
function herb77(g,r){
 // Broad glossy sorrel leaves and a few violet-white woodland blooms.
 for(let k=0;k<13;k++){
  const a=k*2.399,side=.07+.135*r(),S=sin(a),C=cos(a),h=.054+.11*r(),q=.014+.033*r()
  const shade=[0x598637,0x496f39,0x80a346,0x408142,0x7b9740][k%5]
  let last
  for(let j=0;j<=4;j++){
   const f=j/4,rad=side*f,d=q*(.08+sin(f*PI)**.74),y=h*(1.46*f-.71*f**3)-.012
   let row=[-1,0,1].map(s=>g.pt(S*rad+C*s*d,y+(1-s*s)*.009,C*rad-S*s*d,shade,(.31+.75*f)*(s===0?1.29:1)))
   if(last)g.band(last,row,false)
   last=row
  }
 }
 for(let n=0;n<3;n++){
  const x=sin(n*2.4)*.075,z=cos(n*2.4)*.082,h=.153+.073*r()
  g.beam([0,-.014,0],[x,h,z],.003,0x7a9148,4,.0019,false)
  for(let i=0;i<5;i++){
   const a=1.256637*i+.66*n,C=cos(a),S=sin(a)
   const q=(t,s,l)=>[x+.024*t*S+.011*s*C,h+.014*t*t+.005*l,z+.024*t*C-.011*s*S]
   const b=g.pt(x,h,z,0xc69c85),L=g.pt(...q(.57,-1,0),0xdaceda),R=g.pt(...q(.57,1,0),0xf0e6ed)
   const m=g.pt(...q(.63,0,.57),0xf2e7ff),tip=g.pt(...q(1,0,-.6),0xfff1dc)
   g.idx.push(b,L,m,b,m,R,m,L,tip,m,tip,R)
  }
  g.ell(x,h+.007,z,.0067,.007,.007,0xe5b942,5,3)
 }
}
function plates77(g,r){
 // Partly buried, split rock with cushions of moss on exposed ledges.
 for(let i=0;i<6;i++){
  const w=i?.079+r()*.086:.288,d=w*(.65+.61*r()),h=w*(.31+.18*r())
  const x=i?.331*sin(i*2.4):0,z=i?.28*cos(i*2.4):0
  const cols=[0x303536,0x515443,0x506637,0x84964f]
  const N=i?6:10,roll=r(),bias=.141+r()*.151,T=[]
  for(let j=0;j<N;j++){
   const a=tau*j/N+roll,u=.78+.31*r()
   T.push([u*sin(a),u*cos(a),r()])
  }
  let prev
  for(let j=0;j<4;j++){
   const f=[.8,1,.84,.53][j],y=[-h-.042,.21*h,.69*h,.922*h][j]
   const row=T.map(([a,b,q])=>g.pt(x+w*a*f,y+h*(a*bias+.25*(q-.5)),z+d*b*f,
    j>=2&&q>.32?cols[j]:cols[min(j,1)],.7+.5*q))
   if(prev)g.band(prev,row)
   prev=row
  }
  const top=g.pt(x,1.11*h,z,0x8b9c3f)
  for(let j=0;j<N;j++)g.idx.push(prev[j],prev[(j+1)%N],top)
 }
}
function litter77(g,r){
 // Deciduous leaf litter and a twig, touching at the fold.
 for(let i=0;i<10;i++){
  const color=[0x785339,0x96562f,0x77642d,0x996530,0x563e27,0x99933c][i%6]
  const x=.47*(r()-.5),z=.55*(r()-.5),a=r()*tau,S=sin(a),C=cos(a),w=.013+.017*r(),L=.032+.027*r()
  let last
  for(let j=0;j<5;j++){
   const t=j*.5-1,d=w*(.053+1-t*t),l=t*L
   const row=[-1,0,1].map(k=>g.pt(x+k*d*C+l*S,.004+(i%4)*.0018+.011*t*t+k*k*.009+(.005*k)*t,z+l*C-k*d*S,color,(k===0?1.2:.85)*(1+.18*t)))
   if(last)g.band(last,row,false);last=row
  }
 }
 const a=[-.157,.009,.089],b=[-.073,.007,.048]
 g.beam(a,b,.006,0x62442c,4,.005,false)
 g.beam(b,[.114,.012,.012],.005,0x6b4a2f,4,.003,false)
 g.beam(b,[.031,.008,.12],.004,0x4f3925,4,.001,false)
}
export function woodShape77(kind){
 const b=batch()
 ;[fern77,herb77,plates77,litter77][kind](b,random(602190+kind*872))
 return b.geometry()
}
