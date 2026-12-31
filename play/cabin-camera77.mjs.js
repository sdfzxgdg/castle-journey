// Hold the actor and the sweep in the ship's local frame. Only transform
// the resulting lens once, before the real view out of the hull is paired.
import {walkingCamera} from './walk-camera.mjs.js'
import {stair,elevation,walkable,deckHeight} from './cabin-plan.mjs.js'
const {min,max,sin,cos}=Math
const sat=x=>max(0,min(1,x))
export function cabinFooting(x,z,level){
 const h=.055
 // Thin finishes only offset the sole. Keep the eye on the level deck.
 if(level===1&&x<2.67){
  const a=Math.abs
  let sole=.057
  if(a(x+2.06)<1.252&&a(z+3.5)<1.546)sole=.0855
  if(a(x-.302)<.651&&a(z+6.92)<1.015)sole=a(x-.302)<.565&&a(z+6.92)<.936?.082:.074
  if(a(x-.862)<.60&&a(z+3.523)<2.478)sole=a(x-.862)<.426&&a(z+3.523)<2.29?.083:.072
  return deckHeight(level)+sole
 }
 if(!level||x*level<2.67)return deckHeight(level)+h
 if(z<=stair.start||z>=stair.end)return elevation(x,z,level)+h
 const i=Math.floor((z-stair.start)*stair.count/(stair.end-stair.start))
 return h+(i+(level>0?1:0))*deckHeight(level)/stair.count+.006
}
export function roomView(T,bridge){
 const room=bridge.room,arm=walkingCamera(T),target=new T.Vector3()
 // Keep the incoming camera relative to the actual room, including during
 // navigation. Reverse this blend as the traveller steps off the bed.
 const from=new T.Vector3(),rotation=new T.Quaternion(),inverse=new T.Quaternion()
 let recent=false,wasThird=false
 const foot=new T.Vector3(),eye=new T.Vector3()
 let level=0,first=false,locked=false,live=false
 const floor=(x,z)=>elevation(x,z,level)+.055
 const support=(x,z)=>({y:cabinFooting(x,z,level)})
 const body={stage:'foot',foot,eye,localFloor:support,s:{profile:'cabin'}}
 function update(p){
  level=p.level
  foot.set(p.x,p.y+.055,p.z)
  eye.set(p.x,p.y+1.017,p.z)
  return body
 }
 const opt={shop:true,porch:0,near:true,side:.171,floor,
  localBlock(x,y,z){
   const gap=y-floor(x,z)
   // Keep a short arm clear of the door headers, diagonal braces and
   // machinery ducts. An open observation platform has no ceiling.
   const outside=!level&&x>3.51&&z< -3.12
   if(gap<.197||gap>(outside?2.55:1.89))return true
   // The ramp gives a smooth eye height but the wooden nose of a tread
   // sits higher. Check the leading edge with the width of the lens.
   if(level*x>2.67&&z>stair.start-.1&&z<stair.end+.1&&
     y<cabinFooting(x,z+.082*level,level)+.137)return true
   // Both stair signs hang from the tread-zero lintel, at an absolute
   // height on the main deck. It can be below the eye on the next flight.
   if(Math.abs(Math.abs(x)-stair.x)<.87&&z>stair.start-.346&&z<stair.start+.174){
    if(y>2.273&&y<3.076)return true
    if(y>2.037&&y<=2.273&&Math.abs(Math.abs(x)-stair.x)>.223)return true
   }
   // Walkable has built-in shoulder clearance. Subtract a little less
   // against low, open tables, but never cross a rail, wall or a riser.
   if(walkable(x,z,level))return false
   return !(level===0&&gap>1.18&&x< -1&&x> -2.65&&z< -3.31&&z> -6.08)
  }}
 function view(dt,camera,az,el,p,traveler,through=false,portrait=null){
  locked=!!(p.seat||p.settled>.008||p.scope||p.focus>.008)
  if(locked){
   if(p.sleeping103&&recent){
    const k=1-p.approach103
    camera.position.lerp(target.copy(from).applyQuaternion(room.quaternion).add(room.position),k)
    camera.quaternion.slerp(inverse.multiplyQuaternions(room.quaternion,rotation),k)
    traveler.visible=wasThird&&k>.56
   }else{arm.reset();traveler.visible=false;recent=false}
   live=false;return false
  }
  update(p);live=true
  // A horizontal shot across a step can only see a rucksack. Use the
  // slope and centreline to compose the *initial* portrait, then release
  // both axes to the player. Preserve the same conservative arm sweep.
  const stairs=level&&p.x*level>2.67&&p.z>stair.start-.29&&p.z<stair.end+.388
  if(stairs&&portrait?.entering&&portrait.align){
   const up=cos(az)<=0?1:-1
   const ahead=up>0?2.564-p.z:p.z+2.42
   const dz=ahead<1.046?-up:up
   const step=min(1.855,dz>0?2.529-p.z:p.z+2.422)
   if(step>.81){
    const dx=(stair.x*level-p.x)*.93
    const next=Math.atan2(-dx,-dz*step)
    const run=Math.hypot(dx,step)
    const rise=floor(p.x+dx,p.z+step*dz)-foot.y
    el=max(-.647,min(.813,Math.atan2(rise+.116,run)))
    portrait.align(Math.atan2(sin(next-az),cos(next-az)),el)
    az=next
   }
  }
  const third=!through&&(!first||!!portrait)&&arm.update(dt,camera,target,foot,body,az,el,portrait?{...opt,portrait,stairs}:opt)
  if(third&&portrait?.entering)portrait.fit?.(arm.state().length)
  traveler.visible=third
  if(!third){
   // Keep the eye at the helm sight line while looking through a sash.
   // Lower it toward the child's own hands only as the gaze drops.
   const u=sat((el-.25)/.85),near=p.zone==='駕駛室'||p.zone==='觀景台'
   camera.position.copy(eye)
   if(near)camera.position.y+=.593*(1-u*u*(3-2*u))
   target.set(sin(az)*cos(el),-sin(el),cos(az)*cos(el)).add(camera.position)
  }
  from.copy(camera.position);wasThird=third;recent=true
  for(const v of [target,camera.position])v.applyQuaternion(room.quaternion).add(room.position)
  camera.lookAt(target)
  rotation.multiplyQuaternions(inverse.copy(room.quaternion).invert(),camera.quaternion)
  return !third
 }
 return {support,body,view,update,get first(){return first},get live(){return live},
  toggle(){if(!locked){first=!first;arm.reset()}},
  wheel(delta){if(!first&&!locked)arm.wheel(delta)},
  state:()=>({...arm.state(),first,locked,live}),reset(){arm.reset();live=locked=recent=false}}
}
