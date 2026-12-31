import {labels} from './labels136.mjs.js'
import {reference,showSources} from './references136.mjs.js'
const langs=['zh-Hant','ja','en']
function masthead(i){
 const title=$('filmTitle'),byline=document.querySelector('.front .subtitle')
 title.textContent=['風行・城堡遠行','風をたどる城の旅','Castle Journey'][i]
 title.lang=langs[i]
 byline.textContent=i===2?'風行・城堡遠行':'Castle Journey'
 byline.lang=langs[i===2?0:2]
 document.title=title.textContent+' · '+byline.textContent
 $('credits136').querySelector('summary').textContent=['原作參考與致謝','参考作品とクレジット','References & credits'][i]
 showSources($('sources136'),i)
}
// The original scans are never re-rasterised. A CSS mask shows the pencil
// marks from a single rectangle. Keep live controls, accessible names and map coordinates.
import {boxes} from './rects106.mjs.js'
import {pins} from './routes.mjs.js'
import {refreshMap} from './cartography.mjs.js'
const $=id=>document.getElementById(id)
const captions={
 labels:['旅行手帳 地圖 成就 照片 返回 見聞 出發 標記 上一頁 下一頁','たびノート ちず きろく しゃしん もどる おもいで いこう しるし まえ つぎ','My-trip Map Badges Photos Back Stories Go Mark Prev Next'],
 tools:['看地圖 隧道口 回城堡 停下 小心燙 相簿 生物圖鑑 旅途回顧 明信片 旅伴 紅旗 筆記 到訪 未訪 城堡 自選位置 地標 頁','ちずだけ トンネル おうちへ とまる あついよ アルバム いきもの ふりかえる はがき なかま あかい旗 メモ いった まだ おしろ ここ めじるし ページ','Map-only Tunnel Go-home Stop Hot Album Wildlife Memories Postcard Friends Flags Notes Visited Not-yet Castle Here Places Page'],
 paths:['下堡走走 回堡出發 走過去 不能走 下一站 去這裡 找到了 點地圖出發 按Esc取消 外環 南坡 怎麼去 拍張照吧 我的位置 路線 放大看 好想去','おりて歩く おしろから あるこう いけない つぎは ここへ みつけた ちずをタップ Escでやめる そとがわ 南の坂 どう行く とろう いまここ みち おおきく いきたい','Get-off Via-castle Walk Wait Next-stop Go-here Found Tap-to-go Esc-to-stop Outer-ring South-slope How-to-go Take-a-photo I’m-here Route Enlarge Let’s-go']
}
const places=[pins.map(x=>x[0]),'湖畔の原 風見滑走路 雪の鉱山 楠の里 鐘坂港 白崖の岬 丘の家 魔法の森 風車谷 雲根の城 雪の峠 東の岬 南の入り江 北の風道 潮の屋敷 湖の石塔 赤い花の丘 南のドック 谷の鉄村 島のホテル 西の坂 海底王国 森の湖 白砂の井戸'.split(' '),"Lake Meadow|Windsock|Snow Mine|Camphor Hill|Bell Port|Chalk Cape|Hill House|Magic Woods|Mill Vale|Cloudkeep|Snow Pass|East Cape|South Bay|North Wind|Tide Manor|Lake Tower|Poppy Hill|South Dock|Iron Village|Island Inn|West Slope|Sea Kingdom|Forest Lake|Sand Well".split('|')]
let lang=0
try{lang=Math.max(0,['0','1','2'].indexOf(localStorage.getItem('diaryLabels106')))}catch{}
function ink(el,src,n,h,limit=180,column=lang){
 if(!el)return
 const num=src==='digits'
 const [x,y,w,t]=num?boxes.digits[n]:boxes[src][column][n]
 const label=num?String(n):src==='names'?places[lang][n]:!captions[src]?el.textContent:captions[src][lang].split(' ')[n].replaceAll('-',' ')
 // The old handwritten sheet embeds several legacy names. Never draw those cells.
 const glyph=src==='names'&&labels[lang+'-'+n]
 if(glyph){
  const [units,sheet]=glyph
  const scale=Math.min(limit/units,h/18)
  el.classList.add('ink106')
  el.style.setProperty('--sheet106',sheet)
  el.style.setProperty('--width106',units*scale+'px')
  el.style.setProperty('--height106',20*scale+'px')
  el.style.setProperty('--size106','100% 100%')
  el.style.setProperty('--offset106','center')
  el.dataset.pencil=label
  return
 }
 delete el.dataset.pencil
 const factor=Math.min(h/t,limit/w)
 el.classList.add('ink106')
 const props={sheet:'url('+ (num?'tools':src)+'106.png)',width:w*factor+'px',height:t*factor+'px',size:102400/w+'% '+153600/t+'%',offset:(x*100/(1024-w))+'% '+(y*100/(1536-t))+'%'}
 for(const k in props)el.style.setProperty('--'+k+'106',props[k])
 if(el.matches('button,summary'))el.setAttribute('aria-label',label)
}
const statics={
 labels:['title106 bookTitle','atlas104 map104','stamps104 badges104','prints104 photos104','back back2','','','go','earlier105','later105'],
 tools:['','clue','returnHome','stopRoute','hot106','all104','species104','recap104','card104'],
 paths:['','','','','','','','','','skyExpress','skyAscent','how106']
}
function counter(el,value){
 const frag=document.createDocumentFragment()
 for(const ch of value){
  const cell=document.createElement('i')
  if(/\d/.test(ch))ink(cell,'digits',+ch,17,13)
  else if(ch==='/'||ch==='.')cell.className=ch==='/'?'slash106':'dot106'
  else continue
  frag.append(cell)
 }
 el.replaceChildren(frag)
}
const compact=()=>innerWidth<851||innerHeight<591
function tally(el,value){
 let digits=el.querySelector('.tally106')
 if(!value){digits?.remove();return}
 if(!digits){
  digits=document.createElement('span')
  digits.className='tally106';digits.setAttribute('aria-hidden','true')
  el.append(digits)
 }
 if(digits.dataset.value!==value){counter(digits,value);digits.dataset.value=value}
}
const ratio=el=>el.textContent.match(/\d+\s*\/\s*\d+/)?.[0]
let pinLanguage,pinScale
function namePins(small){
 if(lang===pinLanguage&&small===pinScale)return
 const buttons=document.querySelectorAll('#worldMap button')
 if(buttons.length===pins.length){pinLanguage=lang;pinScale=small}
 buttons.forEach((b,k)=>{
  ink(b.firstElementChild,'names',k,small?13:16,small?63:91)
  b.title=places[lang][k];b.setAttribute('aria-label',b.title)
  const o=$('destination').options[k]
  if(o&&o.label!==b.title)o.label=b.title
 })
}
function decorate(){
 if($('map').hidden)return
 const small=compact(),i=$('destination').selectedIndex
 namePins(small)
 const source=$('source136')
 source.lang=langs[lang];source.textContent=reference(i,lang);source.hidden=!source.textContent
 ink($('place106'),i<0?'tools':'names',i<0?15:i,small?23:34,small?145:220)
 ink($('chapter'),'paths',$('mapHelp').textContent.startsWith('主線')?4:5,20,130)
 const progress=ratio($('mapHelp'))
 $('goal106').hidden=!progress
 if(progress)counter($('goal106'),progress)
 const auto=['下堡步行','回堡再出發','步行前往','暫不能步行'].indexOf($('autoGo').textContent)
 if(auto===-1||auto===1)ink($('autoGo'),'stickers',auto===1?18:17,23,small?84:144)
 else ink($('autoGo'),'paths',auto,23,small?79:132)
 const plain=$('map').classList.contains('plain')
 ink($('layers'),plain?'tools':'paths',plain?16:15,19,82)
 ink($('trail'),'labels',$('log').hidden?5:1,20,73)
 const distance=$('mileage').textContent.match(/([\d.]+)\s*(km|m)/)
 const out=$('pencilDistance')
 out.hidden=!distance
 if(distance){
  counter(out,distance[1])
  out.dataset.unit=distance[2]
  const d=['北','東北','東','東南','南','西南','西','西北'].indexOf($('mileage').textContent.split('　')[0])
  out.style.setProperty('--heading',d*45+'deg')
 }
 const legend=[['paths',13],['tools',14],['tools',12],['tools',13],['paths',14]]
 document.querySelectorAll('.legend span').forEach((s,k)=>ink(s,...legend[k],small?11:15,small?40:69))
 if(!$('log').hidden){
  for(const tag of $('entries').querySelectorAll('small[data-pin]')){
   tag.textContent=reference(+tag.dataset.pin,lang)||['自由探索','自由探索','Free exploration'][lang]
  }
  ink($('log').querySelector('h3'),'labels',5,23)
  for(const b of $('entries').querySelectorAll('b')){
   const k=places[0].indexOf(b.textContent)
   if(k>=0)ink(b,'names',k,21)
  }
 }
 refreshMap()
}
function album(){
 if(!$('help').classList.contains('paper104')||$('help').hidden)return
 if(!$('collectPanel').hidden){
  Array.from($('albumTabs').children).forEach((b,i)=>{
   ink(b,i===2?'labels':'tools',i===2?2:i+9,20,91)
   tally(b,compact()?null:ratio(b))
  })
  const root=$('collectionList')
  if(root.classList.contains('discover96')){
   const groups=root.querySelectorAll('summary b'),titles=root.querySelectorAll('.stamps96 strong')
   // Only use this sheet with the complete 7-section edition.
   if(groups.length===7&&titles.length===36){
    groups.forEach((el,i)=>{
     ink(el,'stickers',i,23,165)
     const progress=el.nextElementSibling
     progress.classList.add('pencilled106')
     tally(progress,ratio(progress))
    })
    titles.forEach((el,i)=>{
     ink(el,i<6?'stickers':'stamps',i<6?i+7:i-6,21,compact()?105:157)
     const status=el.nextElementSibling
     if(status?.textContent.includes('解鎖'))ink(status,'stickers',el.closest('.earned96')?14:15,16,68)
    })
   }
  }else if(root.classList.contains('seals')){
   for(const el of root.querySelectorAll('summary b')){
    const k=places[0].indexOf(el.textContent)
    if(k>=0)ink(el,'names',k,21)
   }
  }
 }
 if(!$('photoPanel').hidden){
  for(const s of $('prints').querySelectorAll('button:not(:disabled)>span')){
   const k=places[0].findIndex(name=>s.textContent.startsWith(name))
   if(k>=0)ink(s,'names',k,19,126)
   else if(s.textContent.includes('明信片'))ink(s,'tools',8,18,124)
  }
  for(const el of $('prints').querySelectorAll('button:disabled>span')){
   if(!el.textContent.startsWith('未發現'))continue
   ink(el,'stickers',13,17,85);tally(el,el.textContent.match(/\d+/)?.[0])
  }
  const status=$('photoStatus'),count=!status.textContent.includes('無法')&&ratio(status)
  $('rollCount106').hidden=!count
  if(count)counter($('rollCount106'),count)
  if(!$('sheets105').hidden)counter($('num106'),$('folio105').textContent)
 }
}
function redraw(){
 for(const [src,rows] of Object.entries(statics))rows.forEach((ids,n)=>{
  for(const id of ids.split(' ').filter(Boolean)){
   const title=id==='title106'||id==='bookTitle'
   ink($(id),src,n,title?(compact()?28:42):21,title?(compact()?108:164):compact()?68:106)
  }
 })
 for(const [i,b] of Array.from($('language106').children).entries())b.setAttribute('aria-pressed',String(i===lang))
 if($('map').hidden)namePins(compact())
 decorate();album()
}
for(const [i,name] of ['中文','日本語','English'].entries()){
 const b=document.createElement('button')
 b.type='button';b.textContent=name;b.lang=['zh-Hant','ja','en'][i];b.dataset.locale=i
 b.onclick=()=>{
  lang=i;masthead(i);redraw()
  try{
   localStorage.setItem('diaryLabels106',String(i))
   $('preferencesStatus').textContent='已儲存標題與手帳語言。遊戲對話與操作提示維持中文。'
  }catch{$('preferencesStatus').textContent='本機暫時無法儲存手帳語言，這次旅行仍可使用。'}
 }
 $('language106').append(b)
}
const obs=(callback,ids)=>{const watch=new MutationObserver(callback);for(const id of ids)watch.observe($(id),{childList:true,attributes:true,attributeFilter:['hidden']})}
obs(decorate,['map','chapter','mileage','autoGo','mapHelp','layers','trail','entries'])
obs(album,['collectionList','albumTabs','photoPanel','prints','photoStatus','folio105','sheets105'])
masthead(lang)
window.addEventListener('resize',redraw)
redraw()
