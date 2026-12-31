// D8's original parts float in connected mechanical groups. A knee and its
// damper must never fly through the cabin on the opposite side of the ship.
// Local +Z is forward. All positions here are relative to the waterline.
import {foilSweep} from '../armoured-fish-fins.mjs.js'
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>x*x*x*(10+x*(-15+6*x))
const sin=Math.sin,cos=Math.cos
// x, y, z, pitch, yaw, list, slide start (s), horizontal travel (s),
// entry order on recovery. The bow and port lanes wait for the drum.
const stations={
 keel:[0,.05,.28,-.049,.015,-.055,.11,1.76,.18],
 boiler:[0,.04,-6.58,-.064,.04,.12,.84,1.72,.56],
 flues:[0,.00,-12.4,-.26,-.11,.07,.65,1.42,.68],
 // Park the four bow cabins just beyond the keel. At 6.17 m they
 // occupied the first six degrees of the fish's turning circle.
 bow:[0,.21,5.04,.04,-.056,.093,1.10,1.37,.50],
 west:[-5.66,.12,-8.27,-.14,.19,.073,.73,1.46,.66],
 tower:[6.07,.11,-8.71,-.12,-.12,-.11,.83,1.58,.79]
}
for(const s of [-1,1]){
 stations['wing'+s]=[s*5.19,-.045,-.18,-.063,s*.09,-s*.165,s<0?1.57:1.33,1.08,.42]
 for(const dir of [-1,1])stations['leg'+s+','+dir]=[s*4.9,-.21,dir*4.53,-dir*.28,s*.03,-s*.21,dir>0?1.71:1.16,dir>0?.96:1.26,.25]
}
export function floatModule(name){
 if(/^leg\./.test(name)){
  const [,s,d]=name.split('.')
  return 'leg'+s+','+d
 }
 if(/^(Shoulder bearing |Root driver |Trim drive |ribs\.|tail\.)/.test(name))return 'wing'+(/-1$/.test(name)?-1:1)
 if(/^(05 ·|stack )/.test(name))return 'flues'
 if(/^(02 ·|steel dome )/.test(name))return 'boiler'
 if(/^(06 ·|cap |cabin\.14$)/.test(name))return 'tower'
 if(/^cabin\.(11|12|13|15)$/.test(name))return 'west'
 if(/^cabin\.[1-4]$/.test(name))return 'bow'
 return 'keel'
}
const envelope=(T,o,f)=>{
 const bb=new T.Box3(),m=new T.Matrix4(),box=new T.Box3()
 o.traverseVisible(n=>{
  if(!n.isMesh)return
  if(!n.geometry.boundingBox)n.geometry.computeBoundingBox()
  m.multiplyMatrices(f,n.matrixWorld)
  bb.union(box.copy(n.geometry.boundingBox).applyMatrix4(m))
 })
 return bb
}
export function floatStock(T,model,donors){
 const V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion()
 const inv=model.quaternion.clone().invert(),rot=Q(),local=Q(),mid=V()
 const carrier=model.parent,bins=new Map()
 carrier.updateWorldMatrix(true,true)
 const inverse=carrier.matrixWorld.clone().invert()
 for(const node of model.children){
  if(donors.includes(node))continue
  const id=floatModule(node.name)
  if(!bins.has(id))bins.set(id,{id,members:[],box:new T.Box3()})
  const g=bins.get(id),r=node.position.clone().applyQuaternion(model.quaternion).add(model.position)
  g.members.push({node,x:node.position.clone(),q:node.quaternion.clone(),r})
  if(node.visible)g.box.union(envelope(T,node,inverse))
 }
 const groups=Array.from(bins.values())
 for(const g of groups){
  const [x,y,z,p,a,r,start,span,order]=stations[g.id]
  g.start=start;g.span=span;g.order=order
  g.c=g.box.getCenter(V());g.to=V(x,y,z);g.spin=Q().setFromEuler(new T.Euler(p,a,r,'YXZ'))
  g.fall=Math.sqrt(2*Math.abs(y-g.c.y)/9.81)
  for(const m of g.members)m.r.sub(g.c)
 }
 // Check the full floating layout before detaching anything. Centre and
 // bow soundings alone cannot detect a pier on the far side of a stack.
 const seats=[],tmp=V()
 for(const g of groups){
  const b=g.box.clone().translate(g.c.clone().negate()).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(g.spin)).translate(g.to)
  const size=b.getSize(V()),nx=Math.max(1,Math.ceil(size.x/1.7)),nz=Math.max(1,Math.ceil(size.z/1.7))
  const radius=.5*Math.hypot(size.x/nx,size.z/nz)
  for(let x=0;x<nx;x++)for(let z=0;z<nz;z++){
   const u=b.min.x+(x+.5)*size.x/nx,v=b.min.z+(z+.5)*size.z/nz
   tmp.set(u,b.min.y,v).applyMatrix4(carrier.matrixWorld)
   seats.push({x:tmp.x,y:tmp.y,z:tmp.z,radius,height:size.y})
  }
 }
 const waterline=carrier.position.y
 function room(raw,blocks,delta){
  const dx=delta?.x??0,dy=delta?.y??0,dz=delta?.z??0
  for(const b of seats){
   const x=b.x+dx,y=b.y+dy,z=b.z+dz,q=raw(x,z)
   if(!q||Math.abs(q.water-waterline-dy)>.025||q.floor>y-.07||blocks(x,y,z,b.radius,b.height))return false
  }
  return true
 }
 function pose(g,w,h=0,shift=null){
  const {c,to,spin,members}=g
  if(w===0&&!h&&!shift){
   for(const {node,x,q} of members){node.position.copy(x);node.quaternion.copy(q);node.updateMatrix()}
   return
  }
  mid.copy(c).lerp(to,w)
  mid.y+=h
  // Clear the inboard port rib while the housings separate aft.
  if(g.id==='boiler')mid.x+=.61*sin(Math.PI*w)
  if(shift)mid.add(shift)
  rot.identity().slerp(spin,w)
  local.copy(inv).multiply(rot).multiply(model.quaternion)
  for(const {node,r,q} of members){
   node.position.copy(r).applyQuaternion(rot).add(mid).sub(model.position).applyQuaternion(inv)
   node.quaternion.copy(local).multiply(q)
   node.updateMatrix()
  }
 }
 function depart(t){
  for(const g of groups){
   const d=t-g.start
   if(d<=0){pose(g,0);continue}
   const w=ease(clamp(d/g.span))
   // A high component falls after clearing its seat; submerged limbs
   // instead rise with buoyancy. Damping removes the final splash offset.
   const drop=g.c.y-g.to.y
   const span=Math.max(.35,g.fall)
   const clear=Math.max(0,g.span*.75-span,g.id==='tower'?.4:g.id==='boiler'?.52:0)
   const u=clamp((d-clear)/span)
   const fall=u*u
   const after=Math.max(0,d-clear-span)
   const damping=clamp(1-after/.68)
   const wet=drop>.28?drop*(w-fall)-Math.min(.34,drop*.069)*sin(after*11)*damping*damping:0
   pose(g,w,wet)
  }
 }
 // Keep the actual floating layout rigid. Check a surface corridor before
 // the carrier changes origin. The long dimension runs aft to the flues.
 // Broad queries cover a complete section; resolve near posts with the
 // individual cylinders already computed for launch clearance.
 function tow(raw,blocks,delta,occupiedBow,directOnly){
  if(Math.abs(delta.y)>.025)return null
  const origin=carrier.getWorldPosition(V()),inverse=carrier.getWorldQuaternion(Q()).invert()
  const axis=V(1,0,0).applyQuaternion(carrier.quaternion)
  const local=delta.clone().applyQuaternion(inverse)
  const length=Math.hypot(local.x,local.z)
  const wet=(x,z,draft)=>{
   const q=raw(x,z)
   return q&&Math.abs(q.water-waterline)<.025&&q.floor<waterline-draft
  }
  const bins=new Map()
  for(const seat of seats){
   const key=Math.floor(seat.x/4)+4096*Math.floor(seat.z/4)
   if(!bins.has(key))bins.set(key,{x:4*Math.floor(seat.x/4)+2,z:4*Math.floor(seat.z/4)+2,cells:[]})
   bins.get(key).cells.push(seat)
  }
  function clear(x,z,pad){
   const X=x+origin.x,Z=z+origin.z
   if(!wet(X,Z,3.2))return false
   const near=blocks(X,waterline-3.4,Z,19+pad,7.2)
   const deep=[-8,0,8].every(u=>[-15,-7,0,7].every(w=>
    wet(X+axis.x*u-axis.z*w,Z+axis.z*u+axis.x*w,3.4)))
   if(!near&&deep)return true
   for(const group of bins.values()){
    const occupied=near&&blocks(group.x+x,waterline-3.4,group.z+z,4.1+pad,7.2)
    if(!occupied&&deep)continue
    for(const b of group.cells){
     const X=b.x+x,Z=b.z+z
     if(!deep&&!wet(X,Z,waterline-b.y+.07)||occupied&&blocks(X,b.y,Z,Math.hypot(b.radius,pad),b.height))return false
    }
   }
   return true
  }
  const world=carrier.quaternion
  function path(points){
   const route=[V(),...points.map(p=>p.applyQuaternion(world)),delta]
   const total=route.reduce((d,p,i)=>i?d+p.distanceTo(route[i-1]):0,0)
   let passed=0
   const ends=[]
   for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i],d=a.distanceTo(b),steps=Math.ceil(d/1.2)
    ends.push(passed+d)
    for(let j=0;j<=steps;j++){
     const t=j/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
     if(occupiedBow(x,z,(passed+d*t)/total)||!clear(x,z,d/(2*steps)))return null
    }
    passed+=d
   }
   return {delay:Math.min(1.6,length/100),at(u,out){
    const d=u*total
    let i=0
    while(i<ends.length-1&&ends[i]<d)i++
    const start=ends[i-1]??0
    return out.lerpVectors(route[i],route[i+1],(d-start)/(ends[i]-start||1))
     .sub(delta).applyQuaternion(inverse)
   }}
  }
  const direct=path([])
  if(direct||directOnly)return direct
  // Cross the obstructed part in an adjacent lane and ease back into
  // the original slots. Bound the search and leave both ends untouched
  // if neither bank is clear.
  for(const width of [2.1,8,19,34])for(const sign of [-1,1]){
   const dx=local.z*width*sign/length,dz=-local.x*width*sign/length
   const lane=path([V(dx,0,dz),V(local.x+dx,0,local.z+dz)])||
    path([V(dx,0,dz),V(local.x*.45+dx,0,local.z*.45+dz)])
   if(lane)return lane
  }
  return null
 }
 const offset=V(),incoming=V()
 function travel(k,passage){
  if(passage)passage.at(ease(clamp(k)),offset)
  else offset.set(0,0,0)
  for(const g of groups){
   pose(g,1,0,offset)
   if(g.id==='keel')incoming.copy(mid).applyMatrix4(carrier.matrixWorld)
  }
 }
 // In the final, stationary layout a compact set of boxes from the real
 // rendered meshes is sufficient. Never rebuild a full triangle soup in a
 // display frame. Each box has its actual draft, including the folded feet.
 function guard(){
  carrier.updateWorldMatrix(true,true)
  const inv=carrier.matrixWorld.clone().invert(),bodies=[]
  for(const g of groups){
   let box=new T.Box3()
   for(const m of g.members){
    if(!m.node.visible)continue
    const b=envelope(T,m.node,inv)
    if(b.isEmpty())continue
    bodies.push(b);box.union(b)
   }
   g.final=box
  }
  const c=V(),q=V()
  const check=[[0,0,0,1.26],[0,-.8,0,.57],[0,.79,0,.58],[0,.16,-2.34,.77],...foilSweep]
  const test=(pos,yaw)=>{
   c.copy(pos).applyMatrix4(inv)
   let worst=0
   const a=yaw-carrier.rotation.y,ss=sin(a),cc=cos(a)
   for(const [x,y,z,r] of check){
    q.set(c.x+x*cc+z*ss,c.y+y,c.z+z*cc-x*ss)
    for(const b of bodies){
     if(b.min.x>q.x+r||b.max.x<q.x-r||b.min.z>q.z+r||b.max.z<q.z-r||
         b.min.y>q.y+r||b.max.y<q.y-r)continue
     worst=Math.max(worst,r-b.distanceToPoint(q))
    }
   }
   return worst
  }
  const ceiling=pos=>{
   c.copy(pos).applyMatrix4(inv)
   let y=Infinity
   for(const b of bodies){
    const dx=Math.max(0,b.min.x-c.x,c.x-b.max.x),dz=Math.max(0,b.min.z-c.z,c.z-b.max.z)
    if(dx*dx+dz*dz<4.72**2)y=Math.min(y,b.min.y)
   }
   return y+carrier.position.y-1.96
  }
  return {test,ceiling}
 }
 return {groups,depart,travel,guard,room,tow,incoming}
}
