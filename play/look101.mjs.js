// Integrate finite, constant-rate strokes in render seconds. Only input
// deltas are stored; no absolute bearing can pull a moving helm back.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
function axis(span,speed){
 const active=[]
 let fresh=0,left=0,due=0
 function clear(){active.length=0;fresh=left=due=0}
 function push(by){
  if(!by||!Number.isFinite(by))return
  if(fresh*by<0){
   // Opposite movements in the same frame (e.g. two touch points)
   // have never been shown. Net them before deciding on a reversal.
   by+=fresh;left-=fresh;fresh=0
  }
  if(left*by<0){
   // Cancel the unshown part first. An exact out-and-back returns to
   // its starting bearing; a small reversal brakes instead of coasting.
   by=Math.sign(by)*Math.max(0,Math.abs(by)-Math.abs(left))
   clear()
  }
  const next=clamp(left+by,-speed*.12,speed*.12)
  fresh+=next-left;left=next
 }
 function step(dt,still){
  if(!left||!dt)return 0
  if(still){const x=left;clear();return x}
  // Coalesce all browser events received before this frame into a single
  // slice. Overlap consecutive slices instead of restarting an ease.
  if(fresh){
   active.push({rate:fresh/span,time:span});fresh=0
  }
  for(let i=active.length-1;i>=0;i--){
   const p=active[i],portion=Math.min(dt,p.time)
   due+=p.rate*portion;p.time-=portion
   if(p.time<1e-9)active.splice(i,1)
  }
  const x=clamp(due,-speed*dt,speed*dt)
  due-=x;left-=x
  if(Math.abs(left)<1e-10)clear()
  return x
 }
 return {clear,push,step,get left(){return left}}
}

export function linearLook(){
 const az=axis(.05,15),el=axis(.05,12),arm=axis(.08,25)
 let view=null
 function clear(){az.clear();el.clear();arm.clear();view=null}
 function bind(mode){if(view!==mode){clear();view=mode}}
 function rotate(mode,dx,dy,pitch){
  bind(mode)
  az.push(-dx*.005)
  if(dy){
   const aim=pitch+el.left
   el.push(clamp(aim+dy*.004,-.66,1.38)-aim)
  }
 }
 function wheel(mode,delta,zoom){
  bind(mode)
  // Preserve the wheel/pinch ratio at the endpoint, but interpolate
  // camera distance linearly. Walking and cabin arms already damp zoom.
  const aim=zoom+arm.left
  arm.push(clamp(aim*Math.exp(delta*.0016),.57,3.5)-aim)
 }
 const out={yaw:0,pitch:0,zoom:0}
 function step(mode,dt,still,horizontal=0,vertical=0){
  bind(mode)
  // A missed frame must not replay a whole gesture in one image.
  const tick=clamp(dt,0,.05),slice=Math.min(tick,1/30)
  out.yaw=az.step(slice,still)+horizontal*1.68*tick
  out.pitch=el.step(slice,still)+vertical*1.2*tick
  out.zoom=arm.step(slice,still)
  return out
 }
 return {rotate,wheel,step,clear}
}
