// The ferry ticket arcade, the spring and the landing all use the same
// surveyed grades as the existing E bell and the path into the winter room.
import {batch,random,cos,sin,PI,tau,min,max} from '../sculpt.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {shoreTrade52} from './wharf52-trades.mjs.js'
import {districtParts} from './dock52-craft.mjs.js'
const ivory=0xe4c99e,grey=0x8b7863,copper=0x306456,gilt=0xb38a4c,velvet=0x9d413c
export const spring52=[9.61,-25.06,2.36]
export const bower52=[-24.41,-20.69,-14.82,-10.36]
const crownX=[-16.43,-11.95]

// A low scalloped washstand faces the quay. The stone base is sunk into
// the full grade. The jets leave each spout horizontally before falling.
function spring(o,b,n){
 const [x,z,r]=spring52,Y=o.y(x,z)+.093
 const p=(a,h,w)=>[x+w*sin(a),Y+h,z+w*cos(a)]
 const table=[[-1.44,2.27,grey],[.092,2.27,0xb9a086],[.174,2.41,ivory],[.244,2.26,0xc39c70],[.636,2.24,0xd9b88f],[.694,2.35,ivory],[.803,2.35,0xe7cbaa],[.82,1.968,ivory],[.52,1.944,grey]]
 const H=.658
 for(let i=0;i<48;i++){
  const a=i*tau/48,c=a+tau/48
  const scale=u=>.981+.041*cos(8*u)
  const rim=(A,j)=>p(A,table[j][0],table[j][1]*scale(A))
  for(let j=1;j<table.length;j++)b.quad(rim(a,j-1),rim(c,j-1),rim(c,j),rim(a,j),table[j][2],1.03+.064*sin(.478*i+2))
  b.quad(p(a,H,0),p(a,H,2.01*scale(a)),p(c,H,2.01*scale(c)),p(c,H,0),i%3?0x407677:0x50847c,.91+.119*cos(a*3))
  if(i%2===0)n.beam(rim(a,6),rim(a,7),.016,grey,4)
 }
 const shaft=[[.463,.586,grey],[.794,.658,grey],[.96,.68,ivory],[1.036,.45,0xd0ae7b],[1.415,.274,ivory],[1.61,.363,0xae885d],[1.754,.738,ivory],[1.98,.906,0xa67550],[2.03,.987,ivory],[2.119,.991,ivory],[2.167,.247,copper],[2.67,.151,copper],[2.81,.431,gilt],[2.91,.427,copper],[3.33,.054,copper]]
 for(let j=1;j<shaft.length;j++)b.beam(p(0,shaft[j-1][0],0),p(0,shaft[j][0],0),shaft[j-1][1],shaft[j][2],14,shaft[j][1],j===shaft.length-1)
 const flecks=batch(),arcs=[]
 for(let j=0;j<4;j++){
  const a=(j+.41)*PI/2
  const arc=t=>p(a,1.963+.152*t-1.471*t*t,1.075+t*.606)
  b.beam(p(a,1.85,.766),arc(0),.11,copper,7,.069)
  for(let k=0;k<11;k++){
   const A=arc(k/11),B=arc((k+1)/11)
   b.beam(A,B,.032-k*.0012,0x81b4ae,5,.031-k*.0012,false)
  }
  for(let m=0;m<9;m++){
   const A=p(a,H+.016,1.68),start=m*1.15
   const turn=k=>[A[0]+.198*cos(start+.197*k),A[1]+.005*sin(k),A[2]+.198*sin(start+.197*k)]
   n.beam(turn(0),turn(1),.013,0xbcd1bd,4)
  }
  for(let i=0;i<3;i++){
   const [X,H,Z]=arc(.29),ref=flecks.pt(X-.026,H,Z-.015,0xc8e1d6)
   flecks.pt(X+.018,H,Z+.017,0x85aba8);flecks.pt(...arc(.346),0xe1ebe2)
   flecks.idx.push(ref,ref+1,ref+2)
   arcs.push({arc,ref,offset:i/3+.18*j})
  }
 }
 const mesh=o.part(flecks,'海上旅館・噴泉落水')
 mesh.castShadow=false;mesh.frustumCulled=false
 const g=mesh.geometry.attributes.position
 o.plans.push((d,q)=>{mesh.visible=d<(q?79:51)**2})
 o.motions.push((a,t)=>{
  if(!mesh.visible)return
  for(const d of arcs){
   const u=(d.offset+1.827*t)%1
   const [x,y,z]=d.arc(u),[X,Y,Z]=d.arc(min(1,u+.056))
   g.setXYZ(d.ref,x-.026,y,z-.015);g.setXYZ(d.ref+1,x+.018,y,z+.017);g.setXYZ(d.ref+2,X,Y,Z)
  }
  g.needsUpdate=true
 })
 o.solid(x,z,r,Y-1.26,Y+.81)
 o.solid(x,z,.96,Y+.71,Y+2.19)
 o.solid(x,z,.429,Y+2.12,Y+3.39)
 o.mark(x,z,2.87,2.66,.72)
}

