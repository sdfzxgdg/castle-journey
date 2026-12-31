// Optional Adriatic vignettes: a visitor in the garden, a reversible photograph
// at reception and an upright piano. All three use the usual on-foot E menu.
import * as T from './vendor/three.module.min.js'
import {teaCabinet123} from './art/tea-cabinet123.mjs.js'
import {batch} from './sculpt.mjs.js'
import {parcel} from './atlas.mjs.js'
import {bayWing77,bayScrew77} from './art/cove77-plane.mjs.js'
import {trial} from './floatplane.mjs.js'
import {elapsed} from './outings.mjs.js'
const {sin,cos,atan2,PI,hypot,abs,min,max}=Math
const gold=0xd4a14a,green=0x2a5442
const ease=k=>(k=min(1,max(0,k)),k*k*(3-2*k))
const cards=[
 ['garden109',-6,-32,'在玫瑰架下等飛艇','留意海灣上空，接著到茶室櫃檯看看。'],
 ['portrait109',-4.32,-63.26,'翻看飛行員的合照','照片背面有一架紅色飛艇，還畫了幾個琴鍵。'],
 ['salon109',12.04,-60.3,'掀開琴蓋，點亮晚場燈','琴燈亮了。譜架上夾著一朵花園裡的玫瑰。']
]
export function adriano109(scene){
 const group=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 group.name='海上旅館・等候與回憶';group.position.set(6090,8.45,5230);scene.add(group)
 const roots=cards.map(([,x,z])=>{const g=new T.Group();g.position.set(x,0,z);group.add(g);return g})
 const garden=batch()
 for(const s of [-1,1]){
  const x=s*1.65
  parcel(6084+x,5198,.64,.72,8.35,11.55)
  garden.beam([x,-.08,0],[x,.52,0],.235,0xb76746,12,.335)
  garden.beam([x,.47,0],[x,.57,0],.351,0xd58f58,12)
  for(const z of [-.17,.17]){
   garden.beam([x,.47,z],[x,2.3,z],.045,green,7)
   for(let k=0;k<9;k++){
    const a=k*PI/18,b=a+PI/18
    garden.beam([x*cos(a),2.3+.84*sin(a),z],[x*cos(b),2.3+.84*sin(b),z],.041,green,6)
   }
  }
  for(let k=0;k<33;k++){
   const f=k/32,a=max(0,f-.52)*PI,c=x*cos(a)+.096*sin(k*1.6),h=f<.52?.55+3.38*f:2.3+.84*sin(a)
   garden.ell(c,h,.12*cos(k),.152,.15,.225,k%2?green:0x628039,7,4)
   if(k%3!==1)continue
   for(let j=0;j<5;j++)garden.ell(c+.058*sin(j*1.257),h+.06*cos(j*1.257),-.21,.055,.064,.06,k%2?0xd65049:0xffad83,6,4)
   garden.ell(c,h,-.25,.051,.046,.042,gold)
  }
 }
 garden.attach(roots[0],mat,'臨海玫瑰架',true)
 parcel(6102.04,5169.7,1.01,2.12,8.35,10.3)
 const {photograph,cover,bulb,level}=teaCabinet123(roots)
 let plane,screw
 const states=cards.map(()=>({}))
 function reset(){for(const s of states){s.since=-Infinity;s.on=false}}
 reset()
 const distance=(p,x,z)=>hypot(p.x-6090-x,p.z-5230-z)
 function near(p,t){
  if(!p||abs(p.x-6090)>17||abs(p.y-8.4)>1.08)return []
  return cards.flatMap(([id,x,z,name],i)=>{
   const s=states[i]
   if(distance(p,x,z)>(i?2.45:3.45)||t-s.since<(i?1.2:15))return []
   if(!i&&(trial.state||elapsed(5,t)<68))return []
   if(s.on&&i)name=i===1?'把合照翻回正面':'闔上琴蓋，熄燈'
   return [{id,name,note:['沿著南方海面看','茶室・舊相架','茶室・晚場'][i]}]
  })
 }
 function act(id,p,t){
  if(!near(p,t).some(q=>q.id===id))return
  const i=cards.findIndex(q=>q[0]===id),s=states[i]
  s.on=!s.on;s.since=t
  const [_,x,z,,text]=cards[i]
  const message=!i||s.on?text:i===1?'三位年輕飛行員，肩並肩站在一起。':'晚場散了。到前庭的花架下等一等。'
  return {message,sound:i===2?'spool':'local',look:i?atan2(6090+x-p.x,5230+z-p.z):0,pitch:i===1?-.25:i===2?.02:-.166,inspect109:i===1?-.04:i===2?.266:-.155}
 }
 function draw(p,t,still){
  group.visible=!!p&&distance(p,0,-45)<175
  if(!group.visible)return
  const k=i=>{const s=states[i],f=still?1:ease((t-s.since)/1.07);return s.on?f:1-f}
  const open=k(2)
  photograph.rotation.z=PI*k(1);cover.rotation.x=-1.42*open
  level.value=ease((open-.41)/.32);bulb.visible=level.value>0
  const a=t-states[0].since
  if(a>=15||trial.state||elapsed(5,t)<68){if(plane)plane.visible=false;return}
  if(!plane){plane=bayWing77(group,'庭園遠空・紅翼');screw=bayScrew77(plane)}
  plane.visible=true
  const u=a-7.5
  plane.position.set(-6+u*24,17+.53*u*u,100+u*u*1.6)
  plane.rotation.set(-Math.atan2(1.06*u,hypot(24,3.2*u)),atan2(24,3.2*u),still?0:.41*cos(u*.42),'YXZ')
  screw.rotation.z=still?0:a*33
 }
 return {near,act,draw,reset}
}
