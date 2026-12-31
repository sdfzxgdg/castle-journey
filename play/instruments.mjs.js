import {stamp} from './keepsakes.mjs.js'
const $=id=>document.getElementById(id),{PI,round,abs}=Math
const directions=['N','NE','E','SE','S','SW','W','NW']
let heading=-1000
export function compassTape(yaw){
 const a=round((PI-yaw)*180/PI*2)/2
 if(heading===a)return
 heading=a
 const c=$('rose').getContext('2d')
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,232,38)
 c.strokeStyle='#fff3db';c.lineWidth=1;c.fillStyle='#fff9e7'
 c.font='600 13px Georgia';c.textAlign='center';c.textBaseline='middle'
 c.shadowColor='#06171e';c.shadowBlur=4;c.shadowOffsetY=1
 for(let i=round(a/15)-5;i<=round(a/15)+5;i++){
  const x=116+(i*15-a)*1.53
  c.globalAlpha=Math.min(1,Math.max(0,(116-abs(x-116))/37))
  if(i%3===0)c.fillText(directions[(i/3%8+8)%8],x,9)
  c.fillRect(x,19,1,i%3===0?7:3)
 }
 c.globalAlpha=1;c.beginPath();c.moveTo(112,34);c.lineTo(116,27);c.lineTo(120,34);c.closePath();c.fillStyle='#ffdc9d';c.fill()
}
function compact(raw,s){
 if(!raw)return ''
 const parts=raw.split(/\s*[·｜]\s*/).map(v=>v.trim()).filter(Boolean)
 if(s.context||s.error)return raw
 if(s.mount){
  if(s.prefs.touch&&s.deer108&&/^(W \+ Q 回城堡|回城堡　·)/.test(raw))
   return s.deerGuide108?'回堡中　·　點接手或推搖桿':'點回堡沿山徑走　·　可隨時下騎' 
  // Compact only the cruising legend. Keep all terrain and dismount messages.
  if(!raw.startsWith('W 前進')||!raw.endsWith('W + Q 回起點'))return raw.replace(/\bB\b/g,'E')
  return s.prefs.touch?'搖桿進退轉向　·　跨越　·　回程或下騎':'W S 進退　A D 轉向　·　空白 跨越　W + Q 回程　E 下騎'
 }
 if(s.wing||s.plane&&!s.broom){
  if(raw.startsWith('W S 變速'))return '空白 上升　X 下降　·　W + Q 回航　·　E 結束'
  if(parts[1]?.startsWith('W S 變速'))return parts[0]+'　·　W + Q 回航　·　E 結束'
  return parts.slice(0,2).join('　·　')
 }
 if(s.prefs.prompts)return raw
 if(s.auto)return s.room?parts.slice(-2).join('　·　'):parts.slice(0,2).join('　·　')
 if(s.preview||s.bus||s.plane||s.inner)return parts.slice(0,3).join('　·　')
 if(s.room)return parts.filter(x=>!x.startsWith('WASD')&&x!==s.place).slice(0,2).join('　·　')
 if(s.foot){
  if(s.postNear&&s.seekPost)return parts.slice(0,2).join('　·　')
  if(s.greeting)return s.canBoard?'E　登上城堡':parts[0]
  if(s.outside||s.atArch)return parts.slice(0,2).join('　·　')
  if(s.postNear&&!s.canBoard&&!s.guiding&&/^按住 Q/.test(raw)){
   if(s.move&&!s.closePost)return ''
   return parts.filter((v,j)=>j===0||s.closePost&&v.startsWith('J ')).join('　·　')
  }
  if(s.canBoard&&s.canFollow)return 'E　登上城堡　·　Z '+(s.following?'停駐':'跟隨')
  if(s.canBoard)return /往/.test(parts[0])?parts[0]+'　·　E 登堡':'E　登上城堡'
  if(raw.includes('V 觀察'))return parts.slice(0,-1).join('　·　')
  if(/^(梯口 |按住 Q|Q [+] W|J　老宅)/.test(raw))return s.guiding?'':parts.slice(0,raw.includes('訊號旗')?2:1).join('　·　')
  return parts.filter(x=>!/^(C [+] W|Shift |V 切換)/.test(x)).slice(0,2).join('　·　')
 }
 if(s.fish)return !s.sailing?parts[0]:s.autoForward?'引路中　·　Q 或移動鍵接手':s.toBow108?'W + Q 回母堡　·　空白上浮':parts.slice(0,2).join('　·　')
 if(s.pending||s.mini||s.busy||s.mode==='arrive'||s.mode==='depart'||s.wind||s.stopped&&s.mode==='swim')return parts.slice(0,2).join('　·　')
 if(s.mode==='air'&&!s.marked&&!s.near)return ''
 if(!s.stopped&&s.mode!=='air')return ''
 if(!s.stopped&&s.mode==='air'&&!s.near)return ''
 if(s.mode==='land'&&s.stopped&&/^(WASD|W\s|F 起飛|停穩按 E)/.test(raw))return 'G 下堡　·　I 入艙'
 return parts.slice(0,2).join('　·　')
}
function actionLabel(task){
 if(!task)return ''
 const text=task.replace(/^(再次|按住)/,'')
 if(text.length<=3)return text
 for(const [match,name] of [
  [/接手駕駛/,'接手'],[/登上城堡/,'登堡'],[/回應/,'回應'],[/招呼/,'招呼'],
  [/轉動紡車/,'紡車'],[/餵疾羽駒/,'餵食'],[/翼肋圖/,'看圖'],[/放出滑翔翼|觀賞滑翔翼/,'觀賞'],
  [/搭乘|上車/,'搭乘'],[/乘船|上船/,'登船'],[/添柴/,'添柴'],[/轉動/,'轉動']
 ])if(match.test(text))return name
 return ''
}
// Give just the next useful step during the optional first journey.
// Context actions, an error and the live navigation display have priority.
export function nextStep(s){
 if(!s.lesson||s.greeting||s.error||s.context||s.auto||s.foot||s.fish||s.air||s.room||
    s.bus||s.plane||s.crossing||s.pending||s.busy||s.mode!=='land'||s.mini&&s.mini!=='mini')return ''
 const pad=s.prefs.touch
 if(s.unlocked){
  if(s.mini){
   if(!s.stopped)return '到跑道了　·　鬆開方向鍵，等小堡停穩'
   return pad?'點「重組」召回城堡':'E　重組城堡'
  }
  return pad?'點「起飛」展翼　·　手帳可選目的地':'F　展翼起飛　·　M　選目的地'
 }
 if(s.autoForward)return '自動導航　·　Q 停止'
 if(s.routeLock)return pad?'前推往跑道　·　放開就停':'W　沿路線前進　·　放開就停'
 if(!s.mini&&s.stopped)return pad?'點「分拆」試試小堡　·　也可直接前進':'E　拆出小堡　·　也可直接按 W 前進'
 if(s.move)return pad?'把搖桿推到底可以加速':'Shift　加速　·　Q　鎖定跑道路線'
 return pad?'點「引路」後前推，前往跑道':'Q　鎖定跑道　·　W　前進'
}
export function instruments(s){
 const raw=$('hint').textContent,sky=s.sky
 const guided=!s.room&&!s.crossing&&(s.auto||s.guiding||s.greeting||s.marked||s.skiff||s.wind||!s.unlocked||s.inner||s.plane||s.routeLock||s.mount||s.prefs.prompts)
 const mobileStart=s.prefs.touch&&!s.prefs.prompts&&!s.room&&!s.crossing&&!s.auto&&!s.inner&&
  !s.fish&&!s.busy&&!s.mini&&!s.error&&!s.outside&&!s.plane&&!s.bus
 const detail=nextStep(s)||(mobileStart&&s.foot&&s.greeting?
  s.canBoard?'點「登堡」上梯':/等城堡|起身放梯中/.test(raw)?'等城堡放下梯子':s.move?'':'推動搖桿靠近，推到底奔跑':
  mobileStart&&!s.foot&&!s.unlocked?'往跑道找阿禾學飛行':compact(raw,s)),match=raw.match(/(?:^|[\s　·，、])E\s+([^\s　·，、]{1,12})/)
 const pierAct=match&&(
  raw.includes('從南泊台上曙光坡')?'入城':raw.includes('搭升降梯到月泉花園')?'升降':
  raw.includes('搭升降梯回外環')?'回外環':raw.includes('回泊台')?'回泊台':
  raw.includes('向園丁打招呼')?'招呼':raw.includes('看園丁扶花')?'看花':raw.includes('望向東廊')?'東廊':raw.includes('轉動渾儀')?'渾儀':'')
 const act=s.foot&&s.canBoard&&!s.inner?'登堡':pierAct||actionLabel(match?.[1])
 const mini=$('radar')
 mini.hidden=!s.prefs.radar||s.room
 $('rose').hidden=s.room||s.inner||s.preview
 if(!$('rose').hidden)compassTape(s.yaw)
 $('weather').textContent=s.inner&&!s.isSky?'暮色　微風':stamp(sky)+'　'+(s.localRain?'雨':sky.weather)
 $('bearing').hidden=!guided
 $('direction').hidden=$('direction').hidden||!guided
 $('cross').hidden=$('cross').hidden||!guided
 if(s.room)$('arrival').hidden=true
 const metrics=$('metrics')
 metrics.hidden=!s.mount&&(s.room||s.inner&&!metrics.textContent.includes("海上列車")||s.foot&&!s.inner&&!s.bus&&!s.plane||s.mode==='land'&&s.stopped&&!s.mini&&!s.plane&&!s.bus)
 if(s.fish)metrics.textContent='水深 '+Math.max(0,round(-s.y))+' m　'+(s.surface?'已浮出':'潛航中')
 else if(s.air&&!s.prefs.prompts&&!s.plane)metrics.textContent=metrics.textContent.replace(/^飛行　/,'')
 if(s.inner)$('bearing').hidden=!!s.room
 if(s.auto&&!s.room)$('bearing').hidden=true
 $('cue').textContent=s.prefs.touch?touchText(detail,s):detail
 const back=$('returnGuide')
 back.hidden=!s.outside&&!s.auto||!!s.prefs.touch||s.mount||s.bus||s.room&&!s.auto||s.inner||s.plane
 back.firstElementChild.textContent=s.auto?'Esc':'B'
 back.lastElementChild.textContent=s.auto?'取消旅行':'回家'
 s.controls.layout({...s,action:act,tip:raw})
}
// Prefer the visible touch action to a keystroke. Translate chords
// before individual keys so a prompt never strands a "+" or "按".
export function touchText(raw,s={}){
 const back=s.fish?'回航':s.foot&&!s.inner?'回堡':'折返'
 if(s.mount)raw=raw.replace(/再按 C 或 [BE] 下騎/g,'再點「回程」或「下騎」')
  .replace(/再按 [BE]/g,'再點「下騎」').replace('S 退後','搖桿後拉')
 raw=raw.replace(/W *[+] *Q */g,'點「'+(s.broom?'回鐘樓':s.mount?'回程':s.plane||s.skiff||s.toBow108?'回航':s.toYard108||s.channel108?'折返':'引路')+'」').replace('Q 或移動鍵接手','點接手或推搖桿')
 return raw
  .replace(/按住\s*W\s*點\s*Q\s*/g,'點「引路」後前推')
  .replace(/已鎖定路線　·　W 前進　·　再按 Q 解鎖/g,'往前推，點「解鎖」可自由走')
  .replace(/再按 Q 解鎖/g,'點「解鎖」')
  .replace(/(?:按\s*)?Q\s*鎖定路線(?:，W 前進)?/g,'點「引路」後前推')
  .replace(/Q 鎖定，W\s*/g,'點「引路」後前推')
  .replace(/(?:按\s*)?Z\s*跟隨/g,'點「跟隨」')
  .replace(/(?:按\s*)?Z\s*(?:停駐|停留|原地等候)/g,'點「停駐」')
  .replace('沿草坡靠近，等城堡轉身放梯。','推動搖桿靠近，推到底奔跑')
  .replace(/C\s*或\s*Esc\s*恢復手動/g,'點「接手」恢復手動')
  .replace(/(?:按住\s*)?Q\s*\+\s*W\s*/g,'點「引路」後前推')
  .replace(/(?:按住\s*)?C\s*\+\s*W\s*(?:回堡|回航|折返)?/g,'按住「'+back+'」')
  .replace(/(?:按住\s*)?J\s*\+\s*W\s*/g,'點「互動」再前推')
  .replace(/(?:按\s*)?C\s*對準/g,'點「'+back+'」對準')
  .replace(/Q\s*對準/g,'點「引路」對準')
  .replace(/(?:按\s*)?Esc\s*留在堡內/g,'留在堡內')
  .replace(/(?:按\s*)?Esc\s*取消/g,'點「取消」')
  .replace(/(?:按\s*)?Enter\s*穿過門/g,'點「出門」')
  .replace(/S\s*往起居室/g,'搖桿後推到起居室')
  .replace(/(?:按住\s*)?W\s*跟隨鏡頭/g,'搖桿前推跟隨鏡頭')
  .replace(/A\s*[/／]?\s*D\s*轉向/g,'左右轉向')
  .replace(/按住\s*W\b/g,'搖桿前推')
  .replace(/(?:按住\s*)?Shift\s*(快跑|奔跑|加速)/g,'推到底$1')
  .replace(/WASD|方向鍵|按鍵/g,'搖桿')
  .replace(/(?:按\s*)?空白(?:鍵)?\s*(?:爬升|上升)/g,'點「上升」')
  .replace(/(?:按\s*)?空白(?:鍵)?\s*(?:上浮|跳躍)?/g,s.foot?'點「跳躍」':'點「上浮」')
  .replace(/(?:按\s*)?\bM\b\s*(?:換區|地圖)/g,'手帳')
  .replace(/(?:按\s*)?\bK\b\s*存檔/g,'選單存檔')
  .replace(/(?:按\s*)?\bF\b\s*展翼/g,'點「起飛」')
  .replace(/放開\s*Q\s*/g,'點「解鎖」')
  .replace(/(?:按住\s*|按\s*)?\b(?:[WASDXQCEIGBNFJVTRHKMLPZ]|Shift|Enter|Esc|Space)\b\s*/g,'')
  .replace(/\s*·\s*$/,'').trim()
}
