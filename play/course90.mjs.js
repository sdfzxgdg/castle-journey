import {display101,keyFeedback125} from './guide101.mjs.js?v=137s4'
// Match actions to outcomes. A player can detour, skip or return to a page.
// The existing fieldbook owns the full key and touch tables.
const steps=[
 ['meet','草原初遇','在木籬旁打卡、認識小滿，再走到梯口','W A S D 移動，拖曳環看','起步'],
 ['board','搭上城堡','在放下的梯子旁登堡','E 登堡','城堡'],
 ['split','穿過花田','在平地停穩，拆出小城堡','E 拆分','城堡'],
 ['runway','去迎風跑道','先上路，再讓小堡自己走','按住 W 再點 Q，鬆手續行','引路'],
 ['join','準備展翼','抵達跑道，停穩後召回零件','E 重組大堡','城堡'],
 ['fly','第一次飛行','在跑道重組大堡，下堡找阿禾學展翼，再回到空地','F 展翼，空白鍵升高，X 下降','海空'],
 ['map','手帳的下一站','選推薦地點，或先去別處探險','M 手帳，選下一站出發','引路'],
 ['land','找空地停靠','等城堡自動降落，或手動找空地','等待自動停靠，或按 F 降落','海空'],
 ['walk','下堡散步','等大堡收翼後下去走走','G 下堡，Z 跟隨或停駐','城堡'],
 ['view','用自己的眼睛看','在戶外換一次視角，再看向腳下','V 切換視角，拖曳環看','起步'],
 ['flag','尋找紅旗','選單的收藏頁可以標出附近的紅旗','走近紅旗，按 E 體驗','引路'],
 ['friend','多一雙腳印','在收藏頁找旅伴，先聽對方說話','E 交談，再邀請同行','起步'],
 ['photo','旅途第一張照片','綠披風可取景或自拍。快門存好後收起，從手帳「照片」翻看相簿和生物圖鑑。其他旅伴使用本領，拍照請選「選單 → 旅途 → 拍照」','P 取景，V 自拍，E 拍照，P 或 Esc 收起。M → 照片','紀錄'],
 ['ride','試一次搭乘','到跑道試飛木翼機，或到林心湖的林坡騎鹿','E 搭乘，W 出發，W + Q 回程，E 下騎或結束試飛','騎乘'],
 ['cabin','到城堡裡走走','進駕駛室，往後走到起居室','I 入艙，S 往後走','城堡'],
 ['dive','從水面下潛','到海底王國的雙燈間，先跟泡泡學放艇','E 放艇，W 前進，X 下潛','海空'],
 ['wolf','溪畔的白狼','在魔法森林下堡，沿溪走到樹根旁，靜候白狼現身','按住 W 點 Q，停步後按 E 回應','引路'],
 ['elder','谷地的蹄印','從溪邊選山徑，留意樹谷裡的巨獸','E 選山徑，按住 W 點 Q，停下後 E 呼喚','引路'],
 ['deer','林坡的耳朵','沿山徑繼續走，停下來和草叢裡的鹿打招呼','按住 W 點 Q，停步後 E 招呼','騎乘'],
 ['lake','林心湖的腳步','循山徑走到水際，在湖畔靜靜等候','按住 W 點 Q 到湖畔，停步觀察','引路'],
 ['return','回家吃早餐','回到完整大堡，找起居室右後方的廚房','I 入艙，E 煮飯，再端到桌邊','城堡'],
 ['lead','換一位帶路','旅伴席可看地圖找人。十人到齊後，在大堡選「換人」或入艙找旅伴','O 換人','紀錄']
]
export function course(open,manual,touch,physical,navigating,completed){
 const el=id=>document.getElementById(id),pin=el('trail90'),card=el('course90')
 let skip=false,enabled=false,done=new Set(),at=0,review=-1,armed
 if(physical)keyFeedback125(pin,physical)
 // A lesson selected out of order is a temporary focus. A replay must
 // not remove earned progress or skip earlier lessons in the journal.
 let focus=-1,complete=false,celebrate=false,photoTip=false
 function advance(){
  const first=steps.findIndex(([id])=>!done.has(id)&&!(skip&&id==='split'))
  complete=first<0
  at=focus>=0?focus:complete?steps.length:first
 }
 function hit(k){
  if(done.has(k)&&steps[focus]?.[0]!==k)return
  // Only a presented task can chime. Restores, replays and passive credits stay quiet.
  const ring=enabled&&armed===k&&!done.has(k)&&!pin.hasAttribute('data-yield')
  if(armed===k)armed=undefined
  const previous=complete
  done.add(k)
  if(steps[focus]?.[0]===k)focus=-1
  advance()
  if(enabled&&!previous&&complete)celebrate=true
  if(ring)completed?.(k)
 }
 function start(saved,story){
  enabled=saved?.on===true||story
  const entries=new Set(Array.isArray(saved?.steps)?saved.steps:[])
  done=new Set(steps.filter(([key])=>entries.has(key)).map(a=>a[0]))
  if(!saved&&!story)for(const [key] of steps.slice(0,5))done.add(key)
  skip=saved?.skipSplit===true;focus=-1;celebrate=false;advance();armed=undefined;review=-1
  pin.hidden=true;photoTip=false
 }
 function observe(state,prior,hint,guide){
  for(const k in state)if(k!=='blocked'&&state[k])hit(k)
  const custom=enabled&&!state.blocked&&focus<0?guide?.(done):null
  pin.hidden=!enabled||custom===false||!custom&&at===steps.length||state.blocked
  photoTip=custom?.lesson==='photo'
  if(pin.hidden)return
  armed=steps[at]?.[0]
  const info=steps[at]?.[0]===prior&&hint
  display101(pin,custom||{
   title:info?.title||steps[at][1],detail:info?.detail||info||steps[at][touch()?2:3],
   section:'旅行課　'+(at+1)+' / '+steps.length
  },touch(),physical,navigating?.())
 }
 function list(){
  card.hidden=false;card.replaceChildren()
  const create=(tag,label,fn)=>{
   const el=document.createElement(tag);el.textContent=label
   if(fn)el.onclick=fn
   return el
  }
  const i=review>=0?review:Math.min(at,steps.length-1)
  const [key,title,task,keys,topic]=steps[i]
  const pick=create('select','')
  pick.setAttribute('aria-label','選擇旅行課')
  for(const [j,[id,name]] of steps.entries())pick.add(new Option((j+1)+'　'+name+(done.has(id)?'　✓':''),j))
  pick.value=i
  pick.onchange=()=>{review=+pick.value;list();card.querySelector('select').focus()}
  const line=create('div',''),go=create('button',done.has(key)?'再練這一課':'跟著這一課',()=>{
   if(key==='split')skip=false
   focus=i;advance();enabled=true;armed=undefined;open('play')
  })
  go.id='follow90'
  const toggle=create('button',enabled?'收起引導':'繼續引導',()=>{
   enabled=!enabled;armed=undefined;open('play')
  })
  toggle.id='toggle90'
  const next=create('button','下一課',()=>{review=(i+1)%steps.length;list();el('next90').focus()})
  next.id='next90'
  line.append(go)
  if(key==='lead'||key==='friend'){
   const crew=create('button',key==='lead'?'打開換人選單':'打開旅伴席',()=>el(key==='lead'?'switchPage':'myCrew').click())
   crew.id='visitCrew97';line.append(crew)
  }
  line.append(next,toggle)
  card.append(pick,create('p',task+(touch()?'。':'。'+keys)),line)
  manual(touch(),topic)
 }
 function title(){
  el('learn90').textContent='旅行課　·　'+(at<steps.length?steps[at][1]:'已走完引導')+'　›'
 }
 function tour(live,topic){
  card.hidden=!live
  if(live){review=photoTip?steps.findIndex(([id])=>id==='photo'):-1;list()}
  else manual(touch(),topic)
 }
 el('learn90').onclick=()=>el('tourPage').click()
 pin.onclick=()=>{pin.blur();open('help','tour')}
 function skipSplit(){skip=true;if(steps[focus]?.[0]==='split')focus=-1;advance()}
 function cheer(){if(!celebrate)return false;celebrate=false;return true}
 const read=()=>({on:enabled,skipSplit:skip,steps:[...done]})
 return {get complete(){return complete},start,observe,hit,title,tour,skipSplit,cheer,read,guiding:()=>enabled&&focus<0,next:()=>enabled?steps[at]?.[0]:null,
  save:read}
}

