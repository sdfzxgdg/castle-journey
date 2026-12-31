import {strand77} from './port77-beach.mjs.js'
// The lagoon is worked by hand. Keep the launch chute, the bird's tidal
// strip and the E to net-house route open. No object here moves the player.
import {batch,random,shade,PI,tau,sin,cos,max,min} from '../sculpt.mjs.js'
import {ropes,ease} from '../quays.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {districtParts,hawser,abutment,oak,wax,iron,tar,pale} from './dock52-craft.mjs.js'
const coir=0xa77948,mat=0xd2ae6e,net=0x52543c,dye=0x236d70,carmine=0xb54122,linen=0xf5e3b6

function strandBoat(o,b,n,x,z,s,paint,raised){
 const y=o.y,L=6.38
 const lo=y(x,z-4.4),hi=y(x,z+4.4),tilt=(hi-lo)/8.8
 const base=v=>(lo+hi)*.5+.411+(v-z)*tilt
 const p=(k,u,v)=>{
  const Z=z+u*(L+.33*v)
  return [x+k*(.107+1.19*sin(v*1.314))*(1-.956*u*u),base(Z)+.948*v**1.38+.687*u**4+.253*v*u*u,Z]
 }
 const m=o.main
 for(const k of [-1,1]){
  for(let i=0;i<18;i++){
   const a=i/9-1,c=(i+1)/9-1
   for(const [q,w,col] of [[0,.33,tar],[.33,.56,paint],[.56,.82,paint],[.82,.946,linen],[.946,1,paint]])
    m.quad(p(k,a,q),p(k,a,w),p(k,c,w),p(k,c,q),col,.9+.09*sin(i*.76))
   b.beam(p(k,a,1),p(k,c,1),.079,oak,5)
   if(i%2===1){
    const V=[0,.39,.68,.94]
    for(let j=0;j<3;j++)n.beam(p(k,a,V[j]),p(k,a,V[j+1]),.064,coir,5,.061,false)
   }
  }
  const A=v=>{const h=p(1,k,v);return [x,h[1],h[2]]}
  m.beam(A(0),A(1.13),.154,oak,6,.089)
  b.beam(A(1),A(1.33),.125,paint,6,.047)
 }
 for(let j=-2;j<=2;j++){
  const u=j*.265,Z=z+u*L
  b.box(x,base(Z)+.599,Z,2.23*(1-u*u),.113,.421,coir)
 }
 // Palm rollers are fitted to the grade. Hull and float sit on them.
 for(const v of [-4.38,-1.87,1.11,4.38]){
  const Z=z+v,H=base(Z)+.687*(v/L)**4-.138
  b.beam([x-s*1.53,H,Z],[x+s*3.67,H,Z],.171,0x735034,8,.198)
  for(const q of [-1,1]){
   const U=x+q*.844,Y=y(U,Z)
   b.box(U,(Y+H)/2-.08,Z,.47,max(.23,H-Y+.193),.64,tar)
  }
 }
 const float=v=>[x+s*(3.14-.16*v*v),base(z+v*4.88)+.169+.439*v**4,z+v*4.88]
 for(let j=-7;j<7;j++){
  const v=j/7,c=(j+1)/7
  b.beam(float(v),float(c),.23-.17*v**4,paint,7,.23-.17*c**4,false)
 }
 for(const u of [-.51,.51]){
  const A=float(u),Z=A[2],H=base(Z)+1.021
  b.beam([x-1.117*s,H,Z],[x+2.83*s,H+.14,Z],.126,oak,7,.099)
  b.beam([x+2.83*s,H+.14,Z],A,.099,oak,7)
  for(const q of [1.038,2.674])n.beam([x+s*q,H+.122,Z],[x+s*(q+.12),H+.122,Z],.162,wax,9)
 }
 const foot=base(z)+.33,tip=foot+(raised?7.83:5.16)
 b.beam([x,foot,z],[x+.374*s,tip,z+.63],.132,oak,8,.059)
 const aft=[x+.349*s,tip-.071,z+.61]
 for(const u of [-1,1])ropes(n,aft,p(u,.64*u,.93),.083,.022,tar)
 // Lateen reef. A free edge turns in the sea breeze; battens, bolt
 // rope and cut panels follow one surface instead of a flat triangle.
 const point=(a,k)=>{
  const U=raised?1:.39,V=raised?1:.37
  const Y=foot+1.03 + a*(6.72*V+1.71)-k*a*6.79*V+tilt*(8.75*a-4.73)
  return [x+s*(-1.26+3.65*a-.37*k*a+.679*sin(a*PI)*sin(k*PI)),
          Y+.132*sin(a*PI)*k,
          z-4.73+8.75*a-.61*a*k+.422*sin(k*PI)*a*U]
 }
 b.beam(point(0,0),point(1,0),.103,oak,7,.057)
 b.beam(point(0,1),point(1,1),.082,oak,7,.061)
 for(let i=0;i<10;i++){
  const a=i*.1,c=(i+1)*.1
  for(let j=0;j<7;j++){
   const u=j/7,v=(j+1)/7
   const color=j===0||j===6||i===9?paint:i===7?shade(paint,1.28):linen
   b.quad(point(a,u),point(c,u),point(c,v),point(a,v),color,.74+.22*cos(.71*i-j*.417))
   if(i===3||i===6||i===9)n.beam(point(a,u),point(a,v),.016,coir,4,.016,false)
  }
 }
 ropes(n,aft,point(.56,0),.074,.028,tar)
 ropes(n,point(1,1),p(1,.849,1),.157,.024,oak)
 hawser(n,x,base(z+1.7)+.659,z+1.7,.36)
 o.lot(x+s*.83,z,5.44,12.42,min(lo,hi)-.64,base(z)+2.43)
 o.solid(x,z,.255,foot,tip)
 o.lot(x+s*.59,z,3.44,8.48,foot+2.04,tip+1.69)
 o.mark(x,z,3.16,7.31,.81)
}
// Two open throats, flexible ribs and bands distinguish the lobster
// creels from the floats and coiled line on the spreader's rail.
function creel(b,n,o,x,z,R=.68){
 const Y=o.y(x,z)+.039,L=2.44*R
 const P=(u,a)=>[x+R*.851*cos(a)*(.78+.24*sin(PI*u)),Y+R*(.547+.608*sin(a))*(.866+.132*sin(PI*u)),z+(u-.5)*L]
 for(const v of [0,.16,.54,.91,1])for(let j=0;j<12;j++)b.beam(P(v,j*tau/12),P(v,(j+1)*tau/12),.041,j%3?coir:oak,4,.041,false)
 for(let j=0;j<17;j++){
  const a=j*tau/17
  n.beam(P(0,a),P(.5,a),.026,mat,4,.027,false)
  n.beam(P(.5,a),P(1,a),.026,mat,4,.023,false)
  n.beam(P(0,a),[x+.193*R*cos(a),Y+.52*R+.193*R*sin(a),z-.42*R],.019,net,4,.019,false)
 }
 o.lot(x,z,R*1.65,L,Y-.17,Y+R)
 o.mark(x,z,R*1.56,R*1.72,.61)
}
// The work cloth hangs off the route, never across the Q path.
function rack(o,b,n,x,z,span,colour){
 const Y=max(o.y(x-span/2,z),o.y(x+span/2,z))+.147,H=Y+2.281
 const P=(u,v)=>[x+span*(u-.5),H-.316*sin(u*PI)-1.74*v+.139*sin(9*u)*v,z+.24*sin(11*u+2*v)*v]
 for(const k of [-1,1]){
  const X=x+k*span*.5,T=o.y(X,z)
  b.beam([X,T-.26,z],[X,H+.49,z],.132,oak,7,.094)
  b.beam([X,T-.11,z+1.03],[X,H-.28,z],.075,oak,5)
  n.beam([X,H-.19,z],[X,H+.09,z],.154,mat,7)
  o.solid(X,z,.157,T-.31,H+.39)
 }
 ropes(b,P(0,0),P(1,0),.31,.051,coir)
 for(let i=0;i<21;i++){
  const u=i/20
  if(i%2===0)b.ell(...P(u,0),.119,.14,.186,i%3?colour:linen,7,4)
  if(i<20){
   b.beam(P(u,1),P((i+1)/20,1),.034,net,4)
   for(let j=0;j<8;j++){
    const k=(j%2===0?.62:.16)/20
    n.beam(P(u+k,j/8),P(u+.05-k,(j+1)/8),.013,net,4,.013,false)
    n.beam(P(u+.05-k,j/8),P(u+k,(j+1)/8),.013,0x9c8c62,4,.013,false)
   }
  }
 }
 o.lot(x,z,span,.43,Y+.22,H)
 o.mark(x,z,span*.65,.811,.58)
}


