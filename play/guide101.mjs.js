import {forestTrack} from './ridge.mjs.js'
// A detour earns exactly the same credit as following the suggested itinerary.
export const free109=Object.freeze([10,12,13,17,18,19,20])
export const route101=Object.freeze([0,1,16,14,3,4,5,6,21,11,15,7,22,8,23,2,9])
export function itinerary101(stamps,met,friendPins,learned,passage={}){
 const done=new Set(stamps),guests=new Set(met)
 for(const [i,id] of route101.entries()){
  const friend=friendPins.indexOf(id)
  const flag=done.has(id),need=friend>0&&!guests.has(friend)
  const track=id===7&&forestTrack(learned)
  const finale=flag&&!need&&(id===23&&!passage.shaft?'shaft':id===9&&!passage.garden?'garden':null)
  if(!flag||need||track||finale||id===21&&!learned.includes('dive')){
   return {i,id,flag,friend:flag&&need?friend:null,track,finale,previous:i?route101[i-1]:null}
  }
 }
 return null
}
const buttons={Q:'引路',E:'互動',G:'下堡',I:'入艙',S:'後退',W:'前推',Shift:'推到底',K:'儲存',V:'視角',M:'手帳',F:'起飛',P:'相機',N:'回聲',O:'換人',Z:'跟隨',Esc:'選單',X:'下潛',空白:'上升','W+Q':'↑ 導航','W+Shift':'推到底'}
const touchWords=s=>s.replace(/按住 W (?:再)?點 Q|W\s*\+\s*Q/g,'上拉至導航框放手').replace(/\b(Shift|Esc|[QEGISWKVMPNFOXZ])\b/g,k=>buttons[k])
const holds=new Set(['W','S','A','D','Shift','X','空白'])
const codes=k=>k==='Shift'?['ShiftLeft','ShiftRight']:[k==='Esc'?'Escape':k==='空白'?'Space':'Key'+k]
function firstKey(detail){
 const match=detail.match(/\b(W\s*\+\s*Q|Shift|Esc|[A-Z])\b|空白鍵/)
 if(!match)return ''
 if(match[0]==='空白鍵')return '空白'
 if(match[0]==='W'&&/按住 W (?:再)?點 Q/.test(detail))return 'W+Q'
 return match[0].replaceAll(' ','')
}
// A tap may be shorter than a HUD update. Show its travel on keydown,
// without consuming events or changing the game's own physical key set.
export function keyFeedback125(pin,physical){
 const redraw=e=>{
  const box=pin.children[3]
  if(!box||box.dataset.demo==='touch'||e.type==='keydown'&&(e.repeat||e.altKey||e.metaKey||e.ctrlKey))return
  for(const cap of box.children){
   if(cap.tagName!=='KBD')continue
   const ids=codes(cap.textContent)
   if(e.type==='blur')cap.removeAttribute('data-down')
   else if(ids.includes(e.code))cap.toggleAttribute('data-down',e.type==='keydown'||ids.some(id=>id!==e.code&&physical.has(id)))
  }
 }
 for(const name of ['keydown','keyup','blur'])window.addEventListener(name,redraw,{passive:true})
}
function drawKeys(box,face,pad,physical){
 const keys=face?face.split('+'):[]
 const demo=pad?'touch':keys.length>1?'pair':holds.has(face)?'hold':'tap'
 if(box.dataset.demo===demo&&box.dataset.face===face)return
 box.dataset.demo=demo;box.dataset.face=face
 box.replaceChildren()
 for(const [i,k] of keys.entries()){
  if(!pad){
   const verb=document.createElement('i')
   verb.textContent=holds.has(k)?i?'加按':'按住':i?'再點':'輕按'
   box.append(verb)
  }
  const cap=document.createElement('kbd')
  cap.textContent=k
  cap.dataset.motion=pad?'touch':holds.has(k)?'hold':i?'second':'tap'
  if(!pad&&codes(k).some(id=>physical?.has(id)))cap.setAttribute('data-down','')
  box.append(cap)
 }
}
export function display101(pin,entry,pad,physical,navigating=false){
 const {title,detail='',section}=entry
 const key=entry.key??firstKey(detail)
 // While navigating, pressing Q again cancels. Don't animate the cancel key as the next objective.
 const guiding=navigating&&(key==='Q'||key==='W+Q'||key==='W')
 const sequence=key==='Shift'&&detail.includes('W')?'W+Shift':key
 const mapTouch=pad&&key==='M'&&!document.getElementById('radar').hidden
 const autoTouch=pad&&key==='W+Q'&&!guiding
 const face=autoTouch?'↑ 導航':mapTouch?'小地圖':guiding?'':pad?(entry.pad??buttons[key]??''):sequence
 const caption=autoTouch?'搖桿上拉到導航框，放手前進':mapTouch?'點右上角小地圖開手帳':pad?(entry.touch??touchWords(detail)):detail
 const label=guiding&&!title.includes('放手')?'自動前進中　·　'+title:title
 const head=section+'　›'
 const [topic,goal,more]=pin.children
 if(topic.textContent===head&&goal.textContent===label&&more.textContent===caption&&pin.dataset.key101===face&&pin.hasAttribute('data-pad125')===!!pad)return
 topic.textContent=head
 goal.textContent=label
 more.textContent=caption
 pin.toggleAttribute('data-pad125',!!pad)
 pin.dataset.key101=face
 let box=pin.children[3]
 if(!box){box=document.createElement('b');box.setAttribute('aria-hidden','true');pin.append(box)}
 drawKeys(box,face,pad,physical)
 pin.setAttribute('aria-label',[section,box.textContent,label,caption,'展開旅行課程'].filter(Boolean).join('，'))
}

// Preserve pre-112 credits by pin, never by the old chapter number.
export function carry112(previous){
 const stamps=new Set(Array.isArray(previous?.flags?.ids)?previous.flags.ids:[])
 const legacy=previous&&!previous.journey112
 return {shaft:previous?.journey112?.shaft===true||!!(legacy&&stamps.has(23)),
  garden:previous?.journey112?.garden===true||!!(legacy&&stamps.has(9)),
  letters:previous?.journey112?.letters===true}
}
