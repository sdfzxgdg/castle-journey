
// Accept the notice while modules load. This never marks the game ready.
;(()=>{
 const o=document.getElementById('opening132'),ok=document.getElementById('enter113')
 const status=document.getElementById('loading')
 function early(){
  if(o.hasAttribute('data-failed')||ok.disabled)return
  o.dataset.accepted=''
  ok.disabled=true;ok.hidden=true;status.hidden=false
 }
 function key(e){
  if(!document.getElementById("retry137").hidden||e.metaKey||e.ctrlKey||e.altKey||!['Enter','NumpadEnter','Space'].includes(e.code))return
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)early()
 }
 const retry=document.getElementById('retry137')
 retry.onclick=e=>{e.preventDefault();location.reload()}
 window.addEventListener('keydown',e=>{
  if(retry.hidden||o.hidden)return
  if(e.code==='Tab'){e.preventDefault();e.stopImmediatePropagation();retry.focus()}
  if(document.activeElement===retry&&['Space','Enter','NumpadEnter'].includes(e.code)){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)retry.click()
  }
 },true)
 ok.addEventListener('click',early)
 window.addEventListener('keydown',key,true)
 ok.disabled=false
 ok.focus({preventScroll:true})
 o.addEventListener('worldready',()=>{
  ok.removeEventListener('click',early)
  window.removeEventListener('keydown',key,true)
 },{once:true})
})()
