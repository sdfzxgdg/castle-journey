import {reference} from './references136.mjs.js'
// Etched relief is computed once from the same 8 m field and wet triangles as
// the walking surface. Keep the projection identical to the sailing chart.
import {marginalia} from './margin105.mjs.js'
import {geography,engrave} from './survey-sheet.mjs.js'
import {arrangeNames,nearestMark} from './map-labels.mjs.js'
import {pins} from './routes.mjs.js'
import {films} from './compass.mjs.js'
import {fieldSketch} from './fieldnotes.mjs.js'
const $=id=>document.getElementById(id),{floor,round,min,max,abs,PI,atan2}=Math
const width=1401,rows=976
export const compassPoint=(p,q)=>['北','東北','東','東南','南','西南','西','西北'][(round(atan2(q.x-p.x,p.z-q.z)*4/PI)+8)%8]
let drawn=false
export function paintMap(){
 if(drawn)return
 const pen=$('paper').getContext('2d'),im=pen.createImageData(width,rows),a=im.data
 const {relief:data,wet}=geography()
 let seed=20520
 const jitter=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296-.5}
 for(let z=0;z<rows;z++)for(let x=0;x<width;x++){
  const i=x+z*width,k=i*4,h=data[i]*.1
  const l=data[x?i-1:i]*.1,r=data[x+1<width?i+1:i]*.1,u=data[z?i-width:i]*.1,d=data[z+1<rows?i+width:i]*.1
  let R,G,B,dry=0,ink=jitter()*7
  const slope=x>3&&x<1397&&z>3&&z<972?(data[i-4]-data[i+4]+data[i-width*4]-data[i+width*4])*.0006:0
  const shade=min(1,max(-1,(l-r+u-d)*.023+slope))
  if(h<0||wet[i]){
   const blend=min(1,abs(h)*.012)
   R=201-48*blend;G=215-23*blend;B=197-12*blend
   if(!wet[i]&&h>-41&&(floor(h*.074)!==floor(u*.074)||floor(h*.074)!==floor(l*.074)))ink-=16
   if(l>=0&&u>=0&&h<0)ink-=40
   if(wet[i]){R=121;G=162;B=162}
  }else{
   const cap=min(1,max(0,(h-260)/145)),climb=min(1,h/190)
   const sep=x>274&&x<1168&&z<300?Math.sin(.037*x-.012*z)*14+Math.cos(.098*x+.024*z)*4:0
   const basin=min(1,max(0,(222-z+sep)/58))*min(1,max(0,(x-312+sep)/65))*min(1,max(0,(673-x+sep)/101))
   const pass=z<267&&x>735?min(1,max(0,(119-Math.hypot(x-890,(z-136)*1.12)+sep*.72)/69)):0
   dry=max(basin,.794*pass)
   R=232-46*climb+47*cap+37*dry;G=219-21*climb+34*cap-9*dry;B=181-27*climb+58*cap-26*dry
   const band=h>300?40:20
   if(floor(h/band)!==floor(u/band)||floor(h/band)!==floor(l/band))ink-=h%120<3?26:13
   ink+=shade*24
   if(min(l,r,u,d)<0)ink-=63
  }
  if(min(l,r,u,d)<0&&max(l,r,u,d)>=0)ink-=47
  // Use the actual map elevations. Hatching changes with aspect, like a rubbed pencil.
  const water=h<0||wet[i],fiber=jitter()*13
  const line=(x+(shade<0?z:-z)+Math.round(1.55*Math.sin(.064*z+.03*x))+rows)%6
  const graphite=water?0:Math.max(0,-shade)*((line===1||line===2)?44:10)
  const v=(R+G+B)/3-206
  const mark=ink+fiber*1.8-graphite+Math.sin(.27*x+.44*z+1.5*Math.sin(z*.043)+jitter())*5
  const moss=!water&&h>50&&h<252?min(1,(h-50)/60)*max(0,1-dry):0
  a[k]=(water?166:249)-52*moss+v*.52+mark;a[k+1]=(water?201:230)-20*moss+v*.51+mark;a[k+2]=(water?196:183)-40*moss+v*.46+mark;a[k+3]=255
 }
 pen.putImageData(im,0,0)
 // Shore hachures and short wavelets stay off land, leaving the routes legible.
 pen.save();pen.lineCap='round';pen.lineJoin='round'
 for(let z=14;z<rows-15;z+=12)for(let x=16;x<width-24;x+=18){
  const X=x+Math.floor(11*jitter()),Z=z+Math.floor(7*jitter()),i=X+Z*width
  if(data[i]>=0||wet[i]||X<275&&Z<440&&Z>184||X>1241&&Z<175||Z>877&&X<190)continue
  const edge=Math.max(data[i-12],data[i+12],data[i-width*11],data[i+width*11])>0
  if(!edge&&jitter()<.39)continue
  const a=edge?3:7
  pen.lineWidth=edge?1.55:1.32;pen.strokeStyle=edge?'#46604f68':'#495e5457'
  pen.beginPath();pen.moveTo(X-a,Z);pen.quadraticCurveTo(X-.4*a,Z+2,X,Z-.75);pen.quadraticCurveTo(X+.4*a,Z+.9,X+a,Z-.3);pen.stroke()
  if(!edge){pen.beginPath();pen.moveTo(X-1,Z+3);pen.lineTo(X+a+3,Z+2.7);pen.stroke()}
 }
 pen.translate(1116,793)
 const sketch=new Path2D('M-56 0 Q-24 4 47 -3 L34 9 L-39 12 Z M-36 -1 L-30 -10 L16 -12 L29 -2 M-22 -11 L-16 -18 L9 -19 L14 -12 M-8 -18 L-10 -33 L-3 -34 L-1 -18 M-34 -7 L-37 -37 L-35 -37 L-32 -9 M34 -1 L30 -32 M-36 -34 Q-5 -9 31 -30 M-72 9 L-40 10 M-62 15 L29 14 M-26 19 L5 18 M37 10 L60 8 M-12 -39 Q-27 -37 -38 -43 T-71 -42 M36 -47 q8 -7 13 1 q4 -10 12 -10 M60 -68 q6 -2 10 3 q6 -8 12 -7')
 pen.strokeStyle='#4c5144a8';pen.lineWidth=2;pen.stroke(sketch)
 pen.translate(1.5,.4);pen.lineWidth=.75;pen.stroke(sketch)
 for(let x=-25;x<17;x+=6)pen.fillRect(x,-7,2.6,2.4)
 pen.restore()
 engrave(pen);marginalia(pen,data,jitter);drawn=true
}
export function setMark(b,i){
 b.setAttribute('aria-label',pins[i][0]);b.dataset.name=pins[i][0];b.style.setProperty('--slant',((i*17)%9-4)*.75+'deg')
 const label=document.createElement('span')
 label.setAttribute('aria-hidden','true');label.textContent=pins[i][0];b.append(label)
}
const panel=$('worldMap')
let markers=[]
// Never trigger a layout read for a moving marker. A new solution is
// needed only after a marker moves a few CSS pixels or home appears.
let scaleX=0,scaleZ=0,lastGuard=null
export function trackMapGuards(p,home){
 if(!scaleX||$('map').hidden||!$('log').hidden||$('map').classList.contains('plain'))return
 const prev=lastGuard
 const moved=(q,x,z)=>abs(q.x-x)*scaleX>=3||abs(q.z-z)*scaleZ>=3
 if(!prev||moved(p,prev.x,prev.z)||!!home!==prev.home||home&&moved(home,prev.hx,prev.hz)){
  lastGuard={x:p.x,z:p.z,home:!!home,hx:home?.x,hz:home?.z}
  refreshMap()
 }
}
function captionPlan(){
 if(!$('log').hidden||$('map').hidden||$('map').classList.contains('plain'))return
 const box=panel.getBoundingClientRect()
 if(!box.width||!box.height)return
 scaleX=box.width/11200;scaleZ=box.height/7800
 const local=b=>{
  const r=b.getBoundingClientRect()
  return {x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top}
 }
 const shown=markers.flatMap((b,i)=>{
  if(b.hidden)return []
  const {width:w,height:h}=b.firstChild.getBoundingClientRect()
  return [{...local(b),i,w,h,known:b.classList.contains('known'),active:b.classList.contains('active')}]
 })
 const guards=['me','home','point'].flatMap(k=>$(k).hidden?[]:[{...local($(k)),w:20,h:20}])
 const captions=arrangeNames(box.width,box.height,shown,guards)
 for(const m of shown){
  const q=captions.get(m.i),b=markers[m.i],label=b.firstChild
  b.classList.toggle('caption',!!q)
  if(m.active){
   if(b.getAttribute('aria-current')!=='location')b.setAttribute('aria-current','location')
  }else if(b.hasAttribute('aria-current'))b.removeAttribute('aria-current')
  label.style.left=q?'calc(50% + '+(q.x-m.x).toFixed(1)+'px)':'50%'
  label.style.top=q?'calc(50% + '+(q.y-m.y).toFixed(1)+'px)':'50%'
 }
}
let frame=0
export function refreshMap(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;captionPlan()})
}
const contacts=new WeakMap()
export function chartCoordinates(e){return contacts.get(e)??e}
export function bindMarks(all,onChoose){
 markers=all
 // A touch browser can move the synthetic click to the centre of the last
 // overlapping DOM button. Preserve the measured contact, but wait for a
 // click so scrolling, pointer cancellation and pinching never navigate.
 let touch=null
 panel.addEventListener('pointerdown',e=>{
  touch=e.pointerType==='touch'&&e.isPrimary?{clientX:e.clientX,clientY:e.clientY,tag:e.target,time:e.timeStamp}:null
 },true)
 panel.addEventListener('pointercancel',()=>{touch=null},true)
 panel.addEventListener('click',e=>{
  if(touch&&e.detail>0&&e.timeStamp-touch.time<1100)contacts.set(e,touch)
  touch=null
 },true)
 for(const [i,b] of markers.entries())b.onclick=e=>{
  if(b.hidden||$('map').classList.contains('plain'))return
  let index=i
  // User taps target the closest centre when two 44px hit areas overlap.
  // Keyboard, assistive technology, test clicks and written names stay exact.
  const click=chartCoordinates(e)
  if(e.detail>0&&(click.tag??e.target).tagName!=='SPAN'){
   const centres=markers.flatMap((a,k)=>{
    if(a.hidden)return []
    const {left,top,width,height}=a.getBoundingClientRect()
    return [{i:k,x:left+width/2,y:top+height/2}]
   })
   const hit=nearestMark(centres,click.clientX,click.clientY,b.getBoundingClientRect().width/2+1)
   if(hit!==-1)index=hit
  }
  onChoose(index)
 }
 new ResizeObserver(refreshMap).observe(panel)
 // When stationary, there is no timer remeasuring the page after its turn.
 $('chartSpread').addEventListener('animationend',e=>{
  if(e.animationName==='turn104'&&e.target===$('chartSpread'))refreshMap()
 })
 // Refit labels once the notebook font actually loads on first opening.
 document.fonts?.addEventListener('loadingdone',refreshMap)
 document.fonts?.ready.then(refreshMap)
}
let plate
export function showSketch(index){
 if(index===plate)return
 plate=index
 $('etching').replaceChildren(fieldSketch(index))
}
let waypointKey,waypointSelect
export function bookWaypoints(known,select){
 const key=known.join(',')
 if(key===waypointKey&&select===waypointSelect)return
 waypointKey=key;waypointSelect=select
 const target=$('entries')
 target.replaceChildren()
 for(const k of known){
  const b=document.createElement('button'),title=document.createElement('b'),source=document.createElement('small')
  title.textContent=pins[k][0];source.dataset.pin=k;source.textContent=reference(k)||'自由探索'
  b.append(fieldSketch(k),title,source,films[k][1])
  target.append(b)
  b.onclick=()=>{entriesMode(false);select(k);$('destination').focus()}
 }
 if(!target.childElementCount)target.textContent='首次抵達一處地標，這裡就會留下一頁見聞。'
}
export function entriesMode(on){
 if(!on)refreshMap()
 $('log').hidden=!on;$('chartSpread').hidden=on;$('layers').hidden=on;$('trail').textContent=on?'航圖':'見聞'
 $('trail').setAttribute('aria-pressed',String(on))
}
export function plain(on){
 if(!on)refreshMap()
 $('map').classList.toggle('plain',on);$('layers').textContent=on?'顯示標記':'純地圖'
 $('layers').setAttribute('aria-pressed',String(on))
}
$('trail').onclick=()=>{plain(false);entriesMode($('log').hidden)}
$('layers').onclick=()=>plain(!$('map').classList.contains('plain'))
