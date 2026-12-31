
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
  if(e.metaKey||e.ctrlKey||e.altKey||!['Enter','NumpadEnter','Space'].includes(e.code))return
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)early()
 }
 ok.addEventListener('click',early)
 window.addEventListener('keydown',key,true)
 ok.focus({preventScroll:true})
 o.addEventListener('worldready',()=>{
  ok.removeEventListener('click',early)
  window.removeEventListener('keydown',key,true)
 },{once:true})
})()
