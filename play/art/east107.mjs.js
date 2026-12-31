import {relay107} from './relay107.mjs.js'
// From the watch to the wind gap. Cross-beds behind the coast change
// from grey limestone to sandstone westward. The two lines diverge at
// 8420: one branch skirts the stone lake; the other crosses the saddle.
// World metres; heights, collision and relief come from the same sections.
import * as T from '../vendor/three.module.min.js'
import {height,parcel,clamp} from '../atlas.mjs.js'
import {batch,random,tau,shade} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {birdFlight} from './flight.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,abs,hypot,max,min,atan2}=Math
// [centre, exposed relief, half-length, half-width, local strike, dip]
// Keep the valley floor, both post96 landings, the lake and the flags open.
const beds=[
 [[9320,2437,34,36,13,-.39,.19],[9355,2419,20,19,10,-.68,.11],[9205,2633,28,44,11,.81,-.16]],
 [[9042,2324,11,33,14,-.2,.15],[8876,2510,24,21,14,.78,.11],[8904,2527,13,14,11,.19,-.03]],
 [[8627,2066,34,45,18,.95,-.18],[8588,2049,23,19,13,.49,-.14],[8472,2282,13,31,12,.24,.06]],
 [[8318,1847,29,32,13,.31,.12],[8183,2031,38,37,16,.46,-.16],[8218,2048,16,22,14,.18,-.12]],
 [[8215,2295,18,25,14,-.34,.18],[8131,2195,11,33,8,.28,.09]],
 [[8052,1694,23,20,10,-.3,.04],[7901,1800,19,15,10,1.21,-.05],[7841,1562,43,26,14,.72,.13],[7866,1554,26,12,11,.65,.14]],
 [[7641,1683,17,24,11,.18,.08],[7570,1386,19,17,9,-.55,-.13],[7382,1549,23,16,14,.54,.07]]
]
const profile=[[0,1,.61],[.23,.97,.87],[.325,.91,.63],[.35,.93,1.03],[.398,.92,1.21],[.48,.85,.86],
 [.59,.82,.94],[.627,.77,.63],[.653,.81,.95],[.7,.8,1.17],[.816,.762,.79],[.86,.728,.66],[.89,.777,1.01],[.96,.76,1.14],[1,.71,1.29]]
