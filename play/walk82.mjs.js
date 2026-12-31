// Steering only. The explorer retains acceleration, floor, ladder and body guards.
import {walkSupport,collision,waterY} from './atlas.mjs.js'
import {stoneAt} from './src/stone-contact.mjs.js'
import {CONTACTS} from './src/ground-traversal.mjs.js'
import {gap,hollow,incline} from './paths.mjs.js'

const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)
const stay=Object.freeze({drive:0,boost:false,planning:true})
const spacing=1.25
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]

// Preserve the shore trail and the winding road to the hilltop.
 // Check each chord below, including turns leading into the front steps.
function bends(start,end){
 const points=[]
 for(const line of [hollow,incline]){
  const a=line.near(start),b=line.near(end)
  if(a.offset>8||b.offset>8)continue
  const sign=Math.sign(b.k-a.k)
  const marks=[]
  for(let k=a.k+10*sign;(b.k-k)*sign>4;k+=10*sign)marks.push(k)
  if(line===incline){
   // Stay on the centre line of the 30.8 cm treads in either direction.
   for(const x of [8268.9,8266.5,8261.05]){
    const k=line.near({x,z:4179.06}).k
    if((k-a.k)*sign>0&&(b.k-k)*sign>0)marks.push(k)
   }
  }
  for(const k of marks.sort((u,v)=>(u-v)*sign))points.push(line.at(k))
  break
 }
 return [...points,end]
}

