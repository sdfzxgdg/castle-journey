import {mainTravelProfile,isMainBranch} from './well-south-ravine.mjs.js';
import {landingProbe,landingMessage,bankAcross} from './free-landing.mjs.js';
import {underneath,surfaceAt,undergroundOpen,SHAFT,DATUM,BERTHS} from '../atlas.mjs.js';
import {CAVERN,cavernSides,cavernRoofAt,cavernObstruction} from './cavern-profile.mjs.js';
import {viewVector,wrapHeading} from './view-motion.mjs.js';
import {cruiseCourse,coursePilot,freeAirCoursePilot,freeSeaCoursePilot,ramp} from './cruise.mjs.js';
import {shoreHeading,shoreMomentum} from './shore-momentum.mjs.js';
import {departAt,LAUNCH_TIME} from './launch-motion.mjs.js';
import {fluid,airPace,mix,loadAt,pressure,liftStep} from './fluid-drive.mjs.js';
import {boostCap,criticalPath} from './native-boost.mjs.js';
import {wingResponse,FLIGHT_BODY_HEIGHT} from './flight-response.mjs.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const damp=(x,to,k,dt)=>to+(x-to)*Math.exp(-k*dt);
const dist=(x,z,p)=>Math.hypot(x-p[0],z-p[2]);
const frozen=(s)=>({...s});
// Free-water neutral only. Viscous and speed-squared hull drag slow the
// actual velocity; the small low-speed settling term gives a finite rest
// without a visible cutoff. These are tuned motion values, not a boat fit.
const seaDragLinear=.39,seaDragQuad=.055,seaSettle=.24;
const seaDragRoot=Math.sqrt(seaDragLinear**2-4*seaDragQuad*seaSettle);
const seaDragSlow=(-seaDragLinear+seaDragRoot)/(2*seaDragQuad);
const seaDragFast=(-seaDragLinear-seaDragRoot)/(2*seaDragQuad);
function seaCoastScale(speed,dt){
 if(speed<=0)return 0;
 const ratio=(speed-seaDragSlow)/(speed-seaDragFast)*Math.exp(-seaDragRoot*dt);
 const next=(seaDragSlow-ratio*seaDragFast)/(1-ratio);
 return clamp(next/speed,0,1);
}
export function levelSupport(x,z,y,layer){
 if(layer==='cave')return surfaceAt(x,z,{layer:'cave'});
 if(layer==='sky'||layer==='sky-drive')return null; // needs a physical scene kit
 let support=underneath(x,z,y)??surfaceAt(x,z);
 if(layer==='air-below'&&support?.kind==='sky-stone')support=underneath(x,z,support.y-.01);
 // The navigation layer is not a physical airborne landing surface.
 return layer!=='any'&&support?.kind==='sky-stone'?null:support;
}
export const limit=Object.freeze({walk:2.25,run:5.8,swim:fluid.sea,swimBoost:fluid.seaBoost,air:fluid.air,airBoost:fluid.airBoost,
 ascend:fluid.rise,ascendBoost:fluid.riseBoost,descent:fluid.fall,riseFromGround:12,ceiling:1850,dockSpeed:.08});
