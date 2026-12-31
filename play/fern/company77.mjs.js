import {sparkle125} from '../sparkle125.mjs.js'
import {inKitchen} from '../cape.mjs.js'
import {walkable} from '../cabin-plan.mjs.js'
import {duties102,work102} from './duties102.mjs.js'
import {endConversation} from '../travelers90.mjs.js'
import {walker96} from './beside96.mjs.js'
import {pairSteps101,pairFeet101} from './pair-step101.mjs.js'
import {looseFingers77} from './hand-pose77.mjs.js'
import {neckFacing} from './collar77.mjs.js'
import {skinHands77} from './hand-skin77.mjs.js'
import {conduct77,contacts77,greet77} from './gifts77-motion.mjs.js'
import {trayFingers77,trayFacing77} from './tray77.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {body,pose,bindUnit,unit,tiny,span,settle,mats} from './friends76.mjs.js'
import {friends,roster} from './roster77.mjs.js'
import {Motions} from './poses.mjs.js'
import {landscapeCollision} from '../atlas.mjs.js'
const {abs,atan2,min,max,hypot,sin,cos,exp}=Math
const B=bindUnit,K=Motions.size*B
const vector=()=>new T.Vector3()
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const wrap=a=>atan2(sin(a),cos(a))
const rot=(o,r)=>o.rotation.set(r[0],r[1],r[2],'XYZ')
const from=(o,r,x,y,z)=>{rot(o,r);o.position.set((x+(r[3]||0))/B,(y+(r[4]||0))/B,(z+(r[5]||0))/B)}
const release=a=>{
 a.root.removeFromParent()
 const shared=new Set(mats.values()),materials=new Set(),geo=new Set()
 a.root.traverse(o=>{
  if(o.isMesh&&o.geometry!==unit&&o.geometry!==tiny)geo.add(o.geometry)
  if(o.material&&!shared.has(o.material))materials.add(o.material)
 })
 for(const g of geo)g.dispose()
 // The argyle canvas is shared but each cape owns a separate CanvasTexture.
 // Preserve actual shared weave maps, independent of their pixel dimensions.
 const maps=new Set()
 for(const m of materials){if(m.map)maps.add(m.map);m.dispose()}
 for(const m of shared)if(m.map)maps.delete(m.map)
 for(const map of maps)map.dispose()
}
function make(id){
 const a=body(id)
 a.root.scale.setScalar(K);a.root.name='旅伴・'+friends[id-1].name
 a.right=a.arms.find(l=>l.s<0).palm
 a.cover=a.p.children.filter(o=>!a.arms.some(l=>l.upper===o))
 // Keep the existing tailored panels and sewn trim, with each traveller's
 // own cape, apron or sash. Exclude the face, hair, packs and hand props.
 a.clothes=new Set(a.cover.filter(o=>/^(Overcoat$|Coat • |Skirt • |Hem • |Wheat • |Silk sash • |Pilot belt • |Cape|Apron|Charcoal cape|Blanket stitch • |Ochre shawl|Sash knot|Turned fold|Folded binding|Turned edge|Under cape|Hem lining|Acorn)/.test(o.name)))
 a.restore=[]
 // The preview uses full self-shadowing in a studio. In the world the large
 // silhouette casts shadows, individual hair filaments receive the light.
 a.root.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=!!(o.geometry.attributes.position.count>610&&!o.material.transparent)
  o.receiveShadow=true
 })
 return a
}
function uncover(a){
 a.neckline?.hide()
 for(const [o,v] of a.restore)o.visible=v
 a.restore.length=0
}
function conceal(a,ride,carryLamp,wear){
 for(const o of a.cover){
  if(wear&&a.clothes.has(o))continue
  if(carryLamp&&o===a.pass[0].g)continue
  a.restore.push([o,o.visible]);o.visible=false
 }
 if(ride)for(const {leg} of a.legs){a.restore.push([leg,leg.visible]);leg.visible=false}
}
const shadow=()=>{
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-2,
  vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;void main(){float f=1.-smoothstep(0.,1.,dot(st,st));gl_FragColor=vec4(.045,.028,.036,.42*f*f);}'})
 const o=new T.Mesh(new T.PlaneGeometry(1.32,.97).rotateX(-Math.PI/2),mat)
 o.position.y=.018
 return o
}
export function company(scene){
 const team=roster(),pool=new Map(),host=new T.Group()
 host.name='旅伴・相遇';host.add(shadow())
 const shine=sparkle125(host,0,1.08,1.94,42)
 // A traveller can be greeted without joining. Keep this cosmetic state
 // separate from roster credits and omit it when no invitations are pending.
 const greeted=new Set()
 function greeted125(id){
  if(here?.id===id&&!team.has(id))greeted.add(id)
 }
 function save(){
  const data=team.save()
  if(greeted.size)data.greeted125=[...greeted]
  return data
 }
 let here=null,playing=-100,lastLook=0,clock=0,acting=-100,kind='',offstage=false,serial=0
 const p0=vector(),location=vector(),gaze=vector()
 const walker=walker96(),escort=new T.Group()
 const steps101=pairSteps101(),feet101=pairFeet101()
 const glance={eye:vector(),ray:vector(),last:-100,release:1}
 escort.name='並肩同行';escort.add(shadow());escort.visible=false
 let waiting=null,guest=null,replyAt=-100,where='',pace=0,posing=false
 let pending=null,reaction='',travelled=0,rested=false,quiet=0,lastFootTime=null
 function request(kind,t,delay=0){
  pending={kind,after:t+delay,expires:t+3.6}
 }
 function leaveSide(){
  steps101.reset();feet101.reset();lastFootTime=null;waiting=null
  if(guest)guest.pelvis.position.x=0
  guest?.root.removeFromParent();guest=null;escort.visible=false
  escort.removeFromParent();walker.reset();where='';replyAt=-100;pace=0;posing=false;glance.last=-100
  pending=null;reaction='';travelled=quiet=0;rested=false
  endConversation()
 }
 // A work station belongs to one recruited traveller. Models are shared by
 // the outdoor, playable and cabin roles, never copied between scenes.
 const aboard=new Map(),bases=new Map()
 let jobs=[],talking=0,until=-1
 function depart(id){
  const a=aboard.get(id)
  if(!a)return
  bases.get(id).removeFromParent()
  a.root.removeFromParent();a.root.visible=false
  aboard.delete(id)
 }
 function clearDeck(){
  for(const id of aboard.keys())depart(id)
  talking=0;until=-1
 }
 function rosterChanged(){
  jobs=duties102.filter(j=>team.has(j.id)&&j.id!==team.lead)
 }
 function neighbor(p){
  if(!p||p.seat)return null
  let nearest=null,d=1.65
  for(const j of jobs){
   if(!aboard.has(j.id)||abs(j.y-p.y)>.49||gap(j,p)>=d)continue
   let free=true
   for(let f=.16;f<.9;f+=.16){
    if(!walkable(p.x+(j.x-p.x)*f,p.z+(j.z-p.z)*f,j.level)){free=false;break}
   }
   if(free){nearest=j;d=gap(j,p)}
  }
  return nearest
 }
 function onDeck(room,p,t,dt){
  // Only adjacent decks are visible on stairs. Resolve the closest job
  // first so the helm is responsive on entry even with a full roster.
  let pending=null
  for(const j of jobs){
   if(abs(j.y-p.y)>2.33){depart(j.id);continue}
   if(!aboard.has(j.id)&&(!pending||gap(j,p)<gap(pending,p)))pending=j
  }
  if(pending){
   const j=pending,a=borrow(j.id)
   uncover(a);a.root.visible=true;a.atBerth=false
   let base=bases.get(j.id)
   if(!base){base=new T.Group();base.add(shadow());bases.set(j.id,base)}
   base.name=friends[j.id-1].name+'・'+j.job
   base.position.set(j.x,j.y,j.z);base.rotation.y=j.yaw
   for(const {s,leg,knee,foot,len} of a.legs){
    leg.position.set(s*.165,0,0);knee.position.set(0,-len,0);foot.position.set(0,-len,0)
   }
   a.root.position.set(0,0,0);a.root.rotation.set(0,0,0)
   base.add(a.root);room.add(base);aboard.set(j.id,a)
   a.dutyTick=-10
  }
  for(const j of jobs){
   const a=aboard.get(j.id)
   if(!a)continue
   const d=gap(j,p),elapsed=t-a.dutyTick
   if(elapsed>=0&&elapsed<(d>5?.095:d>2.85?.049:.016))continue
   a.dutyTick=t
   work102(a,j,t,min(.13,elapsed>0?elapsed:dt),d<1.65||talking===j.id&&t<until?p:false)
   // The first pose creates the hand surfaces. Bind those and the foot
   // shadow together with the late arrival, only once per boarding.
   if(j===pending)room.userData.bindResident109?.(bases.get(j.id))
  }
 }
 function boarded(){
  if(team.buddy){team.boarded();leaveSide()}
 }
 function page(seen){
  const data=team.page(seen)
  for(const f of data.friends)if(f.met&&f.id!==team.lead){
   const j=jobs.find(j=>j.id===f.id)
   if(j)f.duty=j.zone+' · '+j.job
  }
  return data
 }
 function accompany(id,home){
  if(!team.accompany(id,home))return false
  leaveSide();clearNPC();return true
 }
 function companion(p){
  if(!guest||!escort.visible||!p||gap(escort.position,p)>3.7||abs(escort.position.y-p.y)>1.4)return null
  return friends[team.buddy-1]
 }
 function beside(dt,t,p,walk,heading,room,at,signal,lens,frame){
  if(room){
   if(guest)leaveSide()
   onDeck(room,at,t,dt);return
  }
  if(aboard.size)clearDeck()
  const id=team.buddy
  const crossing=!!frame?.stair||walk&&steps101.leaving||steps101.inside(frame)
  const deer=frame?.mount?.id===22?frame.mount:null
  if(guest&&escort.visible&&frame?.plane&&!waiting)waiting=escort.position.clone()
  if(waiting&&(!frame||crossing||!frame.plane&&(!walk||gap(waiting,p)<8)))waiting=null
  const mode=walk||crossing||deer||waiting?'road':'' 
  if(!id||!mode){if(guest)leaveSide();return}
  if(!guest||guest!==pool.get(id)||where!==mode){
   leaveSide();guest=borrow(id);uncover(guest);where=mode
   // The same actor may have previously borrowed the lead rig dimensions.
   for(const {s,leg,knee,foot,len} of guest.legs){
    leg.position.set(s*.165,0,0);knee.position.set(0,-len,0);foot.position.set(0,-len,0)
   }
   escort.add(guest.root);scene.add(escort)
  }
  const body=deer||p
  // Follow the leader's 60 Hz simulation clock. On a 40 Hz display the
  // leader alternates one and two physics ticks per frame. Clipping both
  // to render seconds makes a running companion fall farther behind.
  if(frame&&lastFootTime!==null&&t>=lastFootTime){
   if(t===lastFootTime&&!signal&&!lens)return
   dt=min(.12,t-lastFootTime)
  }
  lastFootTime=frame?t:null
  // Keep the passenger at the boarding spot until the returning pilot is
  // nearby. A faraway landing must not abduct them or pan the camera back.
  const q=waiting?{...waiting,walk:0,run:0,phase:0,look:escort.rotation.y}:crossing?steps101.step(frame,p,escort.visible?escort.position:null,dt):walker.next(body,heading,dt,here,frame)
  if(q?.landed)walker.reset(q)
  const together=escort.visible
  escort.visible=guest.root.visible=!!q
  if(!q){feet101.reset();pending=null;reaction='';quiet=0;posing=false;glance.last=-100;return}
  escort.children[0].visible=!q.stair
  if(crossing){pending=null;reaction='';signal='';lens=null}
  // Only distance walked together counts. Do not mistake a regroup, a
  // deck change or the initial turn towards the player for an outing.
  if(!room&&!crossing&&!rested&&together&&q.walk>.02){
   const step=gap(escort.position,q)
   if(step<1)travelled+=step
  }
  escort.position.set(q.x,q.y,q.z)
  const ready=!!lens&&!room&&q.walk<.14&&gap(q,body)<2.3
  const facing=lens&&gap(q,body)<2.3?atan2(lens.x-q.x,lens.z-q.z):q.look
  if(!together||q.stair)escort.rotation.y=facing
  else{
   const dy=wrap(facing-escort.rotation.y),limit=dt*(q.approach?8.4:7.6)
   escort.rotation.y+=max(-limit,min(limit,dy*(1-exp(-dt*(lens?15:q.walk>.12?24:9)))))
  }
  if(!lens){
   if(pending?.kind==='photo')pending=null
   if(reaction==='photo')reaction=''
  }
  if(ready&&!posing)request('photo',t,.12)
  posing=ready
  const a=guest
  pace=q.walk
  if(signal==='wave'||signal==='photo'&&!posing)request(signal,t,.28)
  // Start the clock only once the feet have settled. Walking cancels a
  // started gesture, so the next pause never resumes half a performance.
  const stopped=q.walk<.14&&!waiting&&!deer
  quiet=stopped?quiet+min(.1,dt):0
  if(!stopped||t-replyAt>=span[1])reaction=''
  if(pending&&t>pending.expires)pending=null
  if(pending&&stopped&&t>=pending.after){
   // A conversation or portrait already used this pause. Do not repeat
   // the same signature the instant the response ends.
   reaction=pending.kind;replyAt=t;pending=null;travelled=0
  }
  // One quiet, character-specific observation on the first real rest.
  // No notifications, quest progress, extra key or stored timer.
  if(!room&&!crossing&&!rested&&!lens&&!pending&&!reaction&&travelled>=8&&quiet>.68&&
     gap(q,body)<2.45&&(!here||gap(body,here)>5)){
   rested=true;reaction='rest';replyAt=t
  }
  const age=t-replyAt,answer=!!reaction
  // The physical steps have low stringers. Use the same low arm swing
  // as the lead instead of the studio clip for a vertical ladder.
  const action=q.stair?2:answer?1:q.walk>.02?(q.run>.48?3:2):0
  a.atBerth=false
  for(const arm of a.arms){arm.el.position.set(0,-.451,0);arm.palm.position.set(0,-.406,0)}
  // The finder lends an eye position only for an outdoor paired portrait.
  // Follow a hand orbit with a short lag, then let go of the last point.
  if(!ready&&reaction!=='photo')glance.last=-100
  else if(ready&&Number.isFinite(lens.y)){
   if(t-glance.last>.24)glance.eye.copy(lens)
   else glance.eye.lerp(lens,1-exp(-15*dt))
   glance.last=t
  }
  glance.release=(t-glance.last)/.24;glance.selfie=ready
  a.pelvis.position.x=0
  pose(a,action,answer?age:(t+.41*id)%span[action],0,action>=2?q:null,glance.release<1?glance:null)
  if(action>=2){
   feet101.apply(a,q,escort.rotation.y)
   settle(a,q.walk,0,0,q.phase)
  }else feet101.reset()
  a.stow?.(!!q.stair)
  if(a.trayFold77)trayFacing77(a,false)
  skinHands77(a)
  a.root.rotation.set(0,0,0)
  a.root.position.set(0,0,0)
 }
 const borrow=id=>{
  let a=pool.get(id)
  if(!a){a=make(id);pool.set(id,a)}
  if(pool.size>3){
   for(const [i,r] of pool)if(i!==id&&i!==team.lead&&i!==here?.id&&i!==team.buddy&&!team.has(i)){
    release(r);pool.delete(i);break
   }
  }
  return a
 }
 function clearNPC(){
  if(here){
   const a=pool.get(here.id)
   if(a?.root.parent===host)a.root.removeFromParent()
   here=null;host.removeFromParent();host.visible=false;playing=-100
  }
 }
 // Lend the existing resident rigs to the viewfinder, never create a second party.
 const places=new Map()
 function portrait112(room,p,camera,t){
  if(!room){
   for(const {base,a} of places.values())if(base.parent){
    base.removeFromParent()
    if(a.root.parent===base){a.root.removeFromParent();a.root.visible=false}
   }
   return
  }
  for(const {id} of friends){
   let seat=places.get(id)
   if(!seat){
    const base=new T.Group();base.add(shadow())
    places.set(id,seat={base})
   }
   const {base}=seat
   if(!base.parent){
    const a=seat.a=borrow(id)
    uncover(a);a.root.visible=true;a.atBerth=false
    for(const {s,leg,knee,foot,len} of a.legs){
     leg.position.set(s*.165,0,0);knee.position.set(0,-len,0);foot.position.set(0,-len,0)
    }
    for(const arm of a.arms){arm.el.position.set(0,-.451,0);arm.palm.position.set(0,-.406,0)}
    a.root.position.set(0,0,0);a.root.rotation.set(0,0,0)
    base.add(a.root);room.add(base)
   }
   const a=seat.a,lane=id<=4?(id<=2?id:id-5):id-7.5
   base.position.set(p.x+(id>4?1.48:0)-lane*lane*.047,p.y,p.z+lane*1.32)
   base.rotation.y=atan2(camera.position.x-base.position.x,camera.position.z-base.position.z)
   pose(a,0,(t+.315*id)%span[0])
   a.stow?.(false)
   if(a.trayFold77)trayFacing77(a,false)
   skinHands77(a)
  }
 }
 function resetModels(){
  portrait112(null)
  clearDeck();clearNPC();leaveSide();acting=-100;lastLook=0;kind=''
  for(const a of pool.values()){uncover(a);a.root.visible=false;a.root.removeFromParent()}
 }
 function restore(q){
  resetModels();team.restore(q);rosterChanged()
  greeted.clear()
  if(q?.v===1&&Array.isArray(q.met)&&q.met.length<=friends.length&&Array.isArray(q.greeted125)){
   for(const id of q.greeted125.slice(0,friends.length)){
    if(Number.isInteger(id)&&id>0&&id<=friends.length&&!team.has(id))greeted.add(id)
   }
  }
 }
 function atOwnStation118(p){
  const j=team.lead&&duties102.find(job=>job.id===team.lead)
  return j&&abs(j.y-p.y)<.72&&gap(j,p)<j.radius
 }
 function select(id,home,inCabin=false){
  const previous=team.lead
  if(!team.select(id,home))return false
  if(inCabin){
   // Reassign the two shared actors only. A complete reset would make
   // bystanders blink out, because boarding loads one resident per frame.
   depart(id);talking=0;until=-1;acting=-100;lastLook=0;kind=''
   const a=previous&&pool.get(previous)
   if(a){uncover(a);a.root.visible=false;a.root.removeFromParent()}
  }else resetModels()
  rosterChanged()
  if(id)borrow(id)
  return true
 }
 function nextTo(p,bath){
  if(!p||!here||!host.visible||here.id===team.lead||bath!==(here.id===4))return null
  if(here.id===7&&!inKitchen(p))return null
  const d=gap(p,host.position)
  if(d>3.36||abs(p.y-host.position.y)>.84)return null
  if(!bath)for(let i=.15;i<.91;i+=.15){
   const x=p.x+(here.x-p.x)*i,z=p.z+(here.z-p.z)*i
   if(landscapeCollision(x,p.y+.32,z,.117,.63))return null
  }
  return {...here,y:host.position.y,known:team.has(here.id)}
 }
 function meet(p,bath,t){
  const who=nextTo(p,bath)
  if(!who)return null
  const n=team.meet(who.id)
  if(!n)return null
  playing=t
  if(n.newFriend){
   greeted.delete(who.id)
   rosterChanged()
   const point=host.position.clone()
   leaveSide();clearNPC()
   if(!bath){
    guest=borrow(who.id);where='road';escort.add(guest.root);scene.add(escort)
    walker.reset(point);escort.rotation.y=lastLook;request('join',t)
   }
  }
  return {...n,who}
 }
 function contact(x,y,z,r,h){
  if(!here||!host.visible||here.id===4||r>.49||h>2.51)return false
  const p=host.position
  return y+h>p.y+.04&&y<p.y+1.21&&hypot(p.x-x,p.z-z)<r+.26
 }
 // Spawn the collision body before steering, even across long render frames.
 function populate(p,area,bath,walking){
  const near=walking&&p&&friends.find(a=>!team.has(a.id)&&bath===(a.id===4)&&gap(a,p)<(here===a?54:47)&&
     (bath||abs(a.y-p.y)<13))
  if(!near){clearNPC();return}
  const parent=bath?area.scene:scene
  if(here!==near||host.parent!==parent){
   clearNPC();here=near
   const a=borrow(near.id);uncover(a)
   host.add(a.root);a.root.visible=true
   a.root.position.set(0,0,0);a.root.rotation.set(0,0,0)
   host.position.set(near.x,bath?area.floor(near.x,near.z):near.y,near.z)
   lastLook=host.rotation.y=near.yaw
   parent.add(host);host.visible=true
  }
  return near
 }
 function step(dt,t,p,area,bath,walking,show=true,still=false){
  clock=t
  const lead=pool.get(team.lead)
  if(lead)lead.root.visible=false
  const near=populate(p,area,bath,walking)
  if(!near)return
  const a=pool.get(near.id)
  const d=gap(p,near),age=t-playing,watch=age<span[1]
  shine(d,t+near.id,still,show&&!greeted.has(near.id))
  const target=d<5.8?atan2(p.x-near.x,p.z-near.z):near.yaw
  lastLook+=wrap(target-lastLook)*(1-exp(-dt*3.81))
  host.rotation.y=lastLook
  if(d>15&&!watch&&Math.floor(t*10)===Math.floor((t-dt)*10)&&a.track)return
  a.atBerth=near.id===6
  for(const arm of a.arms){arm.el.position.set(0,-.451,0);arm.palm.position.set(0,-.406,0)}
  pose(a,watch?1:0,watch?age:(t+.265*near.id)%span[0])
  a.stow?.(false)
  if(a.trayFold77)trayFacing77(a,false)
  skinHands77(a)
  const diff=wrap(target-lastLook)
  a.head.rotation.y+=(a.lookFree77??1)*max(-.38,min(.38,diff*.53))
 }
 function signature(){
  if(!team.lead)return false
  acting=clock;serial++
  return true
 }
 // Use the game's solved hip and contacts instead of playing a preview
 // walking clip over the physical world. The face, hair, cuffs and props
 // keep the approved actor's timing, gaze and secondary motion.
 function attach(parent,b,z,q,ride,near,t,touch,tip,breakfast=false,cue,dt=0,pitch=0,still=false,camera=null){
  const id=team.lead,a=borrow(id),u=z.weight,age=clock-acting
  uncover(a)
  if(a.root.parent!==parent)parent.add(a.root)
  a.root.visible=true
  const occupied=!!(breakfast||q||ride||touch||z.air>.014||z.climb)
  const greeting=!occupied&&z.action>.0001&&z.mode==='wave'
  const busy=occupied||z.action>.012&&!greeting
  // Looking down at the lantern keeps both hands on the same real bail.
  // The travelling keeper is still used for a rung, reins or a tray.
  const carryLamp=id===4&&near&&!busy
  const goal=busy||(near&&!carryLamp)
  if(cue?.id===id){
   // P also calls signature() for the existing sound. Consume that call
   // once. A fresh Y, wave, climb or other priority pose always wins.
   if(!cue.bound){cue.bound=true;cue.serial=serial;acting=-100}
   if(busy||greeting||still||cue.serial!==serial||u>.45&&cue.elapsed>.24)cue.cancel=true
   cue.link=false
  }else cue=null
  // A key immediately after stopping may arrive during the last braking
  // step. Allow the visible gait to settle before beginning a gesture.
  if(goal||greeting||u>.16&&age>.4)acting=-100
  const special=clock-acting<span[1]&&age>=0
  const mode=special?1:u>.055?(z.run>.49?3:2):0
  const phase=z.phase,run=z.run*u
  // Do not carry last frame's rail or saddle arm lengths into the next grip.
  a.atBerth=false
  for(const arm of a.arms){arm.el.position.set(0,-.451,0);arm.palm.position.set(0,-.406,0)}
  pose(a,mode,special?age:t%span[mode],0,{phase,walk:u,run,occupied:goal||greeting||!!cue})
  a.root.position.set(0,0,0);a.root.rotation.set(0,0,0)
  from(a.pelvis,b.Body,0,.589,0)
  if(special)a.pelvis.position.y-=.02*sin(Math.PI*age/span[1])
  if(goal){
   rot(a.chest,b.Chest);rot(a.head,b.Head)
  }else{
   // When touching the glasses or cupping an ear the hand and face
   // already share an aim. Ease back into looking around on release.
   const gaze=a.lookFree77??1
   a.head.rotation.y+=b.Head[1]*.83*gaze;a.head.rotation.x+=b.Head[0]*.54*gaze
   a.chest.rotation.z+=b.Chest[2];a.chest.rotation.x+=b.Chest[0]*.42
  }
  for(const {s,leg,knee,foot} of a.legs){
   const k=s<0?'R':'L'
   from(leg,b['Thigh'+k],s*.071,0,0)
   from(knee,b['Shin'+k],s*.011,-.248,0)
   from(foot,b['Boot'+k],s*.012,-.248,0)
  }
  if(goal)for(const {s,upper,el,palm} of a.arms){
   const k=s<0?'R':'L'
   rot(upper,b['Arm'+k]);rot(el,b['Elbow'+k]);rot(palm,b['Hand'+k])
   el.position.set(s*.06/B,-.183/B,.018/B)
   palm.position.set(s*.036/B,-.168/B,.02/B)
  }
  if(breakfast)trayFingers77(a)
  else if(near&&!carryLamp&&!q&&!ride)looseFingers77(a,z,touch,true)
  a.stow?.(goal)
  if(greeting)greet77(a,z,near,t,pitch)
  if(cue&&!cue.cancel)conduct77(a,cue,dt,near,pitch,u)
  settle(a,u,0,special?1:0,phase)
  trayFacing77(a,breakfast)
  const wear=near&&!ride&&!breakfast&&pitch>.45
  if(near)conceal(a,ride,carryLamp,wear)
  if(wear){
   // The last row of tailoredCoat is the neckline with a duplicated UV seam.
   a.neckline??=neckFacing(T,a.p.getObjectByName('Overcoat'),33*81,80,.034)
   a.neckline.fit(parent,camera)
  }
  a.right.getWorldPosition(tip)
  // Keep the same palm and wrist with the enamel tray or a free hand.
  skinHands77(a)
  if(cue?.link)contacts77(a,cue,near)
  kind=cue?.link?'talent':special?'signature':mode===2?'walk':mode===3?'run':'quiet'
  offstage=near
  return a
 }
 function read(){
  const a=pool.get(team.lead)
  return {...team.save(),residents:jobs.map(j=>({...j,present:aboard.has(j.id)})),companion:guest&&escort.visible?{id:team.buddy,where,pace,reaction,heading:escort.rotation.y,onStairs:!escort.children[0].visible,position:escort.position.toArray()}:null,role:friends[team.lead-1]?.name||'綠披風',kind,here:here?.id,
    npc:here?host.position.toArray():null,active:a?.root.visible||false,near:!!offstage,
    hand:a?.right.getWorldPosition(p0).toArray(),feet:a?.legs.map(l=>l.foot.getWorldPosition(location).toArray()),
    chin:a?.head.getWorldPosition(gaze).toArray(),drawn:[...pool.values()].filter(q=>q.root.visible&&q.root.parent).map(q=>q.i)}
 }
 // The seated actor borrows only the original sleeve meshes and materials.
 // Keep transforms private so neither the companion's live grip nor the
 // resident in the world acquires a changed cuff when the action ends.
 function seatArm89(){
  if(!team.lead)return null
  const a=borrow(team.lead),arm=a.arms.find(r=>r.s<0)
  if(!arm.nearSkin)skinHands77(a)
  if(!arm.sleeve89){
   const upper=new T.Group(),lower=new T.Group()
   upper.name='Upper sleeve · seated';lower.name='Facing · seated'
   for(const src of [arm.cuffTop,arm.fore,arm.facing,arm.welt]){
    const view=new T.Mesh(src.geometry,src.material)
    view.name=src.name;view.receiveShadow=src.receiveShadow
    ;(src===arm.cuffTop?upper:lower).add(view)
   }
   upper.scale.setScalar(B);lower.scale.setScalar(B)
   arm.sleeve89={upper,lower}
  }
  return arm
 }
 function speaker109(id,cabin){
  if(cabin)return aboard.has(id)?bases.get(id)?.position:null
  if(here?.id===id&&host.visible)return host.position
  if(team.buddy===id&&escort.visible&&escort.parent)return escort.position
  return null
 }
 return {atOwnStation118,speaker109,portrait112,beside,companion,occupants:()=>jobs,neighbor,boarded,has:team.has,answer(id,t){talking=id;until=t+2},get fieldMate(){return escort.visible&&!waiting&&where==='road'?escort.position:null},respond:t=>request('talk',t),accompany,get buddy(){return team.buddy},seatArm89,attach,step,populate,restore,meet,select,save,greeted125,page,contact,signature,read,clearNPC,nextTo,get lead(){return team.lead}}
}