// Real deck offsets are taken from the wharf. A tied palm canopy marks
// the first dry planks. Matching soles and ceiling leave full headroom.
function crown(o,b,n,a){
 const {u:x,v:z,dir,at,width:w}=a
 const Z=z+1.48*dir,Y=at(1)+3.61,A=w*.5+.27,L=4.56
 for(const k of [-1,1]){
  const X=x+k*A
  for(const sign of [-1,1]){
   const V=Z+sign*L*.5
   b.beam([X,o.y(X,V)-1.41,V],[X,Y+.35,V],.139,oak,7,.108)
   b.beam([X,Y-.896,V],[X-k*.78,Y+.017,V],.099,coir,5)
   b.beam([X,Y-1.147,V],[X,Y,V-sign*.87],.092,oak,5)
   n.beam([X,Y-.12,V],[X,Y+.137,V],.179,mat,7)
   o.solid(X,V,.17,o.y(X,V)-.72,Y)
  }
  b.box(X,Y,Z,.217,.197,L+.63,coir)
 }
 for(let i=0;i<15;i++){
  const P=(a,k)=>[x+(a-.5)*2.22*A,Y+.49*sin(a*PI)+.137*k*k,Z+k*L*.589]
  const a=i/15,c=a+.067
  b.quad(P(a,-1),P(c,-1),P(c,1),P(a,1),i%5?shade(mat,.89+.12*sin(i)):dye)
  for(const s of [-1,1]){
   n.beam(P(a,s),P(c,s),.049,coir,4)
   const p=P(a,s),q=P(c,s)
   n.quad(p,q,[q[0],q[1]-.183,q[2]],[p[0],p[1]-.24,p[2]],i%5?mat:dye)
  }
 }
 o.lot(x,Z,w+1.31,L+.8,Y-.118,Y+.69)
}
function tide(o,b,n){
 const r=random(22471)
 for(let j=0;j<102;j++){
  const x=(j%2?1:-1)*(15.66+48*r())
  if(Math.abs(x+57)<3.3||Math.abs(x-51)<3.24)continue
  let a=-46,e=16
  for(let i=0;i<11;i++){
   const m=(a+e)/2
   if(o.y(x,m)>1.71)e=m;else a=m
  }
  const z=(a+e)*.5+(r()-.44)*2.81,Y=o.y(x,z)
  if(Y<.42||Y>2.2||Math.abs(x+36)<1.28&&Math.abs(z+20)<1.69)continue
  const len=.38+r()*.68
  if(j%5===1)b.beam([x,Y+.035,z],[x+len,o.y(x+len,z+.176)+.042,z+.176],.063,0x76563c,5,.033)
  for(let k=0;k<4;k++){
   const v=z+.81*(r()-.46),u=x+r()*.53
   const a=tau*r(),d=.045+.093*r(),c=k===2?0xddcba9:0x685b37
   const p=(t,vv)=>{
    const x=u+cos(a)*t*d+sin(a)*d*vv,z=v+sin(a)*t*d-cos(a)*d*vv
    return [x,o.y(x,z)+.009+d*(.174*(1-t*t)-.096*vv*vv+.049*sin(7*t)),z]
   }
   for(let m=0;m<4;m++){
    const l=m*.5-1,h=l+.5
    n.quad(p(l,-.374*(1.079-l*l)),p(l,.324*(1.049-l*l)),p(h,.324*(1.049-h*h)),p(h,-.374*(1.079-h*h)),c,.92+.124*sin(m))
   }
  }
 }
 // Wind collects fragments of grass and palm leaves in short curving
 // belts beside the track, leaving the signal operator's sightline.
 for(const s of [-1,1])for(let j=0;j<22;j++){
  const x=s*(17.61+.91*j),z=8.67+4.36*sin(j*.284+s)+1.83*r()
  if(s<0&&x< -23&&z<10)continue
  if(j%3===0)b.beam([x,o.y(x,z),z],[x+.78,o.y(x+.78,z+.748)+.107,z+.748],.119,0x9b744a,6,.057)
  for(let i=0;i<14;i++){
   const U=x+1.46*(r()-.5),V=z+1.68*(r()-.5),Y=o.y(U,V)
   const a=r()*tau,R=.22+.44*r(),tone=i%3?0x869044:0xa0ab69
   const p=(u,v)=>[U+.04*v+.41*R*u*u+cos(a)*R*u*.66,Y+R*(u-.31*u*u),V-.076*v+sin(a)*R*u*.62]
   for(const q of [0,.5])n.quad(p(q,-1),p(q,1),p(q+.5,.76-q),p(q+.5,q-.76),tone,.71+.54*q)
  }
 }
}
function pennant(o,sign){
 const x=25*sign,z=-5+6*sign,Y=o.y(x,z),h=7.7
 const flag=batch(),b=o.trim
 const color=sign>0?dye:carmine
 b.beam([x,Y-.39,z],[x,Y+h,z],.154,oak,7,.116)
 o.solid(x,z,.165,Y-.5,Y+h)
 for(const s of [-1,1]){
  const X=x+s*1.26,Z=z+2.19
  // A low split brace sits on the landward side of the mast.
  b.beam([X,o.y(X,Z)-.17,Z],[x,Y+2.38,z],.086,coir,6,.062)
  if(s===1)b.beam([x,Y+2.37,z],[x,Y+2.58,z],.175,mat,8)
  o.solid(X,Z,.128,o.y(X,Z)-.27,o.y(X,Z)+.74)
 }
 const p=(u,v)=>[3.19*u,-.717*u-1.574*v*(1-u*.914),.36*sin(8*u+.43*v)*u]
 for(let j=0;j<11;j++){
  const a=j/11,e=(j+1)/11
  flag.quad(p(a,0),p(e,0),p(e,1),p(a,1),j===2?linen:color)
 }
 const mesh=o.part(flag,'潟湖・泊地信號帆')
 mesh.position.set(x,Y+h-.31,z)
 o.motions.push((a,t)=>{
  const hoist=ease(a/1.06)*(1-ease((a-20.1)/2.9))
  mesh.position.y=Y+h-1.33+1.17*hoist
  mesh.rotation.y=.16*sin(2.43*t+x)-.26
  mesh.rotation.x=.137*sin(2.76*t+z)+.069*cos(5.47*t+x)
  mesh.rotation.z=.054*cos(3.16*t+x)
 })
}
export function fishingBeach(o){
 const [b,n,done]=districtParts(o,'潟湖・曬網泊地')
 for(const a of wharfs)if(a.id===12){
  abutment(o,a,b,n)
  crown(o,b,n,a)
 }
 strandBoat(o,b,n,-29.73,-4.75,-1,carmine,true)
 strandBoat(o,b,n,29.9,-12.66,1,dye,false)
 for(const k of [-1,1])pennant(o,k)
 rack(o,b,n,-39.51,-1.13,7.29,carmine)
 rack(o,b,n,40.34,-8.65,8.48,dye)
 for(const [x,z,k] of [[-44.1,1,.67],[-42.8,1.36,.52],[-38,1.78,.69],[36.24,-6.21,.81],[37.7,-5.83,.46],[-61.38,21.24,.611],[47,-4.17,.77]])creel(b,n,o,x,z,k)
 for(const [x,z] of [[-25,-10.46],[-40.89,.14],[37.87,-7.51],[47.61,-5.82]])hawser(n,x,o.y(x,z)+.086,z,.467,wax)
 tide(o,b,n)
 strand77(o,n)
 done()
}

