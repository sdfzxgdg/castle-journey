import {quayGarden77} from './port77-garden.mjs.js'
// The seaward front belongs to three construction periods. Keep the
// ground-level glass, two real doorways and the tea-room view untouched.
import {batch,cos,sin,tau,PI,max,min,shade,random} from '../sculpt.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {districtParts,abutment,hawser,oak,wax,iron,tar,pale} from './dock52-craft.mjs.js'
const cream=0xf2dbb7,marble=0xf6e8cd,venetian=0x23594f,
 glass=0x213642,fogged=0x596e72,oldGold=0xc79045,wine=0x923826,brass=0x9b6831
// Exterior casements stand proud of the reveal. Use the previous random
// stream for lights and boxes so adjacent places don't regenerate.
export function balcony(o,u,H,Z,i,j,C,x,W){
 const t=o.trim,f=o.near,main=x===2,mid=main&&Math.abs(u-2)<6.15
 const paired=i===1||i===C-2,arch=j===1&&(mid||paired||x===40)
 const balcony=(mid&&j===2)||(!main&&j===1&&paired)||j===2&&i%4===0
 const windowWide=arch?2.29:main?1.67:x===40?1.77:1.54
 const R=windowWide*.5,r=R-.086,F=Z+.243
 const warm=o.r()<.12,g=(i*13+j*5+x*7)%11
 const shadow=warm?0xc7995b:g%4===1?0x486164:g%3?glass:0x324750
 const shutter=main?venetian:x===40?0x74624e:0x417876
 const band=arch?.862:1.15
 t.box(u,H,F-.156,windowWide+.386,2.92,.29,cream)
 t.box(u,H-.113,F,windowWide,2.57,.128,shadow)
 if(arch){
  const Y=H+.407
  for(let k=0;k<10;k++){
   const pt=(i1,r1,d=0)=>[u+r1*cos(i1*PI/10),Y+r1*sin(i1*PI/10),F+.084+d]
   t.quad(pt(k,R+.163),pt(k+1,R+.163),pt(k+1,r),pt(k,r),marble,k%2?1.07:.88)
   t.quad(pt(k,r),pt(k+1,r),[u,Y,F+.084],[u,Y,F+.084],shadow)
   if(k%2===0)f.beam([u,Y,F+.112],pt(k,r,.028),.024,brass,4)
  }
  t.box(u,Y+R+.03,F+.118,.313,.41,.189,cream)
 }else if(j===3&&main||j===2&&!main){
  t.box(u,H+1.432,F,windowWide+.75,.196,.543,marble)
  if(paired||mid)for(const k of [-1,1])t.beam([u,H+1.733,F+.16],[u+k*(R+.4),H+1.47,F+.16],.099,cream,4)
 }
 for(const k of [-1,1]){
  f.box(u+k*R,H-.133,F+.077,.106,2.59,.148,0xd4b282)
  const half=R*.391
  const yaw=k*(g%4===0?.938:g%3===0?.423:.094)
  if(!mid&&!arch&&g%5!==4){
   const x1=u+k*(R+.15+half*cos(yaw)),z1=F+.121+Math.abs(sin(yaw))*half
   t.box(x1,H-.142,z1,half*2,2.431,.12,shutter,-yaw)
   for(const y of [-.998,.054,.994])f.box(x1,H-.141+y,z1+.066,half*2,.088,.056,shade(shutter,.63),-yaw)
  }
  if(g%3===0){
   const q=[u+k*r,H-1.197,F+.069]
   f.quad(q,[u+k*(r-.181),H-.281,F+.071],[u+k*.131,H+.951,F+.071],[u+k*r,H+.951,F+.071],0xe9cb98,.78)
  }
 }
 f.box(u,H-.133,F+.081,.077,2.541,.123,cream)
 f.box(u,H+.409,F+.085,windowWide+.05,.089,.12,cream)
 const base=H-1.43
 t.box(u,base,F+.049,windowWide+.57,.216,.836,marble)
 if(balcony){
  const z=F+1.15,B=W*.37
  t.box(u,base-.079,F+.51,2*B+.24,.241,1.58,cream)
  t.box(u,base+.931,z,2*B+.05,.083,.096,iron)
  f.box(u,base+.064,z,2*B,.071,.086,iron)
  for(const k of [-1,1]){
   t.box(u+k*B,base+.93,z-.529,.079,.072,1.096,iron)
   t.beam([u+k*.77*B,base-.76,F],[u+k*.77*B,base-.17,z],.111,0xa68561,5)
  }
  for(let l=0;l<=12;l++)f.box(u+B*(l/6-1),base+.472,z,.045,.88,.049,iron)
 }
 if((i+j)%3===0){
  t.box(u,H-1.18,F+.413,1.73,.45,.511,0x8d513a)
  for(let k=-2;k<=2;k++){
   const y=H-.928+o.r()*.148
   o.leaf.ell(u+k*.342,y,F+.55,.339,.29,.311,k%2?g%2?0xbc3e35:0xf1c480:0x4e6a3b,6,3)
  }
 }
}
// The long reception canopy has a split roof, curved wrought trusses and
// a small scalloped valance. Its outer columns leave the tea door visible.
function entrance(o,b,n){
 const m=o.main,X=2,Y=8.4,Z=-44.11,reach=6.61
 const green=0x245752,top=Y+4.18
 for(const s of [-1,1]){
  const U=X+s*5.59
  for(const v of [Z+reach-.32,Z+1.62]){
   const B=o.y(U,v)
   b.beam([U,B-.154,v],[U,top-.14,v],.147,green,9,.101)
   b.beam([U,B-.107,v],[U,B+.773,v],.37,cream,8,.271)
   b.beam([U,top-.43,v],[U,top,v],.117,brass,8,.292)
   b.box(U,top,v,.639,.27,.637,green)
   b.beam([U,top-1.34,v],[U-s*1.3,top+.45,v],.069,green,6)
   o.solid(U,v,.347,B-.09,top)
   o.mark(U,v,.77,.91)
  }
  m.box(U,top+.151,Z+reach*.5,.291,.338,reach+.66,green)
 }
 const C=(u,a)=>[X+u*6.18,top+1.342-.99*u*u+.088*cos(3.14*u),Z+a*reach]
 for(let j=-10;j<10;j++){
  const a=j*.1,c=(j+1)*.1
  for(let k=0;k<4;k++){
   const lo=k/4,hi=(k+1)*.25
   b.quad(C(a,lo),C(c,lo),C(c,hi),C(a,hi),j%2?0x477872:0x597f79,.811+.149*sin(2*j))
   n.beam(C(a,lo),C(c,lo),.057,green,5)
  }
  const A=C(a,1),B=C(c,1),U=(A[0]+B[0])*.5
  b.beam(C(a,0),A,.081,green,5)
  b.beam(A,B,.109,brass,6)
  const lip=(v,w)=>[v[0],v[1]-w,v[2]+.02]
  b.quad(A,B,lip(B,.274),lip(A,.274),j%2?0x9e3421:wine)
  n.quad(lip(A,.274),lip(B,.274),[U,B[1]-.432,B[2]],[U,B[1]-.432,B[2]],cream)
  if(j%2===0)n.beam(A,[A[0],top+.081,A[2]],.033,green,4)
 }
 b.box(X,top+.081,Z+reach,12.29,.122,.121,green)
 // A fanlight and a copper pediment above the bay distinguish the
 // middle of the hotel from the two later wings and roof vents.
 const front=-50.07,R=5.983,H=25.71
 m.box(X,H+.724,front,R*2.12,1.76,2.951,0xe2b580)
 m.quad([X-R,H+1.57,front+1.46],[X+R,H+1.57,front+1.46],[X,H+5.33,front+1.46],[X,H+5.33,front+1.46],cream)
 for(const k of [-1,1]){
  const x=X+k*(R+.461)
  m.quad([x,H+1.342,front+1.84],[X,H+5.5,front+1.84],[X,H+5.5,front-5.8],[x,H+1.342,front-5.8],green)
  b.beam([x,H+1.373,front+1.864],[X,H+5.5,front+1.864],.189,brass,6)
  b.box(x-k*.551,H+.689,front+1.492,.481,1.49,.448,marble)
 }
 for(let i=0;i<18;i++){
  const p=(a,r)=>[X+r*cos(a*PI/18),H+.577+r*sin(a*PI/18),front+1.582]
  b.quad(p(i,2.93),p(i+1,2.93),p(i+1,2.58),p(i,2.58),marble)
  b.quad(p(i,2.58),p(i+1,2.58),p(0,0),p(0,0),glass)
  if(i%2===1)b.beam(p(i,2.57),p(0,0),.059,oldGold,4)
 }
 b.box(X,H+.49,front+1.67,7.37,.23,.39,marble)
 o.lot(X,Z+reach*.5,12.43,reach+.16,top-.16,top+1.51)
 o.lot(X,front,12.7,3.58,H-.2,H+5.54)
}


