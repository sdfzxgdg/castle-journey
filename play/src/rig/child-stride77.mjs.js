// A new plan is sampled once on the stationary, deployed stair. Contacts
// are world points even when the parked chassis is pitched or banked.
const {sin,cos,min,max,abs,PI,ceil,hypot}=Math
const sat=t=>max(0,min(1,t))
const ramp=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const lerp=(a,b,u)=>a+(b-a)*u
export function stairScore(ground,sill,treads,down,approach,start,yaw){
 const n=ceil(sill/.28),len=ground.length
 const stations=[...Array.from({length:n+1},(_,i)=>sill*i/n),...treads]
 const path=stations.map(d=>({p:ground.world(d),d:down?d:approach+len-d}))
 if(!down){
  path.reverse()
  const first=path[0].p
  if(approach>.035){
   const count=ceil(approach/.282)
   for(let i=1;i<=count;i++)path.unshift({p:first.clone().lerp(start,i/count),d:approach*(1-i/count)})
  }else path[0]={p:start.clone(),d:0}
 }
 const count=path.length,at=i=>path[max(0,min(count-1,i))]
 const times=[0]
 for(let j=0;j<count;j++){
  const a=at(j).p,b=at(j+1).p
  const lift=abs(a.y-b.y),rise=abs(at(j-1).p.y-b.y)
  const span=hypot(b.x-a.x,b.z-a.z)
  const hold=j===count-1?.247:.189+.18*span+lift*.34+rise*(down?.076:.132)
  times.push(times[j]+hold+(j===0?.078:0))
 }
 // At the start and finish the other foot closes on its own beat. The
 // planted boot never slides with the interpolated pelvis or the camera.
 const duration=times[count]
 const A=sin(yaw),C=cos(yaw)
 const durationAt=t=>{
  let j=0
  while(j<count-1&&t>=times[j+1])j++
  return [j,sat((t-times[j])/(times[j+1]-times[j]))]
 }
 function read(t){
  const [j,u]=durationAt(t),last=at(j-1),stand=at(j),next=at(j+1)
  const a=last.p,m=stand.p,b=next.p
  const lead=j%2,phase=PI*(j+u),wave=sin(PI*u)
  const active=ramp(0,.85,j+u)*(1-ramp(count-1,count,j+u))
  const r=down?1-u:u
  // Quadratic arc through the stance. Horizontal velocity stays continuous
  // across the short join between two telescoping sections of the stair.
  const smooth=(x,y,z)=>y+.5*((x-y)*(1-u)**2+(z-y)*u*u)
  const center=m.clone().set(smooth(a.x,m.x,b.x),0,smooth(a.z,m.z,b.z))
  const lo=down?b:a,hi=down?a:b
  const stairWeight=sat(smooth(abs(a.y-m.y),abs(b.y-a.y)*.5,abs(b.y-m.y))/.155)
  const gait=sin(phase)*active
  center.y=lerp(lo.y,m.y,ramp(-.003,.88,r))
  const bearing=smooth(last.d,stand.d,next.d)
  const h=wave*wave,fast=lerp(ramp(.012,.988,u),down?1-ramp(.16,.973,r):ramp(.16,.973,r),stairWeight)
  const swing=a.clone().lerp(b,fast)
  // Toes clear the near step before crossing its edge. On the way out,
  // reverse the vertical sequence so the heel can land cleanly below it.
  const rise=abs(m.y-lo.y),top=abs(hi.y-m.y)
  const pivot=.355+.102*(rise-top)/max(.01,rise+top)
  swing.y=lo.y+(m.y-lo.y)*ramp(0,pivot+.055,r)+(hi.y-m.y)*ramp(pivot-.075,.75,r)
    +(.033+.015*stairWeight)*h
  const boots=lead?[m,swing]:[swing,m]
  const angles=[0,0]
  angles[lead]=(.072-.021*stairWeight)*sin(2*PI*u)*wave
  // Inward shoe tip is longer than the heel, so centre the sole, not just
  // the ankle, above each narrow piece of wood.
  const targets=boots.map((p,i)=>{
   const pt=p.clone()
   const offset=down?.023:.026
   pt.x-=A*offset;pt.z-=C*offset
   return pt
  })
  const dip=(.037-.012*stairWeight)*active+.005*wave*wave
  return {center,boots:targets,angles,gait,phase,beat:j+u,weight:stairWeight,
   sway:.013*sin(phase)*active,dip,stance:1-lead,active,distance:t>=duration?len+approach:bearing}
 }
 return {duration,read}
}
