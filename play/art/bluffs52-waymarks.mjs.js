// Local masonry for the keepers' trail and the sheltered kitchen plots.
// The cap and bed follow both ends of each parcel on the atlas.
import {random,shade} from '../sculpt.mjs.js'
import {course52} from './bluffs52-plan.mjs.js'
const {sin,cos,atan2,PI,max,min,hypot,ceil}=Math
const slate=0x495352,limestone=0xb69e7d,iron=0x283b3d,timber=0x70462d,salt=0xf6dfa9,bronze=0xb38a47,red=0xc04d31
const TAU=2*PI
export function wall52(o,b,n,path,h,w,r,detail=true){
 for(const [x,z,c,s,L] of course52(path)){
  const N=ceil(L/(detail?2.73:3.77)),a=-atan2(s,c)
  const P=(u,v,y)=>[x+c*u-s*v,y,z+s*u+c*v]
  const at=(t,v=0)=>o.y(x+c*t-s*v,z+s*t+c*v)
  let H=at(0)+h
  for(let i=0;i<N;i++){
   const u=L*i/N,d=L/N,v=u+d
   const top=H,end=H=at(v)+h+(i===N-1?0:(r()-.5)*.13)
   const base=min(at(u),at(v))-.37
   const face=(f,y=0)=>top+(end-top)*f+y
   const side=w*.5
   for(let j of [-1,1]){
    const k=j*side
    b.quad(P(u,k,base),P(v,k,base),P(v,k*.88,end),P(u,k*.88,top),0x766d5b,.819)
    if(!detail)continue
    // Staggered split faces rather than stacked uniform cuboids.
    for(let l=0;l<3;l++){
     const M=(l+i)%2?3:4
     for(let m=0;m<M;m++){
      const t=m/M+.009,f=(m+1)/M-.006,p=u+d*t,q=u+d*f
      const y=h*((l-2)*.338-.107),depth=k*(1.011-l*.041)+j*.027*r()
      const col=l===0?0x766857:l===1?0x96816b:m%3?0xa09078:0x808063
      const g=y+.16*h-.054
      n.quad(P(p,depth,face(t,y-.164)),P(q,depth,face(f,y-.188)),P(q,depth,face(f,g)),P(p,depth,face(t,g+.034)),col,.79+.347*r())
     }
    }
   }
   const m=detail?3:2
   for(let k=0;k<m;k++){
    const t=k/m+.002,f=(k+1)/m-.002,p=u+d*t,q=u+d*f
    const A=side*1.08+.029*r(),V=.076+.049*r(),col=shade(k%3?0xb4a07f:0x918974,.89+.21*r())
    const ring=[P(p,-A,face(t)),P(p,A,face(t)),P(q,A,face(f)),P(q,-A,face(f))]
    b.quad(...ring,col)
    for(let l=0;l<4;l++){
     const e=ring[l],g=ring[(l+1)%4],B=([x,y,z])=>[x,y-V,z]
     b.quad(B(e),B(g),g,e,col,.781)
    }
   }
   for(let j of [0,1])if(j?i===N-1:i===0){
    const t=j?v:u
    b.quad(P(t,-side,base),P(t,side,base),P(t,.88*side,face(j)),P(t,-.88*side,face(j)),0x80745d)
   }
   const [A,,B]=P((u+v)*.5,0,0)
   o.lot(A,B,d,w,base,max(end,top),-a)
   if(i%2===0)o.mark(A+.19,B+.22,2.26,1.73,.49)
  }
 }
}