// A real striker and lanyard sit by the E contact point. The brass body
// and clapper pivot independently. Repeated cues decay through the same
// angle, rather than reappearing at the start of the swing.
function bell(o,b,n){
 const x=-9.86,z=-26.883,Y=o.y(x,z),H=Y+2.822
 for(const s of [-1,1]){
  const u=x+s*.768,B=o.y(u,z)
  b.box(u,B+.294,z,.611,.913,.604,cream)
  b.box(u,B+.774,z,.684,.163,.66,marble)
  b.beam([u,B+.76,z],[u,H+.26,z],.129,venetian,9,.096)
  b.beam([u,H+.33,z],[x,H+.87,z],.119,venetian,7)
  b.beam([u,H-.074,z],[u,H+.21,z],.151,oldGold,9)
  b.box(u,H+.146,z,.283,.149,.29,brass)
 }
 b.beam([x-.86,H,z],[x+.86,H,z],.082,brass,7)
 b.ell(x,H+.88,z,.136,.166,.136,oldGold,9,5)
 b.box(x,Y+.143,z,1.988,.404,.85,0xa78966)
 o.lot(x,z,1.92,.74,Y-.364,H+.38)
 o.mark(x,z,1.44,.88,.68)
 const shell=batch(),pendulum=batch()
 const profile=[[0,.142],[-.216,.18],[-.262,.293],[-.395,.342],[-.578,.398],[-.763,.553],[-.857,.58]]
 for(let j=0;j<profile.length-1;j++){
  const [u,r]=profile[j],[v,s]=profile[j+1]
  shell.beam([0,u,0],[0,v,0],r,j===2?brass:oldGold,18,s,false)
 }
 shell.beam([0,-.841,0],[0,-.907,0],.587,brass,18,.591,false)
 pendulum.beam([0,-.179,0],[0,-1.073,0],.049,iron,6)
 pendulum.ell(0,-1.01,0,.142,.168,.142,0x6c4331,9,6)
 pendulum.beam([0,-1.159,0],[0,-1.62,0],.039,wax,6)
 pendulum.ell(0,-1.671,0,.068,.134,.068,wax,7,5)
 const dome=o.part(shell,'迎船鐘'),clap=o.part(pendulum,'鐘舌與拉繩')
 for(const m of [dome,clap])m.position.set(x,H,z)
 o.plans.push((d,q)=>{dome.visible=clap.visible=d<(q?331:208)**2})
 o.motions.push((a,t)=>{
  const drop=Math.exp(-.412*a)
  dome.rotation.x=.837*drop*sin(6.34*t)*easeIn(a)
  clap.rotation.x=-.419*drop*sin(6.34*t-.51)*easeIn(a)
 })
}
function easeIn(t){return min(1,t*6.37)}
function pavement(o,b,n){
 // Freestanding landing lamps and low tiled benches frame the walk, not
 // the open sea crossing. The centre and both sides of the bell stay clear.
 for(const sign of [-1,1]){
  for(const [dx,z] of [[14,-37],[13.03,-27],[14.4,-17],[17,-9]]){
   const x=sign*dx+1.37,B=o.y(x,z),H=B+3.78
   b.beam([x,B-.29,z],[x,B+.54,z],.328,iron,8,.197)
   b.beam([x,B+.46,z],[x,H,z],.104,venetian,8,.061)
   b.beam([x,H-.536,z],[x,H,z],.13,iron,8,.212)
   b.beam([x,H,z],[x,H+.534,z],.194,0xf4cc86,6,.328)
   b.beam([x,H+.537,z],[x,H+.835,z],.446,venetian,6,.089)
   n.beam([x,H+.835,z],[x,H+1.029,z],.062,oldGold,6,.029)
   for(const k of [-1,1])for(const m of [-1,1])n.beam([x+k*.115,H,z+m*.115],[x+k*.196,H+.534,z+m*.196],.026,iron,4)
   o.solid(x,z,.292,B-.18,H+.736)
   o.mark(x,z,.63,.67,.69)
  }
  for(const j of [0,1,2]){
   const x=1.69+sign*(13.89+j*.69),z=-32+j*9.92,Y=o.y(x,z)+.539
   for(const k of [-1,1]){
    const U=z+1.24*k
    const B=o.y(x,U)
    b.box(x,(B+Y)*.5-.114,U,.74,Y-B+.162,.26,0xd8bb91)
    b.beam([x+sign*.24,B,U],[x+sign*.42,Y+.701,U],.064,venetian,7)
    b.beam([x-.33*sign,Y+.029,U],[x-.33*sign,Y+.312,U],.048,iron,6)
    b.beam([x+sign*.28,Y+.331,U],[x-.33*sign,Y+.312,U],.04,iron,6)
   }
   for(let i=0;i<4;i++)b.box(x+sign*(i-1.5)*.158,Y,z,.143,.076,3.207,0xa16545)
   for(let i=0;i<3;i++)b.box(x+sign*(.339+.037*i),Y+.347+i*.139,z,.108,.123,3.223,0x77402d)
   o.lot(x,z,.969,3.19,Y-1.27,Y+.77)
   o.mark(x,z,1.06,2.69,.63)
  }
  for(const j of [0,1,2,3]){
   const x=2+sign*(j<2?7.86:12.28),z=j<2?-38.1-3.69*j:-28.46-4.42*(j-2)
   const B=o.y(x,z),R=j<2?.61:.48
   b.beam([x,B-.149,z],[x,B+.3,z],R*.71,0xb39162,11,R*.6)
   b.beam([x,B+.3,z],[x,B+.73,z],R*.59,0xc08456,11,R)
   b.beam([x,B+.73,z],[x,B+.846,z],R*1.03,cream,11)
   b.beam([x,B+.846,z],[x,B+.858,z],R*.91,tar,11)
   for(let i=0;i<9;i++){
    const a=i*2.39,u=x+R*.593*sin(a),v=z+R*.593*cos(a)
    const h=B+.81+.24*(1+sin(i*4.361+j))
    n.beam([x,B+.76,z],[u,h,v],.034,venetian,5,.015)
    const crown=i%4===1?0xde624e:i%4===2?0xf0c575:0x43713c
    n.ell(u,h,v,.217,.188,.193,crown,5,3,a,.18)
   }
   o.solid(x,z,.566,B-.26,B+1.178)
   o.mark(x,z,.974,.947,.58)
  }
 }
}
// A pair of shaded covered walks faces the ferry. The curved lower wall
// of each garden terrace follows the real uphill grade instead of a row
// of floating masonry blocks.
export function terraceEdge(o,s,k,x,z){
 const b=o.trim,n=o.near
 const A=(i,u,h)=>{
  const X=x+s*(u+.164*i),Z=z+i
  return [X,o.y(X,Z)+h,Z]
 }
 const c=k%3?0xb7a17d:0xc4af8e
 for(const j of [-2.01,-.67,.67]){
  const e=j+1.34
  for(const t of [-1,1]){
   b.quad(A(j,t,-.51),A(e,t,-.51),A(e,t,.519),A(j,t,.519),c)
   n.quad(A(j,t+.07*t,.466),A(e,t+.07*t,.466),A(e,t+.07*t,.613),A(j,t+.07*t,.613),marble)
   n.quad(A(j,t*1.07,.612),A(e,t*1.07,.612),A(e,.8*t,.613),A(j,.8*t,.613),cream)
  }
  b.quad(A(j,-1,.519),A(j,1,.519),A(e,1,.519),A(e,-1,.519),0x554c32)
 }
 if(k===0||k===11){
  const a=k===0?-2.01:2.01
  b.quad(A(a,-1,-.31),A(a,1,-.31),A(a,1,.574),A(a,-1,.574),c)
 }
}
export function hotelGarden(o){
 const [b,n,done]=districtParts(o,'海上旅館・迎船前庭')
 entrance(o,b,n);bell(o,b,n);pavement(o,b,n)
 quayGarden77(o,b,n)
 for(const a of wharfs)if(a.id===19){
  abutment(o,a,b,n,0x6e4535)
  const Z=a.v+1.21
  for(const k of [-1,1]){
   const X=a.u+k*(a.width*.5+.248),Y=a.at(1.21)
   b.box(X,Y+.65,Z,.391,1.49,.426,cream)
   b.beam([X,Y+1.362,Z],[X,Y+2.111,Z],.168,venetian,8,.096)
   b.beam([X,Y+2.11,Z],[X,Y+2.428,Z],.196,wax,7,.26)
   b.beam([X,Y+2.428,Z],[X,Y+2.633,Z],.323,venetian,7,.083)
   o.solid(X,Z,.209,Y-.189,Y+2.63)
  }
 }
 done()
}


