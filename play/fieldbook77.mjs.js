import {letters} from './after100/letters.mjs.js'
import {stampBook96,writeStamps96} from './stamps96.mjs.js'
// The pocket guide and the on-site prompt describe the same actions.
const $=id=>document.getElementById(id)
const el=(tag,text,cls)=>{
 const n=document.createElement(tag)
 if(text!=null)n.textContent=text
 if(cls)n.className=cls
 return n
}
const guides={
 '起步':[
 ['W A S D','前後左右移動','左手搖桿'],
 ['Shift','快跑、加速','推到底'],
 ['拖曳 ／ 方向鍵','環看四周','右手滑動'],
 ['滾輪','拉近或拉遠','雙指縮放'],
 ['V','切換第一、第三人稱','視角'],
 ['E','說話、紅旗打卡、搭乘、使用物件','互動'],
 ['↑ ↓  再按 E','選一項互動','點選項目'],
 ['空白鍵','跳躍，靠近低坎時撐上去','跳躍'],
 ['E','空地上選擇揮手、拉兜帽或旅伴動作','動作'],
 ['U ／ Y','快速揮手 ／ 直接做個人動作','']
 ],
 '引路':[
 ['Q','鎖定前往目標的路線，再按一次解鎖','引路／解鎖'],
 ['按住 W 再按 Q','沿主線自動跑，移動鍵接手，Q 或 Esc 停止',''],
 ['W','先按 Q 再按 W，放開 W 即停','搖桿前推'],
 ['M','開合地圖','手帳'],
 ['點地標或地面','大堡會自行選路起降，徒步可去附近地點','點目的地'],
 ['地圖 → 走回梯口','自動走回大堡，抵達後再登堡','走回梯口'],
 ['收藏 → 看地圖','尋找旅伴與紅旗，抵達後親自互動','收藏'],
 ['F','手動接管起降，再按可中止降落','起飛／降落'],
 ['Esc','取消導航，或關閉正在選的互動','取消'],
 ['Esc → 收藏','查看成就、郵路、紅旗與旅伴','選單 → 收藏']
 ],
 '城堡':[
 ['G','平地停穩後下堡','下堡'],
 ['Z','大堡跟隨或原地停駐，靠近會放梯','跟隨／停駐'],
 ['E','走到梯口登堡','登堡'],
 ['E','陸上停穩拆小堡，空地重組','分拆／重組'],
 ['W ＋ Q','小堡從外林開往雙木門，離開外林後再啟動可回外林','引路／折返'],
 ['I','走進駕駛室，或回到外景','入艙／外景'],
 ['W A S D','在堡內自由走動，導航照常行進','搖桿'],
 ['V','從舵前看窗外，或切回第三人稱','視角'],
 ['E','在起居室打開旅伴席，十人到齊可換人','互動'],
 ['E','添柴、轉動門盤、預覽與出門','互動'],
 ['B','從門外回家','回家'],
 ['E','上層工作室靠近鐵梯，登上堡頂瞭望台。再按一次下樓','互動'],
 ['E','在臥室床邊休息，醒來時已是清晨或入夜','互動'],
 ['E','在舵前接手駕駛','接手']
 ],
 '海空':[
 ['F','展翼起飛，或在空曠處降落','起飛／降落'],
 ['空白鍵 ／ X','上升或下降','上升／下降'],
 ['T','切換三倍巡航，適用飛行或引航水路','巡航'],
 ['E','深水停穩後分離甲骨魚','放艇'],
 ['W ＋ 轉鏡頭','朝視線方向游動','前推並滑動'],
 ['X ／ 空白鍵','下潛或上浮','下潛／上浮'],
 ['W ＋ Q','船首出發前往水門或沉船，途中再啟動就回船首。已選的支線優先','引路／回航'],
 ['Q','接手後可再按 W ＋ Q 續返。到船首浮穩後按 E 回裝','接手'],
 ['E','潮庭發出回聲，紅浮標旁可打卡','互動'],
 ['E','浮出水面召回城堡','回收'],
 ['W ＋ Q','回裝後可從雙燈回黃屋坡腳，或從沉船浮標回南島','折返']
 ],
 '騎乘':[
 ['E','風谷曬穀場騎疾羽駒、駕駛滑翔翼。林心湖先招呼鹿再騎','互動'],
 ['E','跑道紅旗試飛木翼機，對面機庫前的停機坪另有三架','互動'],
 ['E','海岬紅旗或棧橋盡頭可駕駛水上飛機','互動'],
 ['E','港城紅旗選「找鐘樓的掃帚」，到郵架再騎上','互動'],
 ['W ／ S','前進或煞車，坐騎停穩可後退，飛行時變速','前推／後拉'],
 ['A ／ D','向左或向右轉','左右推'],
 ['空白鍵','坐騎跨越，飛行時升高','跨越／上升'],
 ['X','飛行時降低高度','下降'],
 ['W ＋ Q','赤鞍鹿沿山徑回堡。再按 Q 或轉向接手，可重新引路','回堡／接手'],
 ['W ＋ Q','疾羽駒回起點，飛機回航，掃帚回鐘樓。最後降落由載具完成','回程／回航'],
 ['E','就近下騎或結束試飛','下騎／結束'],
 ['Esc','提早結束。掃帚正返航時先恢復手動，再按一次收起','結束']
 ],
 '接駁':[
 ['E','在車站或碼頭搭乘，到站後可再搭回去','互動'],
 ['Esc','中途離開，回到上車或上船處','回原站／回原岸'],
 ['E','貓公車、礦車和雪嶺纜車切換快轉與原速','快轉／原速'],
 ['V','看車外風景或回到座位','視角'],
 ['W A S D','蘆岸小艇接手划槳，靠近淺灘時後退','搖桿'],
 ['W ＋ Q','小艇回上船處，按 Q 或轉向可再次接手','回航'],
 ['E','手划時交回引航，自動航行時切換快轉','靠岸／快轉'],
 ['W ／ S','海上列車沿走道前後移動','前推／後拉'],
 ['E','海上列車轉看另一側車窗','互動'],
 ['E','在升降機門口選樓層或返回入口','互動']
 ],
 '紀錄':[
 ['Esc','開啟選單，再按返回','選單'],
 ['K','大堡停穩或下堡站在安全地面時存檔','儲存旅程'],
 ['O　換人','十人到齊後，在大城堡點頭像，或用左右鍵選人、E 確認','換人 → 點頭像'],
 ['Esc → 旅伴席','選一人陪你下堡，回堡後留守','選單 → 旅伴席'],
 ['H','隱藏或恢復介面','隱藏介面'],
 ['P','綠披風舉相機，其他旅伴使出各自的本領','相機／本領'],
 ['選單 → 拍照','任何人帶路都能直接拍下眼前的風景','選單 → 拍照'],
 ['W A S D','取景時可以徒步調整位置',''],
 ['E','拍下取景框內的生物，記入圖鑑並解鎖成就','快門'],
 ['M → 照片','翻閱圖鑑。走完主線後可製作明信片，另存分享','手帳 → 照片'],
 ['點畫面','選對焦位置，點中央復原。拖曳或方向鍵取景','點選對焦'],
 ['滾輪 ／ ＋－','變焦，按 EV 調整明暗','焦段／曝光'],
 ['V','自拍，旅伴會走到你身旁。再按一次回取景','自拍'],
 ['P ／ Esc','收起相機，回到原來的視角','收起'],
 ['L','精緻或輕量畫質','設定 → 畫質'],
 ['R 兩次','回上次停靠點或本次起點','回安全位置']
 ]
}
const tips={
 '接駁':'想在車上看風景就保留原速。到站下車、回到戶外再儲存。',
 '起步':'先靠近城堡，等梯子放下再登堡。狹窄處鏡頭會暫時拉近。','引路':'小地圖實線是已找到的路段，虛線指向目標。可自由轉頭看風景。',
 '城堡':'讓城堡在空地等你，留下放梯子的空間。','海空':'從草原初遇出發，到迎風跑道，下堡找阿禾學飛行。到雙浮標間再跟泡泡學放艇。',
 '騎乘':'紅旗旁選「駕駛」自己飛，選「觀賞」看飛行表演並蓋章。','紀錄':'抵達或首次打卡後，在安全處自動儲存。K 可隨時手動記錄。'
}
function buttons(box,names,active,act){
 box.replaceChildren(...names.map((name,i)=>{
  const b=el('button',name)
  b.type='button';b.setAttribute('aria-pressed',String(active===i))
  b.onclick=()=>act(i,true)
  return b
 }))
}
export function manual(touch,selection,focus=false){
 const pages=Object.keys(guides),index=Math.max(0,pages.indexOf(selection)),page=pages[index]
 const nav=$('quickTopics')
 buttons(nav,pages,index,(i,f)=>manual(touch,pages[i],f))
 if(focus)nav.children[index].focus({preventScroll:true})
 const list=$('commandList')
 list.replaceChildren(...guides[page].filter(([, ,pad])=>!touch||pad).map(([key,action,pad])=>{
  const row=el('div'),dt=el('dt')
  dt.append(el('kbd',touch?pad:key));row.append(dt,el('dd',action))
  return row
 }))
 $('tipOfDay').textContent=tips[page]
 $('commandHead').textContent=touch?'觸控操作':'按鍵或操作'
 $('tourPanel').parentElement.scrollTop=0
}
const portrait=id=>{
 const img=el('img')
 img.src='assets/travel/'+id+'.png';img.width=56;img.height=56;img.alt='';img.decoding='async'
 return img
}
// P uses a different ability from each traveller's personal gesture (Y).
const gifts=['取景','回聲測距','紅線留記','觀風','引路燈','餵麻雀','掌心試飛','吹泡泡','辨腳印','護種開花','葉船問路']
// Preserve keyboard focus if cabin availability changes behind Esc.
export function leadPicker118(env,prefs){
 const roster=$('switchRoster')
 let team,oldHint,unlocked,booked
 function sync(){
  const hint=team.complete?env.leadHint118():'再認識 '+(team.total-team.count)+' 位旅伴，回到大城堡就能換人。'
  if(hint===oldHint)return
  oldHint=hint
  const skill=prefs.touch?'點「相機」或「本領」':'按 P '
  const suffix=booked?'換人會收起目前的約定。':!unlocked&&team.complete?'主線完成後可赴約。':''
  $('switchHint').textContent=hint||('點頭像換人。下堡後'+skill+'試試本領。拍照可從選單 → 旅途。'+suffix)
  for(const btn of roster.children)btn.disabled=!!hint||Number(btn.dataset.role)===team.lead
 }
 function open(){
  team=env.entries().team
  unlocked=team.complete&&env.after?.ready()
  booked=unlocked&&env.after.save?.().active===team.lead
  $('lead118').textContent=team.name+'帶路中'
  $('crew118').textContent=unlocked?'到旅伴席赴約 ›':team.complete?'旅伴席 ›':'找旅伴 ›'
  roster.replaceChildren()
  for(const a of [{id:0,name:'綠披風',met:true},...team.friends]){
   const btn=el('button'),active=a.id===team.lead
   btn.type='button';btn.dataset.role=String(a.id)
   if(active)btn.setAttribute('aria-current','true')
   const bio=el('span'),skill=gifts[a.id]
   bio.append(el('strong',a.name),el('span',a.met?skill:a.place))
   if(a.met){
    const task=letters[a.id]
    bio.append(el('small',task.place+' · '+task.title))
    btn.title=task.place+'　'+task.story
   }
   btn.append(a.met?portrait(a.id):el('span','？','unknown118'),bio)
   if(active)btn.append(el('b','帶路中'))
   btn.onclick=()=>{
    if(!env.select(a.id)){open();return}
    env.page('play')
    const key=prefs.touch?(a.id?'點「本領」':'點「相機」'):'按 P '
    env.notice('換成'+a.name+'帶路　·　下堡後'+key+skill)
   }
   roster.append(btn)
  }
  oldHint=null;sync()
 }
 return {open,sync}
}
export function album(env,prefs={}){
 let which=0,last=null
 const nav=$('albumTabs'),list=$('collectionList')
 function redraw(i=which,focus=false){
  which=i
  const record=env.entries(),book=stampBook96(record)
  const {team,flags,home,marginNote}=record
  buttons(nav,['旅伴 '+team.count+'/'+team.total,'紅旗 '+flags.count+'/'+flags.total,'成就 '+book.count+'/'+book.total],i,redraw)
  if(focus)nav.children[i].focus({preventScroll:true})
  const note=$('collectionNote')
  list.className=['company','seals','discover96'][which]
  list.replaceChildren()
  if(which===2)writeStamps96(book,list,note,el)
  else if(which){
   note.textContent=flags.complete?'全境紅旗集齊。':'在紅旗旁和當地環境互動，就能蓋章。選地名看線索。'
   const first=flags.entries.find(a=>!a.done)?.id
   for(const item of flags.entries){
    const card=el('details'),row=el('summary')
    const num=el('span',item.done?'✓':String(item.id+1).padStart(2,'0'),'seal')
    num.setAttribute('aria-label',item.done?'已蓋章':'待探索')
    row.append(num,el('b',item.name),el('span',item.done?item.stamp:'找紅旗','stampName'))
    const aside=item.done&&marginNote?.(item.id)
    const p=el('p',item.clue+'　'+item.task+(aside?'。'+aside:''))
    card.append(row,p)
    const key='flag'+item.id
    if(env.canMap(key)){
     const map=el('button','看地圖')
     map.type='button';map.dataset.visit=key;map.setAttribute('aria-label',item.name+'紅旗・看地圖')
     map.onclick=()=>env.chartVisit(key);p.append('　',map)
    }
    card.classList.toggle('stamped',item.done)
    card.open=item.id===first
    card.ontoggle=()=>{if(card.open)for(const q of list.querySelectorAll('details[open]'))if(q!==card)q.open=false}
    list.append(card)
   }
  }else{
   note.textContent=!team.complete?'邀請十位旅伴同行，回到大堡就能換人。現在由'+team.name+'帶路。':
    home?'同行者可自由選擇。想換人帶路，點一下頭像。':'目前由'+team.name+'帶路。回到大城堡就能換人。'
   if(team.count){
    const partner=team.friends.find(q=>q.id===team.buddy)
    if(home){
     note.textContent='回堡後大家各就各位。可在這裡選一人，或入艙靠近旅伴按 E 邀請。'+(team.complete?'點頭像換人帶路。':'十人到齊後可換人帶路。')
     const label=el('label','下次一起下堡　')
     label.style.gridColumn='1 / -1'
     const pick=el('select');pick.id='buddy96'
     pick.add(new Option('自己走走，大家留守',0))
     for(const f of team.friends)if(f.met&&f.id!==team.lead)pick.add(new Option(f.name+(f.duty?'　'+f.duty:''),f.id))
     pick.value=String(team.buddy||0)
     pick.onchange=()=>{if(env.accompany(+pick.value)){redraw();document.getElementById('buddy96')?.focus()}else redraw()}
     label.append(pick);list.append(label)
    }else note.textContent=(partner?'正和'+partner.name+'一起旅行。':'')+'回到大堡可選一人同行。'+(team.complete?'也可換人帶路。':'十人到齊後可換人帶路。')
   }
   env.after?.page(list,team,home,env,redraw,portrait)
   for(const a of [{id:0,name:'綠披風',sign:'綠帽小探險家',place:'湖畔草原',met:true},...team.friends]){
    const active=team.lead===a.id,available=team.complete&&home&&!active
    const key='friend'+a.id,show=!active&&!available&&env.canMap(key)
    const card=el(available||show?'button':'div',null,'friend')
    card.classList.toggle('leader',active)
    if(a.met)card.append(portrait(a.id));else card.append(el('span',String(a.id).padStart(2,'0'),'notYet'))
    const caption=el('span',null,'friendName')
    const ability=gifts[a.id],keycap=prefs.touch?(a.id?'本領':'相機'):'P'
    const detail=a.duty&&a.met&&(home||team.buddy!==a.id)?a.duty:team.complete&&home?keycap+'・'+ability:a.met?'已相遇・'+a.sign:a.place
    caption.append(el('strong',a.name),el('small',detail))
    card.append(caption,el('span',active?'帶路中':available?'換人':team.buddy&&team.buddy===a.id?'同行中':show?'看地圖 ›':a.met?'已入隊':'','tag'))
    if(show){
     card.type='button';card.dataset.visit=key
     card.setAttribute('aria-label',a.name+'・'+(a.met?'已同行':'未相遇')+'・看地圖')
     card.onclick=()=>env.chartVisit(key)
    }
    if(available){
     card.type='button';card.dataset.lead=String(a.id)
     card.setAttribute('aria-label','換成'+a.name+'，'+detail)
     card.onclick=()=>{
      const y=$('collectPanel').parentElement.scrollTop
      if(env.select(a.id)){
       last=a.id;redraw()
       const use=prefs.touch?'點「'+keycap+'」':'按 P '
       const extra=a.id===7||a.id===10?'到淺灘邊再試一次。':''
       note.textContent='現在由'+a.name+'帶路。回到遊戲，'+use+(a.id?'試試「'+ability+'」。'+extra:'取景，再'+(prefs.touch?'點快門。':'按 E 拍照。'))
       const current=list.querySelector('.leader'),invite=list.querySelector('button.start100')
       if(invite){
        note.textContent='現在由'+a.name+'帶路。可去赴約，或直接回到旅程。'
        invite.focus({preventScroll:true});invite.scrollIntoView({block:'nearest'})
       }else{
        current.tabIndex=-1;current.focus({preventScroll:true})
        $('collectPanel').parentElement.scrollTop=y
       }
      }
     }
    }
    list.append(card)
   }
  }
 }
 return {open(){redraw(which)},showTeam(){redraw(0)},stamps(){redraw(2)}}
}
