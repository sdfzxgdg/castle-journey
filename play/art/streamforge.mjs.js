// East window onto the waterwheel. The submerged blades push downstream;
// a single crank phase drives the connecting rod, bellows and furnace.
import * as T from '../vendor/three.module.min.js'
import {block,height,parcel} from '../atlas.mjs.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {forge,plankY,millShoes,millTread} from '../ore-topology.mjs.js'
import {loadingAge} from '../highlands52.mjs.js'
import {ironBank} from './ore52-mill.mjs.js'
import {forgeBanks} from './forge52-bend.mjs.js'
import {ironHamlet52} from './forge52-hall.mjs.js'
import {receiving52} from './forge52-lift.mjs.js'
import {villageHands} from '../inhabitants/forge52-hands.mjs.js'
import {yard} from './ore52-kit.mjs.js'
import {quarter} from './iron-quarter.mjs.js'
import {millrace} from '../inhabitants/millrace.mjs.js'
import {person} from '../people.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {cos,sin,atan2,hypot,sqrt,min,max,PI,abs}=Math
const {x:X,z:Z,axis,span:[lo,hi]}=forge
const H=89,water=87.7,steel=0x484441,coal=0x332f2c,slate=0x484947,oak=0x774729,red=0x9a3526,brass=0xca8a40
const h=(x,z)=>height(X+x,Z+z)
const mat=(name='town')=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),name)
const room=(x,z,w,d,b,t)=>parcel(x+X,z+Z,w,d,b,t)
const post=(x,z,r,b,t)=>block(x+X,z+Z,r,b,t)
const rise=v=>{v=min(1,max(0,v));return v*v*(3-2*v)}
const rod=(parent,width,color)=>{
 const m=new T.Mesh(new T.CylinderGeometry(width,width,1,9),new T.MeshLambertMaterial({color}))
 m.castShadow=true;parent.add(m)
 const up=new T.Vector3(0,1,0),line=new T.Vector3()
 return (from,to)=>{
  m.position.copy(from).lerp(to,.5)
  line.copy(to).sub(from)
  m.scale.y=line.length()
  m.quaternion.setFromUnitVectors(up,line.normalize())
 }
}
function wheel(root,b,wood,masonry){
 const mx=44.76,my=95.373,mz=3.161,cx=30.384
 const w=batch(),p=(x,r,a)=>[x,r*cos(a),r*sin(a)]
 const spoke=2*PI/32
 for(const d of [-1,1]){
  const x=d*1.764
  for(let i=0;i<32;i++){
   const a=i*spoke,t=(i+1)*spoke
   for(let [r,size,c] of [[7.23,.253,oak],[7.811,.137,coal],[6.912,.146,steel],[1.213,.133,steel]]){
    w.beam(p(x,r,a),p(x,r,t),size,c,7)
   }
   w.beam(p(x,7.21,a),p(x,7.918,a),.114,steel,7)
   w.ell(...p(x+.17*d,7.238,a),.089,.098,.105,brass,8,5)
   if(i%2===1)continue
   w.beam(p(x,.673,a),p(x,7.39,a),.249,i%4===1?0x925531:oak,5,.154)
   w.beam(p(x,.76,a),p(x,3.517,a+2*spoke),.07,steel,5)
   w.beam(p(x,7.427,a),p(-x,1.141,a),.09,steel,6)
  }
 }
 for(let j=0;j<32;j++){
  const a=j*spoke
  for(let k=0;k<4;k++){
   const pail=(s,t)=>p(s*2.081,7.116+t*.247,a+.017*t)
   w.quad(pail(-1,k),pail(-1,k+.976),pail(1,k+.976),pail(1,k),k===1?0x693e22:0x985d32)
  }
  w.beam(p(-2.131,7.13,a),p(2.131,7.13,a),.119,steel,7)
 }
 w.beam([-14.816,0,0],[6.351,0,0],.321,steel,14)
 for(const x of [-14.33,-1.77,1.77,4.04])w.beam([x-.371,0,0],[x+.371,0,0],x===-14.33?.72:.974,oak,13)
 const click=cx-mx
 for(let k=0;k<24;k++){
  const a=k*PI/12,t=(k+1)*PI/12
  w.beam(p(click,1.358,a),p(click,1.358,t),.142,steel,7)
  if(k%3===0)w.beam([click,0,0],p(click,1.358,a),.094,brass,7)
 }
 w.beam([click-.649,1.358,0],[click+.191,1.358,0],.112,steel,9)
 const spinner=w.attach(root,mat(),'溪輪・濕輪葉與同軸曲柄',true)
 spinner.position.set(mx,my,mz)
 for(const x of [40.712,48.81,32.716]){
  for(let s of [-1,1]){
   const z=mz+s*3.071
   const y=h(x,z)-.317
   wood.beam([x,y,z],[x,my-.259,mz+.498*s],.36,oak,8)
   wood.beam([x,88.97,z],[x,my-.722,mz-2.1*s],.17,0x754833,5)
   masonry.box(x,87.591,z,1.259,5.315,1.261,0x665a50)
   post(x,z,.627,y,my-.231)
  }
  b.box(x,my-.785,mz,1.223,.473,8.034,oak)
  b.box(x,my-.312,mz,1.163,.733,1.679,steel)
  for(let s of [-1,1])b.beam([x+.29*s,my-.163,mz-.702],[x+.29*s,my+.292,mz+.728],.069,brass,6)
 }
 room(mx,mz,4.438,16.071,87.214,my+8.164)
 room(39.05,mz,20.19,.94,my-.502,my+.502)
 // Wrist crosshead and leather folds, connected by a fixed-length link.
 const joint=rod(root,.129,brass),A=new T.Vector3(),B=new T.Vector3(),c=cx-.497
 const folds=batch()
 for(let k=0;k<9;k++){
  const y=k/9
  folds.beam([0,y,0],[0,y+.053,0],.722,0x74452a,11,.912)
  folds.beam([0,y+.053,0],[0,y+.108,0],.912,0x8c5132,11,.722)
 }
 const air=folds.attach(root,mat(),'風箱・皮褶')
 air.position.set(c,H+.186,mz)
 const cradle=batch()
 cradle.box(0,0,0,1.933,.193,1.872,steel)
 cradle.beam([-.471,.191,0],[.479,.191,0],.187,brass,9)
 const handle=cradle.attach(root,mat(),'曲柄滑枕')
 b.box(c,H+.116,mz,2.195,.234,2.131,steel)
 for(let s of [-1,1])b.beam([c,H,mz+s*1.073],[c,my-.614,mz+s*1.073],.1,steel,8)
 room(c,mz,2.49,2.62,87.001,96.552)
 b.beam([c,H+.219,mz],[28.45,H+.362,6.32],.166,steel,10)
 b.beam([28.45,H+.36,6.321],[27.81,H+.726,6.753],.168,steel,10)
 // Water droplets inherit the tangent at the river surface. No tile
 // of extra water covers the channel or the footbridge.
 const positions=new Float32Array(348),g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 const drops=new T.Points(g,new T.PointsMaterial({size:.085,color:0xd7e6df,transparent:true,opacity:.723,depthWrite:false}))
 drops.position.set(mx,water,mz);drops.frustumCulled=false;root.add(drops)
 return (phase,time,power)=>{
  spinner.rotation.x=phase
  const z=1.358*sin(phase),Y=my+1.358*cos(phase),wrist=Y-sqrt(4.061**2-z*z)
  A.set(c,Y,mz+z);B.set(c,wrist,mz)
  joint(A,B)
  air.scale.y=max(.302,wrist-.28-air.position.y);handle.position.set(c,wrist-.204,mz)
  for(let j=0;j<positions.length;j+=3){
   const u=(time*(.841+.1*sin(j*19))+j*.3679)%1
   positions[j]=sin(j*2.91)*(2.099+.741*u)
   positions[j+1]=.038+(1.932+power+sin(j*2.271))*u-5.222*u*u
   positions[j+2]=2.391+.346*sin(j*13.4)+u*(1.78+power)
  }
  g.attributes.position.needsUpdate=true
  return (my+1.358-4.061-wrist)/2.716
 }
}
function bridge(root,b,wood,stone,lit,halos,receive){
 // A fenced walking lane south of the cart. Both use plankY.
 const L=hi-lo,dx=L/79,rail=axis-1.276
 for(let i=0;i<79;i++){
  const x=lo+dx*(i+.5),y=plankY(x)
  wood.box(x,y-.098,axis,dx-.007,.195,4.851,i%4?0x936137:0x835029)
  if(!(i%3))wood.box(x,y-.284,axis,.145,.243,5.317,oak)
  for(let z of [rail-.466,rail+.466])b.beam([x-dx*.5,plankY(x-dx*.5)+.064,z],[x+dx*.5,plankY(x+dx*.5)+.064,z],.048,steel,7)
 }
 // Through-planks and vertical skirts at the abutments. Both faces
 // share the same crossfall as the physical foot support.
 const {north,south,west,east}=millShoes
 const tread=(x,z,dy=0)=>[x,millTread(x,z)+dy,z]
 for(const [a,c,num] of [[west,lo,4],[hi,east,3]])for(let i=0;i<num;i++){
  const x=a+(c-a)*i/num,u=a+(c-a)*(i+1)/num
  const stain=i%2?0x865731:0x926039
  for(let j=0;j<5;j++){
   const v=north+(south-north)*j/5,w=north+(south-north)*(j+1)/5
   wood.quad(tread(x,v),tread(x,w),tread(u,w),tread(u,v),stain)
  }
  for(const z of [north,south])wood.quad(tread(x,z),tread(u,z),tread(u,z,-.237),tread(x,z,-.237),oak,.66)
  for(const v of [north+.173,south-.173])b.beam(tread(x+.071,v),tread(x+.071,v,.012),.026,steel,5)
 }
 room((lo+hi)*.5,axis,L,4.85,88.491,88.92)
 for(let z of [axis-2.312,axis-.353,axis+2.303]){
  for(let j=0;j<=16;j++){
   const x=lo+j*L/16,y=plankY(x)
   b.beam([x,y-.314,z],[x,y+1.022,z],.083,oak,7)
   if(j%4===0&&z!==axis-.353){
    const base=h(x,z)-.46
    stone.beam([x,base,z],[x,y-.192,z],.428,0x786d61,8,.29)
    for(let side of [-1,1]){
     if(!j&&side<0||j===16&&side>0)continue
     wood.beam([x,y-2.074,z],[x+side*2.779,y-.249,z],.148,oak,6)
    }
    if(j===8||j===0||j===16){
     b.beam([x,y+.974,z],[x,y+2.026,z],.053,steel,6)
     b.box(x,y+2.29,z,.448,.597,.413,0x60462d)
     lit.box(x,y+2.271,z,.471,.422,.436,0xffbf68)
     b.box(x,y+2.606,z,.651,.079,.658,coal)
     halos.push([x,y+2.271,z,2.814,2.814,0xffaa4a])
    }
   }
   if(j>0)for(const d of [.514,.968]){
    const u=x-L/16
    wood.beam([u,plankY(u)+d,z],[x,y+d,z],d>.71?.071:.053,0x815330,7)
   }
  }
  room((hi+lo)/2,z,L,.153,88.679,90.593)
 }
 room((lo+hi)/2,rail,L,1.708,89.057,91.686)
 const cart=batch(),wheel=batch()
 cart.box(0,.409,0,2.398,.203,1.428,oak)
 for(let d of [-1,1]){
  cart.box(0,.634,d*.704,2.535,.318,.099,steel)
  cart.box(d*1.179,.618,0,.086,.276,1.518,steel)
  for(let k=-4;k<=4;k++)cart.ell(k*.253,.659,d*.764,.024,.024,.028,brass,6,4)
  wheel.beam([0,0,d*.4],[0,0,d*.542],.228,steel,14)
  wheel.ell(0,0,d*.554,.073,.072,.038,brass,9,6)
  if(d===1)wheel.beam([0,0,-.466],[0,0,.466],.048,steel,7)
 }
 for(let j=-2;j<=2;j++)cart.box(0,.803,.217*j,1.872,.229,.188,0x704034)
 const trolley=cart.attach(root,mat(),'鐵坯運輸車',true)
 const shafts=[-1,1].map(side=>{const q=wheel.attach(trolley,mat(),'推車車輪');q.position.set(side*.734,.352,0);return q})
 const ingots=batch()
 for(let j=-2;j<=2;j++)ingots.box(0,1.012,.217*j,1.577,.172,.179,0xd2743f)
 const load=ingots.attach(trolley,mat(),'冷卻的鐵坯')
 return (age,gap)=>{
  const u=rise((age-.984)/11.77)-rise((age-20.33)/10.449)
  const x=lo+1.736+(hi-lo-3.472)*u
  trolley.position.set(x,plankY(x),rail)
  trolley.rotation.z=atan2(plankY(x+.21)-plankY(x-.21),.42)
  for(let w of shafts)w.rotation.z=-x/.228
  receive(age,trolley,load,gap)
 }
}

