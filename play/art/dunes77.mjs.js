// The three inhabited dryland approaches share soil maps. Build them at
// the edge of view and retain each mesh for the return walk. No requests
// or simulation callbacks while travelling between districts.
import * as T from '../vendor/three.module.min.js'
import {height} from '../atlas.mjs.js'
import {pins} from '../routes.mjs.js'
import {batch} from '../sculpt.mjs.js'
import {step} from '../dune/basin.mjs.js'
import {alluvium77,prepareClay77} from './dunes77-soil.mjs.js'
import {bed77} from './dunes77-bed.mjs.js'
import {grain77} from './dunes77-court.mjs.js'
import {forbs77} from './dunes77-forbs.mjs.js'

function* local(scene,id){
 const [label,X,Z,Y]=pins[id],root=new T.Group()
 root.name=label+'・風積地表';root.position.set(X,0,Z)
 const o={id,label,X,Y,Z,root,y:(x,z)=>height(X+x,Z+z)}
 yield* prepareClay77()
 yield
 const sand=alluvium77(o),b=batch()
 yield
 bed77(o,b)
 const dry=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const bed=b.attach(root,dry,label+(id===8?'・車轍與穀芒':'・風蝕地層與碎礫'))
 if(id===8)grain77(bed,o.courtMarks)
 yield
 const plants=forbs77(o)
 scene.add(root)
 return (d,t,high,still)=>{
  const reach=(high?211:153)+(id===13?81:0)
  root.visible=d<reach
  if(!root.visible)return
  sand.material.opacity=1-step(.719*reach,.95*reach,d)
  sand.visible=sand.material.opacity>.012
  bed.visible=d<.958*reach
  plants(d,t,high,still)
 }
}
export function dunes77(scene){
 const districts=[8,13,23].map(id=>{
  const [,X,Z,Y]=pins[id]
  let draw,building
  return (p,t,high,still)=>{
   // Independent interiors do not expose an outdoor camera.
   const d=p?Math.hypot(p.x-X,p.y-Y,p.z-Z):Infinity
   // Split approach work across frames beyond the visible range.
   // A direct resume inside finishes the remaining stages at once.
   if(!draw&&d<478){
    building??=local(scene,id)
    do{
     const portion=building.next()
     if(portion.done){draw=portion.value;building=null;break}
    }while(d<311)
   }
   if(draw)draw(d,t,high,still)
  }
 })
 return (p,t,quality,still)=>{
  for(const update of districts)update(p,t,quality,still)
 }
}
