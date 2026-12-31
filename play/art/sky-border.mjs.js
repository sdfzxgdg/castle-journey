import {tau,sin,cos,abs,min,shade} from '../sculpt.mjs.js'
// Seed-heads move away from the prevailing wind; clusters gather around
// the outside of beds and creep across open seams. Keep the cross walk open.
const stone=[0xab946c,0xa69c7d,0xbaad8d,0xbfa784,0xd5c39a]
const hedge=[0x6e883a,0x396938,0x56743a,0x709039,0x4b862d]
const bloom=[0xffdbc8,0xdde6ec,0xf2cfda,0xbba4d0,0xf2af47,0xe6e5c7]
export function flowerBanks(c){
 const {stone:b,petals,herbs,trails,caps,strands,yard,rng:r,pick,foliage,post,solid}=c
 function floret(x,y,z,H,L,hue){
  const a=tau*r(),sx=.168*H*cos(a),sz=.225*H*sin(a)
  const top=[x+sx,y+H,z+sz],p=[x+.24*sx,y+H*.47,z+.33*sz]
  herbs.beam([x,y,z],p,H*.024,0x506724,3,.012,false)
  herbs.beam(p,top,.012,0x709531,3,.006,false)
  const [u,v,w]=top,S=r()*.39+.06
  for(let j=0;j<5;j++){
   const f=tau*j/5+a,dx=sin(f),dz=cos(f)
   const V=(t,k,h)=>[u+L*(dx*t+dz*k),v+L*(h+S*(t*dx+k*dz)),w+L*(t*dz-k*dx)]
   const edge=shade(hue,.87+r()*.29)
   petals.quad(V(.084,-.086,0),V(.625,-.355,.22),V(1.1,.05,.34),V(.67,.37,.19),edge)
  }
  petals.ell(u,v+.003,w,L*.373,L*.187,L*.368,0xebae35,5,2)
 }
 for(let s of [-1,1])for(const [z0,z1] of [[-37.7,-14.4],[-2.18,24.86]]){
  const x=s*17.5
  // Small breaches and settlement in the courses, full collision volume.
  for(let j=0;j<3;j++){
   for(let dir of [-1,1]){
    const X=x+dir*3.373,offset=j===1?.652:0
    for(let t=z0;t<z1;){
     const val=1.12+r()*.55+(t===z0?offset:0)
     let end=min(z1,t+val)
     if(z1-end<.484)end=z1
     const mid=(t+end)*.5
     b.box(X+s*(r()-.5)*.041,.109+.236*j,mid,j===2?.676:.518,.218+.023*r(),end-t-.014,pick(stone))
     if(j===2&&r()<.59)strands.push(foliage(X+.304*dir,.572,mid,.447,.526,.679))
     t=end
    }
    const Z=dir<0?z0:z1
    for(let k=-2;k<=2;k++)b.box(x+k*1.239,.113+.231*j,Z,1.225,.229,j===2?.64:.516,pick(stone))
   }
  }
  b.box(x,.215,(z0+z1)*.5,6.47,.469,z1-z0,0x685536)
  solid(x,(z0+z1)*.5,7.326,z1-z0+.514,0,.684)
  for(let i=0;i<65;i++){
   const X=x+(r()-.5)*6.16,Z=z0+.27+(z1-z0-.54)*r()
   const D=.476+1.18*r()
   trails.push(foliage(X,.735,Z,D,.52+.617*r(),D*.844,pick(hedge),i*.39))
   if(i%4!==1)continue
   const hue=pick(bloom)
   for(let j=0;j<13;j++){
    const k=r()*.677,t=tau*r()
    floret(X+cos(t)*k,.564,Z+sin(t)*k,.391+.618*(1.-k)+.136*r(),.079+.116*r(),hue)
   }
  }
  for(const sign of [-1,1]){
   const X=x-s*(.704+1.33*r()),Z=sign>0?z1-2.55:z0+3.8,H=3.7+4.22*r()
   b.beam([X,.293,Z],[X,H*.72,Z],.183,0x604734,9,.073)
   post(X,Z,.31,0,.67+H)
   for(let i=0;i<14;i++){
    const t=i/14,W=(1.15-t)*.813
    caps.push(foliage(X+cos(i*2.4)*W*.233,.9+t*H,Z+.247*sin(i*2.4),1.47*W,H*.233,W*1.276,pick(hedge),i*2.393))
   }
  }
 }
 // Break the line of the lawn at the sea wall. Twigs anchor each flower,
 // with a low silhouette at eye level to keep the western view open.
 for(let j=0;j<164;j++){
  const side=r()<.5?-1:1
  const x=side*(7.64+3.52*r()),z=34.58+r()*9.83
  const height=.25+.63*r()
  yard.push(foliage(x,height*.28,z,.68,height,.78,pick(hedge)))
  if(j%2===1)floret(x,.045,z,height,.048+.083*r(),pick(bloom))
 }
 for(let j=0;j<83;j++){
  const sign=j%2===0?1:-1,theta=sign*(.048+r()*.159),R=814.3-8*r()
  const x=R*sin(theta),z=R*cos(theta)-762.017
  if(abs(x)<38.5)continue
  const height=.348+r()*.79
  const hue=pick(hedge)
  for(let i=0;i<7;i++){
   const A=i*2.377,W=r()*.897+1.3
   trails.push(foliage(x+W*cos(A),.2*height,z+W*sin(A),W,height*(.6+.87*r()),W*.9,hue,A))
  }
 }
}
