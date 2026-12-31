import {processionAudio} from './src/march-audio117.mjs.js'
import {forestCalls} from './inhabitants/voices111.mjs.js'
// Story actions are explicit. Mechanics and Foley follow the last accepted
// simulation pose, never a timer that keeps walking when a key hits a wall.
import {pan,soundfield,unit} from './soundfield.mjs.js'
import {fieldMixer} from './src/field-mixer77.mjs.js'
import {fieldAction} from './src/field-actions77.mjs.js'
import {footMaterial,district} from './src/field-ground77.mjs.js'
import {personId} from './src/field-voices77.mjs.js'
const {abs,sin,min,max,hypot,floor,PI}=Math
const active=a=>a?.ctx&&(a.ctx.state==='running'||a.ctx.startRendering)&&a.destination
const near=(p,a)=>hypot(p.x-a.x,p.z-a.z)
// mini-bow-hatch publishes a one-substep fall. At low refresh a frame
// can miss it. Recover its station from the measured longitudinal offsets,
// in metres, only when the real edge was not available to the renderer.
const treadZ=[-.385,-.055,.267,.586,.918,1.258,1.594,1.930,2.193,2.630]
function hatchStep(h){
 const down=h.stage==='down',last=treadZ.length-1
 if(h.fall?.footfall)return down?h.fall.stepIndex:last-h.fall.stepIndex
 const u=unit(h.clock/(down?2.62:2.73)),k=u*u*(3-2*u)
 const z=treadZ[0]+(down?k:1-k)*(treadZ[last]-treadZ[0])
 let n=0
 while(n<last&&(down?z>=treadZ[n+1]-1e-8:z<=treadZ[last-n-1]+1e-8))n++
 return n
}
// Confirmation follows an accepted action, never a proximity check.
const feedback125={
 flag:'flag', meet:'friend', select:'friend', talk:'reply', hello:'reply', feed:'reply',
 read:'leaf', light116:'drop', seed116:'drop', observe:'drop', sonar:'drop',
 link:'peg', spool:'peg', gear116:'peg', beat100:'peg', slip100:'peg'
}
export function listening(get,confirm){
 let march,ctx,master,natural,low,buffer,mix,at=0,lastStep=0,once=0,lastZone='',heard=false
 let noises=[],contact=null,action=null,report=null,prev=null,listener=null,pending=null
 let detail=0,railTime=0,transportTime=0,weatherAt=0
 let seed=6541,feet=0,previousStroke=null,splashAt=0
 const count={shoe:0,landing:0,crow:0,oar:0,train:0,splash:0,join:0,stairs:0,climb:0,
  cabin:0,mount:0,flight:0,return:0,wild:0,door:0,flag:0,meet:0,signature:0,select:0,
  action:0,waterline:0,hatch:0,ambient:0,
  liftClose:0,liftStart:0,liftArrive:0,meal:0,tea:0,tag:0,linen:0,chime:0,swallow:0,release:0,recover:0}
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const forest=forestCalls((...args)=>mix.play(...args),rnd,pan)
 const stamps=new WeakSet(),recent=new Map()
 function start(a){
  if(ctx&&ctx!==a.ctx){silent();master.disconnect?.();natural.disconnect?.();low.disconnect?.()}
  ctx=a.ctx;master=ctx.createGain();master.gain.value=0;master.connect(a.destination)
  natural=ctx.createGain();natural.gain.value=0;natural.connect(a.nature||a.destination)
  low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=15800;low.Q.value=-.3;low.connect(natural)
  buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*4.49),ctx.sampleRate)
  const data=buffer.getChannelData(0)
  let v=31247
  for(let i=0;i<data.length;i++){v=(Math.imul(1664525,v)+1013904223)>>>0;data[i]=v/2147483648-1}
  const close=ctx.createBiquadFilter();close.type='lowpass';close.frequency.value=13800;close.connect(master)
  march=processionAudio(ctx,low)
  mix=fieldMixer(ctx,master,close,rnd,low)
 }
 function ambience(){
  for(const [freq,Q]of [[280,.91],[2100,.81],[4100,1.61],[89,1.04]]){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
   const lr=ctx.createStereoPanner?.()
   filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=Q
   gain.gain.value=0;src.buffer=buffer;src.loop=true
   src.connect(filter);filter.connect(gain)
   if(lr){gain.connect(lr);lr.connect(low)}else gain.connect(low)
   src.playbackRate.value=.861+noises.length*.096
   src.onended=()=>{src.disconnect?.();filter.disconnect?.();gain.disconnect?.();lr?.disconnect?.()}
   src.start(ctx.currentTime,noises.length*1.017)
   noises.push({src,pan:lr?.pan,gain:gain.gain,f:filter.frequency})
  }
 }
 // A completed main gangway vanishes on the very next physics tick. Keep
 // its last contact only until the next mix, even if two ticks shared a draw.
 let finalContact=null
 function finishPassage(q){
  if(q?.done&&q.footfall)finalContact=q
 }
 function silent(){
  finalContact=null
  if(master&&lastZone){
   master.gain.setTargetAtTime(0,ctx.currentTime,.014);natural.gain.setTargetAtTime(0,ctx.currentTime,.014)
   for(const {src} of noises)src.stop(ctx.currentTime+.062)
   noises=[];mix.silent();march.stop(true)
  }
  lastZone='';previousStroke=null;report=contact=action=prev=listener=pending=null
  forest.reset();birdsAfter=0;recent.clear();feet=splashAt=at=railTime=transportTime=weatherAt=lastStep=detail=0
 }
 function cue(kind,id=0,point=null){
  const a=get()
  if(!active(a))return false
  if(!lastZone||ctx!==a.ctx){
   // A selection in the travel book can precede the first unpaused frame.
   if(kind==='select')pending={kind,id,expiry:a.ctx.currentTime+1.5}
   return false
  }
  const t=ctx.currentTime,key=kind+'/'+id
  if(t-(recent.get(key)??-Infinity)<(kind==='flag'?1.1:kind==='feed'?2.2:.29))return false
  const local=point&&listener&&near(point,listener)<10
  const x=local?pan(point,listener,listener.ear):0
  // The windmill flag dispatches the same rigid glider as the flight rack.
  // Keep the release line and airflow, substitute a spring catch for wings.
  const play=kind==='flag'&&id===8
   ?(clip,gain,side,delay,rate)=>clip==='wing'?mix.play('latch',.188,side,delay,1.34):mix.play(clip,gain,side,delay,rate)
   :mix.play
  if(!fieldAction(play,kind,id,x,listener?.lead))return false
  a.duck?.();recent.set(key,t)
  if(recent.size>42)recent.delete(recent.keys().next().value)
  if(['flag','meet','signature','select'].includes(kind))count[kind]++
  count.action++;action={kind,id,pan:x}
  confirm?.(feedback125[kind]||'local')
  return true
 }
 function crow(o){
  const a=o.call
  if(!a||a.kind!=='crow'||o.site!==4||o.room||o.cabin||o.craft||!Number.isFinite(a.gain)||a.gain<=0)return
  const d=hypot(a.x-o.p.x,a.z-o.p.z,a.y-o.p.y)
  if(!(d<15.6)||stamps.has(a))return
  stamps.add(a)
  const variant=a.variant===1?1:0,p=pan(a,o.p,o.ear)
  if(mix.play('crow',.172*unit(a.gain)/(1+.024*d*d),p,0,1,0,'earth',variant,true)){
   count.crow++;contact={kind:'crow',pan:p,variant}
  }
 }
 function strike(o,kind,material,speed,side,landing=false,role=o.lead,amount=1){
  const wet=o.cabin||o.eaves||o.inn||o.shaft?0:unit(o.rain||0)
  if(!mix.contact(material,role,speed,side,landing,wet,amount))return
  count[kind]++
  if(landing&&kind==='shoe')count.landing++
  contact={kind:landing&&kind==='shoe'?'landing':kind,surface:material,pan:side*.146,
   role:kind==='mount'?role:personId(role),speed:speed||0,wet}
 }
 function personal(o,t,s,next){
  const a=o.heel,c=o.climb
  const walking=s.walker||!!o.room&&!!o.view&&!o.view.rail&&!o.ride&&!o.craft&&!o.mount
  next.walking=walking;next.heel=a?.n??0;next.air=!!o.airborne;next.climb=c?.progress??0
  if(!walking||!prev?.walking)return
  if(c){
   if(!prev.climb){
    mix.play('hand',.46,-.19);mix.play('gear',.31,.14,.063,1,personId(o.lead))
    count.climb++;contact={kind:'climb',role:personId(o.lead)}
   }
   if(prev.climb<.46&&c.progress>=.46)mix.play('grain',.31,.18,.012,.91)
   return
  }
  if(o.airborne){
   if(!prev.air)mix.play('gear',.33,.03,0,1.2,personId(o.lead))
   return
  }
  // Landing is authoritative even if the last running stride was close.
  if(!a||a.n===prev.heel||(!a.impact&&t<lastStep))return
  strike(o,'shoe',footMaterial(o),a.v,a.side||1,a.impact)
  lastStep=t+(o.fast?.105:.081)
 }
 function stairs(o,next){
  const q=o.passage,h=o.hatch,k=h?.stage
  const moving=k==='down'||k==='up',step=q?.stepIndex
  const stage=moving?k:q?(q.descending?'down':'up'):''
  next.stair=stage;next.small=moving
  if(stage){
   const n=step??hatchStep(h)
   next.step=n
   if((prev?.stair===stage&&n>prev.step)||(prev&&!prev.stair&&n===1)){
    // The small hatch slides an oak drawplate over the steel frame.
    const material=moving?(k==='down'&&n===treadZ.length-1?footMaterial(o):'wood'):
     q.done&&q.descending?footMaterial(o,q):q.stride?.weight>.12?'stairs':'wood'
    strike(o,'stairs',material,abs(q?.speed??1.3),n%2?1:-1,false,o.lead,stage==='down'?.97:.84)
   }
  }else if(prev?.small&&prev.step===treadZ.length-2&&
    (prev.stair==='down'&&k==='foot'||prev.stair==='up'&&k==='closing')){
   // On the terminal contact the solver changes stage and resets its
   // clock in the same tick. The departing boot is on real ground now.
   const surface=k==='foot'?footMaterial(o):'wood'
   strike(o,'stairs',surface,1.3,1,false,o.lead,k==='foot'?.97:.84)
  }
  next.hatch=k&&k!=='stowed'?k:o.stage
  if(!prev||prev.hatch===next.hatch)return
  if(next.hatch==='opening'||next.hatch==='closing'){
   mix.play('hinge',.52,.06,0,o.mini?1.08:.72);mix.play('chain',.26,-.19,.17,o.mini?1:.79)
   count.hatch++
  }else if(prev.hatch==='closing'||prev.hatch==='opening'){
   mix.play('latch',.41,.05,0,o.mini?1:.69)
  }
 }
 function home(o,next){
  next.door=o.door;next.preview=!!o.preview;next.outside=!!o.outside;next.cabin=!!o.cabin
  const f=o.cabin&&(typeof o.cabinFeet==='function'?o.cabinFeet():o.cabinFeet)
  if(f)next.bob=floor((f.bob||0)/PI)
  if(!prev)return
  if(f&&prev.cabin&&!next.preview&&!prev.preview&&next.bob>prev.bob&&next.bob-prev.bob<=2){
   const surface=footMaterial(o,f),runner=surface==='stairs'
   strike(o,'cabin',surface,runner?2.06*.788:2.06,next.bob%2?-1:1,false,o.lead,runner?.64:.86)
  }
  const turn=next.cabin&&prev.cabin&&o.door!==prev.door
  if(next.outside!==prev.outside){
   mix.play('hinge',.38,-.11,0,.97)
   mix.play('latch',.46,.23,.39,.79);count.door++
   if(!next.outside)count.return++
  }else if(turn){
   mix.play('hinge',.41,.07,0,1.47);count.door++
  }else if(next.preview!==prev.preview&&next.cabin){
   mix.play(next.preview?'rush':'latch',.27,.08,0,1.29);count.door++
  }
 }
 function riding(o,t,next){
  const q=o.mount
  next.mounted=q?.id||0;next.lift=!!(q?.lift>.005)
  if(next.mounted!==prev?.mounted){
   feet=0
   if(prev&&(q||prev.mounted)){
    mix.play('rope',.39,.12,0,1.18);mix.play('gear',.33,.04,.122,.89,personId(o.lead))
    if(q)mix.play(q.id===8?'birdmount':'deer',.21,-.1,.21)
   }
  }
  if(!q)return
  const deer=q.id===22,id=deer?11:12
  const legs=deer?q.rig?.m?.legs:q.rig?.legs
  const land=prev?.mounted===q.id&&prev.lift&&!next.lift
  if(land)strike(o,'mount',footMaterial(o),abs(q.v),1,true,id,.94)
  let mask=0
  for(let i=0;i<(legs?.length||0);i++){
   const l=legs[i],f=deer?l.print:l
   if(!f)continue
   if(f.up){mask|=1<<i;continue}
   // Keep jump legs silent, even if the leg solver continues cycling.
   if(!(feet&(1<<i))||next.lift||prev?.lift||land)continue
   const p={x:deer?f.x:l.wx,z:deer?f.z:l.wz,y:q.y}
   const side=deer?(l.d?.x>0?1:-1):l.side
   if(Number.isFinite(p.x+p.z))strike(o,'mount',footMaterial(o,p),abs(q.v),side,false,id,deer?.625:.86)
  }
  feet=mask
  if(t>transportTime&&!next.lift&&abs(q.v)>2.3){
   mix.play('rope',.14,.12,0,1.21);transportTime=t+.72+rnd()*.7
  }
 }
 function water(o,t,s,next){
  if(o.craft&&o.phase==='assemble'){
   // Adjacent hull panels often hit in the very same frame. Keep the
   // left and right edges of a broad splash, not a voice per panel.
   let first=1,last=-1,n=0
   for(const mark of o.splashes||[]){
    if(!mark.mesh?.visible||stamps.has(mark))continue
    stamps.add(mark)
    const p=pan(mark.mesh.position,o.p,o.ear)
    first=min(p,first);last=max(p,last);n++
   }
   if(n&&t>=splashAt){
    if(mix.play('splash',min(.42,.3+n*.009),first,0,.79+.24*rnd()))count.splash++
    if(n>1&&mix.play('splash',.247,last,.024,1.08+.19*rnd()))count.splash++
    splashAt=t+.161
   }
  }
  const old=prev?.phase
  next.phase=o.phase;next.submerged=s.depth>(prev?.submerged?.41:.83)
  if(old==='assemble'&&o.phase==='sailing'||old==='unbuild'&&o.phase==='aboard'){
   mix.play('latch',.53,.12,0,.61);mix.play('under',.33,-.24,.056,.82);count.join++
  }else if(prev&&old!==o.phase&&(o.phase==='assemble'||o.phase==='capture'||o.phase==='unbuild')){
   mix.play('chain',.34,-.32,0,.78);mix.play('hinge',.32,.28,.149,.83)
  }
  if(o.phase==='sailing'&&old==='sailing'&&prev.submerged!==next.submerged){
   mix.play(next.submerged?'under':'splash',.41,.03,0,.75);count.waterline++
  }
  if(o.ride?.skiff&&Number.isFinite(o.ride.stroke)){
   const index=floor((o.ride.stroke+.883)/(2*PI))
   if(previousStroke!==null&&index>previousStroke&&s.speed>.013){
    const u=.57+.47*s.speed
    mix.play('splash',.23*u,-.61,0,1.18);mix.play('splash',.24*u,.61,.024,1.32)
    mix.play('rope',.15,.19,.068,1.47);count.oar++
   }
   previousStroke=index
  }else previousStroke=null
  if((o.view?.rail?.state==='sailing'||o.ride?.railState==='ride')&&s.speed>.015&&t>railTime){
   const cable=o.ride?.lineName==='雪嶺升降機'
   mix.play(cable?'roll':'rails',cable?.21:.29,rnd()*.46-.23,0,cable?.76:.97)
   railTime=t+.21+.56*(1-s.speed);count.train++
  }
 }
 // Only listen to the passenger's lift. Calling an empty car, a walking
 // turn on the stairs, or reading a restored room must not play a trip.
 function innActions(q,t,next){
  if(!q)return
  next.gate92=q.phase;next.meal92=q.meal;next.tea92=q.tea;next.herbs92=q.herbs;next.east92=q.east
  if(prev?.gate92==null)return
  if(q.phase!==prev.gate92){
   if(q.phase==='close'&&mix.play('hinge',.163,-.06,0,1.12))count.liftClose++
   if(q.phase==='lift'&&mix.play('chain',.154,.09,0,.78))count.liftStart++
   if(q.phase==='open'&&mix.play('bell',.113,.054,0,1.79))count.liftArrive++
  }
  // Room counters include pressing E during the spoken response. Match
  // the prop's busy interval; do not re-arm or extend it on a second press.
  next.mealFree=prev.mealFree??0;next.teaFree=prev.teaFree??0
  if(q.phase||q.stair)return
  // Match the row of hanging objects as each one catches the wind.
  if(q.east>prev.east92){
   if(q.level===1&&mix.play('canvas',.101,-.19,0,1.06)){
    mix.play('canvas',.065,.21,.284,1.28);count.linen++
   }
   if(q.level===2&&mix.play('bell',.085,-.38,.052,2.32)){
    mix.play('bell',.062,.037,.325,2.68)
    mix.play('bell',.045,.339,.682,2.19);count.chime++
   }
   if(q.level===3&&mix.play('paper',.129,-.233,0,1.15)){
    mix.play('paper',.078,-.123,.644,.969);count.swallow++
   }
  }
  if(q.level===1&&q.meal>prev.meal92&&t>=next.mealFree){
   next.mealFree=t+7.7
   if(mix.play('hinge',.156,-.04,0,.858))count.meal++
  }
  if(q.level===2){
   next.pourAt=prev.pourAt
   if(q.tea>prev.tea92&&t>=next.teaFree){
    next.teaFree=t+10;next.pourAt=t+1.59
   }
   // The vessel first rises, then pours. Leaving before it tips cancels
   // the sound rather than queueing a delayed source in another room.
   if(next.pourAt!=null&&t>=next.pourAt){
    if(t-next.pourAt<.45&&mix.play('drop',.154,.062,0,1.23)){
     mix.play('under',.074,.062,.027,1.73)
     count.tea++
    }
    next.pourAt=null
   }
  }
  if(q.level===3){
   next.tagPending=q.herbs>prev.herbs92||prev.tagPending
   // Blend follows the very same simulation clock as the falling tag.
   if(next.tagPending&&q.blend>=1.307/4.2){
    if(q.blend<1.81/4.2&&mix.play('rattle',.164,-.074,0,1.29))count.tag++
    next.tagPending=false
   }
  }
 }
 function transit(o,t,s,next){
  const f=o.plane,m=o.broom||f||o.mount
  const mode=next.travel=f?(f.glide?'glider':'plane'):o.broom?'broom':o.mount?'mount':o.ride?.skiff?'skiff':
   o.ride?.railState?'rail':o.ride?'bus':o.view?.rail?'tram':''
  next.flight=f?.phase;next.back=!!m?.returning
  next.arrived=f?.phase==='dock'||f?.completed||o.broom?.phase==='leave'||o.mount?.phase==='home'
  if(!prev)return
  if(mode!==prev.travel){
   if(mode==='plane'||mode==='glider'||mode==='broom'){
    if(mode==='glider')mix.play('hand',.168,.04)
    else mix.play(mode==='broom'?'leaves':'latch',.41,.04)
    count.flight++
   }else if(mode==='skiff')mix.play('splash',.29,-.32)
   else if(mode==='rail'||mode==='tram')mix.play('hinge',.31,.25)
   else if(mode==='bus')mix.play('paws',.34,.22)
   if(prev.travel){
    if(prev.back&&prev.arrived)count.return++
    if(!mode&&prev.travel!=='mount')mix.play('hand',.31,-.17)
   }
  }
  if(next.back&&!prev.back&&mode!=='glider')mix.play(mode==='mount'?'rope':mode==='broom'?'leaves':'latch',.26,.16,0,1.24)
  if(f?.glide){
   // The only continuous voice is soundfield's speed-dependent airflow.
   if(next.flight!==prev.flight){
    if(f.phase==='launch'&&mix.play('latch',.215,-.048,0,1.34))count.release++
    if(f.phase==='dock'&&mix.play('latch',.264,.084,0,.862))count.recover++
    if(prev.flight)count.flight++
   }
   return
  }
  if(f&&prev.flight&&next.flight!==prev.flight){
   if(f.phase==='launch')mix.play(prev.flight==='water'?'splash':'roll',.41,-.21)
   else if(f.phase==='roll'||f.phase==='taxiIn'||f.phase==='dock'){
    mix.play(f.phase==='roll'?'splash':'roll',.46,-.12,0,.84)
    mix.play('latch',.24,.23,.16,.74)
   }
   count.flight++
  }
  if(t<transportTime)return
  if(mode==='bus'&&o.ride.busState==='ride'){
   mix.play('paws',.25,-.38);mix.play('paws',.27,.38,.135,1.15);transportTime=t+.349
  }else if(o.broom||f){
   // No periodic wind bursts or tyre strikes once the wheels lift.
   // Continuous slipstream is already scaled by speed in soundfield.
   const rolling=f&&(['water','taxiOut','taxiIn','roll'].includes(f.phase)||
    f.phase==='launch'&&f.id===1&&f.vy<.1)
   if(f&&!rolling)return
   if(s.speed>.055){
    const kind=rolling?(f.water?'splash':'roll'):'leaves'
    mix.play(kind,.11+.17*s.speed,unit(abs(m.bank||0))*Math.sign(m.bank||0)*.48,0,.91+.23*rnd())
   }
   transportTime=t+(rolling?.416:.79)+rnd()*.677
  }
 }
 let birdsAfter=0
 function wildlife(o,t,s){
  if(forest.tick(o,t,s)){count.wild++;birdsAfter=t+2.1}
 }
 // Distance and camera bearing of the local physical object, independent
 // of whether its stamp has been collected. Never emit the success signal.
 const detailVoices='leaves canvas chain grain rope surf shell leaves canvas rush chain rush surf canvas drop rush paper rope fire gull hinge under splash drop'.split(' ')
 let accentAt=0
 function nearbyDetail(o,s,t){
  if(t<accentAt||!o.landmarks||o.cabin||o.room||o.eaves||!o.walking&&!o.craft)return
  accentAt=t+.62
  const id=o.craft?21:district(o.p,o.site),a=o.landmarks[id]
  // These districts have surveyed sources below. Playing a second surf,
  // splash or rustle at the map pin would give a contradictory bearing.
  if(!a||s.woods||s.farm||s.pier||id===5||id===21)return
  const d=hypot(a.x-o.p.x,a.z-o.p.z,(a.y-o.p.y)*1.6)
  if(!(d<32)||s.shower>.76||o.night>.59&&id===19)return
  const k=detailVoices[id],power=.53+.47*unit(o.breeze??1),side=pan(a,o.p,o.ear??0)
  const gain=.21*power*(1-d/32)/(1+.003*d*d)
  if(mix.play(k,gain,side,0,.8+.33*rnd(),0,'earth',null,true))count.ambient++
  accentAt=t+(5.7+8.4*rnd())/power
 }
 function environment(o,t,s){
  nearbyDetail(o,s,t)
  const play=(kind,level,side=0,rate=1)=>{if(mix.play(kind,level,side,0,rate,0,'earth',null,true))count.ambient++}
  const flag=o.signal??0
  if(o.site===4&&flag<1.6)heard=false
  if(o.site===4&&!o.room&&!o.cabin&&!heard&&flag>=2&&flag<4){
   heard=true;play('horn',.29,.19,.925)
  }
  const bearing=(x,z)=>pan({x,z},o.p,o.ear??0)
  if(t>once){
   // Project a call from a crown or a field margin. Keep the same tree
   // on the opposite side of the listener when the camera turns.
   const side=s.farm?bearing(3634,4642):s.woods?o.p.x>6300?bearing(6442,2910):bearing(5981,2610):.73*(2*rnd()-1)
   if(s.birds&&!o.call&&t>=birdsAfter){
    if(s.green>.31||s.coast<.38)play('bird',.057+.04*rnd(),side,.86+.24*rnd())
    else if(o.site!==4||s.coast>.46)play('gull',.071,s.cliff?s.rockPan:side,.88+.21*rnd())
   }else if(s.walker&&!s.inside&&!o.shaft&&s.green>.2&&o.night>.6&&s.shower<.22){
    play('night',.116*s.green,s.farm?bearing(3656,4696):side,.9+.21*rnd())
   }
   once=t+7.2+10.4*rnd()
  }
  if(prev?.zone!==s.id)detail=t+.48
  if(t>detail){
   let gap=2.8+3.7*rnd()
   const side=rnd()*1.42-.71
   if(o.craft){
    // The crossing itself belongs to water(). No repeated "dives" at
    // rest, during assembly or when the water is below the cabin.
    if(s.depth>1.65&&s.current>.047){
     play('foam111',(.059+.117*s.current)*unit((s.depth-1.65)/2),s.drift,.84+.22*rnd())
     gap=(1.64+1.91*rnd())/(.66+.66*s.current)
    }else gap=.32
   }else if(s.bath){
    if(s.steam>.11&&rnd()<.56)play('rill111',.089*s.steam,s.ventPan,.76+.16*rnd())
    else play('timber111',.076+.043*rnd(),bearing(o.p.x<4?-2.31:10.31,3.55),.76+.18*rnd())
    gap=4.9+6.4*rnd()
   }else if(o.shaft)play('drop',.103,side,.68+.31*rnd())
   else if(!s.inside&&!o.inAir&&!o.plane&&!o.broom){
    if(s.pier>.11){
     play(s.swell>.51?'timber111':'rope',s.pier*(.091+.079*s.swell),s.pierPan,.81+.25*rnd())
     gap=3.2+5.3*rnd()
    }else if(s.cliff>.065){
     // The short pressure front belongs to a crest, not every few seconds.
     if(s.swell>.53){
      play('breaker111',s.cliff*(.086+.054*s.swell),s.rockPan,.94+.13*rnd())
      gap=4.2+2.8*rnd()
     }else gap=.33
    }else if(s.gate>.19){
     play('sluice111',.146*s.gate,s.edge,.93+.14*rnd())
    }else if(s.stream>.21&&(!s.woods||rnd()<.68)){
     play('rill111',.144*s.stream,s.edge,.88+.25*rnd())
    }else if(s.green>.28&&s.gust>.21){
     play('leaves',.113*s.green*s.gust,s.farm?bearing(3660,4648):side,.83+.36*rnd())
    }else if(s.walker){
     const id=district(o.p,o.site)
     if(id===10||id===13||id===23)play('rush',.079,side,.76+.31*rnd())
     else if(id===18&&hypot(o.p.x-5548,o.p.z-3632)<14)play('fire',.131,side,.81+.3*rnd())
    }
   }
   detail=t+gap
  }
  if(t>weatherAt&&s.shower>.086&&!o.cabin){
   play('drop',.076*s.shower,rnd()*1.46-.73,(s.inside?.62:1.11)+rnd()*.52)
   weatherAt=t+(.16+.21*rnd())/(.59+s.shower)
  }
 }
 function tick(on,o){
  const a=get()
  if(!on||!o?.p||!active(a))return silent()
  if(ctx!==a.ctx)start(a)
  const t=ctx.currentTime
  if(finalContact){
   const q=finalContact;finalContact=null
   if(!o.passage&&prev?.stair===(q.descending?'down':'up')&&!prev.small&&prev.step+1===q.stepIndex){
    o={...o,passage:q}
   }
  }
  // Never throttle an actual foot edge, step index, hatch stage or crossing.
  const floor92=o.room==='bath'?o.view?.floor92:null
  const edge=!prev||prev.heel!==(o.heel?.n??0)||prev.phase!==o.phase||prev.step!==o.passage?.stepIndex||
   prev.gate92!==floor92?.phase||prev.meal92!==floor92?.meal||prev.tea92!==floor92?.tea||prev.herbs92!==floor92?.herbs||prev.east92!==floor92?.east||
   !!o.hatch?.fall||prev.mounted||o.mount||prev.climb||o.climb||o.call||o.craft&&o.phase==='assemble'||
   prev.door!==o.door||prev.preview!==!!o.preview||prev.outside!==!!o.outside||prev.cabin!==!!o.cabin||
   prev.flight!==o.plane?.phase||prev.air!==!!o.airborne||prev.room!==(o.room||'')
  if(t<at&&!edge)return
  const s=soundfield(o,t),next={room:o.room||''}
  listener={x:o.p.x,z:o.p.z,ear:o.ear||0,lead:o.lead}
  if(lastZone!==s.id){
   if(!lastZone){ambience();master.gain.setTargetAtTime(.57,t,.075);natural.gain.setTargetAtTime(.54,t,.12)}
   once=t+2.1;heard=(o.signal??0)>=2;lastZone=s.id
  }
  if(t>=at||prev?.flight!==o.plane?.phase||prev?.zone!==s.id){
   at=t+.047
   o.brush=o.walking&&lastStep>0?unit(1-(t-lastStep)*2.25):0
   a.tick?.(o,s)
   mix.space(o,s);mix.propeller(o.plane);march.tick(o)
   low.frequency.setTargetAtTime(s.low,t,.143)
   for(let i=0;i<noises.length;i++){
    const {gain,pan,f}=noises[i]
    gain.setTargetAtTime(s.levels[i],t,.124);f.setTargetAtTime(s.freqs[i],t,.193)
    if(pan)pan.setTargetAtTime(s.pans[i],t,.17)
   }
  }
  next.zone=lastZone
  if(pending){
   if(pending.expiry>=t)cue(pending.kind,pending.id)
   pending=null
  }
  personal(o,t,s,next);stairs(o,next);home(o,next);riding(o,t,next);innActions(floor92,t,next)
  water(o,t,s,next);transit(o,t,s,next);crow(o);wildlife(o,t,s);environment(o,t,s)
  prev=next;report=s
 }
 const read=()=>({id:report?.id||'',low:report?.low??0,depth:report?.depth??0,stream:report?.stream??0,
  march:march?.read(),contact,action,count:{...count},mixer:mix?.read()||null})
 return {tick,silent,cue,read,finishPassage}
}
