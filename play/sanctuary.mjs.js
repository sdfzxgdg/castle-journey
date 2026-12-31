import {pathFolk} from './inhabitants/path-folk103.mjs.js'
import {hearing77} from './inhabitants/hearing77.mjs.js'
import {course,ford} from './inhabitants/inlet-steps.mjs.js'
import {renewal} from './inhabitants/silva.mjs.js'
import {twilight} from './inhabitants/twilight.mjs.js'
import {understory} from './inhabitants/understory.mjs.js'
import {family} from './inhabitants/folk-batch108.mjs.js'
import {height,waterY} from './atlas.mjs.js'
import {prepareSpring} from './inhabitants/spring.mjs.js'
import {denPack52} from './inhabitants/wolf-pack52.mjs.js'
import {greatWolf} from './wolf.mjs.js'
import {easeTo,smooth} from './animal.mjs.js'
const {min,max,PI,abs,hypot,sin,cos,atan2}=Math
const X=6450,Z=2980
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function listen(i,t,age){
 const a=age-.13*(i%5)-.052*Math.floor(i/5)
 const side=i%2?1:-1
 const idle=.12*sin(t*1.21+i)+.41*side*Math.max(0,cos(t*1.06+i*4.72))**9
 if(a<0||a>1.53)return idle
 return idle+side*(.61*smooth(0,.21,a)*(1-smooth(.24,.4,a))+.58*sin((a-.28)*31)*smooth(.27,.38,a)*(1-smooth(.34,1.52,a)))
}
export function sanctuary(T,scene){
 const patch=renewal(scene),kin=family(T),wild=understory(T,scene)
 const trailFolk=pathFolk(scene,kin,listen),lake=shoreSpirits(T,scene,kin,trailFolk)
 const ears=[hearing77(),hearing77(),hearing77()]
 function shutter(p){
  wild.shutter(p)
  if(!near||!wolf?.root.visible)return
  const all=[update(),...pack.young]
  for(let i=0;i<3;i++){
   const a=all[i]
   if(a)ears[i].hear(p,a,a.a,11.4,.086+.094*i,alert>.01)
  }
 }
 const listening=()=>({pack:ears.map(e=>e.ear.turn+e.ear.start),...wild.listening()})
 let cubs=null,wolf=null,quiet=0,present=false,bond=false,reply=0,alert=0
 const pack=denPack52(T)
 let u=0,speed=0,last=null,near=false,clock=0,side=0,gaze=0,steps=0,pace=0,turnRate=0
 let visiting=false,away=0,pressure=0,holding=false,spin=0
 function update(){
  const a=PI*.5+side-atan2(1.31*PI*cos(u*PI),16.91)
  const x=X-18.1+u*16.91,z=Z-67.57+sin(u*PI)*1.31
  const sniff=present&&!reply&&speed<.18&&quiet>1.3?1:0
  return {x,z,a,y:height(x,z),look:gaze,watch:alert>0?.81:reply>0?.61:.13,
   member:0,size:1,speed:pace,turnRate,act:alert?'yield':reply?'answer':sniff?'sniff':pace>.04?'patrol':'rest',
   startle:min(1,alert*1.8),sniff,
   answer:reply?sin(PI*reply/3.5):0}
 }
 function restore(q){
  lake.restore();wild.reset();patch.reset();pack.reset();ears.forEach(e=>e.reset());pace=turnRate=0
  visiting=holding=false;away=pressure=spin=0
  quiet=0;present=false;bond=!!q?.seen;reply=alert=0;u=0;last=null;speed=0;steps=0;kin.hide();near=false;clock=0;side=0;gaze=0
 }
 function sense(dt,p,foot,boost){
  for(const h of ears)h.update(dt)
  lake.sense(dt,p,foot,boost);wild.update(dt,p,foot,boost);patch.update(dt,p,foot,boost)
  near=hypot(p.x-X,p.z-Z+57)<137&&abs(p.y-186)<27
  if(!near){quiet=pressure=away=reply=alert=0;present=visiting=holding=false;last=null;return}
  const before=last,walking=last?distance(last,p)/dt:0
  last={x:p.x,z:p.z};clock+=dt
  const lane=foot&&p.z<Z-25&&abs(p.x-X)<26
  if(lane&&walking<.48)quiet+=dt
  else quiet=0
  alert=max(0,alert-dt);reply=max(0,reply-dt)
  const w=update(),gap=distance(p,w),roam=hypot(p.x-X,p.z-Z+65)
  // Remember the visitor across footfalls and small camera adjustments.
  // Only the caller's own inward motion counts, never the wolf's approach.
  const closing=before?(distance(before,w)-gap)/dt:0
  pressure=lane&&gap<6.2&&closing>.72?min(.42,pressure+dt):max(0,pressure-2*dt)
  if(lane&&(pressure>(boost?.19:.38)||gap<3.65&&closing>.55||boost&&walking>18&&gap<10))alert=2.4
  if(!lane||alert>0){present=false;reply=0}
  else if(roam<19.5&&quiet>(bond?.55:1.22))present=true
  if(!foot||alert>0)visiting=false
  else if(lane&&roam<17&&(present||quiet>.51))visiting=true
  away=visiting&&(!lane||roam>19.5)?away+dt:0
  if(away>1.4){visiting=present=false;away=0}
  const calm=visiting,desired=bond?4.48:5.74
  if(!calm||gap>desired+1.1)holding=false
  else if(gap<=desired+.025)holding=true
  // Brake along the dry bank before stopping. A small step back should
  // not summon another step forward or reverse the whole pack.
  const target=calm?(bond?1:.94):0
  const run=(target-u)*16.91,dir=Math.sign(run)
  const prior=u,heading=side
  const swivel=dir<0?-PI:0
  const turn=swivel-side,rate=alert?2.32:1.14
  const aim=Math.sign(turn)*min(rate,Math.sqrt((alert?22:5)*abs(turn)))
  const ramp=dt*(alert?14:3)
  spin+=max(-ramp,min(ramp,aim-spin))
  side+=max(-abs(turn),min(abs(turn),spin*dt))
  if(abs(side-swivel)<.0001)spin=0
  const willing=cos(side)*dir>(alert?.73:.96)&&(dir>0?gap>2.95:gap>4.8||p.x>w.x)
  const room=calm?min(abs(run),holding||away||quiet<.38?0:max(0,gap-desired)):abs(run)
  const goalSpeed=willing?min(alert?2.46:dir<0?1.8:bond?2.04:1.99,Math.sqrt(3.2*room)):0
  speed+=max(-dt*2.05,min(dt*(alert?4.2:1.36),goalSpeed-speed))
  if(willing)u+=dir*min(abs(run),speed*dt)/16.91
  if(!willing||abs(target-u)<.00001)speed=0
  if((u!==prior||side!==heading)&&!pack.present(update(),foot?p:null,swivel-side)){
   side=heading;spin=0
   if(u===prior||!pack.withdraw(update(),w,foot?p:null)){
    u=prior;speed=0
   }
  }
  const now=update()
  pace=distance(w,now)/dt
  turnRate=atan2(sin(now.a-w.a),cos(now.a-w.a))/dt
  pack.tick(dt,clock,now,p,foot,calm,alert,reply)
  let angle=atan2(p.x-w.x,p.z-w.z)-w.a
  gaze=easeTo(gaze,(lane&&roam<23?max(-.56,min(.56,atan2(sin(angle),cos(angle)))):.22*sin(clock*.46)),2.4,dt)
  steps+=dt
 }
 function hint(p){
  if(lake.near)return lake.hint()
  if(!near||p.z>Z-27||abs(p.x-X)>15||p.z<Z-81)return ''
  if(!present)return '鬆開按鍵，安靜聽一會兒　·　等白狼走近'
  if(hypot(p.x-X,p.z-Z+65)>14)return '樹根後有動靜　·　Q + W 往林中走，停下來觀察'
  if(!bond)return 'E　輕聲回應　·　和白狼保持距離'
  return 'E 再次回應　·　找湖冠鹿請到林心湖'
 }
 function greet(p,onReply){
  if(lake.near)return lake.greet()
  const answer=wild.greet(p,onReply)
  if(answer)return answer
  if(!present||!near||hypot(p.x-X,p.z-Z+65)>14)return ''
  if(reply>2.35)return '白狼側耳聽著，等牠回應。'
  let known=bond
  bond=true;reply=3.5
  return known?'牠們認得這個聲音，輕輕搖了搖頭':'白狼從溪畔抬起視線'
 }
 function draw(t,p,foot){
  // Spread the five source meshes over separate approach frames.
  if(foot&&near)kin.warm()
  lake.draw(t,p,foot);wild.draw(p,foot);patch.draw(t,p,foot)
  let visible=near&&foot&&p.z<Z-23&&abs(p.x-X)<50
  if(!visible){
   if(wolf)wolf.root.visible=false
   for(const c of cubs||[])c.root.visible=false
   return
  }
  const elapsed=min(.24,steps);steps=0
  if(!wolf){wolf=greatWolf(T,scene,height);wolf.root.userData.subject104='莫納'}
  wolf.root.visible=true
  const w=update()
  wolf.pose(t,w,elapsed,ears[0].ear);pack.sample(0,wolf)
  if(!cubs)cubs=[.64,.71].map((scale,i)=>{
   const c=greatWolf(T,scene,height,i+1);c.root.scale.setScalar(scale);c.root.userData.subject104='白狼';return c
  })
  for(const [i,c] of cubs.entries()){
   c.root.visible=true
   c.pose(t+i*1.1+.6,pack.young[i],elapsed,ears[i+1].ear)
   pack.sample(i+1,c)
  }
 }
 function contact(x,y,z,r,h){
  if(patch.contact(x,y,z,r,h)||wild.contact(x,y,z,r,h))return true
  if(!near||!wolf?.root.visible)return false
  return pack.contact(update(),x,y,z,r,h)
 }
 // Look once when the traveller explicitly changes to first person.
 // Keep the trail and return prompts available. Turning away is free.
 function packFrame(p){
  if(!near||!wolf?.root.visible||hypot(p.x-X,p.z-Z+65)>11||alert>0)return null
  const w=update(),d=distance(w,p)
  if(d<2.8||d>25)return null
  // At the first bend the pack is still twenty metres away. Aim at
  // the near half of the bank so the approach can finish in the frame.
  if(d>9&&w.x<6444&&p.x>6450)return {x:6445.6,z:2912.75,eye:1.27}
  const ahead=d<6?.86:.46
  return {x:w.x+sin(w.a)*ahead,z:w.z+cos(w.a)*ahead,eye:1.49}
 }
 return {restore,sense,hint,greet,draw,shutter,listening,contact,packFrame,signal:p=>lake.near?null:wild.signal(p),observe:p=>patch.near(p)||wild.near(p),shore:lake,save:()=>({seen:bond}),info:()=>({trailSpirits:trailFolk.visible,clearing:patch.state(),wolves:wolf?.root.visible?3:0,pack:pack.info(),wild:wild.info(),lake:lake.info(),present,bond,quiet,alert,u,visible:0,wolf:update()})}
}

