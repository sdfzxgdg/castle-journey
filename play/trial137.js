(() => {
  const gate = document.getElementById('opening132'), note = document.getElementById('loading')
  const small = matchMedia('(pointer: coarse)').matches
  const status = message => {
    if(!gate.hasAttribute('data-failed') && !window.ready) note.textContent = message
  }
  if (small) document.body.classList.add('phone137')
  let count = 0
  const onLoad = new PerformanceObserver(events => {
    for (const entry of events.getEntries()) {
      if (entry.name.endsWith('.bin')) count++
    }
    if(count) status(count < 12 ? '正在載入山海與森林…' : '正在準備城堡與旅人…')
  })
  onLoad.observe({entryTypes:['resource']})
  gate.addEventListener('worldready',()=>onLoad.disconnect(),{once:true})
  window.addEventListener('error',event=>{
    if (event.target?.tagName === 'SCRIPT') failed('無法載入旅程，請確認連線後重新整理。')
  },true)
  document.addEventListener('webglcontextlost',()=>failed('畫面已中斷，請關閉其他分頁，再重新整理。'),true)
})()
