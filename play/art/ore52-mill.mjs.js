// Wet iron country. The wheel race feeds the quench works and the
// returning boat brings charcoal baskets to the sorting scales.
import * as T from '../vendor/three.module.min.js'
import {forge,forgeLane} from '../ore-topology.mjs.js'
import {batch} from '../sculpt.mjs.js'
import {sprays,scatter,leaves} from './canopy.mjs.js'
import {person} from '../people.mjs.js'
import {yard,oak,iron,ash,brass,tar} from './ore52-kit.mjs.js'
const {cos,sin,hypot,min,max,PI}=Math
const turf=[0x70753c,0x9b9c46,0x40603b,0x768245],roof=0x484645
const creek=87.7,coal=[0x554440,0x322e2a,0x713e32,0x373736],grit=[0xb4805e,0x8f6e56,0x675749,0x724d37]
function bend({shelf,pick,post,r,ground,green,wood,shard},root){
 const fans=[],tips=[]
 // Dark, undermined toes above a bend in the main river. The visible
 // terraces do not obstruct the northern gate's road downstream.
 shelf([147,-55],[148,-19],[1,0],14.87,4.813,5,true)
 shelf([148,-20],[151,10],[1,0],19.281,3.237,6,true)
 shelf([151,8],[142,29],[1,.33],18.226,5.234,5,true)
 shelf([142,28],[128,56],[1,.61],17.676,4.114,4,true)
 shelf([128,55],[118,79],[1,.37],13.116,3.321,4,true)
 // The north arm is seen from the ramparts and the approaching ridge.
 shelf([-47,-95],[-5,-107],[-.24,-1],11.693,2.831,3,true)
 shelf([50,-109],[93,-99],[.27,-1],11.783,2.992,3,true)
 // Drifts of bent reed stems are individual tapered leaves, intersected
 // by gravel headlands and roots on the dry side of the creek.
 const willow=(x,z,size)=>{
  const y=ground(x,z),q=[[x,y-.466,z],[x+.721*size,y+3.63*size,z-.057],[x-.36*size,y+5.11*size,z+.163],[x+.487*size,y+6.833*size,z+.063]]
  post(x+.26,z,.426*size,y-.36,y+3.47*size)
  for(let i=0;i<3;i++)wood.beam(q[i],q[i+1],(.41-.089*i)*size,0x574d36,7,(.35-.091*i)*size)
  for(let j=0;j<7;j++){
   const a=j*2.418,b=q[j%3+1],l=size*(1.73+1.916*r())
   const tip=[b[0]+l*cos(a),b[1]+(.583+r())*size,b[2]+l*sin(a)]
   const joint=[(b[0]+tip[0])*.5,b[1]+(tip[1]-b[1])*.89+.23*size,(b[2]+tip[2])*.5+.29*size*sin(a)]
   wood.beam(b,joint,.148*size,0x5b4735,6,.089*size)
   wood.beam(joint,tip,.097*size,0x655235,5,.046*size)
   const reach=(.842+.547*r())*size,leaf=pick([0x49682e,0x6a7e34,0x4c6c34,0x75803a])
   fans.push([tip[0],tip[1]-.361*size,tip[2],1.173*size,reach,1.127*size,leaf,-a])
   // Twigs extend from the same fork as the high crown. Vary the fall
   // and bend of each pendant rather than repeating opaque pennants.
   for(let k=0;k<7;k++){
    const u=a+(k-2.7)*.537,v=.617+.973*r(),len=size*(1.47+r()*2.18)
    const c=cos(u),s=sin(u),w=(.217+.063*cos(k+j))*size
    const A=[tip[0]+size*c*v,tip[1]-.11*size,tip[2]+size*s*v]
    const B=[A[0]+.206*size*c,A[1]-.329*len,A[2]+.319*size*s]
    const col=pick([0x3a5d2c,0x536733,0x627331,0x768338])
    wood.beam(tip,A,.041*size,0x60563d,4,.017*size,false)
    green.beam(A,B,.022*size,0x596331,4,.013*size,false)
    tips.push([A[0],A[1],A[2],w,.827*len,w*1.197,col,-u,.116,2.769+.159*sin(k)])
   }
  }
 }
 for(const [x,z,d] of [[80.1,3.24,.97],[32,29.42,.86],[83.7,-3.669,.841],[36.676,39.715,.584],[93.1,-4.1,1.16]])willow(x,z,d)
 for(const [x,z,w,n] of [[32.7,28.9,2.58,57],[37.3,39.8,3.267,41],[67.51,5.171,2.33,34],[82.4,6.493,3.16,33],[78.5,28.94,3.289,31],[90.741,28.121,4.27,26]]){
  for(let j=0;j<n;j++){
   const u=x+w*(2*r()-1),v=z+w*(2*r()-1),h=ground(u,v)
   if(h<creek-.789)continue
   if(j%6===0){
    const g=.268+.681*r()
    shard(u,v,g,g*.763,.43*g,r()*3,pick(grit),g>.595)
   }
   if(h>creek+2.18)continue
   for(let k=0;k<7;k++){
    const a=6.29*r(),d=.071+.346*r(),rise=.219+.759*r()
    const A=[u,h-.083,v],B=[u+d*cos(a),h+rise*.822,v+d*sin(a)]
    const C=[u+1.57*d*cos(a),h+rise,v+1.57*d*sin(a)]
    green.quad(A,[u-.089*sin(a),h-.064,v+.089*cos(a)],B,C,pick(turf))
   }
  }
 }
 const crown=scatter(root,sprays('Hedge',1),fans,leaves('Hedge'),'溪灣・柳冠',false)
 const tail=scatter(root,sprays('Ivy',1),tips,leaves('Ivy'),'溪灣・垂柳',false)
 return d=>{
  crown.visible=d<419
  tail.visible=d<214
  if(crown.visible)crown.geometry=sprays('Hedge',d<89?0:d<176?1:2)
  if(tail.visible)tail.geometry=sprays('Ivy',d<97?0:1)
 }
}
// The thick lintel already spans the road. Caps, shutters and overhanging
// eaves only start above it. The historic cart width remains unobstructed.
function watch({box,ground,works,wood,lamp,trim}){
 for(const [x,z,a] of [[-42.732,65.62,-.57736],[74.357,-45.572,-1.02094]]){
  const c=cos(a),s=sin(a),y=max(104,ground(x,z)+15.71)+1.486
  const P=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c]
  for(const side of [-1,1]){
   const roofPoint=(u,k)=>P(u*(.812+.188*k),5.34-2.152*k+.593*(u/20)**6+.336*k*k,side*k*5.364)
   for(let j=0;j<20;j++){
    const t=(j-10)*2
    for(let k=0;k<3;k++){
     const h=k/3,q=(k+1)/3
     works.quad(roofPoint(t,h),roofPoint(t,q),roofPoint(t+2,q),roofPoint(t+2,h),roof,j%3?.98:1.14)
    }
    works.beam(roofPoint(t,1),roofPoint(t+2,1),.185,iron,6)
   }
   const v=side*3.31
   wood.box(...P(0,.356,v),36.24,.762,.261,0x784629,a)
   for(const h of [.943,2.625,3.579])wood.box(...P(0,h,v),36.33,.187,.316,tar,a)
   for(let j=-9;j<=9;j++){
    const u=j*2
    wood.box(...P(u,1.936,v),.217,3.949,.26,oak,a)
    if(j<9&&(j<-5||j>4||j%5===1))works.box(...P(u+1,1.793,v),1.945,1.548,.143,0xb7885b,a)
    if(j%4===0){
     const q=P(u,-.983,v*1.48)
     wood.beam(P(u,1.532,v),P(u,3.333,v*1.414),.145,oak,5)
     trim.beam(P(u,3.349,v*1.48),q,.034,ash,5)
     lamp(...q,2.466)
    }
   }
   for(let k=-1;k<=1;k++)wood.beam(P(side*20,3.958,5.368*k),P(side*16.24,5.927,0),.203,iron)
   works.quad(P(side*16.24,5.927,0),P(side*20,4.081,5.364),P(side*20,4.117,0),P(side*20,4.081,-5.364),roof)
   wood.box(...P(18*side,2.024,0),.223,4.077,7.23,0x69432a,a)
  }
  works.beam(P(-16.724,5.611,0),P(16.724,5.611,0),.343,iron,8)
  box(x,z,36.44,7.39,y-.065,y+5.416,a)
 }
 // Braced catwalks reinforce existing stockade segments. The road and
 // openings in the stockade are kept intact.
 const p=i=>[93*cos(i*PI/38),78*sin(i*PI/38)]
 for(let i of [13,14,15,16,17,18,27,28,29,30,31,35,36,37,38,39,40,45,46,47,48,49,50,51,52,53,57,58,59,60,61,62,63]){
  const [x,z]=p(i),[u,v]=p(i+1),l=hypot(u-x,v-z),a=-Math.atan2(v-z,u-x)
  if(min(forgeLane(x,z),forgeLane(u,v))<17.6||x>68&&Math.abs(z)<19||z>40&&x>23)continue
  const y=max(89,ground(x,z),ground(u,v))+7.327
  const A=(t,b=0,d=3.38)=>[x+t*(u-x)+sin(a)*d,y+b,z+t*(v-z)+cos(a)*d]
  const [j,h,k]=A(.5,0,2.056)
  wood.box(j,h,k,l+.24,.386,2.82,0x755236,a)
  box(j,k,l+.216,2.82,h-.19,h+1.129,a)
  for(const t of [.113,.919]){
   wood.beam(A(t,-3.078,.681),A(t,-.089),.178,oak)
   wood.beam(A(t),A(t,1.09),.119,tar,5)
  }
  wood.beam(A(0,1.014),A(1,1.014),.126,tar,6)
  if(i%3===1)works.box(...A(.5,.468),l*.778,.779,.067,0x9f492e,a)
 }
}
// Woven split-cane tubs have an open rim and a smaller base. The same
// dimensions fit the thwarts on the charcoal scow and the grading shed.
function tub(k,x,y,z,scale,full){
 const {works,trim,r,pick}=k
 const p=(a,h,l=.434)=>[x+scale*l*cos(a),y+scale*h,z+scale*l*sin(a)]
 works.beam(p(0,0,0),p(0,.668,0),scale*.278,0xb7844f,10,scale*.43)
 works.beam(p(0,.657,0),p(0,.673,0),scale*.408,tar,10)
 for(let i=0;i<10;i++){
  const a=PI*i*.2
  trim.beam(p(a,0,.281),p(a,.681),.022*scale,0x8a5e33,4)
  for(const h of [.62,.103]){
   const l=.294+.24*h
   trim.beam(p(a,h,l),p(a+.2*PI,h,l),.027*scale,0xd7aa71,4)
  }
  if(full)trim.ell(...p(a,.687+.13*r(),.281*r()),.146*scale,.106*scale,.114*scale,pick(coal),5,3,a,.217)
 }
}
// These two timber houses are already part of the outer settlement.
// Both doors look down the bank, not toward the central forge. The
// bearing is the same as the original farm() in settlements.mjs.
function landing(k,j){
 const {ground,wood,works,box,post,lamp,trim,stone}=k
 const dir=j*2.4,a=dir+.2,x=96*cos(dir),z=90*sin(dir),y=ground(x,z)
 const c=cos(a),s=sin(a),P=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
 const low=(u,v)=>{const [i,,l]=P(u,0,v);return ground(i,l)-y}
 const tie=(u,v,w,d,b,t)=>{const [i,,l]=P(u,0,v);box(i,l,w,d,y+b,y+t,a)}
 // Braced posts stand right into the riverbed, under the existing
 // stone plinth. Cargo, boards and jutting capstones touch the beams.
 for(let n=-2;n<=2;n++){
  const u=3.151*n
  wood.box(...P(u,-.358,6.251),.438,.481,4.113,tar,a)
  for(let v of [4.633,7.841]){
   const h=low(u,v)
   if(h>-.213)continue
   const [i,,l]=P(u,0,v)
   wood.beam(P(u,h-.514,v),P(u,.332,v),.231,oak,7,.199)
   stone.beam(P(u,h-.353,v),P(u,h+.641,v),.364,0x655643,7,.287)
   if(n<2&&h<-.96)wood.beam(P(u,h+.236,v),P(u+2.87,-.217,v),.121,tar)
   post(i,l,.223,y+h-.478,y+.327)
  }
  if(n%2===0){
   wood.box(...P(u,1.921,7.839),.231,4.123,.247,oak,a)
   works.box(...P(u,2.982,7.831),.281,.267,.329,iron,a)
   wood.beam(P(u,2.311,7.851),P(u,3.92,6.219),.117,tar,6)
   lamp(...P(u,2.713,8.093),1.363)
  }
 }
 for(let n=0;n<15;n++){
  const v=4.484+n*.253
  wood.box(...P(0,-.148,v),13.667,.207,.246,n%4?0x7c563b:0x906342,a)
 }
 tie(0,6.343,13.7,3.812,-.37,-.014)
 for(const u of [-6.302,0,6.302])tie(u,7.841,.314,.391,-.263,4.114)
 wood.box(...P(0,3.671,7.827),13.763,.374,.322,tar,a)
 for(let i=-8;i<=8;i++){
  const u=i*.821
  works.quad(P(u-.408,4.804,4.243),P(u+.408,4.804,4.243),P(u+.408,3.726,8.747),P(u-.408,3.726,8.747),i%3?0x4b5152:0x524739)
  works.beam(P(u+.39,4.837,4.259),P(u+.39,3.757,8.694),.073,iron,5)
 }
 tie(0,6.446,13.865,4.459,3.704,4.838)
 // Racked bundles and a rope run at the outside loading edge.
 for(let d of [-1,1])for(let n=0;n<4;n++){
  const v=5.366+.483*n
  wood.beam(P(3.05*d,.276,v),P(5.87*d,.276,v),.234,n%2?0x8d593e:0x673e2e,7)
  if(n)wood.beam(P(3.167*d,.674,v-.236),P(5.753*d,.674,v-.236),.231,n%2?0x715232:0xa06e45,7)
 }
 for(const d of [-1,1]){
  tie(d*4.469,6.159,2.882,1.964,.013,.917)
  for(let u of [3.741,5.621])for(let i=0;i<5;i++){
   const A=i*1.257,B=A+1.257
   const ring=t=>P(u*d,.387+.674*sin(t),6.12+1.325*cos(t))
   trim.beam(ring(A),ring(B),.043,0xcfa264,6)
  }
  wood.beam(P(6.323*d,.968,7.901),P(2.16*d,.968,7.901),.093,oak)
  wood.beam(P(2.16*d,-.056,7.901),P(2.16*d,1.115,7.901),.089,oak)
  tie(4.253*d,7.883,4.229,.198,-.035,1.045)
 }
}
function docks(k){
 const {wood,works,box,ground,post,trim}=k
 // Slim punt, cambered stem and exposed ribs against a double bollard.
 const x=38.255,z=20.413,y=creek
 const P=(u,t,v)=>[x+u,y+t,z+v]
 const pt=(i,s,h)=>P(s*(1.341-.831*i**4)*(.733+.267*h),-.246+.389*i**4+.929*h,i*(4.148+.336*h))
 for(let s of [-1,1]){
  for(let i=-6;i<6;i++){
   const u=i/6,v=(i+1)/6
   wood.quad(pt(u,s,0),pt(v,s,0),pt(v,s,1),pt(u,s,1),0x69381f,.82+.12*sin(i))
   wood.beam(pt(u,s,1),pt(v,s,1),.086,tar,6)
   if(i%2===0){
    wood.beam(pt(u,s,0),pt(u,s,1),.089,oak)
    wood.beam(pt(u,s,0),pt(u,-s,0),.117,oak)
   }
  }
  for(let a of [-1,1])wood.beam(pt(s,a,0),pt(s,-a,1),.079,tar,6)
  wood.quad(pt(s,1,0),pt(s,1,1),pt(s,-1,1),pt(s,-1,0),oak)
  const u=34.349,v=z+s*3.727,h=ground(u,v)
  wood.beam([u,h-.589,v],[u,y+1.431,v],.146,oak,7)
  post(u,v,.151,h-.512,y+1.463)
  for(let j=0;j<3;j++)works.beam([u,y+1.033+.079*j,v],[u,y+1.091+.079*j,v],.197,0xc69b64,9)
  const a=pt(s,-1,1),b=[u,y+1.126,v],m=a.map((g,i)=>(g+b[i])*.5-(i===1?.293:0))
  trim.beam(a,m,.061,0xbf8f5e,6);trim.beam(m,b,.061,0xbf8f5e,6)
 }
 for(const u of [-.5,.5])for(let j=-2;j<=2;j++)tub(k,x+u,y+.179,z+.915*j,.961,j<1)
 wood.box(x,y+.114,z,2.05,.137,6.982,oak)
 box(x,z,2.41,8.426,y-.357,y+1.053)
}
// Sorting tray pivots and slides with the two hands. Helpers use the
// same absolute time as the resident arm pose, including idle at range.
function scales(root,k){
 const {X,Z,ground,post,works,box,pick,r,trim,wood,lamp,stone}=k
 const x=22,z=18.731,y=ground(x,z),P=(u,h,v)=>[x+u,y+h,z+v]
 const weave=0x9e774e,canvas=0x955437
 const posts=[-4.666,.182,4.783]
 for(const u of posts){
  for(const s of [-1,1]){
   const v=s*2.819,low=ground(x+u,z+v)
   stone.beam([x+u,low-.328,z+v],P(u,.374,v),.447,0x7b6c5a,7,.31)
   wood.beam(P(u,.131,v),P(u,3.864,v),.168,oak,7)
   wood.beam(P(u,2.416,v),P(u,4.327,v-1.223*s),.107,tar,6)
   post(x+u,z+v,.246,low-.292,y+3.728)
  }
  wood.box(...P(u,3.671,0),.244,.197,6.791,tar)
  wood.beam(P(u,3.64,0),P(u,5.42,0),.143,oak)
 }
 for(const s of [-1,1]){
  const cap=(i,h)=>P(-5.26+.754*i,5.276-1.727*h+.241*h*h+.28*(i%7-3.5)**2/12,s*3.603*h)
  for(let j=0;j<14;j++){
   for(let i=0;i<3;i++){
    const v=i/3,q=(i+1)/3
    works.quad(cap(j,v),cap(j+1,v),cap(j+1,q),cap(j,q),j<7?0x78402c:0xa5683f,.82+.2*r())
    if(!(j%2))wood.beam(cap(j,v),cap(j,q),.061,oak,5)
   }
   if(j<7){
    const A=cap(j,1),B=cap(j+1,1)
    const drop=1.075+.331*r()
    works.quad(A,B,[B[0]-.054,B[1]-drop,B[2]+.175],[A[0]+.041,A[1]-drop-.064,A[2]+.175],j%3===1?canvas:0x445454)
   }
  }
  wood.beam(P(-5.33,3.836,3.364*s),P(5.379,3.836,3.364*s),.115,tar,6)
  lamp(...P(-3.684,3.309,s*3.33),1.214)
  trim.beam(P(-3.684,3.821,s*3.33),P(-3.684,3.473,s*3.33),.038,iron)
 }
 wood.beam(P(-5.403,5.412,0),P(5.393,5.412,0),.13,0x62432d)
 box(x,z,10.514,7.157,y+3.641,y+5.379)
 // Empty tubs beside the grader and filled baskets beside the punt.
 for(let j=0;j<3;j++)for(let a=0;a<3;a++){
  const u=2.71+.897*j,v=.914*a-1.311,h=ground(x+u,z+v)
  tub(k,x+u,h-.017,z+v,1.029,true)
  if(a===1&&j!==2)tub(k,x+u,h+.71,z+v,.912,false)
 }
 box(x+3.614,z-.397,2.723,2.693,y-.251,y+1.485)
 for(let j=0;j<3;j++)tub(k,x-2.076+j*1.1,y-.016,z+1.774,.923,false)
 box(x-1.005,z+1.774,3.073,.789,y-.226,y+.598)
 // Beam balance, plumb weight and two suspended brass weighing pans.
 const bal=(u,h,v)=>P(.131+u,h,.682+v)
 for(let s of [-1,1])wood.beam(bal(0,0,s*.429),bal(0,3.001,0),.095,oak,6)
 post(x+.131,z+.682,.309,y-.123,y+2.983)
 works.beam(bal(0,2.932,-.176),bal(0,2.932,.176),.119,brass,9)
 works.beam(bal(-1.304,3.01,0),bal(1.304,2.811,0),.048,iron,6)
 for(let s of [-1,1]){
  const top=bal(s*1.21,2.908-s*.087,0),low=1.662-s*.087
  for(let i=0;i<3;i++){
   const a=i*2.0944
   trim.beam(top,bal(1.21*s+.409*cos(a),low,.409*sin(a)),.022,0x977951,5)
  }
  works.beam(bal(s*1.21,low-.151,0),bal(s*1.21,low,0),.261,brass,12,.431)
 }
 // Open trestle under the sieve and its catch pan.
 const ax=x-2.61,az=z+.256,H=ground(ax,az),L=-.368
 const A=(u,h,v)=>[ax+u,H+h,az+v]
 for(let i of [-1,1]){
  for(let s of [-1,1])wood.beam(A(i*.454,0,L+s*.317),A(i*.393,.655,L+s*.243),.047,oak,5)
  wood.box(...A(i*.402,.617,L),.078,.079,.92,tar)
 }
 works.box(...A(0,.087,L),.731,.133,.691,ash)
 box(ax,az-.208,.937,1.392,H-.082,H+1.71)
 const screen=batch()
 for(const s of [-1,1]){
  screen.box(.323*s,-.042,0,.048,.126,.564,weave)
  screen.box(0,-.043,.262*s,.682,.11,.042,oak)
 }
 for(let i=-5;i<=5;i++)screen.box(.056*i,-.091,0,.039,.043,.512,0x775838)
 for(let i=0;i<27;i++)screen.ell((r()-.5)*.474,-.041,(r()-.5)*.362,.062,.047,.054,pick(coal),5,3,i,.3)
 const tray=screen.attach(root,new T.MeshLambertMaterial({vertexColors:true}),'搖篩與碎炭')
 // Reusable resident mesh is created only when close enough to meet.
 let sorter
 return (t,p)=>{
  const close=hypot(p.x-X-ax,p.z-Z-az,p.y-H)<52
  if(close&&!sorter){
   sorter=person(T,root,false,2)
   sorter.root.name='碼頭篩炭工'
   sorter.root.position.set(ax,H,az)
   sorter.root.rotation.y=PI
  }
  tray.visible=close
  if(sorter)sorter.root.visible=close
  if(!close)return
  sorter.animate(t,0,0,false,1)
  const u=t*2.61
  tray.position.set(ax,H+.793+.047*cos(u),az+L-.0384*sin(u))
  tray.rotation.set(0,-.252*cos(u),.326*sin(u))
 }
}
export function ironBank(root){
 const k=yard(root,forge,'溪灣')
 const willows=bend(k,root)
 watch(k)
 docks(k)
 landing(k,8);landing(k,16)
 const sort=scales(root,k)
 k.crumbs([[.1,1.218],[13.313,2.173],[19.173,4.125],[20.337,12.782],[17.695,17.796]],1.069,1.637,grit,2.131)
 k.crumbs([[18.656,1.324],[22.451,-4.731],[23.262,-11.283],[27.327,-16.683]],.96,.661,grit,2.209)
 k.pile(28.89,20.013,1.763,1.465,33,coal)
 k.pile(26.877,14.871,1.309,1.517,27,coal)
 k.pile(-36.119,1.144,3.103,1.634,33,grit)
 const mask=k.finish()
 return (t,p)=>{mask(p);sort(t,p);willows(hypot(p.x-k.X,p.z-k.Z,p.y-89))}
}
