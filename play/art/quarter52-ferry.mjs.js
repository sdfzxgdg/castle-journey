// Infill above the Blender quay. Eaves, bay spacing and chimney offsets
// correspond to studio/town.py / plan.json. Nothing stands in the passages
// between fish market, signal post and bakery. City-local coordinates.
import {parcel} from '../atlas.mjs.js'
const {sin,cos,PI,hypot}=Math
export const fronts52=[
 // lot, x, z, eave, pitch height, end of building, setback in x, room
 [1,-17.7762,43,27.0175,3.445,-1,-1.07,'gable'],
 [17,22.7031,43,23.5575,4.134,-1,-3.83,'light'],
 [14,-37,107,10.795,4.134,1,1.16,'hoist'],
 [15,-57,107,14.6925,2.756,1,-1.32,'loggia'],
 [32,37,107,14.2425,4.134,1,2.7,'light'],
 [33,57,107,14.7175,2.756,1,-1.69,'gable']
]
const cream=0xf7dbad,bar=0x53382d,glass=0x334853,copper=0x356567,brick=0xac5a3b
export function ferry52(record,api){
 const [i,x,z,Y,H,s,u,form]=record
 const {turn,face,box,strip,corners}=api
 const mark=(v,w,d,h)=>parcel(x+5140+u,z+4510+v*s,w,d,Y-.281,h,0)
 const pt=(a,b,c)=>turn(u+a,b,c*s)
 const stand=(a,b,c,w,h,d,color)=>box(u+a,b,c*s,w,h,d,color)
 const panel=(a,b,h,k,d,tone)=>face([pt(a,h,d),pt(b,h,d),pt(b,k,d),pt(a,k,d)],tone)
 if(form==='light'){
  // An octagonal lookout built through the roof of the boarding house.
  // The larger one facing the ferry has an open arc above the glazing.
  const far=i===32,r=far?2.581:1.896,V=far?3.694:4.21
  const ring=(d,h)=>Array.from({length:8},(_,j)=>pt(d*cos(PI*(j+.5)/4),h,V+d*sin(PI*(j+.5)/4)))
  const band=(a,h,b,H,c,k=0)=>strip(ring(a,h),ring(b,H),c,k,1.66,1.66,u,H-h)
  const sill=Y+H*.876,lintel=sill+(far?3.547:2.529)
  band(r,Y-.17,r,sill+.114,far?0xc4865c:0xe8bc77,4)
  band(r+.197,sill-.36,r+.197,sill-.16,bar)
  band(r+.212,sill-.161,r+.128,sill+.174,cream)
  band(r-.07,sill+.018,r-.07,lintel,glass)
  const outer=ring(r+.02,sill+.091),end=ring(r+.02,lintel)
  for(let k=0;k<8;k++){
   const j=(k+1)%8
   const mix=(a,f)=>a[k].map((c,i)=>c+(a[j][i]-c)*f)
   for(const [a,b] of [[0,.116],[.481,.519],[.883,1]])face([mix(outer,a),mix(outer,b),mix(end,b),mix(end,a)],cream)
   if(far)for(let m=0;m<6;m++){
    const to=a=>mix(outer,a).map((val,t)=>t===1?lintel-.584+.512*sin(a*PI):val)
    face([to(m/6),to((m+1)/6),mix(end,(m+1)/6),mix(end,m/6)],cream)
   }
  }
  band(r+.03,lintel-.656,r+.03,lintel-.543,cream)
  band(r+.11,lintel-.031,r+.19,lintel+.219,cream)
  band(r+.314,lintel+.179,r+.314,lintel+.385,bar)
  band(r+.348,lintel+.378,r*.8,lintel+.927,far?copper:brick,far?0:2)
  const peak=lintel+(far?4.263:2.78)
  band(r*.8,lintel+.921,.118,peak,far?0x375853:0x924329,far?0:2)
  stand(0,peak-.189,V,.12,1.056,.123,0x5e462d)
  stand(0,peak+.449,V,.338,.314,.329,0xc09549)
  mark(V,r*2.034,r*2.034,peak+.896)
  return
 }
 const hoist=form==='hoist',loft=form==='loggia'
 const A=hoist?2.992:loft?4.539:3.791
 const high=Y+H+(loft?.743:hoist?1.053:1.477),peak=high+(loft?1.77:hoist?3.36:2.91)
 const end=7.026,beg=.748,v=end+.232
 const wall=hoist?0xc78a57:loft?0xc2714f:0xedc995,roof=hoist?0x773f31:loft?0x41565a:brick
 for(const dir of [-1,1]){
  const x=A*dir
  face([pt(x,Y,beg),pt(x,Y,end),pt(x,high,end),pt(x,high,beg)],wall,hoist?4:0,5,9,i*.412)
  const R=(a,h,b)=>pt(a*dir,h,b)
  face([R(A+.185,high,beg-.18),R(A+.185,high,v),R(0,peak,v),R(0,peak,beg-.18)],roof,2,v-beg+.18,hypot(A,peak-high),i)
  stand(x,high-.245,(end+beg)*.5,.284,.293,v-beg+.212,bar)
  face([R(A+.185,high,v),R(0,peak,v),R(0,peak-.265,v),R(A+.185,high-.265,v)],cream)
 }
 panel(-A,A,Y-.1,high,end,wall)
 panel(-A,A,Y+.131,high,beg,wall)
 for(const d of [beg,end])face([pt(-A,high,d),pt(A,high,d),pt(0,peak,d)],wall)
 stand(0,peak-.121,(v+beg)*.5,.312,.217,v-beg+.416,roof)
 stand(0,Y+.311,end+.075,2*A+.163,.23,.324,cream)
 const W=(2*A-.391)/(loft?4:3)
 for(let k=0;k<(loft?4:3);k++){
  const t=W*(k+.5)-A+.196,B=.354*W,L=t-B,R=t+B
  const low=Y+.692
  panel(L-.135,R+.135,low-.148,high-.496,end+.041,cream)
  panel(L,R,low,high-.618,end+.058,hoist?0x6f402e:glass)
  panel(t-.052,t+.052,low,high-.618,end+.084,cream)
  panel(L,R,high-1.267,high-1.153,end+.079,cream)
  if(!hoist)for(const d of [-1,1])panel(t+B*d,t+1.39*B*d,low,high-.615,end+.101,loft?0x365451:0x415e53)
  stand(t,low-.184,end+.119,W*.84,.183,.391,stone(i))
 }
 const beam=high+(hoist?1.295:.679)
 stand(0,high-.414,end+.028,2*A+.342,.271,.332,cream)
 stand(0,beam-.478,end+.095,1.274,.959,.164,cream)
 stand(0,beam-.391,end+.204,1.069,.758,.113,glass)
 if(hoist){
  // The cargo boom, knee brace and chain terminate against the gable.
  stand(0,beam+.516,end+.797,.214,.286,2.77,bar)
  for(const dir of [-1,1]){
   const a=dir*.075
   face([pt(a,beam-.21,end),pt(a,beam+.61,end+1.862),pt(a,beam+.772,end+1.862),pt(a,beam+.018,end)],bar)
  }
  stand(0,beam-2.426,end+1.91,.052,3.017,.058,0x44362e)
  stand(0,beam-2.483,end+1.91,.371,.203,.231,0x6f5234)
 }
 if(loft){
  stand(0,Y+.414,end+.32,2*A+.13,.219,1.093,stone(i))
  stand(0,Y+1.349,end+.72,2*A,.093,.094,0x2d4543)
  for(let k=-17;k<=17;k++)panel(k*A/17-.024,k*A/17+.024,Y+.526,Y+1.35,end+.718,0x384645)
 }
 mark((beg+end)*.5,A*2+.11,end-beg,peak+.117)
}
function stone(i){return i===15?0xe6be8c:0xf5ddb6}

