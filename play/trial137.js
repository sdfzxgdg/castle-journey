(() => {
 const gate=document.getElementById('opening132'),note=document.getElementById('loading')
 const retry=document.getElementById('retry137')
 if(matchMedia('(pointer: coarse)').matches) document.body.classList.add('phone137')
 if(document.getElementById('enter113').disabled&&!gate.hasAttribute('data-accepted')){
  failed('無法啟動遊戲，請重新載入。')
  return
 }
 const packs=document.body.classList.contains('phone137')?23:25
 let done=false,count=0,scripts=0,last=performance.now(),observer
 const status=message=>{
  if(done||gate.hasAttribute('data-failed'))return
  last=performance.now()
  retry.hidden=true
  if(note.textContent!==message)note.textContent=message
 }
 status('正在讀取遊戲…')
 if(window.PerformanceObserver){
  try{
   observer=new PerformanceObserver(list=>{
    if(done||count)return
    for(const r of list.getEntries())if(/\.js(?:\?|$)/.test(r.name))scripts++
    if(scripts)status(scripts<500?'正在讀取遊戲…':'正在整理場景…')
   })
   observer.observe({entryTypes:['resource']})
  }catch{}
 }
 function loaded(){
  count++
  if(count===1)observer?.disconnect()
  status(count<packs-2?'正在載入山海與城堡　'+count+' / '+packs:count<packs?'正在準備旅人　'+count+' / '+packs:'正在繪製第一幕…')
 }
 function reconnect(){status('正在重試下載…')}
 addEventListener('packdone137',loaded)
 addEventListener('packretry137',reconnect)
 // No automatic reload. Large worlds may still finish on a slower connection.
 const watch=setInterval(()=>{
  if(gate.hasAttribute('data-failed')){clearInterval(watch);return}
  if(!document.hidden&&performance.now()-last>20000&&gate.hasAttribute('data-accepted')){
   retry.hidden=false
   if(!navigator.onLine)note.textContent='網路已中斷，連線後請重試。'
  }
 },1000)
 gate.addEventListener('worldready',()=>{
  done=true;observer?.disconnect();clearInterval(watch);retry.hidden=true
  removeEventListener('packdone137',loaded)
  removeEventListener('packretry137',reconnect)
 },{once:true})
 addEventListener('error',e=>{
  if(e.target?.tagName==='SCRIPT')failed('無法載入旅程，請確認網路連線。')
 },true)
 document.addEventListener('webglcontextlost',()=>failed('畫面已中斷，請關閉其他分頁後重試。'),true)
})()

// Browser controls are outside the game. Only request fullscreen on a tap.
;(() => {
 const root=document.documentElement, box=document.getElementById('screen137')
 const button=document.getElementById('expand137'), tips=document.getElementById('tips137')
 const standalone=matchMedia('(display-mode: standalone)')
 const touch=matchMedia('(pointer: coarse)')
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
 const active=()=>document.fullscreenElement || document.webkitFullscreenElement
 const canEnter=()=>document.fullscreenEnabled && root.requestFullscreen ||
    document.webkitFullscreenEnabled && root.webkitRequestFullscreen
 function render(){
  box.hidden=!touch.matches || !!navigator.standalone || standalone.matches ||
    !(apple || canEnter() || active())
  tips.hidden=true
  button.setAttribute('aria-expanded','false')
  button.textContent=active()?'離開全螢幕':canEnter()?'全螢幕':'如何隱藏 Safari 工具列'
 }
 function explain(){
  if(!apple){
   document.getElementById('toolbar137').textContent='瀏覽器未能切換全螢幕，請用瀏覽器選單調整顯示。'
   document.getElementById('install137').hidden=true
  }
  tips.hidden=false
  button.setAttribute('aria-expanded','true')
 }
 button.addEventListener('click',async()=>{
  if(!tips.hidden){render();return}
  try{
   if(active())await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
   else if(canEnter())await canEnter().call(root)
   else explain()
  }catch{explain()}
 })
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,render)
 for(const event of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(event,explain)
 for(const mode of [standalone,touch])mode.addEventListener('change',render)
 render()
})()
