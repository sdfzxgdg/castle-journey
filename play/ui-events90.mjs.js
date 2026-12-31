// Install after the game key handler. Compare only the synchronous change
// made by a user command. Background pauses and toasts are silent. Course credit is handled separately.
export function installUIFeedback(play){
 const byId=id=>document.getElementById(id)
 const sheet=byId('nearbyChoices'),body=document.body
 const listeners=[]
 function listen(target,event,fn,capture=false){
  target.addEventListener(event,fn,capture)
  listeners.push(()=>target.removeEventListener(event,fn,capture))
 }
 const visible=id=>byId(id)?.hidden===false
 const camera=()=>body.classList.contains('shooting77')
 const focusSpot=()=>byId('filmFrame77')?.getAttribute('style')
 function panel(){
  if(sheet.open||byId('restartTrip')?.open)return 'dialog'
  if(camera())return 'camera'
  if(visible('leads119'))return 'dialog'
  switch(body.dataset.state){
   case 'title':return 'title'
   case 'help':return visible('lightbox')?'photo':'help'
   case 'map':return visible('log')?'entries':'map'
   default:return visible('thresholdView')?'preview':'play'
  }
 }
 function transition(a,b){
  if(a===b)return null
  const atlas=v=>v==='map'||v==='entries'
  if(atlas(a)!==atlas(b))return atlas(b)?'unfold':'shut'
  if(b==='dialog'||b==='camera')return 'open'
  if(b==='title'||b==='play'||a==='photo'&&b==='help'||a==='entries'&&b==='map')return 'close'
  return 'open'
 }
 let lastAdjustment=-Infinity
 function send(kind){
  if(!kind)return
  if(kind==='adjust'){
   const now=performance.now()
   if(now-lastAdjustment<115)return
   lastAdjustment=now
  }
  play(kind)
 }
 // Delegation covers controls recreated by the album, lessons and dialogues.
 // A pin click can itself click Auto Go. Only the outer event owns feedback.
 let command=null
 function begin(e){
  if(command?.event.eventPhase)return
  const target=e.target
  let fallback=null
  if(e.type==='keydown'){
   if(e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
   const code=e.code
   if(sheet.open){
    if(['KeyW','KeyS','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Tab','KeyE','Enter','Space'].includes(code))fallback='tap'
    else if(code!=='Escape')return
   }else{
    // Enter/Space on a focused native control produces its own click.
    if(['Enter','Space'].includes(code)&&target.closest?.('button,summary,select,input'))return
    if(camera()&&['Equal','Minus','NumpadAdd','NumpadSubtract','KeyV','KeyH'].includes(code))fallback='adjust'
    else if(!['KeyO','Escape','KeyM','KeyP','KeyE','Enter','KeyJ','KeyH','KeyL','KeyK'].includes(code))return
    else if(!camera()&&body.dataset.state==='play'&&code==='KeyL')fallback='tap'
   }
  }else if(e.type==='pointerup'){
   // The canvas restores hidden controls on a tap or places a focus point.
   // A drag, pinch or ordinary gameplay tap must not sound like a button.
   if(target.tagName!=='CANVAS'||!camera()&&e.pointerType!=='touch')return
  }else{
   const control=target.closest?.('button,summary,[role="button"],[role="tab"]')
   if(control?.matches(':disabled,[aria-disabled="true"]'))return
   const action=control?.closest('#acts')
   // The touch bar acts on pointerdown. Its keyboard activation uses click.
   if(e.type==='pointerdown'){
    if(!action||e.button!==0)return
   }else if(action&&(e.detail!==0||e.pointerType))return
   if(control?.id==='release77')return // the existing mechanical shutter plays on exposure
   if(control?.tagName==='SUMMARY')fallback=control.parentElement.open?'close':'open'
   else if(control)fallback=['glass77','exposure77','self77'].includes(control.id)?'adjust':'tap'
   else if(target.closest?.('#worldMap')&&!byId('map').classList.contains('plain'))fallback='tap'
   else if(target!==sheet)return
  }
  command={event:e,before:panel(),fallback,hud:visible('hud'),map:visible('map'),
   speaker:sheet.open?byId('voice90')?.textContent:null,
   spot:e.type==='pointerup'&&camera()?focusSpot():null}
 }
 function finish(e){
  if(command?.event!==e)return
  const {before,fallback,hud,map,spot,speaker}=command
  command=null
  let kind=transition(before,panel())
  if(sheet.open&&visible('voice90')&&byId('voice90').textContent!==speaker)kind='reply'
  if(!kind&&e.type==='pointerup'&&before==='camera'&&spot!==focusSpot())kind='adjust'
  if(!kind&&(e.code==='KeyH'||e.type==='pointerup')&&(hud!==visible('hud')||map!==visible('map')))
   kind=visible('hud')||visible('map')?'open':'close'
  send(kind||fallback)
 }
 for(const type of ['keydown','click','pointerdown','pointerup']){
  listen(window,type,begin,true)
  listen(window,type,finish)
 }
 // Native cancel is non-bubbling. The dialog's own handler closes it first.
 listen(sheet,'cancel',()=>{if(!sheet.open&&!command?.event.eventPhase)send('close')})
 // Range input runs after prefs and gain have changed, including mute.
 // Do not double-play its change/click events on release.
 listen(window,'input',e=>{if(e.target.type==='range')send('adjust')})
 listen(window,'change',e=>{if(e.target.tagName==='SELECT')send('adjust')})
 listen(window,'wheel',e=>{
  if(camera()&&e.target.tagName==='CANVAS'&&e.deltaY)send('adjust')
 })
 listen(window,'blur',()=>play.cancel?.())
 listen(document,'visibilitychange',()=>{if(document.hidden)play.cancel?.()})
 return ()=>{for(const remove of listeners)remove();play.cancel?.();command=null}
}
