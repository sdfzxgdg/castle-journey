// Contiguous hillside farms. Shells and their parcels share a single
// survey; both faces of the shearing house are genuinely open.
import * as T from '../vendor/three.module.min.js'
import {height,parcel,waterY,collision,block} from '../atlas.mjs.js'
import {batch,random,cos,sin,tau,max,min,abs,hypot,shade} from '../sculpt.mjs.js'
import {cots,lane,atCot,holdTrail,refuge} from './homestead.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {separateBeds} from '../bed-bounds52.mjs.js'
import {plantation} from './canopy.mjs.js'
import {eglantine,outcrop} from './karst.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {wireWheel} from './wool.mjs.js'
const {floor,ceil}=Math
const heart=0x4c362a,pale=0xdab881,wood=0x795038,oak=0x905b39,ivory=0xede2b9,iron=0x414341,amber=0xf6ae53
// Fixed shell of the lakeside mill in places.mjs. Its sails turn at z=7
// in mill units. Keep the walk-round and every brace inside that sweep.
// Reuse the farm batches, including their near-only joinery and panes.
function millHouse(frame,rock,close,windows){
 const angle=-1.91,k=1.23,y=height(1603,6586)
 const point=(a,r,h,u=0)=>[1603+k*(r*sin(a)+u*cos(a)),y+k*h,6586+k*(r*cos(a)-u*sin(a))]
 const board=(b,a,r,h,u,w,t,d,c)=>b.box(...point(a,r,h,u),k*w,k*t,k*d,c,a)
 const radius=h=>3.5+(22-h)*2.9/(22+5/k)
 const ink=0x413328,verdigris=0x44675d
 for(let i=0;i<12;i++){
  const a=angle+i*tau/12,b=a+tau/12
  const p=(h,v,r=radius(h))=>{const A=point(a,r,h),B=point(b,r,h);return A.map((t,j)=>t+(B[j]-t)*v)}
  // Lime joints follow level courses across the incline. The stone jambs
  // below occupy the two half bays either side of the closed loading door.
  for(let row=-3;row<8;row++){
   const low=row*.49,high=low+.467,offset=row%2?.5:0
   for(let j=0;j<4;j++){
    const left=max(i===0?.46:0,(j-offset)/3)+.003,right=min(i===11?.54:1,(j+1-offset)/3)-.003
    if(right<=left)continue
    const mid=p(high,(left+right)/2)
    if(height(mid[0],mid[2])>mid[1]+.34)continue
    const stone=[0x90775d,0xa68e73,0x977f6d,0xba9b79,0xad987d][(i*7+row+3+j*3)%5]
    const q=(h,v,d)=>p(h,v,radius(h)+d)
    const A=q(low,left,.092),B=q(low,right,.092),C=q(high,right,.092),D=q(high,left,.092)
    rock.quad(A,B,C,D,stone)
    rock.quad(D,C,q(high,right,-.012),q(high,left,-.012),stone,1.09)
    for(const [r,s,u] of [[A,D,left],[B,C,right]])rock.quad(r,s,q(high,u,-.012),q(low,u,-.012),stone,.62)
   }
  }
  // Corbels and a timber gallery below the six inspection hatches.
  const rim=(r,h)=>point(a,r,h)
  frame.beam(rim(4.71,9.76),rim(5.63,12.29),.152,wood,6)
  frame.beam(rim(4.29,12.28),rim(5.77,12.28),.17,heart,6)
  frame.quad(p(12.44,0,4.41),p(12.44,1,4.41),p(12.44,1,5.76),p(12.44,0,5.76),oak)
  frame.quad(p(12.44,0,5.76),p(12.44,1,5.76),p(12.19,1,5.76),p(12.19,0,5.76),wood)
  for(const v of [0,.5])frame.beam(p(12.21,v,5.66),p(13.44,v,5.66),.078,heart)
  for(const h of [12.89,13.39])frame.beam(rim(5.66,h),point(b,5.66,h),.066,wood)
  // Clay cap with a deep fascia and standing ribs, seated under the apex.
  frame.beam(rim(4.58,22),point(b,4.58,22),.19,heart,6)
  frame.beam(rim(4.64,22.03),rim(.15,27.17),.082,0x823320,6,.04)
  frame.beam(rim(3.46,21.36),rim(4.41,21.94),.103,wood)
  // The six original black apertures sit at r=4.68. Recess the glass
  // behind real jambs and sills. Another floor looks over the pasture.
  for(const [h,r] of i%2===0?[[14.2,4.72]]:[[7.05,5.39]]){
   board(frame,a,r-.21,h,0,1.21,2.11,.43,ink)
   board(windows,a,r+.022,h,0,.91,1.77,.034,0x567579)
   for(const s of [-1,1]){
    board(frame,a,r+.064,h,s*.531,.164,2.05,.245,wood)
    board(frame,a,r+.069,h+s*.954,0,1.41,.166,.401,s<0?0xbf9a72:wood)
    if(h<10){
     board(frame,a,r-.14,h,s*.921,.466,1.861,.138,verdigris)
     for(const t of [-1,1])board(close,a,r-.055,h+.68*t,s*.865,.591,.105,.088,0x39514a)
    }
   }
   board(close,a,r+.069,h,0,.061,1.82,.084,oak)
   board(close,a,r+.067,h+.14,0,.914,.079,.074,oak)
  }
 }
 const face=(v,h,u,w,t,d,c)=>board(frame,angle,v,h,u,w,t,d,c)
 for(let j=0;j<10;j++)face(5.984,2.01,(j-4.5)*.228,.219,2.76,.096,j%3?wood:oak)
 for(const s of [-1,1]){
  face(5.81,1.87,s*1.314,.286,3.64,.711,heart)
  for(const h of [1.37,2.96])face(6.062,h,s*.775,.881,.105,.072,iron)
 }
 face(5.83,3.56,0,3.14,.304,.794,heart)
 face(5.87,3.793,0,3.38,.178,1.039,oak)
}
export function crofts(scene,soil){
 const r=random(16422),close=batch(),frame=batch(),rock=batch(),windows=batch(),lantern=batch(),slates=batch(),stalk=batch()
 const stands=[],roses=[]
 const cottage=(row,num)=>{
  const [x,z,az,W,D,H,pigment,shingles,green]=row,open=num===cots.length-1,C=cos(az),S=sin(az)
  const d=D*.5,w=W*.5,peak=H+D*(num===4?.524:.388)
  const ground=(u,v)=>height(x+C*u+S*v,z-S*u+C*v)
  const m=[ground(-w,-d),ground(w,-d),ground(-w,d),ground(w,d)]
  const y=open?refuge.y:max(...m)+.146,base=min(...m)-y-.73
  const P=(u,h,v)=>[x+C*u+S*v,y+h,z-S*u+C*v]
  const M=(b,u,h,v,l,k,F,col,a=0)=>b.box(...P(u,h,v),l,k,F,col,az+a)
  const B=(...v)=>M(frame,...v),N=(...v)=>M(close,...v),R=(...v)=>M(rock,...v)
  const beam=(A,B,t,c=wood,n=5)=>close.beam(P(...A),P(...B),t,c,n)
  const pair=[-1,1]
  const wall=(u,v,l,t,h0,h1)=>{const [X,,Z]=P(u,0,v);parcel(X,Z,l,t,y+h0,y+h1,-az)}
  soil.paint(x,z,w*1.64,d*1.52,.61)
  R(0,base/2,0,W+.25,-base,D+.31,0x82725e)
  if(open){
   for(let k=0;k<22;k++)N((k-10.5)*W/22,.004,0,W/22-.013,.029,D+.11,shade(0x7b553b,.811+r()*.34))
   wall(0,0,W+.5,D+.3,H-.232,peak+.2)
   for(let i=-4;i<=4;i++){
    const u=i*W/9
    B(u,H-.11,0,.24,.218,D-.15,heart)
    beam([u,H-.25,-d+.07],[u,peak-.28,0],.123)
    beam([u,H-.25,d-.07],[u,peak-.28,0],.123)
   }
   B(0,peak-.25,0,W,.17,.156,heart)
  }else wall(0,0,W+.31,D+.31,base,peak+.22)
  for(let sign of pair){
   // True gable with interlocking king-post and braces, a masonry
   // crosswall below and a small casement in the loft.
   const end=w*sign
   B(end,H/2,0,.284,H,D,pigment)
   if(open)wall(end,0,.322,D,base,H)
   frame.quad(P(end,H,-d),P(end,peak,0),P(end+.002*sign,peak,0),P(end,H,d),pigment)
   for(let j=-2;j<=2;j++){
    const v=j*d*.319,h=(1-abs(v/d))*(peak-H)
    B((w+.128)*sign,H+h*.5-.04,v,.146,h+.28,.16,heart)
   }
   for(const j of pair){
    B((w+.153)*sign,H*.5,j*(d-.127),.187,H,.199,wood)
    beam([sign*(w+.171),H+.07,0],[sign*(w+.171),H+.37*(peak-H),d*.555*j],.115,wood)
    for(let a=1;a<=ceil(H/3.74);a++){
     const Y=(a-1)*3.131+1.868
     N((w+.158)*sign,Y,j*d*.53,.19,1.637,1.358,0x3c2b24)
     M(windows,(w+.26)*sign,Y,j*d*.53,.042,1.417,1.138,0x556875)
     N((w+.29)*sign,Y,j*d*.53,.078,1.493,.059,pale)
     N((w+.294)*sign,Y,j*d*.53,.073,.072,1.322,pale)
     N((w+.272)*sign,Y-.88,j*d*.53,.47,.136,1.599,wood)
    }
   }
   for(const k of [.229,H-.13])B(sign*(w+.094),k,0,.328,.24,D+.3,heart)
   N(sign*(w+.218),H+1.576,0,.184,1.671,1.997,heart)
   for(let i=0;i<8;i++)N(sign*(w+.312),H+.949+i*.178,0,.237,.089,1.84,green)
   // Roof sheets with projecting tails at the corners, imperfect
   // overlapping shingle courses, ridge caps and rain gutters.
   const point=(u,t,h=0)=>P(u,peak-(peak-H+.37)*t+.084*(u/w)**2+h,sign*t*(d+.867))
   frame.quad(point(-w-.64,0),point(w+.64,0),point(w+.64,1),point(-w-.64,1),shingles)
   frame.beam(point(-w-.73,1),point(w+.73,1),.171,heart,6)
   for(let end of pair)frame.beam(point(end*(w+.667),0),point(end*(w+.667),1),.184,heart,5)
   const sheets=ceil((D*.5+.92)/.412),ribs=ceil((W+1.24)/.463)
   for(let k=0;k<sheets;k++){
    let t=k/sheets,t1=t+1/sheets
    for(let j=0;j<=ribs;j++){
     const u=j/ribs-(k%2?.5:0)/ribs
     if(u>=1)continue
     let a=(W+1.28)*(max(0,u)-.5),b=(W+1.28)*(min(1,u+1/ribs)-.5)-.012
     let col=shade(shingles,.68+r()*.57+.112*cos(.4*j+k*.19)),h1=.051+.037*r()
     slates.quad(point(a,t,.014),point(b,t,.01),point(b,t1+.009,h1),point(a,t1+.008,h1),col)
    }
   }
   for(let j=0;j<10;j++){
    const a=(j-4.5)*W/10.16
    beam([a,H-.78,d*sign],[a,H-.437,(d+.835)*sign],.093,wood,5)
   }
   // Main frontage. A protected covered opening remains 3.22m wide.
   const gap=open?1.862:0,front=sign*d
   if(open){
    for(const j of pair){
     B(j*(w+gap)*.5,1.64,front,w-gap,3.281,.262,pigment)
     wall(j*(w+gap)*.5,front,w-gap+.08,.342,base,H)
     B(j*(gap+.082),1.647,front+sign*.117,.232,3.31,.26,wood)
     B(j*(gap+.966),1.59,front+sign*.285,1.718,3.05,.214,green)
     for(const k of [.54,2.62])N(j*(gap+.966),k,front+sign*.433,1.665,.136,.131,heart)
     beam([j*(gap+.156),.275,front+sign*.45],[j*(gap+1.714),2.829,front+sign*.45],.071,heart)
     wall(j*(gap+.99),front+sign*.311,1.78,.39,-.3,3.21)
    }
    B(0,(3.28+H)*.5,front,W,H-3.26,.284,pigment)
    wall(0,front,2*gap,.29,3.235,H)
   }else B(0,H*.5,front,W,H,.224,pigment)
   for(const k of [.157,H-.132,...(H>5?[3.24]:[])]){
    if(open&&k<1)continue
    B(0,k,front,W+.43,.2,.412,wood)
   }
   if(!open){
    B(0,1.392,front+.147*sign,2.014,2.841,.192,heart)
    N(0,1.289,front+.266*sign,1.657,2.545,.113,green)
    for(let j=-3;j<=3;j++)N(j*.225,1.293,front+.323*sign,.214,2.491,.041,shade(green,.88+.243*r()))
    N(0,1.896,front+.343*sign,1.24,.752,.063,0x3b4442)
    for(let j of [-1,0,1])N(j*.32,1.898,front+.4*sign,.049,.76,.078,wood)
    for(let j of [0,1,2]){
     const Y=ground(0,front+sign*(.59+j*.377))-y-.17,top=.03-j*.117
     if(top>Y)R(0,(Y+top)*.5,front+sign*(.59+j*.382),2.3+.31*j,top-Y,.445,0x9e8e73)
    }
    close.ell(...P(-.576,1.006,front+.378*sign),.084,.084,.084,0xd7ac61,7,5)
   }
   for(let i=-2;i<=2;i++){
    const u=2*W/9.96*i
    if(!open||i!==0)B(u,H*.5,front+.042*sign,.183,H,.362,wood)
   }
   for(let j=-2;j<=2;j++){
    for(let k=0;k<(H>5?2:1);k++){
     if(j===0&&k===0||open&&abs(j)<2)continue
     const Y=1.81+k*3.024,u=open?2.41*j:j*W*.188
     const v=front+.134*sign
     B(u,Y,v,1.58,1.854,.208,heart)
     M(windows,u,Y,v+.109*sign,1.283,1.59,.043,(k+j+num)%3?0x48636a:0x6a796e)
     N(u,Y,v+.161*sign,.058,1.69,.049,ivory)
     for(const a of pair){
      N(u,Y+.254*a,v+.164*sign,1.381,.05,.062,ivory)
      const t=.197+.34*r()
      N(u+.997*a,Y,v+sign*.096,.48,1.82,.096,green,sign*a*t)
      for(const h of [-.612,.58])N(u+.997*a,Y+h,v+sign*.159,.49,.086,.049,shade(green,.55),sign*a*t)
     }
     N(u,Y-.946,v+.116*sign,1.887,.131,.49,0x6c4730)
     if(!open&&(k||num===0||num===2)&&r()<.73){
      N(u,Y-.843,v+.275*sign,1.64,.229,.31,0x98502c)
      for(let l=0;l<14;l++){
       const f=v+.284*sign,h=Y-.66+.116*r(),x=u-.717+1.43*r()
       close.ell(...P(x,h,f),.156,.126,.176,0x527335,6,3)
       close.ell(...P(x,h+.119,f+sign*.07),.088,.112,.106,l%3?0xc13e39:0xffcc8a,5,3)
      }
     }
    }
   }
   // Porch on the path side. Deep triangular returns shade the threshold.
   if((!open&&sign>0)||open){
    const e=open?2.632:2.39,v=front+sign*.14,t=v+sign*2.07,Y=open?3.439:3.243
    for(let i=0;i<11;i++){
     const u=e*(i/5.5-1)
     close.quad(P(u,Y,v),P(u+e/5.5,Y,v),P(u+e/5.5,Y-.56,t),P(u,Y-.56,t),shade(open?green:0x85573c,.669+r()*.45))
    }
    B(0,Y-.621,t,2*e+.18,.218,.246,wood)
    wall(0,(v+t)*.5,2*e,2.131,Y-.74,Y+.13)
    for(const j of pair){
     const u=j*(e-.26),g=ground(u,t)-y-.21
     B(u,(g+Y-.662)*.5,t,.216,Y-.62-g,.217,heart)
     wall(u,t,.277,.265,g,Y)
     beam([u,Y-1.61,t],[u-j*.85,Y-.661,t],.088,wood)
    }
    M(lantern,1.416,Y-.882,t-.44*sign,.184,.273,.172,amber)
    N(1.416,Y-.678,t-.44*sign,.287,.205,.285,iron)
   }
   for(const j of pair){
    const a=(w-.36)*j
    for(let k=0;k<6;k++){
     const m=2.23*r()-.21
     R(a-j*m,.126+.311*(k%3),front+sign*.132,.581+.33*r(),.267,.229,shade(0x927b64,.76+.43*r()))
    }
    const [u,,v]=P(a+j*.71,0,front+sign*.76)
    roses.push([u,v,.69+.553*r()])
   }
  }
  B(0,peak+.038,0,W+1.634,.234,.246,shade(shingles,.75))
  const cx=.511*w,cz=-.349*d
  B(cx,peak-.861,cz,1.11,4.43,1.193,0x8d5139)
  for(let k=0;k<12;k++){
   const h=peak-1.64+.242*k
   for(let j=0;j<2;j++)N(cx-.277+j*.57,h,cz, .554,.231,1.217,shade(0x994e39,.65+r()*.473))
  }
  B(cx,peak+1.326,cz,1.367,.221,1.467,0x645347)
  wall(cx,cz,1.22,1.22,peak-3.1,peak+1.55)
 }
 cots.forEach(cottage)
 // Spool racks and shearing tables leave a clear route through the gable.
 const Y=refuge.y
 for(const [x,z,w,d]of [[1456.33,6426.48,1.17,3.18],[1466.84,6426.28,2.76,1.31],[1466.73,6431.14,3.43,1.34]]){
  frame.box(x,Y+.923,z,w,.134,d,wood)
  parcel(x,z,w,d,Y-.15,Y+1.31,0)
  for(let i of [-1,1])for(let j of [-1,1])close.box(x+i*(w*.47-.036),Y+.446,z+j*(d*.47-.036),.122,.892,.135,wood)
  for(let k=0;k<8;k++){
   const u=x+(k%4-1.5)*(w*.221),v=z+(k>>2?.171:-.171)*d
   const y=Y+1.006
   const W=min(.126,w*.095)
   const c=[0xd8c392,0xc59948,0x964835,0x566567,0x748879,0xe8d8b3,0xa7806c,0x314445][k]
   close.beam([u,y,v],[u,y+.321,v],W*.438,pale,7)
   for(let j=0;j<9;j++){
    close.beam([u,y+j*.032,v],[u,y+j*.032+.029,v],W*(.9+.146*sin(j*.435)),shade(c,.73+r()*.44),9)
   }
  }
 }
 for(const j of [-1,1]){
  for(let k=-1;k<=1;k++){
   const x=1462+j*6.44,knot=6428+k*2.91
   const y0=Y+2.463,y1=Y+2.657
   frame.box(x,y0,knot,.587,.144,2.113,wood)
   for(let i=0;i<4;i++){
    const z=knot-.797+i*.506
    close.ell(x,y1,z,.245,.191,.212,i%2?0xe3dac0:0xbaa589,9,5,.27*i,.24)
   }
  }
 }
 // Wooden footpath pegs, scattered spalls and stitched paving along
 // the lake trail. Positions are taken from the render mesh height.
 for(let i=0;i<562;i++){
  const x=1441+r()*39,z=6373+r()*132
  if(atCot(x,z,1.04)||lane(x,z)>1.96)continue
  const y=height(x,z)
  if(y<waterY(x,z)+.02)continue
  const R=.027+r()*.089
  rock.ell(x,y+.008,z,R,R*(.25+r()*.24),R*(.55+r()*.48),r()<.52?0x9a835f:0xbca580,7,3,r()*tau,.21)
 }
 for(const [x,z,w,h] of [[1459.27,6382,2.16,.843],[1440,6383,1.46,.76],[1440.43,6393.6,.83,.54],
  [1437.04,6418,1.126,.828],[1473.1,6452,1.782,.983],[1456,6461,1.828,.76],[1449.8,6496,2.4,.932],[1446,6497.8,.99,.537]]){
  if(!holdTrail(x,z,w*.6))outcrop(rock,x,z,w,h,w*.693,1.565+1.034*r(),0x918671,soil)
 }
 // Orchard behind the homes. Garden and hedge rows follow field
 // boundaries; each tree is grounded, with clearance for both paths.
 for(const [a,b,count,H] of [[1438,6472,6,5.27],[1412,6493,8,7.59],[1390,6468,7,10.11],[1440,6403,6,8.271],[1476,6440,10,7.2],[1480,6415,6,9.4],[1434,6388,7,6.342],[1492,6480,4,6.8],[1564,6582,8,7.28],[1586,6608,11,8.3],[1624,6588,12,8.35]]){
  for(let k=0;k<count;k++){
   const x=a+(r()-.5)*19,z=b+(r()-.5)*17,y=height(x,z),h=H*(.83+.39*r())
   if(holdTrail(x,z,2.77)||y<waterY(x,z)+1||collision(x,y,z,2.4,h))continue
   const c=[0x778939,0x618032,0x42592c,0x819641][k%4]
   stands.push([k%2?'Oak0':'Oak1',x,y-.146,z,h*.61,h,h*.55,c,r()*tau])
   block(x,z,.048*h,y-.37,y+h*.681)
   block(x,z,.194*h,y+h*.464,y+h*.91)
   soil.paint(x,z,.55*h,.55*h,.467)
   if(k%3===0)roses.push([x+.72,z-.17,.91])
  }
 }
 // Hand-built ricks. Forked poles, a slumping windward shoulder and
 // a smaller stack of loose hay instead of duplicated yellow cones.
 for(let i=0;i<19;i++){
  const x=1616+156*r(),z=6579+73*r()+.129*(x-1650),Y=height(x,z)
  if(holdTrail(x,z,2.75)||collision(x,Y,z,2.08,4)||Y<waterY(x,z)+.737)continue
  const H=2.43+1.619*r(),R=1.78+.772*r(),a=.718*r(),c=i%3?0xae8034:0xc5a453
  frame.beam([x,Y-.34,z],[x+a,Y+H+.635,z],.096,wood,7,.062)
  let prev
  for(let [h,w]of [[-.381,.67],[.113,.941],[.536,1],[.582,.932],[.599,.92],[.654,.879],[.791,.629],[.949,.284],[1,.011]]){
   const row=[]
   for(let j=0;j<18;j++){
    const f=j*tau/18,t=R*(w+.089*(r()-.5))
    row.push(stalk.pt(x+h*a+t*cos(f),Y+H*(h+.072*(r()-.5)),z+t*sin(f)*.892,c,.613+.31*r()+.223*h))
   }
   if(prev)stalk.band(prev,row)
   prev=row
  }
  for(let j=0;j<142;j++){
   const f=j*2.4,h=.27+r()*.622,dx=cos(f),dz=.895*sin(f)
   const p=(s,u)=>{const t=R*(min(1,1.23-s*.328,2.03-1.637*s)+.087*(r()-.45));return [x+s*a+t*dx+u*dz,Y+H*s,z+t*dz-u*dx]}
   const end=h-r()*.289
   stalk.quad(p(h,-.041),p(h,.043),p(end,.018),p(end,-.015),j%2?0xe6bc6a:c,.72+r()*.47)
  }
  soil.paint(x,z,R*1.342,R*1.3,.54)
  block(x,z,R*.91,Y-.41,Y+H+.61)
 }
 millHouse(frame,rock,close,windows)
 const wallMat=finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'town')
 const stoneMat=finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'rock')
 const panes=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.36,metalness:.168,emissive:0xff9d3d,emissiveIntensity:0})
 const lamps=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const homes=frame.attach(scene,wallMat,'牧地・雙坡屋與雨棚',true),walls=rock.attach(scene,stoneMat,'石砌台基與路緣',true)
 const shutters=close.attach(scene,wallMat,'格窗、木榫、花盆與線架',true),tiles=slates.attach(scene,wallMat,'鱗片瓦')
 const windowMesh=windows.attach(scene,panes,'小屋玻璃'),lights=lantern.attach(scene,lamps,'沿簷燈火')
 const ricks=stalk.attach(scene,wallMat,'曬草架',true)
 separateBeds(shutters,54,.48)
 for(const part of [homes,walls,windowMesh,ricks])part.layers.enable(8)
 const treeline=plantation(scene,stands,8),shrubs=eglantine(scene,roses),wheel=wireWheel(scene)
 return (p,t,full)=>{
  wheel(p,t)
  const d=hypot(p.x-1486,p.z-6492,(p.y-73)*.762)
  homes.visible=d<1870;walls.visible=d<1130;tiles.visible=d<(full?281:182)
  shutters.visible=d<(full?377:249);windowMesh.visible=d<778;lights.visible=d<593
  ricks.visible=d<908;treeline(d);shrubs.visible=d<(full?251:172)
  const glow=.06+.94*daylight.night
  lamps.color.setScalar(.513+glow*1.4);panes.emissiveIntensity=.049+1.036*daylight.night
 }
}