// A wine-red bougainvillea canopy shelters the mail cart and the existing
// bench. Independent loops over each bay leave gaps for light and views.
function pergola(o,b,n){
 const r=random(548601),c=-14.19
 const posts=bower52
 const crown=(z)=>o.y(c,z)+4.978
 for(const [j,z] of posts.entries()){
  const h=crown(z)
  for(const x of crownX){
   const Y=o.y(x,z)
   b.box(x,Y+.198,z,.528,.804,.519,grey)
   b.box(x,Y+.636,z,.581,.179,.567,ivory)
   b.beam([x,Y+.658,z],[x,h,z],.128,copper,8,.091)
   b.beam([x,h-.161,z],[x,h+.192,z],.178,gilt,6,.22)
   o.solid(x,z,.293,Y-.34,h+.27)
   o.mark(x,z,.712,.694,.49)
   const q=i=>[x+.134*cos(i*.776),Y+.662+(h-Y-.623)*(i/16),z+.136*sin(i*.776)]
   for(let i=0;i<16;i++)n.beam(q(i),q(i+1),.052,0x624227,4,.042,false)
  }
  b.box(c,h+.112,z,4.91,.203,.251,copper)
  for(const s of [-1,1])b.beam([c+s*2.24,h-1.049,z],[c+s*1.07,h+.104,z],.066,copper,5)
  if(!j)continue
  const V=posts[j-1],H=crown(V),dz=z-V
  for(let q=-3;q<=3;q++){
   const x=c+q*.646
   b.beam([x,H+.223,V],[x,h+.223,z],q%3?.07:.122,copper,4)
  }
  for(let k=0;k<11;k++){
   const u=(k+.5)/11,Y=H+u*(h-H)+.271
   const v=V+u*dz
   n.box(c,Y,v,4.68,.067,.151,k%3?0x80633d:0x5d4b36)
   for(const s of [-1,1]){
    if(r()<(s===1?.13:.36))continue
    const x=c+s*(1.997+.214*r()),w=.586+.462*r()
    o.plants.push(['Ivy',x,Y-.274,v,1.274*w,.748*w,1.417*w,0x526838,u])
    if(r()<.72){
     const X=x+s*.248
     const d=.46+.55*r()
     n.beam([X,Y,v],[X+s*.129,Y-d,v+.049],.021,0x466029,4,.011)
     for(let l=0;l<5;l++){
      const D=l*.17+.09,U=X+D*s*.129+.116*cos(l*2.37),Z=v+.143*sin(l*2.37)
      n.ell(U,Y-d*D,Z,.177-.015*l,.149,.127,r()>.31?0xc44b59:0xe69372,5,3,2.9*u)
     }
    }
   }
  }
  o.lot(c,(z+V)*.5,4.79,dz,min(H,h)-.091,max(H,h)+.53)
 }
}