function signal(o,b,n,x,z,yaw,sight){
 const y=o.y(x,z),s=sin(yaw),c=cos(yaw),P=(u,h,v)=>[x+(sight?-1:1)*c*u+s*v,y+h,z-(sight?-1:1)*s*u+c*v]
 b.box(...P(0,.39,0),.46,1.11,.47,0x817362,yaw)
 b.box(...P(0,.961,0),.536,.15,.527,limestone,yaw)
 b.box(...P(0,1.72,0),.211,1.57,.213,timber,yaw)
 for(let h of [1.16,1.44,2.35])n.box(...P(0,h,0),.253,.096,.249,iron,yaw)
 b.box(...P(0,1.884,.161),1.379,.794,.172,0x463a2a,yaw)
 b.box(...P(0,1.892,.259),1.31,.719,.052,0x255864,yaw)
 n.box(...P(0,2.292,.182),1.54,.117,.379,slate,yaw)
 n.box(...P(0,1.51,.162),1.431,.053,.308,limestone,yaw)
 // Painted lighthouse motif and the keeper's pennant are readable from
 // the ladder. At the lookout the long arrow actually faces the tower.
 const face=(u,h,v,k,H,col)=>b.quad(P(u-k,h,.29),P(u+k,h,.29),P(v+H,h+.145,.29),P(v-H,h+.145,.29),col)
 for(let i=0;i<3;i++)face(-.391,1.611+.144*i,-.391,.142-.018*i,.125-.018*i,i===1?red:salt)
 b.box(...P(-.391,2.058,.292),.287,.036,.032,salt,yaw)
 b.box(...P(-.391,2.128,.291),.142,.091,.029,0xffc464,yaw)
 b.box(...P(-.391,2.192,.29),.199,.035,.028,salt,yaw)
 if(sight){
  b.box(...P(.094,1.873,.292),.503,.084,.036,salt,yaw)
  b.quad(P(.207,1.668,.311),P(.584,1.877,.311),P(.207,2.086,.311),P(.268,1.877,.311),salt)
 }else{
  b.box(...P(.167,1.69,.295),.706,.149,.049,red,yaw)
  b.box(...P(.167,1.911,.295),.706,.18,.049,salt,yaw)
  b.box(...P(.167,2.123,.295),.706,.129,.049,red,yaw)
 }
 b.beam(P(0,2.28,0),P(0,2.55,0),.14,bronze,7,.063)
 o.lot(x,z,.416,.459,y-.31,y+1.53,-yaw)
 o.lot(x+.16*s,z+.16*c,1.429,.291,y+1.51,y+2.38,-yaw)
 o.mark(x,z,1.64,1.84,.53)
}

export function windWalk52(o,b,n){
 const r=random(622771)
 const wall=(path,h,w)=>wall52(o,b,n,path,h,w,r)
 wall([[-62.8,45],[-54,48.3],[-45,47.8],[-39,45],[-32.6,44.84],[-27.3,46.6],[-12,46.16],[-7,45.2]],.891,.81)
 wall([[-43.9,32.25],[-44.3,37.5],[-43.31,41.58],[-40.7,44.35],[-38.49,45.02]],.803,.792)
 wall([[-18.45,12.6],[-24.99,19.2],[-27.2,21.94],[-33.12,27.85]],.677,.74)
 wall([[7,35.24],[13.18,32.92],[20.31,30.3],[24.7,28.41],[31,26.14]],.641,.66)
 wall([[33.2,25.11],[39.2,22.61],[43.36,20.68]],.631,.694)
 signal(o,b,n,-12.4,21.5,2.429,false)
 signal(o,b,n,-36.48,42.89,atan2(42.89-7,60+36.48)-PI,true)
 // A narrow arc of bollards, distinct from the stock sea-facing railing.
 for(const path of [[[-7.9,17.06],[-10.86,19.54],[-13.59,22.61],[-16.49,24.79]],
   [[-35.5,28.98],[-38.47,31.21],[-41.7,33.04]],[[11.75,6.94],[16.53,7.92],[21.81,8.89],[26.53,9.71],[31.17,10.42]]]){
  let last
  for(const [x,z] of path){
   const y=o.y(x,z),h=y+.926+r()*.145
   b.beam([x,y-.28,z],[x,h,z],.106,timber,6,.093)
   n.beam([x,h-.21,z],[x,h-.086,z],.107,red,6,.107,false)
   n.beam([x,h-.324,z],[x,h-.218,z],.107,salt,6,.107,false)
   const eye=[x,h-.23,z]
   if(last){
    let q=last
    for(let k=1;k<=6;k++){
     const t=k/6,p=eye.map((v,i)=>last[i]+(v-last[i])*t-(i===1?.93*t*(1-t):0))
     n.beam(q,p,.041,0x8c7147,5,.041,false)
     q=p
    }
    const [u,,v]=last
    o.lot((u+x)*.5,(v+z)*.5,hypot(u-x,v-z),.13,min(last[1],eye[1])-.314,max(last[1],eye[1])+.056,atan2(z-v,x-u))
   }
   last=eye
   o.solid(x,z,.102,y-.12,h)
  }
 }
 // The brass index in the surveyed flagstones points to the actual optic.
 const at=(a,d,up=.054)=>{
  const x=-38+sin(a)*d,z=38+cos(a)*d
  return [x,o.y(x,z)+up,z]
 }
 const light=atan2(98,-31),C=at(0,0,.071)
 for(let i=0;i<32;i++){
  const a=light+i*TAU/32,d=TAU/32
  b.quad(at(a,1.776),at(a,2.1),at(a+d,2.1),at(a+d,1.776),i%4?0x99836a:bronze)
  b.quad(at(a,1.66),at(a,1.776),at(a+d,1.776),at(a+d,1.66),i%2?slate:limestone)
  if(i%4===0){
   const P=at(a,i%8?1.01:1.583,.089)
   n.quad(C,at(a-.637,.284,.069),P,at(a+.637,.284,.073),i===0?red:i%8?limestone:bronze)
  }
 }
}
