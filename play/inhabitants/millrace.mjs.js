// Visitors on the shallows by the forge. The lower row of supplied
// study 17 uses the shared bird joints with private heron plumage.
import * as T from '../vendor/three.module.min.js'
import {birdFlight} from '../art/flight.mjs.js'
import {profile,sweep,soft} from '../art/anatomy.mjs.js'
import {batch} from '../sculpt.mjs.js'
import {height,waterY} from '../atlas.mjs.js'
import {forge} from '../ore-topology.mjs.js'
const {hypot,min,max,sin,cos,PI,exp,floor,atan2}=Math
const {x:X,z:Z}=forge
const ground=(x,z)=>height(X+x,Z+z)
const ivory=0xe1dfd2,slate=0x67707b,wingDark=0x323741,ash=0x9ca0a5
let plumage=null
function coat(){
 if(plumage)return plumage
 const body=batch(),face=batch()
 // Grey heron from the lower row of drawing 17. A deeper breast and
 // lower wing tips than the gull above it, plus the trailing crown.
 profile(body,[[-.098,.018,.036,-.071],[-.081,.053,.087,-.064],[-.019,.099,.144,-.039],
  [.073,.128,.187,-.014],[.154,.131,.167,.013],[.227,.104,.128,.033],
  [.276,.082,.104,.062],[.302,.052,.057,.094],[.315,.001,.001,.114]],
  (x,y,z)=>z>.034?ivory:y>.137?slate:0x777d82,23)
 sweep(body,[[0,.053,.071],[0,.143,.129],[0,.213,.162],[0,.258,.172],[0,.306,.177]],
  [.112,.099,.087,.066,.053],ivory,17,11)
 for(let k=-6;k<=6;k++){
  const u=k/6,h=1-u*u,x=u*.073
  sweep(body,[[x*.42,.284,.214-.017*u*u],[x,.218,.251-.038*u*u],[x,.135,.234-.037*u*u],
   [x*.73,.065,.215-.018*u*u],[x*.531,.039-.027*h,.184-.019*u*u]],
   [.007,.012,.008,.004,.001],k%3?0xe5e1d4:0xbab6ac,6,7,.38,[0,0,1])
 }
 for(const s of [-1,1]){
  // Scapulars lie over the secondary vanes, whose shafts cover the
  // long, dark primaries at the tail. No spread sea-bird wing at rest.
  for(let j=0;j<3;j++){
   const count=10-j
   for(let k=0;k<count;k++){
    const u=k/(count-1),curve=sin(PI*u),d=j*.054
    const tint=j===0?[0x343941,0x414652,0x393d49]:j===1?[0x767d87,0x717886,0x878c93]:[0xa8adb2,0x9298a1,0x939fab]
    const low=[s*(.102-.061*u+.031*j),-.129-.076*u+d*1.708,.052-u*.402+.037*j]
    const ridge=[s*(.121-.035*u+.012*j),.193+.031*j-.084*u,.134-u*.191]
    const mid=[s*(.128+.027*curve+.015*j),.057+.074*j-.069*u,.116-u*.291+.018*j]
    const end=[s*(.132-.041*u+.021*j),low[1]+.056,low[2]+.044]
    sweep(body,[ridge,mid,end,low],[.009,.032,.023,.002],tint[k%3],7,7,.277,[1,0,0])
    if(j!==0)sweep(body,[ridge,[mid[0]+s*.008,mid[1],mid[2]],[end[0]+s*.006,end[1],end[2]],low],
     [.0012,.0022,.0011,.0007],0xc2c3bf,4,6)
   }
  }
  for(let k=0;k<8;k++){
   const u=k/7
   sweep(body,[[s*.031,.263,.061-u*.078],[s*(.101+.029*u),.278-.033*u,.071-u*.171],
    [s*(.158-.043*u),.184-.111*u,.006-.209*u]],
    [.016,.033,.003],k%3?slate:0x7d8490,7,6,.318,[1,0,0])
  }
  sweep(body,[[.048*s,.008,-.044],[.055*s,-.051,-.042],[.049*s,-.104,-.061]],
   [.036,.031,.012],0xdfd9ca,9,6)
 }
 let prev
 for(const [z,h,w,r] of [[-.122,.02,.008,.006],[-.08,.021,.039,.047],[-.033,.014,.054,.054],
    [.013,.011,.054,.052],[.048,.006,.048,.043],[.091,0,.027,.027],[.113,-.007,.014,.009]]){
  const ring=[]
  for(let j=0;j<18;j++){
   const a=2*PI*j/18,c=sin(a)>.314+z*1.52?slate:ivory
   ring.push(face.pt(w*cos(a),h+r*sin(a),z,c))
  }
  if(prev)face.band(ring,prev)
  prev=ring
 }
 for(const s of [-1,1]){
  for(let k=0;k<3;k++)sweep(face,[[.037*s,.043,.029],[.04*s,.05,-.052],
   [(k*.006+.019)*s,.015,-.118],[s*(.018+k*.009),-.038-.023*k,-.184-.035*k]],
   [.009,.012,.006,.0007],k%2?0x242932:0x373b45,6,8,.68,[1,0,0])
  sweep(face,[[s*.047,.018,.042],[s*.044,.026,.016],[s*.048,.021,-.031],[s*.03,.009,-.081]],
   [.005,.009,.007,.001],wingDark,6,6)
  face.ell(s*.046,.018,.037,.009,.012,.014,0x383436,11,7)
  face.ell(s*.051,.018,.037,.006,.01,.011,0xe3af4b,12,8)
  face.ell(s*.056,.018,.037,.003,.006,.006,0x15151c,10,7)
  face.ell(s*.059,.02,.039,.0012,.0016,.0016,0xffffff,6,4)
  const bill=[[.027*s,.003,.067],[s*.023,.005,.114],[s*.015,.004,.206],[0,.003,.361]]
  for(let j=0;j<3;j++){
   const [x,Y,z]=bill[j],[u,y,v]=bill[j+1]
   face.quad(bill[j],[0,Y+.728*Math.abs(x),z],[0,y+.728*Math.abs(u),v],bill[j+1],j===0?0xb89347:0xc09e63)
   face.quad(bill[j],[0,Y-1.074*Math.abs(x),z],[0,y-1.074*Math.abs(u),v],bill[j+1],0xd3ac66)
   face.beam(bill[j],bill[j+1],.0014,0x785832,5,.0006)
  }
  face.ell(s*.018,.011,.125,.003,.002,.017,0x674528,7,4)
 }
 plumage=[body.geometry(),face.geometry()]
 for(const g of plumage)g.userData.shared47=true
 return plumage
}
function fishingNeck(bird){
 const segments=17,sides=10,verts=(segments+1)*sides,attr=new Float32Array(verts*3)
 const g=new T.BufferGeometry(),c=new Float32Array(verts*3),tri=[]
 for(let j=0;j<=segments;j++)for(let k=0;k<sides;k++){
  const p=j*sides+k,q=j*sides+(k+1)%sides
  if(j<segments)tri.push(p,q,q+sides,p,q+sides,p+sides)
  c.set(k===1||k===7?[.627,.688,.689]:k===2?[.68,.727,.743]:[.877,.87,.816],p*3)
 }
 const buffer=new T.BufferAttribute(attr,3);buffer.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',buffer);g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(tri)
 // Every possible pose falls inside this local envelope.
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.148,.462),.76)
 const neck=new T.Mesh(g,bird.o.children[0].material)
 neck.name='蓄力的弓頸';neck.castShadow=neck.receiveShadow=true;bird.o.add(neck)
 const y=new Float64Array(segments+1),z=y.slice(),curve=y.slice(),dive=y.map((_,j)=>{
  const a=PI*j/segments
  return sin(a)*(.78+.19*sin(1.37*a))+.104*sin(2*a)
 })
 const standing=y.map((_,j)=>-.429*sin(2*PI*j/segments))
 return (Y,Z)=>{
  const feeding=soft(.55,.184,Y)
  for(let k=0;k<=segments;k++)curve[k]=standing[k]*(1-feeding)+dive[k]*feeding
  const start=.254,end=.17,dy=Y-start,dz=Z-end,d=hypot(dy,dz)
  // Offset a curve normal to the chord. A 1D solve holds the sum of
  // neck segment lengths still as the bill moves down to the stream.
  let lo=0,hi=.987
  for(let i=0;i<16;i++){
   const amp=.5*(lo+hi)
   let len=0
   for(let k=1;k<=segments;k++)len+=hypot(d/segments,amp*(curve[k]-curve[k-1]))
   if(len<.582)lo=amp
   else hi=amp
  }
  for(let j=0;j<=segments;j++){
   const h=curve[j]*(lo+hi)*.5/d
   y[j]=start+dy*j/segments+h*dz;z[j]=end+dz*j/segments-h*dy
  }
  for(let j=0;j<=segments;j++){
   const a=max(0,j-1),b=min(segments,j+1),v=y[b]-y[a],w=z[b]-z[a],h=hypot(v,w)
   const r=.039+.028*(1-j/segments)**3+.004*soft(.78,1,j/segments)
   for(let k=0;k<sides;k++){
    const angle=2*PI*k/sides,q=r*sin(angle)/h
    buffer.setXYZ(j*sides+k,r*cos(angle),y[j]+q*w,z[j]-q*v)
   }
  }
  buffer.needsUpdate=true;g.computeVertexNormals()
  bird.head.position.set(0,Y,Z)
 }
}
function ankle(leg,s){
 // Keep the actual feet fixed while the hock folds. Work on a private
 // geometry: the coast and wetlands still use the static study.
 leg.geometry=leg.geometry.clone()
 const src=leg.geometry.attributes.position,basis=src.array.slice()
 src.setUsage(T.DynamicDrawUsage)
 const A=new T.Vector3(),B=new T.Vector3(),axis=new T.Vector3(),back=new T.Vector3(),knee=new T.Vector3()
 return ()=>{
  A.set(.046*s,-.063,-.033).sub(leg.position)
  B.set(.057*s,-.461,-.012)
  axis.subVectors(B,A)
  const d=axis.length()
  axis.normalize()
  back.set(0,0,-1).addScaledVector(axis,axis.z).normalize()
  knee.addVectors(A,B).multiplyScalar(.5).addScaledVector(back,Math.sqrt(max(0,.246**2-.25*d*d)))
  for(let j=0;j<src.count;j++){
   const k=j*3,x=basis[k],y=basis[k+1],z=basis[k+2]
   const u=soft(-.423,-.241,y),v=soft(-.231,-.023,y),a=u-v
   src.setXYZ(j,x+v*(A.x-.046*s)+a*(knee.x-.051*s),y+v*A.y+a*(knee.y+.24),z+v*A.z+a*(knee.z+.051))
  }
  src.needsUpdate=true;leg.geometry.computeVertexNormals()
 }
}
function guest(root,side){
 const bank=side===1
 const x=bank?33.239:56.733,start=bank?-12.327:-12.473
 const scale=bank?1.123:1.016
 const bird=birdFlight(root,true,true),{o,head,legs,mate}=bird
 o.name=bank?'水輪上游的白鷺':'東灘垂釣的白鷺'
 o.scale.setScalar(scale);o.rotation.y=side*PI/2
 const [chest,portrait]=coat()
 o.children[0].geometry=chest;head.geometry=portrait
 o.children[4].visible=o.children[5].visible=false
 const neck=fishingNeck(bird),water=waterY(X+x,Z+start)
 const claws=[legs,mate].map((leg,i)=>{
  leg.geometry.computeBoundingBox()
  const box=leg.geometry.boundingBox
  return {leg,side:i?1:-1,sole:-box.min.y,k:0,h:0,bend:ankle(leg,i?1:-1)}
 })
 let phase=0,alert=0,strike=0,submerged=false,stamp=-30
 const circle=new T.Mesh(new T.RingGeometry(.946,1,34),new T.MeshBasicMaterial({
  color:0xdbe8c6,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide
 }))
 circle.rotation.x=-PI*.5;circle.name='喙尖漣漪';circle.visible=false;root.add(circle)
 const tip=new T.Vector3()
 if(!Number.isFinite(water)||water-ground(x,start)<.037||water-ground(x,start)>.337){o.visible=false;return ()=>{}}
 // Keep all wading steps on the shallow shelf. Each foot pushes from
 // its own contact before the centre of mass follows.
 return (t,dt,p)=>{
  const d=hypot(p.x-X-x,p.z-Z-start)
  const evade=soft(5.726,2.778,d)
  alert+=(evade-alert)*(1-exp(-dt*4.816))
  const walk=alert>.284||sin(t*.559+side*1.66)>.545
  phase=min(8,max(0,phase+dt*(walk?4.083:-3.12)))
  let travel=0,high=0
  for(let j=0;j<2;j++){
   const c=claws[j],i=floor(phase),u=phase-i
   const a=min(7,max(0,i-((i+j)&1))),b=min(7,max(0,i+1-((i+j+1)&1)))
   c.k=(a+(b-a)*soft(0,1,u))*.153
   c.h=b!==a?.158*sin(PI*u):0
   travel+=.5*c.k;high=max(high,c.h)
  }
  const z=start+travel,y=ground(x,z)+scale*.547+high*.117
  o.position.set(x,y,z)
  bird.pose(t*2.1,0,0,0)
  for(const {leg,side:s,sole,k,h,bend} of claws){
   const L=start+k-side*s*.057*scale
   leg.position.set(-side*(k-travel)/scale,sole+(ground(x-.052*side,L)+h+.006-y)/scale,-.045)
   bend()
  }
  const tick=(t+(bank?0:3.285))%7.872
  const hit=soft(2.316,2.841,tick)*soft(3.838,3.002,tick)*(1-alert)
  strike+=(hit-strike)*(1-exp(-dt*21.463))
  const tilt=.083+.074*sin(t*1.42+side)+strike*1.136
  const target=(water-y-.019)/scale+.361*sin(tilt)-.003*cos(tilt)
  // Swing the head around the base of the neck. A linear chord through
  // the middle of the pose used to pinch the inner radius on recovery.
  const up=.734+.046*alert+.014*cos(t*2.211+side)-.254,down=target-.254
  const angle=atan2(up,.022)*(1-strike)+atan2(down,.46)*strike
  const reach=hypot(up,.022)*(1-strike)+hypot(down,.46)*strike
  neck(.254+sin(angle)*reach,.17+cos(angle)*reach)
  head.rotation.set(tilt,.317*(1-strike)*sin(.92*t+side)-.49*side*alert,0,'YXZ')
  tip.set(0,.003,.361).applyQuaternion(head.quaternion).add(head.position)
  tip.multiplyScalar(scale).applyQuaternion(o.quaternion).add(o.position)
  if(!submerged&&tip.y<water){stamp=t;circle.position.set(tip.x,water+.018,tip.z)}
  submerged=tip.y<water
  const age=t-stamp
  circle.visible=age>=0&&age<1.35
  if(circle.visible){
   circle.scale.setScalar(.049+.63*Math.sqrt(age))
   circle.material.opacity=.373*(1-age/1.35)**2
  }
 }
}
export function millrace(root){
 let birds=null,last=-1
 return (t,p)=>{
  if(!p)return
  const d=hypot(p.x-X-45,p.z-Z+12,p.y-88)
  if(!Number.isFinite(d)||d>87){if(birds)birds.group.visible=false;last=-1;return}
  if(!birds){
   const group=new T.Group()
   group.name='淺灘覓食';root.add(group)
   birds={group,left:guest(group,1),right:guest(group,-1)}
  }
  birds.group.visible=true
  if(t>=last&&t-last<(d>36?.067:.024))return
  const dt=last<0?.02:min(.115,max(0,t-last));last=t
  birds.left(t,dt,p);birds.right(t,dt,p)
 }
}
