import {displayName} from './references136.mjs.js'
import {photos} from './keepsakes.mjs.js'
import {stampBook96} from './stamps96.mjs.js'
import {species104} from './wildprint104.mjs.js'
import {letters} from './after100/letters.mjs.js'

const $=id=>document.getElementById(id)
const film=$('film113'),opening=$('opening132'),enter=$('enter113')
const pause=$('pause113'),leave=$('leave113'),still=$('still113'),note=$('note113'),remains=$('left113')
const labels={start:'出發的草原',sky:'第一次展翼',bridge:'燈籠亮起的地方',sea:'潛入海底',lake:'林心湖',sand:'穿出白沙井',end:'群星記得來時路'}
const keys=Object.keys(labels)
const limit=94000
// Only save small, local frame copies. Never write to album slots or count these as wildlife photos.
function validate(frame){
 return frame&&keys.includes(frame.id)&&Number.isSafeInteger(frame.at)&&frame.at>0&&
  typeof frame.jpg==='string'&&frame.jpg.length>256&&frame.jpg.length<limit&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(frame.jpg)
}
function shot(canvas,id){
 const c=document.createElement('canvas'),r=Math.min(1,800/canvas.width,540/canvas.height)
 c.width=Math.round(r*canvas.width);c.height=Math.round(r*canvas.height)
 const ctx=c.getContext('2d',{alpha:false})
 ctx.drawImage(canvas,0,0,c.width,c.height)
 const center=ctx.getImageData(c.width/2-5,c.height/2-5,10,10).data
 if(!center.some((v,i)=>i%4!==3&&v>18))return
 for(const quality of [.78,.55,.35]){
  const frame={id,at:Date.now(),jpg:c.toDataURL('image/jpeg',quality)}
  if(validate(frame))return frame
 }
}
const pick=(a,n)=>a.length<=n?a:Array.from({length:n},(_,i)=>a[Math.round(i*(a.length-1)/(n-1))])
function overview(entries,after){
 const badges=stampBook96(entries),f=entries.flags
 const items=[[f.total-f.count,'面紅旗'],[badges.total-badges.count,'項成就'],[species104.length-entries.animals.length,'種生物未入鏡'],[letters.length-after.count,'份旅伴約定']]
 const left=items.filter(([n])=>n>0).map(([n,name])=>n+' '+name)
 return left.length?'待探索　·　'+left.join('　·　'):'紅旗、成就、生物圖鑑和旅伴約定都已收齊'
}
export function postmark113(env){
 let frames=[],began=0,revision=0,delay=0,pending=false,ready=false,hideTimer=0
 let pages=[],i=0,elapsed=0,paused=false,token=0,continued=false
 const attempts=new Map()
 const light=$('light118'),words=$('words118'),title=$('title')
 function enterWorld(){
  if(!ready||opening.hidden||enter.disabled||enter.hidden||document.getElementById('installing95'))return
  enter.disabled=true
  revealTitle()
 }
 function revealTitle(){
  opening.classList.add('leaving113')
  const reveal=()=>{
   if(!opening.classList.contains('leaving113'))return
   opening.hidden=true
   title.inert=false
   if(!title.hidden)title.focus({preventScroll:true})
  }
  if(env.still()||matchMedia('(prefers-reduced-motion:reduce)').matches)reveal()
  else setTimeout(reveal,135)
 }
 function launch(){
  if(ready||opening.hasAttribute('data-failed'))return
  ready=true
  // The update check observes rendering readiness independently of the user's OK.
  $('loading').hidden=true
  opening.dispatchEvent(new Event('worldready'))
  document.body.classList.toggle('still113',env.still())
  if(opening.hasAttribute('data-accepted'))revealTitle()
  else if(document.activeElement!==words)enter.focus({preventScroll:true})
 }
 enter.onclick=enterWorld
 function reset(q){
  enterWorld();frames=[];revision=0;pending=false;delay=0;token++
  const a=q?.reel113
  began=Number.isSafeInteger(a?.began)&&a.began>0&&a.began<=Date.now()?a.began:Date.now()
  if(Array.isArray(a?.frames))for(const p of a.frames.slice(0,keys.length)){
   if(validate(p)&&!has(p.id))frames.push({id:p.id,at:p.at,jpg:p.jpg})
  }
  continued=a?.continued===true||!!q&&!a
  attempts.clear()
  remains.hidden=true
 }
 const has=id=>frames.some(q=>q.id===id)
 function remember(source,id){
  if(!id||has(id)||!began)return
  const attempt=attempts.get(id)||{n:0,time:0}
  if(attempt.n>=3||performance.now()<attempt.time)return
  attempts.set(id,{n:attempt.n+1,time:performance.now()+380})
  try{
   const p=shot(source,id)
   if(!p)return
   frames.push(p);revision++;env.dirty()
  }catch{/* A failed thumbnail must never interrupt the journey or the actual save. */}
 }
 function write(q){
  if(!began)return
  q.reel113={began,continued,frames:frames.slice()}
  const bytes=new TextEncoder().encode(JSON.stringify(q)).length
  if(bytes>990000)q.reel113={began,continued,frames:[]}
 }
 function finish(){pending=true;delay=0}
 function run(dt,id,source,safe){
  if(!began)return
  if(!has('start')&&safe&&!pending)remember(source,'start')
  if(id)remember(source,id)
  if(!pending)return
  if(!safe){delay=0;return}
  delay+=dt
  if(delay>1&&!has('end'))remember(source,'end')
  if(delay>=1.35)show(undefined,true)
 }
 let pull=null
 function type(tag,word){
  const e=document.createElement(tag);e.textContent=word;note.append(e)
 }
 function render(){
  const row=pages[i]
  if(!row){close();return}
  elapsed=0
  const home=row.kind==='guide',group=row.cards
  film.dataset.phase=row.kind
  film.style.removeProperty('--fade')
  still.replaceChildren();note.replaceChildren()
  still.hidden=!group;note.hidden=!(home||row.kind==='thanks')
  const target=group?still:note
  target.classList.remove('play113')
  light.hidden=!group
  if(group){
   light.src=group[0].jpg
   still.dataset.size=group.length
   for(const photo of group){
    const print=document.createElement('figure'),img=new Image(),caption=document.createElement('figcaption')
    img.alt=displayName(photo.name)||'旅途留影';img.src=photo.jpg
    img.onerror=()=>{print.hidden=true}
    caption.textContent=img.alt
    print.append(img,caption);still.append(print)
   }
  }else if(home){
   type('small','風 行　・　城 堡 遠 行')
   type('h2','下一站，換誰帶路？')
   type('p','大城堡上按 O 選頭像，或入艙找旅伴按 E 換人。航行中也可以。')
   type('p','下堡按 P 試試本領。綠披風能拍照，麥麥會餵麻雀，阿禾能看風。')
   type('p','按 Esc 選「換人」到旅伴席赴約。按 M 翻開相簿，重看這趟旅行。')
   type('footer',overview(env.entries(),env.after))
  }else if(row.kind==='thanks')type('h2','謝謝這些記憶陪伴我們長大')
  if(!env.still()){void target.offsetWidth;target.classList.add('play113')}
  $('count113').textContent=group?'旅途拾影　'+row.index+' / '+row.total:''
  pause.hidden=home
  if(home&&paused){paused=false;env.score('film')}
  pause.textContent=paused?'繼續播放':'暫停'
  leave.textContent=home?'繼續探索　→':'跳過回顧　Esc'
 }
 function toggle(){
  if(pause.hidden)return
  paused=!paused;pause.textContent=paused?'繼續播放':'暫停'
  env.score(paused?'hold':'film')
 }
 function close(){
  if(!film.open)return
  token++;film.close();document.body.classList.remove('reel118')
  pages=[];pull=null;light.removeAttribute('src');still.replaceChildren();env.release();env.score('play')
  if(!env.live())return
  remains.textContent='自由探索　·　大城堡內找旅伴按 E 換人\n'+overview(env.entries(),env.after)+'\nP　本領　　M　手帳　　Esc　選單'
  remains.hidden=false
  clearTimeout(hideTimer);hideTimer=setTimeout(()=>remains.hidden=true,8500)
 }
 function show(album,live=false){
  if(film.open)return
  pending=false
  const session=++token
  env.release();remains.hidden=true;i=0;paused=false
  document.body.classList.toggle('still113',env.still())
  pull=live&&!env.still()?env.camera():null
  const intro=live?[{kind:'pull',time:pull?5.1:1.3}]:[]
  const compose=album=>{
   const shots=pick(album.filter(p=>!p.card&&p.jpg&&(continued||p.at>=began)).sort((a,b)=>a.at-b.at),13)
   const cards=[...frames.map(p=>({...p,name:continued&&p.id==='start'?'從這裡，再次出發':labels[p.id]})),...shots].sort((a,b)=>a.at-b.at)
   pages=[...intro,{kind:'thanks',time:3.3}]
   const total=Math.ceil(cards.length/4)
   for(let k=0;k<total;k++){
    const batch=cards.splice(0,Math.ceil(cards.length/(total-k)))
    pages.push({kind:'photos',cards:batch,index:k+1,total,time:batch.length>2?4.6:3.6})
   }
   pages.push({kind:'guide',time:Infinity})
  }
  compose(album||[]);render();document.body.classList.add('reel118')
  film.showModal();leave.focus({preventScroll:true});env.score('film')
  if(!album)photos().then(q=>{
   if(token===session&&i<=intro.length&&film.open)compose(q.images)
  }).catch(()=>{})
 }
 function advance(dt){
  if(!film.open||paused||document.hidden)return
  const row=pages[i]
  elapsed+=dt
  if(row.kind==='pull'){
   const u=Math.min(1,elapsed/row.time)
   pull?.(u*u*(3-2*u),dt)
   film.style.setProperty('--fade',String(Math.min(1,Math.max(0,(elapsed-row.time+1.38)/1.38))))
  }
  if(elapsed>=row.time){i++;render()}
 }
 function clearReminder(){remains.hidden=true}
 pause.onclick=toggle;leave.onclick=close
 film.oncancel=e=>{e.preventDefault();close()}
 window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(!opening.hidden&&enter.isConnected){
   if(document.getElementById('installing95'))return
   if(e.code==='Tab'){
    const scroll=words.scrollHeight>words.clientHeight
    const target=!ready||scroll&&document.activeElement===enter?words:enter
    target.focus({preventScroll:true})
   }else if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.code)){
    const step={ArrowDown:48,ArrowUp:-48,PageDown:words.clientHeight*.85,PageUp:-words.clientHeight*.85,Home:-words.scrollHeight,End:words.scrollHeight}
    words.scrollTop+=step[e.code]
   }else if(!e.repeat&&['Space','Enter','NumpadEnter'].includes(e.code))enterWorld()
  }else if(film.open){
   if(e.code==='Tab')return
   if(!e.repeat){
    if(e.code==='Escape')close()
    else if(e.code==='Enter')document.activeElement===pause?toggle():close()
    else if(e.code==='Space')toggle()
    else if(e.code==='ArrowRight'){i++;render()}
    else if(e.code==='ArrowLeft'&&i>0&&pages[i-1].kind!=='pull'){i--;render()}
   }
  }else return
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 return {launch,reset,run,finish,advance,write,clearReminder,has,show,
  get active(){return film.open},get pending(){return pending},get revision(){return revision},get started(){return ready}}
}