// A short optional stop in the opening, independent of route and save schema.
// Only journal's confirmed write can select an image. A second exposure can
// replace the choice until the player actually looks at it in the book.
export function firstPhoto128(prefs){
 const el=id=>document.getElementById(id)
 const tip=el('expose77'),film=el('finder77'),tab=el('prints104')
 let available=false,offered=false,selected
 function clear(){
  if(tip.textContent)tip.textContent=''
  film.removeAttribute('data-lesson128')
  tab.removeAttribute('data-lesson128')
 }
 function start(story){
  available=story;offered=false;selected=undefined;clear()
 }
 function offer(moving,taken){
  if(!available)return
  if(moving||taken&&selected==null){
   if(offered||taken)start(false)
   return
  }
  offered=true
  if(selected!=null)return {lesson:'photo',section:'草原　·　旅行手帳',key:'M',
   title:prefs.touch?'翻開手帳，點「'+(tab.getAttribute('aria-label')||'照片')+'」':'翻開手帳，按 Enter 看照片',
   detail:'選「照片」會翻到剛才那張，也可以往前走'}
  return {lesson:'photo',section:'草原　·　第一張照片',key:'P',
   title:'舉起相機，或往前走',detail:'取景後按 E 拍照，也可以直接走向城堡',
   touch:'點相機，再點快門。也可以直接走向城堡'}
 }
 function frame(visible,shooting,selfie){
  if(!available)return
  if(!visible){start(false);return}
  if(!shooting||!offered){
   if(film.hasAttribute('data-lesson128'))clear()
   return
  }
  const done=selected!=null
  const text=done?(prefs.touch?'點「收起」，回到草原':'按 P 或 Esc 收起相機'):
   (prefs.touch?'點「快門」拍照':'按 E 拍照')+(selfie?'':prefs.touch?'，也能點「自拍」':'，也能按 V 自拍')
  if(tip.textContent===text)return
  tip.textContent=text
  film.dataset.lesson128=done?'close':'shoot'
 }
 function map(){
  tab.toggleAttribute('data-lesson128',selected!=null)
  if(selected!=null)tab.focus({preventScroll:true})
 }
 return {start,offer,frame,map,target:()=>selected,
  stored(at){if(available&&offered)selected=at},
  viewed(at){if(selected==null||selected!==at)return false;start(false);return true}}
}
