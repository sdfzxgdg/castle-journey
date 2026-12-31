import {liftCurve77,raiseRate77,lowerRate77} from './fern/photo-phase77.mjs.js'
// A physical 36 × 24 gate, scaled to the actual drawing buffer (including
// retina displays). The saved image and the visible frame share these limits.
import {focusPoint,anchorZoom} from './art/optics77.mjs.js'
import * as T from './vendor/three.module.min.js'
const {min,max,abs,exp,atan,PI}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
export function filmGate(w,h){
 const portrait=h>w,ratio=portrait?2/3:3/2
 const space=max(.58*h,h-(min(w,h)<=515?112:146)),a=Math.min(w*.96,space*ratio),b=a/ratio
 return {x:(1-a/w)*.5,y:(1-b/h)*.5,w:a/w,h:b/h,filmHeight:portrait?36:24}
}
// A short mechanical release, curtain travel, stop, and advance. No music or microphone.
function shutter(audio){
 if(!audio||audio.ctx.state!=='running')return
 const {ctx,destination}=audio
 const origin=ctx.currentTime
 const unit=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.26),ctx.sampleRate),a=unit.getChannelData(0)
 let s=917
 const noise=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)*2-1
 function pulse(offset,amp,tail,hz){
  const f=ctx.sampleRate*offset
  let brush=0
  for(let i=Math.floor(f);i<a.length;i++){
   let t=(i-f)/ctx.sampleRate
   if(t>tail*7)break
   brush+=.38*(noise()-brush)
   a[i]+=amp*Math.min(1,t*4700)*exp(-t/tail)*(.44*noise()+.78*brush+.41*Math.sin(t*PI*hz*2*(1-t*.46)))
  }
 }
 pulse(.002,.26,.009,2117);pulse(.016,.18,.013,922);pulse(.043,.22,.012,1369)
 pulse(.060,.096,.014,492)
 for(let k=0;k<10;k++)pulse(.125+.008*k+.00021*k*k,.043,.003,1522-k*28)
 pulse(.229,.088,.005,1122)
 const source=ctx.createBufferSource()
 source.buffer=unit;source.connect(destination);source.onended=()=>source.disconnect()
 source.start(origin)
}
export function finder77({fire,sound,release,still,click}){
 const $=id=>document.getElementById(id)
 const frame=$('filmFrame77'),panel=$('finder77'),glass=$('glass77'),expButton=$('exposure77'),self=$('self77')
 let subject="人物",live=false,u=0,delay=false,showSelf=false,quiet=false,ev=0,mm=38
 let xAngle=0,yAngle=0,arc=.36,tilt=.087,orbit=false,shotTime=-Infinity,count=0,w=0,h=0,gate,pending=false,tipTimer,oldFocus
 const cameras=[],fold=new T.Euler(0,0,0,'YXZ'),turn=new T.Quaternion(),delta=new T.Quaternion()
 const control={active:false,ev:0,focal:38,frame:null,spot:{x:.5,y:.5}}
 let centre=true,basePitch=0,baseRoll=0
 let aimed=false,manualLens=false,roomFit=0,priorLens=38
 const portraitLens=()=>showSelf&&subject==='人物'
 function leavePortrait(){
  showSelf=false;orbit=false;restoreFit()
  if(mm<24)mm=priorLens
 }
 function restoreFit(){
  if(roomFit){mm=roomFit;roomFit=0}
 }
 function groupLens112(){
  if(!manualLens&&mm!==18){if(!roomFit)roomFit=mm;mm=18;mark()}
 }
 function fit(distance){
  if(manualLens||!gate||!showSelf||subject!=='人物'||!Number.isFinite(distance))return
  const short=Math.round(clamp(gate.filmHeight*distance/1.562,24,38))
  if(short<mm){roomFit=mm;mm=short;mark()}
 }
 function setSpot(spot){
  centre=spot.x===.5&&spot.y===.5
  control.spot=spot
  frame.style.setProperty('--focus-x',spot.x*100+'%')
  frame.style.setProperty('--focus-y',spot.y*100+'%')
  frame.toggleAttribute('data-focus',!centre)
 }
 function place(x,y){
  if(!live||!delay||!w||!h)return false
  const point=focusPoint(x/w,y/h,gate)
  if(!point)return false
  setSpot(point)
  return true
 }
 function mark(){
  glass.textContent=Math.round(mm)+' mm'
  expButton.textContent=(ev===0?'±0':(ev>0?'+':'−')+abs(ev).toFixed(1))+' EV'
  self.hidden=!subject
  self.lastElementChild.textContent=showSelf?'回取景':subject==='人物'?'自拍':'看'+subject
  self.setAttribute('aria-pressed',String(showSelf))
  panel.toggleAttribute('data-quiet',quiet)
 }
 function open(){
  if(live)return
  setSpot({x:.5,y:.5})
  oldFocus=document.activeElement
  xAngle=0;yAngle=0;arc=.36;tilt=.087;orbit=false;ev=0;mm=38;count=0;quiet=false
  aimed=manualLens=false;roomFit=0
  showSelf=false;live=true;pending=false;delay=false;w=h=0
  release();document.body.classList.add('shooting77')
  panel.hidden=true;panel.removeAttribute('data-busy');mark()
 }
 function close(instant=false){
  if(!live&&u===0)return
  panel.hidden=true;live=false;delay=false;pending=false;control.active=false
  release();clearTimeout(tipTimer)
  document.body.classList.remove('shooting77')
  if(instant)u=0
  if(oldFocus?.id==='talent77')oldFocus.focus({preventScroll:true})
  oldFocus=null
 }
 function capture(){
  if(!live||performance.now()-shotTime<390)return
  pending=true
 }
 function exposure(){
  ev=ev===0?.7:ev>0?-.7:0;mark()
 }
 function lens(next){
  manualLens=true;roomFit=0
  if(!centre&&live&&delay&&!showSelf&&gate){
   const turnBy=anchorZoom(clamp(basePitch-yAngle,-1.535,1.535),baseRoll,mm,next,control.spot,gate.filmHeight)
   if(turnBy){xAngle+=turnBy.dx;yAngle=clamp(yAngle+turnBy.dy,-1.53,1.53)}
  }
  mm=next;mark()
 }
 function zoom(delta){
  if(!live)return
  lens(clamp(mm*exp(-delta*.00125),portraitLens()?16:24,105))
 }
 function move(dx,dy){
  if(!live)return
  let s=clamp(38/mm,.31,1)
  if(showSelf&&orbit){
   if(dx||dy)aimed=true
   arc-=dx*.006*clamp(55/mm,.55,1);tilt=clamp(tilt+dy*.0048*s,-.675,1.22);return
  }
  xAngle-=dx*.0044*s;yAngle=clamp(yAngle+dy*.0039*s,-1.53,1.53)
 }
 function command(k){
  if(!live)return false
  if(k==='KeyP'||k==='Escape'){close();return true}
  if(k==='KeyE'||k==='Space'||k==='Enter'){capture();return true}
  if(k==='KeyH'){quiet=!quiet;mark();return true}
  if(k==='KeyV'){if(subject){setSpot({x:.5,y:.5});if(showSelf)leavePortrait();else {priorLens=mm;showSelf=true}mark()}return true}
  if(k==='Equal'||k==='NumpadAdd')zoom(-149)
  if(k==='Minus'||k==='NumpadSubtract')zoom(149)
  if(k==='KeyM'){close(true);return false}
  return true
 }
 function restore(){
  for(const [c,q,f,z] of cameras){
   c.quaternion.copy(q);c.fov=f;c.zoom=z;c.updateProjectionMatrix();c.updateMatrixWorld(true)
  }
  cameras.length=0
 }
 function step(dt,held){
  restore()
  u=still()?Number(live):clamp(u+dt*(live?raiseRate77:-lowerRate77),0,1)
  if(!live)return
  if(!delay&&u>=.965){
   delay=true;panel.hidden=false;mark()
  }
  if(delay)move((held('ArrowRight')-held('ArrowLeft'))*dt*303,(held('ArrowDown')-held('ArrowUp'))*dt*261)
 }
 // Orbit uses the actual character and the existing swept camera arm.
 // It cannot move the player, change the course or cross the room wall.
 function unframe(){leavePortrait();mark()}
 function portrait(facing,label='人物'){
  if(!live||!delay){orbit=false;return null}
  if(subject!==label){
   subject=label
   if(!label)leavePortrait()
   else if(!portraitLens()&&mm<24)mm=priorLens
   mark()
  }
  const entering=!orbit
  orbit=showSelf&&Number.isFinite(facing)
  if(!orbit)return null
  return {yaw:facing+(subject==='人物'?PI:0)+arc,pitch:tilt,wide:portraitLens()?clamp((32-mm)/16,0,1):0,focus:clamp((mm-49)/48,0,1),entering,
    // The first free bearing becomes the player's orbit origin. The very
    // next drag can move away from a wall, without unwinding hidden input.
    nudge:d=>{arc+=d},fit,align:aimed?null:(d,t)=>{arc+=d;tilt=t}}
 }
 function apply(cam,secondary){
  restore()
  control.active=live&&delay
  if(!control.active)return
  if(w!==innerWidth||h!==innerHeight){
   w=innerWidth;h=innerHeight
   gate=filmGate(w,h);frame.style.width=gate.w*100+'%';frame.style.height=gate.h*100+'%'
  }
  control.frame=gate;control.focal=mm;control.ev=ev
  // A deck and its exterior camera do not have identical axes. Apply
  // one rotation in lens space so the view through the sash stays registered.
  const base=(secondary||cam).quaternion
  turn.identity()
  if(!orbit){
   fold.setFromQuaternion(base,'YXZ')
   basePitch=fold.x;baseRoll=fold.z
   fold.y+=xAngle;fold.x=clamp(fold.x-yAngle,-1.535,1.535)
   turn.copy(base).invert().multiply(delta.setFromEuler(fold))
  }
  for(const c of [cam,secondary])if(c){
   cameras.push([c,c.quaternion.clone(),c.fov,c.zoom])
   c.quaternion.multiply(turn)
   c.zoom=1;c.fov=clamp(2*atan(gate.filmHeight/(2*mm*gate.h))*180/PI,12,106)
   c.updateProjectionMatrix();c.updateMatrixWorld(true)
  }
  if(pending){
   pending=false
   if(fire(gate)){
    shotTime=performance.now();count++;shutter(sound())
    panel.setAttribute('data-busy','')
    clearTimeout(tipTimer)
    tipTimer=setTimeout(()=>panel.removeAttribute('data-busy'),194)
   }
  }
 }
 for(const [id,fn] of [['talent77',click],['release77',capture],['self77',()=>command('KeyV')],['stow77',()=>close()],['exposure77',exposure],['glass77',()=>lens(portraitLens()&&mm>=24&&mm<32?16:mm<32?38:mm<46?55:mm<73?85:24)]]){
  $(id).addEventListener('click',event=>{
   // A mouse click must not leave Space bound to the shutter or skill
   // on return to play. Keep the focus path for keyboard activation.
   if((event.detail>0||event.pointerType)&&event.currentTarget===document.activeElement)event.currentTarget.blur()
   fn()
  })
 }
 return {groupLens112,open,close,command,step,move,zoom,place,apply,portrait,unframe,restore,control,
  get walkAngle(){return live&&delay&&!showSelf?xAngle:0},get active(){return live},get outside(){return live&&delay&&showSelf},get eye(){return live&&delay&&!showSelf},get lift(){return liftCurve77(u)},
  read:()=>({active:live,framed:control.active,spot:control.spot,gate,u,showSelf,ev,mm,subject,count,xAngle,yAngle,arc,tilt,orbit,pending})}
}
