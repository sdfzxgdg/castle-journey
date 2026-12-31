import {cos,sin,max,min} from '../sculpt.mjs.js'
import {parcel} from '../atlas.mjs.js'
import {X,Y,Z} from '../sato-household.mjs.js'

// Front is local +z. The lower courtyards share the four existing farm gates.
// Western barns face the irrigation channel. On the north fold the long beams
// run across the slope, leaving the short ends to carry the change in height.
export const riceYards52=[
 [-63.3,42,12.4,7.1,4.36,.039,0],[-31,56.1,5.85,4.8,3.24,1.46,2],
 [60.6,42.4,11.6,7.3,5.73,.191,1],[73,47,7.25,5.8,3.26,-.18,2],
 [66,67.2,10.6,6.8,3.76,2.77,3],[104,36,11.28,7.4,4.54,2.96,0],
 [-87.5,-14.1,10.6,6.48,4.81,-1.44,3],[-108.7,-10.4,9,6.4,3.6,.75,2],
 [-88.7,-30.7,7.47,5.2,3.47,-.118,1],
 [132,-195,12.8,6.68,4.69,.48,1],[145,-184,9.48,6.71,3.81,.37,2],
 [161,-191,10.1,6.2,4.2,.34,3],[-32,-164,11,6.8,5.29,.64,0],
 [-16,-179,7,5.4,3.16,1.06,2],[-48,-175,8,5.4,3.76,.38,1]
]
export function byRiceYard(x,z,gap=0){
 for(const [u,v,w,d,,a] of riceYards52){
  const c=cos(a),s=sin(a)
  if(Math.abs((x-u)*c+(z-v)*s)<w*.5+gap&&Math.abs((z-v)*c-(x-u)*s)<d*.5+gap)return true
 }
 return false
}

