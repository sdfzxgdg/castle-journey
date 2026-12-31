import {satoyama} from './valley.mjs.js'
import {harborSet} from './atelier.mjs.js'
import {districts} from './landscape.mjs.js'
import {atelier,materials} from './craft.mjs.js'
import {wildwood} from './woodland.mjs.js'
import {village} from './hamlet.mjs.js'
import {seaport} from './port.mjs.js'
export function makeDistricts(T,scene,stamp,tex,ao){
 const {kit,time}=materials(T,tex)
 const zones=districts.map(([x,z],i)=>atelier(T,scene,kit,x,z,37+i*713,ao,i))
 village(T,zones[0])
 const forest=wildwood(T,zones[1])
 seaport(T,zones[2])
 const countryside=satoyama(T,scene,ao),drawHarbor=harborSet(T,scene)
 const switchers=zones.map(z=>z.finish())
 return (dt,t,p,camera,quality,fog,fill,sun,underwater)=>{
  time.value=t
  drawHarbor(t,p,camera,quality)
  for(const f of switchers)f(p,quality,camera)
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
  countryside(dt,t,p,camera,quality,fill,sun,fog)
  forest(t,p,w)
 }
}
