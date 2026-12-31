// Shorten the chase arm in the same frame as the real parked sections.
// A compact drop can leave both halves of the boiler at the original
// station, exactly where the default small-castle camera would be.
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function miniEye(T){
 const from=new T.Vector3(),dir=new T.Vector3(),inv=new T.Matrix4()
 const turn=new T.Quaternion(),shift=new T.Vector3(),one=new T.Vector3(1,1,1)
 const pose=new T.Matrix4(),bounds=new T.Box3()
 return function clearMiniView(eye,target,s,helm){
  const rig=helm.miniAudioFrame?.rig
  if(!rig||!s.mini)return
  const u=s.mini==='split'?s.assembly:s.mini==='join'?1-s.assembly:s.mini==='mini'?1:0
  const weight=smooth((u-.68)/.23),settled=smooth((u-.949)/.051)
  if(!weight)return
  const hull=helm.dock.object
  hull.updateWorldMatrix(true,false)
  inv.copy(hull.matrixWorld).invert()
  from.copy(target).applyMatrix4(inv)
  dir.copy(eye).applyMatrix4(inv).sub(from)
  const len=dir.length()
  if(len<2.2||from.lengthSq()>(len+33)**2)return
  dir.divideScalar(len)
  let limit=len
  for(const group of rig.parts)for(const cell of group.cells){
   let b=cell.box
   if(!b||cell.welded)continue
   if(s.mini==='split'){
    // During the drop the old parked box still describes the default
    // scattering plan, which need not match the available ground here.
    b=bounds.copy(cell.rest).applyMatrix4(pose.compose(cell.p,cell.q,one))
   }else if(s.mini==='join'){
    // Rest bounds stay immutable for the physics solver. Follow the
    // actual rotation and translation as each shell leaves its berth.
    turn.copy(cell.parked).invert().premultiply(cell.q)
    shift.copy(cell.ground).applyQuaternion(turn).negate().add(cell.p)
    b=bounds.copy(b).applyMatrix4(pose.compose(shift,turn,one))
    // The solver seats the held load at exactly u=1. Fade that last
    // clearance offset before handing the lens back to free orbit.
    b.min.lerp(cell.box.min,settled);b.max.lerp(cell.box.max,settled)
   }
   const m=b.min,M=b.max
   if(Math.max(m.x-from.x,from.x-M.x,m.z-from.z,from.z-M.z)>limit+3.5)continue
   // Feather over the edges of the box so clearing one chimney cannot
   // release the whole boom in a single render. Pin the stations to the
   // target instead of sliding the sampling grid every frame.
   for(let i=0,n=Math.ceil((limit-2)/.43);i<=n;i++){
    const d=Math.min(limit,2+i*.43)
    const x=from.x+dir.x*d,y=from.y+dir.y*d,z=from.z+dir.z*d
    const dx=Math.max(0,m.x-x,x-M.x),dy=Math.max(0,m.y-y,y-M.y),dz=Math.max(0,m.z-z,z-M.z)
    const gap=dx*dx+dy*dy+dz*dz
    if(gap>=9)continue
    const k=smooth((3-Math.sqrt(gap))/2.36)
    const next=len+(Math.max(2.05,d-.16)-len)*k
    if(next<limit)limit=next
    if(d>=limit||gap<.36)break
   }
  }
  if(limit<len)eye.lerp(target,(1-limit/len)*weight)
  if(s.mini==='join'||s.mini==='split'){
   // In a compact laydown the two halves stand in line astern.
   // Rise above the advancing service room, then ease down again
   // without changing the bearing chosen by the player.
   const left=rig.parts.find(o=>o.id==='keelL')?.cells[0]
   const right=rig.parts.find(o=>o.id==='keelR')?.cells[0]
   if(left&&right&&Math.abs(left.ground.x-right.ground.x)<6.1){
    const rise=smooth((1-u)/.098)*smooth((u-.68)/.132)
    eye.y+=rise*Math.max(0,target.y+11-eye.y)
   }
  }
 }
}
