import {letters} from './letters.mjs.js'
import {bench} from './benches.mjs.js'
import {fieldDrawing,touchPoint} from './illustrations.mjs.js'
const el=(tag,text,cls)=>{
 const n=document.createElement(tag)
 if(text)n.textContent=text
 if(cls)n.className=cls
 return n
}
// The world still draws behind the open page. No second timer or RAF.
export function pocketWork({cue,still,touch,release}){
 let game=null,paint=null,finish,age=0,lastMessage='',count=0,settled=false
 const dlg=el('dialog'),header=el('header'),canvas=el('canvas'),head=el('h3'),subtitle=el('small')
 const close=el('button','收起'),text=el('p'),buttons=el('div',null,'taps100'),panel=el('div',null,'controls100')
 const msg=el('div',null,'reply100'),progress=el('strong')
 dlg.id='desk100';dlg.setAttribute('aria-labelledby','task100');head.id='task100'
 canvas.setAttribute('role','img');msg.setAttribute('role','status')
 header.append(subtitle,head,close)
 panel.append(header,text,progress,buttons,msg)
 dlg.append(canvas,panel);document.body.append(dlg)
 function leave(){
  if(!game)return
  dlg.close();paint=finish=game=null;release()
  canvas.width=1;canvas.height=1
 }
 close.onclick=leave;dlg.oncancel=e=>{e.preventDefault();leave()}
 const set=(obj,s)=>{if(obj.textContent!==s)obj.textContent=s}
 function render(){
  const {b}=game
  const {name,reply}=letters[b.id]
  const state=b.done?'已收到回信':b.id===9?'經過的鏡片':b.id===1?'接合':b.id===2?'針腳':b.id===3?'風標':'水門'
  if(b.n!==count){if(!b.done)cue('select',b.id);count=b.n}
  if(b.pulse){cue(b.pulse===1?'tap':'strike',b.id,b.slip);b.pulse=0}
  if(b.done&&!settled){
   settled=true;finish()
   buttons.replaceChildren()
   const back=el('button','回到旅程')
   back.onclick=leave;buttons.append(back);back.focus()
  }
  set(progress,state+(b.done?'　·　記得儲存旅程':'　'+b.n+' / '+b.goal))
  const info=b.done?name+'「'+reply+'」':b.outcome||b.id===10&&b.running&&'過了水門再換舵。'||b.id===3&&b.running&&'看紙飛機的中心，落在兩支風標之間。'||b.idle
  if(info!==lastMessage){set(msg,info);lastMessage=info}
  if(!b.done){
   if(b.id===10)set(buttons.children[1],b.still?'順流':b.running?'回正舵':b.distance?'續行':'放船')
   if(b.id===1)for(let j=0;j<3;j++){
    const item=buttons.children[j]
    item.classList.toggle('selected',j===b.selected)
    const alt=b.buttons[j]+(j===b.slip?'，有額外一響':'，一響')
    if(item.getAttribute('aria-label')!==alt)item.setAttribute('aria-label',alt)
   }
   const extra=b.id===1?['左','中','右'][b.slip]+'輪有兩聲。':
    b.id===2?'選中星釘 '+(b.selected+1)+'。下一針在 '+(b.route[b.n]+1)+'。':
    b.id===9?'選中第 '+(b.selected+1)+' 面。'+(b.flags[b.selected]?'左上至右下':'左下至右上')+'。':''
   if(extra!==canvas.getAttribute('aria-description'))canvas.setAttribute('aria-description',extra)
  }
  paint()
 }
 function change(fn){
  if(!game||settled)return
  fn();render()
 }
 function activate(i){
  change(()=>{
   const {b}=game
   if(b.id===1)b.selected=i
   if(b.id===10&&b.running&&i===1&&!b.still)b.tiller=0
   game.act(i)
  })
 }
 function key(e){
  if(!dlg.open)return false
  if(e.metaKey||e.altKey||e.ctrlKey||e.code==='Tab'||e.code==='Enter'&&document.activeElement?.tagName==='BUTTON')return true
  e.preventDefault()
  if(e.repeat)return true
  if(e.code==='Escape'){leave();return true}
  if(settled){if(['KeyE','Space'].includes(e.code))leave();return true}
  const {b}=game
  const dir=['KeyA','ArrowLeft'].includes(e.code)?-1:['KeyD','ArrowRight'].includes(e.code)?1:0
  if(dir){
   if(b.id===10)activate(1+dir)
   else if(b.id!==3)change(()=>game.select(dir))
  }else if(['KeyE','Space','ArrowUp','KeyW'].includes(e.code)){
   if(b.id===1)activate(b.selected)
   else activate(1)
  }else if(b.id===3&&['ArrowDown','KeyS'].includes(e.code))activate(0)
  return true
 }
 canvas.addEventListener('click',ev=>{
  const rect=canvas.getBoundingClientRect()
  change(()=>touchPoint(game,(ev.clientX-rect.left)*800/rect.width,(ev.clientY-rect.top)*420/rect.height))
 })
 function open(id,round,fn){
  if(dlg.open)return
  release();game=bench(id,round,still());settled=false;finish=fn;lastMessage=''
  age=0;count=game.b.n
  const {b}=game
  if(touch()){
   if(id===2)b.idle='點布上的星釘，也可以選好位置再點穿線。'
   if(id===3&&!b.still)b.idle='點紙飛機借風，先滑行一下再對準缺口。'
   if(id===10&&!b.still)b.idle='點放船出發。點水面或左右掌舵調整船頭。'
  }
  const {title,name,place}=letters[id]
  set(head,title);set(subtitle,name+'　／　'+place)
  set(text,b.hint)
  canvas.setAttribute('aria-label',title+'。'+b.hint)
  buttons.replaceChildren()
  for(const [n,label] of b.buttons.entries()){
   const e=el('button',label)
   e.type='button'
   e.onclick=()=>activate(b.buttons.length===1?1:n)
   buttons.append(e)
  }
  paint=fieldDrawing(canvas,b);render()
  dlg.showModal()
  buttons.children[0].focus({preventScroll:true})
 }
 function step(dt){
  if(!game||settled)return
  const b=game.b
  if((b.still&&b.id!==1)||b.id===9||b.id===10&&!b.running||b.id===3&&!b.running)return
  age+=Math.min(.115,dt)
  if(age<1/40)return
  for(;age>=1/90;age-=1/90)game.step(1/90)
  if(!b.still||b.pulse)render()
 }
 return {open,leave,key,step,get active(){return dlg.open},
  read:()=>game?{...game.b,light:game.b.light?{path:game.b.light.path,lit:[...game.b.light.lit]}:null}:null}
}
