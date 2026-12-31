// Exterior parking, in the hull frame. The pilot never advances. Solve from
// the certified standing pose, retaining all four shoe positions and attitudes.
export function kneel(T,rig){
 const {model,legs}=rig
 const origin=new T.Vector3(),rise=new T.Vector3(),ray=new T.Vector3(),bend=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 let feet=null
 return function apply(drop){
  if(!feet){
   origin.copy(model.position)
   feet=legs.map(l=>l.ankle.clone())
  }
  rise.set(0,drop,0).applyQuaternion(model.quaternion.clone().invert())
  model.position.copy(origin);model.position.y-=drop
  legs.forEach((l,i)=>{
   const {h,L,M,knee,ankle}=l
   ankle.copy(feet[i]).add(rise)
   ray.subVectors(ankle,h)
   const d=Math.max(.01,ray.length()),k=(L*L-M*M+d*d)/(2*d)
   ray.normalize();bend.copy(l.pole).addScaledVector(ray,-l.pole.dot(ray)).normalize()
   knee.copy(h).addScaledVector(ray,k).addScaledVector(bend,Math.sqrt(Math.max(0,L*L-k*k)))
   l.upper.aim(h,knee);l.lower.aim(knee,ankle)
   l.kneecap.position.copy(knee);l.shoe.position.copy(ankle)
   a.copy(h).lerp(knee,.415);a.z+=.098*l.z
   l.damper.update(a,b.copy(knee).lerp(ankle,.755))
  })
  if(!drop)feet=null
 }
}
const smooth=x=>x*x*(3-2*x)
export function restCycle(){
 let phase='ready',far=0,stroke=0,bend=0,peak=0
 const reset=()=>{phase='ready';far=stroke=bend=peak=0}
 function parked(){reset();phase='sitting';stroke=1}
 function tick(dt,d,clear,draw,lower,follow=false){
  if(dt<=0)return
  const maxStep=Math.min(dt,.06)
  // Leave a fully latched, standing hull. A command during the normal
  // rest cycle reverses the same joints from their current position.
  const walk=follow&&clear&&d>1.15
  if(walk)phase=bend>0?'rising':'stowing'
  if(phase==='ready'){
   far=clear&&d>2.75?far+maxStep:0
   if(far<.26)return
   phase='stowing';peak=d
  }
  peak=Math.max(d,peak)
  // A short outing can turn back early. A long one wakes at a run's
  // approach distance. Standing still or orbiting cannot repeatedly wake it.
  const coming=!clear||d<1.45||d<11.2&&peak-d>.28
  if(!walk&&coming&&phase!=='opening')phase=bend>0?'rising':'opening'
  if(phase==='stowing'||phase==='opening'){
   const sign=phase==='stowing'?1:-1
   stroke=Math.max(0,Math.min(1,stroke+maxStep*sign/(sign>0?1.55:1.14)))
   draw(smooth(stroke))
   if(stroke===1){phase='sitting';if(walk)return true}
   if(stroke===0)reset()
  }else if(phase==='sitting'||phase==='rising'){
   bend=Math.max(0,Math.min(1,bend+maxStep*(phase==='sitting'?1/.95:-1/.68)))
   lower(.86*smooth(bend)+.048*Math.sin(2*Math.PI*bend)**2*bend)
   if(bend===1)phase='rest'
   if(bend===0){phase='opening';if(walk)return true}
  }
 }
 return {tick,reset,parked,get phase(){return phase},get ready(){return phase==='ready'},get bend(){return bend}}
}
