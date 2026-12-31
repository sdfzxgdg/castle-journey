// Raised drying sheds, a two-storey boarding house and open-sided
// charcoal bays. No copy of the old waterfront terrace is left behind.
import * as T from '../vendor/three.module.min.js'
import {height,parcel} from '../atlas.mjs.js'
import {random,batch} from '../sculpt.mjs.js'
import {forge} from '../ore-topology.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,max,min,PI,ceil}=Math
const {x:X,z:Z}=forge
const wood=0x69432d,iron=0x383b3b,black=0x342c27,warm=0xcd9156,brick=0x985139
const H=(x,z)=>height(X+x,Z+z)
export function quarter(root,b,t,wall,light,glow){
 const windows=batch(),rnd=random(55542)
 function house(x,z,w,d,angle,n,plaster,tile,panel,stock=false){
  const c=cos(angle),s=sin(angle),at=(u,q,k)=>[x+c*u+s*k,q,z-s*u+c*k]
  const grade=(u,k)=>{const [a,_,v]=at(u,0,k);return H(a,v)}
  let floor=max(H(x,z)+.362,88.953)
  const near=d/2,half=w/2,m=ceil(w/3.91),l=w/m
  for(const a of [-1,1])for(let j=0;j<=m;j++)floor=max(floor,grade(-half+j*l,a*near)+.11)
  const box=(ink,u,v,k,a,y,p,tone)=>ink.box(...at(u,v,k),a,y,p,tone,angle)
  const bend=(u,v,k,U,V,K,r,col=wood)=>t.beam(at(u,v,k),at(U,V,K),r,col,6)
  // Timber carrier beams follow a single floor datum. Footings end below
  // the actual bed, including the two southern bays by the wet edge.
  for(let a of [-1,1]){
   for(let j=0;j<=m;j++){
    const u=-half+j*l,low=grade(u,a*near)-.163
    bend(u,low,a*near,u,floor+.48,a*near,.237,0x65432d)
    if(j&&floor>low+.992)bend(u,low,a*near,u-l,floor-.17,a*near,.123)
    wall.beam(at(u,low-.481,a*near),at(u,min(low+.491,floor-.056),a*near),.377,0x796757,7,.248)
   }
   box(t,0,floor-.208,a*near,w+.63,.282,.363,wood)
  }
  box(t,0,floor-.107,0,w+.71,.214,d+.859,0x8e5937)
  const high=floor+n*3.183
  const rise=(stock?.279:.324)*d
  const pitch=(k,u)=>high+rise*(1-k)**1.233+.34*(u/half)**4
  const surface=(u,k,side,offset=0)=>at(u*(.746+.254*k),pitch(k,u)+offset,k*side*(near+1.139))
  for(let a of [-1,1]){
   for(let j=0;j<7;j++){
    const u=j/7,v=(j+1)/7
    for(let k=0;k<m*2;k++){
     const lo=(k/m-1)*(half+.928),hi=((k+1)/m-1)*(half+.928)
     b.quad(surface(lo,u,a),surface(lo,v,a),surface(hi,v,a),surface(hi,u,a),tile,.889+.143*sin(k))
     if(k%2===0)t.beam(surface(lo,u,a,-.113),surface(lo,v,a,-.113),.094,wood,5)
    }
    const X0=a*(half+.928)
    b.beam(surface(X0,u,-1),surface(X0,v,-1),.122,iron,6)
    b.beam(surface(X0,u,1),surface(X0,v,1),.122,iron,6)
    b.quad(surface(X0,u,-1),surface(X0,v,-1),surface(X0,v,1),surface(X0,u,1),tile)
   }
   const u=a*(half+.863)
   for(let j=0;j<14;j++){
    const p=(j/7-1)*half,q=((j+1)/7-1)*half
    b.beam(surface(p,1,a),surface(q,1,a),.129,iron,7)
   }
   // Seat the end verge on the broken pitch rather than floating a
   // straight chord between the eave and the turned-up ridge.
   for(const side of [-1,1])for(let j=0;j<7;j++)b.beam(surface(u,j/7,side),surface(u,(j+1)/7,side),.143,black,6)
   t.beam(at(a*half,high,-near),at(a*half,high,near),.176,wood,7)
  }
  // Use the exact roof stations here. A single rigid ridge joining
  // the lifted ends left up to 68 cm of sky above the tiles.
  for(let i=-m;i<m;i++){
   const u=(half+.928)/m
   b.beam(surface(i*u,0,1,.015),surface((i+1)*u,0,1,.015),.193,iron,8)
  }
  box(t,0,high,0,w+.31,.268,d+.21,black)
  for(let j=0;j<n;j++){
   const y=floor+j*3.183
   if(!stock||j>0){
    box(wall,0,y+1.544,0,w-.176,3.141,d-.194,plaster)
   }else{
    box(wall,0,y+1.57,-near,w,3.142,.162,plaster)
    for(let k of [-1,1])box(t,(half-.138)*k,y+1.17,0,.211,2.34,d,wood)
   }
   for(let a of [-1,1]){
    box(t,0,y+.53,a*near,w,.936,.168,stock&&a>0?black:panel)
    box(t,0,y+2.81,a*near,w,.148,.193,wood)
    for(let k=0;k<=m;k++)box(t,-half+k*l,y+1.559,a*near,.168,3.313,.196,wood)
   }
   for(let k=0;k<m;k++){
    const u=-half+(k+.5)*l
    if(stock&&j===0){
     for(let p=0;p<8;p++){
      const v=near-.738-rnd()*1.137
      b.ell(...at(u+(rnd()-.5)*.672*l,y+.769+rnd()*.757,v),.783,.681,.673,p%3?0x3a3029:0x684736,7,4,p,.173)
     }
    }else if(j===0&&k===1){
     box(t,u,y+1.324,near+.134,l*.782,2.648,.159,wood)
     for(let p=-3;p<=3;p++)box(t,u+p*l*.096,y+1.313,near+.26,.049,2.473,.087,0x382c25)
     for(let p of [-1,1])box(t,u+.361*l*p,y+1.18,near+.244,.131,2.43,.292,black)
     for(let i=0;i<5;i++){
      const v=u+.181*l*(i-2),low=y+1.874+rnd()*.211
      b.quad(at(v-l*.084,low,near+.589),at(v+l*.084,low,near+.589),at(v+l*.085,y+2.84,near+.384),at(v-l*.085,y+2.84,near+.384),panel)
     }
    }else{
     const q=y+1.821,w0=.584*l
     box(windows,u,q,near+.063,w0,1.448,.059,k%3?0xe8c089:0x807056)
     for(let d of [-1,1]){
      box(t,u,q+d*.739,near+.113,w0+.173,.103,.138,wood)
      box(t,u+d*w0/2,q,near+.107,.106,1.596,.139,wood)
     }
     for(let a=-2;a<=2;a++)box(t,u+w0*.161*a,q,near+.107,.048,1.419,.092,wood)
     box(t,u,q+.236,near+.116,w0,.068,.093,wood)
     if(j===0&&k%3===0)box(b,u,y+2.686,near+.514,l*.89,.113,1.107,panel)
    }
   }
   if(j){
    box(t,0,y-.13,near+.701,w+.423,.186,1.779,0x815538)
    for(let k=0;k<=m*4;k++)box(t,-half+k*l*.25,y+.439,near+1.373,.088,1.074,.094,wood)
    box(t,0,y+.975,near+1.373,w+.216,.126,.163,wood)
   }
  }
  // The walls face the mill end-on. Each end is split into frame bays
  // with an open drying slot or latticed shutters and a stone sill.
  for(const s of [-1,1]){
   const u=s*(half+.036)
   for(let j=0;j<n;j++){
    const base=floor+j*3.183
    box(t,u,base+.49,0,.114,.96,d,panel)
    box(t,u,base+2.794,0,.153,.128,d+.122,black)
    for(const v of [-.72,-.286,.286,.72])
     box(t,u,base+1.582,near*v,.153,3.16,.153,wood)
    const slot=near*.541
    box(stock?t:windows,s*(half+.009),base+1.889,0,.089,1.536,slot,stock?black:0xd8b786)
    for(let k=-2;k<=2;k++){
     if(stock)box(t,s*(half+.094),base+1.904+k*.311,0,.19,.128,slot,0x745032)
     else box(t,s*(half+.103),base+1.883,k*slot/5,.088,1.606,.081,black)
    }
    for(const a of [-1,1]){
     box(t,s*(half+.101),base+1.89+a*.79,0,.177,.098,slot+.339,wood)
     bend(u,base+1.042,a*near*.708,u,base+2.748,a*near*.323,.073)
    }
   }
   for(let j=0;j<4;j++){
    const k=-near+j*d/4,q=k+d/4,y=min(floor-.091,grade(s*half,.5*(k+q))-.242)
    box(wall,s*(half-.108),(y+floor)/2-.055,(k+q)/2,.409,floor-y,d/4-.061,0x7e6e5a)
   }
   // Lash the corners under the lifted eaves to the lateral sill.
   for(const a of [-1,1])bend(u,high-.86,a*near*.743,s*(half+.741),high+.063,a*(near+.474),.119)
  }
  // Keep the front lane open beneath the gallery. Projecting the balcony
  // to ground level adds a false wall 1.65 m ahead of each shopfront.
  const occupy=(u,k,width,depth,bottom,top)=>{
   const [a,,v]=at(u,0,k)
   parcel(X+a,Z+v,width,depth,bottom,top,-angle)
  }
  occupy(0,0,w+.71,d+.859,85.11,floor)
  occupy(0,0,w+.209,d+.264,floor,high+.06)
  if(!stock)occupy(-half+1.5*l,near+.236,l*.79,.326,floor,floor+2.844)
  for(let j=1;j<n;j++){
   const deck=floor+j*3.183
   occupy(0,near+.701,w+.423,1.779,deck-.223,deck+1.038)
  }
  occupy(0,0,w+1.94,d+2.278,high-.134,high+rise+.326)
  if(!stock){
   const u=-half+1.5*l,q=at(u,floor+2.327,near+.923)
   t.beam(at(u,floor+3.16,near+.92),q,.036,wood,5)
   light.ell(...q,.226,.319,.215,0xffaa49,10,5);glow.push([...q,3.131,3.137,0xffae50])
  }
 }
 house(-31.17,-54.11,18.8,11.32,.113,1,0xbf8961,0x534535,0x674531,true)
 house(-11.873,-46.5,14.779,11.88,-.049,2,0xe0c299,0x4c5253,0x644431)
 house(10.689,-52.342,23.564,13.661,.021,1,0xd8a877,0x5c4845,0x3d6666)
 house(30.233,-52.017,9.441,9.073,-.113,1,0xc49061,0x635448,0x6c3924,true)
 house(1.569,50.562,16.591,8.628,PI-.14,1,0xbc8a61,0x495353,0x8e362b)
 house(19.738,43.827,13.33,12.237,PI+.0837,2,0xe2c593,0x593e2f,0x355e57)
 house(38.31,51.721,16.347,12.91,PI-.051,1,0xbc7041,0x4d4b46,0x684a35,true)
 house(59.25,42.13,20.253,13.17,PI+.189,2,0xd5ae7a,0x40494c,0x863228)
 house(78.292,32.621,11.098,9.867,PI+.132,1,0xd0936b,0x6c5845,0x594232,true)
 // A warm paper glow after dusk while retaining a dark day reflection.
 const w=new T.MeshBasicMaterial({vertexColors:true})
 windows.attach(root,w,'木格紙窗')
 const l=new T.Color(0x484a4c),n=new T.Color(0xffcd89)
 return ()=>w.color.copy(l).lerp(n,daylight.night*.82+daylight.dusk*.58)
}
