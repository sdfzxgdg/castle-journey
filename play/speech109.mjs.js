import {Vector3} from './vendor/three.module.min.js'
// Only ambient remarks follow a speaker. Choices keep a stable screen position.
export function speech109(party){
 const node=document.createElement('aside'),sheet=document.getElementById('nearbyChoices')
 node.id='speech109';node.hidden=true
 node.setAttribute('role','status');node.setAttribute('aria-live','polite')
 const who=document.createElement('strong'),words=document.createElement('span'),note=document.createElement('small')
 node.append(who,words,note);document.body.append(node)
 const point=new Vector3()
 let id=0,until=0,origin=null,previous='',aside=false
 const heard=new Set()
 let waiting='',since=0,next=0,lastCheck=0
 function clear(){id=until=0;node.hidden=true;origin=null;previous='';aside=false;waiting=''}
 function reset(){clear();heard.clear();next=0}
 function say(speaker,name,line,extra='',at=null){
  aside=false;waiting=''
  id=speaker;origin=at;who.textContent=name;words.textContent=line;note.textContent=extra
  until=performance.now()+Math.min(9400,3300+line.length*100);previous=''
 }
 function observe(camera,friend,line){
  const now=performance.now()
  if(now-lastCheck>700)waiting=''
  lastCheck=now
  if(aside&&(!line||friend.id!==id||sheet.open||now>=until))clear()
  if(!line||sheet.open||now<until||now<next||heard.has(line)){waiting='';return}
  if(waiting!==line){waiting=line;since=now;return}
  if(now-since<4200)return
  const p=party.speaker109(friend.id,false)
  if(!p)return
  point.set(p.x,p.y+1.12,p.z).project(camera)
  if(!(Math.abs(point.x)<.92&&Math.abs(point.y)<.82&&Math.abs(point.z)<1))return
  say(friend.id,friend.name,line)
  aside=true;heard.add(line);next=now+72000
 }
 function step(camera,inside,show){
  if(aside&&(!show||inside||sheet.open))clear()
  const talking=!sheet.open&&show&&id&&performance.now()<=until
  node.hidden=!talking
  if(!talking){previous='';return}
  const p=party.speaker109(id,inside)||origin,box=node
  if(p)point.set(p.x,p.y+1.12,p.z).project(camera)
  const w=innerWidth,h=innerHeight
  const x=w*(1+point.x)*.5,y=h*(1-point.y)*.5
  const shown=p&&point.z>=-1&&point.z<=1&&x>0&&x<w&&y>0&&y<h
  if(aside&&!shown){clear();return}
  const space=Math.min(120,Math.max(45,w*.063))
  if(!box.dataset.edge)box.dataset.edge='edge'
  const bw=box.offsetWidth,bh=box.offsetHeight
  const side=shown?(x+bw+space<w-10?'right':x-bw-space>10?'left':'above'):'edge'
  const clamp=(v,lim)=>Math.round(Math.max(10,Math.min(lim-10,v)))
  const l=clamp(side==='right'?x+space:side==='left'?x-space-bw:shown?x-bw*.5:w-bw-20,w-bw)
  const top=clamp(shown?side==='above'?y-bh-space:y-bh*.48:h*.17,h-bh)
  const key=[box.id,id,l,top,side].join('-')
  if(previous===key)return
  previous=key;box.style.left=l+'px';box.style.top=top+'px';box.dataset.edge=side
 }
 // No forced view change. Allow the chase arm to frame two travellers
 // while they are speaking, and hand control back on any manual look.
 function partner(){
  const choice=sheet.open&&Number(sheet.dataset.speaker109)
  const speaker=choice||(!aside&&!sheet.open&&performance.now()<=until?id:0)
  return speaker?party.speaker109(speaker,false):null
 }
 return {say,step,reset,partner,observe}
}
