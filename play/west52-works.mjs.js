import * as T from './vendor/three.module.min.js'
import {batch,naturalMaterial,random} from './sculpt.mjs.js'
import {parcel,block,height} from './atlas.mjs.js'
import {birdFlight} from './art/flight.mjs.js'
import {daylight} from './almanac.mjs.js'
import {surround52} from './art/west52-habitat.mjs.js'
import {manor} from './west52-manor.mjs.js'
import {inlet} from './west52-inlet.mjs.js'
import {marshBirds52} from './west52-wader.mjs.js'
import {belfry} from './west52-tower.mjs.js'
const {hypot,cos,sin,PI}=Math
// A regional batch has one unit system, aligned collision, and a
// separate lifetime for details. No per-step nodes, meshes or shadows.
export function westWorks(id,parent,noise){
 const {x:X,z:Z}=parent.position
 const sets=[],motion=[],r=random(id*907719)
 const stone=naturalMaterial(noise,'stone'),timber=naturalMaterial(noise,'town'),leaf=naturalMaterial(noise,'leaf')
 const trim=new T.MeshStandardMaterial({roughness:.68,vertexColors:true,side:T.DoubleSide})
 const glaze=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.171,depthWrite:false,side:T.DoubleSide})
 const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const pick=a=>a[Math.floor(r()*a.length)]
 const at=(x,z)=>height(X+x,Z+z)
 // Tower stones and stair guards use the same yaw as batch.box.
 // A zero yaw keeps the manor doors and straight boardwalk unchanged.
 const wall=(x,z,w,d,b,t,yaw=0)=>parcel(X+x,Z+z,w,d,b,t,-yaw)
 const post=(x,z,r,b,t)=>block(X+x,Z+z,r,b,t)
 const root=new T.Group();parent.add(root)
 root.name=id===14?'西汊・船塢與臨潮舊宅':'高湖・風道石塔'
 const materials={stone,timber,leaf,trim,glaze,glow}
 function tracked(o,x,y,z,range=1000,cast=false){
  sets.push({o,x,y,z,range,cast})
  return o
 }
 function layer(mat,name,x,y,z,range=420,cast=true){
  const b=batch()
  b.finish=()=>{
   const o=b.attach(root,mat,name,cast)
   if(o)tracked(o,x,y,z,range,cast)
   return o
  }
  return b
 }
 function point(x,y,z,color,rad,energy){
  const light=new T.PointLight(color,energy,rad,2)
  light.position.set(x,y,z);root.add(light)
  tracked(light,x,y,z,rad*1.45,false)
  motion.push(()=>{light.intensity=energy*(.6+.53*daylight.night)})
  return light
 }
 const api={T,X,Z,parent:root,sets,motion,r,pick,at,wall,post,layer,materials,tracked,point}
 if(id===14){manor(api);inlet(api)}else belfry(api)
 waders(api,id)
 surround52(api,id)
 return (age,t,p)=>{
  const x=p.x-X,z=p.z-Z
  glow.color.setScalar(.626+.41*daylight.night+.13*daylight.dusk)
  for(const {o,x:u,y:h,z:w,range,cast} of sets){
   const d=hypot(x-u,z-w,p.y-h)
   o.visible=d<range
   if(cast)o.castShadow=d<91
  }
  for(const f of motion)f(age,t,p)
 }
}
export function border(b,x,y,z,a,c,d,w,colour){
 const p=(u,v)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)]
 for(const k of [-1,1]){
  b.beam(p(-c,k*d),p(c,k*d),w,colour,5)
  b.beam(p(k*c,-d),p(k*c,d),w,colour,5)
 }
}
export function cog(b,x,y,z,outer,inner,colour,n=20){
 for(let j=0;j<n;j++){
  const pt=(k,r)=>[x+r*cos(k*2*PI/n),y,z+r*sin(k*2*PI/n)]
  b.quad(pt(j,outer),pt(j+1,outer),pt(j+1,inner),pt(j,inner),colour,.876+.123*cos(j*.457))
 }
}

function waders(api,id){
 if(id===14)return marshBirds52(api)
 const {motion,X,Z,parent,r}=api
 const birds=[]
 for(let j=0;j<2;j++){
  const bird=birdFlight(parent,true)
  const scale=1.71-j*.32
  bird.o.scale.setScalar(scale)
  const x=-49+14.31*cos((j?-1:1)*PI/3)
  const z=12+14.31*sin((j?-1:1)*PI/3)
  const y=305+52.8+1.26+scale*.581
  birds.push({...bird,x,y,z,j,speed:3.4+r()*1.2})
 }
 motion.push((age,t,p)=>{
  for(const {y,j,speed,o,pose} of birds){
    // Leave the cornice at the bell call, soar out over the lake,
    // then approach the west lookout several seconds after the climber.
    const u=Math.max(0,Math.min(1,(age-j*1.71)/67)),a=u*PI*2,b=sin(u*PI)
    const orbit=12+27*b,angle=a+(j?-1:1)*PI/3
    const rim=14.31+orbit*b
    const px=-49+rim*cos(angle)-76*b*b,pz=12+rim*sin(angle)
    const flight=Math.min(1,Math.min(u,1-u)*36)
    o.position.set(px,y+b*(2+6.2*cos(a*1.8+j)),pz)
    o.rotation.set(-.066*flight,Math.atan2(-rim*sin(angle)-76*sin(a)*.5,rim*cos(angle)),.18*flight,'YXZ')
    pose(t*speed+j*2.3,flight,.81*b,.2*flight)
   o.visible=hypot(o.position.x+X-p.x,o.position.z+Z-p.z,o.position.y-p.y)<177
  }
 })
}
