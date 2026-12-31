import {quayHeight,upperWalk} from './art/harbour-edge.mjs.js'
import {westStep} from './west52.mjs.js'
import {viaBakery} from './koriko-house.mjs.js'
import {height,collision,waterY,deck,skyX,skyZ} from './atlas.mjs.js'
import {trail} from './landscape.mjs.js'
const {floor,min,max,hypot,abs,round}=Math
export const stops=[
 {id:3,x:3640,z:4710,y:114,yaw:Math.PI,label:'大樟樹'},
 {id:7,x:6450,z:2980,y:184,yaw:-2.70,label:'苔林溪谷'},
 {id:4,x:5140,z:4510,y:18,yaw:-.17453,label:'鐘樓廣場'}
]
// Retain C + W path planning in the whole pedestrian harbour. A straight
// compass heading cuts through the first hillside block beyond the square.
export const local=p=>stops.find(q=>hypot(p.x-q.x,p.z-q.z)<164||
 q.id===4&&p.z>4024&&p.z<4757&&abs(p.x-5140)<542&&
 hypot((p.x-5140)/564,(p.z-4436)/423)<1)
import {pierGoal} from './koriko-signal.mjs.js'
export function nearGoal(p,pier=false){
 let id=local(p)?.id
 if(id===3){
  if(p.z<4619)return {x:3638.4,z:4604.7,label:'山坡站',look:0}
  return {x:3640.38,z:4661.44,label:'大樟樹站',look:-2.44}
 }
 if(id===7)return {x:6450+trail(-65),z:2915,label:'樹根下的小徑',look:-1.99}
 if(id===4&&pier)return {...pierGoal}
 if(id===4)return {x:5156.6,z:4524.25,label:'海風麵包店',look:2.911}
 return null
}
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
// Reuse one walking route until the goal changes or the player steps off it.
// The normal traversal solver still determines every actual footfall.
// At the sky landing the earth is a kilometre below the walking plane.
// Only the lowest continuous stone terrace can join the local path graph.
export const onCourt=(p,s)=>s.profile==='sky'&&abs(p.y-810)<1&&abs(s.y-810)<1&&
 hypot(p.x-1603,p.z-3370)<176&&hypot(s.x-1603,s.z-3370)<170
// Outside the secret entrance, paths fork among drying racks, canal
// crossings and a working farmer. Preserve the centred corridor inside.
export const onDyeWalk=(p,s)=>!s.mini&&abs(p.x-2980)<152&&p.z>5629&&p.z<5770&&
 abs(s.x-2980)<150&&abs(s.z-5660)<108&&p.y<143&&abs(p.y-s.y)<47
