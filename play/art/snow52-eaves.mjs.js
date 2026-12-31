// Snow is built on the actual two pitches. A lee edge thickens and
// curls over the gutter while the warm faces above the stacks thaw.
import {shade} from '../sculpt.mjs.js'
import {monitorBays52} from './snow52-plots.mjs.js'
const {sin,cos,max,min,abs,PI}=Math
const coalTile=[0x5a4641,0x48565a,0x583a34]
const frame=0x4b342b,steel=0x39464c,zinc=0x6c8289,slate=0x424649,cap=0xe1e7eb
function coat({P,detail:b,solid,roof,wood,r,house:q},s){
 const {sign,coal,x,z,w,half,d,face,high,eave,i,variant}=q
 const shadeTile=coal?coalTile[variant]:sign>0?0x344f54:0x4f453f
 const W=half+(coal?.694:.927),A=face+(coal?.638:.937)
 const ice=coal?0xc4d1d7:0xd2e3ef
 const height=t=>high+(eave-high)*t
 const G=(u,t,y=0)=>P(u,height(t)+y,s*A*t)
 solid.quad(G(-W,0),G(W,0),G(W,1),G(-W,1),shadeTile)
 solid.quad(G(-W,1),G(W,1),G(W,1,-.211),G(-W,1,-.211),frame)
 solid.quad(G(-W,1,-.196),G(W,1,-.196),G(W,0,-.227),G(-W,0,-.227),wood)
 for(const k of [-1,1]){
  solid.beam(G(W*k,0),G(W*k,1),.152,frame,5)
  b.beam(G(W*k,.012,.041),G(W*k,1.036,.071),.065,zinc,5)
 }
 const flue=(sign>0?.311:-.307)*w
 let prev
 const count=coal?19:26
 for(let j=0;j<=count;j++){
  const t=j/count,cut=.749+.145*cos(j*2.197+x)
  const u=(2*t-1)*(W-.061),shade0=sin(u*.771+z*.391),shade1=cos(j*2.113+x)
  const load=(coal?.132:.366)+.046*shade0+.023*shade1+(s>0?.045:0)
  const melt=coal?.165+.159*sin(4*t+z)+.047*shade1:0
  const start=coal?max(0,melt):0
  const end=coal?.92+.064*shade0+.026*shade1+(i%2?.011:-.027):1.03+.01*shade0+.011*shade1
  const row=[]
  for(const f of [0,.117,.32,.59,.82,.943,.997,1.011]){
   const v=min(f,1)
   const a=start+v*(end-start)
   const bare=coal?(.56+.44*min(1,min(v*6,(1-v)*7))):1
   const warm=s<0?.678*max(0,1-abs(u-flue)*.647)*max(0,1-abs(a-.417)*3.51):0
   const h=(load+.037*sin(a*15+t*7)+.027*sin(a*26-t*16))*bare*(1-warm)
   const y=f>1?-.038:f>.97?h*.731:max(.018,h)
   const colour=f>1?0x8199a7:f>.936?ice:cap
   row.push(roof.pt(...G(u,a,y),colour,(f>1?.791:.994)+.073*shade0+.031*shade1))
  }
  if(prev)roof.band(prev,row,false)
  prev=row
  // Slate seams disappearing under a cornice. Cross-ties and gutters
  // leave shadows at the eave. Only recurrent melt channels grow ice.
  if(coal&&j%3===0)b.beam(G(u,0,.048),G(u,1,.081),.04,slate,4,.05,false)
  if(j%2===0){
   b.beam(G(u,.727,-.227),G(u,1.047,-.277),.091,frame,4)
   b.beam(G(u,.36,.046),G(u,1.028,.044),.034,steel,4,.034,false)
  }
  if(cut>.763&&j>0&&j<count){
   for(let k=0;k<(coal?1:3);k++){
    const v=u+.217*k,l=(coal?.17:.227)+(coal?.201:.623)*r()
    // Ice narrows to one point. The root sits inside the rolled snow lip.
    const radius=.044+.038*r(),tip=b.pt(...G(v+.027,1.015,-l),0xc8e5e9),ring=[]
    for(let j=0;j<5;j++){
     const a=2*PI*j/5
     ring.push(b.pt(...G(v+radius*cos(a),1.01+radius*sin(a)/A,-.047),0xabced4,.76+.18*cos(a)))
    }
    for(let j=0;j<5;j++)b.idx.push(ring[j],ring[(j+1)%5],tip)
   }
  }
 }
 b.beam(G(-W,1.021,-.138),G(W,1.021,-.138),.133,steel,7)
}
function chimney({P,block,solid,detail,house}){
 const {sign,w,d,high,eave}=house,u=(sign>0?.311:-.307)*w,v=-.233*d
 const col=sign>0?0x884332:0x6e4032
 block(solid,u,.5*(eave+high+.81),v,.913,high-eave+1.46,.93,col)
 for(let j=0;j<6;j++)block(detail,u,high-.77+.291*j,v,.953,.086,.976,j%2?0x763e2a:0x9a6343)
 block(solid,u,high+.791,v,1.133,.254,1.124,frame)
 for(const k of [-1,1]){
  detail.beam(P(u+k*.26,high+.876,v),P(u+k*.26,high+1.342,v),.181,0x8b543a,8,.144)
  detail.beam(P(u+k*.26,high+1.343,v),P(u+k*.26,high+1.439,v),.189,0x654a3c,8)
  detail.beam(P(u+k*.26,high+1.441,v),P(u+k*.26,high+1.445,v),.132,0x272628,8)
 }
}
function monitor({house,P,block,solid,detail,glass,roof}){
 const {variant,high,sign}=house
 const [u,w,h]=monitorBays52[variant]
 block(solid,u,high-.417,0,w*2.078,h+1.394,2.137,frame)
 for(const s of [-1,1]){
  block(glass,u,high+.057,1.078*s,w*1.978,h*.677,.055,variant===2?0x3b5456:0xcb985d)
  for(let i=-4;i<=4;i++)block(detail,u+i*w*.247,high+.079,1.111*s,.095,h*.769,.081,steel)
  const point=(k,v,y=0)=>P(u+k*(w+.321),high+h*(.944-.449*v)+y,1.338*s*v)
  solid.quad(point(-1,0),point(1,0),point(1,1),point(-1,1),steel)
  detail.beam(point(-1,1),point(1,1),.087,steel,5)
  if(sign*s>0){
   roof.quad(point(-1,.073,.041),point(1,.17,.083),point(1,.98,.085),point(-1,.97,.116),0xb2bdc4)
  }
 }
}
function dormer({house:q,P,solid,detail,roof,block,glass}){
 const {face,eave,high,sign}=q
 const w=sign>0?2.767:2.447,h=high+.089,tip=face+1.521
 const level=t=>h-t*2.662
 const t=tip-.179,sill=h-4.234
 const A=(k,u,y=0)=>P(k*w*u,level(u)+y,tip)
 const tint=sign>0?0x843d30:0x3e5751
 solid.quad(P(-w,sill,t),P(w,sill,t),P(w,h-2.65,t),P(-w,h-2.65,t),tint)
 solid.quad(P(-w,h-2.68,t),P(w,h-2.68,t),P(0,h+.03,t),P(0,h+.03,t),tint)
 block(solid,0,sill-.144,face+.696,2*w+.13,.332,1.48,frame)
 for(const k of [-1,1]){
  solid.quad(P(k*w,sill,t),P(k*w,h-2.64,t),P(k*w,h-2.64,2.551),P(k*w,sill,2.551),tint)
  solid.quad(A(k,0),A(k,1.127),P(k*w*1.127,level(1.127),1.917),P(0,h,.44),slate)
  detail.beam(A(k,0),A(k,1.17),.139,frame,5)
  detail.beam(A(k,.109,-.393),P(k*w*.937,sill+.317,tip),.091,woodgrain,5)
  let prior
  for(let i=0;i<=11;i++){
   const t=i/11,run=1.137*t,d=tip+.096*sin(3.11+11*t)+.018*cos(31*t)
   const row=[]
   for(const [v,y,g] of [[1.56,.123,1],[4.93,.296,1.07],[d-.26,.359,.999],[d+.077,.309,.997],[d+.079,-.024,.726]]){
    row.push(roof.pt(...P(k*w*run,level(run)+y+.048*sin(3*t+v),v),0xdadae1,g))
   }
   if(prior)roof.band(prior,row,false)
   prior=row
  }
  block(glass,k*.573,h-2.686,tip-.122,1.037,1.822,.073,k*sign>0?0xe8b476:0x29404a)
  for(const m of [-1,0,1])block(detail,k*.573,h-2.686+m*.793,tip-.017,1.148,.094,.121,frame)
  for(const m of [0,1])block(detail,k*m*1.131,h-2.686,tip+.022,.101,2.067,.131,frame)
 }
 block(solid,0,h-3.704,tip+.113,2.637,.221,.674,frame)
 block(roof,0,h-3.57,tip+.095,2.621,.116,.683,cap)
 block(solid,0,h-.691,tip+.016,.186,1.283,.174,frame)
}
const woodgrain=0x8f684d
export function highEaves52(ctx){
 const {solid,house:q,P,block,detail,wood}=ctx
 const {face,half,high,eave,coal}=q
 for(const k of [-1,1]){
  coat(ctx,k)
  for(const s of [-1,1]){
   solid.quad(P(k*half,eave-.117,0),P(k*half,eave-.116,s*face),P(k*half,high,0),P(k*half,high,0),shade(wood,.863))
   solid.beam(P(k*(half+.073),high-.191,0),P(k*(half+.073),eave-.119,s*face),.137,frame,5)
   detail.beam(P(k*(half+.11),eave-.1,s*face*.616),P(k*(half+.11),high-.453,0),.084,woodgrain,4)
  }
  block(solid,k*half,eave+(high-eave)*.471,0,.321,(high-eave)*.989,.274,frame)
  block(solid,k*half,eave,-.011,.31,.283,face*2,frame)
 }
 block(solid,0,high-.12,0,2*(half+.796),.331,.373,steel)
 chimney(ctx)
 if(coal)monitor(ctx)
 else dormer(ctx)
}
