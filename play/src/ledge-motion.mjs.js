// A short approach from the ground to a measured tread. Keep ordinary
// running jumps ballistic and under player control. This assist is for
// a stationary boot against the face, where horizontal momentum is zero.
const {min,max,hypot,abs,atan2,sin,cos,sqrt,ceil}=Math
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const R=.30,H=1.74,MAX=1.10
export function ledgeMotion(from,dx,dz,yaw,dt,walkSupport,collision,guard,speed,g){
 const d=hypot(dx,dz),angle=d>.000001?atan2(dx,dz):yaw
 const u=sin(angle),w=cos(angle),dry=p=>p&&p.kind==='ground'&&p.water===null&&Number.isFinite(p.y)
 const at=(f,a=0)=>({x:from.x+u*f+w*a,z:from.z+w*f-u*a})
 const under=p=>walkSupport(p.x,p.z,from.y+.09,'top')
 const takeoff=under(from)
 if(!dry(takeoff)||abs(takeoff.y-from.y)>.12||takeoff.jumpable===false)return null
 function sample(p,h){
  const floor=under(p)
  if(!dry(floor)||floor.jumpable===false)return null
  const probe={foot:true,walkRocks:true}
  const height=H+max(0,from.y+h-floor.y)
  if(collision(p.x,floor.y,p.z,R,height,probe)||guard&&!guard(p.x,floor.y,p.z,height))return null
  if(probe.stone&&!probe.stone.terrainContact)return null
  const rock=probe.stone,top=rock?.soleAt(p.x,p.z)
  return {floor:floor.y,rock,y:top>floor.y?top:floor.y}
 }
 // Both boots and the hand-side edge need real support. A wall,
 // hedge, deep water, overhang or a thin tip cannot be a destination.
 function landing(f,base){
  for(const along of [-.12,.12])for(const side of [-.12,.12]){
   const s=sample(at(f+along,side),MAX)
   if(!s||s.rock?.id!==base.rock?.id||abs(s.y-base.y)>.118)return false
   if(base.rock&&s.y<=s.floor+.08)return false
  }
  return true
 }
 let face=null,prior=from.y
 for(let index=1;index<=21;index++){
  const f=.072*index,p=at(f),q=sample(p,MAX)
  if(!q)break
  const rise=q.y-from.y
  if(q.rock&&q.rock.rise>.23&&q.y>q.floor+.12&&face?.id!==q.rock.id)
   face={id:q.rock.id,at:max(0,f-R)}
  if(!face&&!q.rock&&q.y-prior>.42)face={id:null,at:f}
  prior=q.y
  if(!face||rise<.244||face.id!==(q.rock?.id??null))continue
  if(rise>MAX)break
  const climb=q.rock?rise>.70||q.rock.top-from.y>.755&&rise>.52:rise>.55
  if(!climb&&(d/dt>2.52||!q.rock))return null
  if(face.at>(climb?.42:.66)||!d&&face.at>.18)break
  if(!landing(f,q))continue
  const to={...p,y:q.y},lipPoint=at(f-.15)
  const lipSample=sample(lipPoint,MAX)
  if(!lipSample||abs(lipSample.y-q.y)>.19)continue
  const lip={...lipPoint,y:lipSample.y}
  const duration=climb?.71+.22*rise:(speed+sqrt(speed*speed-2*g*rise))/g
  const point=k=>{
   const time=k*duration
   const travel=climb?(q.rock?ease((k-.28)/.70):ease((k-.66)/.34)):ease((k-.12)/.88)
   const lift=climb?rise*ease((k-.03)/.71)+.064*sin(Math.PI*k)**2:
    speed*time-.5*g*time*time
   return {...at(f*travel),y:from.y+lift,view:angle}
  }
  function clear(k){
   const j=point(k),s=sample(j,max(rise,speed*speed/(2*g))+.07)
   if(!s)return false
   if(s.floor>j.y+.038||s.y>j.y+.045)return false
   return true
  }
  let ok=true
  const n=max(18,ceil(f/.045))
  for(let i=0;i<=n;i++)if(!clear(i/n)){ok=false;break}
  if(!ok)continue
  let k=0,reverse=false
  const start={x:from.x,y:from.y,z:from.z}
  return {advance(delta){
   const next=min(1,max(0,k+(reverse?-delta:delta)/duration))
   if(clear(next))k=next
   else reverse=true
   const done=k>=1||reverse&&k<=0
   const foot=point(k)
   return {foot,done,rock:k>=1?q.rock:null,stepBack:k>=1&&!q.rock?start:null,
    climb:climb&&!done?{progress:k,yaw:angle,rise,lip,from:start,to}:null}
  }}
 }
 return null
}
