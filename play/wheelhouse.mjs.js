import {pilotSash as sash} from './src/rig/loggia.mjs.js'
import {cabinEye52} from './cabin-comfort.mjs.js'
import {walking} from './cabin-plan.mjs.js'
import {fireside} from './fireside.mjs.js'
import {houseLife} from './cabin-life.mjs.js'
import {craft} from './cabin-craft.mjs.js'
import {cabinLight} from './cabin-light.mjs.js'
import {decks} from './cabin-decks.mjs.js'
import {pilothouse52} from './cabin-helm.mjs.js'
// The windows look directly into the same terrain and weather pass.
export function wheelhouse(T,env={}){
 const room=new T.Group()
 const scene=new T.Scene()
 scene.add(room);room.visible=false
 const daylight=cabinLight(T,room,env),life=houseLife(env)
 const kit=craft(T,room,{daylight:daylight.salon})
 let controls=null
 const point=new T.Vector3()
 function beam(x,y,z,w,h,d,color,roll=0){
  kit.box(x,y,z,w,h,d,color,color===0x355051?'iron':'oak',0,0,roll)
 }
 beam(0,-.082,0,5.411,.079,4.47,0x382118)
 for(let i=0;i<18;i++){
  const x=(i-8.5)*.3
  beam(x,0,0,.297,.11,4.45,[0x99613e,0x845035,0x75452c,0x8a5837][i%4])
  beam(x,3,0,.30,.1,4.45,0x613323)
 }
 for(const s of [-1,1]){
  for(const [y,h] of [[.48,.94],[2.82,.42]]){
   if(s>0)beam(0,y,2.17*s,5.4,h,.16,0x67402b)
   beam(2.62*s,y,0,.16,h,4.4,0x774c34)
  }
  for(const y of [.97,2.59]){
   if(s>0)beam(0,y,2.17*s,5.4,.1,.27,0xc08752)
   beam(2.62*s,y,0,.27,.1,4.4,0xb87e40)
  }
  for(const x of [-sash.jamb,-sash.post,sash.post,sash.jamb]){
   beam(x,1.57,2.17*s,.13,3,.23,0x452b25)
   for(const y of [1.13,2.47])beam(x,y,2.17*s,.144,.081,.244,0xba8845)
  }
  for(const z of [-.95,.95])beam(2.6*s,1.53,z,.22,3,.12,0x47271e)
  beam(0,2.87,s,5.4,.22,.199,0x46291d)
 }
 // The outer four lights share these stops. The centre seam ends at
 // the high transom, leaving the pilot's eye line free.
 for(const s of [-1,1]){
  const q=s*(sash.jamb+sash.post)/2
  beam(q,1.851,sash.z,sash.jamb-sash.post,.045,.056,0x794a35)
  beam(q,sash.middle,sash.z,.038,sash.high-sash.low,.057,0x794a35)
  beam(q,sash.middle,sash.z-.031,.011,sash.high-sash.low,.009,0xc79b57)
 }
 beam(0,sash.transom,sash.z,2*sash.jamb,.043,.062,0x67351f)
 beam(0,sash.transom+.01,sash.z-.034,2*sash.jamb,.012,.009,0xba894c)
 beam(0,(sash.high+sash.transom)/2,sash.z,.047,sash.high-sash.transom,.064,0x663622)
 for(const x of [-2,-1,0,1,2]){

  beam(x,.46,2.07,.057,.82,.04,0x472719)
 }
 for(const s of [-1,1]){
  for(let i=0;i<7;i++)beam(s*2.51,.46,.56*i-1.65,.04,.81,.053,0x41271b)
  beam(s*.78,2.74,2.03,1.43,.033,.056,0xc38d4b)
 }
 kit.bake()
 const feet=walking(env.companion,env.occupants)
 let hearth=null,deckView=null
 function act(){
  const p=feet.read()
  if(p.zone==='壁爐'){
   hearth?.stoke()
   return hearth?.mood==='瞇眼'?'爐心火瞇起眼，嫌你添得太勤了':'爐心火挑眉，火苗跟著竄了起來'
  }
  return life.act(p)
 }
 // Build static fittings in independent slices. Enter can finish any
 // missing slices immediately, without duplicating them or resetting life.
 function prepare(){
  if(!controls){controls=pilothouse52(T,room,daylight.salon);return false}
  if(!hearth){hearth=fireside(T,room,daylight,life);return false}
  if(!deckView){deckView=decks(T,room,daylight,life);return false}
  room.userData.bindGallery90?.()
  return true
 }
 return {room,scene,prepare,enter(back=false){
   while(!prepare()){}
   life.lower();feet.reset(back);controls.reset()
  },turn(i,fifth){hearth?.turn(i,fifth)},stoke(){hearth.stoke()},
  act,hint:()=>life.hint(feet.read()),save:life.save,load:life.load,
  zoom(){const k=Math.min(1,Math.max(0,(100*life.s.focus-33)/67));return 47*k*k*(3-2*k)},
  cancelSleep103(){if(life.s.sleep103)life.lower()},
  walk(dt,az,u,v){if(!life.s.sleep103)feet.step(dt,az,u,v);life.update(dt,Math.abs(u)+Math.abs(v)>.025)},view(camera,s,yaw,pitch,t,dt){
   const p=feet.read(),{x,y,z}=p,eye=cabinEye52(p,life.s,env.still?.())
   p.eye=eye
   room.position.set(s.x,s.y+4.3,s.z);room.rotation.y=s.yaw
   const az=yaw-s.yaw
   life.play(dt,t,p,az)
   const day=daylight.setSun(p,life.s)
   controls.update(s,dt,eye,day,env.still?.())
   hearth.animate(t,dt,x,z,y)
   deckView(t,dt,p,s,camera,az,pitch)
   const stairBob=!env.still?.()&&p.level*x>2.67&&z> -2.12&&z<1.935?.009*Math.sin((z+2.12)*26.34):0
   camera.position.set(eye.x,eye.y+eye.bob+stairBob,eye.z).applyQuaternion(room.quaternion).add(room.position)
   if(eye.look){
    const a=eye.az-az
    yaw+=Math.atan2(Math.sin(a),Math.cos(a))*eye.look
    pitch+=(eye.pitch-pitch)*eye.look
   }
   camera.lookAt(point.set(Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).add(camera.position))
   if(eye.roll)camera.rotateZ(eye.roll)
  },read:()=>({...feet.read(),sleeping103:!!life.s.sleep103,blink103:life.s.sleep103?.blink??0,
    approach103:life.s.sleep103?.blend,sleepPhase103:life.s.sleep103?.phase,seat:life.s.seat,settled:life.s.weight,secondsSeated:life.s.inSeat,mealPose:life.s.eat,scope:life.s.scope,focus:life.s.focus,curtain:life.s.drawn,heat:hearth?.heat||0,mood:hearth?.mood,house:life.save()})}
}
