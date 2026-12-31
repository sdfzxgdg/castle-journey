// A post carrier and a stevedore keep to the side walks. Distance travelled,
// not time elapsed, advances each stride. Waiting never advances route time.
import {daylight} from './almanac.mjs.js'
import {person} from './people.mjs.js'
import {height} from './atlas.mjs.js'
const {hypot,abs,min,max,atan2,cos,sin,PI,exp}=Math,X=5140,Z=4510
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const route=[
 {name:'郵差',costume:1,path:[[4.47,22,2.8],[4.47,52,2.7],[4.47,108,3.2],[4.47,72,1.3]],story:['看見麵包招牌了嗎？入口在側面，貓總比老闆先打招呼。','又遇見你啦。下坡看看，海上的船正等著信號呢。']},
 {name:'碼頭工',costume:2,path:[[-4.58,108,1.5],[-4.58,118,2.7],[-4.58,79,2.6],[-4.58,41,3.3]],story:['看著外海的汽船，岸上的旗子升起來，船上才會回旗。','有風的日子，從碼頭回頭看，鐘樓特別好找。']}
]
// Stops share the existing pedestrian lanes. Turn off the lane only in
// the last metres and rejoin it gradually after the stop.
const lamps=[[5.238,28.182],[-5.327,115.972]],pier=[-5.45,130.114]
const lunch=[[4.47,72],[-4.58,72]]
export function neighbors(T,scene){
 const list=route.map(r=>({...r,...person(T,scene,false,r.costume)}))
 const contact=(x,y,z,r,h)=>r<.66&&list.some(n=>n.live&&y<n.y+1.78&&y+h>n.y+.14&&hypot(n.x-x,n.z-z)<r+.279)
 let wet=false,exchange=0,active=false
 function restore(q){
  wet=active=false;exchange=0
  for(let [i,n] of list.entries()){
   n.x=X+n.path[0][0];n.z=Z+n.path[0][1];n.y=height(n.x,n.z)
   n.wait=0;n.next=1;n.angle=i?PI:0;n.trip=0;n.gesture=0
   n.notice=0;n.near=false;n.settled=false;n.cover=0;n.salute=0;n.met=!!q?.[i];n.shift='road';n.live=false;n.root.visible=false
   n.root.scale.setScalar(i?1.12:1.012)
  }
 }
 restore()
 function tick(dt,p,castle){
  if(hypot(p.x-X,p.z-Z-75)>245){
   if(active)for(const n of list){n.live=n.near=false;n.trip=0}
   active=false;return
  }
  active=true
  const hour=daylight.hour
  wet=daylight.rain>(wet?.28:.39)
  for(const n of list){
   const dPlayer=gap(n,p),dy=abs(p.y-n.y)
   n.live=dPlayer<72&&dy<29
   n.gesture=max(0,n.gesture-dt)
   const post=n.costume===1,i=post?0:1,lane=n.path[0][0]
   const dusk=hour<(post?6.5:5.37)||hour>(post?18.43:20.13)
   const shift=dusk?'lantern':wet?'rain':!post&&hour<7.34?'pier':hour>=11.75&&hour<13?'lunch':'road'
   if(n.shift!==shift){n.shift=shift;n.wait=0;n.settled=false}
   const stop=shift==='pier'?pier:shift==='lunch'?lunch[i]:dusk||wet?lamps[i]:null
   const [dx,dz,pause]=stop||n.path[n.next],z=Z+dz-n.z
   const x=X+(abs(z)>2.5?lane:dx)-n.x,len=hypot(x,z)
   n.settled=!!stop&&len<.026
   const close=dPlayer<2.91&&dy<2.6
   if(dPlayer>6.2||dy>3)n.near=false
   if(close&&!n.near){n.near=true;n.notice=1.4}
   n.notice=max(0,n.notice-dt)
   // Shade eyes when checking the morning signal, or shelter from rain.
   const shade=wet||shift==='pier'&&n.settled
   n.cover+=((shade&&!close&&!n.gesture?1:0)-n.cover)*(1-exp(-dt*5))
   const a=atan2(x,z),watch=shift==='pier'?.077:(shift==='lunch'?-1:1)*Math.sign(dx)*PI/2
   const toward=close||n.gesture>0?atan2(p.x-n.x,p.z-n.z):n.settled||n.wait>0?watch:a
   n.angle+=atan2(sin(toward-n.angle),cos(toward-n.angle))*min(1,dt*6)
   if(close||n.gesture>0||n.settled)continue
   if(n.wait>0){n.wait=max(0,n.wait-dt);continue}
   if(cos(a-n.angle)<.94)continue
   const d=min(dt*(post?1.51:1.152)*(wet?1.14:1),len)
   const step={x:n.x+d*sin(a),z:n.z+d*cos(a)}
   if(castle&&abs(castle.y-n.y)<10&&gap(step,castle)<(castle.mini?3.38:6.37))continue
   if(n.live)n.trip+=d
   n.x=step.x;n.z=step.z;n.y=height(n.x,n.z)
   if(!stop&&len-d<.012){n.next=(n.next+1)%n.path.length;n.wait=pause}
  }
  // One greeting across the street, with a delayed response. Conversation
  // takes precedence and never sets either resident's persistence flag.
  if(list[0].shift!=='lunch')exchange=0
  else if(exchange<4&&(exchange>0||list.every(n=>n.settled&&!n.gesture&&!n.notice&&gap(n,p)>2.91)))exchange+=dt
  for(const n of list){
   const u=(exchange-(n.costume===1?.54:1.69))/1.55
   n.salute=u>0&&u<1&&!n.gesture&&gap(n,p)>2.91?sin(PI*u):0
  }
 }
 const speaker=p=>list.find(n=>n.live&&gap(p,n)<2.9&&abs(p.y-n.y)<2)
 const hint=p=>{let n=speaker(p);return n?'E　和'+n.name+'聊聊':''}
 function action(p){
  const n=speaker(p);if(!n)return ''
  const note=n.shift==='rain'?(n.costume===1?'我得先把郵袋扣緊。信紙沾了水，墨就糊了。':'坡道濕了，走慢些。等雨小一點，我再去看船。'):
   n.shift==='lunch'?(n.costume===1?'每天中午，我都在半坡等對街那位老朋友。':'郵差從坡頂下來，我從碼頭上去，正好在半路碰面。'):
   n.shift==='pier'?'太陽剛照上坡頂，船長就會注意這裡的旗子。':n.shift==='lantern'?(n.costume===1?'今天最後一封送完了。聽說小貓在麵包店的牆後睡著啦。':'沿路燈往坡頂走，鐘樓旁邊還聞得到烤麵包的香味。'):n.story[+n.met]
  const msg=n.name+'「'+note+'」'
  n.met=true;n.gesture=2.16;return msg
 }
 function draw(t,p){
  for(let n of list){
   n.root.visible=n.live&&gap(p,n)<70
   if(n.root.visible){
    n.root.position.set(n.x,n.y,n.z);n.root.rotation.y=n.angle
    const welcome=max(n.salute,.71*sin(PI*n.notice/1.4),sin(PI*n.gesture/2.16))
    n.animate(t,min(.32,n.trip),welcome,false,0,n.cover)
   }
   n.trip=0
  }
 }
 return {restore,tick,hint,action,draw,contact,save:()=>list.map(n=>n.met),
  info:()=>list.map(({x,z,y,met,wait,gesture,shift,settled,salute,cover})=>({x,z,y,met,wait,gesture,shift,settled,salute,cover}))}
}
