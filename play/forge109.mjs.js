// The three small workstations leave the footpath from the bridge to the flag open.
import * as T from './vendor/three.module.min.js'
import {benchDrop,joinery,seatShadows,sluice,coalBin,bellows,bindLeather,hearth} from './art/workbench123.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
import {batch} from './sculpt.mjs.js'
import {parcel} from './atlas.mjs.js'
import {cue,visits} from './outings.mjs.js'

const tasks=[
 ['wash109',26.5,-6.6,1.35,2.25,'淘洗鐵砂','讓水流帶走淺色砂粒','槽底留下黑亮的鐵砂。西邊的炭箱還缺一鏟炭。'],
 ['coal109',16.6,-5.3,1.55,1.24,'鏟起木炭','把木炭分進小炭斗','備好一斗炭了。紅旗下方有一具腳踏風箱。'],
 ['pedal109',20.4,-1.9,1.85,1.04,'踏動風箱','看風箱把空氣送進爐膛','爐火亮起來了。沿著水輪去看工匠打鐵。']
]
export function forge109(scene){
 const group=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const timber=finishSurface(mat.clone(),'town')
 const water=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:56,specular:0xa2bcbc})
 group.name='溪谷鐵村・洗砂與冶鐵';group.position.set(5530,89,3630);scene.add(group)
 const rig=tasks.map(([id,x,z,w,d],i)=>{
  const root=new T.Group(),b=batch()
  group.add(root);root.position.set(x,i===2?0:-benchDrop,z)
  parcel(5530+x,3630+z,w,d,88.97,i===2?89.68:i===0?90.195:89.98)
  joinery(b,w,d,i!==2,i===0?-1:1)
  const moving=batch(),result=batch()
  if(i===0)sluice(b,moving,result)
  else if(i===1)coalBin(b,moving,result)
  else {
   bellows(b,moving,result)
   // Extend the hearth solid independently, keeping the walking lane open.
   parcel(5531.3+x,3630+z,.58,.78,88.97,89.48)
  }
  seatShadows(b.attach(root,timber,id,true),w,d,i!==2)
  const motion=moving.attach(root,i===0?water:mat,id+'・操作',i!==0),output=result.attach(root,mat,id+'・成果')
  let fire,fold
  if(i===2){
   fire=hearth(root);fold=bindLeather(output)
   motion.position.set(.47,.61,0)
  }
  return {motion,output,fire,fold,begin:-Infinity}
 })
 const dist=(p,x,z)=>Math.hypot(5530+x-p.x,3630+z-p.z)
 const close=(p,x,z)=>Math.abs(p.y-89)<1.65&&dist(p,x,z)<2.5
 function near(p,t){
  if(Math.abs(p.x-5551)>10)return []
  return tasks.flatMap(([id,x,z,w,d,name,note],i)=>close(p,x,z)&&t-rig[i].begin>1.45?[{id,name,note}]:[])
 }
 function act(id,p,t){
  const i=tasks.findIndex(a=>a[0]===id)
  if(i<0||!near(p,t).some(q=>q.id===id))return
  const [,x,z,,,,,message]=tasks[i]
  rig[i].begin=t
  if(i===2)cue(visits.find(v=>v.id===18),t)
  return {inspect109:.52,look:Math.atan2(5530+x-p.x,3630+z-p.z),pitch:Math.atan2(p.y+1.24-89.74,dist(p,x,z)),message,sound:i?'spool':'local'}
 }
 function draw(eye,t,still){
  group.visible=!!eye&&dist(eye,21,-4)<150
  if(!group.visible)return
  for(const [i,{motion,output,fire,fold,begin}] of rig.entries()){
   const a=t-begin,u=still?1:Math.min(1,a/1.4),active=a<5
   if(i===0){
    motion.visible=active
    motion.scale.x=active&&!still?1+.047*Math.sin(a*11):1
    output.visible=Number.isFinite(begin)&&u>.3
   }else if(i===1){
    motion.position.set(-.29+.82*Math.sin(Math.PI*u),.95+.3*Math.sin(Math.PI*u),-.34)
    motion.rotation.z=-.25-1.05*Math.pow(Math.sin(Math.PI*u),8)
    output.visible=Number.isFinite(begin)&&u>.46
   }else{
    const f=active?(still?.7:Math.sin(a*3.4)**2*Math.min(1,5-a)):0
    motion.rotation.z=-.23+.22*f;fold(motion.rotation.z)
    fire.visible=active;fire.scale.set(1,.34+.9*f,1)
   }
  }
 }
 return {near,act,draw,reset(){for(const r of rig)r.begin=-Infinity}}
}