export function walkRoute82(pos,goal,s){
 const home=!!goal?.home,profile=s?.profile??'top',target={x:goal?.x,z:goal?.z}
 const radius=s?.mini?3.1:6.85
 const origin=finite(pos)?{x:pos.x,z:pos.z}:null
 let next=null,result=null,search=null,route=[],nearby=false
 let best=Infinity,stalled=0,elapsed=0,retries=0,untilCheck=0
 const finish=(end,arrived=false)=>{
  search=null;route=[];next=null
  return result={drive:0,end,arrived}
 }
 const blocked='找不到安全的步行路線，請改選附近空地。'
 function floor(x,z,y){
  const q=walkSupport(x,z,y+.09,profile)
  return q&&q.water===null&&Number.isFinite(q.y)?q.y:null
 }
 function open(x,z,y,r){
  // The deployed ladder sits inside the nominal parked radius.
  const d=Math.hypot(x-s.x,z-s.z)
  if(d<radius){
   const leaving=gap(origin,s)<radius&&d>=gap(origin,s)-.1&&Math.hypot(x-origin.x,z-origin.z)<2.2
   if(!leaving&&(!home||Math.hypot(x-target.x,z-target.z)>2.2))return false
  }
  // Large placement queries ignore travellers. Keep the probe inside
  // the character collision band even when smoothing a long chord.
  // At conversation distance the boot can be closer than our route buffer.
  // Start at the actual body radius and widen as the traveller steps away.
  const probe=Math.min(r,.48,.30+Math.max(0,Math.hypot(x-origin.x,z-origin.z)-.36)*.5)
  if(collision(x,y,z,probe,1.78,{foot:true}))return false
  // The movement solver also checks measured stone faces at boot height.
  // Its walkRocks probe only runs at player radius, not on a wider chord.
  // Route around a face taller than a normal step without requesting a jump.
  const rock=profile==='top'&&stoneAt(x,z,y,probe)
  return !rock||rock.rise<=CONTACTS.foot.step
 }
 // Check the whole edge, including diagonal corners and shallow water.
 function edge(a,b,r=.54){
  const d=gap(a,b),tread=Math.min(a.x,b.x)<8266.6&&Math.max(a.x,b.x)>8261&&Math.min(a.z,b.z)<4180&&Math.max(a.z,b.z)>4178
  const n=Math.max(1,Math.ceil(d/(tread?.24:.32))),step=d/n
  let y=a.y
  for(let i=1;i<=n;i++){
   const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
   const h=floor(x,z,y)
   // Never smooth the hairpin through the side of the staircase.
   if(tread&&x>8261.20&&x<8266.15&&Math.abs(z-4179.06)<2.6&&Math.abs(z-4179.06)>.56&&Math.abs(b.x-a.x)>.6)return null
   const stair=tread&&x>=8260.95&&x<=8266.5&&Math.abs(z-4179.06)<.70
   if(h===null||Math.abs(h-y)>(stair?.25:.71*step+.034)||!open(x,z,h,r))return null
   // Leave room for braking on a bank. Decks and very low piers can
   // still be reached by the final, narrower approach.
   if(r>=.5&&h<waterY(x,z)+.18)return null
   y=h
  }
  return {x:b.x,z:b.z,y}
 }
 // Local weighted A*. A yield caps each expansion, including failed searches.
 function* segment(start,end,final){
  const heap=[],seen=new Map()
  function push(q){
   let i=heap.length
   while(i){const j=(i-1)>>1;if(heap[j].f<=q.f)break;heap[i]=heap[j];i=j}
   heap[i]=q
  }
  function pop(){
   const q=heap[0],tail=heap.pop()
   if(heap.length){
    let i=0
    while(i*2+1<heap.length){
     let j=i*2+1
     if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++
     if(heap[j].f>=tail.f)break
     heap[i]=heap[j];i=j
    }
    heap[i]=tail
   }
   return q
  }
  const extend=(q,last)=>{
   const out=last?[last]:[]
   for(;q.parent;q=q.parent)out.push({x:q.x,y:q.y,z:q.z})
   return out.reverse()
  }
  push({...start,i:0,j:0,g:0,f:0,key:0})
  seen.set(0,0)
  let closest=null,remaining=0
  for(let count=0;count<3200&&heap.length;count++){
   const q=pop()
   if(q.g>seen.get(q.key)){yield;continue}
   const d=gap(q,end)
   if(final&&goal.friend&&d<2.2&&d>1.0)return extend(q)
   if(d<3){
    const last=edge(q,end,.39)
    if(last)return extend(q,last)
    if(final&&!home&&(!closest||gap(closest,end)>d)){
     closest=q
     if(!remaining)remaining=65
    }
   }
   if(closest&&--remaining===0)break
   for(const [u,v] of directions){
    const i=q.i+u,j=q.j+v,key=i*2048+j
    const cost=q.g+spacing*(u*v?Math.SQRT2:1)
    if(cost>560||cost>=(seen.get(key)??Infinity)-1e-6)continue
    const step=edge(q,{x:start.x+i*spacing,z:start.z+j*spacing})
    if(!step)continue
    const g=cost+Math.abs(step.y-q.y)*.55
    if(g>=(seen.get(key)??Infinity)-1e-6)continue
    seen.set(key,g)
    push({...step,i,j,parent:q,key,g,f:g+1.32*gap(step,end)})
   }
   yield
  }
  if(closest){nearby=true;return extend(closest)}
  return null
 }
 // Join or leave the ladder along its outward radius. A diagonal chord can
 // appear clear on one sampling grid and clip the hull on the next. Keep
 // the apron turn until reached, including while smoothing the return leg.
 function apron(p){
  const d=gap(p,s)
  if(s.mini||d<radius-2.2||d>=radius)return null
  const k=(radius+.85)/d
  return {x:s.x+(p.x-s.x)*k,z:s.z+(p.z-s.z)*k}
 }
 function* plan(start){
  nearby=false
  let a=start
  const points=[]
  const turns=bends(start,target)
  const out=!home&&gap(target,s)>radius&&apron(start)
  const back=home&&gap(start,s)>radius&&apron(target)
  if(out&&edge(start,out))turns.unshift(out)
  if(back&&edge({...target,y:goal.y??s.y},back))turns.splice(-1,0,back)
  for(const b of turns){
   // An animal may be standing on a preferred bend. It is not a quest gate.
   if(b!==target&&!open(b.x,b.z,floor(b.x,b.z,a.y)??a.y,.54))continue
   const direct=(!goal.friend||b!==target)&&gap(a,b)<16&&edge(a,b,.54)
   const path=direct?[direct]:yield* segment(a,b,b===target)
   if(!path)return null
   points.push(...path)
   a=points.at(-1)??start
   if(b===out||b===back)a.apron=true
   yield
  }
  return points
 }
 function begin(p){
  next=null;route=[];best=Infinity;stalled=0;untilCheck=0
  search=plan({x:p.x,y:p.y,z:p.z})
 }
 function retry(p){
  if(++retries>2)return finish('前方受阻，已停下。請手動繞行或改選位置。')
  begin(p);return stay
 }
 if(!finite(pos)||!finite(goal)||!finite(s)||!Number.isFinite(pos.y)||!['top','sky'].includes(profile))
  finish('目前無法步行引路。')
 else if(gap(pos,target)>400)finish('徒步引路限 400 公尺內，請先搭城堡靠近。')
 else if(floor(target.x,target.z,pos.y)===null)finish('目的地沒有可走的地面，請改選乾地。')
 else begin(pos)

 function steer(p,dt=1/60){
  if(result)return result
  if(!finite(p)||!Number.isFinite(p.y)||!Number.isFinite(dt)||dt<=0)return finish('已停止步行引路。')
  if((elapsed+=dt)>300)return finish('步行時間過長，已停下。')
  if(search){
   const deadline=performance.now()+1.6
   for(let i=0;i<48;i++){
    const step=search.next()
    if(step.done){
     search=null;route=step.value
     if(!route)return finish(blocked)
     break
    }
    if(performance.now()>=deadline)return stay
   }
   if(search)return stay
  }
  if(!route.length||gap(p,route.at(-1))<(home?.29:.55)){
   if(goal.friend)return finish('已到附近，請走近旅伴再互動。')
   if(nearby)return finish('已停在目的地附近，前方受阻。')
   return finish(home?'已到梯口附近。':'已抵達目的地。',true)
  }
  if(!next||gap(p,next)<.49||untilCheck<=0){
   let index=-1
   // Follow the longest safe chord, never an unchecked straight line.
   let limit=Math.min(route.length-1,8)
   for(let i=0;i<limit;i++)if(route[i].apron&&gap(p,route[i])>=.49){limit=i;break}
   for(let i=limit;i>=0;i--){
    const dist=gap(p,route[i])
    if(dist>16.5||(dist<.48&&i<route.length-1))continue
    if(edge(p,route[i],i===0?.37:.50)){index=i;break}
   }
   if(index<0)return retry(p)
   if(route[index]!==next){best=Infinity;stalled=0}
   route.splice(0,index);next=route[0];untilCheck=.19
  }
  untilCheck-=dt
  const d=gap(p,next)
  if(d<best-.08){best=d;stalled=0}
  else if((stalled+=dt)>1.2)return retry(p)
  // Square the soles to the last threshold. A diagonal approach puts
  // the rear outside corner of the shoe back on the previous tread.
  const level=p.x>=8265.52&&p.x<=8266.42&&Math.abs(p.z-4179.06)<.56&&Math.abs(next.z-4179.06)<1.3
  return {drive:1,footYaw:Math.atan2(next.x-p.x,level?0:next.z-p.z),boost:d>3.2&&!(p.x>8258&&p.x<8271&&Math.abs(p.z-4179.06)<8)}
 }
 return {steer,get next(){return next}}
}
