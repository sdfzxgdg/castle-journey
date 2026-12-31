// Moving floor, cables, counterweight and gates share one height.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {sin,cos,abs,PI,max,min}=Math
export const decks=[.038,4.29,7.81,11.33],LX=-.84,LZ=5.754
export const W=-6.36,START=-5.58,END=-9.82,N=20
const wood=0x4a2427,black=0x251e24,red=0x932d20,gold=0xd49a4b,brass=0xa96731,jade=0x51766d,paper=0xffda8c
const timber=()=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x110708})
const lamp=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function group(root,name,x=0,y=0,z=0){
 const m=new T.Group();m.name=name;root.add(m);m.position.set(x,y,z);return m
}
function pulley(root,x,y,z,r){
 const b=batch(),point=(a,d,u=0)=>[d*cos(a),d*sin(a),u]
 b.beam([0,0,-.128],[0,0,.128],.13,black,14)
 for(let j=0;j<24;j++){
  const a=tau*j/24,d=tau*(j+1)/24
  for(const u of [-.048,.048])b.beam(point(a,r,u),point(d,r,u),.054,brass,7)
  if(j%4===0)b.beam(point(a,.09),point(a,r),.037,jade,6)
  b.beam(point(a,r+.035),point(a,r+.097),.042,gold,5)
 }
 const m=b.attach(root,timber(),'黃銅輪緣・繩槽')
 m.position.set(x,y,z);return m
}
export function liftArt92(root){
 const base=group(root,'燈井・曳引升降機',LX,0,LZ),b=batch(),gl=batch(),cab=batch(),trim=batch(),leaf=batch(),weight=batch(),lights=[]
 const car=group(base,'漆木轎廂')
 for(const s of [-1,1])for(const f of [-1,1]){
  const x=1.268*s,z=1.213*f
  b.box(x,7.26,z,.146,14.52,.146,black)
  b.box(x,7.26,z+f*.069,.087,14.52,.023,brass)
  for(const y of decks){
   for(const h of [.16,.31,2.44])b.box(x,y+h,z,.202,.064,.198,gold)
   b.box(x,y+.035,z,.261,.095,.261,red)
  }
  cab.box(1.084*s,1.18,1.057*f,.116,2.37,.116,red)
  cab.box(1.084*s,1.16,1.057*f+f*.056,.03,2.21,.015,gold)
  for(const h of [.16,.72,2.064])cab.box(1.084*s,h,1.057*f,.146,.039,.153,gold)
 }
 for(const s of [-1,1]){
  for(const y of decks){
   b.box(0,y+2.4,s*1.213,2.57,.138,.134,black)
   b.box(0,y+2.411,s*1.289,2.61,.034,.017,gold)
   b.box(1.266*s,y+2.391,0,.117,.135,2.375,black)
  }
  for(let j=-6;j<=6;j++)cab.box(.153*j,1.371,s*1.072,.028,1.81,.043,j%3?brass:wood)
  for(const y of [.153,.683,1.991,2.21])cab.box(0,y,s*1.071,2.18,.064,.068,gold)
  for(let i=-3;i<=3;i++)cab.box(i*.30,.377,s*1.057,.288,.538,.072,i%2?red:0x7c2e26)
  for(let i=-2;i<=2;i++){
   const x=i*.387,z=s*1.101
   for(const j of [-1,1])cab.beam([x,.277,z],[x+j*.138,.448,z],.014,gold)
   cab.ell(x,.252,z,.033,.043,.019,gold,7,4)
  }
  for(const y of [.035,2.293])cab.box(0,y,s*1.096,2.32,.109,.097,black)
  for(const x of [-1.04,1.04])b.box(x,7.24,s*1.263,.031,14.43,.042,brass)
 }
 for(let j=0;j<14;j++)cab.box(0,-.034,(j-6.5)*.16,2.405,.065,.157,j%2?0x8a462d:0x9e5334)
 cab.box(0,-.083,0,2.391,.092,2.272,black)
 for(const s of [-1,1]){
  cab.box(1.151*s,.003,0,.106,.028,2.21,brass)
  cab.box(1.151*s,.031,0,.047,.018,2.21,gold)
  cab.box(.935*s,2.39,0,.141,.157,2.21,black)
  for(const f of [-1,1])cab.beam([.935*s,2.449,.91*f],[0,2.72,.91*f],.062,black)
 }
 cab.box(0,2.275,0,2.45,.11,2.25,wood)
 for(let i=-2;i<=2;i++)cab.box(.437*i,2.193,0,.064,.067,2.212,gold)
 trim.box(0,2.203,0,1.69,.032,1.446,0xffcc75)
 trim.ell(0,2.115,0,.25,.118,.25,paper,16,6)
 cab.attach(car,timber(),'轎廂柱枋和鏤花護欄')
 trim.attach(car,lamp(),'轎廂和紙頂燈')
 // Collapsible grilles. The latch track is outside the passenger's feet.
 for(let j=-3;j<=3;j++)leaf.box(0,1.03,j*.156,.038,2.06,.021,j%3?brass:black)
 for(const y of [.17,1.9])leaf.box(0,y,0,.044,.075,1.095,red)
 for(const s of [-1,1]){
  leaf.box(0,1.03,.535*s,.057,2.06,.045,gold)
  leaf.beam([.017,.172,-s*.47],[.017,1.91,s*.47],.015,gold,5)
 }
 const proto=leaf.attach(base,timber(),'摺柵'),doors=[]
 proto.visible=false
 for(const side of [-1,1])for(const wing of [-1,1]){
  const m=proto.clone();m.visible=true;car.add(m)
  m.position.set(1.089*side,.036,wing*.55);doors.push({m,side,wing,level:-1})
 }
 for(const [i,y] of decks.entries()){
  const side=i?-1:1,x=1.36*side
  b.box(1.358*side,y-.062,0,.39,.119,2.298,wood)
  b.box(1.353*side,y-.004,0,.29,.018,1.931,gold)
  for(const s of [-1,1]){
   const m=proto.clone();m.visible=true;base.add(m)
   m.position.set(x,y+.018,s*.55);doors.push({m,side,wing:s,level:i})
   b.box(x,y+1.18,s*1.121,.169,2.36,.148,red)
   b.box(x+side*.082,y+1.08,s*1.12,.038,2.16,.044,gold)
   b.box(x,y+2.263,s*.711,.222,.194,1.113,black)
   b.box(x,y+2.401,s*.671,.274,.087,1.43,brass)
  }
  b.box(x,y+2.293,0,.272,.379,.721,black)
  b.box(x+side*.142,y+2.297,0,.024,.304,.623,brass)
  gl.box(x+side*.161,y+2.287,0,.019,.259,.571,0xfbd58c)
  for(let j=0;j<=i;j++)b.box(x+side*.183,y+2.295,(j-.5*i)*.11,.038,.169,.032,red)
  const z=(i?1:-1)*1.121
  b.box(x+.106*side,y+.93,z,.093,.397,.226,black)
  b.beam([x+.115*side,y+.93,z],[x+.177*side,y+.93,z],.077,gold,13)
  gl.ell(x+.192*side,y+.93,z,.049,.052,.051,0xfcac5d,9,4)
  lights.push([x+.273*side,y+2.289,0,1.87,1.03,0xffa244])
 }
 const reels=[],ropes=[]
 for(const z of [-.935,.935,1.418]){
  b.beam([-.55,14.242,z-.184],[-.55,14.242,z+.184],.101,brass,9)
  b.box(-.57,14.112,z,2.029,.18,.122,black)
  reels.push(pulley(base,-.55,14.219,z,.55))
 }
 b.box(0,14.91,0,2.829,.143,2.707,black)
 for(const s of [-1,1]){
  b.box(.79*s,7.203,1.416,.084,14.302,.132,black)
  b.box(.69*s,7.203,1.417,.037,14.302,.039,gold)
 }
 for(let j=0;j<7;j++)weight.box(0,.117*j,1.414,1.29,.102,.193,j%2?jade:0x334443)
 for(const s of [-1,1])weight.box(s*.514,.351,1.418,.07,.88,.218,brass)
 const balance=weight.attach(base,timber(),'配重鐵片')
 b.attach(base,timber(),'升降機・鉚釘銅軌與樓口');gl.attach(base,lamp(),'召喚鐘與選層牌')
 haloes(base,lights,{value:.284})
 const line=new T.CylinderGeometry(.017,.017,1,6),wire=new T.MeshBasicMaterial({color:0x392425})
 for(const z of [-.935,.935,1.418]){
  const m=new T.Mesh(line,wire);base.add(m);ropes.push(m);m.position.set(0,0,z)
 }
 return (y,level,open)=>{
  car.position.y=y;balance.position.y=12.316-y
  for(const r of reels)r.rotation.z=y/.55
  for(const m of ropes){
   const low=m.position.z>1.2?balance.position.y+.751:y+2.73
   m.position.y=(low+14.326)/2;m.scale.y=max(.05,14.326-low)
  }
  for(const {m,wing,side,level:f} of doors){
   const u=f<0?(side===(level?-1:1)?open:0):f===level?open:0
   m.scale.z=1-.923*u;m.position.z=wing*(.549+.494*u)
  }
 }
}

