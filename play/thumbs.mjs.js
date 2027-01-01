// Each pointer owns only the keys it pressed. Releasing one finger must not
// drop forward drive from the other. Keyboard state is kept independently.
const $=id=>document.getElementById(id)
const codeFor=k=>k.length===1?'Key'+k:k
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
export function controls(canvas,env){
 const pad=$('pad'),thumb=pad.firstElementChild,acts=$('acts'),padInput={drive:0,strafe:0,boost:false}
 const route=$('route137'),radar=$('radar')
 let armed=false,box=null,cancelling=false
 function arm(value){
  if(armed===value)return
  armed=value
  route.classList.toggle('armed',value)
  pad.classList.toggle('armed',value)
  route.textContent=value?'放手導航':route.dataset.label
 }
 function navigate(){
  if(!allow||route.hidden||!env.capture()||env.photographing())return
  // Run the real Q handler with a neutral forward stick. No synthetic
  // key is held across frames, so mounted return can latch on release.
  if(env.auto()){env.press('Escape');return}
  if(env.steering()){env.press('KeyQ');return}
  if(down.size)return
  padInput.drive=1;padInput.strafe=0
  try{env.press('KeyQ')}finally{padInput.drive=0}
 }
 route.onclick=()=>{if(stick===-1)navigate()}
 radar.onclick=()=>{if(allow&&env.capture()&&!env.photographing())env.press('KeyM')}
 radar.onkeydown=e=>{
  if(allow&&!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();radar.click()}
 }
 const down=new Map(),codes=new Set(),look=new Map()
 let stick=-1,startX=0,startY=0,spread=0,signature='',allow=false,context='',holdView=false
 const releasePad=()=>{
  stick=-1;box=null;arm(false);padInput.drive=padInput.strafe=0;padInput.boost=false
  thumb.style.transform='';pad.classList.remove('run')
 }
 const release=id=>{
  const owned=down.get(id)
  if(!owned)return
  down.delete(id)
  for(const k of owned){
   let shared=false
   for(const v of down.values())if(v.includes(k))shared=true
   if(!shared){codes.delete(k);env.up(k)}
  }
 }
 function clear(){
  releasePad();look.clear();spread=0;env.cancelLook?.()
  for(const id of [...down.keys()])release(id)
 }
 function enable(on){
  clear();allow=on;radar.tabIndex=on?0:-1
  if(on)radar.setAttribute('role','button');else radar.removeAttribute('role')
  radar.setAttribute('aria-label',on?'開啟手帳地圖':'局部地圖，北方在上')
  context='';holdView=false;document.body.classList.toggle('touch',on);$('handset').hidden=!on
 }
 let radius=1
 const movePad=e=>{
  if(e.pointerId!==stick)return
  const r=radius,dx=e.clientX-startX,dy=e.clientY-startY,m=Math.hypot(dx,dy)
  arm(!!box&&!route.hidden&&!cancelling&&e.clientY<=box.bottom&&e.clientY>=box.top-12&&e.clientX>=box.left&&e.clientX<=box.right)
  const g=m>r?r/m:1
  thumb.style.transform='translate('+g*dx+'px,'+g*dy+'px)'
  const f=clamp((m/r-.1)/.66,0,1)
  const x=m?dx/m:0,y=m?-dy/m:0
  padInput.strafe=Math.abs(x)<.21?0:x*f;padInput.drive=Math.abs(y)<.15?0:y*f
  const boost=m>r*1.08;padInput.boost=boost;pad.classList.toggle('run',boost)
 }
 pad.onpointerdown=e=>{
  if(!allow||pad.hidden||stick!==-1||e.button>0)return
  e.preventDefault();pad.setPointerCapture(e.pointerId);stick=e.pointerId
  const b=pad.getBoundingClientRect();startX=b.x+b.width*.5;startY=b.y+b.height*.5
  radius=b.width*.42
  box=route.hidden||cancelling?null:route.getBoundingClientRect()
  if(env.auto())env.press('Escape')
  else if(env.steering())env.press('KeyQ')
  movePad(e)
 }
 pad.onpointermove=movePad
 pad.onpointerup=e=>{
  if(e.pointerId!==stick)return
  movePad(e)
  const go=armed
  releasePad()
  if(go)navigate()
 }
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(e.pointerId===stick)releasePad()}
 function hold(e,b,keys){
  if(!allow||b.parentElement!==acts||e.button>0||down.has(e.pointerId))return
  e.preventDefault();b.setPointerCapture(e.pointerId)
  const pressed=keys.split('+').map(codeFor)
  down.set(e.pointerId,pressed)
  for(const k of pressed){
   if(!down.has(e.pointerId))break
   if(!codes.has(k)){codes.add(k);env.down(k)}
  }
 }
 function layout(state){
  if(!allow)return
  // A rung of the ladder is not a helm. Release a held direction once,
  // and prevent a new thumb action until the corresponding input is live.
  const locked=state.crossing||state.busy||state.fish&&!state.sailing||state.mini==='split'||state.mini==='join'
  // A held approach button may reach the ladder before touchend.
  // Release its chord at that boundary so it cannot hide Board, keep a
  // drive held inside, or turn a stale finger into the next action.
  const stop=!!(locked||state.preview)
  const section=locked?'busy':state.preview?'preview':state.room?'room':
   state.bus?'ride':state.mount?'animal':state.plane?'plane':state.train?'train':state.inner?'inside':
   state.foot?state.greeting?state.canBoard?'ladder':state.introAction||'arrival':'walk':
   state.fish?'swim':state.mini?'mini':'helm'
  if(context!==section){clear();context=section}
  holdView=state.crossing||state.preview
  pad.hidden=stop
  if(down.size)return
  const {foot,fish,mini,inner,auto,room,plane,bus,mode,preview,outside,move,tip,action}=state
  const list=[]
  const add=(k,v,primary=false)=>list.push([k,v,primary])
  const has=k=>new RegExp('(?:^|[\\s　·，、])'+k+'(?=$|[\\s　，、])').test(tip)
  const toggle=()=>add('Q',state.routeLock?'解鎖':'引路')
  const route108=(name,active=state.returning108)=>add(active?'Q':'W+Q',active?'接手':name)
  if(auto)add('Escape','取消')
  if(locked){
   if(state.busy&&has('T'))add('T',tip.includes('原速')?'原速':'快轉',true)
  }else if(preview){add('Escape','留下');add('E','出門',true)}
  else if(room){
   add('I','外景');add('V','視角')
   if(has('E'))add('E',action||'使用',true)
  }else if(bus){add('V','視角');if(state.skiff)route108('回航');add('RideExit',state.skiff?'回原岸':'回原站');add('E',state.skiff&&state.manual?'靠岸':tip.includes('恢復原速')?'原速':'加速',!!state.manual)}
  else if(state.mount){add('V','視角');route108(state.deer108?'回堡':'回程',state.deerGuide108||state.returning108);add('RideExit','下騎');add('Space','跨越',true)}
  else if(state.broom){add('V','視角');add('RideExit','結束');route108('回鐘樓');add('X','下降');add('Space','上升',true)}
  else if(plane){route108('回航');add('E','結束');add('V','視角');add('X','下降');add('Space','上升',true)}
  else if(state.train){add('V','視角');add('RideExit','回原站');add('E','看窗外',true)}
  else if(inner){add('V','視角');add('B','離開');add('C+W','折返');toggle();add('E',action||'互動',true)}
  else if(foot&&state.greeting){
   add('V','視角');add('Space','跳躍')
   add('Emotes','動作')
   if(state.canBoard)add('E','登堡',true)
   else if(state.introAction==='flag')add('E','打卡',true)
   else if(state.introAction==='talk')add('E','說話',true)
   else add('W','靠近',true)
  }else if(foot){
   add('V','視角')
   if(outside)add('B','回家')
   if(!move&&!state.canBoard)add('Emotes','動作')
   if(state.canFollow)add('Z',state.following?'停駐':'跟隨')
   if(!state.context&&has('N'))add('N','天氣')

   if(!outside||tip.includes('隧道'))toggle()
   add('Space','跳躍')
   if(state.canBoard||state.context||has('E')||tip.includes('回應'))add('E',state.canBoard?'登堡':state.actions>1?'互動':action||'互動',true)
  }else if(fish){
   add('V','視角')
   if(!state.context&&has('N'))add('N','回聲')
   route108(state.toBow108?'回航':'引路',state.routeLock);add('X','下潛');add('Space','上浮');add('E',state.context?'互動':'回收',true)
  }else{
   const air=['air','depart','arrive'].includes(mode)
   if(!mini)add('I','入艙')
   if(air||mode==='swim')add('T','巡航')
   add('V','視角')
   if(!state.context&&has('N'))add('N','遠望')
   if(!auto&&!air&&mode!=='swim')add('G','下堡')
   if(!auto&&(state.forest108||state.channel108))route108(state.toYard108||state.channel108?'折返':'引路',state.routeLock)
   else if(!auto){if(!air&&!mini)add('C+W','折返');toggle()}
   if(air){add('X','下降');add('Space','上升',true)}
   if(!air||has('E'))add('E',state.context?'互動':mini?'重組':mode==='swim'?'放艇':air?'引導':'分拆',true)
   if(!mini&&state.unlocked)add('F',air?mode==='arrive'?'中止':'降落':'起飛',!air)
  }
  // Keep route actions at the left thumb, including vehicle returns.
  const nav=list.findIndex(([k])=>k==='Q'||k==='W+Q'||k==='Escape'&&auto)
  const shortcut=nav<0?null:list.splice(nav,1)[0]
  cancelling=!!(auto||state.routeLock||state.deerGuide108||state.returning108)
  route.hidden=!shortcut||stop||room
  const title=cancelling?'停止導航':shortcut?.[0]==='W+Q'&&shortcut[1]!=='引路'?'↑ '+shortcut[1]:'↑ 自動導航'
  if(route.dataset.label!==title){
   route.dataset.label=title
   if(!armed)route.textContent=title
   route.classList.toggle('active',cancelling)
   route.setAttribute('aria-label',cancelling?title:'搖桿上拉放手或點一下'+title.slice(2))
  }
  if(route.hidden||cancelling)arm(false)
  const key=JSON.stringify(list)
  if(key===signature)return
  signature=key;const parts=[]
  // Stable thumb positions. Do not move Jump when Interact appears.
  const slots=new Map()
  const put=(k,slot)=>{if(list.some(a=>a[0]===k)&&!slots.has(k))slots.set(k,slot)}
  if(foot&&!state.mount&&!plane&&!bus&&!state.train&&!inner){
   put('E',0);put('W',0);put('Space',1)
  }else if(list.some(a=>a[0]==='Space')){
   put('Space',0);put('X',1);put('E',2)
  }else {
   const primary=list.find(a=>a[0]==='G'&&!state.context&&!mini)||list.find(a=>a[0]==='E'&&a[2])||list.find(a=>a[2])||list.find(a=>a[0]!=='V')
   if(primary)put(primary[0],0)
  }
  put('V',3)
  for(const k of ['G','F','I','E',...list.map(a=>a[0])]){
   const free=[1,2,4,5,6,7].find(n=>![...slots.values()].includes(n))
   put(k,free)
  }
  for(const [k,label,accent] of list){
   const b=document.createElement('button');b.type='button';b.textContent=label
   if(k.includes('+'))b.setAttribute('aria-label',label+'，按住前進')
   b.dataset.slot=slots.get(k);b.dataset.code=k;b.className=accent?'accent':''
   if(k==='Q'||k==='Z')b.setAttribute('aria-pressed',String(k==='Q'?!!state.routeLock:!!state.following))
   b.onpointerdown=e=>hold(e,b,k)
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId)
   b.onclick=e=>{if(e.detail===0&&allow&&b.parentElement===acts){
    const keys=k.split('+').map(codeFor).filter(code=>!codes.has(code))
    for(const u of keys)env.down(u)
    for(const u of keys)env.up(u)
   }}
   parts.push(b)
  }
  acts.replaceChildren(...parts)
 }
 const canFrame=()=>!holdView||!!env.photographing?.()
 const span=()=>{const [p,q]=look.values();return p&&q?Math.hypot(p.x-q.x,p.y-q.y):0}
 canvas.onpointerdown=e=>{
  if(!env.capture()||look.size>=2||e.button>0)return
  canvas.setPointerCapture(e.pointerId)
  const p={x:e.clientX,y:e.clientY,d:0,t:performance.now(),tap:true,touch:e.pointerType==='touch'}
  look.set(e.pointerId,p)
  if(look.size===2){env.cancelLook?.();spread=span();for(const it of look.values())it.tap=false}
 }
 canvas.onpointermove=e=>{
  const p=look.get(e.pointerId);if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.d+=Math.hypot(dx,dy)
  if(look.size===2){
   const next=span();if(canFrame()&&spread>8&&next>8)env.zoom(625*Math.log(spread/next));spread=next
  }else if(canFrame())env.rotate(dx,dy)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
  const p=look.get(e.pointerId);look.delete(e.pointerId);spread=0
  if(p&&e.type!=='pointerup')env.cancelLook?.()
  if(p?.tap&&p.d<10&&performance.now()-p.t<390&&e.type==='pointerup'){
   if(!env.pick?.(e.clientX,e.clientY)&&p.touch)env.restore()
  }
 }
 canvas.onwheel=e=>{if(canFrame())env.zoom(e.deltaY*(e.deltaMode===1?16:1))}
 return {enable,layout,clear,pad:padInput,held:k=>codes.has(k)}
}
