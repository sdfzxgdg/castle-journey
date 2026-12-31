// Only settled choices and discoveries belong in a save. An old flag alone
// never implies a new signal. A recorded signal resumes only at its window.
const {hypot,atan2,max,min}=Math
const ids=['seaToy104','seaMeal104','seaLamp104','uw104','tower104']
const done=new Set(),times=new Map(),windows=new Map()
const ease=n=>{n=max(0,min(1,n));return n*n*(3-2*n)}
let raised=false,previous=0
function load(s){
 done.clear();times.clear();windows.clear()
 if(s?.v===1&&Array.isArray(s.ids))for(const id of ids)if(s.ids.includes(id))done.add(id)
 raised=done.has('uw104')&&s.raised===true
 previous=+raised
}
const elapsed=(id,t)=>times.has(id)?max(0,t-times.get(id)):Infinity
const lift=t=>previous+(Number(raised)-previous)*ease(elapsed('uw104',t)/2.18)
const pulse=(seconds)=>seconds>=0&&seconds<4.9&&[.08,.68,1.28,3.05,3.65,4.25].some(n=>seconds>=n&&seconds<n+.31)
// Use the same footprint for controls and animation. No remote flashes
// or delayed reply from a ship once the observer has left the viewer.
function atWindow(id,p){
 if(!p)return false
 if(id==='tower104')return p.y>193&&p.y<197&&hypot(p.x-9640,p.z-2823)<3.15
 return id==='seaLamp104'&&p.y>40.52&&p.y<42.3&&p.x<8257.55&&p.z<4183.55&&hypot(p.x-8255.67,p.z-4182.67)<2.55
}
function signal(id,p,t){
 if(!done.has(id)||!atWindow(id,p)){windows.delete(id);return Infinity}
 let cycle=windows.get(id)
 if(!cycle||t<cycle.last||t-cycle.last>1){
  cycle={start:t,last:t};windows.set(id,cycle)
 }
 cycle.last=t
 return (t-cycle.start)%11
}
function near(p,t){
 if(!Number.isFinite(p?.x+p?.y+p?.z+t))return []
 const items=[]
 const row=(id,name,note)=>items.push({id,name,note})
 if(p.y>40.52&&p.y<42.3&&p.x>8250&&p.x<8261&&p.z>4176.5&&p.z<4183.55){
  if(p.x>=8259.39&&hypot(p.x-8259.69,p.z-4180.32)<2.04)
   row('seaToy104','替小船上發條','玄關的紅水桶')
  if(p.x<8257.55){
   if(hypot(p.x-8252.75,p.z-4181.39)<2.91)row('seaMeal104','揭開熱湯麵','兩碗火腿蛋麵')
   if(atWindow('seaLamp104',p))row('seaLamp104','向海面打燈號','南窗・等船回信')
  }
 }
 if(p.y>193&&p.y<197){
  if(hypot(p.x-9542,p.z-2848)<3)row('uw104',raised?'收下信號旗':'升起 U、W 旗',raised?'拉回升降索':'祝你一路平安')
  if(atWindow('tower104',p))row('tower104','向外海發光訊','信號室・南窗')
 }
 return items
}
function act(id,p,t){
 if(!near(p,t).some(o=>o.id===id))return
 const repeated=elapsed(id,t)<(id==='uw104'?.3:1.1)
 if(!repeated){
  if(id==='uw104'){previous=lift(t);raised=!raised}
  times.set(id,t);done.add(id);windows.delete(id)
 }
 const focus=(x,y,z,message,sound='local')=>({id,look:atan2(x-p.x,z-p.z),pitch:atan2(p.y+1.24-y,hypot(x-p.x,z-p.z)),message,sound})
 switch(id){
  case 'seaToy104':return focus(8259.69,41.5,4180.32,'小船繞著桶緣轉圈。屋裡好像飄來一陣湯香。','spool')
  case 'seaMeal104':return focus(8252.7,42.13,4181.48,'熱氣裡有兩片厚火腿。到南窗的木階上，試試那盞燈。','feed')
  case 'seaLamp104':return focus(8300,16,4600,'三下短光。等一下，看看海上的小船。','flag')
  case 'uw104':return focus(9539.4,raised?199.1:196.52,2852.62,raised?'一路平安。從旗桿往東走，進燈塔南窗回信。':'信號旗收好了。可以再送一艘船出海。','spool')
  case 'tower104':return focus(9671,24,3653,'燈塔轉向外海。南窗下的客輪會亮燈回應。','flag')
 }
}
// The low viewpoint of the child clears the sill when standing at the viewer.
// Ease up on approach and back down on exit, including while framing a shot.
function rise(p){
 if(p.y>193&&p.y<197)return .53*ease((3.7-hypot(p.x-9640,p.z-2825.32))/1.4)
 if(p.y>40&&p.y<42.5)return .32*ease((2.04-hypot(p.x-8255.53,p.z-4182.34))/1.08)
 return 0
}
export const shore104={near,rise,act,load,signal,save:()=>({v:1,ids:[...done],raised}),elapsed,lift,pulse,
 get raised(){return raised},has:id=>done.has(id)}
