// Local z follows the wheel trolleys. Long eaves face the apron, the short
// trusses clear the opening and the seams shed water into the two gutters.
import { shade } from '../sculpt.mjs.js'
const oak=0x533520,board=0x976443,steel=0x514d43,oxide=0xad3920,slate=0x363c39
const span=34,half=19.84,Z=101,eave=10.28
export const crown52=X=>X===-7?17.58:16.94
export function frame52(X,s,h,w,n,spark,r){
 const peak=crown52(X),end=X+s*32.6,edge=Z+s*half
 const at=(x,t,dy=0)=>[x,peak+(eave-peak)*t+dy,Z+s*t*half]
 // Twenty-eight runs of zinc. Reuse the former swatch and board streams
 // so reclaiming the shed does not move its tool benches or parked crates.
 for(let k=0;k<28;k++){
  const x=X-span+68*k/28,dx=68/28,stain=(k+(s<0?2:0))%9===4
  const c=k%5===3?0x9aa19c:k%7===2?0x7a8586:s>0?0x77807d:0x8b9697
  for(let i=0;i<5;i++){
   const t=i*.2,u=t+.2
   const tint=stain&&i>=3?0x948374:c
   h.quad(at(x,t),at(x,u),at(x+dx,u),at(x+dx,t),tint,.875+.236*r()-.076*t)
  }
  w.beam(at(x,0,.039),at(x,1,.039),.056,stain?0x7a4f3b:0xa4afaa,4)
 }
 // Timbered end, set just behind the flying barge board.
 for(let i=0;i<78;i++){
  const a=17.82*(2*i/78-1),b=a+35.64/78
  const top=z=>[end,peak+(eave-peak)*Math.abs(z)/half,Z+z]
  h.quad([end,10.54,Z+a],[end,10.54,Z+b],top(b),top(a),shade(0xcdb692,.724+.294*r()))
  if(i%5===0)w.beam([end+s*.046,10.54,Z+a],top(a),.074,oak,4)
 }
 for(const q of [-1,1]){
  h.beam(at(X+q*span,0,-.064),at(X+q*span,1,-.064),.223,oak,5)
  w.beam(at(X+q*span,0,.039),at(X+q*span,1,.039),.143,0x9c9c8e,5)
 }
 // Tie beams at wall posts, king post and web. Lamps hang from the long
 // under-purlins rather than terminating inside the empty pitched roof.
 for(const d of [-32.38,-21.6,-10.8,0,10.8,21.6,32.38]){
  const x=X+d
  w.beam(at(x,0,-.239),at(x,.96,-.239),.237,oak,5)
  w.box(x,10.312,Z+s*8.929,.306,.356,17.911,steel)
  for(let i=0;i<4;i++){
   const t=i*.219
   if(i||s<0)w.beam([x,10.383,Z+s*half*t],at(x,t,-.27),.116,oak,5)
   w.beam([x,10.383,Z+s*half*(t+.219)],at(x,t,-.27),.106,board,4)
  }
  for(const T of [.19,.46,.738])if(d===0)w.box(...at(X,T,-.147),67.66,.21,.158,oak)
 }
 w.box(X+s*10,10.22,Z,.21,.24,35.74,steel)
 for(let j=0;j<6;j++){
  const z=84.02+6.77*j,x=X+s*10
  for(const q of [-1,1])w.beam([x,10.26,z+q*.453],[x,8.21,z],.024,steel,5)
  w.beam([x,8.06,z],[x,8.51,z],.708,slate,10,.125)
  spark.ell(x,8.037,z,.338,.172,.34,0xffd783,9,4)
 }
 // Visible underside and carved struts. Return the gutter to drains at the
 // corners; the moving door rail and the loaded truss have separate seats.
 h.box(X,10.084,edge,68.33,.366,.349,oak)
 h.beam([X-33.377,10.161,edge+s*.224],[X+33.377,10.161,edge+s*.224],.159,0x566361,8)
 for(let j=-12;j<=12;j++){
  const x=X+j*2.715
  w.beam(at(x,.882,-.176),at(x,1,-.176),.144,board,4)
  n.beam([x,10.096,edge-s*.098],[x,10.069,edge+s*.373],.042,steel,4)
 }
 if(s>0)return
 h.box(X,9.79,edge+.027,66.57,.433,.247,oxide)
 for(let j=-4;j<=4;j++){
  const x=X+j*7.91
  w.box(x,9.32,82.482,.277,2.362,.456,oak)
  w.beam([x,8.618,82.36],[x,10.12,edge+.061],.153,oak,5)
  w.beam([x,8.32,82.151],[x,8.37,81.886],.124,steel,6)
  n.box(x,9.782,edge-.142,.148,.502,.081,0x635045)
  if(j<4){
   w.box(x+3.955,9.61,edge+.047,7.891,.106,.372,j%3?0x923121:0x852819)
   w.box(x+3.955,8.31,82.474,7.889,.227,.243,j%2?oxide:0x943322)
  }
 }
}
export function ventilate52(X,s,h,w,glass,mark,rand){
 const peak=crown52(X),x=X+s*32.774
 for(let i=-3;i<=3;i++){
  const z=Z+i*1.94
  h.box(x,12.776,z,.174,2.708,1.95,oak)
  glass.box(x+s*.122,12.753,z,.085,2.314,1.773,shade(i%3?0x4d6b73:0x809696,.83+rand()*.37))
  w.box(x+s*.229,12.713,z,.125,2.448,.108,board)
 }
 w.box(x+s*.21,11.459,Z,.479,.253,13.851,board)
 w.box(x+s*.24,12.754,Z,.106,.098,13.644,steel)
 w.box(x+s*.21,14.061,Z,.273,.186,13.874,oak)
 for(const q of [-1,1]){
  const p=X+s*33.078,z=Z+q*17.559
  w.beam([p,-.29,z],[p,9,z],.131,slate,8)
  w.beam([p,9,z],[p,10.157,Z+q*20.04],.147,slate,8)
  for(let k=0;k<6;k++)w.beam([p,1.533*k+.27,z],[p,1.533*k+.391,z],.159,steel)
 }
 // Shallow louvres across the ridge. Flashing intersects the roof on both
 // faces. The ventilation boards and pitched cowl do not float over it.
 const u=X+15.57*s,length=X===-7?10.068:6.815
 h.box(u,peak+.143,Z,length,1.338,2.674,0x3d3930)
 for(let j=0;j<4;j++)w.box(u,peak+.055+.223*j,Z,length+.212,.107,2.89,j%2?0x987455:0xc29669)
 for(const q of [-1,1]){
  const a=u-length*.5-.257,b=u+length*.5+.257
  h.quad([a,peak+1.26,Z],[b,peak+1.26,Z],[b,peak+.704,Z+q*1.666],[a,peak+.704,Z+q*1.666],0x7b817c)
  h.beam([a,peak+.669,Z+q*1.638],[b,peak+.669,Z+q*1.638],.115,steel,4)
  for(const z of [-1.241,1.241])w.beam([u+q*length*.472,peak-.49,Z+z],[u+q*length*.472,peak+.881,Z+z],.143,oak,4)
 }
 mark(u,Z,length+.51,3.322,peak-.519,peak+1.262)
}
