// Manual air/water travel remains camera-relative. A command is a course,
// not a continuous yaw rate; holding right must not start orbiting the view.
import {wrapHeading} from './view-motion.mjs.js';
const {abs,min,max,sign,PI}=Math;
const axis=n=>Number.isFinite(n)?max(-1,min(1,n)):0;

// Every keyboard endpoint is unchanged (even S+D with reverse limited).
// Between them interpolate the angle rather than atan2(axis,axis), so a
// half-stick right with W held asks for half of 45°, not ~26.57°.
export function cruiseCourse({travelYaw,drive,strafe},reverse=.65){
 const f=axis(drive),right=axis(strafe),x=abs(right),z=abs(f),back=f<0;
 const amount=max(x,z*(back?reverse:1));
 if(!amount)return {yaw:travelYaw,amount:0,right:0};
 const quarter=back?Math.atan2(1,reverse):PI/4;
 const offset=x<=z?quarter*x/z:PI/2-(PI/2-quarter)*z/x;
 return {yaw:travelYaw-(sign(right)||1)*(back?PI-offset:offset),amount,right};
}

// Linear time ramp. A new command starts at the real current value, which
// also makes partial taps, releasing before full tilt, and reversals safe.
// The caller owns the value: collision stops cannot leave stored velocity.
export function ramp(){
 let targetX,targetZ,left=0;
 return (dt,seconds,x,z)=>{
  if(x!==targetX||z!==targetZ){targetX=x;targetZ=z;left=seconds;}
  if(left<=dt+1e-10){left=0;return 1;}
  const fraction=dt/left;
  left-=dt;
  return fraction;
 };
}

// Keep the nose turning at the old maximum rate. Smaller course changes
// use a proportionally slower sweep, not full steering until the last tick.
// Aim at an absolute heading across the ±π seam, never through a 360° detour.
export function coursePilot(){
 let goal,amount,rate=0;
 return (from,course,dt,maximum)=>{
  if(!course.amount){goal=undefined;return 0;}
  let gap=wrapHeading(course.yaw-from);
  if(abs(abs(gap)-PI)<1e-9&&course.right)gap=-sign(course.right)*PI;
  if(course.yaw!==goal||course.amount!==amount){
   goal=course.yaw;amount=course.amount;
   rate=maximum*min(course.amount,abs(gap)/(PI/4));
  }
  const step=min(abs(gap),rate*dt);
  return sign(gap)*step;
 };
}

// The large castle's free-flight bow eases into a view-relative course.
// Free-air only: preserve the original wet and authored departure helms.
// Speed is an angular rate, not translation or a camera change.
export function freeAirCoursePilot(){
 const maximum=.96, accel=maximum/.055, brake=maximum/.068, releaseBrake=maximum/.060;
 let goal,amount,dir=0,rate=0,limit=0,neutral=false;
 const reset=()=>{goal=undefined;amount=0;dir=rate=limit=0;neutral=false;};
 function step(from,course,dt){
  if(!course.amount){
   if(!rate||!dir){reset();return 0;}
   neutral=true;
   const oldDir=dir,oldGap=wrapHeading(goal-from)*dir;
   // A very brief opposite tap may have changed the requested course
   // without reversing any physical yaw yet. Brake that real momentum.
   const remaining=oldGap<0?Infinity:oldGap;
   const t=min(dt,rate/releaseBrake);
   const distance=t*(rate-.5*releaseBrake*t);
   rate=max(0,rate-releaseBrake*t);
   if(rate<=1e-9||distance>=remaining-1e-9)reset();
   return oldDir*min(remaining,distance);
  }
  let gap=wrapHeading(course.yaw-from);
  if(abs(abs(gap)-PI)<1e-9&&course.right)gap=-sign(course.right)*PI;
  let remaining=abs(gap),nextDir=sign(gap);
  if(neutral||course.yaw!==goal||course.amount!==amount){
   neutral=false;goal=course.yaw;amount=course.amount;
   limit=maximum*min(amount,remaining/(PI/4));
  }
  if(remaining<1e-9){rate=0;return 0;}
  // The player chooses the new course immediately. Arrest only the
  // existing yaw momentum before pivoting back; do not change course
  // translation, bank command, or the original maximum turn pace.
  let back=0;
  if(dir!==nextDir&&rate>1e-9){
   const t=min(dt,rate/releaseBrake);
   back=t*(rate-.5*releaseBrake*t);
   rate=max(0,rate-releaseBrake*t);dt-=t;
   if(rate>1e-9)return dir*back;
   remaining+=back;
  }
  if(dir!==nextDir){dir=nextDir;rate=0;}
  const target=min(limit,Math.sqrt(2*brake*remaining));
  const a=target<rate?brake:accel;
  const t=min(dt,abs(target-rate)/a),newRate=rate+sign(target-rate)*a*t;
  const distance=.5*(rate+newRate)*t+target*(dt-t);
  const take=min(remaining,distance);
  rate=take>=remaining-1e-9?0:newRate;
  return dir*(take-back);
 }
 step.reset=reset;
 return step;
}

