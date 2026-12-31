import {displayName} from './references136.mjs.js'
import {printroom104} from './printroom104.mjs.js'
import {safe104} from './wildprint104.mjs.js'
import {manual,album,leadPicker118} from './fieldbook77.mjs.js'
import {stamp,photos,shelf,makePrint,putPicture,erasePicture,albumSize,developPhoto} from './keepsakes.mjs.js'
const $=id=>document.getElementById(id)
export function journal(prefs,env){
 let panel='travel',origin='title',exposing=false,writing=false,viewing=null,eraseUntil=0,
     letterShot=null,revision=0,confirmMenu=0,generation=0,storeQueue=Promise.resolve()
 const live=()=>$('help').hidden===false
 const pages=['travel','switch','collect','settings','tour','photo']
 const picker=leadPicker118(env,prefs),pocket=album(env,prefs),studio=printroom104(env,openImage,openAlbum)
 let paper=false,stampTimer,openRecap112=false
 const leaf=p=>env.page('help','paper-'+p)
 $('atlas104').onclick=()=>{$('log').hidden||$('trail').click()}
 $('map104').onclick=()=>env.page('map')
 $('badges104').onclick=$('stamps104').onclick=()=>leaf('collect')
 $('photos104').onclick=$('prints104').onclick=()=>leaf('photo')
 $('prev104').onclick=()=>studio.step(viewing,-1)
 $('next104').onclick=()=>studio.step(viewing,1)
 function flash(text){
  const m=$('stamp104')
  if(!document.body.classList.contains('shooting77')){env.notice(text);return}
  m.textContent=text;clearTimeout(stampTimer);stampTimer=setTimeout(()=>m.textContent='',3100)
 }
 const resetMenu=()=>{confirmMenu=0;$('menu').textContent='回主選單'}
 const show=(name,focus=false)=>{
  if((name==='travel'||name==='switch'||name==='collect')&&origin==='title')name='settings'
  generation++;resetMenu();panel=name
  if(name!=='photo'){studio.clear();viewing=null;$('negative').removeAttribute('src');$('prints').replaceChildren()}
  $('help').classList.toggle('paper104',paper)
  $('paperTabs104').hidden=!paper;$('pageTabs').hidden=paper
  $('badges104').setAttribute('aria-current',name==='collect'?'page':'false')
  $('photos104').setAttribute('aria-current',name==='photo'?'page':'false')
  $('bookTitle').textContent=paper||origin==='title'?'旅行手帳':'旅行選單'
  $('bookState').textContent=origin==='title'?'':'旅程進行中'
  $('travelPage').hidden=$('switchPage').hidden=$('collectPage').hidden=origin==='title'
  pages.forEach(p=>{
   $(p+'Panel').hidden=p!==name
   $(p+'Page').setAttribute('aria-current',p===name?'page':'false')
  })
  if(name==='travel')trip()
  if(name==='switch')picker.open()
  if(name==='photo')openAlbum()
  if(name==='collect')paper?pocket.stamps():pocket.open()
  if(name==='tour')env.course.tour(origin!=='title',origin==='title'?'起步':env.topic())
  if(focus)$(paper?(name==='collect'?'badges104':'photos104'):name+'Page').focus({preventScroll:true})
  $('travelPanel').parentElement.scrollTop=0
 }
 function close(){
  if(panel==='photo'&&viewing){closeImage();$(paper?'photos104':'photoPage').focus();return}
  env.page(origin)
 }
 const enter=(from,p='travel')=>{openRecap112=p==='paper-recap';if(openRecap112)p='paper-photo';origin=from;paper=p.startsWith('paper-');show(paper?p.slice(6):p,true)}
 // The game keeps running behind the menu. Refresh only the save controls
 // as a moving castle stops, without rebuilding the page or moving focus.
 $('saveMemo').setAttribute('role','status')
 function refreshSave(state){
  if(!live()||origin==='title')return
  if(panel==='switch')return picker.sync()
  if(panel!=='travel')return
  const {saved,canSave,saveHint,saving}=state??env.status()
  $('save').disabled=!canSave
  const title=saving?'儲存中…':saveHint==='已手動儲存。'?'✓ 已手動存檔':'手動存檔'
  if($('save').textContent!==title)$('save').textContent=title
  $('menu').disabled=$('reset').disabled=saving
  if(confirmMenu>performance.now())return
  const text=(saved?'上次儲存於'+saved+'。':'尚未存檔。')+saveHint
  if($('saveMemo').textContent!==text)$('saveMemo').textContent=text
 }
 function trip(){
  env.course.title()
  const status=env.status(),{place,tip,sky,chart,hidden}=status
  $('travelDay').textContent='第 '+(sky.day+1)+' 日　／　'+stamp(sky)+'　'+sky.weather
  $('travelPlace').textContent=place
  $('travelMemo').textContent=tip
  const {team,flags,home}=env.entries()
  const img=document.createElement('img');img.src='assets/travel/'+team.lead+'.png';img.alt=''
  $('leadBadge').replaceChildren(img);$('leadTitle').textContent='旅伴席　·　'+(env.after?.ready()?'約定 '+env.after.count+'/11':team.complete?(home?'切換角色':'十人到齊'):home&&team.count?'選同行者':'尋找旅伴')
  $('crewCount').textContent='旅伴 '+team.count+'/'+team.total+'　紅旗 '+flags.count+'/'+flags.total+'　›'
  refreshSave(status)
  $('bookMap').disabled=!chart
  $('clean').textContent=hidden?'恢復介面':'隱藏介面'
 }
 for(const k of ['music','nature','effects']){
  const slider=$(k+'84'),number=$(k+'Value')
  const show=()=>{number.value=prefs[k]+'%';slider.setAttribute('aria-valuetext',number.value)}
  slider.value=prefs[k];show()
  slider.oninput=()=>{prefs[k]=slider.valueAsNumber;show();env.apply('mix')}
  slider.onchange=()=>keep()
 }
 const labels=()=>{
  $('mix84').disabled=!prefs.sound
  for(const [id,key,label,on,off] of [
   ['audio','sound','總聲音'],['quality','fine','畫質','精緻','輕量'],['smooth','still','減少動態'],
   ['minimap','radar','小地圖'],['explain','prompts','提示','完整','精簡'],['hands','touch','觸控按鈕']
  ]){
   $(id).textContent=label+'　'+(prefs[key]?on||'開':off||'關')
   $(id).setAttribute('aria-pressed',String(prefs[key]))
  }
 }
 function keep(){
  labels()
  const q={...prefs},id=++revision
  storeQueue=storeQueue.then(()=>shelf('prefs',q)).then(()=>{
   if(id===revision)$('preferencesStatus').textContent='已儲存在這部裝置。每部裝置有獨立的設定、旅程與相簿。'
  }).catch(()=>{if(id===revision)$('preferencesStatus').textContent='本機暫時無法儲存設定，這次旅行仍可使用。'})
 }
 function change(key){
  prefs[key]=!prefs[key];env.apply(key);keep()
 }
 for(const [id,k] of Object.entries({audio:'sound',quality:'fine',smooth:'still',minimap:'radar',explain:'prompts',hands:'touch'}))$(id).onclick=()=>change(k)
 for(const p of pages)$(p+'Page').onclick=()=>show(p)
 $('crew118').onclick=$('myCrew').onclick=()=>{show('collect',true);pocket.showTeam()}
 $('preferences').onclick=()=>env.page('help','settings')
 $('memories').onclick=()=>env.page('help','photo')
 $('back2').onclick=close
 $('bookMap').onclick=()=>env.page('map')
 $('menu').onclick=()=>{
  if(performance.now()>confirmMenu){
   confirmMenu=performance.now()+4500
   $('menu').textContent='再按一次離開'
   $('saveMemo').textContent='離開會捨棄未儲存的旅程。請先儲存，或在四秒內再次確認。'
   setTimeout(()=>{if(live()&&performance.now()>confirmMenu&&panel==='travel'){resetMenu();trip()}},4600)
  }else env.menu()
 }
 $('clean').onclick=()=>{env.page('play');env.hide()}
 $('shoot').onclick=()=>{env.page('play');request()}
 $('save').onclick=async()=>{resetMenu();await env.save();refreshSave()}
 $('reset').onclick=()=>env.reset()
 let aperture=null
 function request(frame=null){
  if(writing||exposing)return false
  clearTimeout(stampTimer);$('stamp104').textContent=''
  aperture=frame&&typeof frame.w==='number'?{...frame}:null
  letterShot=env.after?.ticket(aperture)
  exposing=true;return true
 }
 // Called synchronously after the final postprocessing pass. No permanent
 // preserveDrawingBuffer and no DOM or external images in the negative.
 function expose(canvas,place,sky,negative=null,world,camera,room){
  if(!exposing)return
  exposing=false;writing=true
  try{
   const frame=aperture,ticket=letterShot
   aperture=letterShot=null
   const p=negative&&frame?makePrint(negative,place,sky,{...frame,x:0,y:0,w:1,h:1}):makePrint(canvas,place,sky,frame)
   const revision=env.wildlife104.revision
   try{p.subjects=env.wildlife104.scan(world,camera,frame,room,env.eye104())}catch(e){console.warn('無法辨識生物',e.message)}
   putPicture(p).then(ok=>{
    if(!ok)flash('相簿已滿或無法寫入，請到攝影回憶檢查。')
    else if(revision===env.wildlife104.revision){
     const fresh=env.wildlife104.register(p.subjects,revision)
     const first=!env.course.read().steps.includes('photo')
     env.course.hit('photo')
     env.firstPhoto?.stored(p.at)
     if(first||fresh.length)env.requestSave103()
     if(fresh.length)env.photo109(fresh.map(displayName))
     else flash(p.subjects?.length?'已記錄　·　'+p.subjects.map(displayName).join('、'):'已收進相簿　·　'+place)
     env.after?.develop(ticket);if(live()&&panel==='photo')openAlbum()
    }
   }).catch(()=>flash('相片未能存下來，請確認本機有足夠空間。')).finally(()=>writing=false)
  }catch{writing=false;flash('這個畫面暫時無法拍攝，請稍後重試。')}
 }
 function closeImage(){
  viewing=null;eraseUntil=0
  $('lightbox').hidden=true;$('negative').removeAttribute('src');$('prints').hidden=false
  $('photoStatus').hidden=false;$('roll104').hidden=false;$('contact104').hidden=studio.page!=='recap';$('again113').hidden=studio.page!=='recap'||!env.complete()
 }
 function openImage(p){
  $('again113').hidden=$('roll104').hidden=$('contact104').hidden=true;viewing=p;eraseUntil=0;$('photoReply77').hidden=true;$('drop').textContent='刪除相片'
  $('prints').hidden=true;$('photoStatus').hidden=true
  $('lightbox').hidden=false;$('negative').src=p.jpg;$('negative').alt=displayName(p.name)+'，'+p.time
  const glass=p.optics
  $('caption').textContent=[p.name,p.time,...safe104(p.subjects)].map(displayName).join('　')
  if(glass){
   const setup=document.createElement('span')
   setup.textContent=glass.lens+' mm · '+(glass.ev>0?'+':'')+glass.ev+' EV'
   $('caption').append('　',setup)
  }
  if(env.firstPhoto?.viewed(p.at)){
   $('photoReply77').textContent='拍到生物會記進圖鑑。選「返回相簿」就能翻看。'
   $('photoReply77').hidden=false
  }
  $('roll').focus()
 }
 $('roll').onclick=()=>{closeImage();$(paper?'photos104':'photoPage').focus()}
 $('develop77').onclick=async()=>{
  if(!viewing||$('develop77').disabled)return
  const pic=viewing,reply=$('photoReply77')
  $('develop77').disabled=true
  try{
   const message=await developPhoto(pic)
   if(viewing===pic){reply.hidden=!message;reply.textContent=message}
  }catch{
   if(viewing===pic){reply.hidden=false;reply.textContent='沒有另存照片。請換個新檔名再試，原照仍在手帳內。'}
  }finally{$('develop77').disabled=false}
 }
 $('drop').onclick=async()=>{
  if(!viewing)return
  if(eraseUntil<=performance.now()){eraseUntil=performance.now()+3100;$('drop').textContent='再按一次刪除';setTimeout(()=>{if(eraseUntil<=performance.now())$('drop').textContent='刪除相片'},3200);return}
  const pic=viewing
  eraseUntil=0
  $('drop').disabled=true
  try{
   const erased=await erasePicture(pic)
   if(viewing===pic){
    if(!erased)env.notice('相簿已更新，沒有刪除照片。')
    $(paper?'photos104':'photoPage').focus();openAlbum()
   }
  }catch{if(viewing===pic)$('drop').textContent='無法刪除，請重試'}
  finally{$('drop').disabled=false}
 }
 async function openAlbum(selected){
  const n=++generation
  closeImage();studio.clear();$('prints').replaceChildren();$('photoStatus').textContent='正在翻開相簿…'
  const {images,unavailable}=await photos()
  if(n!==generation||panel!=='photo'||!live())return
  studio.update(images,unavailable,selected??(paper&&!openRecap112?env.firstPhoto?.target():undefined))
  if(openRecap112&&env.complete()){openRecap112=false;studio.show('recap')}
 }
 function leave(){
  generation++;studio.clear();viewing=null;$('prints').replaceChildren();$('negative').removeAttribute('src')
  $('developer').hidden=true
 }
 labels()
 return {refreshSave,paper:()=>paper,team:()=>pocket.showTeam(),enter,close,leave,request,expose,get printing(){return exposing&&!!aperture},change}
}
