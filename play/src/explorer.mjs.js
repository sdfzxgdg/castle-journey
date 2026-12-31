import {makeFootTraversal} from './ground-traversal.mjs.js';
const bathEdgeSlide=()=>null;
import {viewVector,wrapHeading} from './view-motion.mjs.js';
import {footTravelSpeed} from './native-boost.mjs.js';
import {mountBowDock} from './bow-dock.js';
import {bowApproach} from './bow-trip.js';
import {makeParkedBowFrame} from './rig/parked-bow-frame.mjs.js';
import {makeMiniSession} from './rig/mini-session.mjs.js';
import {newPilot,levelSupport} from './pilot.mjs.js';
import {castleFollow} from './castle-follow.mjs.js';
import {createCastleActor,mountCastlePose} from './rig/castle-pose.mjs.js';
// Audited natural Wind-east shoulder. The rest of the world keeps its prior
// parked-gangway behavior; this lease is only for the measured ground corridor.
const slopePark=s=>s.profile==='top'&&s.x>=205.35&&s.x<=207.15&&s.z>=10117.65&&s.z<=10119.65;
const slopeExterior=(x,z)=>x>=198&&x<=214.5&&z>=10110.85&&z<=10126.65;
const flatBowCut=Math.cos(Math.PI/120);
export function mountExplorer(T,scene,{initial,collision=()=>false,support=levelSupport,dryFootSupport=support,driveSupport=support,walkSupport=support,footMove:passage=null,mini=null,flightTimber,dryBowExterior=null,groundTrunks=null,dockNow=()=>performance.now()}={}){
 const setup=(initial,resumeDrive=false)=>newPilot({initial,resumeDrive,world:driveSupport,raw:support,language:mini?.language,groundTrunks,collide:(x,y,z,r)=>collision(x,y,z,r,11.7)});
 let trip=null,foot=null,pilot=setup(initial,true),fixedYaw=0,last=null,miniStage='stowed',bowPending=null,greet=null,greetUsed=false;
 // A portal excursion borrows the outdoor walker without touching the
 // mother castle drive or the gangway. Only a verified landing can start one.
 let throughDoor=false
 function crossDoor(q){
  if(throughDoor||session?.active||foot||trip||greet||dock.stage!=='closed'||!pilot.parkable()||pilot.snapshot().profile!=='top')return false
  if(!q||![q.x,q.y,q.z,q.yaw].every(Number.isFinite))return false
  const terrain=walkSupport(q.x,q.z,q.y+.09,'top')
  if(!terrain||terrain.water!=null||Math.abs(terrain.y-q.y)>.2||collision(q.x,terrain.y,q.z,.3,1.74))return false
  cancelDryBow();walker.reset();clearFootDrive()
  foot={x:q.x,z:q.z,y:terrain.y,view:q.yaw};throughDoor=true;return true
 }
 function backThroughDoor(){
  if(!throughDoor||!foot||trip||walker.airborne)return false
  throughDoor=false;foot=null;walker.reset();clearFootDrive();return true
 }
 const bowWait=.45;
 const cancelDryBow=()=>{bowPending=null;};
 function stillDry(s){
  if(!retained||s.mode!=='land'||s.profile!=='top'||!pilot.parkable()||
   !dryBowExterior(s.x,s.y,s.z)||pose.diag.support!==4||!pose.diag.feet.every(f=>f.valid&&f.planted))return false;
  const q=walkSupport(s.x,s.z,s.y+.09,'top');
  return q?.kind==='ground'&&q.water===null&&Math.abs(q.y-s.y)<.002;
 }
 const walker=makeFootTraversal({walkSupport,collision,passage});
 // Both exits use this solver, including the compact hatch's local debris,
 // ladder and chassis guards. No new action is sent to the parked pilot.
 let manualStep=false,walkingDt=0,hop=false,footTick=0,lastFootTick=-2,vx=0,vz=0;
 const clearFootDrive=()=>{vx=vz=0;};
 const footMove=(f,dx,dz,yaw,guard)=>{
  const dt=walkingDt,profile=pilot.snapshot().profile;
  const nativeJump=hop||walker.airborne;
  if(dt>0){
   if(lastFootTick!==footTick-1)clearFootDrive();
   lastFootTick=footTick;
   if(!nativeJump||manualStep){
    // Ease world-horizontal intent, not vertical ground/contact or the camera.
    // Existing Big and Mini exterior walkers both pass through this boundary.
    const tx=dx/dt,tz=dz/dt,x=vx,z=vz,ax=tx-x,az=tz-z;
    const speed=Math.hypot(x,z),delta=Math.hypot(ax,az);
    const slowing=Math.hypot(tx,tz)<speed-1e-7||tx*x+tz*z<0;
    // Direct walking has quicker braking. On a jump, carry momentum
    // and allow only modest mid-air corrections. Assisted paths retain their timing.
    const rate=manualStep?(nativeJump?2.9:slowing?22:13.2):(slowing?(speed>2.4?13:10.5):8.4);
    const t=Math.min(dt,delta/rate),u=delta?rate*t/delta:0;
    vx=x+ax*u;vz=z+az*u;
    dx=(x+vx)*t*.5+tx*(dt-t);
    dz=(z+vz)*t*.5+tz*(dt-t);
   }
  }
  const slide=profile==='top'&&!nativeJump&&bathEdgeSlide(f,dx,dz,(x,z)=>walkSupport(x,z,f.y+.09,profile));
  const result=walker.move(f,slide?slide[0]:dx,slide?slide[1]:dz,yaw,dt,hop,profile,guard);
  if(dt>0){
   const ax=result.foot.x-f.x,az=result.foot.z-f.z;
   if(result.footRebase||result.handoff)clearFootDrive();
   else if(nativeJump){vx=ax/dt;vz=az/dt;}
   else if(Math.hypot(ax-dx,az-dz)>1e-6){
    // Never bank pressure against a closed wall or water; retain only
    // the supported tangent of an actual slide, never an attempted step.
    const d=Math.hypot(ax,az);
    const k=d>1e-7?Math.min(d/dt,Math.max(0,(vx*ax+vz*az)/d))/d:0;
    vx=ax*k;vz=az*k;
   }
  }
  return result;
 };
 const solid=(x,z,level=foot?.y)=>{
  const p=pilot.snapshot(),q=walkSupport(x,z,(level??p.y)+.09,p.profile);
  return q&&q.water===null&&!collision(x,q.y,z,.30,1.74)?q.y:null
 };
 const project=(u,w,v)=>{const p=pilot.snapshot(),c=Math.cos(p.yaw),s=Math.sin(p.yaw);return {x:p.x+c*u+s*v,y:p.y+w,z:p.z-s*u+c*v,datum:p.y}};
 const actor=createCastleActor(T);
 const retained=dryBowExterior&&makeParkedBowFrame(T,actor,{floor:walkSupport,collision,outdoor:dryBowExterior,
  slopeOutdoor:(x,y,z)=>dryBowExterior(x,y,z,'outside'),
  slopeSurface:(x,y,z)=>slopeExterior(x,z)||dryBowExterior(x,y,z,'surface'),
  slopeMesh:(x,y,z)=>dryBowExterior(x,y,z,'mesh')});
 const dock=mountBowDock(T,{
  stationary:()=>pilot.parkable(),
  groundAt:(x,z)=>{
   const p=project(x,0,z),y=solid(p.x,p.z);
   return y===null?NaN:y-p.datum;
  },
  blockAt:(x,z,base,over)=>{
   const p=project(x,base,z);return collision(p.x,p.y,p.z,.30,over-base);
  },
  standable:solid,retained,
 },actor);
 const pose=mountCastlePose(T,actor,{support,dryFootSupport,runSpeed:5.8,flightTimber});
 const follow=castleFollow({support:driveSupport,walkSupport,collision,groundTrunks});
 const following=()=>follow.enabled;
 const followHint=()=>follow.hint(dock.stage==='closed');
 const stopFollowing=()=>follow.reset();
 function toggleFollow(){
  if(following()){stopFollowing();return '城堡留在原地　·　靠近梯口就會放梯';}
  const s=pilot.snapshot();
  if(throughDoor||session?.active||!foot||trip||greet||dock.occupancy!=='outside'||
    s.mode!=='land'||s.profile!=='top'||walker.airborne)return '從大城堡下梯到地面後，再按 Z。';
  follow.start();
  return followHint();
 }
 function takeDryBow(reject=null){
  const s=pilot.snapshot();
  if(!pilot.parkable())return false;
  let fit;const actualFit=()=>fit??=dock.permit();
  const refuse=()=>{const q=actualFit();if(!q.ok)reject?.(q.reason);return false;};
  const supported=pose.diag.support===4&&pose.diag.feet.every(f=>f.valid&&f.planted);
  const tilted=Math.cos(actor.rig.model.rotation.x)*Math.cos(actor.rig.model.rotation.z)<flatBowCut;
  // Keep established level/scene/deck routes; on a previously rejected dry
  // landing, fit the original physical ladder in this hull's true attitude.
  const checkedSlope=retained&&s.mode==='land'&&s.profile==='top'&&tilted&&
   (slopePark(s)||(!actualFit().ok&&dryBowExterior(s.x,s.y,s.z,'surface')));
  if(checkedSlope){
   // Do NOT fall back to the upright stock pose if the real parked
   // frame cannot safely open. G must not move or lift these feet.
   if(!supported||!retained.capture(true)||!dock.retainable()){retained.clear();return refuse();}
  }else{
   if(!actualFit().ok)return refuse();
   if(retained&&s.profile==='top'&&dryBowExterior(s.x,s.y,s.z)&&supported&&
      retained.capture()&&!dock.retainable())retained.clear();
  }
  if(!pose.releaseForDock(!!retained?.active)){retained?.clear();return false;}
  retained?.restore();
  return true;
 }
 function releaseDryBow(boarded){
  const hold=!!retained?.active;
  retained?.clear();
  if(!pose.resumeFromDock(hold))return false;
  // The closed-door event and E can share a frame. Reacquire a real
  // grounded pose before exposing the controls, with no simulated time
  // advance. Retained stairs already carry their own supported pose.
  if(boarded&&!hold)pose.update(0,boarded);
  return true;
 }
 const align=s=>{dock.object.position.set(s.x,s.y,s.z);dock.object.rotation.set(0,s.yaw,0);dock.object.updateMatrixWorld(true);};
 align(pilot.snapshot());pose.update(1/60,pilot.snapshot());
 actor.rig.model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 scene.add(dock.object);
 const session=mini&&makeMiniSession({
  mount:(terrain,s)=>mini.mount(T,actor,terrain,s),support,driveSupport,collision,assemblyCollision:mini.assemblyCollision,footMove,permit:mini.permit,language:mini.language,
  park:()=>pose.releaseForDock(),moveStock:s=>{
   // A remote recall changes the stock frame, never the occupied chassis.
   const model=dock.rig.model
   model.updateWorldMatrix(true,false)
   const world=model.matrixWorld.clone()
   align(s)
   model.matrix.copy(model.parent.matrixWorld).invert().multiply(world)
   model.matrix.decompose(model.position,model.quaternion,model.scale)
   model.updateMatrixWorld(true)
  },
  rebase:s=>{pilot=setup(s,true);align(pilot.snapshot());},
  restore:()=>{if(!pose.resumeFromDock())throw Error('重組後未正確對接大堡駕駛');pose.update(1/60,pilot.snapshot());}
 });
 function walkFrame(s,dt,input){
  const vi=Number.isFinite(input.footYaw)?input.footYaw:foot.view;
  const d=viewVector(vi,input.drive,input.strafe),span=footTravelSpeed(input.boost)*dt;
  const nx=foot.x+span*d.x,nz=foot.z+span*d.z;
  const exit=dock.rest!=='ready'&&dock.crossingExit()
  const body=dock.stage==='closed'&&dock.occupancy==='outside';
  const guard=body?(x,y,z)=>Math.hypot(x-s.x,z-s.z)>=6.65:exit?(x,y,z)=>{
   const dx=x-s.x,dz=z-s.z,c=Math.cos(s.yaw),q=Math.sin(s.yaw)
   return Math.abs(c*dx-q*dz)>1.63||dx*q+dz*c>6.32||dx*q+dz*c<1.2
  }:null
  const result=footMove(foot,nx-foot.x,nz-foot.z,vi,guard);
  foot=result.foot;
  return {s,foot:{...foot},...walker.view(),eye:new T.Vector3(foot.x,walker.eyeY+1.585,foot.z),
   yaw:foot.view,stage:'foot',last:result.last,footRebase:result.footRebase};
 }
 function followFrame(dt,input){
  const prior=pilot.snapshot(),out=walkFrame(prior,dt,input);
  if(dt<=0)return out;
  const s=follow.step(pilot,prior,foot,dt);
  align(s);pose.update(dt,s,input.windAt?.(s));
  // Keep the walker outside throughout braking and the new ground fit.
  // Do not let a closed *mechanism* grant the player cockpit controls.
  if(!following()&&pilot.parkable()&&pose.diag.support===4&&
     pose.diag.feet.every(f=>f.valid&&f.planted)&&takeDryBow()){
   if(!dock.parkOutside())releaseDryBow();
  }
  return {...out,s};
 }
 function openingGreeting(dt,input){
  let s=pilot.snapshot();
  const v=walkFrame(s,dt,input);
  if(dt<=0)return v;
  const range=Math.hypot(foot.x-s.x,foot.z-s.z);
  // Keep the slow first glimpse the same. A runner needs more lead
  // before she reaches the planted turn exclusion and the real ramp.
  const sprint=!!input.boost&&Math.hypot(input.drive??0,input.strafe??0)>.25;
  const trigger=sprint?32:23,outer=Math.max(greet.outer,trigger+3);
  const clear=range<=outer&&!collision(s.x,s.y,s.z,9.65,11.7);
  const turnOK=clear&&range>=10.45;
  if(range>outer&&greet.phase==='turn'){greet.target=null;greet.outer=26;}
  if(turnOK&&(greet.target!==null||range<=trigger)){
   greet.target??=Math.atan2(foot.x-s.x,foot.z-s.z);
   greet.outer=outer;greet.phase='turn';greet.rest=.36;
  }
  const lined=greet.target!==null&&Math.abs(wrapHeading(greet.target-s.yaw))<=.043;
  // A planted hull may finish settling without rotating. 6.60 m is
  // beyond the diagonal of the protected jaw (1.8 m × 6.15 m).
  const settle=clear&&range>=6.60&&lined;
  if(settle){
   s=pilot.tick(dt,{});align(s);pose.update(dt,s,input.windAt?.(s));
   if(pose.diag.support===4&&pose.diag.feet.every(f=>f.valid&&f.planted)){
    greet.stable+=dt;
    if(greet.stable>=.17&&openDryBow()){greet.phase='opening';greetUsed=true;}
   }else greet.stable=0;
  }else{
   greet.stable=0;
   if(turnOK&&greet.target!==null&&!lined){
    s=pilot.greetTurn(dt,greet.target);align(s);
    pose.update(dt,s,input.windAt?.(s));
   }
  }
  if(!settle&&(!turnOK||greet.target===null)&&greet.rest>0){
   greet.rest=Math.max(0,greet.rest-dt);
   s=pilot.tick(dt,{});align(s);pose.update(dt,s,input.windAt?.(s));
  }
  return {...v,s};
 }
 function introWait(){
  if(!greet||!foot||trip||dock.crossingExit())return null;
  const s=pilot.snapshot(),range=Math.hypot(foot.x-s.x,foot.z-s.z);
  if(range>12.1||(greet.target===null&&range>=10.45))return null;
  const retreat=range<10.45&&dock.stage==='closed'||range<6.60;
  if(!retreat)return {point:[foot.x,foot.y,foot.z],noBearing:true,retreat:false};
  // Suggest a real dry standing point behind the player, not a fictitious
  // E prompt on the closed jaw. Walking and all blockers keep authority.
  const away=Math.atan2(foot.x-s.x,foot.z-s.z),R=11.64;
  for(const fan of [0,.14,-.14,.26,-.26]){
   const a=away+fan,x=s.x+Math.sin(a)*R,z=s.z+Math.cos(a)*R,y=solid(x,z);
   if(!Number.isFinite(y)||Math.abs(y-foot.y)>.72)continue;
   let clear=true;
   const checks=Math.max(1,Math.ceil(Math.hypot(x-foot.x,z-foot.z)/.31));
   for(let i=1;i<=checks;i++){
    const v=i/checks,h=solid(foot.x+(x-foot.x)*v,foot.z+(z-foot.z)*v);
    if(!Number.isFinite(h)||Math.abs(h-foot.y)>.78){clear=false;break;}
   }
   if(clear)return {point:[x,y,z],metres:Math.hypot(x-foot.x,z-foot.z),retreat:true};
  }
  return {point:[foot.x,foot.y,foot.z],noBearing:true,retreat:true};
 }
 function introGoal(){
  if(!greet)return null;
  const live=dock.crossingExit();if(live)return live;
  const s=pilot.snapshot(),yaw=greet.target;
  return yaw===null?new T.Vector3(1494,s.y,6530):new T.Vector3(s.x+Math.sin(yaw)*5.537,s.y,s.z+Math.cos(yaw)*5.537);
 }
 function update(dt,input={}){
  last=null;manualStep=input.manualStep===true;walkingDt=dt;hop=!!input.hop;if(dt>0)footTick++;
  if(throughDoor)return walkFrame(pilot.snapshot(),dt,input)
  if(bowPending&&(input.drive||input.strafe||input.turn||input.rise||input.hop||input.stop))cancelDryBow();
  if(session?.active){
   const s=session.tick(dt,input),h=session.hatch,stage=h?.stage??'stowed';
   if(stage==='foot'&&miniStage!=='foot')last='outside';
   if(stage==='stowed'&&miniStage!=='stowed')last='closed';
   miniStage=stage;
   const q=h?.foot,eye=h?.eye;
   if(h?.locked&&eye){
    const f=q&&{x:q[0],y:q[1],z:q[2],view:eye.yaw};
    const y=f&&walker.eyeY!==null?walker.eyeY+1.585:eye.y;
    return {s,foot:f,...walker.view(),eye:new T.Vector3(eye.x,y,eye.z),yaw:eye.yaw,stage:f?'foot':'crossing',miniStep:h.fall,last:h.last??last,footRebase:h.footRebase??null,miniHatch:h};
   }
   return {s,foot:null,eye:null,stage:'closed',last,miniHatch:h};
  }
  if(dock.stage==='closed'){
   if(greet&&foot&&!trip)return openingGreeting(dt,input);
   if(foot&&dock.occupancy==='outside')return followFrame(dt,input);
   const before=flightTimber?pilot.snapshot():null;
   let s=Number.isFinite(input.departHeading)?pilot.greetTurn(dt,input.departHeading):pilot.tick(dt,input);
   const preceding=pose.captureWingStep(s);align(s);
   const shape=pose.update(dt,s,input.windAt?.(s),preceding);
   if(shape.timberBlocked){s=pilot.keepClear(before);align(s);}
   session?.retireWaterNotice(s);
   if(dt>0&&bowPending){
    const b=bowPending;
    b.age+=dt;
    const same=s.x===b.x&&s.y===b.y&&s.z===b.z&&s.yaw===b.yaw;
    if(!same||!stillDry(s))cancelDryBow();
    else if(b.age>bowWait+1e-7||dockNow()>b.until){
     // A stalled/hidden frame can't play a late action. The original G
     // remains available, without moving the player in a stale context.
     cancelDryBow();
    }else if(pose.dryFoldRemaining<=1e-7){
     cancelDryBow();
     // Same already legal stand, after its original animation. This
     // requests normal live revalidation (old permit, retained sweep and
     // collision); if retention isn't safe it takes the original route.
     if(openDryBow())return {s:pilot.snapshot(),foot:null,eye:dock.entryEye(),yaw:fixedYaw,
        stage:dock.stage,last:'dryBowStarted',openingFraction:dock.openingFraction};
    }
   }
   return {s,foot:null,eye:null,stage:'closed',last};
  }
  const s=pilot.snapshot();
  // A walking player keeps control near the moving mechanism. Yield the
  // authored jaw/ladder stroke rather than move a joint through her.
  let footInLadder=false;
  if(greet?.phase==='opening'&&foot){
   const dx=foot.x-s.x,dz=foot.z-s.z,c=Math.cos(s.yaw),q=Math.sin(s.yaw);
   footInLadder=Math.abs(c*dx-q*dz)<1.8&&dx*q+dz*c>1.45&&dx*q+dz*c<6.15;
  }
  const cue=dock.step(footInLadder?0:dt);
  if(cue==='opened'&&greet&&foot&&!trip){if(!dock.resumeOutside())throw Error('intro parked bow rejected outside transfer');greet.phase='ready';return walkFrame(s,dt,input);}
  if(cue==='opened'){trip=dock.trip(true);if(!trip)throw Error('下梯未建立有效路線');fixedYaw=trip.yaw;last='begundown'}
  if(cue==='closed'){if(!releaseDryBow(s))throw Error('梯未卸交給駕駛');foot=null;greet=null;return {s,foot:null,eye:null,stage:'closed',last:'closed'}}
  if(trip){
   const q=trip.advance(dt),eye=new T.Vector3(q.eyeX,q.eyeY,q.eyeZ);
   if(q.done){
    if(trip.down){foot={x:q.x,y:q.y,z:q.z,view:fixedYaw};last='outside'}
    else{foot=null;dock.close();last='boarded'}
    trip=null;
   }
   return {s,foot,eye,stage:'crossing',yaw:fixedYaw,last,passage:q,descent:q.descending?q:null};
  }
  if(foot){
   const out=walkFrame(s,dt,input)
   const x=foot.x-s.x,z=foot.z-s.z,c=Math.cos(s.yaw),q=Math.sin(s.yaw)
   const clear=Math.abs(c*x-q*z)>1.85||x*q+z*c>6.46||x*q+z*c<1.05
   if(dock.outside(dt,foot,clear,following()&&Math.hypot(x,z)>=6.65)){
    if(!releaseDryBow())throw Error('收妥外梯後未能恢復地面步態');
    pose.update(dt,s,input.windAt?.(s));
   }
   return out
  }
  return {s,foot:null,eye:dock.entryEye(),yaw:fixedYaw,stage:dock.stage,last,openingFraction:dock.openingFraction};
 }
 function leave(){
  if(throughDoor||foot)return false
  if(session?.active)return session.leave();
  if(dock.stage!=='closed')return false;
  session?.clearParkNotice();
  if(bowPending)return true; // Repeated G/tap must not extend or duplicate this request.
  const s=pilot.snapshot(),fold=pose.dryFoldRemaining;
  if(fold>1e-7&&fold<=bowWait&&stillDry(s)&&dock.permit().ok){
   const {x,y,z,yaw}=s;bowPending={x,y,z,yaw,age:0,until:dockNow()+bowWait*1000};
   return true;
  }
  return openDryBow();
 }
 function openDryBow(){
  let reason='';
  if(!takeDryBow(q=>reason=q)){pilot.warnDock(reason);return false;}
  if(!dock.open()){releaseDryBow();pilot.warnDock();return false;}
  pilot.acceptDock();
  // The previous climb looked inward. Establish the outward bearing NOW,
  // not several seconds later when the ladder reaches its final node.
  fixedYaw=pilot.snapshot().yaw;return true;
 }
 // Presentation may read the same physical eligibility without starting
 // the climb. This is only for the fresh opening greeting.
 function introBoardReady(){return !!(greet&&foot&&!trip&&!walker.airborne&&dock.canBoardAt(foot));}
 function board(){
  if(throughDoor||following())return false
  cancelDryBow();
  if(walker.airborne)return false;
  if(session?.active){const ok=session.board();if(ok){walker.reset();clearFootDrive();}return ok;}
  if(!foot||trip)return false;
  trip=dock.trip(false,foot);
  if(trip){walker.reset();clearFootDrive();fixedYaw=trip.yaw;}
  return !!trip;
 }
 function beginOnFoot({x,z,yaw=0,greeting=false}){
  cancelDryBow();
  const s=pilot.snapshot(),height=solid(x,z);
  if(session?.active||foot||!Number.isFinite(height)||Math.hypot(x-s.x,z-s.z)>220||dock.stage!=='closed')return false;
  if(greeting){
   if(greetUsed||!pilot.parkable()||s.profile!=='top'||Math.hypot(s.x-1500,s.z-6530)>.01)return false;
   foot={x,y:height,z,view:yaw};fixedYaw=yaw;greet={phase:'waiting',target:null,stable:0,rest:0,outer:26};return true;
  }
  return startOutside({x,y:height,z,view:yaw});
 }
 function startOutside(point){
  if(!takeDryBow())return false;
  if(!dock.restoreOpen()){releaseDryBow();return false;}
  if(!dock.resumeOutside())throw Error('cannot initialize exterior sequence');
  foot=point;fixedYaw=point.view;return true;
 }
 // A saved walk may extend beyond the preview's 220 m start radius.
 // Certify both ends before borrowing the pose or changing occupancy.
 function supportedWalk82(q){
  const s=pilot.snapshot();
  if(!q||![q.x,q.y,q.z,q.yaw].every(Number.isFinite)||Math.abs(q.yaw)>1e7||
     q.x<0||q.x>11200||q.z<0||q.z>7800||!pilot.parkable()||
     throughDoor||session?.active||trip||greet||following()||walker.airborne||bowPending)return null;
  // The outdoor ring is a real, contiguous walking deck. Never resume
  // on another tier, in an interior, or with a foot over the open edge.
  const {x,z}=q,ring=s.profile==='sky'&&Math.abs(s.y-810)<.05;
  if(ring){
   if(Math.hypot(x-s.x,z-s.z)>180||Math.abs(q.y-s.y)>.05)return null;
   for(const [u,w] of [[-.32,0],[.32,0],[0,-.32],[0,.32]]){
    const edge=walkSupport(x+u,z+w,q.y+.09,'sky');
    if(edge?.kind!=='sky-stone'||Math.abs(edge.y-s.y)>.05)return null;
   }
  }else if(s.profile!=='top')return null;
  const at=walkSupport(x,z,q.y+.09,s.profile);
  if(at?.kind!==(ring?'sky-stone':'ground')||at.water!==null||!Number.isFinite(at.y)||
     Math.abs(at.y-q.y)>.05||collision(x,at.y,z,.30,1.74))return null;
  const fit=dock.permit();
  if(!fit.ok)return null;
  // Inside the hull guard only the actual supported boarding apron is safe.
  // Predict the last ladder node exactly as rig/model does, without opening.
  const p=project(0,fit.adaptive?fit.landingY:fit.goal-.067,fit.adaptive?fit.landingZ:fit.contactZ+.069);
  const tip=new T.Vector3(p.x,p.y,p.z);
  const near=Math.hypot(x-s.x,z-s.z)<6.65;
  if(bowApproach(!near,new T.Vector3(x,at.y,z),tip,solid)===null)return null;
  return {x,y:at.y,z,view:q.yaw};
 }
 function canRestoreWalk82(q){return !!supportedWalk82(q);}
 function restoreWalk82(q){
  if(foot||dock.stage!=='closed'||dock.occupancy!=='onboard')return false;
  const point=supportedWalk82(q);
  return !!point&&startOutside(point);
 }
 function splitCastle(){
  cancelDryBow();
  if(!session||dock.stage!=='closed'||foot||session.hatch?.locked)return false;
  if(session.active)return session.join();
  pilot.acceptDock();return session.activate(pilot.snapshot());
 }
 function flight(){
  cancelDryBow();
  const ok=!foot&&!session?.active&&dock.stage==='closed'&&pilot.flight();
  if(ok)session?.clearParkNotice();
  return ok;
 }
 function relocate(state){cancelDryBow();if(foot||session?.active||dock.stage!=='closed')return false;pilot=setup(state);align(pilot.snapshot());pose.update(1/60,pilot.snapshot());return true}
 function shiftCarrier(state){pilot=setup(state,true);align(pilot.snapshot())}
 function disembark(q,yaw){
  if(![q?.x,q?.z,yaw].every(Number.isFinite)||q.y!=null&&!Number.isFinite(q.y)||trip||greet||walker.airborne)return false;
  if(session?.active){
   if(session.hatch?.stage!=='foot')return false;
   const s=session.snapshot(),ground=walkSupport(q.x,q.z,(q.y??s.y)+.09,s.profile);
   if(!ground||ground.water!==null||!Number.isFinite(ground.y)||
     collision(q.x,ground.y,q.z,.30,1.74)||!session.disembark({x:q.x,y:ground.y,z:q.z},yaw))return false;
   walker.reset();clearFootDrive();return true;
  }
  if(!foot)return false;
  const y=solid(q.x,q.z,q.rail128?q.y:undefined);
  if(!Number.isFinite(y))return false;
  stopFollowing();foot={x:q.x,y,z:q.z,view:yaw};walker.reset();clearFootDrive();return true;
 }
 return {canRestoreWalk82,restoreWalk82,toggleFollow,following,stopFollowing,followHint,crossDoor,backThroughDoor,disembark,dock,pose,update,leave,board,flight,relocate,shiftCarrier,beginOnFoot,introGoal,introWait,introBoardReady,splitCastle,cancelDryBow,clearFootDrive,get dryBowPending(){return !!bowPending;},snapshot:()=>session?.snapshot()??pilot.snapshot(),get forestStopped(){return pilot.forestStopped()},get miniAudioFrame(){return session?.audioFrame??null},get miniStatus(){return session?.reason??''},get miniRecallGuide(){return session?.recallGuide??null},get miniHatch(){return session?.hatch??null},get footAirborne(){return walker.airborne},get onFoot(){return !!(foot||session?.hatch?.foot)}};
}
