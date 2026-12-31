// Voluntary local stern-first approach to the original bow catch. Movements
// are real time, require positive clearance along every pose, and can stop
// without entering the physically different arm-and-latch capture.
export const DOCK_ENVELOPE=Object.freeze({range:9.1,behind:4.35,depth:4.35,speed:1.6,vertical:.9});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const blend=(x,y,t)=>x+(y-x)*t;
// Lift thrust for a quarter of each leg, hold it, then ease it off.
// The integral of smoothstep gives zero acceleration at each end and
// a known peak derivative of 4/3. The turn stays below manual authority.
const peak=4/3
function coast(u){
 const a=4*Math.min(u,1-u)
 const x=a<1?a*a*a*(1-.5*a)/3:(a-.5)/3
 return u<.5?x:1-x
}
const angle=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
const TINY=.00007;
const limit=DOCK_ENVELOPE;
export function dockApproach(p,port,heading,speed=0,dy=0){
 const dx=p.x-port.x,dz=p.z-port.z,front=Math.sin(heading)*dx+Math.cos(heading)*dz,
       range=Math.hypot(dx,dz),depth=port.y-p.y;
 return {front,range,depth,reason:range>limit.range?'near':
   front< -limit.behind?'dockBow':Math.abs(depth)>limit.depth?'dockDepth':
   Math.abs(speed)>limit.speed||Math.abs(dy)>limit.vertical?'slow':''};
}
function interpolate(seg,t){
 const u=clamp(t/seg.duration),f=seg.brake?u*(2-u):coast(u);
 const {from:a,to:b}=seg;
 return {x:blend(a.x,b.x,f),y:blend(a.y,b.y,f),z:blend(a.z,b.z,f),a:a.a+angle(b.a,a.a)*f};
}
export function planBowApproach(start,port,heading,incoming,clearPose,finalGate){
 const aheadX=Math.sin(heading),aheadZ=Math.cos(heading);
 for(const [offset,submerge] of [[.98,0],[.42,0],[1.75,0],[2.85,0],[2.1,.58],[3.05,.78]]){
  const steps=[]; let p={...start};
  const add=(name,q,duration,brake=false)=>{
   const distance=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z),turn=Math.abs(angle(q.a,p.a));
   if(distance<TINY&&turn<TINY)return;
   steps.push({name,from:p,to:q,duration:Math.max(.18,duration),brake});
   p=q;
  };
  const aim=(a,label='align')=>add(label,{...p,a},Math.abs(angle(a,p.a))*peak/2.32);
  const height=(y)=>add('depth',{...p,y},Math.abs(y-p.y)*peak/.63);
  const swim=(x,z,reversing=false)=>{
   const d=Math.hypot(x-p.x,z-p.z);if(d<TINY)return;
   const f=Math.atan2(x-p.x,z-p.z),aft=f+Math.PI;
   const a=reversing?heading:Math.abs(angle(f,p.a))<=Math.abs(angle(aft,p.a))?f:aft;
   aim(a,'turn');
   add(reversing?'reverse':'approach',{...p,x,z},d*peak/(reversing?1.61:1.95));
  };
  const slowTime=Math.max(Math.abs(incoming.speed)/1.5,Math.abs(incoming.dy)/1.0,Math.abs(incoming.turn)/2,.20);
  if(Math.abs(incoming.speed)+Math.abs(incoming.dy)+Math.abs(incoming.turn)>TINY){
   add('brake',{x:p.x+Math.sin(p.a)*incoming.speed*slowTime*.5,
    y:p.y+incoming.dy*slowTime*.5,z:p.z+Math.cos(p.a)*incoming.speed*slowTime*.5,
    a:p.a+incoming.turn*slowTime*.5},slowTime,true);
  }
  height(port.y-submerge);
  if(offset===.98){
   // C returns bow-first, facing the carrier. Never steer back and forth
   // to correct a few centimetres cross-track. Pivot in clear water and
   // reverse on the actual keel axis. Leave only the final metre for the
   // physical arms, with the original capture sweep and obstacles intact.
   const dx=p.x-port.x,dz=p.z-port.z
   const fore=dx*aheadX+dz*aheadZ,cross=dx*aheadZ-dz*aheadX
   if(Math.abs(cross)>.38||fore<-.08)continue
   aim(heading)
   if(fore>offset)swim(p.x-aheadX*(fore-offset),p.z-aheadZ*(fore-offset),true)
  }else{
   swim(port.x+aheadX*offset,port.z+aheadZ*offset);
   aim(heading,'align');
   height(port.y);
   swim(port.x+aheadX*.42,port.z+aheadZ*.42,true);
  }
  if(!steps.length||!finalGate(p))continue;
  let safe=true;
  for(const step of steps){
   const length=Math.hypot(step.to.x-step.from.x,step.to.y-step.from.y,step.to.z-step.from.z);
   const n=Math.max(2,Math.ceil(length/.22),Math.ceil(Math.abs(angle(step.to.a,step.from.a))/.07));
   for(let i=0;i<=n;i++){
    const q=interpolate(step,step.duration*i/n);
    if(!clearPose(q)){safe=false;break;}
   }
   if(!safe)break;
  }
  if(safe)return {steps,index:0,elapsed:0};
 }
 return null;
}
export function followBowApproach(path,dt){
 const current=path.steps[path.index];
 const t=Math.min(current.duration,path.elapsed+dt);
 const pose=interpolate(current,t);
 const end=t===current.duration;
 return {pose,stage:current.name,index:end?path.index+1:path.index,elapsed:end?0:t,
  done:end&&path.index+1===path.steps.length};
}
