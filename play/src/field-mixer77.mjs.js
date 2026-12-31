// Bounded one-shot mixer. The same PCM used by the offline audition is
// resampled by Web Audio, never synthesised inside an audio callback.
import {renderTake,sampleRate,personId,travellers} from './field-voices77.mjs.js'
import {placeVoice} from '../places111.mjs.js'
import {crowVoice} from '../soundfield.mjs.js'
const {max,min,abs,round}=Math
const limited=x=>max(-.92,min(.92,x))
const seconds=19,cap=14
export function fieldMixer(ctx,master,ambience,rnd,outside=ambience){
 const cache=new Map(),live=new Set(),variations=new Map()
 const flutter=new Set(['wing','flock','canvas','rush'])
 let powered=false
 let bytes=0,created=0,skipped=0,high=0,previous=''
 const input=ctx.createGain(),direct=ctx.createBiquadFilter()
 // Keep the nearby listener's own soles and cuffs clear inside a room.
 // Spatial reflections are strictly feed-forward with independent paths.
 input.connect(direct);direct.type='lowpass';direct.Q.value=-.35;direct.frequency.value=15500
 direct.connect(master)
 const reflections=[]
 if(ctx.createDelay){
  for(const [delay,pan,cut] of [[.027,-.56,4660],[.049,.51,3310],[.119,.19,1710]]){
   const d=ctx.createDelay(.15),f=ctx.createBiquadFilter(),g=ctx.createGain(),lr=ctx.createStereoPanner?.()
   d.delayTime.value=delay;f.type='lowpass';f.frequency.value=cut;f.Q.value=-.36;g.gain.value=0
   input.connect(d);d.connect(f);f.connect(g)
   if(lr){lr.pan.value=pan;g.connect(lr);lr.connect(ambience)}else g.connect(ambience)
   reflections.push(g.gain)
  }
 }
 function space(o,s){
  const key=s.dive>.04?'under':o.shaft?'shaft':o.cabin?'cabin':s.inside?'indoor':s.green>.23?'forest':'air'
  if(key!==previous){
   // Pull local voices out of the old acoustic space without a hard cut.
   if(previous)for(const voice of live){
    if(!voice.air||voice.releasing)continue
    voice.releasing=true
    const t=ctx.currentTime
    voice.g.gain.setTargetAtTime(0,t,.022)
    voice.end=Math.min(voice.end,t+.125)
    voice.node.stop(voice.end)
   }
   const v={under:[.024,.044,.089],shaft:[.109,.183,.238],cabin:[.133,.081,.013],
    indoor:[.103,.119,.047],forest:[.012,.024,.059],air:[.014,.016,.009]}[key]
   reflections.forEach((gain,i)=>gain.setTargetAtTime(v[i],ctx.currentTime,.074))
   previous=key
  }
  direct.frequency.setTargetAtTime(s.depth>0?s.low:s.inside?11800:15500,ctx.currentTime,.071)
 }
 function take(kind,v=0,role=0,floor='earth'){
  const key=kind+'/'+v+'/'+role+'/'+floor
  if(cache.has(key)){
   const obj=cache.get(key)
   cache.delete(key);cache.set(key,obj)
   return obj
  }
  const pcm=kind==='crow'?crowVoice(sampleRate,v):placeVoice(kind,v,sampleRate)??renderTake(kind,v,role,floor)
  const b=ctx.createBuffer(1,pcm.length,sampleRate)
  b.getChannelData(0).set(pcm)
  let peak=0
  for(let i=0;i<pcm.length;i++)peak=max(peak,abs(pcm[i]))
  const obj={buffer:b,peak,bytes:pcm.byteLength}
  cache.set(key,obj);created++;bytes+=obj.bytes
  while(bytes>seconds*sampleRate*4&&cache.size>1){
   const key=cache.keys().next().value
   bytes-=cache.get(key).bytes
   cache.delete(key)
  }
  return obj
 }
 function disconnect(v){
  live.delete(v);v.node.disconnect?.();v.g.disconnect?.();v.pan?.disconnect?.()
 }
 function play(kind,gain,pan=0,wait=0,rate=1,role=0,floor='earth',variant=null,air=false){
  if(powered&&flutter.has(kind))return false
  if(!(gain>0)||![gain,pan,wait,rate].every(Number.isFinite)||wait<0||wait>2.8)return false
  const now=ctx.currentTime,t=now+wait
  let budget=0
  for(const v of live){
   // Fallback for stalled onended delivery and deterministic offline tests.
   if(v.end+.012<now){disconnect(v);continue}
   if(v.start<=t+.053&&v.end>t)budget+=v.peak*max(.13,1-(t-v.start)/(v.end-v.start))
  }
  if(live.size>=cap){skipped++;return false}
  const count=kind==='bell'||kind==='sonar'?1:kind==='sole'?5:kind==='gear'?4:3
  if(variant==null){
   const last=variations.get(kind)??-1
   variant=(1+last+Math.floor(rnd()*max(1,count-1)))%count
   variations.set(kind,variant)
  }
  const {buffer,peak}=take(kind,variant,role,floor)
  const level=min(gain,.64/max(.25,peak))/(1+max(0,budget-.38)*1.85)
  const node=ctx.createBufferSource(),g=ctx.createGain(),lr=ctx.createStereoPanner?.()
  node.buffer=buffer
  const pace=max(.47,min(2.35,rate))
  node.playbackRate.value=pace;g.gain.value=level
  node.connect(g)
  const dest=air?outside:input
  if(lr){lr.pan.value=limited(pan);g.connect(lr);lr.connect(dest)}else g.connect(dest)
  const v={kind,node,g,air,pan:lr,start:t,end:t+buffer.duration/pace,peak:peak*level}
  live.add(v);high=max(high,live.size);node.onended=()=>disconnect(v)
  node.start(t)
  return true
 }
 function contact(surface,role,speed,side,landing=false,wet=0,amount=1){
  const id=role===11||role===12?role:personId(role)
  const run=min(1,abs(speed||0)/5.2),pos=side*.146
  const rate=.932+run*.103+side*.015+.072*rnd()-(landing?.103:0)
  // Trim only connected steps (including equipment and wet scuffs).
  // The boot itself already models mass. Couple its floor excitation
  // gently to load as well, with a softer impulse for hollow rubber.
  const trim=id<11?.46*Math.sqrt(travellers[id][0])*(id===7?.85:1):.68
  const level=trim*amount*(landing?.82:.391+.219*run)*(.91+.13*rnd())
  const damping=surface==='metal'?.71:surface==='stairs'?.81:surface==='wood'?.88:1
  if(!play('sole',level*damping,pos,0,rate,id,surface))return false
  // Accents follow inertia. Buckles, twigs and bucket handles do not hit
  // on every step, and their stereo position stays on the carrier's side.
  if(id<11&&(landing||rnd()<.26+.36*run+(side>0?.16:0))){
   const location=id===1?-.17:id===0?0:.18
   play('gear',level*(.34+.22*run),location,.027+.049*rnd(),rate,id)
  }
  if(wet>.23&&surface!=='mud'&&surface!=='water'&&surface!=='snow')
   play('splash',level*(.17+.28*wet),-pos,.014,1.39+.22*rnd())
  return true
 }
 let motor=null
 function propeller(f){
  const t=ctx.currentTime
  const on=!!f&&!f.glide
  if(on&&!powered)for(const v of live)if(flutter.has(v.kind)){
   // Also retire scheduled, not yet audible, dispatches from the runway.
   v.g.gain.setTargetAtTime(0,t,.004);v.node.stop(t+.024)
  }
  powered=on
  if(!f||f.glide||f.phase==='dock'||f.completed){
   if(!motor)return
   const {src,g}=motor
   g.gain.setTargetAtTime(0,t,.049);src.stop(t+.27)
   motor=null;return
  }
  if(!motor){
   const src=ctx.createBufferSource(),g=ctx.createGain()
   src.buffer=take('engine').buffer;src.loop=true
   src.connect(g);g.connect(ambience);g.gain.value=0
   src.onended=()=>{src.disconnect?.();g.disconnect?.()}
   src.start(t);motor={src,g}
  }
  const power=min(1,abs(f.v||0)/46)
  motor.g.gain.setTargetAtTime(.054+.132*power,t,.124)
  motor.src.playbackRate.setTargetAtTime(.878+1.32*power+.016*Math.sin(t*12.35),t,.111)
 }
 function silent(){
  for(const v of live){
   try{v.node.stop()}catch{}
   disconnect(v)
  }
  if(motor){motor.src.stop();motor.g.disconnect?.();motor=null}
  previous='';powered=false
 }
 const read=()=>({cached:cache.size,KiB:round(bytes/1024),created,live:live.size,high,skipped,motor:!!motor,space:previous,
  flutter:[...live].filter(v=>flutter.has(v.kind)).length})
 return {space,play,contact,propeller,silent,read}
}
