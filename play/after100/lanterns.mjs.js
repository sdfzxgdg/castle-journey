// Clip-on waylights for the existing low stanchions, opposite the lamplighter.
// The old bridge is 24 bays long. Every fourth upright already carries a finial.
import * as T from '../vendor/three.module.min.js'
import {batch,tau} from '../sculpt.mjs.js'
import {haloes} from '../art/lamplight.mjs.js'

const {sin,cos,atan,exp,min,max}=Math
export const lamps=[22,13,5].map(i=>[4-3.51,26.86+i*39.14/24])
// Match bathhouse-model's fixed rail, even if inner.floor currently follows
// the traveller on a train or the upper floor. All samples are inside the span.
function deck(z){
 const t=(z-26.86)/39.14
 return .02+7.32*t*(1-t)
}
const bronze=0x91613c,gold=0xe9b762,iron=0x283643,smoke=0x402c2d,wood=0x77392b,jade=0x387674
// Tangent brackets follow the curved rail; the oil cups are always upright.
function bracket(b,x,y,z,slope){
 const end=(h,s)=>[x+s,y+1.265+(h-1.265)*cos(slope),z-(h-1.265)*sin(slope)]
 b.beam(end(1.237,0),end(1.324,0),.179,iron,10,.165)
 for(const s of [-1,1]){
  const p=end(1.13,s*.111),q=end(1.291,s*.111)
  b.beam(p,q,.032,bronze,6)
  b.beam([x+s*.089,y+1.132,z],[x+s*.155,y+1.132,z],.029,gold,7)
  b.beam(q,[x+s*.193,y+1.455,z],.026,bronze,6,.032)
 }
 b.beam(end(1.303,0),[x,y+1.424,z],.133,bronze,10,.092)
 b.beam([x,y+1.398,z],[x,y+1.49,z],.102,iron,12,.251)
 b.beam([x,y+1.476,z],[x,y+1.503,z],.244,gold,12,.25)
}
// Profiles are (height above board, radius). The three marks are a
// folded reed, a river wave and a five-petal flower on a brass escutcheon.
const forms=[
 [[1.50,.21],[1.61,.271],[1.96,.315],[2.28,.282],[2.37,.222]],
 [[1.50,.20],[1.68,.323],[1.92,.372],[2.17,.323],[2.32,.212]],
 [[1.50,.20],[1.64,.258],[2.18,.304],[2.33,.288],[2.46,.226]]
]
function medallion(b,p,k){
 const at=(u,v,t=.023)=>[p[0]+t,p[1]+v,p[2]+u]
 b.beam(at(0,0,-.011),at(0,0,.018),.117,bronze,16,.121)
 b.beam(at(0,0,.017),at(0,0,.024),.103,jade,16)
 if(k===0){
  for(const s of [-1,1]){
   b.beam(at(0,-.077),at(s*.066,.031),.009,gold,5)
   b.beam(at(s*.066,.031),at(s*.04,.061),.02,gold,6,.005)
  }
 }else if(k===1){
  for(let h of [-.032,.015])for(let i=0;i<6;i++){
   const q=j=>at((j-3)*.026,h+.02*sin(j*1.45),.03)
   b.beam(q(i),q(i+1),.009,gold,5)
  }
 }else{
  for(let i=0;i<5;i++){
   const a=i*tau/5
   b.beam(at(0,0,.031),at(.068*sin(a),.068*cos(a),.031),.012,gold,6,.021)
  }
 }
}
function lamp(b,x,y,z,k,paper,tag){
 const sides=[8,12,6][k],body=batch(),profile=forms[k],top=profile.at(-1)[0]
 const point=(i,h,r)=>[x+r*cos(i*tau/sides),y+h,z+r*sin(i*tau/sides)]
 const roof=top+.18
 for(let i=0;i<sides;i++){
  const sheet=(h,r,t,d,c,f=1,part=b)=>part.quad(point(i,h,r),point(i+1,h,r),point(i+1,t,d),point(i,t,d),c,f)
  for(let j=1;j<profile.length;j++){
   const [h,r]=profile[j-1],[t,d]=profile[j]
   // Different folds catch more light near the middle of the washi.
   sheet(h,r,t,d,0xfff7de,[0,.56,.96,1,.67][j]*(i%2?.91:1),body)
   b.beam(point(i,h,r+.002),point(i,t,d+.002),.012,wood,5)
   for(let l=1;l<=(j===2||j===3?3:1);l++){
    const u=l/(j===2||j===3?4:2),h0=h+(t-h)*u,r0=r+(d-r)*u+.003
    sheet(h0,r0,h0+.006,r0,bronze)
   }
  }
  // Rolled copper eaves with a real soffit and a separate ridge bead.
  const brim=k===1?.425:.393,edge=top-.018
  sheet(edge,brim,top+.04,brim-.014,bronze)
  sheet(top+.04,brim-.014,roof,.107,i%2?iron:0x314952)
  sheet(top-.024,.188,edge,brim,smoke)
  b.beam(point(i,top+.014,brim),point(i,roof,.1),.012,bronze,5)
  b.beam(point(i,edge,brim),point(i+1,edge,brim),.012,gold,5)
 }
 for(const [h,r] of [profile[0],profile.at(-1)])b.beam([x,y+h-.014,z],[x,y+h+.023,z],r+.019,smoke,sides)
 b.beam([x,y+roof-.012,z],[x,y+roof+.075,z],.117,bronze,10,.044)
 b.ell(x,y+roof+.082,z,.062,.078,.062,gold,8,4)
 medallion(b,point(0,...profile[2]),k)
 const mesh=body.attach(paper.parent,paper.mat,'留燈・'+['蘆葉','水紋','花信'][k])
 const hook=point(0,top+.014,.49)
 b.beam(point(0,top+.053,.29),hook,.018,gold,6)
 b.ell(...hook,.028,.033,.028,bronze,6,4)
 // A narrow folded paper slip hangs on the next lamp, clear of the path.
 const slip=batch()
 slip.beam([0,0,0],[0,-.11,0],.009,0xa2422e,5)
 slip.ell(0,-.094,0,.026,.031,.026,gold,6,4)
 for(let s of [-1,1]){
  slip.quad([0,-.117,0],[.023,-.117,.095*s],[.019,-.49,.095*s],[0,-.553,0],0xbef6eb)
  slip.quad([.006,-.342,0],[.028,-.28,.063*s],[.028,-.336,.063*s],[.006,-.399,0],0xa43827)
 }
 const flag=slip.attach(paper.parent,tag,'留燈・引路簽')
 flag.position.set(...hook)
 return {mesh,flag}
}
// Follow the actual sloping planks. Narrow reflected streaks stay below the
// player and the rails by depth testing; no per-lamp lights or shadow maps.
function spill(b,x,z){
 const width=12,height=16
 for(let j=0;j<=height;j++){
  const dz=(j-height*.5)*.178,q=z+dz,row=[]
  for(let i=0;i<=width;i++){
   const dx=.228+.195*i,u=x+dx
   const g=exp(-.63*dx*dx-1.73*dz*dz)*min(1,i*.88,(width-i)*.5,j*.52,(height-j)*.52)
   row.push(b.pt(u,deck(q)+.013,q,0xff942e,g*(.36+.09*sin(31*q+u))))
  }
  if(j)b.band(row.map(k=>k-width-1),row,false)
 }
}
export function lanterns(inner){
 const group=new T.Group()
 group.name='晚歸・紅橋引路燈'
 const frame=batch(),pools=batch()
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.51,side:T.DoubleSide})
 const tag=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,forceSinglePass:true})
 const rows=[],nodes=lamps.map(([x,z],i)=>{
  const y=deck(z),h=forms[i][2][0]
  bracket(frame,x,y,z,atan((deck(z+.14)-deck(z-.14))/.28))
  spill(pools,x,z)
  rows.push([x,y+h,z,2.45,2.7,0x000000])
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  return lamp(frame,x,y,z,i,{mat,parent:group},tag)
 })
 frame.attach(group,metal,'留燈・欄夾與銅簷')
 const reflection=pools.attach(group,glow,'留燈・板上倒影')
 const part=reflection.geometry.index.count/lamps.length
 const {m:air}=haloes(group,rows,{value:.41})
 const cold=new T.Color(0x52506a),blue=new T.Color(0x65eee8),amber=new T.Color(0xffbc4e),golden=new T.Color(0xff8c27)
 const tint=new T.Color()
 inner.scene.add(group)
 // A moth carries the spark from the hand lamp up to the rail.
 // There is no second floor lamp in the walker or train path.
 const insect=batch()
 insect.ell(0,0,0,.028,.024,.072,0xffff9a,9,4)
 for(const k of [-1,1]){
  insect.ell(.08*k,.05,.016,.087,.011,.061,0xfffcca,9,4,.17,0,.47*k)
  insect.ell(.045*k,.034,-.048,.051,.01,.037,0xf79640,9,4)
 }
 const courier=insect.attach(group,tag,'引路燈蛾')
 courier.visible=false
 const source=new T.Vector3(),dst=new T.Vector3()
 let done=false,elapsed=2
 function pass(person,index,still){
  if(done||still)return
  const [x,z]=lamps[index]
  source.set(person.x-.35,person.y+.97,person.z)
  dst.set(x+.2,deck(z)+forms[index][2][0],z)
  courier.visible=true;elapsed=0
 }
 function step(timeSeconds,completedCount,still,dt=0){
  if(done)return
  let n=min(3,max(0,Math.floor(completedCount)))
  const t=still?0:timeSeconds
  if(courier.visible){
   const p=min(1,(elapsed+=dt)/.91)
   courier.visible=!still&&p<1
   if(courier.visible){
    const k=sin(p*Math.PI)
    courier.position.lerpVectors(source,dst,p*p*(3-2*p))
    courier.position.y+=k*(.54+.088*sin(p*19))
    courier.position.z+=k*.18*cos(p*7)
    courier.rotation.set(.16*sin(t*7),Math.atan2(dst.x-source.x,dst.z-source.z),.36*sin(t*33))
    courier.scale.set(1,k*(.9+.65*sin(t*39))+.21,k+.32)
    if(p<.83)n=max(0,n-1)
   }
  }
  reflection.geometry.setDrawRange(0,part*n)
  reflection.visible=n>0
  for(let i=0;i<3;i++){
   const lit=i<n,next=i===n,{mesh,flag}=nodes[i]
   const flicker=still?1:1+.026*sin(t*4.7+i)+.012*cos(8.01*t-i)
   mesh.material.color.copy(lit?amber:next?blue:cold).multiplyScalar(lit?1.64*flicker:next?1.06+.106*sin(t*2.28):.86)
   flag.visible=next
   if(next)flag.rotation.x=.15*sin(t*2.42)+.051*sin(t*4.33)
   air.setColorAt(i,tint.copy(lit?golden:blue).multiplyScalar(lit?flicker:next?.23:0))
  }
  air.instanceColor.needsUpdate=true
 }
 function dispose(){
  if(done)return
  done=true;group.removeFromParent()
  for(const m of group.children)m.geometry.dispose()
  for(const mat of [metal,tag,glow,air.material,...nodes.map(o=>o.mesh.material)])mat.dispose()
  air.dispose()
 }
 step(0,0,true)
 return {step,pass,dispose}
}
