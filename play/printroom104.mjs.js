import {displayName} from './references136.mjs.js'
import {species104,safe104} from './wildprint104.mjs.js'
import {makePrint,putPicture,albumSize} from './keepsakes.mjs.js'
const $=id=>document.getElementById(id)
export function printroom104(env,open,reload){
 let album=[],queue=[],revision=0,page='all',lost=0
 const again=$('again113')
 again.onclick=()=>{const shots=album.slice();dismiss();env.replay113(shots)}
 const label=$('photoStatus'),list=$('prints'),contact=$('contact104')
 const pages=$('sheets105'),loupe=$('loupe105'),size=8
 let sheet=0,hover
 function dismiss(){
  clearTimeout(hover);loupe.hidden=true;loupe.firstChild.removeAttribute('src')
 }
 function preview(b,p){
  dismiss()
  hover=setTimeout(()=>{
   if(!b.isConnected||!b.getClientRects().length)return
   const r=b.getBoundingClientRect()
   loupe.classList.toggle('left105',r.left+r.width/2>innerWidth/2)
   loupe.firstChild.src=p.jpg;loupe.lastChild.textContent=displayName(p.name)+'　'+p.time
   loupe.hidden=false
  },155)
 }
 function turn(i){
  dismiss()
  const count=Math.ceil(list.children.length/size)
  sheet=Math.max(0,Math.min(i,count-1))
  for(const [k,b] of Array.from(list.children).entries())b.hidden=Math.floor(k/size)!==sheet
  pages.hidden=count<=1
  $('earlier105').disabled=sheet===0;$('later105').disabled=sheet+1>=count
  $('folio105').textContent=(sheet+1)+'  /  '+count
 }
 $('earlier105').onclick=()=>turn(sheet-1)
 $('later105').onclick=()=>turn(sheet+1)
 $('photoPanel').parentElement.addEventListener('scroll',dismiss,{passive:true})
 window.addEventListener('blur',dismiss)
 const choose=p=>{dismiss();queue=album;open(p)}
 function clear(){
  dismiss();pages.hidden=true;revision++;album=[];queue=[];contact.replaceChildren();again.hidden=contact.hidden=$('roll104').hidden=true
 }
 function tile(p,name){
  name=displayName(name)
  const b=document.createElement('button')
  if(p){
   const img=new Image()
   img.alt=p.time;img.src=p.jpg;img.loading='lazy';b.append(img);b.onclick=()=>choose(p)
   b.onpointerenter=e=>{if(e.pointerType==='mouse')preview(b,p)}
   b.onpointerleave=b.onpointercancel=b.onblur=dismiss
   b.onfocus=()=>{if(b.matches(':focus-visible'))preview(b,p)}
  }else b.disabled=true
  const caption=document.createElement('span');caption.textContent=name
  b.title=name;b.append(caption);list.append(b)
 }
 const cards=()=>album.filter(a=>!a.card).reverse()
 async function recap(){
  const rev=revision,pics=cards()
  if(!pics.length){label.textContent='拍下第一張風景，就能從這裡回望旅程。';return}
  const selected=pics.length<=5?pics:Array.from({length:5},(_,i)=>pics[Math.round((pics.length-1)*i/4)])
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=1200;c.height=1500;c.setAttribute('role','img');c.setAttribute('aria-label','旅途照片拼貼')
  ctx.fillStyle='#f6efd9';ctx.fillRect(0,0,c.width,c.height)
  const regions=[[54,54,1092,726],[54,800,536,269],[610,800,536,269],[54,1089,536,269],[610,1089,536,269]]
  if(selected.length===1)regions[0]=[54,54,1092,1304]
  if(selected.length===2)regions[1]=[54,800,1092,558]
  if(selected.length===3)regions[1][3]=regions[2][3]=558
  if(selected.length===4)regions[3][2]=1092
  for(const [i,pic] of selected.entries()){
   const img=new Image();img.src=pic.jpg
   try{await img.decode()}catch{label.textContent='有一張底片讀不到，請回相簿檢查。';return}
   if(revision!==rev)return
   const [x,y,w,h]=regions[i],scale=Math.max(w/img.width,h/img.height)
   ctx.drawImage(img,(img.width-w/scale)/2,(img.height-h/scale)/2,w/scale,h/scale,x,y,w,h)
  }
  ctx.fillStyle='#313d34';ctx.font='600 45px serif';ctx.fillText('風行　・　城堡遠行',54,1440)
  ctx.textAlign='right';ctx.font='32px serif';ctx.fillText(displayName(pics[0].name)+'　→　'+displayName(pics.at(-1).name),1144,1440,610)
  contact.replaceChildren(c);contact.hidden=false
  $('card104').hidden=false
  $('card104').onclick=async()=>{
   const b=$('card104');b.disabled=true
   try{
    const p=makePrint(c,'旅途明信片',env.status().sky)
    p.card=true
    const saved=await putPicture(p)
    if(rev!==revision)return
    if(saved)reload(p.at)
    else label.textContent='相簿沒有空位。先另存一張照片，再自行決定是否移除。'
   }catch{if(rev===revision)label.textContent='未能存入相簿。原照仍在。'}finally{b.disabled=false}
  }
 }
 function show(which){
  dismiss();revision++;page=which
  contact.hidden=$('card104').hidden=true;contact.replaceChildren()
  list.replaceChildren();list.hidden=false;list.classList.toggle('index104',which==='species')
  $('recap104').hidden=!env.complete()
  again.hidden=which!=='recap'||!env.complete()||!env.replay113
  for(const id of ['all','species','recap'])$(id+'104').setAttribute('aria-pressed',String(which===id))
  const warn=lost?lost+' 張相片無法開啟。':''
  if(which==='species'){
   const seen=new Set(env.wildlife104.save())
   label.textContent=warn+'已記錄 '+seen.size+' / '+species104.length+' 種　·　讓生物清楚入鏡，P 取景、E 拍照。'
   for(const n of species104.filter(n=>seen.has(n))){
    const found=album.find(a=>safe104(a.subjects).includes(n))
    tile(found,'✓ '+n+(found?'':'　·　已記錄'))
   }
   for(let i=seen.size;i<species104.length;i++)tile(null,'未發現　'+String(i+1).padStart(2,'0'))
  }else if(which==='recap'){
   label.textContent=warn+'從第一張到最近一次旅行　·　點下方照片翻閱原照。明信片存入相簿後可另存分享。'
   recap();for(const p of cards())tile(p,p.name)
  }else{
   label.textContent=warn+(album.length?'本機相簿　'+album.length+' / '+albumSize+'　·　停在照片上放大，點一下可另存。':'綠披風按 P 取景、E 拍照。其他旅伴可在選單點「拍照」。')
   for(const p of album)tile(p,[p.name,...safe104(p.subjects).slice(0,2)].join(' ・ '))
  }
  turn(0)
 }
 for(const id of ['all','species','recap'])$(id+'104').onclick=()=>show(id)
 return {clear,show,get page(){return page},
  update(images,unavailable,selected){
   album=images;lost=unavailable.length;$('roll104').hidden=false;show('all')
   const p=album.find(a=>a.at===selected);if(p)choose(p)
  },
  step(pic,d){const q=page==='recap'?cards():queue;if(q.length)open(q[(q.indexOf(pic)+d+q.length)%q.length])}}
}
