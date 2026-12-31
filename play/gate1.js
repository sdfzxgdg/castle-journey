function failed(e){
 const o=document.getElementById('opening132'),b=document.getElementById('loading')
 o.hidden=false;o.classList.remove('leaving113');o.dataset.failed=''
 document.getElementById('enter113').hidden=true
 b.hidden=false;b.textContent='讀取中斷　'+e}window.addEventListener('error',e=>failed(e.message));window.addEventListener('unhandledrejection',e=>failed(String(e.reason)))