function workshop(root,b,wood,stone,glow,halos){
 // Forge on the near bank, drying rafters and an unobstructed walk
 // around the south end. A throat in the roof lets the chimney through.
 const anvil=[24.538,H+.88,4.317]
 for(let i=0;i<2;i++)for(let x of [23.557,27.442,31.528]){
  const z=i?9.44:-.676
  const R=x<25?4.339:5.32
  stone.box(x,H-.087,z,.484,.616,.486,0x756454)
  wood.beam([x,H,z],[x,H+R,z],.137,oak,7)
  for(let k of [0,1])wood.beam([x,H+3.038,z],[x,H+4.146,z+(i?-1:1)*1.087],.102,0x875736,5)
  post(x,z,.247,H-.3,H+4.119)
 }
 for(let side of [-1,1]){
  const q=(i,z,dy=0)=>[27.442+4.866*side*i,H+5.728-1.615*i+dy,z]
  const shed=(a,c,u,v)=>{b.quad(q(a,u),q(c,u),q(c,v),q(a,v),slate)}
  for(let j=0;j<38;j++){
   const u=-1.534+11.94*j/38,v=u+11.94/38
   if(u<7.804&&v>5.912&&side>0){shed(0,.136,u,v);shed(.482,1,u,v)}
   else{shed(0,1,u,v);b.beam(q(0,u,.035),q(1,u,.035),.048,0x625f54,6)}
   if(j%4===2)wood.beam(q(0,u,-.128),q(1,u,-.128),.091,0x784832,5)
  }
  for(let w of [.418,.941])wood.beam(q(w,-1.808,-.207),q(w,10.671,-.207),.117,oak,8)
  wood.beam(q(1,-1.621),q(1,10.464),.112,0x945632,8)
 }
 for(let v of [0,4.831,9.155]){
  wood.beam([23.383,H+4.15,v],[31.506,H+4.15,v],.148,oak,7)
  if(v!==0)b.beam([23.776,H+3.086,v],[23.776,H+4.172,v],.032,steel,6)
  glow.ell(23.776,H+3.074,v,.221,.31,.213,0xffb14d,11,6)
  halos.push([23.776,H+3.074,v,2.433,2.432,0xffad44])
 }
 const oven=[28.918,6.943]
 const [ox,oz]=oven
 stone.box(ox,H+.717,oz,2.918,1.438,3.19,0x744530)
 stone.beam([ox,H+1.322,oz],[ox,H+4.387,oz],1.801,0x895C43,12,.884)
 stone.beam([ox,H+4.194,oz],[ox,H+10.43,oz],.948,0x98553c,14,.603)
 for(let j=0;j<8;j++){
  const y=H+4.614+.736*j,r=.982-.044*j
  b.beam([ox,y,oz],[ox,y+.118,oz],r,steel,13)
 }
 b.box(27.474,H+1.401,oz,.192,1.341,1.533,coal)
 for(let k=0;k<12;k++){
  const a=PI*k/12,u=PI*(k+1)/12
  stone.beam([27.363,H+1.571+.759*sin(a),oz+.876*cos(a)],[27.363,H+1.571+.759*sin(u),oz+.876*cos(u)],.187,k%2?0x8e4b35:0xbc7a51,5)
 }
 for(let s of [-1,1])stone.box(27.37,H+1.057,oz+.91*s,.34,1.211,.379,0x8c5544)
 glow.ell(27.351,H+1.083,oz,.161,.506,.729,0xff7a26,12,7)
 halos.push([27.103,H+1.273,oz,3.167,3.167,0xff6428])
 room(ox,oz,3.356,3.353,H-.171,H+4.661)
 post(ox,oz,.932,H+4.291,H+10.433)
 // Tongs, hardy hole, quench stump and wrought horn.
 const [x,y,z]=anvil
 wood.beam([x,H-.16,z],[x,H+.572,z],.343,oak,13,.297)
 for(let q of [.136,.521])b.beam([x,H+q,z],[x,H+q+.056,z],.337,steel,13)
 b.box(x,y-.259,z,.41,.136,.419,steel);b.box(x,y-.17,z,.264,.203,.192,coal)
 b.box(x,y-.099,z,.346,.095,.553,steel)
 b.beam([x,y-.062,z-.24],[x,y-.03,z-.581],.131,steel,10,.021)
 glow.box(x,y-.026,z,.232,.052,.522,0xff9b33)
 for(let u of [-1,1])b.beam([x+.038*u,y-.023,z+.173],[x+.46,y+.073,z+.173+u*.117],.023,steel,8)
 post(x,z,.346,H,H+.913);post(25.228,4.527,.292,H,H+1.734)
 for(let i=0;i<2;i++){
  const v=6.318+i*1.131,X0=24.736+i*.58
  wood.beam([X0,H,v],[X0,H+.691,v],.334,oak,12,.463)
  b.beam([X0,H+.699,v],[X0,H+.706,v],.387,0x337678,18)
  for(let k of [.199,.649])b.beam([X0,H+k,v],[X0,H+k+.045,v],.359+.168*k,steel,14)
  post(X0,v,.44,H,H+.737)
 }
 for(let j=0;j<16;j++)stone.ell(24.376+3.25*sin(j*3.28),H-.07,3.489+4.042*cos(j*1.84),.391,.104,.489,0x785f46,7,4,j,.144)
 // The lever is close to, but off, the walk from the flag to the anvil.
 const a=18.863,c=.702
 wood.box(a,H+.391,c,.249,.772,.244,oak);b.box(a,H+.365,c,.298,.178,.281,steel)
 b.beam([a,H+.674,c],[a+.031,H+.541,c+.56],.071,steel,7)
 post(a,c,.142,H,H+1.323)
 const lever=batch();lever.beam([0,0,0],[0,.812,0],.055,steel,8)
 lever.ell(0,.758,0,.101,.138,.111,red,10,6)
 const handle=lever.attach(root,mat(),'風箱木柄');handle.position.set(a,H+.72,c)
 const fragments=new T.BufferGeometry(),v=new Float32Array(183),k=new Float32Array(v.length)
 for(let j=0;j<k.length;j+=3){k[j]=1;k[j+1]=.227+.704*abs(sin(j*4.21));k[j+2]=.043}
 fragments.setAttribute('position',new T.BufferAttribute(v,3));fragments.setAttribute('color',new T.BufferAttribute(k,3))
 const glints=new T.Points(fragments,new T.PointsMaterial({size:.051,vertexColors:true,transparent:true,depthWrite:false,opacity:.978}))
 glints.position.set(...anvil);glints.frustumCulled=false;root.add(glints)
 let smith,blow=false,last=-100
 return (a,t,p,load)=>{
  const near=hypot(p.x-X-25.23,p.z-Z-4.527)<84
  if(!smith&&near){
   smith=person(T,root,false,4)
   smith.root.position.set(25.228,H,4.527);smith.root.rotation.y=-PI/2;smith.root.name='水輪鐵匠'
  }
  const hello=rise((a-.071)*3)*(1-rise((a-.962)*1.81))
  const work=rise((a-1.2)/.764)*(1-rise((a-20)/1.7))*(load>32?1:1-rise((load-.121)*1.3))
  if(smith){
   smith.root.visible=near
   if(near){
    smith.animate(t,0,hello,false,min(1,work))
    if(work>.686&&smith.blow&&!blow)last=t
    blow=smith.blow
   }
  }
  const u=t-last
  glints.visible=u<.577
  if(glints.visible){
   for(let i=0;i<v.length;i+=3){
    const d=.986+sin(.817*i)*.364,w=d*u
    v[i]=-.07+w*(-1.241+1.907*cos(i*.711))
    v[i+1]=.059+u*(1.536+.99*cos(i*7.831))-4.904*u*u
    v[i+2]=w*(.236+1.831*sin(i*8.38))
   }
   fragments.attributes.position.needsUpdate=true
  }
  handle.rotation.x=.46-1.13*rise(a/.437)*(1-rise((a-1.203)/1.091))
  return max(0,1-u*7.12)
 }
}
function depot(b,wood,stone){
 // The far-bank drying racks open toward a safe final turn.
 const randomPick=random(3815)
 for(let j=0;j<4;j++){
  const x=69.772+3.183*j,z=-9.532+sin(j*1.526),y=h(x,z)
  const d=1.07+1.846*randomPick()
  wood.box(x,y+.092,z,3.112,.318,d+.473,oak)
  for(let s of [-1,1])for(let a of [-1,1])b.box(x+s*1.475,y+1.166,z+a*d*.53,.129,2.322,.153,steel)
  for(let k=0;k<6;k++){
   const D=d*(1-k*.039)
   for(let t=0;t<6;t++){
    const u=x+(t-2.5)*.421
    wood.beam([u,y+.416+.283*k,z-D/2],[u+.063*sin(t),y+.416+.283*k,z+D/2],.178,k%3===0?0x664634:0x4a372f,8)
   }
  }
  room(x,z,3.119,d+.45,y-.463,y+2.17)
 }
 for(let i=0;i<49;i++){
  const z=-9.735+i*.488,x=59.869+2.184*sin(.34*i)-i*.017,y=h(x,z)
  stone.ell(x,y-.065,z,.638,.491,.789,i%3?0x5e6159:0x766957,8,5,i,.178)
 }
}
export function streamforge(scene,root){
 const b=batch(),wood=batch(),stone=batch(),glow=batch(),lamps=[]
 const wheelStep=wheel(root,b,wood,stone)
 const town=yard(root,forge,'炭場'),receive=receiving52(root,town)
 const trolley=bridge(root,b,wood,stone,glow,lamps,receive)
 const forgeStep=workshop(root,b,wood,stone,glow,lamps)
 depot(b,wood,stone)
 const curtains=quarter(root,b,wood,stone,glow,lamps),wading=millrace(root),bank=ironBank(root)
 const banks=forgeBanks(root,town)
 ironHamlet52(town)
 const stands=town.finish(),crew=villageHands(root,town)
 // Fired-clay brick apron around the anvil. Drainage channels and a
 // soot-stained edge replace the open meadow beneath the hot iron.
 for(let j=0;j<21;j++)for(let k=0;k<12;k++){
  const x=22.653+.678*k+(j%2)*.286,z=-.689+j*.524
  stone.box(x,H+.004,z,.666,.029,.517,(k+j)%4===2?0x674c39:(k*2+j)%5?0x806349:0x916e55)
 }
 b.attach(root,mat(),'水輪鐵器、兩岸倉棚',true)
 wood.attach(root,mat('bark'),'鐵村・踏板與廊架',true)
 stone.attach(root,mat('rock'),'炭窯磚緣與溪岸')
 glow.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'爐膛餘火')
 const signal={value:.508},fire=new T.PointLight(0xff995a,0,12.8,2.087)
 haloes(root,lamps,signal)
 scene.add(fire)
 let phase=0,last=0,sent=-Infinity,lastCall=-Infinity
 function step(a,t,p){
  const power=rise(a/.72)*(1-rise((a-15)/3)),dt=max(0,min(.142,t-last));last=t
  if(p)bank(t,p)
  wading(t,p);curtains();phase-=dt*(.148+.183*power)
  const pressure=wheelStep(phase,t,power)
  // The route back releases its navigation target as soon as we
  // reach the anvil. Keep a hoisted load moving to its physical rack.
  const order=loadingAge(t),gap=p?hypot(p.x-X,p.z-Z,p.y-H):0
  if(a>=1e5||sent>t)sent=lastCall=-Infinity
  if(order<1e5&&t-order>lastCall+.001){
   lastCall=t-order
   if(lastCall-sent>=30.78)sent=lastCall
  }
  const load=min(1e5,t-sent),strike=forgeStep(a,t,p,load)
  trolley(load,gap)
  if(p){
   banks(gap);stands(p);crew(t,p,load)
  }
  signal.value=.248+.283*power+.29*daylight.night
  // Heat lives at the hearth, never in the worker's face. Only the
  // emissive flecks originate at the hammer, not a travelling point light.
  fire.position.set(X+27.178,H+1.067,Z+6.911)
  fire.intensity=(7.9+power*(15+11.773*pressure)+2.861*strike)*(1+.053*sin(t*23.788))
 }
 return {fire,step}
}
