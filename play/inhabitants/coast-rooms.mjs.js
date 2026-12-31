// South port rooms. All wall, pier and furnishing coordinates are the
// same metres as the exterior. The terrain cut is the walking floor.
import {prints} from '../art/tea-prints123.mjs.js'
import {fitGalleries} from '../art/coast-bench109.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,random,shade,sin,cos,tau,PI,min,max} from '../sculpt.mjs.js'
const walnut=0x643627,bronze=0xca944e,ivory=0xffe9c4,cherry=0x8f4e32,marble=0xf3cc97,
 pine=0x30594e,dark=0x243f41,linen=0xf7dfb6,wine=0x9a3028,copper=0xa36d37
function fittings(o,label){
 const pane=batch(),small=batch(),lit=batch(),shade=batch()
 const t=o.trim
 const rect=(x,y,z,w,d,c=0x361912)=>{
  const pt=(i,j)=>[x+i*w/2,y,z+j*d/2]
  shade.quad(pt(-1,-1),pt(-1,1),pt(1,1),pt(1,-1),c)
 }
 function window(x,y,z,w,h,axis=0,frame=ivory,rows=2){
  const pp=(u,v,a=0)=>[x+cos(axis)*u+sin(axis)*a,y+v,z-sin(axis)*u+cos(axis)*a]
  for(const s of [-1,1]){
   t.box(...pp(s*w/2,h/2),.12,h+.16,.22,frame,axis)
   t.box(...pp(0,h/2+s*h/2),w+.21,.121,.22,frame,axis)
  }
  pane.quad(pp(-w*.5,0),pp(w*.5,0),pp(w*.5,h),pp(-w*.5,h),0xaad6d3)
  for(let j=1;j<rows;j++)t.box(...pp(0,h*j/rows),w,.067,.085,frame,axis)
  for(let j=1;j<=Math.floor(w/1.52);j++)t.box(...pp(w*(j/(1+Math.floor(w/1.52))-.5),h*.5),.072,h,.093,frame,axis)
 }
 function lamp(x,y,z,H,scale=.55){
  t.beam([x,H,z],[x,y+.21,z],.026,bronze,6)
  t.beam([x,y,z],[x,y+.29,z],scale,pine,14,.16)
  small.beam([x,y-.026,z],[x,y+.027,z],scale+.015,bronze,14)
  lit.ell(x,y-.026,z,scale*.87,.19,scale*.87,0xffd982,11,5)
 }
 function done(){
  const nodes=[]
  const keep=(b,m,name,cast=false)=>{
   const part=b.attach(o.frame,m,label+'・'+name,cast)
   if(part){part.receiveShadow=cast;nodes.push(part)}
  }
  keep(small,o.mat.trim,'手作',true)
  keep(lit,o.mat.lamp,'燈罩')
  keep(shade,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),'投影')
  keep(pane,new T.MeshPhongMaterial({transparent:true,opacity:.116,depthWrite:false,side:T.DoubleSide,
   specular:0x87bfb8,shininess:31,vertexColors:true}),'玻璃')
  o.plans.push((d2,quality)=>{for(const mesh of nodes)mesh.visible=d2<(quality?220:154)**2})
 }
 return {small,window,rect,lamp,done}
}
// A glazed passage opens into the small conservatory behind the inn.
// Two open doors, the three outward windows and the arrival slip share
// a single sightline without a reflection card or scene transition.
export function teaRoom(o){
 fitGalleries(o,true)
 const {lot,solid,main:b,trim:t,leaf,mark}=o
 const f=fittings(o,'臨海茶室'),n=f.small,y=8.4,roof=13.51,rng=random(611117)
 const low=roof-y,coastPrints=[]
 for(let j=0;j<39;j++){
  const z=-51.24-.502*j
  t.box(2,y+.005,z,22,.071,.495,shade(0xbb8051,.76+.42*rng()))
 }
 for(let j=0;j<=10;j++){
  const z=-51.21-1.934*j
  t.box(2,roof-.21,z,22.4,.27,.21,walnut)
 }
 for(const x of [-8.8,-3.09,7.09,12.8])t.box(x,roof-.37,-61,.229,.37,20,walnut)
 for(const face of [1,-1]){
  const z=-61+face*9.86
  for(const side of [-1,1]){
   const X=2+side*6.56
   b.box(X,y+.45,z,9.06,.9,.5,marble)
   t.box(X,y+.91,z,9.11,.149,.83,ivory)
   lot(X,z,9,.51,y-.22,roof)
   b.box(X,roof-.608,z,9.16,1.22,.58,marble)
   for(const sign of [-1,1]){
    const u=X+sign*2.21
    f.window(u,y+1.04,z,3.9,2.8,0,walnut,2)
    t.box(u,y+3.08,z,3.96,.123,.194,bronze)
    for(let h=0;h<7;h++){
     const k=h-3,a=.86+.16*cos(h*2.09+u)
     const P=(v,s)=>[u+sign*(1.39+.134*k+.35*sin(PI*v)+.153*v*v)+s*.089,y+3.84-2.76*v,
       z-face*(.217+.083*sin(h*2.27)+.16*v*v)]
     for(let k=0;k<5;k++)n.quad(P(k/5,-1),P(k/5,1),P((k+1)/5,1),P((k+1)/5,-1),0xffedd0,a)
    }
   }
   for(const l of [2.01,6.55,10.98]){
    const x=2+side*l
    b.box(x,y+low*.5,z,.43,low,.67,ivory)
    t.box(x,y+3.73,z,.66,.185,.76,bronze)
   }
   const hinge=[2+side*1.934,y,z]
   const yaw=side*face*1.295,u=hinge[0]-side*.916*cos(yaw),v=z+side*.916*sin(yaw)
   f.window(u,y+.81,v,1.84,2.49,yaw,walnut,3)
   t.box(u,y+.411,v,1.84,.771,.16,pine,yaw)
   const knob=[u-side*.71*cos(yaw),y+1.1,v+side*.71*sin(yaw)]
   n.ell(...knob,.085,.085,.085,bronze,8,5)
   lot(u,v,1.92,.218,y-.2,y+3.38,-yaw)
  }
  b.box(2,roof-.55,z,4.18,1.1,.58,marble)
  f.window(2,y+3.5,z,3.73,.47,0,walnut,1)
  lot(2,z,4.28,.57,y+3.42,roof)
 }
 for(const s of [-1,1]){
  const x=2+s*11.05
  b.box(x,y+low*.5,-61,.32,low,20,0xecc38e)
  t.box(x-s*.15,y+.63,-61,.178,1.26,20,pine)
  t.box(x-s*.32,y+1.262,-61,.141,.118,20,bronze)
  for(let i=0;i<28;i++)n.box(x-s*.25,y+.61,-70.42+i*.697,.09,1.209,.067,walnut)
  for(let i=0;i<5;i++){
   const z=-68.41+i*3.81
   t.box(x-s*.23,y+2.75,z,.148,1.332,2.32,bronze)
   t.box(x-s*.319,y+2.75,z,.047,1.17,2.11,i%2?0x486778:0x688b80)
   coastPrints.push([i%2,x-s*.348,y+2.75,z,2.04,1.1,-s])
  }
 }
 const wallArt=prints(o.frame,'茶室・兩岸風帆',2,coastPrints)
 o.plans.push(d2=>{wallArt.visible=d2<126**2})
 // Woven runner at the open door. Pigment follows the herringbone seam.
 t.box(2,y+.047,-58.966,3.15,.015,13.5,0x8b3e30)
 for(let i=0;i<18;i++){
  const z=-52.726-i*.74
  for(const s of [-1,1]){
   n.box(2+1.394*s,y+.06,z,.08,.006,.737,0xd89f63)
   n.box(2+.231*s,y+.062,z,.529,.009,.137,0xc08b5e,s*.521)
   n.box(2+.236*s,y+.062,z-.209,.53,.009,.064,0xd29f64,-s*.522)
  }
 }
 // Reception desk with brass bell, open guest book and pigeonholes.
 const x=-4.46,z=-61.26
 t.box(x,y+.568,z,1.33,1.12,6.71,walnut)
 t.box(x,y+1.18,z,1.59,.16,6.99,0xe4bd8c)
 for(let j=0;j<9;j++){
  const a=z+(j-4)*.721
  n.box(x+.691,y+.596,a,.07,.78,.573,cherry)
  n.box(x+.728,y+.867,a,.06,.044,.48,bronze)
 }
 t.box(-8.436,y+2.11,z,.51,2.33,5.57,walnut)
 for(let j=0;j<10;j++)for(let k=0;k<4;k++){
  const w=z+(j-4.5)*.523,h=y+1.36+k*.497
  n.box(-8.158,h,w,.079,.393,.441,k%2?0x34221f:0x4f342a)
  if((j*4+k)%3>0)n.beam([-8.057,h-.097,w],[-8.05,h+.16,w],.022,bronze,5)
 }
 for(const s of [-1,1])n.box(x+.18,y+1.292,z+1.17+s*.16,.51,.056,.308,ivory,.018)
 n.ell(x+.28,y+1.315,z+2.37,.165,.14,.165,bronze,14,7)
 n.beam([x+.28,y+1.445,z+2.37],[x+.28,y+1.51,z+2.37],.043,bronze,6)
 lot(x,z,1.61,7,y-.2,y+1.523);lot(-8.42,z,.78,5.64,y-.2,y+3.4)
 f.rect(x,y+.051,z,2.51,7.13)
 // Two genuine seating bays beside the clear sightline, with wrought
 // chairs and a service tray. An open strip through the middle stays dry.
 for(const [x,z] of [[9.85,-55.46],[7.31,-62.81],[9.81,-67.62],[-4.32,-67.54],[-4.31,-54.53]]){
  t.beam([x,y+.084,z],[x,y+.82,z],.222,walnut,11,.089)
  t.beam([x,y+.819,z],[x,y+.94,z],.864,marble,24)
  solid(x,z,.88,y-.2,y+1.05)
  f.rect(x,y+.053,z,1.57,1.57)
  n.beam([x,y+.942,z],[x,y+.972,z],.389,0xd2af82,19)
  n.ell(x,y+1.119,z,.153,.196,.17,pine,13,6)
  n.beam([x,y+1.294,z],[x,y+1.34,z],.079,bronze,10)
  n.beam([x,y+1.109,z],[x-.24,y+1.224,z],.07,pine,7,.038)
  for(const s of [-1,1]){
   n.beam([x,y+.945,z+s*.43],[x,y+1.064,z+s*.43],.077,ivory,10,.106)
   const u=x+.129*s,v=z+1.334*s
   t.beam([u,y+.469,v],[u,y+.563,v],.376,wine,13)
   for(const a of [-1,1])for(const k of [-1,1]){
    const top=s*k>0?1.157:.473
    n.beam([u+a*.278,y+.015,v+.26*k],[u+a*.24,y+top,v+.24*k],.038,walnut,5)
   }
   t.box(u,y+1.08,v+.248*s,.486,.187,.08,cherry)
   solid(u,v,.387,y-.16,y+1.17)
  }
 }
 for(const x of [-4.436,2,8.533])for(const z of [-55.67,-61.11,-66.98])f.lamp(x,y+3.62,z,roof)
 // Trellised, open-air garden. The rear glass is visibly transparent.
 for(const s of [-1,1]){
  for(const z of [-72.49,-75.24,-78.16]){
   const x=2+4.51*s
   t.beam([x,o.y(x,z)-.26,z],[x,12.19,z],.149,pine,9)
   t.box(2,12.14,z,9.67,.237,.182,pine)
   solid(x,z,.179,7,12.42)
  }
  for(let j=0;j<24;j++){
   const u=2+s*(4.64+rng()*.41),v=-72.23-rng()*6
   o.plants.push([j%4?'Ivy':'Blossom',u,8.6+3.42*rng(),v,1.08,1.13,1.04,j%4?0x496a3a:0xc25749,j])
  }
 }
 for(let j=-4;j<=4;j++)t.box(2+j,12.23,-74.4,.139,.112,7.84,cherry)
 mark(2,-61,19,19)
 f.done()
}