// Exact piecewise yaw envelope in free water. Each hull retains its own
// angular cap, throttle, and downstream pose. The compact hull can carry
// its physical angle rate across the real shoreline boundary.
export function freeSeaCoursePilot(maximum=1.5,priorRate=0){
 const spool=maximum/.10,brake=maximum/.10,
   reverseBrake=maximum/.072,neutralBrake=maximum/.044,eps=1e-9;
 let goal,amount,cap=0,rate=Number.isFinite(priorRate)?max(-maximum,min(maximum,priorRate)):0;
 const reset=()=>{goal=amount=undefined;cap=rate=0;};
 function step(from,course,dt){
  if(!course.amount){
   // Lose stored yaw promptly. Course endpoint still bounds the brief
   // residual rotation; a stationary dock must never start turning.
   if(!rate){reset();return 0;}
   const dir=sign(rate),speed=abs(rate);
   const oldGap=goal===undefined?dir*speed*speed/(2*neutralBrake):wrapHeading(goal-from);
   const t=min(dt,speed/neutralBrake),travel=t*(speed-.5*neutralBrake*t);
   if(oldGap*dir<=travel+eps){reset();return dir*min(travel,max(0,oldGap*dir));}
   rate=t>=speed/neutralBrake-eps?0:dir*(speed-neutralBrake*t);
   if(!rate)reset();
   return dir*travel;
  }
  let gap=wrapHeading(course.yaw-from);
  if(abs(abs(gap)-PI)<eps&&course.right)gap=-sign(course.right)*PI;
  if(abs(gap)<eps){reset();return gap;}
  if(course.yaw!==goal||course.amount!==amount){
   goal=course.yaw;amount=course.amount;cap=maximum*min(amount,abs(gap)/(PI/4));
  }
  // Brake opposite momentum first, then immediately spend any remainder
  // of this tick spooling toward the new course. No frame-quantized flip.
  const dir=sign(gap);
  let elapsed=dt,back=0;
  if(rate*dir<0){
   const speed=abs(rate),t=min(dt,speed/reverseBrake);
   back=t*(speed-.5*reverseBrake*t);
   rate=t>=speed/reverseBrake-eps?0:-dir*(speed-reverseBrake*t);
   elapsed-=t;
   if(rate)return -dir*back;
  }
  let d=abs(gap)+back,travel=0,v=abs(rate);
  // Integrate acceleration, capped coast and terminal braking exactly.
  // A settled, continuously held course therefore keeps its prior max
  // speed and does not slip past the selected absolute heading.
  for(let k=0;k<4&&elapsed>eps&&d>eps;k++){
   const room=d-v*v/(2*brake);
   let a,t;
   if(room<=eps&&v>eps){
    a=-brake;
    t=min(elapsed,(v-Math.sqrt(max(0,-2*brake*room)))/brake);
   }else if(v>cap+eps){
    a=-brake;t=min(elapsed,(v-cap)/brake);
   }else if(v<cap-eps){
    const peak=Math.sqrt((2*spool*brake*d+brake*v*v)/(spool+brake));
    a=spool;t=min(elapsed,(min(cap,peak)-v)/spool);
   }else{
    if(v<=eps)break;
    a=0;t=min(elapsed,room/v);
   }
   if(t<=0)break;
   const increment=min(d,t*(v+.5*a*t));
   travel+=increment;d-=increment;elapsed-=t;v=max(0,v+a*t);
  }
  rate=d>eps?dir*v:0;
  return dir*(travel-back);
 }
 step.reset=reset;
 return step;
}