export function newPilot({world=levelSupport,raw=world,initial,resumeDrive=false,launchGuard,collide,groundTrunks=null,wantsLanding=()=>true,language=()=>'zh-Hant'}={}){
 const start=initial??{x:88,y:37,z:192,yaw:0};
 const s={x:start.x,y:start.y,z:start.z,yaw:start.yaw??0,v:resumeDrive&&Number.isFinite(start.v)?clamp(start.v,-limit.run,limit.swimBoost):0,vy:0,mode:resumeDrive&&start.mode==='swim'?'swim':'land',request:0,goal:null,phase:0,profile:start.profile??'top',error:'',m:resumeDrive&&Number.isFinite(start.m)?Math.max(0,start.m):0};
 let clock=0,landingNotice=0,vx=Math.sin(s.yaw)*s.v,vz=Math.cos(s.yaw)*s.v;
 let yawRate=0,shiftAge=0,reverse=false,turnSide=0,spotPivot=false;
 let helm=null;
 let shoreCarry=null;
 // Long traversals use a second thrust band. A tap or reversal keeps the D8 trim.
 let liftAge=0,liftSign=0,courseAge=0;
 let launchSea=false,launchFloor=0,thrust=0,liftV=0,strokeY=0;
 const wings=wingResponse();
 function spatial(x,z,ref=s.y,profile=s.profile){return world(x,z,ref,profile)}
 function stableSupport(x,z){
  const a=spatial(x,z,s.y+5.8,s.profile==='sky'?'sky-drive':s.profile);if(!a)return null;
  return {y:Math.max(a.y,a.water??a.y),wet:a.water!==null&&a.y<a.water,kind:a.kind};
 }
 // An obsolete or invalid spawn over the perimeter is an airborne hull,
 // never a parked castle: the player still has normal flight controls.
 if(resumeDrive&&start.mode==='air')s.mode='air';
 if(s.profile==='sky'&&s.mode!=='air'){
  const surface=stableSupport(s.x,s.z);
  if(!surface||Math.abs(surface.y-s.y)>.5)s.mode='air';
 }
 const inspect=landingProbe({world,raw,collide,wantsLanding});
 const notice=reason=>landingMessage(reason,language());
 let dockWarning=null,treeStop=null;
 function warnDock(reason=''){
   const fit=reason==='地面超出梯程'?'ladderRange':
     ['兩腳高差過大','接地位置不穩','堡身傾斜'].includes(reason)?'ladderSlope':
     ['前方有障礙','地形卡住梯身','梯前淨空不足'].includes(reason)?'ladderBlock':
     reason==='地面資料不足'?'ladderFoot':'ladder';
   s.error=dockWarning=notice(s.mode==='swim'?'shore':parkable()?fit:'park');landingNotice=clock+3.4;
 }
 function acceptDock(){
  // Only retire this previously refused gangway. A real open now supersedes
  // it while the parked pilot's clock stops; unrelated notices keep theirs.
  if(dockWarning&&s.error===dockWarning){s.error='';landingNotice=0;}
  dockWarning=null;
 }
 let approach=null;
 function rejectLanding(message){
  if(s.mode!=='air')s.vy=liftV=0; // An unavailable F must not arrest a manually descending craft.
  s.mode='air';s.goal=null;s.phase=0;s.error=message;landingNotice=clock+3.4;
  return false;
 }
 function airClear(x,y,z){
  return !(s.profile==='cave'&&(y<=SHAFT.rim||isMainBranch(x,z))&&!undergroundOpen(x,y,z,9.65))&&!collide?.(x,y,z,9.65);
 }
 function roofLimit(x,z,y){
  // Existing shaft gauge is the only large opening. A 9.65 m cylinder
  // describes horizontal width, not the height of the flues and lantern.
  // Stop the taller roof envelope below a crown, not at the visible roof.
  return s.profile==='cave'&&(x>=CAVERN.covered||isMainBranch(x,z))&&(y<=SHAFT.rim||isMainBranch(x,z))&&
    Math.hypot(x-SHAFT.x,z-SHAFT.z)+9.65+.22>=SHAFT.clear?
    cavernRoofAt(x,z)-FLIGHT_BODY_HEIGHT-.48:limit.ceiling;
 }
 function askFlight(){
  if(s.mode==='depart')return false;
  if(s.mode==='arrive'){
    // A second, discrete F returns immediate manual flight control.
    s.mode='air';s.goal=null;s.phase=0;s.vy=liftV=0;s.error='';landingNotice=0;
    return true;
  }
  if(s.mode==='air'){
    const target=inspect(s.x,s.z,s.y,true);
    if(target.reason)return rejectLanding(notice(target.reason));
    approach=target;
    s.goal=target.y;s.error='';landingNotice=0;
    s.mode='arrive';s.request=clock;s.phase=0;strokeY=0;
    return true;
  }
  if(launchGuard&&!launchGuard(frozen(s)))return false;
  if(s.profile==='cave'){
   const roomy=s.x>=CAVERN.panorama-25&&cavernSides(s.x,s.z,12)&&!cavernObstruction(s.x,s.y+5,s.z,12)&&
     cavernRoofAt(s.x,s.z)-s.y>=24;
   if(!roomy){s.error='前方通道較低，先開進寬敞的洞廳再展翼。';return false}
  }
  launchSea=s.mode==='swim';launchFloor=s.y;
  // This accepted water takeoff supersedes only our own refused gangway notice.
  // A different active warning (including a real flight obstruction) still belongs to its source.
  if(launchSea&&dockWarning&&s.error===dockWarning)acceptDock();
  treeStop=null;s.mode='depart';s.request=clock;s.phase=0;s.launchAge=0;s.goal=s.y+limit.riseFromGround;
  return true;
 }
 function tick(dt,controls={},standTurn=false){
  dt=clamp(dt,0,.065);clock+=dt;if(!dt)return frozen(s);
  const {drive=0,turn=0,rise=0,boost=false}=controls;
  const launch=s.mode==='depart'?departAt((s.launchAge??0)+dt):null;
  if(!launch&&s.launchAge!=null)delete s.launchAge;
  const onLaunchPad=!!launch?.grounded;
  const flying=s.mode==='air'||s.mode==='arrive'||!!launch&&!onLaunchPad,wet=s.mode==='swim'||onLaunchPad&&launchSea;
  const freeAir=s.mode==='air',freeSea=s.mode==='swim';
  thrust=freeAir||freeSea?pressure(thrust,!!boost,dt,freeAir?.92:.81,freeAir?.62:.76):0;
  const powered=loadAt(0,1,thrust);
  if(!freeAir){liftV=strokeY=0;if(s.mode!=='arrive')delete s.flightResponse;}
  // Authored F preparation and landings never inherit free-flight thrust.
  const climb=freeAir?Math.sign(rise):0;
  liftAge=climb!==0&&climb===liftSign?liftAge+dt:0;liftSign=climb;
  courseAge=freeAir&&drive>.85?courseAge+dt:0;
  const cruise=limit.air+9.5*airPace*loadAt(2,5,courseAge);
  const travelLimit=flying?mix(cruise*(freeAir&&controls.fastFlight?.85:1),boostCap(limit.airBoost)*.85,freeAir?powered:0):
      wet?(boost&&freeSea?17.55:limit.swim*(freeSea&&controls.fastSea?1.3:1)):
      boost?boostCap(limit.run)*(s.mode==='land'?.65:1):limit.walk;
  // Steering stays available until launch. Slow the heavy approach as it
  // gathers over its feet, without switching to aerial strafe on the ground.
  const speed=onLaunchPad?Math.min(travelLimit,(wet?3.35:limit.walk)*(1-.83*launch.crouch)):travelLimit;
  const driver=s.mode==='arrive'?0:clamp(drive,-.65,1);
  const manual=Number.isFinite(controls.travelYaw);
  if(!manual||flying||wet)shoreCarry=null;
  if(!manual||!flying&&!wet){
   helm=null;
   if(s.steer!=null)delete s.steer;
  }
  let seaCoasting=false;
  if(manual){
   if(!flying&&!wet){
    const d=viewVector(controls.travelYaw,driver,controls.strafe);
    // View-relative input names a destination direction. On dry terrain
    // this articulated hull must turn before it can translate that way.
    // Pressing back on its existing heading still permits a reverse.
    let error=d.magnitude?wrapHeading(Math.atan2(d.x,d.z)-s.yaw):0;
    const back=driver<0&&Math.abs(controls.strafe??0)<.01;
    if(!back)reverse=false;
    else if(Math.abs(error)>2.54)reverse=true;
    else if(Math.abs(error)<1.1)reverse=false;
    if(reverse)error=wrapHeading(error+Math.PI);
    if(Math.abs(error)<.065)turnSide=0;
    else if(!turnSide||Math.abs(error)<2.82)turnSide=Math.sign(error);
    else error=turnSide*Math.abs(error);
    if(!d.magnitude||Math.abs(error)<.085)spotPivot=false;
    else if(Math.abs(s.v)<.08&&Math.abs(error)>2.52)spotPivot=true;
    const aim=clamp(error*3.4,-1,1);
    shiftAge=Math.abs(aim)>.15?Math.min(.6,shiftAge+dt):Math.max(0,shiftAge-3*dt);
    s.turnIntent=aim;
    const ready=smooth(.058,.235,shiftAge);
    const limit=1.34-.49*clamp(Math.abs(s.v)/5.8,0,1);
    const targetTurn=clamp(error*3.25,-limit,limit)*ready;
    yawRate=damp(yawRate,targetTurn,targetTurn?7.5:10.0,dt);
    const add=clamp(yawRate*dt,-Math.abs(error),Math.abs(error));
    if(d.magnitude&&Math.abs(error)>.002)s.yaw+=add;
    const facing=spotPivot?0:smooth(.24,.97,Math.cos(error));
    // Leave time for the long outside leg to take the load. This only
    // tempers throttle while the hull is still carving into a new course;
    // straight-ahead drive keeps its published speed and response.
    const balance=1-.49*smooth(.28,1.12,Math.abs(yawRate));
    const target=standTurn?0:speed*d.magnitude*facing*balance*(reverse?-1:1);
    s.v=damp(s.v,target,Math.abs(target)>Math.abs(s.v)?2.1:(d.magnitude?5.8:4.0),dt);
    if(Math.abs(s.v)<.002)s.v=0;
    let travel=s.yaw;
    if(shoreCarry&&s.v>.07){
     const q=shoreHeading(shoreCarry,travel,dt);travel=q.heading;
     if(q.done)shoreCarry=null;
    }else shoreCarry=null;
    vx=Math.sin(travel)*s.v;vz=Math.cos(travel)*s.v;
   }else{
    s.turnIntent=0;yawRate=shiftAge=0;reverse=false;turnSide=0;spotPivot=false;
    helm??={bank:ramp(),sweep:coursePilot()};
    const arrival=s.mode==='arrive';
    const course=arrival?{amount:0,right:0}:cruiseCourse(controls);
    // Pose reads this held command, not the derivative of yaw (which
    // becomes zero once aligned, then reverses on release). +X is left.
    const bank=s.steer??0;
    s.steer=bank+(-course.right-bank)*helm.bank(dt,.25,course.right);
    if(arrival){
     vx=damp(vx,0,4,dt);vz=damp(vz,0,4,dt);
    }else if(freeSea&&!course.amount){
     // Releasing movement keeps its current velocity direction. A new
     // W/S/strafe request still uses the old powered course from that speed.
     const keep=controls.moor?Math.max(0,1-dt*(1.3+3.4/Math.max(.001,s.v))):seaCoastScale(s.v,dt);vx*=keep;vz*=keep;seaCoasting=keep>0;
     helm.travel=null;
    }else{
     const v=speed*course.amount,x=v*Math.sin(course.yaw),z=v*Math.cos(course.yaw);
     // Share timing across both axes: a diagonal reversal cannot outrun
     // the current speed cap or switch easing halfway through the arc.
     // The same held input is a fresh acceleration after forced braking
     // or a collision. Never jump straight back to cruising speed.
     if(!helm.travel||helm.expectedSpeed!==s.v)helm.travel=ramp();
     if(freeSea&&course.amount){
      // A constant acceleration in m/s². Anticipate dry footing along
      // the actual course so the first planted step inherits its speed.
      const a=course.yaw,ux=Math.sin(a),uz=Math.cos(a)
      let cap=v
      // Look beyond the full braking distance even when Shift is released offshore.
      const horizon=Math.max(25,5+s.v*s.v/9)
      for(let d=1;d<=horizon;d+=2){
       if(stableSupport(s.x+d*ux,s.z+d*uz)?.wet)continue
       const landing=(boost?boostCap(limit.run)*.65:limit.walk)*course.amount
       cap=Math.min(v,Math.sqrt(landing*landing+2*4.5*Math.max(0,d-3)))
       break
      }
      const mag=Math.hypot(vx,vz),value=mag+clamp(cap-mag,-6*dt,3.25*dt)
      const old=mag>.04?Math.atan2(vx,vz):a,err=wrapHeading(a-old)
      const dir=old+clamp(err,-2.75*dt,2.75*dt)
      vx=value*Math.sin(dir);vz=value*Math.cos(dir)
     }else{
      const step=helm.travel(dt,v?.48:.32,x,z);
      vx+=(x-vx)*step;vz+=(z-vz)*step;
     }
    }
    s.v=Math.hypot(vx,vz);
    if(!course.amount&&s.v<.002){vx=vz=s.v=0}
    helm.expectedSpeed=arrival?null:s.v;
    if(!freeSea)helm.seaSweep?.reset();
    if(freeAir){
     helm.airSweep??=freeAirCoursePilot();
     s.yaw+=helm.airSweep(s.yaw,course,dt);
    }else if(freeSea){
     helm.airSweep?.reset();
     helm.seaSweep??=freeSeaCoursePilot();
     s.yaw+=helm.seaSweep(s.yaw,course,dt);
    }else{
     helm.airSweep?.reset();
     s.yaw+=helm.sweep(s.yaw,course,dt,flying?1.26:1.5);
    }
   }
  }else{
   if(s.turnIntent!=null)s.turnIntent=0;
   // Existing scripted routes keep their explicit heading/steer controller.
   s.yaw+=clamp(turn,-1,1)*(flying?.68:wet?.74:.86)*dt;
   s.v=damp(s.v,speed*driver,driver?2.1:4.0,dt);
   if(Math.abs(s.v)<.002)s.v=0;
   vx=Math.sin(s.yaw)*s.v;vz=Math.cos(s.yaw)*s.v;
  }
  let nextX=s.x+vx*dt,nextZ=s.z+vz*dt;
  // The new continent has no D8 underground coordinates.
  let deposit=flying?null:stableSupport(nextX,nextZ);
  // Preserve ordinary positions and support policy. During powered/coasting
  // movement also certify every intermediate footprint, not just the end.
  const dx=nextX-s.x,dz=nextZ-s.z,stockTravel=flying?limit.airBoost:wet?limit.swimBoost:limit.run;
  const needsSweep=!launch&&s.mode!=='arrive'&&(seaCoasting||boost||Math.hypot(dx,dz)>stockTravel*dt+1e-7);
  // The registered-object sweep misses bare shore cliffs. Check only
  // the leading ray of actual movement. A boat against the bank must
  // always be able to reverse, turn away, or take off.
  if(freeSea&&s.profile==='top'&&deposit){
   const distance=Math.hypot(dx,dz);
   if(distance>1e-8&&bankAcross(nextX,nextZ,s.y,raw,dx/distance,dz/distance)){
    shoreCarry=null;helm?.seaSweep?.reset();vx=vz=s.v=s.vy=0;
    s.error=notice('shoreRock');landingNotice=clock+2.4;return frozen(s);
   }
  }
  if(needsSweep&&!flying&&Math.hypot(dx,dz)>1e-8){
   const safe=criticalPath(dx,dz,0,.075,t=>{
    const x=s.x+t*dx,z=s.z+t*dz,h=t===1?deposit:stableSupport(x,z);
    if(!h||!h.wet&&Math.abs(h.y-s.y)>.5)return false;
    if(s.profile==='cave'&&(!cavernSides(x,z,x<CAVERN.start+15?0:CAVERN.groundRadius)||cavernObstruction(x,h.y,z,CAVERN.groundRadius)))return false;
    return !collide?.(x,h.y,z,9.65);
   });
   if(!safe){
    shoreCarry=null;helm?.seaSweep?.reset();vx=vz=s.v=s.vy=0;
    s.error='前方地形或障礙物無法通過';return frozen(s);
   }
  }
  // Ordinary planted movement was missing the forest's real trunks.
  // The narrower core matches the existing dry assembly centre check;
  // airborne wings, water and the older powered full sweep stay separate.
  if(!needsSweep&&s.mode==='land'&&s.profile==='top'&&deposit&&!deposit.wet&&
     Math.abs(deposit.y-s.y)<=.5&&Math.hypot(dx,dz)>1e-8&&
     groundTrunks?.(s.x,s.y+.17,s.z,nextX,deposit.y+.17,nextZ,1.8,6.8)){
   shoreCarry=null;vx=vz=s.v=s.vy=0;
   treeStop={x:s.x,z:s.z};s.error=notice('driveTrees');landingNotice=clock+2.4;return frozen(s);
  }
  if(!deposit&&onLaunchPad&&s.profile==='sky'){
   // Holding a direction against the edge must not pause the launch clock.
   nextX=s.x;nextZ=s.z;vx=vz=s.v=0;
   deposit=stableSupport(nextX,nextZ);
  }
  let targetY=s.y,touchdown=null,baseY=null,beat=null,pulse=0,roof=limit.ceiling;
  if(!flying){
   if(s.profile==='cave'&&(!cavernSides(nextX,nextZ,nextX<CAVERN.start+15?0:CAVERN.groundRadius)||
     cavernObstruction(nextX,deposit?.y??s.y,nextZ,CAVERN.groundRadius))){
    helm?.seaSweep?.reset();vx=vz=s.v=s.vy=0;return frozen(s);
   }
   if(deposit&&!onLaunchPad&&Math.hypot(dx,dz)>1e-8&&collide?.(nextX,deposit.y,nextZ,9.65)){
    vx=vz=s.v=s.vy=0;s.error="前方有障礙，請繞開或起飛";return frozen(s)
   }
   if(!deposit){shoreCarry=null;helm?.seaSweep?.reset();vx=vz=s.v=s.vy=0;s.error='前方沒有可承重地形';return frozen(s);}
   if(Math.abs(deposit.y-s.y)>.5&&!deposit.wet){shoreCarry=null;helm?.seaSweep?.reset();vx=vz=s.v=0;s.error='坡面超出地面移動範圍';return frozen(s);}
   targetY=deposit.wet?damp(s.y,deposit.y,6.4,dt):deposit.y;s.vy=(targetY-s.y)/dt;
  }
  if(launch){
   wings.restart(launch.angle);
   if(onLaunchPad){launchSea=deposit.wet;launchFloor=targetY;s.goal=launchFloor+limit.riseFromGround;}
   else targetY=launchFloor+limit.riseFromGround*launch.height01;
  }else if(s.mode==='arrive'){
   // Braking is still physical. If the remaining drift would leave the
   // safe surface, arrest it at the last valid sample; never retain a
   // floating island height after we've passed its deck.
   const valid=p=>!p.reason&&p.profile===approach.profile&&p.mode===approach.mode&&Math.abs(p.y-s.goal)<.75;
   // Re-check the actual centre surface before committing, even on a stationary approach:
   // a streamed-out edge may leave the centre height unchanged.
   const committing=s.y-s.goal<.035;
   touchdown=inspect(nextX,nextZ,s.y,committing);
   if(!valid(touchdown)){
    nextX=s.x;nextZ=s.z;vx=vz=s.v=0;
    touchdown=inspect(s.x,s.z,s.y,committing);
    if(!valid(touchdown)){
     rejectLanding(notice(touchdown.reason??'shift'));
     return frozen(s);
    }
   }
   s.goal=touchdown.y;
   beat=wings.step(dt);
   const gap=s.y-s.goal;
   // Blend towards a faster descent in clear air, retain the D8 final flare.
   const rate=limit.descent*1.12+14.4*loadAt(11,43,gap)*loadAt(.05,1.4,clock-s.request);
   targetY=Math.min(s.y,Math.max(s.goal,s.y-dt*Math.min(rate,Math.max(.37,gap*1.55))));
  }else if(s.mode==='air'){
   const support=spatial(nextX,nextZ,s.y+1e-4,'air-below');
   const below=(support?Math.max(support.y,support.water??support.y):DATUM.foundation)+3.15;
   const centre=s.y-strokeY;roof=roofLimit(nextX,nextZ,centre);
   const attempted=liftStep(liftV,Number.isFinite(rise)?rise:0,powered,dt,roof-centre,centre-below,loadAt(1,3.3,liftAge));
   const natural=centre+attempted.dy;
   liftV=attempted.v;targetY=Math.min(natural,limit.ceiling,Math.max(centre,roof));
   if(targetY<below){
    const same=spatial(s.x,s.z,s.y+1e-4,'air-below');
    const safe=(same?Math.max(same.y,same.water??same.y):DATUM.foundation)+3.15;
    targetY=Math.max(Math.min(s.y,safe),targetY);
    if(targetY<below-.001){nextX=s.x;nextZ=s.z;vx=vz=s.v=0;}
   }
   // Never retain speed on the other side of a solid clearance limit.
   if(Math.abs(targetY-natural)>1e-8)liftV=0;
   baseY=targetY;
   const bow=Math.max(0,vx*Math.sin(s.yaw)+vz*Math.cos(s.yaw));
   beat=wings.step(dt,{vertical:liftV,bow,pressure:powered,margin:Math.min(targetY-below,roof-targetY)});
   // A stroke is subordinate to every pre-existing obstacle guard.
   // Always validate the mean path before considering the tiny ripple.
   pulse=beat.strokeY;targetY+=pulse;
  }
  // A lower crown can also be approached sideways. The capsule should
  // not fit the next roof only because the XZ radius is smaller than the
  // mast. A reloaded hull already too high can still descend away.
  const roofEdge=freeAir&&baseY>roof+.001&&
    (baseY>s.y+.001||Math.hypot(nextX-s.x,nextZ-s.z)>1e-5);
  const airY=baseY??targetY;
  const airSweep=needsSweep&&flying&&Math.abs(dx)+Math.abs(dz)>1e-8;
  const sweptClear=y=>criticalPath(nextX-s.x,nextZ-s.z,y-s.y,.12,t=>
   airClear(s.x+(nextX-s.x)*t,s.y+(y-s.y)*t,s.z+(nextZ-s.z)*t));
  let blockMean=flying&&(roofEdge||!(airSweep?sweptClear(airY):airClear(nextX,airY,nextZ)));
  // A horizontal obstruction must not cancel a physically clear vertical escape.
  if(blockMean&&freeAir&&rise>0&&airY>s.y&&airClear(s.x,airY,s.z)&&airClear(s.x,targetY,s.z)){
   nextX=s.x;nextZ=s.z;vx=vz=s.v=0;blockMean=false;
  }
  if(!blockMean&&pulse&&!(airSweep?sweptClear(targetY):airClear(nextX,targetY,nextZ))){
   targetY=baseY;pulse=0;
  }
  if(blockMean){
   helm?.airSweep?.reset();
   vx=vz=s.v=s.vy=liftV=0;
   if(s.mode==='arrive')rejectLanding(notice('obstacle'));
   else if(s.mode==='depart'){s.mode='air';s.goal=null;s.launchAge=null;s.phase=0;}
   else{
    s.error='前方飛行淨空不足';
    // Keep the prior offset until the next safe step; the view does not
    // jump to a new height merely because the hull met an obstacle.
    if(beat)s.flightResponse={...beat,strokeY};
   }
   return frozen(s);
  }
  if(treeStop&&Math.hypot(nextX-treeStop.x,nextZ-treeStop.z)>.38)treeStop=null;
  if(s.error&&(launch||freeSea&&s.v>.6)&&s.error===notice('shoreRock'))landingNotice=0;
  const dd=Math.hypot(nextX-s.x,nextZ-s.z);s.m+=dd;s.x=nextX;s.z=nextZ;
  s.vy=(targetY-s.y)/dt;s.y=targetY;if(clock>=landingNotice)s.error='';
  if(beat){strokeY=pulse;s.flightResponse={...beat,strokeY};}
  if(launch){
   s.launchAge=launch.t;s.phase=launch.t/LAUNCH_TIME;
   if(s.phase===1){s.mode='air';s.vy=0;s.goal=null}
  }
  if(touchdown?.profile==='cave'&&s.y<=SHAFT.rim)s.profile='cave';
  if(touchdown&&Math.abs(s.y-touchdown.y)<1e-6){
   s.profile=touchdown.profile;s.mode=touchdown.mode;s.goal=null;s.vy=0;delete s.flightResponse;
  }
  if(!flying&&!launch){
   if(manual&&s.mode==='swim'&&!deposit.wet)shoreCarry=shoreMomentum(vx,vz,s.yaw);
   s.mode=deposit.wet?'swim':'land';
  }
  if(flying&&s.profile==='cave'&&s.y>SHAFT.rim+2&&Math.hypot(s.x-SHAFT.x,s.z-SHAFT.z)<5)s.profile='top';
  return frozen(s);
 }
 // A rendered wing step may find a real branch that the hull cylinder
 // could not see. Its attempted frame was never shown. Keep the previous
 // physical position; return immediate normal steering instead of snapping
 // to a berth or locking the controls behind a warning.
 function keepClear(prior){
  helm?.airSweep?.reset();helm?.seaSweep?.reset();
  Object.assign(s,prior);
  const mode=prior.mode==='depart'&&departAt(prior.launchAge??0).grounded?
    stableSupport(prior.x,prior.z)?.wet?'swim':'land':
    prior.mode==='land'||prior.mode==='swim'?prior.mode:'air';
  Object.assign(s,{mode,goal:null,phase:0,v:0,vy:0,launchAge:null});
  shoreCarry=null;vx=vz=liftV=0;strokeY=prior.flightResponse?.strokeY??0;
  s.error=notice('timber');landingNotice=clock+3.4;return frozen(s);
 }
 function parkable(){return s.mode==='land'&&Math.abs(s.v)<limit.dockSpeed&&Math.abs(s.vy)<.07}
 // Opt-in opening actor still uses the same stance/yaw solver. No command
 // here can translate the centre or move a non-grounded castle.
 function greetTurn(dt,yaw){
  if(!parkable()||!Number.isFinite(yaw))return frozen(s);
  return tick(dt,{travelYaw:yaw,drive:1},true);
 }
 // The outside walker cannot take over the helm if a step strands the ladder.
 // Certify the whole proposed dry step before publishing it to the rig.
 function followStep(dt,command,accept){
  const prior=frozen(s);
  if(s.mode!=='land'||s.profile!=='top')return prior;
  if(command){
   const next=tick(dt,command);
   if(next.mode==='land'&&(!next.error||next.error===prior.error)&&accept(prior,next))return next;
  }
  Object.assign(s,prior,{v:0,vy:0,turnIntent:0});
  vx=vz=yawRate=shiftAge=turnSide=0;reverse=spotPivot=false;shoreCarry=null;
  return command?null:frozen(s);
 }
 return {flight:askFlight,tick,greetTurn,followStep,keepClear,snapshot:()=>frozen(s),parkable,warnDock,acceptDock,
  forestStopped:()=>!!treeStop&&s.mode==='land'&&s.profile==='top'};
}
export function nearestBerth(x,z,distLimit=240){
 return BERTHS.map(s=>({...s,distance:dist(x,z,s.point)})).sort((a,b)=>a.distance-b.distance).find(s=>s.distance<distLimit)??null;
}
