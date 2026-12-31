import {wake52,takeSeat52,seatedTick52,startSleep103,sleepTick103} from './cabin-comfort.mjs.js'
// Household actions are voluntary. Nothing spoils or consumes a resource.
// Save only settled state and small clocks, never a scene or an AudioContext.
const {min,max,hypot,sin,PI}=Math
const mealTime=4.7
const phases=['idle','simmer','ready','carry','served']
const safe=(q,hi=1)=>Number.isFinite(q)?max(0,min(hi,q)):0
export function houseLife(env={}){
 const s={}
 const sound=foley(env)
 const hour=()=>env.hour?.()??12
 const sleepTo=()=>hour()>=6.35&&hour()<18.25?19.24:6.55
 let lastTurn
 function load(q){
  q=q?.version===1?q:{}
  Object.assign(s,{
   meal:phases.includes(q.meal)?q.meal:'idle',elapsed:safe(q.elapsed,mealTime),
   lamp:q.lamp!==false,filling:q.filling===true,water:safe(q.water),vent:q.vent===true,
   shade:q.shade===true,drawn:q.shade===true?1:0,scope:false,focus:0,spent:0,flash:0,cook:0,reach:0,relief:0,lever:0,plop:0
  })
  wake52(s)
  s.cook=s.meal==='simmer'?s.elapsed/mealTime:s.meal==='idle'?0:1
  s.lever=Number(s.vent)
  lastTurn=undefined
 }
 function save(){
  const {meal,elapsed,water,filling,lamp,vent}=s
  return {version:1,meal,elapsed,water,filling,lamp,vent,...(s.shade?{shade:true}:{})}
 }
 function hint(p){
  if(s.sleep103)return ''
  if(p.zone==='壁爐')return 'E 添柴給爐心火　·　旁邊是轉盤門'
  switch(p.action){
   case 'scope':return s.meal==='carry'?'先把早餐端回餐桌':s.scope?'E 放下望遠鏡　·　移動會收起':'E 舉起望遠鏡'
   case 'shade':return s.shade?'E 拉開窗簾':'E 闔上窗簾'
   case 'bed':return s.meal==='carry'?'先把早餐端回餐桌':'E 休息到'+(sleepTo()>12?'入夜':'清晨')
   case 'tub':return s.filling?'E 放掉熱水':'E 注入熱水'
   case 'lamp':return s.lamp?'E 關工作燈':'E 開工作燈'
   case 'valve':return s.vent?'E 關閉洩氣閥':'E 開啟洩氣閥'
   case 'table':return s.seat==='table'&&s.settling?'E 起身　·　移動也會站起來':({carry:'E 擺好早餐',served:'E 享用早餐',ready:'廚房的早餐好了',idle:'E 在窗邊坐一會　·　廚房在另一側'})[s.meal]??'早餐快煮好了'
   case 'pot':return ({
    idle:'E 煎一份早餐',simmer:'鍋裡的蛋快熟了',ready:'E 端起早餐',carry:'E 放回流理臺',served:'早餐已在餐桌上'
   })[s.meal]
  }
  if(s.meal==='carry')return '把早餐端到窗邊的餐桌'
  if(p.zone==='駕駛室')return '舵輪後方通往起居室　·　E 接手駕駛　·　I 回外景'
  if(p.zone==='閣樓梯')return '樓梯通往工作室、浴室與臥室'
  if(p.zone==='機房梯')return '樓梯通往機械間'
  if(p.zone==='工作室')return '門內通往臥室　·　木梯回起居室'
  if(p.zone==='上層走廊')return '木門往臥室　·　拱門往浴室'
  if(p.zone==='臥室')return '床邊可休息　·　窗邊有拉繩'
  if(p.zone==='機械間')return '鍋爐旁有洩氣閥'
  if(p.zone==='觀景台')return '欄杆上有望遠鏡　·　I 回外景'
  if(p.zone==='起居室')return p.z> -3.58?'駕駛室門兩側有上下樓梯':'I 回外景'
  return ''
 }
 function act(p){
  if(s.sleep103)return '稍歇片刻'
  switch(p.action){
   case 'scope':
    if(s.meal==='carry')return '先把早餐端回餐桌，騰出手來'
    s.scope=!s.scope;sound.touch('scope')
    return s.scope?'望向遠方':'收好望遠鏡'
   case 'shade':
    if(s.meal==='carry')return '先把早餐端回餐桌，騰出手來'
    s.shade=!s.shade;sound.touch('cloth')
    return s.shade?'拉好窗簾，留盞小燈':'拉開窗簾，望向窗外'
   case 'bed':{
    if(s.meal==='carry')return '先把熱騰騰的早餐擺到桌上吧'
    if(!env.rest)return '床邊吹來微風'
    const h=sleepTo()
    startSleep103(s,p,h,env.still?.())
    return h>12?'在床邊歇一會，睡到入夜':'在床邊歇一會，睡到清晨'
   }
   case 'tub':
    s.filling=!s.filling;s.plop=1;sound.touch('tap')
    return s.filling?'熱水開始注入浴缸':'拔開木塞，水慢慢退去'
   case 'lamp':
    s.lamp=!s.lamp;sound.touch('tap')
    return s.lamp?'攤開圖紙，點亮工作燈':'熄掉工作燈'
   case 'valve':
    s.vent=!s.vent;s.relief=1;sound.touch('valve')
    return s.vent?'打開銅閥，讓蒸氣流入回管':'關上閥，壓力逐漸回穩'
   case 'pot':
    if(s.meal==='idle'){
     s.meal='simmer';s.elapsed=s.cook=0;sound.touch('start')
     return '奶油融化了，把蛋打進鍋裡'
    }
    if(s.meal==='simmer')return '等蛋白凝固就可以起鍋'
    if(s.meal==='served')return '窗邊的早餐已經擺好了'
    s.meal=s.meal==='ready'?'carry':'ready';s.reach=1;sound.touch('plate')
    return s.meal==='carry'?'端著早餐，去窗邊的餐桌吧':'先放回流理臺保溫'
   case 'table':
    if(s.seat==='table'&&s.settling){
     s.settling=false
     return s.dish?'收好碗碟，站起身來':'起身把凳子推回桌下'
    }
    if(s.meal==='served'){
     s.meal='idle';s.elapsed=s.cook=0;takeSeat52(s,p,'table',true);sound.touch('plate')
     return '在窗邊坐下，趁熱享用早餐'
    }
    if(s.meal==='idle'){takeSeat52(s,p,'table');return '在窗邊坐下，看看外面的風景'}
    if(s.meal==='carry'){s.meal='served';s.reach=1;sound.touch('plate');return '把熱騰騰的早餐擺到桌上'}
    return s.meal==='ready'?'剛剛煎好的蛋還在鍋裡':'廚房有雞蛋和麵包'
  }
  return ''
 }
 function update(dt,moving=false){
  const still=env.still?.()
  if(moving)s.scope=false
  if(s.sleep103)sleepTick103(s,dt,env.rest,()=>sound.touch('cloth'))
  else seatedTick52(s,dt,moving,still)
  s.focus=still?Number(s.scope):safe(s.focus+(s.scope?2.71:-4.61)*dt)
  s.drawn=still?Number(s.shade):safe(s.drawn+(s.shade?1.164:-1.372)*dt)
  for(const k of ['flash','reach','plop','relief'])s[k]=max(0,s[k]-dt*(k==='relief'?.58:1.56))
  if(s.meal==='simmer'){
   s.elapsed=min(mealTime,s.elapsed+dt)
   s.cook=s.elapsed/mealTime
   if(s.elapsed>=mealTime){s.meal='ready';sound.touch('cooked')}
  }
  s.water=safe(s.water+dt*(s.filling?.239:-.339))
  s.lever+=(Number(s.vent)-s.lever)*(1-Math.exp(-6*dt))
 }
 load()
 return {s,act,hint,save,load,update,lower(){s.scope=false;s.focus=0;wake52(s)},play(dt,t,p,az){sound.frame(dt,t,p,az,s)},stoke(){s.flash=1;sound.touch('feed')},
  turn(i){if(lastTurn!==undefined&&i!==lastTurn)sound.touch('tap');lastTurn=i},get hour(){return hour()},get still(){return env.still?.()??false}}
}
// Short one-shots follow the real tap, pan, pressure valve and fire. No
// independent loop survives the room, pause or the game's sound switch.
function foley(env){
 let ctx,buffer,ping=0,crackle=0,drip=0,seed=311
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function hit(freq,dur,strength,kind='bandpass',pan=0){
  const a=env.audio?.()
  if(!a?.ctx||a.ctx.state!=='running'||!a.destination||strength<.0005)return
  try{
   if(ctx!==a.ctx){
    ctx=a.ctx;buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*.91),ctx.sampleRate)
    const v=buffer.getChannelData(0)
    for(let j=0;j<v.length;j++)v[j]=2*rnd()-1
   }
   const n=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime
   n.buffer=buffer;b.type=kind;b.frequency.value=freq;b.Q.value=kind==='bandpass'?1.63:.8
   g.gain.setValueAtTime(.00001,t)
   g.gain.exponentialRampToValueAtTime(strength,t+min(.013,dur*.19))
   g.gain.exponentialRampToValueAtTime(.00001,t+dur)
   n.connect(b).connect(g)
   if(ctx.createStereoPanner){
    const f=ctx.createStereoPanner();f.pan.value=max(-.93,min(.93,pan));g.connect(f).connect(a.destination)
   }else g.connect(a.destination)
   n.start(t,rnd()*.15,dur)
  }catch{/* Optional hardware sound is never a switch or movement lock. */}
 }
 function touch(kind){
  switch(kind){
   case 'scope':hit(314,.07,.089,'lowpass');hit(1899,.055,.064);break
   case 'cloth':hit(783,.45,.079,'lowpass');hit(2180,.44,.027);break
   case 'tap':hit(1857,.115,.089);hit(284,.119,.16,'lowpass');break
   case 'plate':case 'cooked':hit(2458,.117,.095);hit(1302,.183,.056);break
   case 'valve':hit(621,.64,.172,'lowpass');hit(1378,.665,.068);break
   case 'feed':hit(462,.65,.185,'lowpass');hit(2840,.09,.064);break
   case 'start':hit(3027,.24,.075);hit(582,.46,.14);break
  }
 }
 function frame(dt,t,p,az,s){
  ping-=dt;crackle-=dt;drip-=dt
  if(crackle<=0&&p.level===0){
   const dx=.19-p.x,dz=-7.7-p.z,d=hypot(dx,dz),pan=(-Math.cos(az)*dx+Math.sin(az)*dz)/max(.55,d)
   hit(1090+rnd()*2670,.043+rnd()*.136,.067*(1+s.flash)/(1+.65*d*d),'bandpass',pan)
   if(d<3.55)hit(305,.34,.092/(1+.48*d*d),'lowpass',pan)
   crackle=(.164+.42*rnd())/(1+s.flash)
  }
  if(ping<=0){
   if(p.level===0&&s.meal==='simmer')hit(3121,.249,.092/(1+hypot(p.x-3,p.z+7.6)))
   if(p.zone==='浴室'&&s.water>0&&s.water<1)hit(s.filling?1506:842,.352,.048)
   if(p.zone==='機械間'&&s.relief>.01)hit(1534,.482,.063*s.relief)
   ping=.1+.09*rnd()
  }
  if(drip<=0){
   if(/雨/.test(env.weather?.()??'')&&p.level!==-1)hit(971+rnd()*960,.072,.028*(1+p.level),'bandpass',sin(t*2.03))
   drip=.04+.091*rnd()
  }
 }
 return {touch,frame}
}
