// Original short contacts. Render once per action at the device rate.
// Length, body frequency, ring-down, contact level, paper brush,
// initial pitch bend, first overtone ratio. A rebound belongs to the
// same one-shot as its impact, so a reward never starts a second voice.
const shapes=new Map([
 ['unfold',[.386,249,.021,.107,.219]],
 ['shut',  [.294,184,.029,.132,.169]],
 ['tap',   [.092,511,.022,.068,0, -.22,2.34]],
 ['adjust',[.050,481,.010,.049,0, -.08,2.64]],
 ['open',  [.174,486,.032,.076,.072,-.37,2.06]],
 ['close', [.142,337,.027,.076,.055, .32,1.83]],
 ['flag',  [.328,794,.064,.083,.047,-.08,2.76]],
 ['friend',[.294,566,.047,.093,0,  -.44,2.03]],
 ['reply', [.132,537,.026,.065,0,  -.35,1.94]],
 ['lesson',[.211,708,.045,.068,.018,-.19,2.57]],
 ['local', [.145,452,.028,.082,0,  -.24,2.34]],
 ['drop',  [.185,665,.042,.068,0,  -.53,2.02]],
 ['peg',   [.118,398,.023,.083,0,   .11,3.08]],
 ['leaf',  [.207,505,.026,.056,.088,-.15,1.74]]
])
function render(ctx,kind){
 const [duration,hz,decay,level,brush,bend=0,ratio=1.69]=shapes.get(kind)
 const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(duration*rate),rate)
 const a=b.getChannelData(0),tau=2*Math.PI
 const cut=f=>1-Math.exp(-tau*f/rate)
 const soft=cut(1850),low=cut(340)
 const book=kind==='unfold'||kind==='shut'
 const rebound=kind==='flag'?.075:kind==='friend'?.088:0
 let seed=731,grain=0,felt=0,base=0
 for(let i=0;i<a.length;i++){
  const t=i/rate,u=i/(a.length-1)
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  grain+=soft*(seed/2147483648-1-grain)
  felt+=soft*(grain-felt)
  base+=low*(felt-base)
  const noise=felt-base
  const p=tau*hz*(t+bend*.017*(1-Math.exp(-t/.017)))
  const ring=book?1:Math.exp(-t/.018)
  let touch=level*Math.min(1,t/.002)*Math.exp(-t/decay)*
   (Math.sin(p)+ring*(.41*Math.sin(ratio*p)+.18*Math.sin(2.47*p)+1.14*noise))
  if(rebound&&t>rebound){
   const s=t-rebound,glass=kind==='flag'
   const phase=tau*(glass?1198:738)*(s-(glass?.0008:.005)*(1-Math.exp(-s/.016)))
   touch+=level*.76*Math.min(1,s/.004)*Math.exp(-s/.057)*(Math.sin(phase)+.16*Math.sin(phase*(glass?2.38:2.01)))
  }
  const x=kind==='shut'?1-u:u
  const paper=book?brush*(.95*Math.exp(-((x-.245)**2)/.012)+.62*Math.exp(-((x-.53)**2)/.037))*(.84+.16*Math.sin(89*x+Math.sin(x*29)*2)):0
  const sweep=book?paper:brush*Math.sin(Math.PI*u)**2*(kind==='open'?1.5-u:.5+u)
  a[i]=(touch+sweep*noise)*Math.min(1,t/.001,(a.length-1-i)/(.008*rate))
 }
 return b
}

// unlockSound owns the single context and its resume policy. No global
// ducking here: opening the atlas keeps the soundscape running.
export function uiSound90(getAudio,unlockSound,enabled,started){
 const cache=new Map()
 let owner,last=-Infinity,pending=null,voice=null,lessonTimer=0,holdUntil=0
 function release(hard=false){
  if(!voice)return
  const {src,gain}=voice
  voice=null
  if(hard){src.stop();src.disconnect();gain.disconnect();return}
  gain.gain.setTargetAtTime(0,owner.currentTime,.003)
  src.stop(owner.currentTime+.016)
 }
 function play(audio,kind){
  const {ctx,destination}=audio
  if(ctx.state!=='running'||!enabled()||audio!==getAudio())return
  if(owner!==ctx){release(true);owner=ctx;cache.clear();last=-Infinity;holdUntil=0}
  const now=ctx.currentTime,book=kind==='unfold'||kind==='shut'
  // A gameplay gesture can also dismiss a dialog. Keep its response
  // instead of adding the generic click or cutting it off with a close.
  if(!book&&now<holdUntil&&['open','tap','close','adjust','reply'].includes(kind))return
  if(now-last<(kind==='adjust'?.072:kind==='lesson'?.29:.025))return
  if(!cache.has(kind))cache.set(kind,render(ctx,kind))
  release()
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  src.buffer=cache.get(kind)
  src.connect(gain);gain.connect(destination)
  src.onended=()=>{src.disconnect();gain.disconnect();if(voice?.src===src)voice=null}
  voice={src,gain}
  src.start()
  if(['flag','friend','local','leaf','drop','peg','reply'].includes(kind))holdUntil=now+.115
  started?.(kind)
  last=now
 }
 function cancel(){
  clearTimeout(lessonTimer)
  pending?.()
  release(true)
  last=-Infinity;holdUntil=0
 }
 function cue(kind){
  if(!shapes.has(kind)||!enabled())return
  // Let the action that finished the lesson claim feedback first.
  // On its own, a completed lesson earns one soft bead sound.
  clearTimeout(lessonTimer)
  if(kind==='lesson'){
   const a=getAudio()
   if(a?.ctx.state==='running')lessonTimer=setTimeout(()=>{try{play(a,kind)}catch{}},55)
   return
  }
  pending?.()
  try{
   if(!getAudio()||getAudio().ctx.state==='suspended')unlockSound()
   const audio=getAudio()
   if(!audio)return
   const {ctx}=audio
   if(ctx.state==='running')return play(audio,kind)
   if(ctx.state!=='suspended')return
   // Safari may only report 'running' after this gesture's callback.
   // Never replay old clicks when the app later regains audio permission.
   const expires=performance.now()+300
   const clear=()=>{
    clearTimeout(timer)
    ctx.removeEventListener('statechange',ready)
    pending=null
   }
   const ready=()=>{
    if(ctx.state!=='running')return
    clear()
    if(performance.now()<expires)try{play(audio,kind)}catch{}
   }
   const timer=setTimeout(clear,300)
   pending=clear
   ctx.addEventListener('statechange',ready)
  }catch{} // UI input must still work when Web Audio is unavailable.
 }
 cue.cancel=cancel
 return cue
}
