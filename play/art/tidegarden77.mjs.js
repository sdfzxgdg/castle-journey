import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {stonePatina77,reefFinish77} from './tidegarden77-patina.mjs.js'
import {piers77,registerShafts77,bases77} from './tidegarden77-piers.mjs.js'
import {protectRocks77} from './tidegarden77-rock.mjs.js'
import {lowReef77,shoal77} from './tidegarden77-bed.mjs.js'
import {ribbon77} from './tidegarden77-fronds.mjs.js'
import {colonies77} from './tidegarden77-colony.mjs.js'

const gardens=new WeakMap()
export function tidegarden77(scene){
 const garden=scene.getObjectByName('深水庭院')
 if(!garden)return ()=>{}
 if(gardens.has(garden))return gardens.get(garden)
 // Navigation is registered exactly once, independent of camera, quality,
 // day/night, or entry into an interior. Only ornament is streamed.
 const posts=piers77()
 registerShafts77(garden,posts)
 protectRocks77(garden)
 stonePatina77(garden)
 const root=new T.Group()
 root.position.copy(garden.position)
 root.name='潮庭・潮下礁徑';root.visible=false;scene.add(root)
 const clock={time:{value:0},motion:{value:1},heat:{value:1}}
 ribbon77(garden,clock)
 const solid=reefFinish77(clock),leaf=reefFinish77(clock,true)
 let blades,bed
 function *build(){
  const piers=batch()
  bases77(piers,posts)
  piers.attach(root,solid,'潮庭・沉肩基座')
  yield
  const outcrops=batch()
  colonies77(garden,outcrops)
  outcrops.attach(root,solid,'潮庭・裙礁與珊瑚')
  yield
  const floor=batch(),leaves={b:batch(),flex:[]}
  lowReef77(floor,leaves)
  floor.attach(root,solid,'潮庭・碎貝與海星')
  blades=leaves.b.attach(root,leaf,'潮庭・海菖蒲')
  blades.geometry.setAttribute('flex77',new T.Float32BufferAttribute(leaves.flex,1))
  blades.geometry.boundingSphere.radius+=.25
  yield
  shoal77(root,clock)
  bed=root.children.at(-1)
 }
 let steps=build()
 function update(p,t,high,still){
  const d=p?Math.hypot(p.x-8040,p.z-4590):Infinity
  root.visible=d<286&&p.y<1
  if(steps&&d<355&&p.y<86){
   do{if(steps.next().done)steps=null}while(steps&&root.visible)
  }
  if(!root.visible)return
  clock.heat.value=daylight.heat*(1-.8*daylight.rain)
  clock.motion.value=still?0:1
  if(!still)clock.time.value=t
  // The debris and ribbons are below -27 m, the closest ones in the
  // conservatory below -65 m. Drop only fine detail on distant low LOD.
  blades.visible=high||d<161||p.y< -20
  bed.visible=high||d<196||p.y< -8
 }
 gardens.set(garden,update)
 return update
}
