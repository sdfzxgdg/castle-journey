// One stock, no generated replacement parts. Remember the order as well as
// the joints: the miniature rig consumes the same authored child indices.
const ids=m=>Array.isArray(m)?m.map(i=>i.uuid):m?[m.uuid]:[]
const same=(a,b)=>a.length===b.length&&a.every((o,i)=>b[i]===o)
export function recordStock(root,donors){
 const mounts=[],transfer=new Map(),byParent=new Map()
 for(const [slot,part] of donors.entries())part.traverse(o=>transfer.set(o,slot))
 root.traverse(o=>{
  if(o===root)return
  const parent=o.parent
  if(!byParent.has(parent))byParent.set(parent,parent.children.slice())
  mounts.push({o,parent,label:o.name,id:o.uuid,
   pos:o.position.clone(),rot:o.quaternion.clone(),scale:o.scale.clone(),
   geo:o.geometry,mat:o.material,materials:ids(o.material),source:transfer.get(o)??-1})
 })
 const inspect=(detailed=false)=>{
  const seen=new Set(),errors=[],items=[]
  let cargo=0,stored=0
  for(const m of mounts){
   const {o,id,parent}=m
   let issue=null
   if(o.uuid!==id||seen.has(id))issue='identity'
   else if(o.parent!==parent||parent.children.indexOf(o)!==byParent.get(parent).indexOf(o))issue='mount'
   else if(o.geometry!==m.geo||o.material!==m.mat||!same(ids(o.material),m.materials))issue='surface'
   else if(!o.position.equals(m.pos)||!o.quaternion.equals(m.rot)||!o.scale.equals(m.scale))issue='pose'
   if(issue)errors.push({id,label:m.label,issue})
   seen.add(id)
   if(!o.isMesh)continue
   if(m.source>=0)cargo++
   else stored++
   if(detailed)items.push({id,label:m.label,donor:m.source,original:parent.uuid,current:o.parent?.uuid,
    origin:m.pos.toArray(),orientation:m.rot.toArray(),scale:m.scale.toArray(),materials:m.materials,geometry:m.geo.uuid})
  }
  for(const [p,children] of byParent)if(!same(p.children,children))errors.push({id:p.uuid,label:p.name,issue:'order'})
  return {cargo,stored,nodes:mounts.length,valid:errors.length===0,errors,...detailed&&{items}}
 }
 function latch(){
  for(const m of mounts){
   const {o}=m
   if(o.parent!==m.parent)m.parent.add(o)
   o.position.copy(m.pos);o.quaternion.copy(m.rot);o.scale.copy(m.scale);o.updateMatrix()
  }
  // Never discard an unknown child if a different system touched the rig.
  for(const [p,kids] of byParent)if(!same(p.children,kids)&&p.children.length===kids.length&&kids.every(o=>p.children.includes(o)))
   p.children.splice(0,p.children.length,...kids)
  root.updateWorldMatrix(true,true)
  return inspect()
 }
 return {inspect,latch}
}
