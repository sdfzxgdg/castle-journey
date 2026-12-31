function failed(message){
 const o=document.getElementById('opening132'),b=document.getElementById('loading')
 o.hidden=false;o.classList.remove('leaving113');o.dataset.failed=''
 document.getElementById('enter113').hidden=true
 b.hidden=false;b.textContent=message
 const retry=document.getElementById('retry137')
 retry.hidden=false
 retry.focus({preventScroll:true})
}
addEventListener('error',()=>failed('旅程中斷，請重試。'))
addEventListener('unhandledrejection',()=>failed('旅程中斷，請重試。'))