// Slender salt-tolerant cypresses alternate with low, windcombed olives.
// The central wood disappears behind actual leaf sprays, not a vertical
// stack of identical crowns. Preserve the original six draws per tree.
export function littoralTree(o,x,z,height,width,ordinal){
 const angle=o.r()*tau
 for(let i=0;i<5;i++)o.r()
 const r=random(100001+Math.floor(x*409.17-z*113.079)),y=o.y(x,z)
 const olive=ordinal===1||ordinal===4||ordinal===8
 const H=height*(olive?.58:.84+.14*r()),W=width*(olive?1.31:.572+.18*r())
 const X=x+(r()-.36)*1.69,Z=z+(r()-.59)*.89
 if(olive){
  o.plants.push([x>0?'Oak1':'Oak0',x,y-.214,z,W*1.15,H+.38,W,.5*r()>.25?0x637635:0x567346,angle,-.061,.104])
  o.solid(x,z,.294,y-.36,y+H*.82)
  o.mark(x,z,W*1.46,W*1.34,.69)
  return
 }
 const point=v=>[x+(X-x)*v*v,y+H*v,z+(Z-z)*v*v]
 const spread=v=>W*(.871+.119*sin(12.36*v+z))*(1-.92*v**1.7)*min(1,max(.12,(v-.064)*6.1))
 o.trim.beam([x,y-.27,z],point(.69),.171,0x665039,7,.089)
 o.trim.beam(point(.69),point(.963),.089,0x594736,5,.027)
 let prev
 const leaves=o.leaf
 for(let j=0;j<=12;j++){
  const row=[],v=.081+j*.076,p=point(v),R=spread(v)
  for(let i=0;i<8;i++){
   const a=i*PI/4+angle+sin(v*7+i)*.109,U=R*(.54+.23*r())
   row.push(leaves.pt(p[0]+U*sin(a),p[1]+.16*sin(3.69*i+z),p[2]+U*cos(a),0x254432,.73+.29*v+.11*r()))
  }
  if(prev)leaves.band(prev,row)
  prev=row
 }
 const color=[0x375a3a,0x2f563a,0x406139,0x466939,0x405e2e]
 for(let i=0;i<22;i++){
  const v=.1+i*.038+(r()-.5)*.041,a=angle+i*2.4,p=point(v),R=spread(v)
  const A=R*(.372+.19*r()),dx=A*cos(a),dz=A*sin(a)
  const s=R*.789+.141,k=min(1.67,max(.561,H*.121))*(1.13-.39*v)
  o.plants.push(['Ivy',p[0]+dx,p[1],p[2]+dz,s,k,s*.957,color[min(4,Math.floor(3.71*v+1.141*r()))],a,.15*r(),-.137])
 }
 o.solid(x,z,.249,y-.116,y+H*.91)
 o.mark(x,z,W*1.36,W*1.29,.78)
}
// Sea-facing watch chamber in the stone drum, beneath the main windows.
export function winterGallery(o,x,z,r,H){
 const b=o.trim,n=o.near,Y=H-17.317
 const P=(a,h,d=0)=>[x+(r+d)*sin(a),Y+h,z+(r+d)*cos(a)]
 for(let i=-3;i<=3;i++){
  const a=i*PI/8
  b.box(...P(a,1.18,.08),1.64,2.676,.257,cream,a)
  b.box(...P(a,1.21,.237),1.316,2.518,.118,fogged,a)
  b.box(...P(a,-.213,.311),2.113,.234,.773,marble,a)
  n.box(...P(a,1.21,.317),.084,2.519,.106,brass,a)
  n.box(...P(a,1.74,.317),1.32,.071,.106,brass,a)
  if(i===-1||i===1)continue
  for(const s of [-1,1])n.beam(P(a+s*.135,-1.13,.104),P(a+s*.135,-.243,.555),.117,0xa68761,5)
 }
 for(let i=-12;i<12;i++){
  const a=i*PI/32,q=(i+1)*PI/32
  b.beam(P(a,-.34,.68),P(q,-.34,.68),.149,0xebcca4,6)
  b.beam(P(a,2.92,.364),P(q,2.92,.364),.098,0x954330,6)
 }
}

