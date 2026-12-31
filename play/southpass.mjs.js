// The route is reversible. A held command stops at one real landing only.
// Release to take another leg. No state edits, docking teleports or clock jumps.
import {steerSub} from './east.mjs.js'
import {path,gap} from './paths.mjs.js'
import {harbour,ports} from './inlets.mjs.js'
const {atan2,abs,hypot,cos,sin,min,max}=Math
const clamp=(u,a,b)=>min(b,max(a,u))
const centre=ports.map(harbour)
const yard=[[4020,6250],[4020,6360],[4031,6391],[4082,6436]]
const palm=[[5420,6510],[5420,6425]]
const inn=[[6090,5230],[6090,5339]]
const grotto=[[6900,5770],[6900,5680],[6915,5636],[6962,5592],[6984,5544],[6984,5461],[6970,5418],[6929,5380],[6824,5354]]
const fromIsland=[[5512,6256],[5601,6114],[5706,5965],[5878,5780],[5993,5609]]
// Round a bend over its own available length, not a time interval.
function curved(row){
 const arr=[row[0]]
 for(let j=1;j<row.length-1;j++){
  const [x,z]=row[j]
  const trim=([u,v])=>{
   const k=min(.36,59/hypot(u-x,v-z))
   return [x+(u-x)*k,z+(v-z)*k]
  }
  const [x0,z0]=trim(row[j-1]),[x1,z1]=trim(row[j+1])
  for(let k=0;k<=6;k++){
   const a=k/6,b=1-a
   arr.push([x0*b*b+2*x*a*b+x1*a*a,z0*b*b+2*z*a*b+z1*a*a])
  }
 }
 arr.push(row.at(-1));return path(arr)
}
const link=(i,j,row)=>({a:centre[i],b:centre[j],line:curved(row)})
const rev=arr=>arr.slice().reverse()
export const lanes=[
 link(0,1,[...yard,[4230,6426],[4490,6427],[4790,6416],[4975,6354],[5162,6285],[5250,6290],[5318,6335],[5392,6384],...rev(palm)]),
 link(1,2,[...palm,[5448,6364],[5482,6323],...fromIsland,[6073,5438],...rev(inn)]),
 link(2,3,[...inn,[6106,5386],[6140,5408],[6210,5408],[6370,5393],[6616,5394],...rev(grotto)]),
 link(1,3,[...palm,[5448,6364],[5482,6323],...fromIsland,[6105,5526],[6308,5457],[6500,5410],[6616,5394],...rev(grotto)])]
