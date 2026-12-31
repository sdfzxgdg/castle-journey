// A flag records a deliberate local action. Walking, map travel and ambient
// animations alone never grant a stamp. Progress belongs to this voyage.
import {pins} from './routes.mjs.js'
import {visits,cue} from './outings.mjs.js'
import {nearGoal} from './street.mjs.js'
import {lakeBank} from './landings.mjs.js'
import {porch} from './paths.mjs.js'
import {gates} from './crossings.mjs.js'
import {court} from './east.mjs.js'
import {walkSupport} from './atlas.mjs.js'
import {flagField} from './red-flag-art77.mjs.js'
const {sin,cos,abs,atan2,hypot,PI}=Math
// Entries follow the same permanent ids as pins, not the order of discovery.
// A clue describes a route, without giving away the scene beyond the flag.
const notes=[
 ['湖上白羽','從湖邊朝牧場木籬走，找籬旁的旗。'],
 ['迎風試飛','沿跑道走到機庫對面的觀測席。'],
 ['礦車出發','沿鐵橋往下看，在上橋前的調度台搖旗。'],
 ['田埂風車','往大樟樹站走，過灌渠後留意田埂旁的小風車。'],
 ['海上回旗','先和麵包師打招呼，再沿長坡下到碼頭盡頭。'],
 ['白岩起航','走向白岩下的海灣，營帳前有面旗。'],
 ['簷下海風','沿盤山路走到黃屋，風鈴掛在門廊外。'],
 ['苔岸回音','沿樹根小徑找到溪畔紅旗，放慢腳步等候。'],
 ['谷口乘風','穿過磨坊間的曬穀場，找疾羽駒棚旁的旗。'],
 ['星環對齊','在外環泊台下堡，朝月泉升降口走，留意坡道旁的銅環。'],
 ['雪嶺來車','循纜線找雪地候車亭，在上月台前停步。'],
 ['巡海燈束','從山坡望向燈塔，在崖邊望台找旗。'],
 ['潟湖歸帆','走到背風的淺灣，旗子面向外海。'],
 ['長尾追風','跟著山口的燕尾風箏去風架，拱門後有一座測風站。'],
 ['蘆岸初潮','沿蘆葦走到籬門，先看看往渡口的木棧道。'],
 ['石塔鐘聲','順著石塔找鐘索，在上旋梯前停步。'],
 ['花田引路','穿過紅花田，留意隧道前的竹籃。'],
 ['船塢起重','循滑道走到能看見吊臂的調度台。'],
 ['水輪爐火','先在水輪旁找鼓風桿，再去鐵砧。'],
 ['渡船晚鐘','繞到飯店前庭，旗子面向渡船靠岸處。'],
 ['西坡貨斗','跟著纜繩走到索道站，再沿棧橋下山。'],
 ['潮庭回聲','在雙燈間分離甲骨魚，穿過北側水門，在潮庭紅浮標旁發出回聲。'],
 ['水際足音','由外林沿小徑到水邊，或從白狼溪岸翻過山徑。'],
 ['井底泉光','從沙地走到井欄，先找石拱前的旗。']
]
const special=new Set([3,6,9,16])
const localSite=(id,p,task)=>({...p,id,task})
const sideSites=()=>{
 const [,mx,mz]=pins[3], [,tx,tz]=pins[16]
 const [,sx,sz]=pins[9], sky=gates.sky
 const [,px,pz]=pins[4], [,fx,fz]=pins[7]
 return [
  {id:3,x:mx+1.9,z:mz-25.9,look:PI,label:'里山田埂',task:'拉動竹風車',message:'竹輪轉了起來，木鳥跟著拍翅。'},
  localSite(4,nearGoal({x:px,z:pz},true),'升旗等船回應'),
  {id:6,x:porch.x+1.08,z:porch.z,look:porch.look,label:porch.label,task:'搖動貝殼風鈴',message:'貝殼碰了碰，藍色短箋在風中翻轉。'},
  localSite(7,nearGoal({x:fx,z:fz}),'停步後輕聲回應'),
  {id:9,x:sky.x+(sx-sky.x)*.31,z:sky.z+(sz-sky.z)*.31,look:atan2(sky.x-sx,sky.z-sz),y:sky.y,label:'外環升降口前',task:'轉動銅星盤',message:'兩道星環交會，金星指向月泉升降口。'},
  {id:16,x:tx,z:tz-22,look:PI,label:'紅花田隧道前',task:'揚起籃裡的花瓣',message:'紅花瓣乘風飄向隧道口。'},
  {id:21,...court,y:-46,look:0,task:'發出回聲'},
  localSite(22,lakeBank,'呼喚水邊的響枝精')
 ]
}
function makeSite(q){
 const {id,x,z,look,label,task,message}=q
 const y=id===21?q.y:walkSupport(x,z,pins[id][3])?.y
 const [stamp,clue]=notes[id]
 // Keep the halyard inside the actual E radius, offset from the walking
 // axis and never in the doorway. The dive buoy is beside the swim lane.
 // Keep the creek, forge and narrow approach to the west ramp unobstructed.
 const side=id===21?4.6:[3,7,12,18,20].includes(id)?-1.65:1.65
 const ahead=id===21?5.2:id===6?-.7:.7
 const px=x+side*cos(look)+ahead*sin(look),pz=z-side*sin(look)+ahead*cos(look)
 const py=walkSupport(px,pz,pins[id][3])?.y
 return {id,x,y,z,look,label,task,message,stamp,clue,name:pins[id][0],key:id===21?'N':'E',pole:{x:px,y:py,z:pz},side:Math.sign(side),
  bearing:id===9?atan2(gates.sky.x-px,gates.sky.z-pz):look}
}
export function redFlags(scene,onStamp=()=>{}){
 const sites=[...visits,...sideSites()].map(makeSite).sort((a,b)=>a.id-b.id)
 const done=new Set(),times=new Map()
 const art=flagField(scene,sites)
 // Only the pole is a solid. Keep navigation and boots on the same radius.
 // A local index avoids testing all 24 flags at each movement substep.
 const cells=new Map()
 const cell=(x,z)=>Math.floor(x/16)*1024+Math.floor(z/16)
 for(const {id,pole} of sites){
  if(id===21)continue
  for(const u of [-1.1,1.1])for(const v of [-1.1,1.1])cells.set(cell(pole.x+u,pole.z+v),pole)
 }
 function contact(x,y,z,r,h){
  if(r>.92||h>3.5)return false
  const pole=cells.get(cell(x,z))
  return !!pole&&y<pole.y+3.43&&y+h>pole.y-.12&&(pole.x-x)**2+(pole.z-z)**2<(r+.09)**2
 }
 const has=id=>done.has(id)
 const entry=q=>({id:q.id,name:q.name,label:q.label,task:q.task,clue:q.clue,stamp:q.stamp,key:q.key,x:q.x,y:q.y,z:q.z,done:has(q.id)})
 const save=()=>({v:1,ids:[...done].sort((a,b)=>a-b)})
 function restore(data){
  done.clear();times.clear()
  if(data?.v===1&&Array.isArray(data.ids)){
   for(const id of data.ids.slice(0,sites.length*2))if(Number.isInteger(id)&&sites[id]?.id===id)done.add(id)
  }
  art.reset()
 }
 function book(){return {count:done.size,total:sites.length,complete:done.size===sites.length,entries:sites.map(entry)}}
 function find(p,sub){
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.z))return null
  if(sub){
   const q=sites[21]
   return abs(p.y-q.y)<6.5&&hypot(p.x-q.x,p.z-q.z)<9?q:null
  }
  for(const q of sites){
   if(q.id===21||abs(p.x-q.x)>=3||abs(p.z-q.z)>=3||abs(p.y-q.y)>1.55)continue
   // Keep the yellow-house prompt outside, even with a casement open.
   if(q.id===6&&p.x<porch.x-.38)continue
   if((p.x-q.x)**2+(p.z-q.z)**2<9)return q
  }
  return null
 }
 function stamp(q,t,message){
  if(!message||!Number.isFinite(t))return message
  const first=!has(q.id)
  if(t-(times.get(q.id)??-Infinity)>1.1)times.set(q.id,t)
  if(!first)return message
  done.add(q.id);onStamp()
  const count=done.size===sites.length?'全境紅旗集齊':'紅旗 '+done.size+'/'+sites.length
  return count+'・'+q.stamp+'　'+message
 }
 function action(p,t){
  if(!p||!Number.isFinite(t))return null
  const q=find(p,false),event=cue(p,t)
  if(event){
   // handIron can return a second event carrying id 18. It is a separate
   // action at the forge, not a remote flag. Never swallow that response.
   if(!q||q.id!==event.id||q.label!==event.label)return event
   return {...event,message:stamp(q,t,event.message)}
  }
  if(!q||!special.has(q.id))return null
  const dx=q.pole.x-p.x,dz=q.pole.z-p.z
  const look=q.id===16?q.look:atan2(dx,dz)
  return {id:q.id,look,pitch:q.id===16?.12:.045,message:stamp(q,t,q.message)}
 }
 // Called only after the original handlers report a successful E or N.
 // A failed greeting, empty key press or ambient ship reply gives no stamp.
 function local(p,t,message,source){
  const q=find(p,false)
  if(!q||!(source==='lake'&&q.id===22||source==='town'&&(q.id===4||q.id===7)))return message
  return stamp(q,t,message)
 }
 function sonar(p,t,message){
  const q=find(p,true)
  return q?stamp(q,t,message):message
 }
 function hint(p,sub=false){
  const q=find(p,sub)
  if(!q)return ''
  if(has(q.id)&&!special.has(q.id))return ''
  const tail=q.id===5?'　·　J 駕駛水上飛機':q.id===8?'　·　右側餵疾羽駒':q.id===21?'　·　J 花房':''
  return q.key+' '+(has(q.id)?'再玩一次・':'紅旗・')+q.task+tail
 }
 function approach(p,sub=false){
  if(!p||sub)return ''
  for(const id of [3,9,16]){
   const q=sites[id],dx=p.x-q.x,dz=p.z-q.z
   if(!has(id)&&abs(p.y-q.y)<1.3&&dx*sin(q.look)+dz*cos(q.look)<-2.8&&dx*dx+dz*dz<100)
    return '前方紅旗・'+q.label+'　·　鬆開方向鍵停步'
  }
  return ''
 }
 return {save,restore,action,local,sonar,hint,approach,contact,book,has,
  near(p,sub=false){const q=find(p,sub);return q?entry(q):null},
  draw(t,p,still=false,show=true){art.draw(t,p,still,done,times,show)}}
}
