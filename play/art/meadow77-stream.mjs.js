// One pending or live district per family. Entering a threshold should
// not repeatedly rebuild the same buffers when the camera bobs across it.
// A direct restore at the site completes in this call, even mid-preparation.
import {Group} from '../vendor/three.module.min.js'
export function resident77(scene,entries){
 let live=null,root=null,work=null,paint=null
 const inside=(p,d,pad=0,lift=0)=>
  Math.abs(p.x-d.x)<d.w+pad&&Math.abs(p.z-d.z)<d.d+pad&&Math.abs(p.y-d.y)<d.h+lift
 function retire(){
  if(!root)return
  root.removeFromParent()
  for(const mesh of root.children){
   if(mesh.isInstancedMesh)mesh.dispose()
   mesh.geometry.dispose()
  }
  root=work=paint=live=null
 }
 return (pos,t,quality,still)=>{
  if(!pos){retire();return}
  if(live&&!inside(pos,live,91,21))retire()
  if(!live){
   live=entries.find(d=>inside(pos,d,64,14))
   if(!live)return
   root=new Group()
   root.name=live.name;root.position.set(live.x,live.y,live.z)
   work=live.build(root)
  }
  const close=inside(pos,live)
  if(work){
   const end=performance.now()+1.15
   do{
    const next=work.next()
    if(next.done){
     paint=next.value
     work=null
     scene.add(root)
     break
    }
   }while(close||performance.now()<end)
  }
  if(!paint)return
  root.visible=close||inside(pos,live,12,4)
  if(root.visible)paint(pos,t,quality,still)
 }
}