export const anchorage={x:5420,z:6415,label:'潟湖雙浮標',id:12}
const reefLeg={a:centre[1],b:anchorage,line:path([...palm,[anchorage.x,anchorage.z]])}
const view={target:{x:5484,z:6384,label:'沉船魚群'},bearing:1.56,tilt:.213,trim:k=>min(17.6,.9+max(0,k-5)*.301)}
export const nearReef=p=>gap(p,anchorage)<11
export function diveCourse(){
 let socket=null,line=null,home=false
 function route(fish){
  const data=fish.helmData(),p=data.port
  if(!line||p!==socket||gap(p,line.at(0))>.01){
   home=false;socket=p
   line=path([[p.x,p.z],[5448,6386],[5467,6384],[view.target.x,view.target.z]])
  }
  return data
 }
 function steer(s,fish,back,input){
  if(!nearReef(s)||fish.phase!=='sailing')return null
  const data=route(fish)
  if(line.near(fish.position).offset>37)return null
  home=back
  return steerSub(fish.position,data,line,back,input,view)
 }
 function cue(s,fish){
  if(!nearReef(s)||fish.phase!=='sailing')return null
  const data=route(fish),p=fish.position
  const near=gap(p,data.port)<3.9
  const heading=home?{...data.port,label:'母堡船首'}:view.target
  let hint=near&&p.y>=-1.3?'W + Q 下潛看沉船　·　V 換視角':'W + Q 上浮回堡　·　V 換視角'
  if(!home&&gap(p,view.target)<4)hint='沉船與珊瑚礁　·　V 換視角　·　W + Q 循原路回堡'
  if(home)hint=near&&p.y> -1.3&&abs(data.speed)<1.57?'船首已靠近，鬆開方向後按 E 回裝':'W + Q 循原路回船首　·　浮穩後按 E'
  if(line.near(p).offset>37)hint='W + Q 沿來路回船首　·　空白上浮　·　停穩按 E'
  if(data.aligning)hint='正在接合　·　E 取消'
  return {heading,hint}
 }
 return {steer,cue,get homeView(){return home},reset(){line=socket=null;home=false}}
}
const around=(p,r)=>centre.find(o=>gap(o,p)<r)
const inSea=s=>!s.mini&&(s.mode==='land'||s.mode==='swim')&&s.x>=3970&&s.x<7110&&s.z>5170&&s.z<6560
const allowed=(v,off)=>off<=(v<85?16:v<177?38:v<346?53:78)
export function boatLine(s,back=false,aim=-1,prior=null){
 if(!inSea(s))return null
 const pier=around(s,13)
 if(pier){
  const special=(pier.id===12&&aim===5&&!back||pier.id===5&&aim===12&&back)
  return special?lanes[3]:lanes.find(q=>(back?q.b:q.a)===pier)||null
 }
 let score=1e6,chosen=null
 for(const q of lanes){
  const {offset,k}=q.line.near(s)
  if(!allowed(min(k,q.line.end-k),offset))continue
  const match=q.a.id===aim||q.b.id===aim
  const d=offset-(q===prior?18:match?4:0)+(q===lanes[3]?1:0)
  if(d<score){score=d;chosen=q}
 }
 return chosen
}
export function course(leg,s,back,boost){
 const d=back?-1:1,q=leg.line,{k,offset}=q.near(s),dest=back?leg.a:leg.b
 const remaining=back?k:q.end-k,edge=min(k,q.end-k)
 if(!allowed(edge,offset))return null
 const delta=gap(s,dest),v=abs(s.v||0)
 if(delta<1.26)return {arrived:true,drive:0,moor:true,boost:false}
 const wet=s.mode==='swim'
 const aim=q.at(k+d*clamp((wet?10:4)+v*.96-offset*.42,3,wet?45:9))
 const angle=atan2(aim.x-s.x,aim.z-s.z)
 const other=q.at(k+d*min(103,remaining))
 const curve=Math.abs(sin(angle-atan2(other.x-s.x,other.z-s.z)))
 const pace=clamp((edge-76)/64,0,1)
 // Assisted crossings can use partial thrust out at sea. Leave the
 // original manual throttle and shallow approach unchanged.
 const hard=wet?edge>105&&curve<.61:delta>10&&(boost||edge>9)
 const cruise=clamp((.51+pace*.52)*(1-curve*.61),.38,1)
 const drive=wet?(hard?cruise*(boost?1:.715):clamp(delta/19,.17,1)):clamp(delta/6,.19,1)*(hard&&!boost?.68:1)
 return {travelYaw:angle,yaw:angle,drive,boost:hard,pitch:wet?(edge>169?.163:.252):.245}
}
export function coastalPilot(){
 let active=null,prior=null,home=false,latched=false,lastPort=null
 function reset(){active=prior=lastPort=null;home=latched=false}
 function release(){active=null;latched=false}
 function steer(s,back,boost,aim,dive=false){
  if(!inSea(s)){release();return null}
  if(dive&&(abs(s.x-5420)>15||s.z<6400||s.z>6523))return null
  if(active&&!latched&&dive!==(active===reefLeg)&&!back)release()
  if(latched&&home===back)return {drive:0,moor:true,boost:false,arrived:true}
  if(!active||latched){
   const recover=back&&(nearReef(s)||prior===reefLeg&&reefLeg.line.near(s).offset<16)&&gap(s,centre[1])>3
   active=dive||recover?reefLeg:boatLine(s,back,aim,prior);latched=false
  }
  if(!active)return around(s,13)?{drive:0,moor:true,boost:false}:null
  const v=course(active,s,back,boost)
  if(!v){release();return null}
  home=back;prior=active
  if(v.arrived){latched=true;lastPort=back?active.a:active.b}
  return v
 }
 function cue(s,aim){
  if(!inSea(s))return null
  const near=around(s,12)
  if((active===reefLeg&&!home&&!latched)||nearReef(s)&&(!active||active===reefLeg&&latched)){
   const ready=gap(s,anchorage)<3&&abs(s.v)<.09
   return {heading:anchorage,hint:ready?'E 放艇看沉船　·　W + Q 回南島':'J + W 到雙浮標　·　停穩 E 放艇'}
  }
  if(near&&(!active||latched)){
    const a=boatLine(s,false,aim),b=boatLine(s,true,aim)
   const next=a?.b,prev=b?.a
   let label=next||prev
   let hint='G 下堡　·　'+[next?'Q + W 往'+next.label:'',prev?'C + W 回'+prev.label:''].filter(Boolean).join('　·　')
   if(near.id===12)hint+='　·　J + W 去潛水'
   if(latched&&abs(s.v)>.09)hint='即將靠岸　·　鬆開按鍵，等城堡停穩'
   if(latched&&abs(s.v)<.09)hint='已抵達'+near.label+'　·　G 下堡　·　鬆鍵後再選下一段'
   return {port:near,heading:{...label,distance:(a||b)?.line.end},hint}
  }
  const leg=active||boatLine(s,home,aim,prior)
  if(!leg)return null
  const {line,a,b}=leg,{k,offset}=line.near(s)
  const dir=home?-1:1,left=home?k:line.end-k,dest=home?a:b
  const heading={...line.at(k+dir*min(90,left)),label:dest.label,distance:left}
  const hold=home?'C + W':'Q + W'
  let hint=hold+' 往'+dest.label+'　·　Shift 加速　·　放開引路鍵自由駕駛'
  if(left<157)hint=hold+' 靠岸　·　到站自動減速，停穩後 G 下堡'
  else if(left>362&&Math.min(k,line.end-k)>190)hint=hold+' 往'+dest.label+'　·　Shift 加速　·　T 快速巡航'
  if(offset>34)hint=hold+' 返回航道　·　WASD 自由駕駛'
  if(!active&&offset<35)hint='Q + W 往'+b.label+'　·　C + W 回'+a.label+'　·　V 換視角'
  return {heading,hint}
 }
 return {steer,release,reset,cue,get cruise(){return !!active&&!latched&&active!==reefLeg},
   get destination(){return latched?lastPort:null},get engaged(){return active}}
}


export function boatLineText(p,id){
 for(let back of [false,true]){
  const leg=boatLine(p,back,id)
  if(!leg||(back?leg.a.id:leg.b.id)!==id)continue
  const u=leg.line.near(p).k,km=(back?u:leg.line.end-u)/1000
  return '海路 '+km.toFixed(2)+' km　·　設定航向後按住 '+(back?'C':'Q')+' + W'
 }
 return ''
}
export function coastMap(from,id){
 const approach=lanes.filter(l=>l.a.id===id||l.b.id===id)
 let best=null,bestGap=Infinity
 for(const q of approach){
  const snap=q.line.near(from)
  if(snap.offset>bestGap||snap.offset>60)continue
  bestGap=snap.offset;best={snap,q}
 }
 if(!best)return ''
 const {snap,q}=best,line=q.line
 const end=id===q.b.id?line.end:0,len=Math.abs(snap.k-end)
 if(len<30)return ''
 const steps=Math.ceil(len/17),points=[from]
 for(let i=0;i<=steps;i++)points.push(line.at(snap.k+(end-snap.k)*i/steps))
 return 'M'+points.map(p=>(p.x/10).toFixed(2)+','+(p.z/10).toFixed(2)).join('L')
}

