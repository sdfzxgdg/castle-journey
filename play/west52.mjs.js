import {elapsed} from './outings.mjs.js'
import {marsh} from './watershed.mjs.js'
import {bay,keep,home,gallery as g,stairAt,slips} from './west52-ground.mjs.js'
const {min,max,abs,sin,cos,atan2,hypot,PI}=Math
const ease=(a,b,t)=>{t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
const local=(p,c)=>({x:p.x-c.x,z:p.z-c.z,y:p.y})
const by=(p,q,r=2.3)=>hypot(p.x-q.x,p.z-q.z)<r
export const westState={}
export const ferry={}
export function westReset(){
 Object.assign(westState,{notes:false,window:false,compass:false,since:1e5,turn:0,t:0,focus:-1})
 Object.assign(ferry,{riding:false,moving:false,skip:false,from:0,to:0,progress:0,u:0,phase:0,hold:0,blocked:false,drive:0,turn:0,speed:0,row:null,flip:false,take:false,boost:false,ignore:false})
 marsh.y=0
}
westReset()
export function westClock(t){
 const age=elapsed(14,t),phase=max(0,min(1,age/11,(52-age)/12))
 if(age<westState.since-1)westState.focus=-1
 westState.t=t;westState.since=age
 // Never strand someone mid-channel. The tide resumes its fall once a
 // passenger reaches dry timber. The shelf can be crossed on the ebb.
 const target=.96*phase*phase*(3-2*phase)
 if(ferry.moving)ferry.hold=max(ferry.hold,target)
 else if(ferry.hold>0)ferry.hold=max(0,ferry.hold-max(0,t-(ferry.last??t))*.173)
 ferry.last=t
 marsh.y=max(target,ferry.hold)
}
const homeZone=p=>p.x>2010&&p.x<2210&&p.z>4585&&p.z<4753&&p.y<21
const towerZone=p=>p.x>7558&&p.x<7690&&p.z>2062&&p.z<2188&&p.y>274&&p.y<386
export function westInside(p){
 if(homeZone(p))return p.x>=2050.5&&p.x<=2081.2&&p.z>=4647.4&&p.z<=4664.3
 return towerZone(p)&&hypot(p.x-keep.x,p.z-keep.z)<18.74
}
const land=(x,z,label,look,pitch=.06,c=bay)=>({west:true,x:c.x+x,z:c.z+z,label,look,pitch})
const sites={
 pier:land(-62.51,32,'蘆岸渡口',-.16,.184),
 mud:land(-94,-2.9,'退潮的灘脊',PI,.04),
 album:land(-97.24,-22.72,'濕地圖冊',-1.56,.32),
 bay:land(-104.95,-20.65,'樓上海窗',-1.416,.067),
 top:land(-11.98,0,'湖塔望台',-1.401,.311,keep)
}
const reach=(p,q)=>by(p,q,2.28)
const isBank=q=>q.x< -90.25&&q.z< -2.36||q.x< -79.2&&q.z< -13
const inHome=q=>abs(q.x+94)<14.69&&q.z> -32.42&&q.z< -12.84
const upstairs=q=>q.y>home.y+.25
const stairs=q=>abs(q.z-home.stair)<1.54&&q.x<home.start+.23&&q.x>=home.end-.26
const allDry=()=>westState.since>=46.87&&marsh.y<.272
const atHead=q=>q.x>-68&&q.z>=22.36
export function westTarget(p,t){
 if(towerZone(p)&&(elapsed(15,t)<1e5||westInside(p)))return sites.top
 if(!homeZone(p))return null
 const q=local(p,bay)
 if(isBank(q)||inHome(q))return westState.notes||upstairs(q)||stairs(q)?sites.bay:sites.album
 if(elapsed(14,t)>=1e5)return null
 if(allDry()||q.x<-68&&q.z<24.3)return sites.mud
 return sites.pier
}
function interact(p){
 if(towerZone(p)){
  if(p.y>keep.y+g.h-.216&&reach(p,sites.top))return 'compass'
  return ''
 }
 if(!homeZone(p))return ''
 const q=local(p,bay)
 if(reach(p,sites.album)&&!upstairs(q))return 'notes'
 if(reach(p,sites.bay)&&q.y>home.y+home.storey-.26)return 'window'
 if(by(q,slips[0],2.68))return 'out'
 if(by(q,slips[1],2.434))return 'back'
 return ''
}
export function westHint(p,t){
 if(!homeZone(p)&&!towerZone(p))return ''
 const action=interact(p),v=westState
 if(action==='compass')return 'E　轉動風向盤　·　C + W 循旋梯下塔'
 if(action==='notes')return 'E　翻閱濕地圖冊　·　C + W 後門高路'
 if(action==='window')return 'E　'+(v.window?'掩上百葉窗':'推開百葉窗')+'　·　C + W 後門高路'
 if(action==='out'||action==='back'){
  if(marsh.y<.62)return action==='out'?'Q + W　退潮走灘脊　·　C + W 回堡':'Q + W　進莊園　·　C + W 上高路'
  const off=action==='out'?0:1
  return 'E　'+(ferry.moving?'等小船靠岸':ferry.u===off?off===1?'乘艇回蘆岸　·　WASD 划行':'乘艇去莊園　·　WASD 划行':'招手喚船')+(off?'　·　Q + W 去莊園':'　·　C + W 回堡')
 }
 const q=westTarget(p,t)
 if(!q)return ''
 const home=q===sites.bay||q===sites.album
 return 'Q + W　'+q.label+'　·　C + W '+(home?'走後門高路':q===sites.top?'下塔回堡':'回堡')
}
export function westAction(p,s,start){
 const action=interact(p),v=westState
 if(!action)return ''
 if(action==='compass'){
  v.turn++;v.compass=true
  return ['風向盤轉向北方，山脊上的測風球逐站回燈。','東岬在長廊另一端，背後的山谷就是回程。','湖的兩端伸進杉林，沿南坡能走到林谷。'][(v.turn-1)%3]
 }
 if(action==='notes'){
  v.notes=!v.notes
  return v.notes?'圖冊上畫著白鷺穿過窗邊。沿左手的木梯上樓吧。':'闔上圖冊。後門通往高路。'
 }
 if(action==='window'){
  v.window=!v.window
  return v.window?'海風吹進來，退潮的沙脊就在樓下。':'百葉窗合起來了。'
 }
 if(s?.mini)return '合回大堡才能搭艇　·　沿屋後高路也能過岸'
 if(marsh.y<.62)return '水還淺。潮滿搭艇，潮退走灘脊。'
 return start(action==='out'?0:1)
}
// Short hand-authored turns use the same physical walking, turning and
// collision code as other places. Manual movement always wins on release.
function toward(p,x,z,boost=true){
 const yaw=atan2(x-p.x,z-p.z)
 return {yaw,footYaw:yaw,boost}
}
function done(target){return {drive:0,strafe:0,yaw:target.look,arrived:true}}
function follow(q,path,boost=true){
 let best=Infinity,i=0,u=0
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],dx=b[0]-a[0],dz=b[1]-a[1]
  const t=min(1,max(0,((q.x-a[0])*dx+(q.z-a[1])*dz)/(dx*dx+dz*dz||1)))
  const d=hypot(q.x-a[0]-dx*t,q.z-a[1]-dz*t)
  if(d<best){best=d;i=j;u=t}
 }
 let lead=best>2?.11:boost?1.152:.721
 while(i<path.length){
  const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],D=hypot(dx,dz)
  const f=u+lead/(D||1)
  if(f<=1||i===path.length-1)return toward(q,a[0]+dx*min(1,f),a[1]+dz*min(1,f),boost)
  lead-=(1-u)*D;i++;u=0
 }
}
const wharf=[[-12,20],[-23,25],[-29.4,32],[-57.36,32],[-62.74,32]]
const mud=[...wharf.slice(0,-1),[-57.36,24],[-84,-.47],[-86.02,-4.13],[-94,-4.13]]
const foyer=[[-94,-3.78],[-94,-18.7],[-94,-22.72],[-97.24,-22.72]]
const climb=[[-94,-20],[-94,-28.56],[-104.96,-28.56]]
const loft=[[-102.39,-28.56],[-104.96,-28.56],[-104.96,-20.65]]
const high=[[-94,-13],[-94,-36.64],[-43,-36.64],[-17,-29.9],[-11,-15]]
const reverseLoft=[...loft].reverse(),backPier=[...wharf].reverse(),backMud=[...mud].reverse(),homeward=[[-94,-4.35],...high]
let detour
// Only consulted after leaving the guided lane. This small room graph
// is built on demand, from the real furniture and measured step heights.
function roomLane(q,blocked){
 if(!blocked||q.z< -30.62||q.z> -17.37||stairs(q))return null
 const up=upstairs(q)
 if(up?q.x< -103.42:q.x> -97.85&&q.x< -90.87)return null
 const Tx=up?-104.96:-94,Tz=up?-25.614:-24.218,level=home.y+(up?home.storey:0)
 const open=(x,z)=>!(x> -103.51&&x< -95.54&&z> -30.29&&z< -26.81)&&!blocked(x+bay.x,level,z+bay.z,.396,1.74)
 const clear=(x,z)=>{
  const n=Math.ceil(hypot(q.x-x,q.z-z)/.224)
  for(let i=1;i<=n;i++)if(!open(q.x+(x-q.x)*i/n,q.z+(z-q.z)*i/n))return false
  return true
 }
 if(clear(Tx,Tz))return toward(q,Tx,Tz,false)
 if(detour?.level===level&&hypot(q.x-detour.x,q.z-detour.z)<.57){
  const {u,w}=detour
  if(hypot(u-q.x,w-q.z)>.452)return toward(q,u,w,false)
 }
 const seen=new Set(),work=[{x:q.x,z:q.z,i:0,j:0}]
 let hit
 for(let k=0;k<work.length;k++){
  const a=work[k]
  if(hypot(a.x-Tx,a.z-Tz)<.557){hit=a;break}
  for(const [du,dv] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const i=a.i+du,j=a.j+dv,key=(i+54)*110+j
   if(seen.has(key))continue
   seen.add(key)
   const x=q.x+i*.684,z=q.z+j*.684
   if(x< -107.4||x> -80.6||z< -30.46||z> -17.52||!open(x,z))continue
   if(du&&dv&&!open(x-du*.342,z-dv*.342))continue
   work.push({x,z,i,j,parent:a})
  }
 }
 if(!hit)return null
 while(hit.parent?.parent&&!clear(hit.x,hit.z))hit=hit.parent
 detour={level,x:q.x,z:q.z,u:hit.x,w:hit.z}
 return toward(q,hit.x,hit.z,false)
}
function tideWalk(q,p,target,back,blocked){
 const stair=stairs(q)
 if(inHome(q)){
  const turn=roomLane(q,blocked)
  if(turn)return turn
  if(q.z> -16.7&&abs(q.x+94)>1.12)return toward(q,-94,-15.084,false)
 }
 if(!back&&q.x< -78&&q.z< -31.5)return toward(q,-94,q.x< -95||q.x> -93?-35.81:-29.98,false)
 if(back){
  if(q.y>=home.y+home.storey-.117&&!stair)return follow(q,reverseLoft,false)
  if(stair||inHome(q)&&q.y>home.y+.16)return toward(q,-94,home.stair,false)
  if(q.x< -80&&q.z< -1.8||q.z< -30.6&&q.x< -27)return follow(q,homeward)
  if(q.z< -26&&q.x< -16.5)return follow(q,high)
  if(q.x< -26&&atHead(q))return follow(q,backPier)
  if(q.x< -58&&q.z> -5.3)return follow(q,backMud)
  return null
 }
 if(!target.west)return null
 if(by(p,target,.66)&&(target!==sites.bay||upstairs(q)))return done(target)
 if(target===sites.pier)return follow(q,wharf)
 if(target===sites.mud)return follow(q,mud)
 if(target===sites.album)return follow(q,foyer)
 if(target===sites.bay){
  if(q.y>=home.y+home.storey-.083&&!stair)return follow(q,loft,false)
  if(stair||q.x<home.end+.04&&q.y>home.y+.2)return toward(q,-104.96,home.stair,false)
  return follow(q,climb,false)
 }
 return null
}
function detourArc(q,angle,radius){
 const a=atan2(q.z,q.x)
 const diff=atan2(sin(angle-a),cos(angle-a)),u=a+max(-.206,min(.206,diff))
 return toward(q,radius*cos(u),radius*sin(u))
}
function spiral(q,p,target,back){
 const r=hypot(q.x,q.z),v=q.y-keep.y,f=stairAt(q.x,q.z,q.y)
 if(back&&r>19&&v<1)return null
 if(!back&&!target.west)return null
 if(v<.25&&r>15.63&&q.x<15.2&&!back)return detourArc(q,0,20.16)
 if(v<.04&&r>=g.outer-.2&&r<14.844&&(q.x<7||abs(q.z)>2.16))return detourArc(q,0,11.19)
 if(v>=g.h-.027&&(!back||f>=g.count-.54||r>g.outer-.14)){
  if(!back&&by(p,target,.63))return done(target)
  if(back&&r<8.2&&q.x< -6.13&&abs(q.z)<1.76)return toward(q,-g.r,.94,true)
  const x=back?-g.r:-11.98
  if((q.x> -5.96||abs(q.z)>2.54)&&r>4.36)return detourArc(q,PI,10.77)
  return toward(q,x,0)
 }
 if(v<.24&&(!back&&(q.x>g.r+.422||r>g.outer||q.z< -.4)||back&&q.z<.57&&q.x>0)){
  if(back)return toward(q,20,0)
  return follow(q,[[33,-5],[24,0],[g.r,0]])
 }
 if(v<1.16&&(r>g.outer+.26||r<g.inner-.18))return toward(q,g.r,0)
 const next=f+(back?-3.34:3.34)
 if(!back&&next>g.count+.11)return toward(q,-g.r-.72,-.373)
 if(back&&next<-.14)return toward(q,g.r+.43,-.216)
 const a=next*g.da
 return toward(q,g.r*cos(a),g.r*sin(a))
}
export function westStep(p,target,back,blocked){
 if(towerZone(p))return spiral(local(p,keep),p,target,back)
 if(homeZone(p))return tideWalk(local(p,bay),p,target,back,blocked)
 return null
}
