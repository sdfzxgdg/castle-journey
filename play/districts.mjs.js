import {satoyama} from './valley.mjs.js'
import {harborSet} from './atelier.mjs.js'
import {districts} from './landscape.mjs.js'
import {atelier,materials} from './craft.mjs.js'
import {wildwood} from './woodland.mjs.js?v=137s6'
import {village} from './hamlet.mjs.js'
import {seaport} from './port.mjs.js'
export function makeDistricts(T,scene,stamp,tex,ao,available=null,stages=null,prime=null){
 const {kit,time}=materials(T,tex)
 let forest,countryside,drawHarbor
 const switchers=[]
 function open(i){
  const [x,z]=districts[i],zone=atelier(T,scene,kit,x,z,37+i*713,ao,i)
  if(i===0)village(T,zone)
  if(i===1){
   const build=wildwood(T,zone)
   let part
   do{part=build.next()}while(!part.done)
   forest=part.value
  }
  if(i===2)seaport(T,zone)
  return zone
 }
 // The entrance contains thousands of generated branches. Keep the group
 // off screen until its instance buffers and collision rows are complete.
 // A single representative uses the same geometry, per-instance colours
 // and material keys as the real grove. No buffers are uploaded by compile.
 let readyForFlight=false
 function prepareForest(){
  readyForFlight=true
  for(const name of ['round','timber','limb','rock','bark','shade','fern','tuft']){
   const {g,mat,wood,meadow}=kit[name]
   const sample=new T.InstancedMesh(wood||g,wood?meadow:mat,1)
   sample.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3),3)
   sample.name=name
   prime(sample)
  }
 }
 const grow=stages?.(function*(){
  const [x,z]=districts[1],zone=atelier(T,scene,kit,x,z,750,ao,1)
  zone.group.visible=false
  forest=yield* wildwood(T,zone)
  const draw=zone.finish()
  prime(zone.group)
  return draw
 })
 if(!available){
  const zones=districts.map((_,i)=>open(i))
  countryside=satoyama(T,scene,ao);drawHarbor=harborSet(T,scene)
  switchers.push(...zones.map(z=>z.finish()))
 }
 return (dt,t,p,camera,quality,fog,fill,sun,underwater)=>{
  time.value=t
  if(grow&&!readyForFlight&&Math.hypot(p.x-6450,p.z-2936)<2260)prepareForest()
  if(available)for(let i=0;i<districts.length;i++){
   if(switchers[i]||!available(i,p))continue
   if(i===1&&grow){
    const d=Math.hypot(p.x-6450,p.z-2936)
    switchers[i]=grow(d<330&&p.y<226)
    if(switchers[i])ao.tex.needsUpdate=true
    continue
   }
   const zone=open(i)
   if(i===0)countryside=satoyama(T,scene,ao)
   if(i===2)drawHarbor=harborSet(T,scene)
   switchers[i]=zone.finish()
   ao.tex.needsUpdate=true
  }
  drawHarbor?.(t,p,camera,quality)
  for(const f of switchers)f?.(p,quality,camera)
  const distance=Math.hypot(p.x-6450,p.z-2936)
  const w=Math.min(1,Math.max(0,(158-distance)/82))*Math.min(1,Math.max(0,(235-camera.position.y)/30))
  if(w>0&&!underwater){
   fog.density+=(.0069+.0024*Math.min(1,Math.max(0,(2980-p.z)/75)))*w;fog.color.lerp(new T.Color(0x709888),w)
   fill.color.lerp(new T.Color(0xa2d6d5),w);fill.groundColor.lerp(new T.Color(0x72956b),w)
   fill.intensity*=1-.061*w;sun.color.lerp(new T.Color(0xffe486),w*.62)
  }
  const urban=Math.min(1,Math.max(0,(700-Math.hypot(p.x-5140,p.z-4450))/240))
  if(urban>0&&!underwater){
   fill.intensity-=.31*urban;fill.color.lerp(new T.Color(0xbddafc),urban)
   fill.groundColor.lerp(new T.Color(0xfac095),urban);sun.color.lerp(new T.Color(0xffd795),urban*.91)
   fog.density+=.000272*urban;fog.color.lerp(new T.Color(0xe3b9aa),.62*urban)
  }
  countryside?.(dt,t,p,camera,quality,fill,sun,fog)
  forest?.(t,p,w)
 }
}
