import {strand77} from './art/port77-beach.mjs.js'
import {batch,random,shade,sin,cos,tau,PI,max,min} from './sculpt.mjs.js'
import {iron,mahogany,paper,linen,blue,vermilion,brass,cedar,ink,ropes,buoy} from './quays.mjs.js'
import {tideGarden} from './art/cove52-garden.mjs.js'
import {canvas,takeout} from './art/cove52-landing.mjs.js'
// Laminated ash propeller on the repair jig. A strip bends across its
// chord, with a changing pitch and a brass leading edge at the tips.
function propeller(o,x,y,z){
 const t=o.trim,n=o.near
 const P=(s,u,v)=>{
  const len=.1+u*2.62,r=.139+.181*sin(PI*u**.95)-.131*u**8
  const a=s*(len-.261*r*v),b=s*(.261*len-.17*sin(PI*u)+r*v)
  return [x+a,y+b,z+(.126+.207*(1-u))*(1-.72*v*v)+.157*s*v*(1-u)]
 }
 for(const s of [-1,1]){
  for(let i=0;i<13;i++)for(let j=0;j<6;j++){
   const u=i/13,v=j/3-1,e=(i+1)/13,f=(j+1)/3-1
   const c=i===11?0xf8be47:j===5?0xd5a252:j%2?0x98552a:0xb16b39
   t.quad(P(s,u,v),P(s,u,f),P(s,e,f),P(s,e,v),c)
  }
  const u=x+.723*s
  t.beam([x-.17*s,y-.09,z+.55],[u,y-1.83,z+.84],.097,mahogany,5)
  t.box(u,y-1.78,z+.54,.191,.264,1.08,cedar)
 }
 for(const [a,b,r,c] of [[-.21,.63,.287,iron],[-.264,-.18,.321,0xb97732],[-.34,-.25,.145,ink]]){
  t.beam([x,y,z+a],[x,y,z+b],r,c,14)
 }
 for(let j=0;j<7;j++){
  const a=tau*j/7,X=x+.23*cos(a),Y=y+.23*sin(a)
  n.beam([X,Y,z-.307],[X,Y,z-.255],.039,brass,6)
 }
}
function work(o,x,z){
 const {main:b,trim:t,near:n,y,lot,pick,mark}=o,Y=y(x,z)
 for(let a of [-1,1])for(let k of [-1,1])t.box(x+2.6*a,Y+.38,z+.75*k,.165,1.68,.173,mahogany)
 t.box(x,Y+1.13,z,6.1,.217,1.99,cedar);lot(x,z,6,2,Y-.4,Y+1.25)
 const A=Y+1.24
 for(let i=0;i<6;i++){
  // Preserve the local branch stream used for the canopy positions.
  const c=pick([vermilion,ink,paper]),a=i<3?-1:1
  let u=x+a*(2.64-i%3*.48),v=z+.43*(i%2),h=.384-.028*i
  n.beam([u,A,v],[u,A+h,v],.186,c,11)
  for(let k of [.014,h*.55,h-.017])n.beam([u,A+k,v],[u,A+k+.033,v],.192,k>h*.5?0xcdbea0:iron,11)
  n.beam([u,A+h+.029,v],[u,A+h+.045,v],.128,0x324b50,10)
  if(i%2)n.beam([u,A+h,v],[u+.23,A+h+.57,v-.1],.034,cedar,6,.052)
 }
 t.box(x,A-.27,z+.81,5.73,.32,.13,mahogany)
 n.box(x,A+.023,z-.124,2.53,.037,1.17,0xe8cf93,-.098)
 for(const s of [-1,1]){
  let a=x+s*1.17
  n.beam([a+.056,A+.09,z-.73],[a-.069,A+.09,z+.55],.083,linen,10)
 }
 // The inlet drawn in ink doubles as a little cue to the safe channel.
 for(let i=0;i<19;i++){
  const P=j=>[x+.937*cos(j*.247),A+.047,z-.18+.391*sin(j*.247)]
  n.beam(P(i),P(i+1),.021,0x626b53,4,.021,false)
 }
 n.box(x+.388,A+.074,z+.09,.56,.046,.05,0x754425,-.43)
 for(let side of [-1,1]){
  t.beam([x+2.6*side,Y+.19,z-.78],[x+2.6*side,Y+.999,z+.68],.071,mahogany,5)
  t.box(x+2.6*side,Y+.2,z,.28,.133,1.87,cedar)
 }
 propeller(o,x,Y+2.327,z+1.04)
 o.lot(x,z+1.49,2.19,1.017,Y-.39,Y+2.63)
 for(let i=0;i<8;i++){
  const u=x+6.9+(i%3)*1.34,v=z+Math.floor(i/3)*1.37,l=y(u,v)
  t.beam([u,l-.17,v],[u,l+1.64,v],.584,i%2?vermilion:blue,15)
  n.beam([u+.32,l+1.679,v],[u+.32,l+1.755,v],.076,ink,7)
  for(let h of [.21,1.23,1.63])t.beam([u,l+h,v],[u,l+h+.077,v],.606,h>1?linen:iron,15)
  o.solid(u,v,.55,l-.21,l+1.68);mark(u,v,1.18,1.31)
 }
}
function beachChair(o,x,z){
 const b=o.trim,n=o.near,y=o.y(x,z),stripe=x>0?0xc54324:0x206269
 const p=(u,h,v)=>[x+u,y+h,z+v]
 // Offset rails share a pivot, with the buried end of each leg extended
 // along its own slope to meet this side of the beach.
 for(const s of [-1,1]){
  for(const [u,h,v,col] of [[.6,.83,-.71,cedar],[.523,1.53,.92,mahogany]]){
   const at=t=>p(s*u,.46+t*(h-.46),-.15+t*(v+.15))
   let t=-1
   for(let i=0;i<3;i++){const [X,,Z]=at(t);t=(o.y(X,Z)-y-.53)/(h-.46)}
   b.beam(at(t),at(1),.063,col,6)
  }
  n.beam(p(s*.458,.46,-.15),p(s*.667,.46,-.15),.046,iron,7)
  n.beam(p(s*.65,.46,-.15),p(s*.694,.46,-.15),.075,brass,9)
 }
 for(const [h,v] of [[.83,-.71],[1.53,.92]])b.beam(p(-.61,h,v),p(.61,h,v),.065,cedar,8)
 // Both selvages run continuously around the crossbars. A shallow
 // catenary between them keeps the woven stripes under tension.
 const sling=(u,t)=>p(u*.47,.884+.70*t-3.16*t*(1-t)-.065*(1-u*u)*sin(PI*t),-.71+1.63*t-.086*sin(PI*t))
 for(let i=0;i<10;i++){
  const a=i/10,d=(i+1)/10
  for(let j=0;j<9;j++){
   const l=j*2/9-1,r=l+2/9
   b.quad(sling(l,a),sling(l,d),sling(r,d),sling(r,a),j%2?linen:stripe,.96-.21*sin(PI*a))
  }
  for(const s of [-1,1])n.beam(sling(s,a),sling(s,d),.017,linen,4,.017,false)
 }
 if(x>0){
  n.beam(p(-.402,1.373,.702),p(.402,1.373,.702),.104,linen,12)
  for(const s of [-1,1])n.beam(p(s*.308,1.373,.702),p(s*.353,1.373,.702),.109,stripe,12)
 }
 o.solid(x,z,.64,y-.14,y+1.43);o.mark(x,z,1.22,1.49)
}
function parasol(o,x,z){
 const t=o.trim,n=o.near,y=o.y(x,z),top=y+3.78
 const point=(panel,i,r,hem=0)=>{
  const a=(panel+i)*tau/12,w=(2.94-.128*sin(i*PI))*r
  return [x+w*cos(a),top-.32*r-.772*r*r-w*.111*cos(a)-.096*r*sin(PI*i)-hem,z+w*sin(a)]
 }
 for(let p=0;p<12;p++){
  const c=p%2?0xe8e2bf:0x327989
  const edge=point(p,0,1)
  for(let i=0;i<4;i++){
   const a=i/4,b=(i+1)/4
   for(let j=0;j<4;j++){
    const u=.014+.986*j/4,v=.014+.986*(j+1)/4
    t.quad(point(p,a,u),point(p,b,u),point(p,b,v),point(p,a,v),c)
    if(i===0)n.beam(point(p,0,u,.021),point(p,0,v,.021),.024,mahogany,5,.024,false)
   }
   t.quad(point(p,a,1),point(p,b,1),point(p,b,1,.139+.085*sin(PI*b)),point(p,a,1,.139+.085*sin(PI*a)),c,.78)
  }
  n.beam([x,top-.92,z],point(p,0,.45,.035),.019,mahogany,5)
  n.ell(edge[0],edge[1],edge[2],.038,.048,.038,brass,6,3)
 }
 t.beam([x,y-.26,z],[x,top+.117,z],.076,0x845229,8,.054)
 t.beam([x,top-.036,z],[x,top+.114,z],.193,brass,10,.079)
 n.beam([x,top-1.01,z],[x,top-.858,z],.117,iron,8)
 o.solid(x,z,.128,y-.3,top+.13)
}
function cot(o,x,z){
 const y=o.y(x,z),b=o.trim,n=o.near
 b.box(x,y+.476,z,1.66,.151,3.18,0xaa8b62)
 b.box(x,y+.603,z,1.6,.121,2.86,0x4b605d)
 for(let s of [-1,1]){
  b.beam([x+s*.846,y+.476,z-1.74],[x+s*.846,y+.476,z+1.74],.074,cedar,7)
  b.beam([x-.795,y+.45,z+s*1.24],[x+.804,y-.157,z+s*1.24],.076,mahogany,6)
  b.beam([x+.795,y+.45,z+s*1.24],[x-.804,y-.157,z+s*1.24],.076,mahogany,6)
 }
 n.ell(x,y+.71,z+1.08,.71,.177,.391,linen,12,6,-.081,.074)
 for(let i=0;i<3;i++){
  const a=z-.844+.151*i
  n.box(x,y+.667,a,1.6,.017,i===1?.178:.037,linen)
 }
 b.beam([x-.72,y+.841,z-1.23],[x+.72,y+.841,z-1.23],.228,0x856c40,12)
 for(let s of [-1,1]){
  const a=x+.416*s
  n.beam([a-.039,y+.841,z-1.23],[a+.039,y+.841,z-1.23],.236,mahogany,12)
  n.box(a,y+1.071,z-1.23,.112,.033,.093,brass)
 }
 o.lot(x,z,1.76,3.23,y-.19,y+.828)
}
function strawMat(o,x,z){
 const n=o.near
 const P=(u,v)=>[x+u,o.y(x+u,z+v)+.047,z+v]
 for(let i=0;i<12;i++)for(let j=-6;j<6;j++){
  const a=-2.1+i*.35,h=j*.364
  const c=i===1||i===10?0x204d57:j===3||j===-4?0x9c4b32:0xb3925f
  n.quad(P(a,h),P(a,h+.364),P(a+.35,h+.364),P(a+.35,h),c,.87+.054*(i%2)+.035*(j%2))
 }
 for(let j=0;j<54;j++){
  const a=-2.071+j*.078
  for(let s of [-1,1]){
   n.beam(P(a,s*2.18),P(a+.02*sin(a*7),s*(2.239+.027*cos(j*3.7))),.017,0xac905b,4,.009,false)
  }
 }
}
// Sea thrift grows in the cracks above the wet sand. The exposed
// centreline stays clear for the returning walker and the seaplane.
function wrack(o){
 const r=random(55125),n=o.near
 const patches=[[-62,-25,8],[-42,-15,5],[-28,11,8],[32,8,10],[59,-19,8],[68,-38,8],[103,-42,9],[116,-27,11]]
 for(const [x,z,w] of patches){
  for(let i=0;i<8;i++){
   const a=i*2.399,t=w*(.26+.74*r()),u=x+t*sin(a),v=z+.76*t*cos(a),h=o.y(u,v)
   if(h<.81||h>17)continue
   let k=.36+r()**2*.92
   if(i%3===0)o.crags.push(['Chalk10',u,h-.18,v,k*1.51,k*.84,k,0xd3b492,a,.17])
   for(let j=0;j<3;j++){
    const x1=u+1.31*k*sin(a+j*1.98),z1=v+1.09*k*cos(a+j*1.98)
    const y1=o.y(x1,z1)-.07
    if(y1<.81)continue
    const L=k*(.67+r()*.56)
    for(let m=0;m<8;m++){
     const p=a+m*2.4,height=L*(.22+r()*.37),dx=.51*L*sin(p),dz=.47*L*cos(p)
     const tip=[x1+dx,y1+height,z1+dz]
     const f=(u,v,h)=>[x1+dx*u+dz*v,y1+h*height,z1+dz*u-dx*v]
     n.quad(f(.24,-.04,0),f(.47,-.1,.72),tip,f(.48,.079,.55),m%2?0x627138:0x909157)
     if(j===1&&m%2===0&&k>.44){
      const b=f(.19,0,0),c=f(.64,0,1.37)
      n.beam(b,c,.012,0x5c562e,4,.008,false)
      n.ell(...c,.069,.09,.061,m?0xb28aa4:0xd9a2ba,5,3,p,.16)
     }
    }
   }
   for(let j=0;j<12;j++){
    const a=u+(r()-.5)*4.13,b=v+(r()-.5)*3.01,H=o.y(a,b),s=(r()**2*.148+.042)
    if(H<.44)continue
    n.ell(a,H+.027,b,s*1.78,s*.84,s,j%3?0xb39c7e:0x806452,6,3,b,.24)
   }
  }
 }
}
function sock(o,x,z){
 const y=o.y(x,z),b=o.trim
 b.beam([x,y-.5,z],[x,y+11.85,z],.22,cedar,7,.097)
 const k=batch()
 for(let j=0;j<9;j++){
  const R=t=>.884-t*.063
  k.beam([j*.72,-.014*j*j,0],[(j+1)*.72,-.014*(j+1)**2,0],R(j),j%2?paper:vermilion,10,R(j+1),false)
 }
 const wind=o.part(k,'風向袋')
 wind.position.set(x,y+11.56,z)
 o.motions.push((a,t)=>{wind.rotation.y=.43+.27*sin(t*.79)+.08*sin(t*4);wind.rotation.z=.08*sin(t*2.6)})
 o.solid(x,z,.175,y-.21,y+12)
}
export function hideaway(o){
 canvas(o,46,-20,18,12,3.49,0xc8532f)
 canvas(o,-57,-9,12,9,3.08,blue)
 work(o,45,-17)
 sock(o,57,-35)
 beachChair(o,37,-31)
 parasol(o,35.16,-30.67)
 strawMat(o,41.2,-21.83)
 cot(o,51.81,-21.57)
 beachChair(o,-50,-16)
 takeout(o)
 tideGarden(o)
 wrack(o)
 strand77(o)
 buoy(o,45,-283,vermilion,1.16,true);buoy(o,122,-266,0x2d8067,1.24)
 buoy(o,-26,-109,vermilion,.91,true)
}
