import {letters,ledger,table} from './letters.mjs.js'
import {field,photoBit} from './field.mjs.js'
import {pocketWork} from './desk.mjs.js'

const node=(tag,text,cls)=>{
 const e=document.createElement(tag)
 if(text)e.textContent=text
 if(cls)e.className=cls
 if(tag==='button')e.type='button'
 return e
}
export function homeLetters({scene,camera,state,sites,touch,still,release,unlocked,foley,notice,crew}){
 const log=ledger(),pin=document.getElementById('trail90')
 let action=null,round=0,reply=-1,timer=0
 const ready=()=>unlocked()
 const work=pocketWork({release,still,touch,cue:(key,id,i)=>{
  if(key==='tap')foley('beat100')
  else if(key==='strike')foley('slip100',i)
  else foley(key,id)
 }})
 const clear=()=>{
  work.leave();action?.drop();action=null;reply=-1;timer=0
  if(pin.dataset.letter){pin.hidden=true;delete pin.dataset.letter}
 }
 const signal=(text,key)=>{notice(text);foley(key)}
 const success=id=>{
  foley('meet',id);reply=id;timer=9
  if(id===0||table(id)){action?.drop();action=null}
  if(!work.active)notice('收到'+letters[id].name+'的回信　·　記得儲存旅程')
 }
 function connect(){
  const id=log.id,token=log.token
  if(id<0)return
  if(id!==state().lead){log.choose(-1);return}
  const done=()=>{if(log.claim(id,token))success(id)}
  function desk(){
   if(!table(id)||id!==log.id)return
   work.open(id,round++,done)
  }
  action=field(id,{scene,sites,signal,still,touch,release,done,desk,album:log})
 }
 function choose(id){
  clear();log.choose(id);connect()
 }
 function restore(q){
  clear();log.restore(ready()?q:null);connect()
 }
 function page(list,team,home,env,redraw,portrait){
  if(!team.complete||!ready())return
  const id=team.lead,l=letters[id],signed=log.has(id),active=log.id===id
  const call=node('section',null,'afterCall'),top=node('div',null,'letter100'),main=node('div'),tools=node('div',null,'opts100')
  const small=node('small','旅伴的約定　'+log.count+' / '+letters.length+'　　'+l.name+' ・ '+l.place)
  const head=node('strong',l.title+(signed?'　✓':''))
  const p=node('p',l.story)
  const map=l.pin===null?'':'flag'+l.pin
  const canGo=map&&env.canMap(map)
  const needs=id===0&&!team.buddy&&log.photos!==2
  const btn=node('button',needs?(home?'先選同行者':'回到旅程'):active?(canGo?'看地圖':'繼續赴約'):signed?'再玩一次':'去赴約','start100')
  if(needs&&!home)p.textContent+='　先回到大城堡，選一位同行者。'
  main.append(small,head,p);btn.id='beginAfter100'
  btn.onclick=()=>{
   if(!ready()||state().lead!==id)return
   if(needs&&home){document.getElementById('buddy96')?.focus();return}
   if(!active&&!needs)choose(id)
   if(canGo)env.chartVisit(map)
   else env.page('play')
  }
  tools.append(btn);top.append(main,tools);call.append(top)
  if(active){
   const back=node('button','先收起')
   back.onclick=()=>{choose(-1);redraw();document.getElementById('beginAfter100')?.focus()}
   tools.append(back)
  }
  if(signed)call.append(node('p','「'+l.reply+'」','returned100'))
  const read=node('details'),summary=node('summary',log.count===11?'回信都到了　·　翻一翻':'展開所有約定與回信')
  read.append(summary)
  for(const t of letters){
   const row=node('p',null,'post100'),text=node('span')
   const done=log.has(t.id)
   text.append(node('b',t.name+'　'),node('span',t.title+'　·　'+t.place))
   text.append(node('small',done?'「'+t.reply+'」':log.id===t.id?'赴約中':t.story))
   row.append(portrait(t.id),text)
   row.classList.toggle('signed100',done)
   read.append(row)
  }
  read.append(node('small','換人會收起目前的約定。回信會跟著旅程一起存下。'))
  call.append(read);list.append(call)
 }
 function ticket(gate){
  if(log.id!==0||!gate)return
  const bit=photoBit(state(),camera,gate)
  return {bit,token:log.token}
 }
 function develop(ticket){
  if(!ticket||log.id!==0||ticket.token!==log.token)return
  const {bit,token}=ticket
  if(log.expose(bit,token)){success(0);return}
  const hint=log.photos===1?'還缺一張和旅伴的合照':log.photos===2?'把城堡放在畫面中央':'下堡拍下城堡，再與旅伴合照'
  notice((bit?'照片已收下':'照片收進相簿')+'　·　'+hint)
 }
 function step(dt,time,live,wave){
  if(work.active){work.step(dt);return}
  if(reply>=0&&live&&(timer-=dt)<=0)reply=-1
  if(!action)return
  const s=state()
  s.live=live;s.wave=wave
  if(!action.run(s,dt,time)){action.drop();action=null}
 }
 function hint(show){
  if(!show||log.id<0&&reply<0){
   if(pin.dataset.letter)delete pin.dataset.letter
   return
  }
  const end=reply>=0,l=letters[end?reply:log.id]
  const words=[(end?'收到回信':'旅伴的約定')+'　'+log.count+' / 11　›',l.name+' ・ '+l.title,
   end?(log.count===11?'信都收齊了。回旅伴席讀信，記得存檔。':'回旅伴席讀信，記得存檔。'):action.cue(state())]
  pin.dataset.letter='yes';pin.hidden=false
  for(let i=0;i<3;i++)if(pin.children[i].textContent!==words[i])pin.children[i].textContent=words[i]
 }
 pin.addEventListener('click',e=>{
  if(!pin.dataset.letter)return
  e.stopImmediatePropagation();pin.blur();crew()
 },true)
 return {page,ticket,develop,step,hint,restore,ready,key:work.key,get open(){return work.active},
  save:log.save,get count(){return log.count},changed:id=>{if(id!==log.id)choose(-1)},
  mailTarget:f=>action?.mailTarget(f),use:()=>log.id>=0&&action.use(state()),
  launched:talents=>{if(log.id>=0)action.launched(state(),talents)},
  echo:()=>{if(log.id===7)action.echo(state())},
  read:()=>({unlocked:ready(),...log.save(),id:log.id,board:work.read(),...action?.read()})}
}
