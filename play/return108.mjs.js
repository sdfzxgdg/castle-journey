// Called only for fresh key-down edges. Holding either half of the chord
// cannot restart a route after steering until the other half is pressed.
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','KeyX','Space'])
export function vehicleKey(code,keys,pad={},active=false){
 if(active)return code==='KeyQ'||movement.has(code)?'manual':''
 if(code!=='KeyQ'&&code!=='KeyW')return ''
 if(code==='KeyQ'?!keys.has('KeyW')&&!(pad.drive>.4):!keys.has('KeyQ'))return ''
 if(['KeyA','KeyD','KeyS','KeyX','Space','KeyC'].some(k=>keys.has(k))||Math.abs(pad.strafe||0)>.12)return ''
 return 'start'
}
export function nearBow(fish){
 const p=fish.position,b=fish.helmData().port
 return Math.hypot(p.x-b.x,p.z-b.z)<3.9&&Math.abs(p.y-b.y)<.64
}
// A survey leg starts at the bow. Further presses away from the berth
// take the rider home unless the player explicitly selected a side trip.
export function towardBow(fish,east,charted){
 return !east.touring&&!east.selected&&(!charted||!nearBow(fish))
}
// Outside a surveyed dive, remember the safe path actually travelled,
// including vertical legs. Generate helm input only. The fish still owns
// the fin response, physical sweep, collision veto and voluntary E latch.
const clamp=n=>Math.max(-1,Math.min(1,n))
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const point=({x,y,z})=>({x,y,z})
export function seaTrail(){
 let track=[],stop=0,last=null
 function reset(){track=[];stop=0;last=null}
 function sample(fish,back){
  const p=fish.position
  if(!track.length)track.push(point(fish.helmData().port))
  if(!back){
   stop=0;last=null
   if(gap(track.at(-1),p)>1.65){
    if(track.length>1&&gap(track.at(-2),p)<1.5)track.pop()
    else if(track.length<8192)track.push(point(p))
   }
  }
 }
 function steer(fish,dt){
  const p=fish.position,{port,yaw,dy,turn,speed,homeYaw,aligning}=fish.helmData()
  if(aligning)return null
  if(!last||gap(last,p)>.33){last=point(p);stop=0}
  else if((stop+=dt)>6)return null
  while(track.length>1&&gap(track.at(-1),p)<3.6)track.pop()
  const target=track.at(-1)||port
  const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz),height=target.y-p.y
  const end=track.length<=1,close=d<(end?1.6:1)
  const a=(close?(end?homeYaw:yaw):Math.atan2(dx,dz))-yaw
  const error=Math.atan2(Math.sin(a),Math.cos(a))
  const desired=close?0:Math.min(3.4,d*(end?.4:.94))*Math.max(0,clamp((1.23-Math.abs(error))/.68))*Math.max(0,clamp((5-Math.abs(height))/.9))
  const drive=clamp((desired-speed)*.97+desired*(.27+.061*desired)/2.8)
  const rise=clamp(height*.66-dy*.54)
  return {drive,strafe:clamp(-1.94*error+.92*turn),rise,boost:false,yaw,pitch:.1,
   arrived:end&&close&&Math.abs(speed)<.22&&Math.abs(height)<.41&&Math.abs(dy)<.54}
 }
 return {sample,steer,reset}
}
