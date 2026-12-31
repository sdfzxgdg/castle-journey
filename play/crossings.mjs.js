import {ledgeFlight} from './inhabitants/ridge-birds.mjs.js'
import {scatter,leaves as shadeLeaf,sprays} from './art/canopy.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
import {patina} from './patina.mjs.js'
import {liftCage} from './art/sky-threshold.mjs.js'
import {mountedBathFront} from './src/totoro-bath-redfront.mjs.js'
import {redflower} from './art/safflower.mjs.js'
import {block,height} from './atlas.mjs.js'
const {sin,cos,PI,abs,hypot}=Math
export const gates={sky:{x:1584,z:3335,y:810},bath:{x:2980,z:5625,y:95}}
export function crossings(T,scene,stamp){
 const plateau=redflower(scene)
 const group=new T.Group();scene.add(group)
 group.position.set(2980,95,5626);group.rotation.y=PI
 const floor=(u,s)=>height(2980-u,5626-s)-95
 const {trunks,object,foliage}=mountedBathFront(T,group,floor,(u,s)=>floor(u,s)+2.7)
 finishSurface(object.material,'town')
 scatter(group,sprays('Hedge'),foliage,shadeLeaf(),'紅門・林蔭')
 for(const a of trunks)block(2980-a.u,5626-a.s,a.r+.14,95+a.y,95+a.y+a.H)
 const stones=[],gold=[],tiles=[],lights=[],leaves=[]
 for(let side of [-1,1]){
  block(2980+side*2.52,5626,1.15,94,98)
  for(let i=0;i<12;i++){
   const x=2980+side*(4.4+i*1.32),z=5624.3+sin(i*2)*.65
   const y=height(x,z)
   stones.push([x,y+1,z,1.85,2.5,2.35,0x785640])
   tiles.push([x,y+2.34,z,1.82,.36,2.76,0x34464d])
   leaves.push([x,y+3,z-1.42,2.65,1.6+sin(i*4.2)*.57,2.5,i%2?0x385436:0x74843d])
   block(x,z,1,y-.6,y+3)
  }
 }
 const {x:X,z:Z}=gates.sky,a=Math.atan2(19,35)
 function put(arr,x,y,z,w,h,d,c,r=0){arr.push([X+cos(a)*x+sin(a)*z,810+y,Z-sin(a)*x+cos(a)*z,w,h,d,c,a+r])}
 for(let side of [-1,1]){
  for(let k=0;k<12;k++)put(stones,side*4.8,k*.81+.4,0,k%3?2.55:3.05,.79,3.9,k%2?0x998963:0xb5a47f)
  put(tiles,side*4.8,10.05,0,3.68,.75,4.52,0x3a7062)
  put(gold,side*4.8,10.54,0,3.5,.22,4.35,0xe2b65d)
  for(let i=0;i<6;i++)put(leaves,side*(5+sin(i)*.5),10.8+.43*cos(i),i*.78-1.8,1.75,.91,.92,i%2?0x609044:0x365c42)
  block(X+cos(a)*side*4.8,Z-sin(a)*side*4.8,1.96,810,822)
  for(let i=0;i<4;i++){
   // The stone and caged lamp live with the same lift as the upper gate.
   block(X+cos(a)*side*4+sin(a)*(5+i*6),Z-sin(a)*side*4+cos(a)*(5+i*6),.765,810,812.42)
  }
 }
 put(tiles,0,8.6,0,8.2,2.22,3.9,0x476b62)
 put(gold,0,8.38,0,8.2,.24,4,0xd0a756)
 put(lights,0,8.41,2.1,.93,.93,.4,0x8afff8)
 block(X,Z,3.5,817.45,820)
 const shimmer=liftCage(T,scene,X,Z,a)
 // The sky courtyard includes the inlaid road to the cage.
 // A submerged colonnade. Its four open axes leave room for dives and wide turns.
 const reefs=[],pearls=[],fronds=[]
 // All three pairs of gate capitals and the bases share a footprint. Reserve the
 // measured 11.14 m fin sweep plus 2 m lateral correction on either side.
 // The decorative span follows its moved spring, never the former pier.
 const pierZ=k=>4690+46*cos((k+.5)*PI/8)+([3,12].includes(k)?3.6:[4,11].includes(k)?-3.6:0)
 const pierX=k=>8040+46*sin((k+.5)*PI/8)+(k===7?3.6:k===8?-3.6:0)
 for(let k=0;k<16;k++){
  if(k===0||k===15)continue // south: leave the conservatory window in full view
  const x=pierX(k),z=pierZ(k)
  const y=height(x,z),h=Math.min(-y-16,21+(k%4===0||k%4===3?15:5)+3*sin(k))
  if(h<8)continue
  reefs.push([x,y+h*.45,z,3.4,h*1.14,3.4,0x609594])
  block(x,z,4,y-6,y+h+6.5)
  for(let j=0;j<6;j++){
   const r=j<2?5.4:3.85,dy=j<2?j*2:h-2*(j-2)
   reefs.push([x,y+dy,z,r,1.1,r,j%2?0xd4a764:0x9c7153])
  }
  for(let j=0;j<9;j++){
   const u=j*PI*2/9,dx=sin(u),dz=cos(u)
   fronds.push([x+dx*3,y+h+1.3,z+dz*3,1.28,2.8+.65*sin(j),.84,k%2?0xefa072:0xe68095,u])
   pearls.push([x+dx*3.2,y+h+3.45,z+dz*3.2,.24,.37,.24,0xffddb1])
  }
  pearls.push([x,y+h+3,z,1.8,2.05,1.8,0x92ffec])
  if(k%4!==3){
   for(let j=1;j<9;j++){
    const u=j/9,xx=x+(pierX(k+1)-x)*u,zz=z+(pierZ(k+1)-z)*u
    const yy=Math.min(-21,y+21+Math.sin(u*PI)*7)
    reefs.push([xx,yy,zz,1.7,3.2,2,0x779a87])
    pearls.push([xx,yy+1.75,zz,.34,.4,.34,0xffce90])
    block(xx,zz,1.76,yy-1.6,yy+2)
   }
  }
 }
 patina(stamp(scene,new T.CylinderGeometry(.82,1.07,1,12),reefs),'wall')
 stamp(scene,new T.IcosahedronGeometry(1,1),fronds)
 stamp(scene,new T.IcosahedronGeometry(1,1),pearls,new T.MeshBasicMaterial())
 for(const batch of [stones,gold,tiles]){const m=stamp(scene,new T.BoxGeometry(),batch);m.receiveShadow=true;patina(m,'wall')}
 scatter(scene,sprays('Hedge'),leaves,shadeLeaf(),'門楣藤葉')
 stamp(scene,new T.OctahedronGeometry(1),lights,new T.MeshBasicMaterial())
 // The pale birds alight on the existing limestone caps, outside the
 // +Z approach. All four lamps retain their original footprints.
 const perches=new T.Group()
 perches.position.set(X,810,Z);perches.rotation.y=a;scene.add(perches)
 const swifts=ledgeFlight(perches,[
  [4.478,1.29,5.472,.21*PI,1.39,2.911,-1,1.284],
  [-4.478,1.29,11.472,-.21*PI,1.127,2.188,1,1.161],
  [4.478,1.29,17.472,.21*PI,1.42,2.211,-1,1.107],
  [-4.478,1.29,23.472,-.21*PI,1.46,2.753,1,1.117]
 ],true)
 return (t,p)=>{shimmer(t);plateau(t,p);swifts(t,p)}
}
