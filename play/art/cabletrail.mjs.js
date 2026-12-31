import {windlass} from './ore52-windlass.mjs.js'
import {ledgeFlight} from '../inhabitants/ridge-birds.mjs.js'
// Reversible high-line haulage with separate up and down ropes. The only
// floor available to a walker is the measured boardwalk on the sea side.
import * as T from '../vendor/three.module.min.js'
import {height,block,parcel} from '../atlas.mjs.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {west,westSlope} from '../ore-topology.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {sin,cos,hypot,min,max,ceil,abs,PI,atan2}=Math
const {x:X,z:Z,x0,x1,x2,z0,z1,y0,y1,y2,y3,r}=west
const h=(x,z)=>height(X+x,Z+z)
const panel=(x,z,w,d,b,t)=>parcel(x+X,z+Z,w,d,b,t)
const rust=0xa74829,steel=0x424649,black=0x2e2e31,wood=0x7d4a2e,brass=0xc68f46,blue=0x325e63,light=0xe2bd80
const paint=name=>finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),name)
const rise=x=>{const u=min(1,max(0,x));return u*u*(3-2*u)}
const gauge=4.937
export function suspension(){
 const towers=[[-124,-52.36,329.8],[-82,-50.43,361.54],[-34,-50.31,384.73],[18,-56.76,411.48],
  [72,-62.41,435.14],[126,-76.48,472.882],[176,-87.6,499.514]]
 // Determine the anchor envelope from the highest actual shoulder
 // beneath the cage, including the far side on a bend.
 for(let i=1;i<towers.length;i++){
  const a=towers[i-1],b=towers[i]
  let clearance=0
  for(let j=0;j<=56;j++){
   const u=j/56,x=a[0]+u*(b[0]-a[0]),z=a[1]+u*(b[1]-a[1])
   for(let d of [-1,1])for(let lateral of [-2.2,0,2.2]){
    const y=h(x,z+d*gauge+lateral)+16.12
    clearance=max(clearance,y-a[2]-u*(b[2]-a[2])+14.16*u*(1-u))
   }
  }
  if(clearance>0){a[2]+=clearance;b[2]+=clearance}
 }
 const route=[],n=22
 let length=0
 for(let i=1;i<towers.length;i++){
  const [x,z,y]=towers[i-1],[u,v,f]=towers[i]
  for(let j=i===1?0:1;j<=n;j++){
   const a=j/n,p=[x+(u-x)*a,y+(f-y)*a-14.16*a*(1-a),z+(v-z)*a]
   if(route.length){
    const [U,Y,V]=route.at(-1)
    length+=hypot(p[0]-U,p[1]-Y,p[2]-V)
   }
   route.push([...p,length])
  }
 }
 function point(d,side){
  const mark=length*max(0,min(1,d))
  let lo=0,hi=route.length-1
  while(hi>lo+1){const j=(lo+hi)>>1;if(route[j][3]<=mark)lo=j;else hi=j}
  const [x,y,z,s]=route[lo],[X,Y,Z,t]=route[hi],f=(mark-s)/(t-s),D=hypot(X-x,Z-z)
  return {x:x+f*(X-x),y:y+f*(Y-y),z:z+side*gauge+f*(Z-z),a:atan2(z-Z,X-x),pitch:atan2(Y-y,D)}
 }
 return {point,towers,route,length}
}
function supports(b,stone,grid,lit,lamps){
 for(const [x,z,y] of grid.towers){
  const ha=h(x,z)
  let steps=ceil((y-ha)/5.418)
  const p=(a,c,u)=>[x+a*(3.582-2.418*u),ha-1.687+(y-ha+.037)*u,z+c*(2.748-1.879*u)]
  for(let a of [-1,1])for(let s of [-1,1]){
   const [X0,Y0,Z0]=p(a,s,0),floor=h(X0,Z0)-.631
   stone.box(X0,(floor+Y0)/2,Z0,1.319,abs(Y0-floor)+2.11,1.376,0x6d5e51)
   b.beam(p(a,s,0),p(a,s,1),.306,rust,7,.201)
   for(let k=0;k<steps;k++){
    const t=k/steps,q=(k+1)/steps
    b.beam(p(a,s,t),p(-a,s,q),.107,rust,6)
    b.beam(p(a,s,t),p(a,-s,q),.082,steel,6)
    if(a>0)b.beam(p(a,s,q),p(-a,s,q),.108,steel,6)
   }
  }
  panel(x,z,5.252,4.266,min(ha-3,h(x,z-2)-2),y-.643)
  for(let s of [-1,1]){
   b.beam([x+1.061*s,y-1.751,z-6.066],[x+1.061*s,y-1.751,z+6.066],.146,steel,6)
   for(let d of [-1,1]){
    b.beam([x+1.061*s,y-1.751,z+5.86*d],[x+1.38*s,y-6.771,z],.146,rust,7)
    b.beam([x+1.061*s,y-1.681,z+d*4.887],[x+.884*s,y-.522,z+d*4.913],.154,steel,6)
   }
   const u=z+s*gauge
   for(let a of [-1,1]){
    b.beam([x+.618*a,y-.391,u-.117],[x+.618*a,y-.391,u+.117],.371,steel,13)
    b.beam([x+.618*a,y-.391,u-.179],[x+.618*a,y-.391,u+.179],.136,brass,11)
   }
   b.beam([x,y-.572,u-1.119],[x,y-.572,u+1.193],.153,steel,6)
   lit.ell(x,y-.369,u+s*1.207,.231,.229,.224,0xff7841,10,6)
   lamps.push([x,y-.37,u+s*1.207,3.16,3.16,0xff7431])
  }
 }
 for(let i=1;i<grid.route.length;i++){
  const [u,v,w]=grid.route[i-1],[x,y,z]=grid.route[i]
  for(let side of [-1,1]){
   const s=side*gauge
   b.beam([u,v,w+s],[x,y,z+s],.059,black,6)
   b.beam([u,v-.61,w+s],[x,y-.61,z+s],.037,steel,5)
   block(X+x,Z+z+s,1.663,y-6.73,y+.429)
  }
 }
}
function wagon(root,tone){
 const hanger=new T.Group();root.add(hanger)
 const b=batch(),r=random(11041)
 for(let sign of [-1,1]){
  b.beam([0,-.491,sign*.217],[0,-2.781,sign*1.47],.067,steel,7)
  b.box(0,-2.713,sign*1.496,5.184,.142,.145,steel)
  b.quad([-2.417,-2.718,sign*1.476],[2.417,-2.718,sign*1.476],
    [1.873,-5.253,sign*1.176],[-1.873,-5.253,sign*1.176],tone)
  for(let k=-2;k<=2;k++){
   b.beam([k*1.187,-2.732,sign*1.485],[k*.936,-5.245,sign*1.184],.056,steel,6)
   b.ell(k*1.172,-2.873,sign*1.543,.059,.066,.066,brass,8,5)
  }
  b.quad([2.417*sign,-2.718,-1.476],[2.417*sign,-2.718,1.476],
    [1.873*sign,-5.253,1.176],[1.873*sign,-5.253,-1.176],tone)
  for(let d of [-1,1])b.beam([sign*.17,-.472,.176*d],[sign*2.267,-2.689,1.466*d],.059,steel,7)
 }
 b.box(0,-5.265,0,3.819,.152,2.432,steel)
 b.box(0,-2.926,0,4.51,.089,2.619,coalTone)
 for(let i=0;i<32;i++){
  const x=r()*3.684-1.839,z=r()*1.982-.992
  b.ell(x,-2.684-.127*x*x+r()*.39,z,.431,.366,.407,i%3?coalTone:0x564e4a,7,4,i,.235)
 }
 b.attach(hanger,paint('town'),'斜肩礦斗',true)
 const s=batch()
 for(let j of [-1,1]){
  s.beam([.49*j,.182,-.097],[.49*j,.182,.097],.181,steel,10)
  s.beam([.49*j,.171,-.128],[.49*j,.171,.128],.062,brass,7)
  s.beam([.49*j,.118,0],[0,-.534,0],.063,rust,6)
 }
 const grip=s.attach(hanger,paint('town'),'雙輪索夾')
 return(q,t,k)=>{
  hanger.position.set(q.x,q.y,q.z);hanger.rotation.y=q.a
  hanger.rotation.z=sin(1.96*t+.65*q.x)*.022*k
  grip.rotation.z=q.pitch-hanger.rotation.z
 }
}
const coalTone=0x3b3433
function catwalk(b,t,stone,lit,lamps){
 const rail=(a,c)=>{
  const [x,y,z]=a,[u,v,w]=c,steps=ceil(hypot(u-x,w-z)/1.441)
  for(let j=0;j<=steps;j++){
   const f=j/steps,a=x+f*(u-x),q=z+f*(w-z),H=y+f*(v-y)
   b.beam([a,H-.171,q],[a,H+1.139,q],.042,steel,7)
   b.box(a,H+.057,q,.164,.111,.161,black)
   if(j%8===1){
    b.beam([a,H+1.099,q],[a,H+1.161,q],.112,brass,7)
    b.beam([a,H+1.348,q],[a,H+1.441,q],.143,steel,8,.046)
    lit.ell(a,H+1.243,q,.082,.156,.081,0xffbc67,8,5)
    lamps.push([a,H+1.243,q,1.976,1.976,0xffb458])
   }
  }
  for(let d of [.451,.862,1.113])b.beam([x,y+d,z],[u,v+d,w],d>1?.061:.029,d>1?wood:steel,7)
  panel((x+u)/2,(w+z)/2,abs(u-x)+.071,abs(w-z)+.071,min(y,v)-.117,max(y,v)+1.179)
 }
 const ramp=(a,q,openA=false,openB=false)=>{
  const [x,y,z]=a,[u,v,w]=q,n=ceil(hypot(u-x,w-z)/.392),dx=(x-u)/n,dz=(z-w)/n
  const f=abs(dz)<.01,point=(j,d,up=0)=>[x-dx*j+(f?0:d),y+(v-y)*j/n+up,z-dz*j+(f?d:0)]
  for(let j=0;j<n;j++){
   // Solid sleeper boards, with the bearing edge darkened below the
   // handrail. All four top corners still use the surveyed ramp plane.
   const c=[0x935933,0x98613f,0x875136,0x8a5234,0xa16c44][(j*3+(j>>2))%5]
   const A=(w,d=0)=>point(j,w,d),B=(w,d=0)=>point(j+.981,w,d)
   t.quad(A(-r),A(r),B(r),B(-r),c)
   t.quad(A(-r,-.172),B(-r,-.172),B(r,-.172),A(r,-.172),0x513727)
   t.quad(A(-r),A(-r,-.172),A(r,-.172),A(r),0x4e3022)
   t.quad(B(-r),B(r),B(r,-.172),B(-r,-.172),0x4e3022)
   for(const s of [-1,1]){
    t.quad(A(s*r),B(s*r),B(s*r,-.172),A(s*r,-.172),0x704327)
    if(j%3===1){
     const [u,v,w]=point(j+.478,s*(r-.199))
     b.box(u,v+.003,w,.087,.019,.087,black)
    }
   }
   const [X,H,Z]=point(j+.5,0)
   panel(X,Z,f?abs(dx):2*r,f?2*r:abs(dz),H-.361,H-.227)
  }
  for(let side of [-1,1]){
   const e=side*(r-.086)
   rail(point(0,e),point(n,e))
   b.beam(point(0,e,-.307),point(n,e,-.307),.177,rust,5)
   for(let j=0;j<n;j+=12){
    const [u,v,w]=point(j,e,-.391),g=h(u,w)
    if(v<g+.811)continue
    b.beam([u,g-.541,w],[u,v,w],.137,steel,7)
    b.beam([u,g-.541,w],point(j,-e,-.391),.093,rust,6)
    if(j+12<n)b.beam([u,g-.541,w],point(j+12,e,-.391),.091,rust,6)
    block(X+u,Z+w,.152,g-.484,v)
   }
  }
 }
 // Tapered approach boards meet the surveyed facets of the yard. Make
 // the joints explicit, including the two breaks in the line of snow.
 const apronZ=[z0-r,-24,-23.55,-23.1,-22.56,-21.98,-21.52,z0+r]
 const toe=(i,z,dy=0)=>{
  const x=x0+(west.apron-x0)*i/5
  return [x,westSlope(x,z)+dy,z]
 }
 for(let i=0;i<5;i++)for(let j=1;j<apronZ.length;j++){
  const a=apronZ[j-1],c=apronZ[j]
  t.quad(toe(i,a),toe(i,c),toe(i+1,c),toe(i+1,a),i%2?0x805239:0x765036)
  t.quad(toe(i,a),toe(i,c),toe(i,c,-.124),toe(i,a,-.124),wood)
  b.beam(toe(i,a,-.011),toe(i,c,-.011),.018,steel,5)
  if(j===1||j===apronZ.length-1)for(const z of [a,c]){
   if(z!==z0-r&&z!==z0+r)continue
   t.quad(toe(i,z),toe(i+1,z),toe(i+1,z,-.187),toe(i,z,-.187),wood)
  }
 }
 ramp([x0,y0,z0],[x1+r,y1,z0]);ramp([x1,y1,z0-r],[x1,y2,z1+r]);ramp([x1-r,y2,z1],[x2,y3,z1])
 for(const [Y,W,side] of [[y1,z0,-1],[y2,z1,1]]){
  t.box(x1,Y-.104,W,2*r,.208,2*r,wood)
  panel(x1,W,2*r,2*r,Y-.428,Y-.249)
  const x=x1+side*(r-.084),z=W-side*(r-.084)
  rail([x,Y,W-r],[x,Y,W+r])
  rail([x1-r,Y,z],[x1+r,Y,z])
 }
 const middle=(-94.29+x2)/2,D=x2+94.29
 t.box(middle,y3-.157,z1,D,.297,8.931,wood)
 panel(middle,z1,D,8.931,y3-.62,y3-.268)
 for(let i=0;i<26;i++)t.box(middle,y3-.049,-41.588+.334*i,D-.048,.086,.319,i%2?0xa56944:0x955639)
 for(let z of [-41.68,-32.97])rail([-94.166,y3,z],[x2,y3,z])
 rail([-94.177,y3,-41.71],[-94.177,y3,-32.953])
 for(let s of [-1,1]){
  rail([x2,y3,z1+s*1.498],[x2,y3,z1+s*4.292])
  for(let d of [-1,1]){
   const x=middle+s*4.371,z=z1+d*4.189,y=h(x,z)
   stone.box(x,y,z,1.989,5.316,2.103,0x806a55)
   b.beam([x,y,z],[x,y3-.331,z],.288,rust,6)
   b.beam([x,y,z],[x-8.742*s,y3-.331,z],.154,steel,7)
   b.beam([x,y,z],[x,y3-.331,z-8.377*d],.132,steel,7)
   block(X+x,Z+z,.329,y-2.149,y3-.339)
  }
 }
 // Telescope at the southern edge points to the offshore terraced city.
 const x=-92.575,z=-35.444
 for(let i=0;i<3;i++)b.beam([x-.423*sin(tau*i/3),y3,z+.429*cos(tau*i/3)],[x,y3+1.211,z],.057,wood,7)
 b.beam([x+.396,y3+1.141,z-.165],[x-1.267,y3+1.634,z+.429],.109,brass,13,.159)
 b.beam([x-1.113,y3+1.61,z+.364],[x-1.394,y3+1.68,z+.476],.184,steel,14)
 block(X+x,Z+z,.429,y3,y3+1.712)
}
export function cabletrail(root){
 const b=batch(),woodwork=batch(),rock=batch(),lit=batch(),lamps=[]
 const grid=suspension()
 supports(b,rock,grid,lit,lamps)
 catwalk(b,woodwork,rock,lit,lamps)
 b.attach(root,paint('town'),'西坡・鐵索塔與懸梁',true)
 rock.attach(root,paint('rock'),'地腳石')
 woodwork.attach(root,paint('bark'),'礦道回折棧道',true)
 lit.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'指路燈')
 const flame={value:.231}
 haloes(root,lamps,flame)
 const up=wagon(root,blue),down=wagon(root,rust),mill=windlass(root)
 let prev=1e5,u0=.411,u=u0
 const birds=ledgeFlight(root,[
  [-90.739,y3+1.167,-41.68,PI,3.55,4.963,1,1.379,5.541],
  [-88.297,y3+1.167,-32.97,0,2.73,3.261,-1,1.141,4.181]
 ])
 return (age,t,p)=>{
  birds(t,p)
  const motion=rise(age/13.411)-rise((age-19.96)/16.214)
  if(p)mill(t,p,motion)
  if(age<prev)u0=u
  u=u0+(.027-u0)*motion
  down(grid.point(u,-1),t,motion)
  up(grid.point(1-u*1.146,1),t,motion)
  flame.value=.231+.442*daylight.night
  prev=age
 }
}
