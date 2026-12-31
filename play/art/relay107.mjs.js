// The coastal weather service uses wind wheels above the grazing line,
// switching to tethered sails on the bare ridge. Wind comes off the sea.
import * as T from '../vendor/three.module.min.js'
import {height,block} from '../atlas.mjs.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {plantation} from './canopy.mjs.js'
import {canvas,streamer} from './kitewind.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,hypot}=Math
const bone=0xffedc7,rust=0xb63c21,blue=0x244956,timber=0x664231
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function rotor(hub,n,r){
 const b=batch()
 for(let i=0;i<n;i++){
  const a=tau*i/n
  const p=(f,w,d)=>[r*(f*cos(a)-w*sin(a)),r*(f*sin(a)+w*cos(a)),d]
  b.beam(p(.02,0,0),p(1,0,0),.14,timber,7,.098)
  const q=(k,j)=>p(k,k*.27*j,.6*j-.39*sin(j*Math.PI)*k)
  for(let j=0;j<4;j++)for(let k=2;k<10;k++){
   const c=k===9?rust:k===3?blue:bone
   b.quad(q(k/10,j/4),q(k/10,(j+1)/4),q((k+1)/10,(j+1)/4),q((k+1)/10,j/4),c)
   if(j===0&&k%2)b.beam(q(k/10,0),q(k/10,1),.06,timber)
  }
 }
 b.beam([0,0,-.24],[0,0,.65],.86,rust,12,.61)
 b.ell(0,0,.64,.46,.46,.42,0xd69942)
 return b.attach(hub,paint,'海風量輪・染紅布尖',true)
}
function tower(root,x,z,H,angle,n){
 const b=batch(),wind=new T.Group()
 wind.rotation.y=angle
 root.add(wind)
 const W=H*.144
 for(const a of [-1,1])for(const j of [-1,1]){
  const p=(k,d=a)=>[d*(W*(1-k)+.83*k),H*k,j*(W*(1-k)+.83*k)]
  b.beam(p(-.24),p(0),.65,0x857568,7,.57)
  b.beam(p(0),p(1),.35,timber,7,.195)
  for(let i=0;i<5;i++){
   const u=i/5,v=u+.2
   b.beam(p(u),p(v,-a),.119,timber)
   if(j===1){
    const side=k=>{const [x,y,z]=p(k);return [a*z,y,x]}
    b.beam(side(u),side(v).map((w,k)=>k===2?-w:w),.118,blue)
    b.beam(p(u),p(u,-a),.156,blue)
   }
  }
  const px=x+a*W*cos(angle)+j*W*sin(angle),pz=z-a*W*sin(angle)+j*W*cos(angle)
  block(px,pz,.61,height(px,pz)-.5,root.position.y+H*.32)
 }
 b.box(0,H-.94,0,3.52,2.37,3.81,bone)
 b.box(0,H-.79,0,3.61,.82,3.94,blue)
 b.beam([0,H+.1,0],[0,H+2,0],3.09,rust,8,.31)
 b.beam([0,H-.76,1.7],[0,H-.76,5.6],.33,blue)
 b.attach(wind,paint,'海岬風塔・交叉撐桁架',true)
 const wheel=rotor(wind,n,H*.61)
 wheel.position.set(0,H-.76,5.6)
 return t=>{wheel.rotation.z=.35+t*.42+.23*sin(.52*t)}
}
function sail(root,size,H,offset){
 const kite=new T.Group()
 root.add(kite);canvas(kite);kite.scale.setScalar(size)
 const tails=[streamer(kite,-1),streamer(kite,1)]
 const b=batch()
 b.beam([0,-.5,0],[0,2.3,0],.22,timber)
 b.beam([0,1.6,0],[0,2,0],.35,rust)
 b.attach(root,paint,'山口測風樁')
 const {x,y,z}=root.position;block(x,z,.23,y-.45,y+2.3)
 const pts=new T.BufferAttribute(new Float32Array(51),3),g=new T.BufferGeometry()
 g.setAttribute('position',pts)
 const thread=new T.Line(g,new T.LineBasicMaterial({color:0xffe6b2}))
 root.add(thread);thread.frustumCulled=false
 const tip=new T.Vector3()
 return (time,lift)=>{
  const t=time+offset
  kite.position.set(-19+4*sin(t*.47),H+2.7*cos(t*.71)+lift,-14+5*sin(t*.47))
  kite.rotation.set(-.37+.098*sin(t*.88),.94+.17*sin(t*.5),.21*sin(t*.66),'YXZ')
  for(const tail of tails)tail(t,.9+.1*daylight.wind)
  kite.updateMatrix()
  tip.set(0,.973,1.215).applyMatrix4(kite.matrix)
  for(let i=0;i<=16;i++){
   const k=i/16,w=k*(1-k)
   pts.setXYZ(i,k*tip.x-5*w,2+k*(tip.y-2)-8*w,k*tip.z+4*w)
  }
  pts.needsUpdate=true
 }
}
export function relay107(scene){
 const seed=random(50712)
 // Kept off the road and the flight line, on opposite sides of each pass.
 const posts=[[9160,2415,24,6],[8570,2310,20,5],[8000,1870,52,0],[7873,1761,38,0]]
 const docks=posts.map(([x,z,h,n],i)=>{
  const o=new T.Group(),y=height(x,z)
  o.position.set(x,y,z);scene.add(o);o.visible=false
  const move=n?tower(o,x,z,h,i?1.09:.92,n):sail(o,i===2?1.53:1.09,h,i)
  const belt=[]
  if(n)for(let j=0;j<25;j++){
   const u=12+seed()*30,v=(seed()-.5)*37
   const a=x+(i?-u:u),b=z+(i?u*.52:-u*.43)+v*.56
   const H=4+seed()*9
   belt.push([j%3?'Oak1':'Fir2',a-x,height(a,b)-y-.25,b-z,H*.64,H,H*.55,[0x547132,0x425d2a,0x314b2a][j%3],.9,-.21])
   block(a,b,H*.04,height(a,b)-.3,height(a,b)+H*.58)
  }
  const leaves=belt.length&&typeof document!=='undefined'?plantation(o,belt):null
  return {x,z,o,move,leaves}
 })
 return (eye,t,still,body)=>{
  for(const {x,z,o,move,leaves} of docks){
   const d=eye?hypot(eye.x-x,eye.z-z,eye.y-o.position.y):Infinity
   o.visible=d<990
   if(!o.visible)continue
   leaves?.(d)
   const wake=body&&!still?Math.max(0,1-hypot(body.x-x,body.z-z)/195):0
   move(still?0:t,wake*wake*16)
  }
 }
}