function face(b,[x,z,rise,w,d,a,dip],r){
 const c=cos(a),s=sin(a),h=height(x,z),warm=clamp((9300-x)/1750,0,1)
 const tint=new T.Color(0x999886).lerp(new T.Color(0xc37c4b),warm)
 const elbow=.26+r()*.19,g=1-elbow
 const xf=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
 const rim=[]
 // Split the longer faces with four independent joints. Fractures carry
 // through multiple layers, with thicker ledges outcropping after erosion.
 for(const side of [1,-1]){
  for(const u of [-g,-.43,-.375,-.31,-.17,.17,.25,.29,.32,.51,g])
   rim.push([side*u,-side*(1-(abs(u)===.375||abs(u)===.29?.087:r()*.024))])
  rim.push([side*.932,-side*.84],[side,-side*g],[side*.966,side*.12],[side,side*g],[side*.891,side*.89])
 }
 const throat=.15+r()*.28
 // Sample beneath the entire rim so no downslope face can float.
 let base=h
 for(const [u,v] of rim)base=min(base,height(...xf(w*u,d*v)))
 base-=max(4,w*.21)
 const crown=h+rise,span=crown-base
 let prior,priorLo
 for(const [f,size,value] of profile){
  const ring=[]
  let lo=Infinity,hi=-Infinity
  const taper=1-(.08+.09*throat)*f**3;const len=w*(1-(1-size)*(.69+throat))*taper,depth=d*size*taper
  for(const [u,v] of rim){
   const [px,pz]=xf(u*len,v*depth)
   const stratum=sin(3*u+v*.75+x)+.42*sin(7*v+1.6*u)
   const y=base+span*f+f*(dip*w*u+stratum*.97+.11*rise*f**4*(cos(u*3+v*.5)-.55))
   lo=min(lo,y);hi=max(hi,y)
   ring.push(b.pt(px,y,pz,tint,value*(.933+.06*stratum+.075*sin(9*u+v))))
  }
  if(prior){
   b.band(prior,ring)
   // Three adjoining rectangles spare the clipped ends of the buttress.
   // Narrow the collision volume at each retreat in the bedding.
   const [pw,pd]=prior.size
   const W=max(pw,len),D=max(pd,depth)
   parcel(x,z,1.8*W,2*D,priorLo,hi,a)
   for(const side of [-1,1])parcel(...xf(side*.95*W,0),.2*W,1.58*D,priorLo,hi,a)
  }
  ring.size=[len,depth];prior=ring;priorLo=lo
 }
 const cap=b.pt(x,crown+.42,z,tint,1.18)
 for(let i=0;i<prior.length;i++)b.idx.push(cap,prior[(i+1)%prior.length],prior[i])
 // Thin slabs broken off beneath the scarps, settled into actual slopes.
 for(let j=0;j<33;j++){
  const [u,v]=xf((r()*2-1)*w*1.31,(r()<.5?-1:1)*d*(.87+.91*r()**2))
  const k=.18+r()**2*.72
  b.ell(u,height(u,v)-.07*k,v,k,.244*k,.61*k,shade(tint,.64+r()*.37),6,3,-a+.43*r(),.21)
 }
}
const banks=[
 [9365,2584],[9271,2518],[9141,2489],[8986,2428],[8779,2351],[8703,2319],[8546,2226],
 [8405,2170],[8271,2200],[8062,2253],[8254,1958],[8146,1873],[7994,1759],[7822,1645],
 [7630,1514],[7492,1417],[7524,1702],[7415,1424]
]
// Carry the sea wind through the roadside seed heads. The roots are
// surveyed per clump; only windward leaves and the seed spike move.
function plumes(x,z,k,mat){
 const r=random(33013+k),b=batch(),mov=[]
 for(let i=0;i<16;i++){
  const distance=(r()-.5)*114,lateral=(i%2?-1:1)*(9+25*r())
  const px=x+distance*.82+lateral*.57,pz=z+distance*.57-lateral*.82
  const size=.74+.57*r()
  for(let j=0;j<22;j++){
   const q=r()*tau,rad=9*r(),u=px+rad*cos(q),v=pz+rad*.61*sin(q),y=height(u,v)-.074
   const h=size*(.72+.78*r())*(1-.034*rad),lean=.59+.38*r()
   const leaf=k>10?0xa98d48:0x838340
   for(let l=1;l<5;l++){
    const az=l*2.41+q,dx=sin(az)*.37,dz=cos(az)*.37
    const point=(s,m,c)=>{mov.push(s*s*h);return b.pt(u+h*(dx-lean*s*.61)*s+m*dz,y+s*h*(l===4?1:.92-.46*s),v+h*(dz-lean*s*.75)*s-m*dx,c,.56+.67*s)}
    const a=point(0,-.1,leaf),d=point(0,.1,leaf),e=point(.53,.078,leaf),f=point(.53,-.078,leaf),g=point(1,0,leaf)
    b.idx.push(a,d,e,a,e,f,f,e,g)
    if(l===4){
     const col=r()<.22?0xf4dda4:0xdac081
     const m=point(.85,-.08,col),n=point(1,.12,col),o=point(1.22,0,col),p=point(1,-.12,col)
     b.idx.push(m,n,p,p,n,o)
    }
   }
  }
 }
 const mesh=new T.Mesh(b.geometry(),mat)
 mesh.name='風口的芒帶';mesh.receiveShadow=true
 mesh.geometry.setAttribute('sail107',new T.Float32BufferAttribute(mov,1))
 return mesh
}
function reeds(clock){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'east107-wind'
 m.onBeforeCompile=s=>{
  s.uniforms.now107=clock
  s.vertexShader='attribute float sail107; uniform vec3 now107;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float gust107=now107.x+.138*position.x+.227*position.z;
    float bend107=sin(gust107)*.083 + .037*sin(gust107*2.7+position.x);
    transformed.y-=3.8*smoothstep(now107.z-111.,now107.z-72.,distance(position,cameraPosition));
    transformed+=sail107*now107.y*bend107*vec3(-.62,-.36,-.81);
  `)
 }
 return m
}
// Each flock has a ridge-lift circuit. During a player's close pass the
// startled birds break formation into a short climb and glide home.
function thermal(root,x,z,alt,len,depth,wader,count){
 const dock=new T.Group();root.add(dock)
 const birds=Array.from({length:count},(_,i)=>{
  const rig=birdFlight(dock,wader)
  rig.o.scale.setScalar(1.28+.17*cos(i*5))
  return rig
 })
 let lifted=-100
 return (eye,t,still,body)=>{
  dock.visible=hypot(eye.x-x,eye.z-z,eye.y-alt)<385&&daylight.night<.79
  if(!dock.visible)return
  if(t<lifted)lifted=-100
  if(body&&t-lifted>24&&hypot(body.x-x,body.z-z,body.y-alt)<75)lifted=t
  for(let i=0;i<count;i++){
   const {o,pose}=birds[i],age=t-lifted-i*.21
   const up=still?0:1-Math.exp(-max(age,0)*1.1)
   const evade=up*up*(1-clamp((age-3)/9,0,1))
   const k=t*(wader?.166:.201)-i*.22+1.6*x
   const r=len+i*2.3+6*evade,d=depth+i*1.83+5*evade
   const u=r*sin(k),v=d*cos(k)
   o.position.set(x+.82*u-.57*v,alt+2.6*cos(2*k)+i*.84+evade*(14+i),z+.57*u+.82*v)
   o.rotation.set(.08*sin(2*k)-.25*evade,.963+atan2(d*sin(k),r*cos(k)),-.19-.36*sin(k)**4,'YXZ')
   pose(t*(wader?12.3:16.4)+i*1.72,1,still?.99:clamp(1.13-.99*evade+.43*sin(k*3),0,1),.49)
  }
 }
}
export function east107(scene){
 const group=new T.Group()
 group.name='從東岬到北境・海風裡的乾谷'
 const stone=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock')
 const r=random(127071)
 for(const bed of beds){
  const b=batch()
  for(const spec of bed)face(b,spec,r)
  b.attach(group,stone,'沉積層與風蝕殘丘',true)
 }
 const outcrops=group.children.slice()
 const drift=[thermal(group,9280,2521,235,60,26,false,4),
  thermal(group,8935,2391,272,71,25,false,3),
  thermal(group,8242,1943,309,47,20,true,3)]
 const hybrids=group.children.slice(outcrops.length)
 const clock={value:new T.Vector3()},reed=reeds(clock),grown=[]
 group.visible=false;scene.add(group)
 const weather=relay107(scene)
 return (eye,t,fine,still,body)=>{
  weather(eye,t,still,body)
  group.visible=!!eye&&eye.x>3720&&eye.z<6350
  if(!group.visible)return
  for(const slab of outcrops)slab.visible=slab.geometry.boundingSphere.center.distanceToSquared(eye)<3600**2
  if(eye.x<6720||eye.z>3170){for(const g of hybrids)g.visible=false;for(const p of grown)if(p)p.visible=false;return}
  for(const fly of drift)fly(eye,t,still,body)
  clock.value.set(still?0:t*2.36,still?0:daylight.wind,fine?234:162)
  // Lazy clumps, retained for the return journey, prewarmed one bank
  // per frame before it can become visible. No buffers on other routes.
  let built=false
  for(let i=0;i<banks.length;i++){
   const [x,z]=banks[i],dist=hypot(eye.x-x,eye.z-z,eye.y-height(x,z))
   if(!grown[i]&&!built&&dist<309){
    grown[i]=plumes(x,z,i,reed);group.add(grown[i]);built=true
   }
   if(grown[i])grown[i].visible=dist<(fine?234:162)
  }
 }
}
