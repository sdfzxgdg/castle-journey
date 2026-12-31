// West slope. The long factory uses the exact four corners of the
// existing winding house. Its exposed stone foundation becomes a crusher
// and the upper story gains the framing and gallery that support it.
import {yard,oak,iron,ash,tin,brass,tar,clay} from './ore52-kit.mjs.js'
import {west} from '../ore-topology.mjs.js'
import {tau} from '../sculpt.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {person} from '../people.mjs.js'
const {cos,sin,hypot,min,max,abs,PI}=Math
const shale=[0x6e6562,0x554f54,0x8c7864,0x68605c,0x746552],coal=[0x4c4540,0x383331,0x50433c]
function crusher(ctx){
 const {wood:w,works:b,trim:t,stone:d,lit,ground:H,pick,box,r,lamp}=ctx
 const a=-.28,s=sin(a),c=cos(a),P=(u,y,v)=>[-48+c*u+s*v,y,-9-s*u+c*v]
 const field=(u,v)=>{const [x,,z]=P(u,0,v);return H(x,z)}
 const cube=(q,u,y,v,l,h,k,col)=>q.box(...P(u,y,v),l,h,k,col,a)
 const hold=(u,v,l,k,h,top)=>{const [x,,z]=P(u,0,v);box(x,z,l,k,h,top,a)}
 const brace=(u,y,v,U,Y,V,r,c=oak)=>w.beam(P(u,y,v),P(U,Y,V),r,c,5)
 const grade=[[-15.5,-8.5],[-15.5,8.5],[15.5,8.5],[15.5,-8.5],[0,0]].map(p=>field(...p))
 const low=min(...grade)-1,f=max(...grade)+.35
 hold(0,0,31.25,17.25,low,f)
 // Projecting piers, rough quoins, iron tie rods and a vent gallery. The
 // windows on the gable are glazed individually, not scaled wall texture.
 for(let k=0;k<=4;k++){
  const v=-8.144+4.072*k,h=field(17.11,v)-1.21
  cube(d,16.173,(h+f)/2,v,1.21,f-h,.911,0x5f5247)
  cube(d,16.274,h+2.67,v,1.722,7.146,1.337,0x675549)
  for(let y=f-.713;y>h;y-=1.086)cube(d,16.227,y,v,1.274,.978,.993,pick(shale))
  cube(b,16.498,f-.297,v,2.019,.522,1.477,iron)
  cube(w,15.687,f+3.53,v,.24,7.11,.226,tar)
  for(let y of [f-7.773,f-.788,f+3.49,f+6.95])cube(b,15.792,y,v,.356,.376,1.017,iron)
  brace(15.816,f+7.05,v,15.816,f+13.511-abs(v)*.741,v,.111,tar)
  if(k===4)continue
  const u=v+2.036
  const bottom=max(h+1.774,f-17.331)
  cube(w,15.698,(bottom+f)/2,u,.097,f-bottom,3.283,0x3e2d24)
  for(let h0=bottom+.32;h0<f-6.62;h0+=.668){
   cube(w,15.813,h0,u,.176,.614,3.155,h0-bottom<1?tar:0x694333)
   cube(t,15.951,h0-.237,u,.164,.057,3.136,ash)
  }
  cube(b,15.974,f-5.286,u,.212,2.74,2.872,0x152424)
  for(let i=-5;i<=5;i++)cube(b,16.293,f-5.264+i*.221,u,.425,.092,2.869,0x705246)
  cube(b,16.53,f-3.511,u,1.721,.189,3.493,tin)
  // The hopper flares from the ore gate to the suspended transfer bin.
  const bottomY=f-13.244
  for(const q of [-1,1]){
   b.quad(P(15.929,f-8.71,u+q*1.377),P(17.104,f-8.71,u+q*1.377),P(18.329,bottomY,u+q*.511),P(17.341,bottomY,u+q*.511),iron)
   brace(16.592,f-8.883,u+q*1.37,18.33,bottomY,u+q*.516,.091,0x854522)
  }
  b.quad(P(17.104,f-8.71,u-1.377),P(17.104,f-8.71,u+1.377),P(18.329,bottomY,u+.511),P(18.329,bottomY,u-.511),0xa35332)
  cube(b,17.943,bottomY,u,1.51,.388,1.527,ash)
  for(let j=0;j<2;j++){
   const y=f+3.6*j+1.931
   cube(w,15.621,y,u,.177,2.411,2.004,0x503423)
   cube(j===k%2?lit:b,15.722,y,u,.049,2.067,1.716,j===k%2?0xffc86a:0x354348)
   cube(w,15.893,y-1.139,u,.748,.194,2.416,0x554536)
   cube(b,15.842,y,u,.137,.092,1.826,tar)
   cube(b,15.842,y,u,.129,2.261,.118,tar)
  }
 }
 hold(16.22,0,1.246,17.125,low-4,f)
 hold(17.52,0,2.321,16.316,f-13.57,f-8.668)
 // Continuous masonry on the downhill front with timber flying braces.
 for(let j=0;j<8;j++){
  const u=-13.5625+j*3.875,z=9.064,v=field(u,z)-.93
  if(v>f-.63)continue
  cube(d,u,(v+f)/2,z,1.078,f-v,.989,0x574939)
  for(let h=f-1.422;h>v+1;h-=3.323){
   cube(w,u,h,z,3.897,.19,1.248,0x4c3b2b)
   brace(u-1.861,h-2.736,9.047,u+1.867,h,9.047,.153,tar)
  }
 }
 hold(0,9.069,30.64,1.167,low-5,f)
 for(let h of [f-8.09,f+.038]){
  cube(w,17.186,h-.213,0,2.802,.388,18.687,oak)
  for(let j=0;j<=12;j++){
   const v=-8.91+j*1.485
   brace(16.047,h-2.271,v,18.413,h-.335,v,.133,tar)
   cube(b,18.441,h+.596,v,.092,1.264,.091,iron)
  }
  for(let v of [.32,1.156])cube(b,18.432,h+v,0,.106,.084,18.012,v>1?clay:iron)
  hold(17.25,0,2.819,18.303,h-.366,h+1.25)
  lamp(...P(18.31,h+1.397,-8.939),1.66)
 }
 // Gable fan, ridgeline, rain gutters and a louvred monitor roof.
 for(const side of [-1,1]){
  brace(16.172,f+13.681,0,16.172,f+7.171,side*8.931,.211,0x443b2e)
  brace(16.179,f+7.215,0,16.179,f+10.38,side*4.139,.174,tar)
  brace(-16.19,f+7.271,side*9.11,16.19,f+7.271,side*9.11,.142,iron)
  for(let j=0;j<9;j++){
   const q=-15.477+3.868*j
   brace(q,f+13.763,0,q,f+7.155,9.113*side,.094,tin)
  }
  for(let j=0;j<3;j++)cube(b,0,f+13.2+j*.317,1.87*side,17.115,.167,.264,iron)
  b.quad(P(-9.143,f+14.917,0),P(9.143,f+14.917,0),P(9.143,f+14.153,side*2.263),P(-9.143,f+14.153,side*2.263),0x3f514b)
 }
 cube(b,0,f+13.317,0,16.993,1.753,3.543,0x394041)
 hold(0,0,17.58,4.23,f+12.837,f+14.94)
 // The measured roof returns 60 cm beyond each end wall. Set the
 // gable fan into that outer face instead of burying it inside the loft.
 cube(w,16.14,f+7.241,0,.373,.314,17.985,tar)
 cube(b,16.135,f+9.572,0,.113,2.761,3.693,0x242c29)
 cube(w,16.244,f+8.207,0,.504,.222,4.231,oak)
 cube(w,16.242,f+10.947,0,.368,.229,4.105,tar)
 cube(w,16.199,f+12.315,0,.238,2.587,.277,tar)
 for(const s of [-1,1]){
  cube(w,16.221,f+9.559,s*1.846,.227,2.617,.228,tar)
  brace(16.147,f+7.315,s*7.751,16.142,f+9.873,s*2.743,.138,oak)
 }
 for(let k=0;k<7;k++){
  const h=f+8.432+k*.354
  const edge=(v,outer)=>P(16.188+.344*outer,h-.149*outer,v)
  b.quad(edge(-1.748,0),edge(-1.748,1),edge(1.748,1),edge(1.748,0),0x906142)
  cube(b,16.517,h-.151,0,.062,.094,3.5,0x64412e)
 }
 cube(b,16.521,f+9.662,0,.121,2.672,.136,iron)
}
// The shuttered adit is built against the uphill rock. Twin rails, a
// chocked tub and the downhill drainage channel reach the foot of the lift.
function drift(ctx){
 const {works:b,wood,trim,stone:d,lit,lamp,ground:H,box,shard,pick,r}=ctx
 const x=16.46,z=-28.731,y=max(H(x,z),355.813),w=2.379,pring=y+2.213
 const curve=(i,r,d)=>[x+r*cos(i*PI/18),pring+r*sin(i*PI/18),z+d]
 for(let i=0;i<18;i++){
  const width=3.378+(i%3?.027:.27),tone=i===9?0xac997d:pick(shale)
  d.quad(curve(i,w,.31),curve(i+1,w,.31),curve(i+1,width,.217),curve(i,width,.217),tone)
  d.quad(curve(i,w,.31),curve(i+1,w,.31),curve(i+1,w,-4.34),curve(i,w,-4.34),0x433c34,.63)
  d.quad(curve(i,width,.221),curve(i+1,width,.221),curve(i+1,width,-5.84),curve(i,width,-5.84),tone)
  b.quad(curve(i,w,-2.77),curve(i+1,w,-2.77),[x,pring,z-2.77],[x,pring,z-2.77],0x221e19)
  if(i%2===0)d.beam(curve(i,w,.339),curve(i,width,.275),.046,0x473831,5)
 }
 for(const s of [-1,1]){
  const u=x+s*2.972
  for(let k=0;k<6;k++)d.box(u,pring-.269-k*.51,z-2.536,1.173,.482,5.651,pick(shale))
  d.box(u,pring-.033,z-.78,1.52,.224,2.619,0x99836b)
  b.box(u,pring+.074,z+.699,.418,.38,.762,iron)
  lamp(u,pring-.121,z+1.21,1.57)
  box(u,z-2.28,1.236,5.229,y-1.39,pring)
 }
 box(x,z-1.922,6.811,4.603,pring+1.306,pring+3.587)
 box(x,z-1.363,4.86,.285,y-.95,pring+1.438)
 b.box(x,pring-1.43,z-2.86,4.79,2.918,.271,0x211f1a)
 for(let i=-6;i<=6;i++){
  const u=x+i*.341,top=pring+Math.sqrt(w*w-(i*.341)**2)
  b.beam([u,H(u,z-1.37)-.198,z-1.371],[u,top,z-1.371],.051,iron,7)
 }
 for(let k=0;k<2;k++)b.box(x,y+1.16+1.56*k,z-1.318,4.773,.154,.212,0x5c493c)
 // Lift every sleeper from the exact face beneath the two rail seats.
 const railY=z=>max(H(x-.74,z),H(x+.74,z))+.153
 let last
 for(let j=0;j<=22;j++){
  const v=z-1.319+j*.694,g=railY(v)
  wood.box(x,g-.107,v,2.577,.181,.213,j%3?0x664633:oak)
  for(let s of [-1,1]){
   const u=x+s*.766
   if(last)b.beam([u,last.g,last.v],[u,g,v],.076,iron,5)
   trim.box(u,g-.021,v,.286,.061,.162,0xa5714a)
   if(j%2===0){
    const u2=x+s*(1.822+1.07*r())
    shard(u2,v,.295,H(u2,v)>355.6?.227:.173,.326,.34*r(),pick(shale))
   }
  }
  last={v,g}
 }
 const v=-18.524,y0=railY(v)+.327
 for(let s of [-1,1])for(let k of [-1,1]){
  const u=x+.76*s,W=v+k*.863
  b.beam([u-.154,y0,W],[u+.154,y0,W],.329,iron,14)
  b.beam([u-.186,y0,W],[u+.183,y0,W],.146,clay,10)
 }
 wood.box(x,y0+.31,v,2.06,.226,2.88,tar)
 for(let s of [-1,1]){
  b.quad([x+.81*s,y0+.34,v-1.25],[x+.81*s,y0+.34,v+1.25],[x+1.096*s,y0+1.61,v+1.571],[x+1.096*s,y0+1.61,v-1.571],0x75412d)
  b.quad([x-.81,y0+.34,v-1.25*s],[x+.81,y0+.34,v-1.25*s],[x+1.096,y0+1.61,v-1.571*s],[x-1.096,y0+1.61,v-1.571*s],0x915438)
  for(let k of [-1,0,1])b.beam([x+.81*s,y0+.331,v+k*1.231],[x+1.1*s,y0+1.627,v+k*1.584],.071,iron,5)
  b.box(x+1.1*s,y0+1.61,v,.133,.102,3.208,iron)
  b.box(x,y0+1.61,v+1.561*s,2.279,.102,.133,iron)
 }
 b.box(x,y0+1.531,v,1.994,.088,2.947,ash)
 for(let j=0;j<31;j++)d.ell(x+r()*1.59-.795,y0+1.59+.286*r(),v+r()*2.529-1.263,.307,.202,.313,pick(coal),6,4,j,.206)
 box(x,v,2.23,3.21,y0-.441,y0+1.911)
}
function shed(ctx,root){
 const {works:b,wood:w,stone:d,ground:H,lit,lamp,post,trim,box}=ctx
 const X=-13.07,Z=-14.93,Y=H(X,Z),S=3.71
 // The exposed corner faces the arriving traveller. A low shed keeps
 // the staircase and its flag visible above and to the right.
 for(let s of [-1,1]){
  for(let j=-1;j<=1;j++){
   const x=X+j*S,z=Z+s*2.043,y=H(x,z)-.351
   w.box(x,(Y+3.74+y)/2,z,.243,Y+3.74-y,.273,0x513222)
   d.box(x,y+.257,z,.51,1.31,.49,0x695d50)
   post(x,z,.253,y,Y+3.74)
   w.beam([x,Y+3.571,z],[x,Y+4.72,Z],.128,oak,5)
   if(j!==1)w.beam([x,Y+2.45,z],[x+1.287,Y+3.611,z],.117,oak,5)
   if(j!==-1)w.beam([x,Y+2.783,z],[x-1.056,Y+3.644,z],.131,0x685238,5)
  }
  const x=X-4.29,u=X+4.29,z=Z+2.641*s
  w.box(X,Y+3.682,Z+s*2.036,8.528,.264,.321,0x49382b)
  b.quad([x,Y+4.806,Z],[u,Y+4.806,Z],[u,Y+3.427,z],[x,Y+3.427,z],s===1?0x43575a:0x654234)
  for(let j=0;j<=13;j++)b.beam([x+.659*j,Y+4.81,Z],[x+.659*j,Y+3.456,z],.047,iron,5)
 }
 box(X,Z,8.49,5.254,Y+3.366,Y+4.87)
 for(let i=0;i<=15;i++){
  const x=X-3.49+.46*i
  w.box(x,Y+1.635,Z-2.017,.438,3.415,.147,i%3?0x725036:0x916339)
 }
 box(X,Z-2.017,7.51,.201,Y-.311,Y+3.397)
 const drum=batch()
 const ox=X-1.691,oy=Y+1.544
 for(const s of [-1,1]){
  const u=ox+s*1.351
  b.box(u,oy-.858,Z,.341,1.776,1.496,0x643d2e)
  d.box(u,H(u,Z)-.104,Z,.854,.713,2.368,0x786958)
  b.beam([u-.141,oy,Z],[u+.141,oy,Z],.37,iron,12)
  for(let j=0;j<16;j++){
   const p=(n,d)=>[1.125*s,sin(tau*n/16)*d,cos(tau*n/16)*d]
   drum.beam(p(j,1.165),p(j+1,1.165),.091,clay,6)
   if(j%2===0)drum.beam(p(j,.086),p(j,1.13),.081,iron,5)
  }
 }
 drum.beam([-1.74,0,0],[1.74,0,0],.154,brass,9)
 for(let j=0;j<19;j++)drum.beam([-1.1+j*.116,0,0],[-.991+j*.116,0,0],.759+.022*cos(7.1*j),0x373330,14)
 const pulley=drum.attach(root,new T.MeshLambertMaterial({vertexColors:true}),'索道・纜繩整備輪')
 pulley.position.set(ox,oy,Z)
 box(ox,Z,3.289,2.587,Y-.22,Y+2.856)
 for(let i=0;i<3;i++){
  b.beam([ox+.712*i,oy+.523,Z-.574],[ox+.68*i,Y+3.226,Z-.032],.034,iron,5)
  b.beam([ox+.68*i,Y+3.226,Z-.032],[ox-3.4,Y+3.187,Z+.063],.031,iron,5)
 }
 const ax=X+1.473,az=Z+.44
 w.box(ax,Y+.934,az,1.862,.185,1.07,oak)
 for(const s of [-1,1])for(const i of [-1,1])w.box(ax+i*.694,Y+.438,az+s*.384,.151,.932,.124,tar)
 for(let j=0;j<6;j++)trim.beam([ax-.531+j*.238,Y+1.08,az-.286],[ax-.474+j*.234,Y+1.08,az+.29],.053,j%2?brass:iron,7)
 box(ax,az,1.86,1.07,Y-.25,Y+1.164)
 lamp(ax,Y+2.76,az,1.17)
 w.beam([ax,Y+2.93,az],[ax,Y+4.133,az],.027,tar,4)
 const stand=az+1.067
 post(ax,stand,.291,H(ax,stand),Y+1.74)
 let master
 return (t,p,motion)=>{
  const dist=hypot(p.x-west.x-X,p.z-west.z-Z)
  pulley.visible=dist<139;pulley.rotation.x=-motion*7.7
  if(dist<57&&!master){
   master=person(T,root,false,3);master.root.position.set(ax,H(ax,stand),stand);master.root.rotation.y=PI
   master.root.name='索場・機修工'
  }
  if(master){
   master.root.visible=dist<57
   if(master.root.visible)master.animate(t,0,0,false,.556+.422*cos(t*.812))
  }
 }
}
export function windlass(root){
 const ctx=yard(root,west,'西坡選礦場')
 const {shelf,pile,crumbs,post,lamp,works:b,ground:H,stone,wood,shard,green,r,pick}=ctx
 crusher(ctx);drift(ctx)
 const wind=shed(ctx,root)
 // Fractured ledges on either side of the tunnel throat. The low bench
 // stays below the hanging tubs. None overhang the boarded path.
 shelf([-16.73,-28.52],[8.41,-28.72],[.28,-1],7.81,4.87,4,false,true)
 shelf([7.94,-28.71],[12.73,-29.09],[0,-1],8.847,3.81,4)
 shelf([12.66,-32.522],[20.76,-32.907],[0,-1],7.273,1.91,4,false,true)
 shelf([20.31,-28.184],[45.072,-23.426],[0,-1],11.574,6.261,5)
 shelf([45.06,-23.48],[79.9,-17.4],[0,-1],21.583,5.541,7,false,true)
 shelf([79.3,-17.3],[118.9,-18.84],[0,-1],22.13,13.27,9)
 shelf([-15.206,-24.639],[-7.354,-24.7],[0,-1],4.756,3.47,3)
 // A toe wall catches wash from the adit and bears on the rock at the
 // base of the exposed snow cut, clear of the drop and turning space.
 for(let j=0;j<12;j++){
  const x=-6.167+j*1.443,z=-25.297-.041*x,y=H(x,z),h=356.42+.141*cos(.52*x)
  const n=max(2,Math.ceil((h-y+.17)/.476))
  const foot=min(...[-.718,.718].flatMap(u=>[-.703,.703].map(v=>H(x+u,z+v))))-.317
  stone.box(x,(foot+y)/2,z,1.458,y-foot+.177,1.113,0x50453b,.041)
  const d=(max(h,y+.713)-y+.191)/n
  for(let i=0;i<n;i++){
   stone.box(x,y-.24+(i+.5)*d,z-i*.086,1.413,d-.013,1.154,pick(shale),.041)
  }
  stone.box(x,y-.232+n*d,z-n*.086,1.439,.164,1.257,0x8e7863,.041)
  ctx.box(x,z-n*.039,1.414,1.214,min(foot,y-.273),y-.147+n*d,.041)
  if(j%3===1){
   wood.beam([x,y-.177,z+.598],[x,y+.281+n*d,z-.014],.121,0x633e28,6)
   b.beam([x,y-.084+n*d,z-.069],[x,y+.097+n*d,z-.086],.172,iron)
  }
  if(j!==11)wood.beam([x,y-.041+n*d,z-.21],[x+1.443,y-.041+n*d,z-.277],.119,tar,6)
 }
 // Broken bed on the seaward side, well under the upper deck.
 shelf([-82.67,-28.14],[-52.37,-29.6],[0,1],7.07,2.992,3)
 shelf([-51.78,-29.6],[-34.14,-31.191],[0,1],7.18,3.814,4)
 for(const [x,z,size] of [[-7,-26.43,1.887],[11,-26.5,1.53],[22.18,-25,1.914],[24.3,-20.8,2.571],[30.05,-23.6,2.213],[46,-17.71,3.638],[57,-16.42,3.69],[72,-15.46,4.237]]){
  pile(x,z,size,1.51,25,shale)
  for(let i=0;i<5;i++){
   const q=x+r()*size,v=z+r()*size,h=H(q,v)
   for(let j=0;j<4;j++){
    const a=j*2.4+i,w=.5+.51*r()
    green.beam([q,h-.219,v],[q+cos(a)*w,h+.45*w,v+sin(a)*w],.076,0x594739,5,.022)
    green.ell(q+cos(a)*w*.87,h+.51*w,v+sin(a)*w*.87,.392,.27,.453,j%2?0x545739:0x798054,6,4,a,.18)
   }
  }
 }
 // A sluiced, stone-lined path sets the walking line apart from the
 // gravel apron and brings the eye to the flag, not to a painted arrow.
 let last
 for(let i=0;i<=22;i++){
  const z=-9.667-i*.492,x=.54+1.263*sin(i*.086)
  const pt=(a,h=0)=>[x+a,H(x+a,z)+h,z]
  if(last){
   const A=last[0],B=last[1],C=pt(.43,.009),D=pt(0,.009)
   b.quad(A,B,C,D,0x393633)
   for(let s of [0,1]){
    const a=s*.43,edge=last[s]
    stone.beam(edge,pt(a,.008),.069,i%3?0x685549:0x796751,4)
   }
   for(let c of [0,.22]){
    const q=(a,d)=>[x+a,H(x+a,z+c)+d,z+c]
    b.beam(q(-.037,.023),q(.469,.023),.027,iron,5)
   }
  }
  last=[pt(0,.009),pt(.43,.009)]
 }
 for(let i of [0,22]){
  const x=.723+1.263*sin(i*.086),z=-9.667-i*.492
  stone.box(x,H(x,z)+.006,z,.647,.119,.224,0x6c5c51)
 }
 for(let [x,z,h] of [[7.63,-22.87,2.93],[-6.17,-16.34,2.61]]){
  const y=H(x,z)
  b.beam([x,y-.4,z],[x,y+h,z],.121,iron,7)
  b.beam([x,y+h,z],[x-.717,y+h,z],.078,clay,7)
  b.beam([x,y+h-.49,z],[x-.559,y+h,z],.046,clay,6)
  post(x,z,.171,y-.41,y+h+.13)
  lamp(x-.64,y+h-.158,z,1.121)
 }
 crumbs([[2.7,-6],[4.067,-13.61],[5.113,-22.171]],1.45,3.196,shale,6)
 crumbs([[.4,-8.4],[-7.3,-12.42],[-16,-11.08]],1.313,2.421,coal,4)
 const trim=ctx.finish()
 return (t,p,motion)=>{trim(p);wind(t,p,motion)}
}
