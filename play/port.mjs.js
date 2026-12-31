import {post} from './koriko-signal.mjs.js'
import {oldMarket} from './koriko-blocks.mjs.js'
import {bakeryWalls} from './koriko-house.mjs.js'
import {hasBay} from './atelier.mjs.js'
import {quayLife} from './promenade.mjs.js'
import {plants} from './woodland.mjs.js'
import {parcel} from './atlas.mjs.js'
const {PI,cos,sin,min,max,hypot,abs}=Math
const TAU=PI*2,iron=0x2f4140,ivory=0xffecca,wood=0x6a422b,ochre=0xcf803c,brown=0x773724,teal=0x21615e
const paints=[0xe9ae63,0xdb7c4c,0xf4ddac,0xe5bf89,0xd98864,0xeacfa7,0xf4ca76,0xc66a4e,0xe6b26e]
export function seaport(T,a){
 const {box,line,beam,add,shade,rock,group,h,hit,rand,pick}=a,{tree}=plants(a)
 const wall=(x,z,w,d,y,t)=>parcel(5140+x,4510+z,w,d,y,t)
 function roof(x,y,z,w,d,color,detail=false){
  const A=.54,rise=d*.5*Math.tan(A)
  for(let s of [-1,1]){
   box(x,y+rise*.5,z+s*d*.25,w+.6,.38,d*.5/cos(A)+.41,color,0,s*A)
   box(x,y-.17,z+s*(d*.5+.06),w+.67,.27,.218,brown)
   if(detail)for(let i=0;i<w/.36;i++)box(x-w*.5+i*.36+.16,y+rise*.5+.183,z+s*d*.25,.085,.088,d*.5/cos(A)+.52,0xcb5834,0,s*A,0,290)
   for(let j=0;j<10;j++)box(x+s*(w/2-.36),y+(j+.5)*rise/10,z,.18,rise*.108,d*(1-j/10),ivory)
  }
  box(x,y+rise+.2,z,w+.75,.32,.43,brown)
  box(x+w*.25,y+rise*.6,z-d*.19,.99,3.4,.9,0xc18d67)
  box(x+w*.25,y+rise*.6+1.76,z-d*.19,1.24,.24,1.09,iron)
 }
 function window(x,y,z,s,frame,detail=true){
  box(x,y,z,1.53,2.21,.15,ivory,0,0,0,390)
  box(x,y,z+s*.087,1.26,1.96,.065,pick([0x264859,0x364754,0x58828b,0x365361,0x42545a]),0,0,0,420)
  box(x,y-1.11,z+s*.088,1.87,.16,.38,ivory,0,0,0,350)
  if(detail){
   box(x,y,z+s*.152,.062,2,.06,ivory,0,0,0,278)
   box(x,y+.31,z+s*.151,1.29,.071,.062,ivory,0,0,0,278)
   for(let d of [-1,1])box(x+d*.98,y,z+s*.11,.49,2.07,.107,frame,0,0,0,302)
   if(rand()<.34){
    box(x,y-1,z+s*.31,1.52,.36,.47,wood,0,0,0,227)
    for(let i=-3;i<=3;i++)add('bush',x+i*.21,y-.79+rand()*.16,z+s*.4,.182,.17,.16,pick([0xc54741,0x6b8a31,0x54813d,0xee9252]),0,0,0,180)
   }
  }
 }
 function awning(x,y,z,s,w,color){
  let n=Math.round(w/.53)
  for(let j=0;j<n;j++){
   const p=x+(j+.5-n*.5)*w/n,c=j%2?ivory:color
   box(p,y,z+s*.96,w/n+.01,.1,2.18,c,0,.41*s)
   box(p,y-.55,z+s*1.93,w/n,.29,.096,c)
  }
  for(let u of [-1,1])line(x+w*.49*u,y+.32,z,x+w*.49*u,y-.43,z+s*1.91,.041,iron)
 }
 function house(x,z,w,d,levels,facing,details){
  // Retain seeded layout, contact volumes, ambient occlusion and walkways.
  const central=abs(x)<67&&z>=-50
  a.mute=hasBay()
  const u=h(x,z),top=levels*3.46+u+.5,wallCol=pick(paints),frame=pick([0x514034,0x356762,0x386776,0x4b6139])
  let low=min(h(x,z+d/2),h(x,z-d/2),h(x+w/2,z),h(x-w/2,z))-.94
  box(x,(top+low)/2,z,w,top-low,d,wallCol)
  box(x,u+.41,z,w+.28,.41,d+.22,ivory)
  box(x,top-.29,z,w+.38,.32,d+.38,ivory)
  const newLot=hasBay()&&x>15&&x<20&&[43,69,107].includes(z)
  if(central||!hasBay())wall(x+(newLot?5.68:0),z,w,d,low,top+d*.32)
  roof(x,top,z,w+.85,d+.65,pick([0xa63f27,0xb95534,0xbc5029,0x933a22,0xd36432]),details)
  let n=Math.floor(w/3.06),D=Math.floor(d/3)
  for(let i=0;i<levels;i++){
   const y=u+2.17+i*3.46
   for(let j=0;j<n;j++){
    let U=x+((j+.5)/n-.5)*w
    for(let s of [-1,1]){
     let Z=z+s*(d/2+.012)
     if(!i&&j===1&&s===facing){
      box(U,y-.63,Z,1.91,3.1,.23,frame);box(U,y-.38,Z+s*.135,1.28,1.74,.1,0x26383f)
     }else window(U,y,Z,s,frame,details&&s===facing)
    }
   }
   for(let j=0;j<D;j++)for(let s of [-1,1]){
    const Z=z+((j+.5)/D-.5)*d,X=x+s*w/2
    box(X,y,Z,.146,2.36,1.71,ivory,0,0,0,410)
    box(X+s*.092,y,Z,.092,1.97,1.33,0x294755,0,0,0,410)
    if(details)for(let t of [-1,1])box(X+s*.1,y,Z+t*1.05,.173,2,.51,frame,0,0,0,302)
    if(details&&j%2===1){
     box(X+s*.36,y-1.01,Z,.89,.16,2.4,ivory)
     box(X+s*.79,y-.16,Z,.086,.096,2.4,iron)
     for(let q=0;q<9;q++)box(X+s*.79,y-.62,Z-1.1+.28*q,.05,.85,.052,iron,0,0,0,222)
    }
   }
  }
  if(details){
   awning(x,u+2.98,z+facing*d/2,facing,w*.74,pick([0x933b26,0x1f6765,0xb77821]))
   for(let t of [-1,1])if(t*x<0){
    for(let j=-3;j<=3;j++)box(x+t*(w/2+.8),u+2.75,z+.57*j,1.84,.11,.578,j%2?ivory:frame,0,0,-t*.41)
   }
  }
  a.mute=false
 }
 // A bay-facing hillside with a central view corridor and two cross-streets.
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   let z=-61+j*26
   if(j>=2&&j<=3)continue
   house(s*(17+rand()*2),z,12+rand()*3,13,2+Math.floor(2.6*rand()),j%2?1:-1,true)
  }
  for(let k=1;k<=4;k++){
   for(let j=0;j<8;j++){
    if(k===4&&j>6||rand()<.13)continue
    const x=s*(17+20*k+rand()*2),z=-94+j*28+rand()*4
    house(x,z,13+rand()*3,11+rand()*3,2+Math.floor(rand()*3),1,k<2)
   }
  }
  for(let x of [17,37,57]){
   house(s*x,107,13,13,2+Math.floor(rand()*1.6),1,true)
  }
 }
 for(let i=-3;i<=3;i++)house(i*19,-110,14,12,2+Math.floor(rand()*3),1,false)
 if(!hasBay())for(let i=0;i<124;i++){
  const x=(rand()>.5?1:-1)*(101+rand()*46),z=rand()*211-117
  if(h(x,z)<2)continue
  tree(x,z,8+rand()*12,2,false,false)
 }
 if(!hasBay())for(let i=0;i<32;i++)tree(rand()*220-110,-128+rand()*16,9+rand()*12,2,false,i%4===0)
 a.mute=hasBay()
 // Bell and clock tower, visible from the harbour and both upper promenades.
 const X=-20,Z=20,y=h(X,Z)
 box(X,y+16.7,Z,9,35,9,0xe3ad75);wall(X,Z,9.22,9.22,y-1,y+41)
 if(hasBay()){
  wall(X,Z,6.2,6.2,y+41,y+47);wall(X,Z,2.96,2.96,y+47,y+55.69)
  oldMarket(wall,hit)
 }else wall(X,Z,9.22,9.22,y+41,y+53)
 for(let a of [-1,1])for(let b of [-1,1]){
  box(X+4.28*a,y+17,Z+b*4.28,.64,35,.64,0xefe2bf)
  box(X+3.6*a,y+37.6,Z+3.6*b,.9,6,.9,0xe8d1a1)
 }
 for(let r of [1.1,8,24,32.4,34,40])box(X,y+r,Z,10.2,.6,10.2,ivory)
 for(let c of [0,1,2,3]){
  let f=c*PI*.5,u=sin(f),v=cos(f)
  for(let j=0;j<3;j++)add('round',X+u*(4.6+.13*j),y+28.3,Z+v*(4.6+.13*j),3.36-.23*j,.18,3.36-.23*j,[brown,ochre,ivory][j],f,PI/2)
  for(let j=0;j<12;j++){
   let k=TAU*j/12,l=2.48*sin(k)
   box(X+u*5.02+v*l,y+28.3+cos(k)*2.48,Z+v*5.02-u*l,.16,.53,.086,iron,f,0,-k)
  }
  for(let k of [-1.2,.46])line(X+u*5.1,y+28.3,Z+v*5.1,X+u*5.1+v*2.23*sin(k),y+28.3+cos(k)*2.23,Z+v*5.1-u*2.23*sin(k),.143,iron)
  for(let j=0;j<3;j++)box(X+u*4.55,y+11+j*4,Z+v*4.55,1.41,2.74,.14,iron,f)
 }
 add('tip',X,y+36.85,Z,1.65,3.82,1.65,ochre)
 add('tip',X,y+45.45,Z,7.37,11,7.37,0x376b64,.78)
 line(X,y+49,Z,X,y+54,Z,.13,ochre);add('ball',X,y+54,Z,.41,.41,.41,0xf1c057)
 // Working bakery. Floor, doorway and pavement share the same height field.
 const q=18
 box(18,q+7.35,13,13,7.3,11,0xf3c48b);roof(18,q+11,13,13.82,11.86,0xaf4730,true)
 box(18,q+3.49,13,13.84,.32,11.66,ivory)
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)window(13.56+i*2.96,q+5.61+j*3.4,18.51,1,teal,true)
 for(let z of [9,13,17])for(let j=0;j<2;j++){
  box(11.45,q+5.61+j*3.4,z,.26,2.26,1.58,ivory)
  box(11.29,q+5.61+j*3.4,z,.14,1.95,1.34,0x344c57)
  for(let s of [-1,1])box(11.16,q+5.61+j*3.4,z+s*1.06,.13,2,.49,0x375953)
 }
 for(let [x,z,w,d] of [[24.38,13,.24,11],[18,7.6,13,.22],[11.58,9.2,.23,3.5],[11.58,16.96,.23,3.25]]){
  box(x,q+1.64,z,w,3.41,d,teal);wall(x,z,w,d,q-1,q+3.36)
 }
 if(hasBay())bakeryWalls(wall);else wall(18,13,13,11,q+3.37,q+15)
 box(18,q+.035,13,12.92,.069,10.89,0x99704b)
 for(let i=0;i<22;i++)box(18,q+.072,7.75+i*.5,12.83,.014,.029,0x603d2c)
 for(let z of [10.93,15.28])box(11.38,q+1.66,z,.4,3.48,.31,wood)
 awning(18,q+3.13,18.47,1,13.29,0xb43326)
 for(let j=0;j<6;j++){
  let u=11.65+j*2.52
  box(u,q+1.76,18.39,.174,3.45,.22,teal)
  box(u,q+1.72,18.39,2.6,.096,.21,teal)
 }
 box(18,q+.48,18.36,13,.96,.24,teal);wall(18,18.36,13,.24,q-.1,q+3.2)
 box(18,q+.52,10.42,8.12,1.03,1.28,wood);wall(18,10.42,8.12,1.28,q,q+1.2)
 box(18,q+1.07,10.42,8.32,.14,1.42,0xc28a52)
 for(let x of [14.96,18.3,20.5]){
  box(x,q+1.188,10.5,1.78,.087,1.12,0x593524)
  for(let j=0;j<4;j++){
   let u=x+(j-1.5)*.366
   add('ball',u,q+1.34,10.51,.156,.119,.408,pick([0xe8a348,0xc87525,0xe2973b]),-.22)
   for(let k=0;k<3;k++)line(u-.062,q+1.45,10.35+k*.136,u+.058,q+1.45,10.41+k*.136,.019,0xffcc75,100)
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<9;i++){
  let x=13.84+i*1.13
  if(i===6||i===7)continue
  box(x,q+1.15+j*.62,8.035,1.15,.11,.69,wood)
  let r=.174+rand()*.049
  if((i+j)%5===0){
   for(let k=-1;k<=1;k++){
    add('round',x+.296*k,q+1.404+j*.62,8.102,.127,.367,.127,k===0?0x9c462a:0xedc278)
    add('round',x+.296*k,q+1.608+j*.62,8.102,.14,.063,.14,0x4d6f60)
    box(x+.296*k,q+1.41+j*.62,8.23,.111,.114,.018,ivory)
   }
   continue
  }
  add('ball',x,q+1.2+r+j*.62,8.12,.237+rand()*.163,r,.233,pick([ochre,0xe19741,0xc67b45]))
  for(let k=-1;k<=1;k++)line(x+k*.12,q+1.24+r+j*.62,8.34,x+k*.12+.068,q+1.39+r+j*.62,8.197,.023,0xffcf76,95)
 }
 // Bentwood racks and flour tins along the back wall.
 for(let x of [13.07,17.61,23.54])box(x,q+1.49,8.004,.114,2.99,.68,wood)
 box(17.998,q+2.93,8.065,11.87,.142,.84,wood)
 for(let k=0;k<8;k++){
  const t=14.2+k*.177
  add('round',t,q+1.32,10.81,.08,.297,.08,k%2?0xbe7454:0xddbe86)
  add('round',t,q+1.494,10.81,.087,.047,.087,0x633d29)
 }
 // Supports for the shelf, with counter edges set below the baker's hands.
 box(18,q+.474,10.96,8.17,.085,.014,0xdeaa60)
 for(let i=0;i<3;i++){
  line(14+i*3,q+3.36,13,14+i*3,q+2.68,13,.031,iron)
  add('tip',14+i*3,q+2.58,13,.33,.25,.33,ochre)
  add('ball',14+i*3,q+2.42,13,.154,.154,.154,0xffefb5)
 }
 // Carved projecting bakery sign and loaves in the west window.
 line(11.6,q+4.02,10.1,9.24,q+4.02,10.1,.064,iron)
 box(10.28,q+3.26,10.1,1.92,1.13,.17,teal)
 for(let s of [-1,1]){
  add('ball',10.28,q+3.26,10.1+s*.125,.73,.299,.085,0xfaca6b,0,0,-.21)
  for(let k=-1;k<=1;k++)box(10.23+k*.3,q+3.26-k*.06,10.1+s*.207,.066,.24,.048,0xb67233,0,0,.45)
 }
 for(let i=0;i<6;i++)for(let s of [-1,1]){
  const z=27+i*18,x=s*7.35,u=h(x,z)
  line(x,u-.25,z,x,u+4.09,z,.081,iron);hit(x,z,.13,4.19)
  add('round',x,u+.25,z,.219,.63,.219,iron)
  box(x,u+4.2,z,.44,.71,.44,0xffdc88)
  box(x,u+3.88,z,.61,.154,.61,iron)
  add('tip',x,u+4.82,z,.492,.57,.492,iron)
  box(x,u+.33,z-.9,1.18,.76,.87,0x96613b)
  add('bush',x,u+.87,z-.9,.72,.68,.55,0x46742f)
  for(let k=0;k<8;k++)add('ball',x+rand()-.5,u+1.18+rand()*.24,z-1.29,.15,.155,.15,pick([0xe55351,0xd6322b,0xe89374]))
 }
 hit(post.x,post.z,.354,6.95);hit(18.147,9.42,.27,1.79)
 for(const s of [-1,1])for(let j=3;j<=4;j++)hit(post.x-1.843*j/4,post.z+.916*s*j/4,.275,j===3?1.891:.57)
 // Tied bundles, coils, guard chains and bollards articulate the quay.
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   let x=s*(13+i*4)
   add('round',x,2.128,137,.115,1.33,.115,iron)
   for(let j=0;j<8;j++)line(x+s*j*.5,2.675-.311*sin(PI*j/8),137,x+s*(j+1)*.5,2.675-.311*sin(PI*(j+1)/8),137,.037,iron)
  }
  for(let k=0;k<10;k++){
   const x=s*(12+rand()*6),z=127+rand()*8,r=rand()*3
   if(k<4){
    add('round',x,2.05,z,.496,1.21,.496,0x916039)
    for(let y of [1.65,2.44])add('round',x,y,z,.512,.093,.512,iron)
   }else{
    box(x,2,z,1.39,1,1.16,0xb9814c,r)
    for(let sign of [-1,1])box(x+.422*cos(r)*sign,2,z-.422*sin(r)*sign,.065,1.04,1.19,wood,r)
   }
   if(!hasBay())hit(x,z,.56,1.01)
  }
 }
 quayLife(a)
 // Working waterfront.
 for(let x=-54;x<=54;x+=3){
  box(x,-1.18,138.16,2.97,5.38,1.11,0x81756a)
  box(x,1.54,138.1,2.98,.177,1.15,ivory)
  if(x%9===0)add('round',x,1.91,137.65,.256,.74,.256,iron)
 }
 for(let x of [-38,26]){
  for(let i=0;i<7;i++){
   box(x+i*2,2.46,126,1.92,1.93,1.54,wood)
   box(x+i*2,4.85,126,2, .12,4,i%2?ivory:teal,0,.11)
  }
  for(let j=0;j<5;j++)box(x+j*3,3.45,126,.122,3.18,.122,wood)
  wall(x+6,126,14,1.54,.2,3.44)
 }
 a.mute=false
}
