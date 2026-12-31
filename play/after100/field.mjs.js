import * as T from '../vendor/three.module.min.js'
import {letters,table} from './letters.mjs.js'
import {airmail} from './airmail.mjs.js'
import {lamps,lanterns} from './lanterns.mjs.js'
import {shoal} from './shoal.mjs.js'
import {swallowtail} from './wing.mjs.js'
const {abs,hypot,round}=Math
const d=(a,b)=>a&&b?hypot(a.x-b.x,a.z-b.z):Infinity
const at=(a,b)=>a?hypot(a.x-b[0],a.z-b[1]):Infinity
const mail=[[6985,100,5270],[6985,109,5030]]
// Swept crossing for slow frames. Auto-return and proximity alone never count.
export function crossing(a,b,k){
 const g=mail[k]
 if(!g||!a||!b||b.phase!=='air'||b.returning||a.returning||a.z<g[2]||b.z>=g[2])return false
 const u=(a.z-g[2])/(a.z-b.z)
 return hypot(a.x+(b.x-a.x)*u-g[0],a.y+(b.y-a.y)*u-g[1])<=48
}
const projected=new T.Vector3()
function visible(camera,gate,a,h,margin){
 projected.set(a.x,a.y+h,a.z).project(camera)
 return abs(projected.x)<margin*gate.w&&abs(projected.y)<margin*gate.h&&abs(projected.z)<1
}
// During finder.apply, while the actual film camera is set.
export function photoBit(s,camera,gate){
 if(!gate||!s.foot||s.lead!==0)return 0
 if(s.self)return s.mate&&s.buddy&&d(s.foot,s.mate)<3.4&&visible(camera,gate,s.foot,.92,.98)&&visible(camera,gate,s.mate,.92,.98)?2:0
 const range=d(s.foot,s.castle)
 return range>=5.5&&range<=100&&visible(camera,gate,s.castle,3.65,.86)?1:0
}
export function field(id,{scene,sites,signal,still,touch,release,done,desk,album}){
 const {pin,place}=letters[id],site=sites[pin]
 let prop=null,owner=null,progress=0,wait=0,age=0,tail=0,finish=false,near=false,flight=null,previous=null,
  start=null,marks=null,fail='',soft=null,tracker=0,stamp=null,packed=false,crossed=false
 const feet=s=>s.foot&&site&&d(s.foot,site)<12&&(!Number.isFinite(site?.y)||abs(s.foot.y-site.y)<8)
 const drop=()=>{prop?.dispose();prop=owner=null}
 const gain=(text,key='meet')=>signal(text,key)
 function finishNow(){
  if(finish)return
  finish=true;done()
 }
 function dispatch(){
  prop?.send(flight,progress,still());packed=crossed=false;progress++
  gain(progress===1?'第一封寄出了。封好下一封，再穿過郵標。':'信都送到了。回白灣收回信吧。','spool')
 }
 function mailTarget(f){
  if(id!==6||!f||finish||progress>1||f.returning||f.phase==='roll'||f.phase==='final'||f.phase==='park'||f.z<mail[progress][2]&&!crossed)return
  const [x,y,z]=mail[progress]
  return {x,y,z,label:(progress?'第二':'第一')+'郵標'}
 }
 function use(s){
  if(finish||s.lead!==id)return false
  if(table(id)&&feet(s)){desk();return true}
  if(id===6&&s.plane){
   if(mailTarget(s.plane)){
    if(crossed)dispatch()
    else if(!packed){packed=true;gain('信口封好了，穿過兩側氣球之間。','read')}
    else gain('這封信已封好。飛過前面的郵標。','select')
   }else gain(progress===2?'兩封信都已送達，請返航。':'請回到棧橋，再從白灣起飛。','select')
   return true
  }
  if(id===4&&s.bridge&&!s.bridge.aboard?.()&&at(s.bridge.body.foot,lamps[progress])<=5.25){
   release();s.light();prop?.pass(s.bridge.body.foot,progress,still());progress++
   if(progress===3)finishNow()
   else gain(progress===1?'河邊亮起第一盞燈。往橋中間走。':'再點亮門廊前的那一盞。','link')
   return true
  }
  if(id===4&&s.bridge&&lamps.some(l=>at(s.bridge.body.foot,l)<5.25)){
   gain('沿橋找帶垂簽的下一盞青燈。','select');return true
  }
  if(id===8&&s.foot&&progress===2&&d(s.foot,marks.at(-1))<1.45){
   release();s.greet();finishNow();return true
  }
  if((id===5||id===8)&&feet(s))release()
  return false
 }
 function launched(s,talents){
  if(finish||s.lead!==id||![5,8].includes(id)||!feet(s))return
  drop();marks=start=soft=null;progress=wait=age=tracker=0
  const k=talents.read()
  if(k.id!==id||k.mode!=='world'){fail='轉向一段空地，再試一次。';return}
  fail=''
  if(id===8){
   marks=talents.trail()
   if(!marks?.length){fail='走到平坦處，再試一次。';marks=null;return}
  }
  start={x:s.foot.x,z:s.foot.z}
  stamp={x:k.anchor[0],z:k.anchor[2]}
  progress=1
 }
 function echo(s){
  if(finish||id!==7||progress||!s.sub||!s.deep||s.sub.y> -9)return
  progress=1;gain('有回音！陪牠們游到離水面四、五公尺處。')
 }
 function watch(s,dt){
  const foot=s.foot,k=s.k
  if(!foot||d(foot,start)>5.15||!k||k.id!==5||k.mode!=='world'){
   progress=0;fail='回紅旗旁，再灑一把麵包屑。';return
  }
  const away=d(foot,start)>=.9&&d(foot,stamp)>1.65
  progress=away?2:1
  wait=away&&!s.moving?wait+dt:0
  if(wait>=1.35&&k.age>=3.3&&k.crumbs<=(still()?2:0))finishNow()
 }
 function footprints(s,dt){
  const p=s.foot
  if(!p||d(p,start)>7.05||progress<2&&s.k?.id!==8){
   drop();progress=0;fail='腳印淡了，回溪岸再辨認一次。';start=null;return
  }
  if(progress===2){
   if(s.wave&&d(p,marks.at(-1))<1.45)finishNow()
   return
  }
  if(s.boost&&s.moving){tracker=0;soft=null;fail='先別衝刺，從第一對腳印開始走。';return}
  if(soft&&d(soft,p)>dt*8+.7){soft=null;return}
  soft={x:p.x,z:p.z}
  const end=marks.at(-1)
  while(tracker<marks.length&&d(p,marks[tracker])<.68)tracker++
  if(tracker===marks.length&&d(p,end)<.65&&!s.moving){
   wait+=dt
   if(wait>.44&&s.k?.shown===marks.length){
    gain('有一隻琥珀蝶，跟牠揮揮手。','observe')
    progress=2;age=0;prop=swallowtail(scene,end,s)
   }
  }else wait=0
 }
 function run(s,dt,time){
  if(finish)tail+=dt
  if(id===4){
   if(owner!==s.bridge){drop();if(s.bridge){owner=s.bridge;prop=lanterns(owner)}}
   prop?.step(time,progress,still(),dt)
   if(finish)return !!s.bridge
   near=!!s.bridge&&at(s.bridge.body.foot,lamps[progress])<=5.25
  }else if(id===6){
   const f=s.plane
   if(!f){
    progress=0;previous=flight=null;packed=crossed=false
    if(finish||d(s.foot||s.castle,site)>470)drop()
    else if(!prop)prop=airmail(scene)
   }else{
    if(!prop&&!finish)prop=airmail(scene)
    if(flight!==f){flight=f;previous=null;progress=0}
    if(!finish&&progress<2){
     if(f.returning||f.z<mail[progress][2]-120)crossed=false
     if(crossing(previous,f,progress)){
      if(packed)dispatch()
      else crossed=true
     }
    }
    if(progress===2&&f.phase==='park'&&f.completed)finishNow()
    previous={x:f.x,y:f.y,z:f.z,returning:f.returning}
   }
   prop?.step(time,progress,still(),dt)
  }else if(id===7&&progress){
   if(!s.sub){drop();progress=wait=0}
   else{
    const y=s.sub.y
    if(progress===1){
     if(y>=-8&&y<=-2.15)wait+=dt
     else wait=0
     if(wait>.8){progress=2;wait=0;gain('魚群跟上來了。再升到水面，稍等一下。','sonar')}
    }else if(progress===2){
     if(y>=-1.6)wait+=dt
     else wait=0
     if(wait>.85){progress=3;finishNow()}
    }
    if(!prop)prop=shoal(scene)
    prop.step(dt,time,s.sub,still(),progress,s.subYaw)
   }
  }else if(id===5&&progress&&!finish&&s.live)watch(s,dt)
  else if(id===8&&progress){
   age+=dt
   if(!finish&&s.live)footprints(s,dt)
   if(prop)prop.step(age,tail,still())
  }
  return !finish||!!prop&&tail<2.86
 }
 function cue(s){
  const p=touch()?'點本領':'P',photo=touch()?'點相機':'P',w=touch()?'自動走':'W＋Q'
  if(id===0){
   if(!s.buddy&&album.photos!==2)return '回大堡的旅伴席，選一人同行'
   if(!s.foot)return '在開闊處下堡，和旅伴一起走'
   if(album.photos===1)return photo+(touch()?' → 自拍 → 快門':' → V 自拍 → E 合照')
   if(d(s.foot,s.castle)<5.5)return '離開梯口幾步，讓城堡入鏡'
   return photo+' 對準城堡'+(touch()?' → 快門':' → E 拍下')
  }
  if(id===4&&s.bridge){
   const count=progress+1+' / 3'
   return near?count+'　'+p+' 點青燈':count+'　'+(s.bridge.body.foot.z>lamps[progress][1]?w+' 往門廊，找左側青燈':'往河灘回走，找青燈')+' '+round(at(s.bridge.body.foot,lamps[progress]))+' m'
  }
  if(id===7&&s.sub){
   if(progress===0)return s.sub.y> -9?'下潛到 9 m 以下':(touch()?'互動 → 發出回聲':'E 發出回聲')
   if(progress===1)return s.sub.y> -2.15?'下潛一點，等魚群跟上':s.sub.y< -8?'上浮到 2–8 m 深處':'保持深度，等小魚靠近'
   return '上浮到水面，等魚群迎向光'
  }
  if(id===6&&s.plane){
   const f=s.plane
   if(f.phase==='park')return touch()?'離機再從棧橋出發':'E 下機，再從棧橋出發'
   if(progress===2)return f.returning||f.phase==='roll'||f.phase==='final'?'正在回白灣，等紅機停穩':touch()?'點返航，回白灣交信':'W + Q 返航，停穩後交信'
   if(f.returning||f.phase==='roll'||f.phase==='final')return '停穩後下機，再從棧橋起飛'
   if(crossed)return p+'　快封信！氣球正在收信'
   if(f.z<mail[progress][2])return touch()?'錯過郵標，可返航再飛':'錯過郵標，W + Q 返航再飛'
   const count='郵標 '+(1+progress)+' / 2　'
   if(!packed)return count+p+' 封好信，再穿過郵標'
   return count+(f.phase==='air'?'飛過氣球之間':(touch()?'推桿':'按 W')+' 朝外海起飛')
  }
  if(id===5&&progress)return progress===1?'向後退幾步，讓出空間':'別動，等兩隻麻雀吃完'
  if(id===8&&progress)return progress===1?(fail&&tracker===0?fail:'循葉尖走到最後，停步 '+tracker+' / '+marks.length):
   d(s.foot,marks.at(-1))>1.45?'回到琥珀蝶旁邊':touch()?'點本領，跟琥珀蝶打招呼':'U 揮手，或按 P 回應'
  if(id===7)return s.deep?'雙燈間放出甲骨魚':'先往海底潮庭的雙浮標'
  if(!s.foot)return '前往'+place+'，停穩後下堡'
  if(id===4)return '走進隧道，沿街前往紅橋'
  if(id===6)return '到棧橋登紅機，朝外海起飛'
  if(!feet(s))return place+'　靠近紅旗 '+round(d(s.foot,site))+' m'
  return p+'　'+(fail||({1:'聽輪軸',2:'縫星星布',3:'放紙飛機',5:'灑麵包屑',8:'辨別腳印',9:'轉鏡引光',10:'放葉舟'})[id])
 }
 return {id,use,launched,echo,run,cue,drop,mailTarget,get finish(){return finish},
  read:()=>({progress,near,wait,tracker,packed,crossed,marks:marks?.map(m=>m.toArray()),stamp,lamps:id===4?lamps.map(a=>a.slice()):undefined})}
}
