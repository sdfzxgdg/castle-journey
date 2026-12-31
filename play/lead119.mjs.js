// Non-modal. Never change page or release the pilot's controls.
export function lead119({friends,party,allowed,reason,booked,select,notice,leadKey128}){
 const $=id=>document.getElementById(id)
 const toggle=$('swap119'),bar=$('leads119'),row=$('faces119')
 const people=[{id:0,name:'綠披風'},...friends]
 let cursor=0
 const ready=()=>allowed()&&friends.every(p=>party.has(p.id))
 function close(){
  if(bar.hidden)return
  if(bar.contains(document.activeElement)||document.activeElement===toggle)document.activeElement.blur()
  bar.hidden=true;toggle.setAttribute('aria-expanded','false')
 }
 function sync(){
  const display=ready()
  if(toggle.hidden===display)toggle.hidden=!display
  if(!bar.hidden&&(!display||reason()))close()
 }
 function highlight(id,focus){
  cursor=id
  for(const b of row.children){
   const current=+b.dataset.id===id
   b.tabIndex=current?0:-1
   b.classList.toggle('target119',current)
   if(current&&focus)b.focus({preventScroll:true})
  }
 }
 function choose(p){
  if(bar.hidden||!ready()){close();return}
  const why=reason()
  close()
  if(why){notice(why);return}
  if(p.id!==party.lead&&select(p.id))notice(p.name+'帶路　·　'+leadKey128(p.id))
 }
 function open(keyboard){
  if(!bar.hidden){close();return}
  if(!ready())return
  const why=reason()
  if(why){notice(why);return}
  if(!row.childElementCount){
   for(const p of people){
    const b=document.createElement('button'),img=new Image(),name=document.createElement('span')
    b.type='button';b.dataset.id=p.id
    img.src='assets/travel/'+p.id+'.png';img.alt='';img.width=48;img.height=48
    name.textContent=p.name;b.append(img,name)
    b.onclick=()=>choose(p)
    row.append(b)
   }
  }
  for(const b of row.children){
   const on=+b.dataset.id===party.lead
   b.setAttribute('aria-current',String(on))
   b.setAttribute('aria-label',people[b.dataset.id].name+(on?'，帶路中':'，換人帶路'))
  }
  $('swapNote119').hidden=!booked()
  bar.hidden=false;toggle.setAttribute('aria-expanded','true')
  highlight(party.lead,keyboard)
  if(!keyboard)toggle.blur()
 }
 function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return false
  const k=e.code
  if(k==='KeyO'&&ready()){
   if(!e.repeat)open(true)
  }else if(bar.hidden)return false
  else if(k==='Escape')close()
  else if(k==='Enter'||k==='KeyE'||k==='Space'){
   if(!e.repeat)choose(people[cursor])
  }else if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k)){
   const delta=k==='ArrowLeft'||k==='ArrowUp'?-1:1
   highlight((cursor+delta+people.length)%people.length,true)
  }else{
   if(!['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(k))close()
   return false
  }
  e.preventDefault();return true
 }
 toggle.onclick=e=>open(!e.detail)
 document.addEventListener('pointerdown',e=>{
  if(!bar.hidden&&!bar.contains(e.target)&&!toggle.contains(e.target))close()
 },true)
 return {sync,key,close}
}
