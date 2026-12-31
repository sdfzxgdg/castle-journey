// Only the sheet takes over input. The world keeps running.
export function interactions(release,done){
 const sheet=document.getElementById('nearbyChoices'),actions=document.getElementById('nearbyList')
 const back=document.getElementById('nearbyCancel')
 let options=[]
 function close(){
  if(!sheet.open)return
  onBackdrop=false;sheet.close();sheet.removeAttribute('data-speaker109')
  sheet.removeAttribute('aria-describedby')
  options=[];release();done()
  if(document.activeElement?.closest('button'))document.activeElement.blur()
 }
 function choose(i){
  if(!sheet.open||!options[i])return
  const fn=options[i].run
  close();fn()
 }
 function present(rows,title='附近的互動',speaker=null){
  if(!rows.length)return
  if(rows.length===1){rows[0].run();return}
  release()
  const voice=document.getElementById('voice90')
  voice.hidden=!speaker
  voice.textContent=speaker?.line||''
  if(speaker){
   sheet.dataset.speaker109=speaker.id
   sheet.setAttribute('aria-describedby','voice90')
  }
  options=rows
  document.getElementById('nearbyTitle').textContent=title
  actions.replaceChildren(...rows.map(({id,name,note},i)=>{
   const b=document.createElement('button'),title=document.createElement('span')
   b.type='button';b.dataset.act=id;title.textContent=name;b.append(title)
   if(note){const mark=document.createElement('small');mark.textContent=note;b.append(mark)}
   b.onclick=()=>choose(i)
   return b
  }))
  sheet.showModal();sheet.scrollTop=0
  actions.firstElementChild.focus({preventScroll:true});actions.firstElementChild.classList.add('pointed')
 }
 function key(e){
  if(!sheet.open)return false
  if(e.code==='Tab')return true
  if(e.repeat){e.preventDefault();return true}
  const buttons=[...actions.children],index=buttons.indexOf(document.activeElement)
  if(e.code==='Escape')close()
  if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){
   if(index<0)close();else choose(index)
  }
  const d=['ArrowDown','ArrowRight','KeyS'].includes(e.code)?1:['ArrowUp','ArrowLeft','KeyW'].includes(e.code)?-1:0
  if(d)buttons[index<0?(d>0?0:buttons.length-1):(index+d+buttons.length)%buttons.length].focus()
  e.preventDefault();return true
 }
 actions.onfocusin=e=>{for(const item of actions.children)item.classList.toggle('pointed',item===e.target)}
 back.onfocus=()=>{for(const item of actions.children)item.classList.remove('pointed')}
 back.onclick=close;sheet.oncancel=e=>{e.preventDefault();close()}
 // A touch on an action opens the dialog at pointerdown. The browser
 // can retarget its trailing click to the newly visible backdrop.
 let onBackdrop=false
 sheet.addEventListener('pointerdown',e=>{onBackdrop=e.target===sheet})
 sheet.addEventListener('pointercancel',()=>{onBackdrop=false})
 sheet.addEventListener('click',e=>{
  const startedHere=onBackdrop
  onBackdrop=false
  if(!startedHere||e.target!==sheet)return
  const r=sheet.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 })
 return {present,key,close,get open(){return sheet.open}}
}
export function phrasing(text,locked=false){
 if(!text)return ''
 return text.replace(/\bB\s*(?=下騎|下機|結束|快速回|快轉)/g,'E ')
 .replace(/(?:按住\s*)?Q\s*\+\s*W\s*/g,locked?'W ':'Q 鎖定，W ')
 .replace(/(?:按住\s*)?J\s*\+\s*W\s*/g,'E 選潛水路線，W ')
 .replace(/放開\s*Q/g,'再按 Q')
 .replace(/鬆開\s*Q/g,'再按 Q')
 .replace(/按住\s*Q/g,'按 Q')
 .replace(/(按\s*)?\bJ\b\s*/g,'E ')
 .replace('E 看門外　·　E 轉動','E 選擇轉動或看門外')
 .replace(/E 互動　·　E /g,'E ')
}
