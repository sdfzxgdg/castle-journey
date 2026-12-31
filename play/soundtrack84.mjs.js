// The score follows the listener. It never advances with the 3x simulation clock.
import {district} from './src/field-ground77.mjs.js'
const {max,min,abs,sin}=Math
const clamp=x=>min(1,max(0,x))
const presets={
 pasture:['meadow','night','grass'],field:['meadow','flight','grass'],
 snow:['ridge','night','rig'],farm:['meadow','grove','grass'],
 town:['port','meadow','surf'],cove:['port','night','surf'],hill:['meadow','port','surf'],
 woods:['grove','night','canopy'],dune:['sand','ridge','grass'],sky:['ridge','flight','rig'],
 cliff:['ridge','port','surf'],isle:['port','deep','surf'],pass:['sand','flight','rig'],
 marsh:['grove','meadow','canopy'],lake:['ridge','grove','canopy'],
 shrine:['night','grove','canopy'],dock:['port','sand','surf'],mill:['sand','grove','canopy'],
 inn:['night','port','surf'],ocean:['deep','port','surf'],well:['sand','deep','canopy'],
 aboard:['night','meadow','rig'],water:['deep','night','brine'],aloft:['flight','ridge','rig']
}
const places='pasture field snow farm town cove hill woods dune sky snow cliff isle pass marsh lake shrine dock mill inn snow ocean woods well'.split(' ')
export function landscape(o,s){
 const i=district(o.p,o.site)
 const air=!!(o.inAir||o.broom||o.plane&&o.plane.phase!=='water'&&o.plane.phase!=='dock'&&!o.mount)
 let zone=o.craft?'water':o.cabin?'aboard':air?'aloft':o.room==='bath'?'shrine':o.room==='sky'||o.profile==='sky'?'sky':
   o.swim||o.ride?.skiff?'isle':places[i]||(s.coast>.27?'isle':s.green>.24?'woods':o.p.y>370?'snow':'pasture')
 const [primary,second,ambient]=presets[zone]
 // Aircraft have their own engine and continuous speed-dependent wind.
 // Do not layer the castle rigging loop over them. Keep the score intact.
 const bed=o.plane&&ambient==='rig'?null:ambient
 const night=o.night>.64&&!['water','aloft','sky','aboard','shrine'].includes(zone)
 const sheltered=o.cabin||s.inside||o.inn||o.eaves
 const wind=clamp(.32+.39*(o.breeze||0)+.34*s.speed)
 const level=bed==='brine'?.08+.21*s.dive+.1*s.speed:
  bed==='rig'?zone==='aloft'&&!o.broom?.077:zone==='aloft'?.22+.25*s.speed:.09+.12*wind:
  bed==='surf'?o.swim?.054:.09+.24*s.coast:bed==='grass'?(.075+.084*wind+.13*(o.brush||0)):.235+.075*s.stream
 return {i,zone,theme:night?'night':primary,second:night?primary:second,bed,
  level:bed?level*(sheltered?.29:1)*(1-.27*s.shower):0,
  cutoff:o.craft?max(890,s.low*1.55):sheltered?1200:zone==='snow'?1800:14400,
  speed:bed==='rig'?o.inAir&&!o.broom?.92:.86+.28*s.speed:bed==='brine'?.84+.23*s.speed:bed==='grass'?.83+.26*wind:.98}
}
const musicLevel={meadow:.62,grove:.48,flight:.62,deep:.55,port:.35,ridge:.46,sand:.46,night:.47,finale:.51}
// Most tracks run 35–42 s. Leave room for water, birds and cabin sounds
// without spending most of a crossing waiting for the next cue.
function breathingSpace(zone,cues){
 const quiet=['woods','farm','shrine','well','aboard','lake'].includes(zone)
 return quiet?9+cues*5%8:5+cues*5%6
}
const ease=(param,x,t,tau=.045)=>param.setTargetAtTime(x,t,tau)
export function stage84(ctx,output,prefs,test=false){
 const root=ctx.createGain(),bus={},meters={}
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-7;limiter.knee.value=5;limiter.ratio.value=9;limiter.attack.value=.004;limiter.release.value=.22
 root.connect(limiter);limiter.connect(output)
 for(const [k,m] of [['music',.76],['nature',.88],['effects',1]]){
  const node=bus[k]=ctx.createGain()
  node.gain.value=m*Math.pow(prefs[k]/100,1.45)
  if(test){
   const tap=meters[k]=ctx.createAnalyser();tap.fftSize=2048
   node.connect(tap);tap.connect(root)
  }else node.connect(root)
 }
 // Mechanical hull occlusion is independent of UI and indoor footsteps.
 const hull=ctx.createGain(),wall=ctx.createBiquadFilter()
 wall.type='lowpass';wall.Q.value=-.5;wall.frequency.value=17400
 hull.connect(wall);wall.connect(bus.effects)
 const vehicle={ctx,destination:hull}
 let inCabin=false
 const buffer=new Map(),loading=new Map(),errors=new Set()
 let target=null,theme='',since=0,awake=false,scheduled=0,rest=0,turn=0,melody=null,bed=null,duck=0,session=0
 let cues=0,changes=0,maxBytes=0,bytes=0
 let mode='play',prelude='night',filmKey='finale',filmOffset=0
 const live=new Set(),pauseAt=new Map()
 const filter=ctx.createBiquadFilter()
 filter.type='lowpass';filter.Q.value=-.65;filter.frequency.value=14000;filter.connect(bus.nature)
 function master(){
  const t=ctx.currentTime
  if(mode==='film'&&prefs.sound&&prefs.music>0&&!awake)startFilm()
  ease(root.gain,prefs.sound?1:0,t,.012)
  for(const [k,m] of [['music',.76],['nature',.88],['effects',1]])ease(bus[k].gain,m*Math.pow(prefs[k]/100,1.45),t)
 }
 function get(key,music){
  if(errors.has(key))return Promise.resolve(null)
  if(buffer.has(key)){
   const b=buffer.get(key)
   buffer.delete(key);buffer.set(key,b);return Promise.resolve(b)
  }
  if(!loading.has(key)){
   const path=new URL('./assets/sound84/'+key+(music?'.m4a':'.wav'),import.meta.url)
   const task=fetch(path).then(r=>{if(!r.ok)throw Error('asset');return r.arrayBuffer()})
    .then(raw=>ctx.decodeAudioData(raw)).then(b=>{
     if(!(b.duration>3&&b.duration<60))throw Error('duration')
     buffer.set(key,b);bytes+=b.length*b.numberOfChannels*4
     while(bytes>32*1024*1024&&buffer.size>1){
      const [k,old]=buffer.entries().next().value
      buffer.delete(k);bytes-=old.length*old.numberOfChannels*4
     }
     maxBytes=max(bytes,maxBytes);return b
    }).catch(()=>{errors.add(key);console.warn('Unavailable audio cue',key);return null})
    .finally(()=>loading.delete(key))
   loading.set(key,task)
  }
  return loading.get(key)
 }
 function fade(v,seconds,resume=false){
  if(!v||v.ending)return
  const t=ctx.currentTime
  v.ending=true
  if(resume&&v.music){
   const offset=v.offset+max(0,t-v.start)
   if(offset<v.src.buffer.duration-7)pauseAt.set(v.key,offset)
  }
  ease(v.g.gain,0,t,seconds/6)
  v.src.stop(t+seconds)
 }
 function voice(key,b,music,film=false){
  const t=ctx.currentTime,src=ctx.createBufferSource(),g=ctx.createGain()
  const offset=film?filmOffset:music?(pauseAt.get(key)||0):t%b.duration
  const v={key,src,g,music,offset,start:t,ending:false}
  if(!film)pauseAt.delete(key)
  src.buffer=b;src.loop=!music;g.gain.value=0
  src.connect(g);g.connect(music?bus.music:filter)
  src.onended=()=>{
   live.delete(v);src.disconnect();g.disconnect()
   if(melody!==v)return
   melody=null
   if(film){
    // An extended slideshow can outlast the closing theme.
    filmKey=key==='meadow'?'grove':'meadow';filmOffset=0
    startFilm()
   }else rest=ctx.currentTime+(mode==='approach'?2:breathingSpace(target.zone,cues))
  }
  live.add(v);src.start(t,offset)
  if(music){cues++;ease(g.gain,musicLevel[key],t,.38)}
  else{src.playbackRate.value=target.speed;ease(g.gain,target.level,t,.45)}
  return v
 }
 let waiting='',wind='',seekSince=null
 // The slideshow no longer ticks the world mixer. Transport is driven by
 // explicit transitions; stale decodes cannot take over after a skip.
 function startFilm(){
  if(mode!=='film'||!prefs.sound||!prefs.music||melody||waiting)return
  const epoch=session
  awake=true
  const key=[filmKey,'meadow','grove'].find(k=>!errors.has(k))
  if(!key)return
  if(key!==filmKey){filmKey=key;filmOffset=0}
  waiting=key
  get(key,true).then(b=>{
   if(epoch!==session||waiting!==key||mode!=='film')return
   waiting=''
   if(!b)return startFilm()
   if(!prefs.sound||!prefs.music){awake=false;return}
   melody=voice(key,b,true,true)
  })
 }
 function score118(next){
  if(mode===next||!['approach','film','hold','play'].includes(next))return
  if(next==='hold'&&mode!=='film')return
  if(mode==='film'||mode==='hold'||next==='film'){
   silence(false,next==='film'?.86:next==='hold'?.09:.88)
   if(next==='play'){current=theme='';rest=turn=0;target=null}
   if(next==='film'&&mode!=='hold'){filmKey='finale';filmOffset=0}
  }
  mode=next
  if(next==='film')startFilm()
  if(next==='approach'){
   prelude=melody?.key==='night'?'grove':'night'
   if(prefs.music&&prefs.sound)get('finale',true)
   scheduled=rest=0
  }
 }
 function silence(reset=false,seconds=.17){
  awake=false;session++;waiting=wind='';seekSince=null
  const film=mode==='film'
  if(film&&melody){
   filmOffset=melody.offset+max(0,ctx.currentTime-melody.start)
   if(filmOffset>=melody.src.buffer.duration-.05){filmOffset=0;filmKey='meadow'}
  }else if(melody)turn=max(0,turn-1)
  fade(melody,seconds,!film);fade(bed,seconds+.02)
  melody=bed=null
  if(reset){pauseAt.clear();rest=turn=0;theme='';target=null;mode='play'}
 }
 function tick(o,s){
  if(mode==='hold'||mode==='film')return
  const t=ctx.currentTime
  if(t<scheduled&&awake&&!(o.plane&&target?.bed==='rig'))return
  scheduled=t+.09
  if(inCabin!==!!o.cabin){
   inCabin=!!o.cabin
   ease(hull.gain,inCabin?.45:1,t,.105)
   ease(wall.frequency,inCabin?1320:17400,t,.08)
  }
  const q=landscape(o,s)
  if(mode==='approach'){
   q.theme=prelude;q.second=prelude==='night'?'grove':'night'
  }
  if(target&&target.zone!==q.zone&&theme===q.theme&&!melody)rest=min(rest,t+1.5)
  target=q
  if(!awake){awake=true;since=t}
  if(q.theme!==theme){theme=q.theme;since=t}
  const epoch=session
  if(!q.bed){
   wind=''
   if(bed){fade(bed,.09);bed=null}
  }else if(prefs.nature>0&&bed?.key!==q.bed&&wind!==q.bed&&!errors.has(q.bed)){
   wind=q.bed
   get(q.bed,false).then(b=>{
    if(epoch!==session||wind!==q.bed)return
    wind=''
    if(!b||!awake||target.bed!==q.bed||!prefs.nature||!prefs.sound)return
    fade(bed,2);bed=voice(q.bed,b,false)
   })
  }
  if(bed){
   ease(filter.frequency,q.cutoff,t,.26)
   ease(bed.g.gain,q.level*(.94+.06*sin(t*.51)),t,.41)
   ease(bed.src.playbackRate,q.speed,t,.74)
  }
  // Require a stable district before changing music. Long visits include
  // unscored intervals and a related second cue instead of a short loop.
  // A route tracing a border can alternate between two districts before
  // either stabilises. If the cue is already due, bound this silent wait.
  if(melody||t<rest||!prefs.music)seekSince=null
  else seekSince??=t
  const due=seekSince!==null&&t-seekSince>=2.5
  const dwell=!melody?.54:q.zone==='water'||q.zone==='aloft'?1.35:3.2
  if(q.theme!==current&&(mode==='approach'||t-since>dwell||due&&!waiting)){
   current=q.theme;turn=rest=0;waiting='';changes++
   if(melody&&melody.key!==current){fade(melody,2.6,true);melody=null;rest=t+.92}
   if(melody)turn=1
  }
  if(!melody&&!waiting&&current===q.theme&&t>=rest&&prefs.music>0){
   const order=turn%2?[q.second,current]:[current,q.second]
   const key=[...order,'meadow','grove'].find(k=>!errors.has(k))
   if(!key)return
   waiting=key
   get(key,true).then(b=>{
    if(epoch!==session||waiting!==key)return
    waiting=''
    if(!b){rest=ctx.currentTime+.3;return}
    if(!awake||(!due&&target.theme!==current)||!prefs.sound||!prefs.music)return
    melody=voice(key,b,true);turn++
   })
  }
  if(melody)ease(melody.g.gain,musicLevel[melody.key]*(t<duck?.48:1),t,t<duck?.066:.39)
 }
 let current=''
 function pause(reset=false){
  if(reset)current=''
  if(awake||reset)silence(reset)
 }
 function preview(){
  if(!test)return
  const levels={}
  for(const [k,m] of Object.entries(meters)){
   const x=new Float32Array(m.fftSize);m.getFloatTimeDomainData(x)
   levels[k]=Math.sqrt(x.reduce((sum,v)=>sum+v*v,0)/x.length)
  }
  return {mode,target,track:melody?.key,bed:bed?.key,cues,changes,bytes,maxBytes,levels,inCabin,voices:live.size,errors:[...errors],waiting,wind,awake,reduction:limiter.reduction}
 }
 return {ctx,vehicle,destination:bus.effects,nature:bus.nature,master,tick,pause,score118,read:preview,
  duck:()=>{duck=ctx.currentTime+1.65}}
}