export function galleryArt92(root){
 const b=batch(),g=batch(),r=random(90211),warm=[],dz=(START-END)/N
 function rail(x,y,z,x1,y1,z1){
  const l=Math.hypot(x1-x,y1-y,z1-z),n=Math.ceil(l/.29)
  const P=(u,d)=>[x+(x1-x)*u,y+(y1-y)*u+d,z+(z1-z)*u]
  for(let i=0;i<=n;i++){
   const major=i%5===0||i===n
   b.beam(P(i/n,-.048),P(i/n,.885),major?.053:.02,major?red:wood,8)
   if(major)b.ell(...P(i/n,.922),.065,.066,.065,gold,9,5)
  }
  for(const h of [.139,.791,.86])b.beam(P(0,h),P(1,h),h<.2?.027:.047,h>.81?gold:wood,7)
 }
 for(let level=1;level<=3;level++){
  const y=decks[level]
  for(const s of [-1,1])for(let j=0;j<76;j++){
   const z=-12.853+j*.311,cut=level>1&&s===-1&&z<START+.13&&z>END-.16
   const c=[0x9c5033,0x813724,0x8c3927,0x8a3d29][Math.floor(r()*4)]
   b.box(4+s*(cut?7.803:9.035),y-.025,z,cut?2.742:5.211,.054,.306,c)
   if(j%2===0)for(const side of [-1,1])b.box(4+s*6.772,y+.004,z+.066*side,.037,.005,.024,brass)
  }
  for(let i=0;i<7;i++)b.box(4,y-.025,8.773+i*.262,12.73,.054,.255,i%2?0x853928:0xa24e36)
  for(let i=0;i<6;i++){
   const x=4+(i-2.5)*1.93,z=8.29
   b.box(x,y+2.496,8.612,.09,.089,.882,wood)
   b.beam([x,y+2.51,z],[x,y+2.11,z],.019,black)
   g.ell(x,y+1.921,z,.152,.284,.152,paper,13,9)
   for(const d of [-1,1])b.beam([x,y+1.921+d*.235,z],[x,y+1.921+d*.285,z],.106,wood,10)
   warm.push([x,y+1.921,z,1.606,2.019,0xffad4b])
  }
  if(level===1||level===3)rail(-7.45,y,level===3?START:END,-5.19,y,level===3?START:END)
  if(level>1){
   rail(-5.19,y,END,-5.19,y,START)
   b.box(-5.184,y-.13,(END+START)*.5,.144,.316,START-END,red)
  }
  if(level>2)continue
  for(let i=0;i<N;i++){
   const h=y+(i+1)*3.52/N,z=START-(i+.5)*dz
   b.box(W,h-.039,z,2.24,.075,dz+.008,i%2?0x904128:0xae5630)
   b.box(W,h-.088,z+dz*.46,2.226,.17,.031,wood)
   b.box(W,h-.017,z+dz*.5,2.246,.033,.035,brass)
   for(let s of [-1,1]){
    b.box(W+.894*s,h+.001,z,.044,.007,dz,gold)
    if(i%4===1)g.box(W+.85*s,h-.089,z+dz*.57,.236,.035,.014,0xffc55f)
   }
  }
  for(let s of [-1,1]){
   const x=W+1.088*s
   rail(x,y+.093,START,x,y+3.6,END)
   b.beam([x,y-.14,START],[x,y+3.38,END],.106,wood,7)
   b.beam([x,y-.136,START],[x,y,START],.107,wood,7)
  }
 }
 b.attach(root,timber(),'樓板、臨空通橋與員工梯');g.attach(root,lamp(),'引路暖燈')
 haloes(root,warm,{value:.24})
}