// The lake borrows the supplied forest residents. They appear in sequence
// only after a quiet arrival. Do not tie this encounter to wall-clock time.
function shoreSpirits(T,scene,kin,trailFolk){
 const dusk=twilight(scene)
 let preparing=null,prepared=null
 function prepare(show){
  if(visitor||prepared)return
  preparing??=prepareSpring(T,scene)
  const start=performance.now()
  // During normal walking each step yields. If a replay skips straight to
  // the encounter, finish synchronously so no animation tick is lost.
  do{
   const part=preparing.next()
   if(part.done){prepared=part.value;preparing=null;return}
  }while(show||performance.now()-start<1.15)
 }
 let visitor=null,pause=0,near=false,previous=null,answer=0,bond=false
 let waiting=false,rush=0
 function clear(){pause=answer=rush=0;bond=waiting=false}
 function restore(){visitor?.reset();dusk.reset();clear();near=false;previous=null}
 // Keep the trailhead as the easiest approach. Beyond it, follow the
 // real waterline of the inlet, with a little more room on the way out.
 function onBank(p){
  const d=hypot(p.x-5966,p.z-2587)
  if(d>(near?54:38)||abs(p.y-177)>3.65)return false
  if(d<(near?10.5:8.6))return true
  const y=height(p.x,p.z)
  if(y<175.78||y>178.83||abs(p.y-y)>.59)return false
  const dx=5910-p.x,dz=2520-p.z,k=(near?11.2:8.45)/hypot(dx,dz)
  const x=p.x+dx*k,z=p.z+dz*k
  if(waterY(x,z)===176&&height(x,z)<175.97)return true
  // The west turn goes behind a pair of roots. At this bend the
  // nearest shore lies due north, not in the direction of lake centre.
  const l=p.z-(near?13.7:10.4)
  return p.x<5963&&p.z>2583&&waterY(p.x,l)===176&&height(p.x,l)<175.97
 }
 // Acquire once on V or E. Walking and looking away remain manual.
 function frame(p){
  const high=dusk.form?.opacity>.47?dusk.form:null
  const dx=(high?.x??ford.x)-p.x,dz=(high?.z??ford.z)-p.z
  return {yaw:atan2(dx,dz),pitch:atan2(p.y+1.56-(high?.y??178.59),max(1,hypot(dx,dz)))}
 }
 function magnify(p,az){
  const dx=ford.x-p.x,dz=ford.z-p.z,d=max(1,hypot(dx,dz))
  const watch=min(1,max(0,((sin(az)*dx+cos(az)*dz)/d-.61)*3.85))
  return watch*min(32,max(0,63-2*atan2(5.18,d)*180/PI))
 }
 function sense(dt,p,foot,boost){
  near=foot&&onBank(p)
  if(!near){previous=null;clear();return}
  const speed=previous?distance(p,previous)/dt:0
  previous={x:p.x,z:p.z}
  rush=speed>4.3||boost&&speed>2?rush+dt:0
  if(!bond&&(rush>.23||speed>18)){pause=0;waiting=false;return}
  if(!bond){
   if(speed<.86)pause+=dt
   else pause=max(0,pause-dt*1.3)
   if(pause>=3.5||waiting&&pause>=1.25){
    bond=true;answer=3;waiting=false
   }
  }else pause+=dt
  answer=max(0,answer-dt)
 }
 function greet(){
  if(dusk.form?.opacity>.47){waiting=true;answer=2.3;return '響枝精看向湖心。長長的腳印正穿過月光。'}
  if(pause<1.25&&!bond){
   waiting=true
   return '響枝精聽見了，停下腳步，望向水面。'
  }
  if(bond&&visitor?.listen())return '湖冠鹿轉動雙耳，緩緩垂下眼簾。'
  if(bond&&answer>2.4)return '留意牠腳邊的花。'
  bond=true;answer=3;waiting=false
  return '響枝精轉過頭，湖面泛起了漣漪。'
 }
 function hint(){
  if(dusk.form?.opacity>.47)return '夜行湖冠鹿　·　V 仰望湖心'
  if(!bond)return waiting?'已輕聲回應　·　請在水邊停步':pause<1.25?'湖邊停步　·　E 呼喚響枝精':'E 輕聲回應　·　或安靜等湖冠鹿走近'
  return visitor?.state()?.opacity>.67?'湖冠鹿　·　E 輕聲回應　·　V 觀察':'湖冠鹿　·　V 切換近景'
 }
 function draw(t,p,foot){
  const daylight=dusk.update(t,p,visitor?.position()||(near&&bond?course(p):null))
  const show=near&&foot&&bond&&daylight>.001
  if(foot&&hypot(p.x-5966,p.z-2587)<69){
   kin.warm()
   if(!visitor)prepare(show)
   if(show&&!visitor){visitor=prepared;prepared=null}
  }
  visitor?.draw(t,show,bond,daylight,p)
  trailFolk.draw(t,p,foot,answer)
 }
 return {restore,sense,draw,hint,greet,frame,magnify,get near(){return near},get night(){return near?dusk.form:null},get watching(){return near&&bond&&!dusk.form},get encountered(){return near&&bond&&(dusk.form?.opacity>.47||!!visitor?.approached)},info:()=>({pause,bond,waiting,near,night:dusk.form,visitor:near?visitor?.state()||null:null,visible:trailFolk.lake})}
}