// A tiled ferry shelter rises directly from four pairs of deck piles; the
// open half of the original pier remains free for landings and gulls.
function landing(o,b,n){
 const pier=wharfs.find(q=>q.id===19&&q.u>0)
 const x=pier.u,t0=5.2,span=12.6,z=pier.v+t0,Z=z+span,h=pier.at(t0)+4.42
 for(const s of [-1,1]){
  const U=x+s*(pier.width*.5-.28)
  for(let i=0;i<4;i++){
   const v=z+4.2*i,y=pier.at(t0+4.2*i)
   b.beam([U,y+.81,v],[U,h,v],.17,copper,7,.129)
   b.beam([U,y+.91,v],[U,y+1.11,v],.226,ivory,8)
   b.beam([U,h-1.34,v],[U-s*1.09,h,v],.076,copper,5)
   o.solid(U,v,.171,y+.779,h+.142)
   if(s>0)b.box(x,h-.06,v,6.03,.16,.163,grey)
  }
  b.box(U,h-.043,(z+Z)*.5,.237,.26,span+.72,copper)
  const slope=(u,v)=>[x+s*u,h+1.76-u*.463,v]
  o.main.quad(slope(0,z-.611),slope(3.628,z-.611),slope(3.628,Z+.611),slope(0,Z+.611),s>0?0xa94336:0xb25a42)
  for(let j=0;j<=21;j++){
   const v=z-.61+j*(span+1.22)/21
   b.beam(slope(0,v),slope(3.628,v),.059,0xc96d4d,5)
   n.box(x+s*3.61,h-.111,v,.099,.381,.656,j%4<2?ivory:velvet)
  }
  for(const v of [z-.58,Z+.58]){
   b.beam(slope(0,v),slope(3.671,v),.142,copper,5)
   for(let j=1;j<5;j++)b.beam([x+s*.61*j,h,v],slope(.61*j,v),.064,ivory,5)
  }
 }
 b.beam([x,h+1.81,z-.86],[x,h+1.81,Z+.82],.164,velvet,7)
 o.lot(x,(z+Z)*.5,7.37,span+1.26,h-.32,h+1.97)
}

// Distinct facets break up the old repeat of the cut-lawn edge. Buttressed
// arcs step down to salt-stained stone without entering either pier lane.
function revetment(o,b,n){
 for(const [a,start,end] of [[-1,27,38.76],[1,25.95,37.73],[1,50.71,61.29],[-1,55.14,69.7]]){
  const sweep=t=>{
   const u=a*(start+(end-start)*t)
   let L=19,R=56
   for(let j=0;j<11;j++){const z=(L+R)*.5;if(o.y(u,z)>2.32)L=z;else R=z}
   const v=L-1.43+1.21*sin(PI*t)
   return [u,v,o.y(u,v)]
  }
  for(let i=0;i<6;i++){
   const A=sweep(i/6),C=sweep((i+1)/6)
   const point=(x,h,d)=>[x[0],h,x[1]+d]
   const h=max(A[2],C[2])+.52
   const u=(A[0]+C[0])*.5,v=(A[1]+C[1])*.5
   const len=Math.hypot(A[0]-C[0],A[1]-C[1]),theta=Math.atan2(C[1]-A[1],C[0]-A[0])
   for(const [bottom,top,d,col] of [[-2,.5,.5,0x625d47],[.5,h-.183,.4,grey],[h-.183,h,.41,ivory]]){
    o.main.quad(point(A,bottom,d),point(C,bottom,d),point(C,top,d),point(A,top,d),col,i%3?.97:.89)
   }
   b.box(u,(h-2)*.5-.121,v-.146,len+.081,h+1.981,.88,grey,-theta)
   b.box(u,h-.059,v,len+.087,.18,1.069,ivory,-theta)
   o.lot(u,v,len+.168,1.171,-2,h+.06,theta)
   b.beam(point(A,-2,.39),point(A,h+.06,.39),.263,grey,6)
   for(let j=1;j<=4;j++)n.beam(point(A,.6+j*(h-.8)*.2,.411),point(C,.6+j*(h-.8)*.2,.411),.021,0x574d41,4)
  }
 }
}
export function innTerrace52(o){
 const [b,n,done]=districtParts(o,'海上旅館・渡船與花架',o.mat.rock)
 shoreTrade52(o,b,n)
 spring(o,b,n)
 landing(o,b,n)
 pergola(o,b,n)
 revetment(o,b,n)
 done()
}