export function navigator(){
 let route=[],goal=null,prev=null,age=0
 function reset(){route=[];goal=null;prev=null;age=0}
 function guide(p,b,s){
  const zone=local(p)?.id,isWood=zone===7,isPort=zone===4,isCourt=onCourt(p,s),dye=onDyeWalk(p,s)
  // Farmhands cross the dike on their way between fields and the
  // veranda. An unobstructed grid cell beyond one can still have a
  // blocked first step from the walker's actual, non-integer position.
  const atFarm=zone===3&&p.x>3600&&p.x<3636&&p.z>4654&&p.z<4694&&p.y<115.16||dye&&p.x>2995&&p.x<3028&&p.z>5636&&p.z<5680
  // Hilltop paths are intentionally revealed only on foot.
  function open(x,z,r=.78){
   if(gap({x,z},s)<(s.mini?2.65:5)&&gap({x,z},b)>1.3)return false
   const y=isCourt?deck(hypot(x-skyX,z-skyZ)):isPort?max(height(x,z),upperWalk(x,z,height)??quayHeight(x,z)??-Infinity):height(x,z)
   if(isCourt&&y!==810)return false
   // A segment between two dry samples can still skim the next tidal
   // facet or cut a corner while the player decelerates. Lead walkers
   // onto the bank, and keep the promenade itself open.
   if(y<waterY(x,z)+(isPort?.56:0)||collision(x,y+.08,z,r,1.83,{foot:true}))return false
   // The wide clearance probe excludes residents by design. Check a
   // walker's radius as well to leave a lane past a person who turns to talk.
   return !(isPort||dye)||r<.66||!collision(x,y+.08,z,.536,1.83,{foot:true})
  }
  function clear(a,b,r){
   const n=Math.ceil(gap(a,b)*1.8)
   for(let j=1;j<=n;j++){
    const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
    if(!open(x,z,r))return false
   }
   return true
  }
  if((isPort||atFarm)&&goal&&age%12===5){
   const next=route[0]||b, f=min(1,2.48/max(.1,gap(p,next)))
   if(!clear(p,{x:p.x+(next.x-p.x)*f,z:p.z+(next.z-p.z)*f},.39))goal=null
  }
  if(!goal||gap(goal,b)>.5||!prev||gap(prev,p)>1.6||++age>=145&&route.length<1){
   goal=b;route=[];age=0
   if(!clear(p,b,.8)||isWood){
    const seen=new Set(),heap=[],dx=round(p.x),dz=round(p.z)
    function push(x,z,parent,g){
     const key=(x-dx)*1024+z-dz
     if(seen.has(key))return
     if(atFarm&&parent&&!parent.parent){
      const n=Math.ceil(hypot(x-p.x,z-p.z)/.114)
      for(let j=1;j<n;j++)if(!open(p.x+(x-p.x)*j/n,p.z+(z-p.z)*j/n,.302))return
     }
     seen.add(key)
     if(parent&&!open(x,z,.82))return
     if(isWood)g+=min(.89,abs(x-6450-trail(z-2980))*.15)
     const n={x,z,parent,g,f:g+1.1*hypot(x-b.x,z-b.z)}
     let i=heap.length
     while(i>0){let j=(i-1)>>1;if(heap[j].f<=n.f)break;heap[i]=heap[j];i=j}
     heap[i]=n
    }
    push(dx,dz,null,0)
    for(let n=0;n<4800&&heap.length;n++){
     let q=heap[0],last=heap.pop()
     if(heap.length){
      let i=0
      while(i*2+1<heap.length){
       let j=i*2+1
       if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++
       if(last.f<=heap[j].f)break
       heap[i]=heap[j];i=j
      }
      heap[i]=last
     }
     if(gap(q,b)<1.18){
      for(let t=q;t.parent;t=t.parent)route.unshift(t)
      break
     }
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)push(q.x+i,q.z+j,q,i*j?1.42:1)
    }
   }
  }
  prev={x:p.x,z:p.z}
  while(route.length&&gap(route[0],p)<.94)route.shift()
  if(route.length){
   for(let i=min(route.length-1,isWood?6:13);i>0;i--)if(clear(p,route[i],.72)){
    route.splice(0,i);break
   }
   if(age%32===0&&!clear(p,route[0],.36))goal=null
   if(gap(p,b)>1.31)return route[0]
  }
  return b
 }
 return {reset,guide}
}
export function assisted(guide,p,target,s,returning,arrived,input){
 if(!arrived&&(returning||target.west)){const step=westStep(p,target,returning,collision);if(step)return step}
 // Keep the bend on the dry bank and take the stair landing before
 // directing the ground navigator toward a door or the castle.
 if(target.turn&&p.z>4678.6&&p.z<4694&&p.x>3636)target=target.turn
 if(p.x>3608.18&&p.x<3618&&p.z>4648.5&&p.z<4657.6&&p.y>114.16){
  const top=p.x>=3612.36&&Math.abs(p.z-4649.74)>.21
  const x=top?3613.96:3607.32
  const yaw=Math.atan2(x-p.x,4649.74-p.z)
  return {yaw,footYaw:yaw,boost:false}
 }
 if(p.x>5151&&p.x<5165&&p.z>4517&&p.z<4529){
  const indoor=viaBakery(p,!returning&&target.loft===true)
  if(indoor)return indoor
 }
 const len=gap(p,target)
 if(returning?arrived:len<.79)return {drive:0,strafe:0,yaw:target.look,arrived:true}
 const q=guide.guide(p,target,s)
 const yaw=Math.atan2(q.x-p.x,q.z-p.z)
 return {yaw,footYaw:yaw,boost:len>4.5&&input.boost&&(q===target||gap(q,p)>2.9)}
}