const cedar=0x593720,boards=0x815336,plaster=0xe2cda5,stone=0x796b53
const tiles=[0x385055,0x9d4733,0x564337,0x786147]
export function crofts52(outer,near,ground,map,stats){
 const tri=(a,b,c,t,k=1)=>outer.idx.push(outer.pt(...a,t,k),outer.pt(...b,t,k),outer.pt(...c,t,k))
 const paint=(x,z,w,d,value,angle=0)=>map.stamp(x,z,w,d,value,.73,angle)
 for(const [x,z,w,d,h,a,kind] of riceYards52){
  const c=cos(a),s=sin(a),u=w*.5,v=d*.5
  const P=(i,j,k)=>[x+c*i-s*k,j,z+s*i+c*k]
  const box=(b,i,j,k,l,r,t,col)=>b.box(...P(i,j,k),l,r,t,col,-a)
  const lens=(b,A,B,r,col)=>b.beam(A,B,r,col,4,r,false)
  let hi=-1e3,lo=1e3
  for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
   const [U,,V]=P(i*(u+.22)*.25,0,j*(v+.2)*.5)
   const y=ground(U,V)
   hi=max(hi,y);lo=min(lo,y)
  }
  const floor=hi+.29,base=lo-.32,gable=floor+h
  const cap=kind===2?.32:kind===3?.747:.541
  const reach=v+(kind===2?.59:1.04),wing=u+(kind===3?1.42:.86)
  const hipped=kind===0||kind===3,crest=hipped?.595*u:wing
  const peak=gable+cap*reach,roof=tiles[kind]
  const wood=kind===2?0x633922:cedar
  parcel(X+x,Z+z,w+.19,d+.19,Y+base,Y+peak+.116,a)
  stats.houses.push([x,z,hi,lo,base,peak])
  paint(x,z,u*1.64,v*1.79,82,a)
  const [gx,,gz]=P(0,0,v+2.1)
  paint(gx,gz,u*1.28,2.93,221,a)
  box(outer,0,(floor+base)*.5,0,w+.32,floor-base,d+.32,stone)
  box(outer,0,floor+h*.5,0,w,h,d,kind===2?0x946140:plaster)
  // Fine vertical boards cover the lower sill. A recessed black lintel
  // casts the beam shadow even when the sun's cascade ends at the fields.
  for(const side of [-1,1]){
   const here=(i,j,k)=>P(i,j,side*k)
   const pane=(i,j,k,L,H,C)=>outer.quad(here(i,j,k),here(i+L,j,k),here(i+L,j+H,k),here(i,j+H,k),C)
   pane(-u,floor,v+.009,w,1.06,wood)
   pane(-u,gable-.49,v+.012,w,.53,0x402815)
   const bays=Math.max(3,Math.round(w/2.13)),span=w/bays
   for(let t=0;t<bays;t++){
    const l=-u+t*span,door=(side===1&&t===(bays>>1))||kind===2
    if(door){
     pane(l,floor,v+.016,span,2.76,0x3b2a1b)
     pane(l+.087,floor+.06,v+.027,span-.174,2.59,t%2?boards:0x956437)
    }else if(kind!==3||t%3!==2){
     pane(l+.073,floor+.87,v+.016,span-.146,1.74,0x2e4140)
     pane(l+.163,floor+1.43,v+.023,span-.326,1.14,0x536d68)
     if(h>5.1)pane(l+.091,floor+3.59,v+.022,span-.182,.94,0x4d5750)
    }
    const k=side*(v+.055)
    box(near,l+span*.5,floor+1.41,k,.058,door?2.77:1.76,.061,wood)
    for(const L of [1.31,2.01,2.57])if(!door)pane(l,floor+L,v+.044,span,.055,0xab895b)
    pane(l-.036,floor,v+.051,.113,h,wood)
   }
   for(const t of [-1,1])box(outer,t*(u-.021),floor+.5*h,side*v,.195,h+.06,.197,wood)
   const eave=here(0,gable,reach)
   box(outer,0,eave[1]-.062,side*reach,2*wing,.195,.188,wood)
   // Roof bends up slightly at the corners. Copper flashing catches
   // grazing light; the upper hip closes into the same ridge endpoints.
   const R=(t,r)=>here(t*(wing+(crest-wing)*r),gable+(peak-gable)*r-.129*sin(3.14159*r)+.117*t*t*(1-r),reach*(1-r))
   for(const [r,R0,L] of [[0,.27,.88],[.27,1,1.04]]){
    outer.quad(R(-1,r),R(1,r),R(1,R0),R(-1,R0),roof,L)
   }
   for(let j=0;j<=4;j++){
    const l=j*.2
    lens(near,R(-1,l),R(1,l),.028,kind===1?0xc76c47:0x716956)
   }
   for(const t of [-1,1])lens(outer,R(t,0),R(t,1),.131,kind===1?0x814131:0x483f34)
   if(hipped){
    const p=P(side*crest,peak,0)
    tri(P(side*wing,gable+.117,-reach),P(side*wing,gable+.117,reach),p,roof,.823)
   }else{
    const p=P(side*u,peak-.036,0)
    tri(P(side*u,gable,-v),P(side*u,gable,v),p,kind===1?plaster:boards)
    box(near,side*(u+.051),gable+.351,0,.133,.67,.993,0x332418)
   }
   box(outer,side*u,gable-.08,0,.19,.29,reach*2,wood)
   for(let i=-1;i<=1;i++){
    box(outer,side*(u+.035),floor+1.66,i*v*.567,.104,1.37,v*.406,kind===2?wood:0x45534c)
    box(near,side*(u+.112),floor+1.66,i*v*.567,.077,1.51,.104,wood)
   }
  }
  box(outer,0,gable-.097,0,wing*2,.194,reach*2,0x40301f)
  box(outer,0,peak+.03,0,crest*2+.34,.21,.293,kind===1?0xb96540:0x363733)
  if(kind!==2){
   const b=u-.28,L=floor+2.85,m=v+1.17
   outer.quad(P(-b,L+.26,v-.11),P(-b,L,m),P(b,L,m),P(b,L+.26,v-.11),roof)
   box(outer,0,L-.086,m,b*2+.25,.19,.144,wood)
   box(outer,0,floor-.04,v+.47,b*2+.241,.182,1.03,boards)
   // Keep the gallery under the overhang. It is shallow enough to be
   // passed in front of the house, and the plinth extends to the ground.
   box(outer,0,(floor+base)*.5-.09,v+.45,b*2-.201,floor-base-.162,.89,stone)
   for(const t of [-1,1])box(near,b*t,floor+1.39,m-.17,.137,2.84,.149,wood)
   const [A,,B]=P(0,0,v+.442)
   parcel(X+A,Z+B,b*2+.224,1.1,Y+base,Y+L+.151,a)
  }
 }
 // Short dividing hedges and a common raised step tie the old four
 // buildings to the lane. No gates or collision in the old footpath.
 for(const side of [-1,1]){
  paint(21*side,side>0?48.24:54.1,8.3,3.82,217)
  paint(42*side,side>0?55.11:50.37,8.9,3.67,219)
  const row=side<0?[[0,54.6],[-17,55],[-26,54.8],[-36,51.8],[-45,51.6],[-61,49.9],[-78,51.1]]:
                   [[0,46.6],[15,48.6],[28,48.8],[34,53.7],[46,55.6],[61,49],[73,54],[84,54]]
  map.line(row,2.27,229)
 }
}
