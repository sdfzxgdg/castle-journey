import {kneel,restCycle} from './rig/resting.mjs.js'
import {createModel,entryPermit} from './rig/model.mjs.js';
import {fitRudder} from './rig/rudder.mjs.js';
import {mountSealAsset} from './rig/seal-asset.mjs.js';
import {mountDrySeal} from './rig/dry-seal.mjs.js';
import {makeLadderRoute} from './rig/ladder-space.mjs.js';
import {eyeLocal,hallStation} from './rig/profile.mjs.js';
import {bowApproach,bowTrip} from './bow-trip.js';

export const fingerprint='v55-bow-97d546f7';
// Interactive rig owns local poses only; world and input own placement.
export function mountBowDock(T,{groundAt,blockAt,standable,stationary,retained=null},actor=null){
 const outer=actor??createModel(T),object=outer.group,{rig}=outer;
 const plan={landed:true,groundAt,blockAt};
 const retainedPlan=retained&&{landed:true,groundAt:retained.groundAt,blockAt:retained.blockAt};
 // In the strictly static exterior, open() first runs both real swept
 // tests; only then use that stationary ground fit for the actor poses.
 // An active authored/room collider cannot use this branch.
 const retainedPose=retained&&{landed:true,groundAt:retained.groundAt};
 const gradedPlan=retained&&{...retainedPlan,seatEachPad:true,raisedClearance:retained.raisedClearance};
 const gradedPose=retained&&{...retainedPose,seatEachPad:true,raisedClearance:retained.raisedClearance};
 if(![groundAt,blockAt,standable,stationary].every(f=>typeof f==='function'))throw Error('缺少泊位接地契約');
 object.name='V55 · the sole parked hull';
 rig.yard.removeFromParent();
 rig.rudder??=fitRudder(T,rig);mountSealAsset(T,rig);const seals=mountDrySeal(rig);
 outer.setPose(13,plan);
 let opening=0,mode='closed',route=null,occupancy='onboard',adaptive=null;const parked=new T.Matrix4();
 const fixed=()=>{object.updateWorldMatrix(true,false);return parked.equals(object.matrixWorld)};const hall=new T.Vector3(0,eyeLocal(hallStation),hallStation);
 const entryEye=()=>rig.model.localToWorld(hall.clone());
 const render=t=>{
  if(!retained?.active)return outer.setPose(t,plan);
  const token=retained.slopeToken;
  // The animated meshes use the same certified detent instead of fitting
  // all of its unchanged terrain again in each frame. The dock itself
  // still certifies the real obstacles at entry, final lock and re-entry.
  const checked=token&&slopeCheck?.token===token&&Number.isFinite(slopeCheck.fit.toeAngle)?slopeCheck.fit:undefined;
  return retained.sample(t,token?gradedPose:retainedPose,checked);
 };
 const pose=t=>seals.follow(render(t));
 let slopeCheck=null;
 const permit=()=>retained?.slopeToken?(
  slopeCheck?.token===retained.slopeToken?slopeCheck.fit:{ok:false}
 ):entryPermit(plan);
 function checkSlope(){
  if(!retained?.slopeToken)return false;
  retained.refresh();
  const fit=entryPermit(gradedPlan),last=slopeCheck;
  if(!fit.ok)return false;
  const tipZ=fit.adaptive?fit.landingZ:fit.contactZ+.069;
  const predicted=fit.adaptive?fit.landingY:fit.goal-.067;
  const tipY=retained.groundAt(0,tipZ);
  if(!Number.isFinite(tipY)||Math.abs(tipY-predicted)>.032||!retained.apronFits(tipZ))return false;
  // A lease is only the exact fixed egress. A changed plan cannot move a
  // deployed pad, change tread count, or shift the landing under Sophie.
  if(last?.token===retained.slopeToken&&(
   Math.abs(tipY-last.tipY)>1e-5||
   fit.adaptive!==last.fit.adaptive||fit.foldedToe!==last.fit.foldedToe||
   ['pitch','contactZ','goal','landingY','landingZ','toeAngle'].some(k=>Math.abs((fit[k]??0)-(last.fit[k]??0))>1e-5)||
   fit.foot.some((h,i)=>Math.abs(h-last.fit.foot[i])>1e-5)))return false;
  slopeCheck={token:retained.slopeToken,fit,tipY};
  return true;
 }
 const sameAdaptive=()=>{
  if(!adaptive)return true;
  const q=permit(),e=1e-5;if(!q.adaptive||!q.ok||q.foldedToe!==adaptive.foldedToe||q.toeAngle!==adaptive.toeAngle)return false;
  return ['pitch','contactZ','goal','landingY','landingZ'].every(k=>Math.abs(q[k]-adaptive[k])<=e)&&q.foot.every((h,i)=>Math.abs(h-adaptive.foot[i])<=e);
 };
 const retainable=()=>retained?.active&&(retained.slopeToken?checkSlope():permit().ok&&entryPermit(retainedPlan).ok);
 function open(){
  if(mode!=='closed'||occupancy!=='onboard'||!stationary())return false;
  const fit=permit();
  if(!fit.ok||retained?.active&&!retained.slopeToken&&!retainable())return false;
  adaptive=fit.adaptive?fit:null;
  object.updateWorldMatrix(true,false);parked.copy(object.matrixWorld);
  mode='opening';opening=0;pose(26);return true;
 }
 function step(dt){
  if(mode==='closed')return null;
  if(!fixed())throw Error('泊位鎖梯中禁止移動車身');
  if(mode==='open')return null;
  // Keep original live world obstacle checks even with the static ground
  // lease. Pause on the last safe articulated pose; do not snap the jaw.
  if(!sameAdaptive()||retained?.active&&!permit().ok)return null;
  // Re-time the existing five-and-a-half second joint curve as one
  // coordinated deployment. Keep its clearance check and final pose.
  // Only the unoccupied stroke is faster. Leave 1.6 s on the return
  // for the following traveller (1.56 s behind) to clear the inner hall.
  const sign=mode==='opening'?5.5/1.38:-5.5/1.60;
  const next=Math.max(0,Math.min(5.5,opening+sign*dt));
  if(retained?.slopeToken&&mode==='opening'&&next>=5.5&&!checkSlope())return null;
  opening=next;
  pose((mode==='opening'?26:41-5.5)+ (mode==='opening'?opening:5.5-opening));
  if(mode==='opening'&&opening>=5.5){
   const state=render(31.5),s=seals.follow(state);
   route=s?.sealClearForCrossing?makeLadderRoute(state,rig.model):null;
   if(!route)throw Error('實體梯未確認完全展開');
   mode='open';return 'opened'
  }
  if(mode==='closing'&&opening<=0){
   seals.requireLatched();render(13);mode='closed';route=null;adaptive=null;return 'closed'
  }
  return null
 }
 function close(){if(mode!=='open'||occupancy!=='onboard')return false;mode='closing';return true;}
 const idle=restCycle(),lower=kneel(T,rig)
 let refuge=null
 function outside(dt,person,clear,follow=false){
  if(!person||occupancy!=='outside'||mode!=='open'||!route||!fixed())return
  refuge??=route.world(route.nodes.length-1).clone()
  if(!idle.ready&&idle.phase!=='rest'&&!sameAdaptive())return
  const old=idle.phase
  const standing=idle.tick(dt,Math.hypot(person.x-refuge.x,person.z-refuge.z),clear,u=>{
   opening=5.5*(1-u)
   pose(35.5+5.5*u)
   if(u===1)seals.requireLatched()
   if(!u)pose(31.5)
  },lower,follow)
  if(standing){
   seals.requireLatched();render(13)
   mode='closed';route=adaptive=refuge=null;idle.reset()
   return true
  }
  if(old!==idle.phase&&idle.ready)refuge=null
 }
 const readyToCross=down=>idle.ready&&mode==='open'&&fixed()&&occupancy===(down?'onboard':'outside')&&
   sameAdaptive()&&(!retained?.active||permit().ok);
 function canBoardAt(person){
   if(!person||!readyToCross(false)||!route)return false;
   const start=new T.Vector3(person.x,person.y,person.z),landing=route.world(route.nodes.length-1);
   return bowApproach(false,start,landing,standable)!==null;
 }
 function trip(down,person){
   if(!readyToCross(down)||!down&&retained?.slopeToken&&!checkSlope())return null;
   const crossing=bowTrip(T,rig.model,route,{down,person:person?new T.Vector3(person.x,person.y,person.z):null,validFloor:standable,graded:!!retained?.slopeToken});
   if(!crossing)return null;
   refuge=null;idle.reset();occupancy='crossing';
   return {...crossing,advance(dt){
    const p=crossing.advance(dt);
    if(p.done)occupancy=down?'outside':'onboard';
    return p
   }}
 }
 function restoreOpen(){
   if(!open())return false;
   return step(5.5)==='opened'
 }
 function resumeOutside(){
   if(mode!=='open'||occupancy!=='onboard'||!fixed())return false;
   occupancy='outside';return true
 }
 // Refit the gangway on the new ground without showing an open pose.
 // Keep its actual landing as the wake-up reference during kneeling.
 function parkOutside(){
   if(mode!=='closed'||occupancy!=='outside'||!stationary())return false;
   const fit=permit();
   if(!fit.ok||retained?.active&&!retainable())return false;
   // Measure from the real joints in their deployed pose and immediately
   // latch them again. Occupancy stays outside, including on a failed fit.
   const state=render(31.5),gate=seals.follow(state);
   const path=gate?.sealClearForCrossing?makeLadderRoute(state,rig.model):null;
   const tip=path?.world(path.nodes.length-1).clone();
   pose(41);seals.requireLatched();
   if(!path)return false;
   object.updateWorldMatrix(true,false);parked.copy(object.matrixWorld);
   adaptive=fit.adaptive?fit:null;mode='open';route=path;refuge=tip;
   idle.parked();opening=0;
   return true
 }
 const tip=()=>route?.world(route.nodes.length-1).toArray()??null;
 const crossingExit=()=>refuge?.clone()??(route?route.world(route.nodes.length-1):null);
 return {object,rig,plan,outside,parkOutside,get rest(){return idle.phase},get bend(){return idle.bend},open,close,step,restoreOpen,resumeOutside,crossingExit,entryEye,permit,retainable,trip,canBoardAt,
  // Stock fallback renderer needs feet positions only for contact shadows.
  feet:rig.legs.map(l=>({foot:l.shoe})),gangwayTip:tip,
  get gradedReturn(){return mode==='closing'&&!!retained?.slopeToken;},
  get openingFraction(){return opening/5.5},get stage(){return mode},get occupancy(){return occupancy},get clearance(){return route?.nodes.length??0}
 };
}
