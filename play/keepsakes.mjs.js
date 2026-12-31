// Browser and WKWebView keep separate private, offline records. A photograph
// is self-contained so a failed write can't leave a dangling album index.
const key='faring.90.stop',cap=1048576,record=q=>q&&typeof q==='object'&&!Array.isArray(q)
const bytes=s=>new TextEncoder().encode(s).length
function parse(s){
 if(typeof s!=='string'||s.length>cap||bytes(s)>cap)return null
 try{const q=JSON.parse(s);return record(q)?q:null}catch{return null}
}
export function browserSave(storage){
 const bak=key+'.bak'
 let loaded=false,recovered=false,conflict=false,cache=null
 let primary=null,backup=null
 // Keep the exact pair seen at startup, including missing records,
 // explicit clears and malformed JSON. Reading a changed backup later
 // must not silently grant permission to overwrite it.
 function load(){
  if(!loaded){
   loaded=true
   try{
    primary=storage.getItem(key);cache=parse(primary)
    backup=storage.getItem(bak)
    if(!cache&&primary!=='null'){cache=parse(backup);recovered=!!cache}
   }catch{}
  }
  return cache&&JSON.parse(JSON.stringify(cache))
 }
 function previous(){if(!loaded)load();return parse(backup)}
 function changed(){
  conflict=storage.getItem(key)!==primary||storage.getItem(bak)!==backup
  return conflict
 }
 async function save(q,protect=false){
  try{
   const json=JSON.stringify(q)
   if((q!==null&&(!record(q)||!parse(json)))||bytes(json)>cap)return false
   if(!loaded)load()
   function commit(){
    if(changed())return false
    if(!protect&&parse(primary)&&primary!==json){
     storage.setItem(bak,primary)
     // A quota failure on the second write must still allow a retry.
     backup=primary
     if(changed())return false
    }
    storage.setItem(key,json)
    primary=json;cache=parse(json);recovered=false;return true
   }
   // Serialize cooperative windows on the same origin. Without Web
   // Locks, keep the checks and both writes in one synchronous turn.
   const locks=globalThis.navigator?.locks
   return locks?.request?await locks.request(key,async()=>commit()):commit()
  }catch{return false}
 }
 return Object.freeze({load,save,previous,clear:()=>save(null),get recovered(){return recovered},get conflict(){return conflict}})
}
// Only the game can tell if a syntactically valid record still has a safe
// landing. Select the last good one in memory; do not write on startup.
// An explicit clear is a tombstone, never an invitation to revive a backup.
export function checkedStops(source){
 let alternate=null,busy=false
 const copy=q=>q&&JSON.parse(JSON.stringify(q))
 function resolve(decode){
  const main=source.load()
  if(!main)return null
  const current=decode(main)
  if(current||source.recovered)return current
  const prior=source.previous?.()
  const displaced=prior&&decode(prior)
  if(displaced)alternate=copy(prior)
  return displaced??null
 }
 async function save(q){
  if(busy)return false
  busy=true
  try{
   const ok=await source.save(q,!!alternate)
   if(ok)alternate=null
   return ok
  }finally{busy=false}
 }
 return Object.freeze({resolve,load:()=>alternate?copy(alternate):source.load(),
  save,clear:()=>save(null),previous:()=>source.previous?.()??null,
  get recovered(){return !!alternate||source.recovered},get conflict(){return source.conflict===true}})
}
export function travelStore(){
 let source=window.SailSave
 if(!source){
  let store
  try{store=window.localStorage}catch{}
  source=browserSave(store)
 }
 return window.SailSave=checkedStops(source)
}
let db=null
function open(){
 if(db)return db
 return db=new Promise((yes,no)=>{
  const r=indexedDB.open('faring.private.90',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('journal')
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();db=null};yes(d)}
  r.onerror=r.onblocked=()=>{db=null;no(Error('本機儲存空間未開放'))}
 })
}
const nativeJournal=()=>globalThis.location?.protocol==='sail:'?window.webkit?.messageHandlers?.sail:null
export async function shelf(slot,value){
 if(!/^(?:prefs|pic(?:[0-5][0-9]|6[0-3]))$/.test(slot))throw Error('無效的相簿頁')
 const write=value!==undefined,json=write?JSON.stringify(value):''
 if(write&&((value!==null&&!parse(json))||bytes(json)>(slot==='prefs'?8192:cap)))throw Error('內容過大')
 const native=nativeJournal()
 if(native){
  const s=await native.postMessage({type:write?'journalWrite':'journalRead',slot,payload:json})
  return write?true:JSON.parse(s)
 }
 const d=await open()
 return new Promise((yes,no)=>{
  const tx=d.transaction('journal',write?'readwrite':'readonly'),st=tx.objectStore('journal')
  const req=write?st.put(json,slot):st.openCursor(slot)
  tx.oncomplete=()=>{
   if(write)return yes(true)
   if(!req.result||req.result.value==='null')return yes(null)
   const data=parse(req.result.value)
   if(data)yes(data);else no(Error('該張相片無法開啟'))
  }
  tx.onerror=tx.onabort=()=>no(Error('本機空間不足或不支援保存'))
 })
}
export const albumSize=64,slot=i=>'pic'+String(i).padStart(2,'0')
export function validPicture(p){
 return record(p)&&Number.isSafeInteger(p.at)&&typeof p.name==='string'&&p.name.length<=50&&
  typeof p.time==='string'&&p.time.length<=40&&typeof p.jpg==='string'&&p.jpg.length<cap&&p.jpg.length>200&&
  /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p.jpg)
}
export function normalizePrefs(p,systemMotion=false,handheld=false){
 const choice=(k,def)=>typeof p?.[k]==='boolean'?p[k]:def
 const level=(k,fallback)=>Number.isFinite(p?.[k])?Math.max(0,Math.min(100,Math.round(p[k]))):fallback
 return {music:level('music',65),nature:level('nature',76),effects:level('effects',88),sound:choice('sound',true),fine:choice('fine',!handheld),still:choice('still',systemMotion),
  radar:choice('radar',true),prompts:choice('prompts',false),touch:choice('touch',handheld)}
}
export function visitsOnly(arr,count){
 return Array.isArray(arr)?[...new Set(arr.filter(i=>Number.isInteger(i)&&i>=0&&i<count))]:[]
}
export function stamp(sky){
 const d=Math.floor(sky.hour*60)%1440
 return String(Math.floor(d/60)).padStart(2,'0')+':'+String(d%60).padStart(2,'0')
}
export function makePrint(canvas,label,sky,gate=null){
 const c=document.createElement('canvas')
 let x=0,y=0,w=canvas.width,h=canvas.height
 if(gate){
  if(![gate.x,gate.y,gate.w,gate.h].every(Number.isFinite)||gate.x<0||gate.y<0||gate.x+gate.w>1.001||gate.y+gate.h>1.001||gate.w<=0||gate.h<=0)throw Error('構圖框超出畫布')
  x=gate.x*w;y=gate.y*h;w*=gate.w;h*=gate.h
 }
 const k=Math.min(1,Math.max(w,h)===w?1600/w:1600/h,Math.min(w,h)===w?1080/w:1080/h)
 c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k))
 const ctx=c.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,x,y,w,h,0,0,c.width,c.height)
 const pic={at:Date.now(),time:'第 '+(1+sky.day)+' 日・'+stamp(sky)+'　'+sky.weather,name:label.slice(0,50),jpg:''}
 const optics=readOptics77(gate)
 if(optics)pic.optics=optics
 for(const quality of [.925,.82,.66,.53]){
  pic.jpg=c.toDataURL('image/jpeg',quality)
  if(validPicture(pic)&&pic.jpg.length<cap-4096)return pic
 }
 throw Error('相片超出本機儲存大小')
}
function readOptics77(g){
 return Number.isInteger(g?.lens)&&g.lens>=24&&g.lens<=105&&[-.7,0,.7].includes(g.ev)?{lens:g.lens,ev:g.ev}:undefined
}
export async function photos(){
 const images=[],unavailable=[]
 // Bound JS<->WebKit messages to four concurrent reads. Fetch only when the
 // book opens, and keep buffers out of the frame loop.
 for(let i=0;i<albumSize;i+=4)await Promise.all([i,i+1,i+2,i+3].map(async k=>{
  try{const p=await shelf(slot(k))
   if(p==null)return
   if(validPicture(p))images.push({index:k,at:p.at,jpg:p.jpg,name:p.name,time:p.time,card:p.card===true,subjects:p.subjects,optics:readOptics77(p.optics)})
   else unavailable.push(k)
  }catch{unavailable.push(k)}
 }))
 return {images:images.sort((a,b)=>b.at-a.at),unavailable}
}
function samePicture(q,p){
 if(!validPicture(q)||q.at!==p.at||q.jpg!==p.jpg||q.time!==p.time||q.name!==p.name)return false
 const a=readOptics77(q.optics),b=readOptics77(p.optics)
 return (!q.optics||!!a)&&a?.lens===b?.lens&&a?.ev===b?.ev
}
// A second tab may be taking a picture or deleting an old print. Keep the
// slot check and the write in one transaction, including the search for a
// vacancy. Only missing keys and the serialized tombstone are reusable.
async function updateAlbum(json,previous){
 const d=await open()
 return new Promise((resolve,reject)=>{
  const tx=d.transaction('journal','readwrite'),store=tx.objectStore('journal')
  let changed=false
  tx.oncomplete=()=>resolve(changed)
  tx.onerror=tx.onabort=()=>reject(Error('無法更新本機相簿'))
  function check(i){
   const id=slot(i),req=store.openCursor(id)
   req.onsuccess=()=>{
    const entry=req.result
    if(previous){
     if(!entry||!samePicture(parse(entry.value),previous))return
    }else if(entry&&entry.value!=='null'){
     if(i+1<albumSize)check(i+1)
     return
    }
    store.put(json,id).onsuccess=()=>{changed=true}
   }
  }
  check(previous?.index??0)
 })
}
export async function erasePicture(pic){
 if(!validPicture(pic)||!Number.isInteger(pic.index)||pic.index<0||pic.index>=albumSize)throw Error('找不到這張照片')
 if(!nativeJournal())return updateAlbum('null',pic)
 const id=slot(pic.index)
 if(!samePicture(await shelf(id),pic))return false
 return shelf(id,null)
}
export async function putPicture(pic){
 if(!validPicture(pic))throw Error('無效的相片')
 if(!nativeJournal()){
  const json=JSON.stringify(pic)
  if(!validPicture(parse(json)))throw Error('相片無效或內容過大')
  return updateAlbum(json)
 }
 for(let i=0;i<albumSize;i++){
  const id=slot(i)
  let value
  try{value=JSON.parse(await nativeJournal().postMessage({type:'journalRead',slot:id,payload:'vacancy104'}))}catch{continue}
  if(value==null){await shelf(id,pic);return true}
 }
 return false
}
// Always originate this action on the selected album page. The Mac shell
// reopens the matching slot and owns its own destination picker.
export async function developPhoto(p){
 if(!validPicture(p)||!Number.isInteger(p.index)||p.index<0||p.index>=albumSize)throw Error('找不到這張照片')
 if(location.protocol==='sail:'){
  const result=await window.webkit.messageHandlers.sail.postMessage({type:'developPhoto',payload:String(p.at),slot:slot(p.index)})
  return result?'已另存這張照片。':''
 }
 const a=document.createElement('a')
 a.href=p.jpg;a.download='城堡遠行_'+p.at+'.jpg'
 document.body.append(a);a.click();a.remove()
 return '已交給瀏覽器下載，原照仍在手帳內。'
}
