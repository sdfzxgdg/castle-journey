// The first steps go through the same terrain, collision and gait as manual walking.
// Never infer a stamp or a recruit from position or from time spent in this sequence.
export function firstMorning(flag,friend,castle,still){
 const card=document.getElementById('morning125'),go=document.getElementById('begin125')
 const direction=Math.atan2(castle.x-flag.x,castle.z-flag.z)
 const point=d=>({x:flag.x-d*Math.sin(direction),z:flag.z-d*Math.cos(direction),yaw:direction,greeting:true})
 const approached=new Set()
 let walking=0,braking=false
 const gap=p=>Math.hypot(p.x-flag.x,p.z-flag.z)
 function stop(){
  walking=0
  document.body.removeAttribute('data-morning125')
 }
 function reset(){
  if(card.open)card.close()
  stop();braking=false;approached.clear()
 }
 function start(){
  document.body.dataset.morning125='reading'
  card.showModal();go.focus({preventScroll:true})
 }
 function begin(){
  if(!card.open)return
  card.close()
  if(still()||matchMedia('(prefers-reduced-motion: reduce)').matches)stop()
  else{walking=3.35;document.body.dataset.morning125='walking'}
 }
 go.onclick=begin
 card.oncancel=e=>{e.preventDefault();card.close();stop()}
 function target(stamp,met){
  return !stamp?{...flag,label:'第一面紅旗'}:!met?{...friend,label:friend.name}:null
 }
 function stride(input,p,dt,active,arrived){
  if(walking){
   walking-=dt
   if(!active||input.drive||input.strafe||input.hop||walking<=0||gap(p)<=6.1)stop()
   else return {...input,drive:1,footYaw:direction,travelYaw:direction,boost:false}
  }
  // Slow only the first approach. Releasing W, strafing or jumping restores
  // full control. A player can always turn around or walk past on a new press.
  if(!active||input.drive<=0||input.strafe||input.hop){braking=false;return input}
  if(arrived&&!approached.has(arrived)){approached.add(arrived);braking=arrived}
  if(braking===arrived&&arrived)return {...input,drive:0,boost:false}
  return input
 }
 return {start,reset,stop,target,stride,get walking(){return walking>0},get reading(){return card.open},
  spawn:()=>point(still()||matchMedia('(prefers-reduced-motion: reduce)').matches?5.96:9.75)}
}