// Open maintenance shed, with real side lights, warped ribs on a wooden
// cradle and a gantry chain above the hull. The loading apron continues
// outside the door; the central slip is kept clear for a moving castle.
export function hullRoom(o,x,z,w,d,h,Y,wall){
 fitGalleries(o,false)
 const {main:b,trim:t,lot,mark,solid}=o
 const f=fittings(o,'修船場'),n=f.small,Z=z+d*.5,U=x-w*.5,V=z-d*.5
 const hi=Y+h,sill=Y+2.173,top=Y+6.37,steel=0x40505b,paint=0x397782
 b.box(x,Y-5.04,z,w+.1,10.02,d+.11,0x79736e)
 b.box(x,Y+h/2,V,w,h,.52,wall);lot(x,V,w,.53,Y-1,hi)
 lot(x,z,w,d,hi,hi+w*.235)
 b.box(x,Y+7.31+(h-7.31)*.5,Z,w,h-7.31,.51,wall)
 lot(x,Z,w,.57,Y+7.19,hi)
 const pocket=(w-13.21)/2
 for(const s of [-1,1]){
  const a=x+s*(6.61+pocket/2)
  b.box(a,Y+3.72,Z,pocket,7.44,.57,wall)
  lot(a,Z,pocket,.62,Y-.55,Y+7.59)
  const u=x+w*.5*s
  for(const [lo,up] of [[Y-.49,sill],[top,hi]])b.box(u,(lo+up)/2,z,.62,up-lo,d,wall)
  lot(u,z,.71,d,Y-.75,hi)
  for(let j=0;j<9;j++){
   const v=V+d*j/9
   b.box(u,Y+h*.5,v,.74,h,.57,wall)
   f.window(u,sill,v+d/18,d/9-.53,top-sill,PI/2,steel,3)
  }
  for(const v of [V+.17,Z-.17])b.box(u,Y+h*.5,v,.74,h,.91,wall)
  for(const v of [V+6,V+17,V+28,V+39]){
   t.beam([x,hi+w*.219,v],[u,hi-.21,v],.231,steel,6)
   t.beam([x,hi-.22,v],[u,hi-.22,v],.156,steel,6)
   for(let k=0;k<4;k++){
    const v0=u-s*k*w*.125,v1=u-s*(k+1)*w*.125
    const low=[v0,hi-.22,v],high=[v1,hi-.19+.219*w*(k+1)*.25,v]
    n.beam(low,high,.11,steel,5)
    n.beam([v1,hi-.21,v],high,.079,steel,5)
   }
  }
  const dx=x+s*2.91
  t.box(dx,Y+.049,z,.122,.076,d,steel)
  t.box(dx,Y+.079,z,.187,.046,d,0x808482)
  for(let j=0;j<16;j++)n.box(dx,Y+.064,V+1+j*2.87,.59,.076,.182,walnut)
  for(let j=0;j<50;j++){
   const k=x+s*(4.21+.11*sin(j*.83)),v=V+.414+j*.895
   if(j%11!==0)n.box(k,Y+.031,v,.217,.027,.87,0xce9e4b)
  }
 }
 for(let j=0;j<10;j++){
  t.box(x,Y+.007,V+(j+.5)*4.6,w-.62,.033,4.55,shade(0x938c79,.89+.087*sin(j*.52)))
  if(j%2)for(const s of [-1,1])f.lamp(x+7.7*s,Y+8.13,V+j*4.6,hi,.814)
 }
 const hx=x-6.813,hz=z-.662
 function plank(side,q,u){
  const stem=Math.max(0,sin(PI*q))**.72
  const beam=(2.97+.47*cos(PI*q))*stem+.052
  return [hx+side*beam*(.152+.85*sin(1.63*u)),Y+1.25+2.89*u+.71*(2*q-1)**4,hz+19.14*(q-.5)+u**3*(q-.5)*1.41]
 }
 for(const s of [-1,1]){
  for(let j=0;j<21;j++){
   const l=j/21,r=(j+1)/21
   for(let i=0;i<8;i++){
    const u=i/8,a=(i+1)/8
    if(i<5||s<0||j<4||j>18)b.quad(plank(s,l,u),plank(s,r,u),plank(s,r,a),plank(s,l,a),i===7?ivory:i===6?pine:i<3?wine:cherry,.88+.13*cos(i*3.12+j*.33))
    if(j%2===0)n.beam(plank(s,l,u),plank(s,l,a),.093,0xdda76b,6,.072,false)
   }
   t.beam(plank(s,l,.975),plank(s,r,.975),.119,walnut,7)
  }
  for(let j=-2;j<=2;j++){
   const v=hz+3.34*j
   t.box(hx,Y+.426,v,6.35,.53,.58,walnut)
   t.beam([hx+s*2.866,Y+.552,v],[hx+s*1.46,Y+2.13,v],.21,0xaf754c,5)
  }
 }
 t.box(hx,Y+1.11,hz,.32,.46,18.97,walnut)
 lot(hx,hz,6.592,20.33,Y-.18,Y+4.91)
 f.rect(hx,Y+.041,hz,7.41,20.64)
 mark(hx,hz,7.5,18.3)
 // The steel bearing and roller track frame the water on the way out.
 for(const s of [-1,1]){
  const cx=x+6.671*s
  t.box(cx,Y+3.69,Z-.365,.425,7.43,.491,steel)
  t.box(cx,Y+1.037,Z-.632,.462,1.944,.137,0xd9882b)
  for(let j=0;j<15;j++){
   const p=Y+.29+j*.421
   n.ell(cx,p,Z-.611,.045,.045,.038,0x747d7e,6,3)
   if(j<4)t.beam([cx-.201,Y+.211+j*.436,Z-.73],[cx+.202,Y+.37+j*.436,Z-.73],.071,0x242833,4)
  }
  for(let j=0;j<5;j++){
   const u=x+s*(8.1+2.43*j)
   t.box(u,Y+3.41,Z-.336,.274,6.68,.267,steel)
   t.box(u+s*1.019,Y+1.198,Z-.317,2.71,2.36,.134,0x39616a)
   t.beam([u,Y+2.42,Z-.421],[u+s*2.41,Y+5.43,Z-.421],.122,steel,5)
  }
  const d=Z-.726
  t.beam([x+s*6.33,Y+7.27,d],[x+s*4.32,Y+7.27,d],.163,0x45555d,6)
  n.beam([x+s*5.72,Y+6.12,d],[x+s*5.72,Y+7.26,d],.041,bronze,5)
  n.beam([x+s*5.72,Y+6.09,d],[x+s*5.72,Y+6.29,d],.382,0xad5232,10,.122)
  f.lamp(x+s*4.42,Y+5.81,Z-2.52,Y+7.081,.593)
 }
 t.box(x,Y+7.044,Z-.777,29.47,.333,.29,0x516578)
 t.box(x,Y+6.86,Z-.917,29.47,.079,.164,0x1a333c)
 for(let j=-5;j<=5;j++)f.window(x+j*2.88,Y+7.56,Z-.45,2.718,1.927,0,steel,2)
 // Travelling hoist and load chains, high enough to clear the walkway.
 t.box(hx,hi-.86,z,.432,.711,d-1.78,steel)
 t.box(hx,hi-1.58,hz+1.72,1.31,.693,2.11,0xd78238)
 for(let j=0;j<23;j++){
  const y=hi-1.78-j*.248
  const dia=j%2?.125:.02
  for(const sign of [-1,1])n.beam([hx+sign*dia,y,hz+1.72],[hx+sign*dia,y-.279,hz+1.72],.032,dark,5)
 }
 for(let k=0;k<17;k++){
  const curve=u=>[hx+.361*sin(u),hi-7.37+.361*cos(u),hz+1.72]
  n.beam(curve(k*.27),curve((k+1)*.27),.061,steel,5)
 }
 // Work table, plan sheets, overhead battens and timber stock.
 for(let j=0;j<3;j++){
  const u=x+11.8,v=V+6.93+j*9.291
  t.box(u,Y+.977,v,3.27,.155,5.72,0xb37749)
  lot(u,v,3.37,5.82,Y-.21,Y+1.33)
  for(const a of [-1,1])for(const b of [-1,1])t.box(u+a*1.363,Y+.54,v+b*2.53,.173,1.072,.189,walnut)
  n.box(u,Y+1.061,v,2.03,.014,2.77,ivory)
  for(let k=0;k<7;k++)n.box(u+.239*(k-3),Y+1.074,v,.023,.014,2.37-.19*Math.abs(k-3),steel)
  for(const s of [-1,1])n.beam([u-.99,Y+1.156,v+s*1.38],[u+.99,Y+1.156,v+s*1.38],.113,ivory,9)
  f.rect(u,Y+.034,v,3.73,6.04)
 }
 for(let j=0;j<16;j++)t.box(x+15.84+j%3*.45,Y+.15+Math.floor(j/3)*.232,Z-7.34,.438,.221,11.72,j%3?cherry:copper)
 lot(x+16.28,Z-7.34,1.53,12.3,Y-.1,Y+1.83)
 f.done()
}
// An open-sided boat shelter. Dry landing and covered workbench are on
// matching ground. The dark roof is held up by visible lashed frames.
export function netRoom(o,x,z,w,d,col){
 const {trim:t,main:b,lot,solid}=o,Y=3.2
 const f=fittings(o,'織網亭'),n=f.small
 for(let i=0;i<25;i++){
  const u=x+(i-12)*.937
  t.box(u,Y-.091,z,.921,.244,d*1.346,shade(0xb57d47,.933+.153*sin(i*3.64)))
  for(const side of [-1,1])n.ell(u,Y+.037,z+side*6.68,.031,.019,.031,dark,5,3)
 }
 const P=(u,y,v)=>[x+u,Y+y,z+v]
 for(const a of [-11.34,0,11.34]){
  for(const v of [-6.6,-3.74,3.96,6.6]){
   solid(x+a,z+v,.267,Y-.31,Y+4)
   for(let i=0;i<5;i++)n.beam(P(a,2.91+.076*i,v),P(a,2.963+.076*i,v),.229,i%3?0x997449:linen,8)
  }
  t.beam(P(a,3.54,-7),P(a,3.54,7),.194,walnut,7)
  const end=a*.61
  for(const side of [-1,1])t.beam(P(a,3.51,side*6.77),P(end,13.1,0),.158,cherry,6)
 }
 for(const v of [-6.63,-3.74,.02,3.96,6.63])t.beam(P(-11.88,3.71,v),P(11.88,3.71,v),.169,cherry,7)
 for(let i=0;i<47;i++){
  const u=-10.93+.473*i
  t.box(...P(u,1.748,6.55),.438,3.42,.22,shade(0xb67b45,.84+.109*sin(5*i)))
 }
 lot(x,z+6.55,22.53,.318,Y-.36,Y+3.95)
 const v=3.81
 t.box(...P(4.71,.941,v),7.84,.171,1.62,0xb08257)
 for(const u of [1.42,5,8.22])for(const a of [-.47,.47])t.box(...P(u,.446,v+a),.188,.902,.16,walnut)
 lot(x+4.71,z+v,8.16,1.93,Y-.2,Y+1.32)
 f.rect(x+4.71,Y+.048,z+v,7.87,2.42)
 for(let i=0;i<6;i++){
  const q=P(2.74+i*.774,1.078,v)
  n.beam(q,P(2.74+i*.774,1.37,v),.254,i%2===0?col:ivory,9)
  n.beam(P(2.74+i*.774,1.38,v),P(2.74+i*.774,1.68,v),.045,cherry,6)
 }
 // A broad hand-knotted net with a cork line, suspended away from the door.
 const net=(u,v)=>P(-10.781+8.41*u,3.47-2.12*v-.64*sin((u*.84+.11)*PI),-.51+.3*sin(v*3.6+u*6.9))
 for(let i=0;i<=20;i++)for(let j=0;j<5;j++)n.beam(net(i/20,j/5),net(i/20,(j+1)/5),.019,0xc39e63,4,.017,false)
 for(let j=0;j<=8;j++)for(let i=0;i<16;i++)n.beam(net(i/16,j/8),net((i+1)/16,j/8),.016,0x8a653c,4,.016,false)
 for(let i=0;i<=10;i++)n.ell(...net(i/10,1),.113,.163,.12,i%2?ivory:0xcf6a3b,7,4)
 lot(x-6.59,z-.52,8.48,.68,Y+.47,Y+3.51)
 for(let j=0;j<6;j++){
  const u=-8.68+j*.67
  t.beam(P(u,.046,5.87),P(u+.21,2.74,6.28),.066,cherry,7)
  n.ell(...P(u+.026,.57,5.986),.173,.481,.073,j%2?col:ivory,9,5)
 }
 f.lamp(x+4.4,Y+2.84,z+1.77,Y+3.76)
 f.done()
}
