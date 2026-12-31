// Land stock follows its own footprint. Survey the corridor once per recall;
// an obstruction beside a detached cabin must not launch every other piece.
import {surfaceAt} from '../atlas.mjs.js'
const {abs,atan2,ceil,cos,floor,hypot,max,min,sin,sqrt}=Math
const clamp=x=>min(1,max(0,x))
export const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
export function landRecall(a,b,pilot,blocks,ground=surfaceAt){
 const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz),nx=d?dx/d:0,nz=d?dz/d:1
 const count=max(10,min(2900,ceil(d/3))),step=d/count
 // Keep the existing mini-hull probe for trees. Overlap the soundings so
 // shifting a folded wing into a neighbouring strip cannot miss a post.
 const radius=4.93,pitch=6.2,edge=3,lanes=edge*2+1
 const sky=a.profile==='sky',raw=new Float64Array((count+1)*lanes)
 const yaw=a.yaw||0,turn=atan2(sin(b.yaw-yaw),cos(b.yaw-yaw))||0
 const projection=heading=>[nx*cos(heading)-nz*sin(heading),nx*sin(heading)+nz*cos(heading)]
 const headings=[]
 for(let i=0;i<=count;i++){
  const t=i/count,x=a.x+dx*t,z=a.z+dz*t,base=a.y+(b.y-a.y)*t
  headings.push(projection(yaw+turn*t))
  for(let j=-edge;j<=edge;j++){
   const X=x+nz*j*pitch,Z=z-nx*j*pitch,q=ground(X,Z)
   let h=q?max(q.y,q.water??-Infinity,sky?base:-Infinity):base
   if(blocks?.(X,h+.1,Z,radius,13)){
    let lo=0,hi=4
    while(hi<2048&&blocks(X,h+hi,Z,radius,13)){lo=hi;hi*=2}
    if(hi<2048){
     for(let j=0;j<6;j++){
      const mid=(lo+hi)/2
      if(blocks(X,h+mid,Z,radius,13))lo=mid
      else hi=mid
     }
     h+=hi
    }
   }
   raw[i*lanes+j+edge]=h
  }
 }
 const cabAlong=(pilot.x-a.x)*nx+(pilot.z-a.z)*nz
 const cabAcross=(pilot.x-a.x)*nz-(pilot.z-a.z)*nx
 function track(x,z,rx,rz,wholeYard=false){
  const deck=new Float64Array(count+1)
  for(let i=0;i<=count;i++){
   // Project the actual parked box while it turns to the receiving yaw.
   const [u,v]=headings[i]
   const along=x*u+z*v,across=x*v-z*u
   const depth=rx*abs(u)+rz*abs(v),width=rx*abs(v)+rz*abs(u)
   const left=max(-edge,min(edge,Math.round((across-width)/pitch)))
   const right=min(edge,max(-edge,Math.round((across+width)/pitch)))
   const start=max(0,min(count,i+floor((along-depth)/max(.1,step))))
   const stop=min(count,max(0,i+ceil((along+depth)/max(.1,step))))
   let top=-Infinity
   for(let k=start;k<=stop;k++)for(let j=left;j<=right;j++)top=max(top,raw[k*lanes+j+edge])
   // A return from ahead must clear the occupied chassis. Limit that
   // clearance to cargo whose swept box actually passes over the driver.
   const cab=wholeYard?hypot(cabAlong-i*step,cabAcross)<11:
    hypot(max(0,abs(cabAlong-i*step-along)-depth),max(0,abs(cabAcross-across)-width))<5.2
   if(cab)
    top=max(top,pilot.y+7)
   deck[i]=top+.27
  }
  // Start the climb only just before an obstacle. The filter rounds
  // transitions upward, so no sample is pushed below its required height.
  for(let i=count-1;i>=0;i--)deck[i]=max(deck[i],deck[i+1]-.8*step)
  for(let i=1;i<=count;i++)deck[i]=max(deck[i],deck[i-1]-.8*step)
  const y=deck.map((v,i)=>max(v,(deck[max(0,i-1)]+2*v+deck[min(count,i+1)])/4))
  return u=>{
   const k=u*count,i=min(count-1,floor(k))
   const clearance=y[i]+(y[i+1]-y[i])*(k-i)
   const feather=min(6,d*.36)
   const blend=feather?ease(min(u,1-u)*d/feather):0
   // Ease from the local landing plane, not a long chord that can be
   // several metres underground when the two yards differ in elevation.
   const local=u<.5?a.y:b.y
   return (clearance-local)*blend+(local-a.y)-(b.y-a.y)*u
  }
 }
 const spread=.18*min(1,d/54)*min(1,sqrt(530/max(1,d)))
 const timing=(box,kg)=>{
  const x=(box.max.x+box.min.x)*.5,z=(box.max.z+box.min.z)*.5
  const delay=([u,v])=>spread*clamp(.5-(x*u+z*v)/28)
  return {start:delay(headings[0]),end:1-spread+delay(headings[count]),rise:.045+min(.15,34/kg),
    lift:track(x,z,box.max.x-x,box.max.z-z)}
 }
 // A caller without a part requests clearance for the whole yard.
 let whole
 return {timing,lift:u=>(whole??=track(0,0,16,16,true))(u),time:min(5.8,1.5+sqrt(d)*.132)}
}
