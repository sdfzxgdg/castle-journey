// The host owns every world coordinate and collision. This writer only poses
// existing joints in the V55 actor.rig.model's local frame (+Z bow, metres).
import {createModel} from './model.mjs.js';
import {fitRudder} from './rudder.mjs.js';
import {suspension} from './inertia.mjs.js';
import {makeGroundFeet} from './ground-steps.mjs.js';
import {mountSealAsset} from './seal-asset.mjs.js';
import {clearWingTravel} from '../timber-wings.mjs.js';
import {departAt} from '../launch-motion.mjs.js';
import {fluid,extraFluidWork} from '../fluid-drive.mjs.js';
const {PI,sin,cos,atan,atan2,abs,sqrt,min,max,hypot}=Math,tau=2*PI;
const clamp=(x,lo,hi)=>max(lo,min(hi,x)),sat=x=>clamp(x,0,1);
const ease=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)};
const mix=(a,b,u)=>a+(b-a)*u,mod=x=>x-Math.floor(x);
// Normalize only actual bowwise travel, then scale the thigh/knee
// rotations separately. This is not raw stick or boost position.
const trailGain=1/fluid.airBoost,shinLimit=83*PI/180;
const bodyModes=['land','swim','depart','air','arrive'];
const mounted=new WeakMap();
export const fingerPrint='v55-local-pose-97d546f7/v10-thigh-stays-shin-trails';
export function createCastleActor(T){
 const actor=createModel(T);
 actor.rig.yard.removeFromParent();
 actor.setPose(13);
 actor.rig.rudder??=fitRudder(T,actor.rig);
 actor.rig.rudder.pose({mode:'land',drop:0,rudder:0});
 mountSealAsset(T,actor.rig);
 return actor;
}
export function mountCastlePose(T,actor,{support=()=>null,dryFootSupport=support,runSpeed=5.8,flightTimber}={}){
 if(mounted.has(actor))return mounted.get(actor);
 if(!Number.isFinite(runSpeed)||runSpeed<=3.2)throw Error('bad full-bolt speed');
 const R=actor.rig,{model,legs}=R,V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion();
 actor.rig.yard.removeFromParent();
 actor.setPose(13);
 const rudder=R.rudder??=fitRudder(T,R),seal=mountSealAsset(T,R),inertia=suspension(T,actor);
 rudder.pose({mode:'land',drop:0,rudder:0});
 const e=new T.Euler(),inv=Q(),worldShoe=Q(),qu=Q();
 const ray=V(),axis=V(),start=V(),end=V(),goal=V(),pad=V(),normal=V(),brace=V();
 const xAxis=V(1,0,0),segmentTurn=Q(),bendAxis=V(),chordAxis=V(),thigh=V(),shin=V();
 const data=legs.map(l=>({s:l.s,side:l.z,planted:false,load:0,margin:0,x:0,z:0,valid:false,floorMiss:false}));
 const diag={mode:'land',air:0,wet:0,close:0,spread:0,run:0,tailYaw:0,tailLag:0,feet:data,horse:0,lead:0,cadence:0,support:4,fitMounts:inertia.mounts.length,suspended:false};
 let catchAge=2,catchLoad=0,compression=0,rebound=0
 let prev=null,clock=0,phase=0,accel=0,water=0,suspended=false,foldLeft=0,crossWind=0,brakeDamp=0,wingAngle=0,paddleAngle=0;
 const body={heave:{x:0,v:0},lean:{x:0,v:0},shift:{x:0,v:0},pitch:{x:0,v:0},floatPitch:{x:0,v:0},wingLoad:{x:0,v:0},legSway:{x:0,v:0}};
 // One suspended double-link assembly per actual hip. Separate damping
 // for the heavier fore assembly, not four independent animation clocks.
 const airborneSprings=legs.map(()=>({fore:{x:0,v:0},cross:{x:0,v:0},trail:{x:0,v:0}}));
 const groundFeet=makeGroundFeet(T,legs,support,dryFootSupport);
 const timber=clearWingTravel(T,R.wings,flightTimber,wingBearings);
 const legPhase=legs.map(()=>({u:0,stance:.575}));
 // Exact critically damped response to the current target. Its stored
 // velocity gives compression and recovery without a repeated recoil.
 function settle(state,target,w,dt){
   const y=state.x-target,b=state.v+w*y,k=Math.exp(-w*dt);
   state.x=target+(y+b*dt)*k;state.v=(state.v-w*b*dt)*k;
   return state.x;
 }
 const floor=(x,z,y,layer)=>{const a=support(x,z,y,layer);return a&&Number.isFinite(a.y)?a:null};
 function paddleTarget(l,angle,work,pace,bu){
   const kick=angle+(l.s*l.z>0?0:PI)+(l.z<0?.43:0);
   pad.set(l.s*(2.346+(.235+.039*work)*pace*sin(kick)),.967+(.18+.098*work)*pace*sin(kick),l.a.z-(.51+.28*work)*pace*cos(kick));
   goal.lerp(pad,bu);
   qu.setFromEuler(e.set(.14+(.42+.12*work)*pace*cos(kick),.207*l.s,.081*l.s,'YXZ'));
   worldShoe.slerp(qu,bu);
 }
 const depthAt=(r,s)=>r&&Number.isFinite(r.water)?max(0,r.water-r.y):0;
 function releaseForDock(holdSupport=false){
   if(suspended)return true;
   if(!prev||prev.mode!=='land'||diag.close>.001||abs(prev.v??0)>.082||abs(prev.vy??0)>.073)return false;
   timber?.reset();
   // A retained bow lease captured the mounted solid parts. Keep that
   // topology through the static pose, rather than restore a live-part
   // transform into the merged shell. A nonretained park (including E
   // immediately after reboarding) still normalizes to the stock shell.
   if(!holdSupport){inertia.remove();actor.setPose(13);}
   seal.position.set(0,2.457,0);seal.quaternion.identity();
   rudder.pose({mode:'land',drop:0,rudder:0});
   actor.group.updateMatrixWorld(true);
   suspended=diag.suspended=true;return true;
 }
 function resumeFromDock(holdSupport=false){
   if(!suspended)return true;
   if(abs(R.jaw.rotation.x)>.001||abs(seal.position.y-2.457)>1e-6||
       abs(seal.position.z)>.00001||abs(seal.quaternion.w-1)>1e-6)return false;
   suspended=diag.suspended=false;if(!holdSupport)prev=null;
   return true;
 }
 function link(l,i,bend=l.pole){
   const {ankle,knee,h,L,M,z}=l;
   ray.subVectors(ankle,h);let d=ray.length();
   const hi=L+M-.00005,lo=abs(L-M)+.00006;
   data[i].margin=hi-d;
   if(d<1e-6){ray.copy(l.a).sub(h).normalize();d=lo;ankle.copy(h).addScaledVector(ray,lo)}
   else {ray.multiplyScalar(1/d);if(d<lo||d>hi){d=clamp(d,lo,hi);ankle.copy(h).addScaledVector(ray,d)}}
   axis.copy(bend).addScaledVector(ray,-bend.dot(ray)).normalize();
   const k=(L*L-M*M+d*d)/(2*d);
   knee.copy(h).addScaledVector(ray,k).addScaledVector(axis,sqrt(max(0,L*L-k*k)));
   l.upper.aim(h,knee);l.lower.aim(knee,ankle);l.kneecap.position.copy(knee);l.shoe.position.copy(ankle);
   start.copy(h).lerp(knee,.415);start.z+=.098*z;
   end.copy(knee).lerp(ankle,.755);l.damper.update(start,end);
 }
 function wingBearings(spread,wind,phi,amplitude){
   const flap=sin(phi),stroke=wind*(.043+.957*spread);
   const shoulder=mix(1.495,.155,spread)+flap*(.019*wind+(amplitude-.019)*stroke);
   const tip=mix(-1.483,shoulder-.064+.129*stroke*sin(phi-.69),spread);
   return [shoulder,tip-shoulder];
 }
 function flightHardware({spread,wet,close,wind,pace,turn,phi,paddle,waterWork,amplitude,folds,joints}){
   const stroke=wind*(.043+.957*spread);
   for(const [i,w] of R.wings.entries()){
     const side=w.s,beat=paddle+.079*side;
     const [shoulder,fold]=wingBearings(spread*(1-(folds?.[i]??0)),wind,phi,amplitude);
     if(joints){w.shoulder.rotation.z=joints[i][0];w.fold.rotation.z=joints[i][1];}
     else {w.shoulder.rotation.z+=side*(shoulder-1.495);w.fold.rotation.z=side*fold;}
     w.tail.rotation.z+=side*spread*(-1.39+.17*sin(phi-.674)*stroke);
     w.fin.rotation.set(spread*(-.094+.136*sin(phi-.61))+wet*(-.134-(.035+.024*waterWork)*pace*sin(beat-1.091)),
       wet*(side*(.043+.169*pace)+(.181+.095*waterWork)*pace*sin(beat)+turn*.038),side*spread*(.112+.078*stroke*sin(phi-.54)),'YXZ');
     w.trimLink.update(pad.set(side*3.457,5.47,-2.563),normal.set(side*.779,0,-.521).applyQuaternion(w.tail.quaternion).add(w.tail.position));
     w.link.update(pad.set(side*3.445,3.492,.642),normal.set(side*1.058,0,.622).applyQuaternion(w.shoulder.quaternion).add(w.shoulder.position));
     w.elbow.update(pad.set(side*(abs(w.fold.position.x)-.467),.021,-1.194),normal.set(side*.359,.055,-1.171).applyQuaternion(w.fold.quaternion).add(w.fold.position));
   }
   R.jaw.rotation.x=mix(R.jaw.rotation.x,-.351,close);
   seal.position.set(0,2.457+.721*close,0);seal.quaternion.identity();
   for(const r of R.rams)r.jaw.update(pad.set(r.s*1.734,2.766,2.34),normal.set(r.s*1.672,.117,.461).applyQuaternion(R.jaw.quaternion).add(R.jaw.position));
 }
 function captureWingStep(s){
   if(!timber?.near(s,prev))return null;
   return R.wings.map(w=>({mesh:[w.main.matrixWorld.clone(),w.tip.matrixWorld.clone()],joints:[w.shoulder.rotation.z,w.fold.rotation.z]}));
 }
 function update(dt,s,worldWind=null,from=null){
   if(suspended)return diag;
   if(!s||![s.x,s.y,s.z,s.yaw].every(Number.isFinite)||!bodyModes.includes(s.mode))throw Error('A pilot snapshot with a known hull mode is required');
   dt=clamp(Number.isFinite(dt)?dt:0,0,.065);
   diag.timberBlocked=false;diag.timberFold=null;diag.timberBraced=null;
   // Save only on the few frames within the indexed vicinity of woody
   // geometry. If no smooth collision-free step exists the previous
   // unmodified mesh pose is the one that stays on screen.
   let hold=null;
   if(timber?.near(s,prev)){
     hold=[];
     model.traverse(o=>hold.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]));
   }
   const launch=Number.isFinite(s.launchAge)?departAt(s.launchAge):null;
   const v=s.v??0,vy=s.vy??0,launchGround=s.mode==='depart'&&!!launch?.grounded;
   const airborne=s.mode==='air'||s.mode==='arrive'||s.mode==='depart'&&!launchGround;
   const discontinuity=!prev||hypot(s.x-prev.x,s.z-prev.z)>12||abs(s.y-prev.y)>11;
   if(discontinuity){
     phase=0;accel=0;crossWind=0;water=s.mode==='swim'?1:0;foldLeft=0;brakeDamp=paddleAngle=0;
     for(const j of Object.values(body))j.x=j.v=0;
     for(const j of airborneSprings){j.fore.x=j.fore.v=j.cross.x=j.cross.v=j.trail.x=j.trail.v=0}
     for(const p of data)p.valid=false;
     groundFeet.reset();timber?.reset();
     inertia.beginDry();
   }
   if(discontinuity){catchAge=2;catchLoad=compression=rebound=0}
   const last=discontinuity?s:prev;
   const priorAir=last.mode==='air'||last.mode==='arrive'||last.mode==='depart'&&!departAt(last.launchAge??0).grounded;
   if(airborne!==priorAir){
     for(const p of data)p.valid=false;
     groundFeet.reset();
     if(!airborne){
       foldLeft=.76;catchAge=0;catchLoad=clamp(.55+abs(last.vy||0)*.043,.55,1);
       // Landing/relaunch cannot inherit the previously visible trail.
       for(const j of airborneSprings)j.trail.x=j.trail.v=0;
     }
   }
   clock+=dt;
   const co=cos(s.yaw),si=sin(s.yaw),heading=dt?clamp(atan2(sin(s.yaw-last.yaw),cos(s.yaw-last.yaw))/dt,-1.6,1.6):0;
   const f=(lx,lz)=>floor(s.x+lx*co+lz*si,s.z-lx*si+lz*co,s.y+(airborne?.03:5.8),airborne?'any':s.profile);
   const c=f(0,0),front=f(0,2.48),back=f(0,-2.48),left=f(-2.49,0),right=f(2.49,0);
   // Follow the pilot's exact landing target, never an ocean picked by
   // the broad flyover query far below a certified dry terrace.
   const landing=s.mode==='arrive'&&Number.isFinite(s.goal)&&s.y-s.goal<3?
     floor(s.x,s.z,s.goal+.0001,'landing'):null;
   const dryApproach=landing?.water===null&&abs(landing.y-s.goal)<.033;
   const dep=dryApproach?0:depthAt(c,s);
   const denom=dt||1/60;
   const bank=(right?.y??s.y)-(left?.y??s.y),incline=(front?.y??s.y)-(back?.y??s.y);
   const gap=s.mode==='arrive'?max(0,s.y-(s.goal??max(c?.y??s.y,c?.water??-Infinity))):0;
   const air=s.mode==='air'?1:s.mode==='depart'?ease(.40,2.25,(launch?.height01??0)*12):s.mode==='arrive'?ease(.09,1.7,gap):0;
   const hang=s.mode==='air'?1:s.mode==='depart'?ease(.055,.55,launch?.height01??0):
     s.mode==='arrive'?ease(.06,1.38,gap):0;
   const wish=s.mode==='swim'?1:(s.mode==='depart'||s.mode==='arrive'&&gap<3)&&dep>0?(1-air):0;
   water+=(wish-water)*(1-Math.exp(-8*dt));
   if(abs(water-wish)<1e-4)water=wish;
   const wet=water,close=(1-air)*max(wet,dryApproach?0:.65*ease(.04,1.4,depthAt(front,s)));
   // Zero depth is real ground, including the first frame ashore while
   // the fins still coast. Only an unknown sounding uses full draft.
   const draft=3.27,sink=wet*(c?min(draft,dep):draft);
   // Transfer weight to the bank as the struts meet the bed. Follow
   // the actual grade before the forward shoe carries the entire hull.
   const afloat=wet*(c?ease(draft-.82,draft+1.25,dep):1);
   const leadSpread=s.mode==='depart'?launch?.spread??0:s.mode==='air'||s.mode==='arrive'?1:0;
   if(!airborne)foldLeft=max(0,foldLeft-dt);
   const spread=max(leadSpread,ease(0,.76,foldLeft));
   const wind=s.mode==='depart'?launch?.stroke??0:max(air,ease(.15,.71,foldLeft));
   const flex=s.mode==='depart'?-.665*(1-wet)*(launch?.crouch??0):
     foldLeft>0?-.269*(1-wet)*sin(PI*foldLeft/.76)**2:0;
   const pace=ease(.07,2.22,abs(v)+abs(heading)*.72);
   const dash=ease(2.65,runSpeed,abs(v))*(1-wet)*(1-wind)*(1-air);
   const run=dash*(1-ease(.09,.7,max(abs(bank),abs(incline))));
   const turnLag=s.steer??clamp(heading,-1,1);
   // True bowwise motion drives wings and trim; Shift with no movement
   // cannot fake a fast pose. Vertical command takes precedence over trim.
   const bowSpeed=((s.x-last.x)*si+(s.z-last.z)*co)/denom;
   const advance=max(0,bowSpeed);
   // Backing and strafing don't drag the feet forward. Ramp the measured
   // displacement itself, not boost or throttle, and retain it as flight coasts.
   const trailGoal=s.mode==='air'||s.mode==='arrive'?min(1,advance*trailGain):0;
   const wingDuty=(s.mode==='air'?1:0)*ease(fluid.air*.76,fluid.airBoost,advance);
   const wingDrive=settle(body.wingLoad,wingDuty,7.9,dt),response=s.flightResponse;
   const flapRate=response?.rate??5.81+1.45*wingDrive;
   wingAngle=launch?.angle??response?.angle??mod((wingAngle+dt*flapRate)/tau)*tau;
   const waterWork=ease(fluid.sea*.93,fluid.seaBoost,abs(v));
   const waterStroke=4.03+wet*(1.62*waterWork+.48*extraFluidWork(fluid.seaBoost,abs(v)));
   paddleAngle=mod((paddleAngle+dt*waterStroke)/tau)*tau;
   const surge=settle(body.legSway,clamp(accel/13,-1,1),8.4,dt);
   // Motion and bank produce apparent gravity in the yaw-aligned frame.
   // Keep genuinely level flight quiet; there is no sine-driven walk in air.
   const lateralAir=clamp(-heading*(advance+.18*abs(v))*.033,-.235,.235);
   const airAim=clamp(-vy/(vy>=0?fluid.rise:fluid.fall)*.252,-.295,.26);
   const freeTrim=.093*wingDuty*(1-ease(.26,4.2,abs(vy)));
   const physicalAir=s.mode==='air'?(response?.pitch??airAim+freeTrim):
     s.mode==='depart'||s.mode==='arrive'?air*clamp(-.017*vy,-.16,.16):0;
   const floatPitch=settle(body.floatPitch,physicalAir+afloat*(.064*waterWork+.006*pace*sin(paddleAngle)),11.8,dt);
   // A heavy machine borrows the supported fast gait, not the bounding
   // racehorse's suspension phase. Four staggered lateral-sequence strikes
   // stay separate while the longer support spans overlap.
   // Keep the same planted feet through the waterline. A pilot mode
   // change is not a new footfall. The two ends of the hull can lose
   // bottom contact nearly a full stride apart on an oblique beach.
   const wading=s.mode==='swim'&&!!c&&dep<3.65;
   const walk=s.mode==='land'?1:wading?1-ease(.045,2.68,dep):0;
   const horse=walk*ease(2.72,5.74,v)*(1-wind)*(1-air);
   accel+=(clamp((v-(last.v??v))/denom,-13,13)-accel)*(1-Math.exp(-12*dt));
   const aim=s.turnIntent??0,bottomGait=(s.mode==='land'||wading||launchGround)&&!airborne&&(launchGround||wind<.13);
   const pivot=bottomGait?ease(.06,1.08,max(abs(heading),abs(aim)*.82))*(1-ease(.30,3.45,abs(v))):0;
   const stride=mix(.95,2.09,ease(.07,runSpeed,abs(v)))-.49*horse;
   const gain=bottomGait?1+.48*walk*ease(runSpeed,runSpeed*2,abs(v)):1;
   const cadence=max(stride*(.44+.56*pace)*gain,pivot*(1.07+.40*abs(heading)));
   if(!bottomGait)groundFeet.reset();
   phase=mod(phase+dt*cadence);const beat=phase*tau;
   const supportOsc=cos(2*beat-2.34),rollBeat=sin(beat-.35);
   let load=0,bow=0,lateralLoad=0,compress=0;
   for(const [i,l] of legs.entries()){
     const initial=(l.z>0?.26:0)+(l.s>0?.50:0),shifted=(l.z>0?.243:0)+(l.s>0?.50:0);
     const raw=(l.z>0?.50:0)+(l.s>0?.108:0);
     const general=mix(initial,raw,run);
     const u=mod(phase-(mix(general,mix(initial,shifted,horse),walk)));
     const stance=mix(mix(.575,.285,run),mix(mix(.575,l.z>0?.429:.395,horse),.515,pivot),walk);
     Object.assign(legPhase[i],{u,stance});
     if(u>=stance)continue;
     const k=u/stance,w=sin(PI*k)**2;
     load+=w;bow+=w*l.z;lateralLoad+=w*l.s;
     compress+=(l.z>0?.58:.42)*ease(0,.192,k)*(1-ease(.192,.64,k));
   }
   const den=max(.28,load),side=clamp(lateralLoad/den,-1,1),fore=clamp(bow/den,-1,1);
   const heave=settle(body.heave,horse*(-.064*compress+.012*(load-.83)),21,dt);
   const turnTransfer=pivot*(.68*aim+.32*heading);
   const lean=settle(body.lean,-horse*.054*side+.024*turnTransfer,12.8,dt);
   const shift=settle(body.shift,horse*.070*side-.054*turnTransfer,11.9,dt);
   const rock=settle(body.pitch,-horse*.034*fore,15.1,dt);
   const sway=pace*(1-run)*(1-wet)*(1-air)*(1-wind);
   const dryOffset=sway*.028*sin(2*beat)*(1-.65*horse)+heave+
     (1-walk)*run*(.101-.133*supportOsc);
   // Each newly loaded strut excites one damped spring. Feed the motion
   // into the chassis before solving ankle targets, never into navigation.
   catchAge+=dt
   const touchdown=catchAge<.76?catchLoad*sin(PI*catchAge/.76)**2*sin(2*PI*catchAge/.76):0
   const impulse=data.reduce((n,d)=>n+(d.planted&&!d.loaded?1:0),0)
   for(const d of data)d.loaded=d.planted
   if(!bottomGait||discontinuity||!pace)compression=rebound=0
   else{
    rebound+=impulse*.24*pace
    rebound+=(-210*compression-17*rebound)*dt
    compression=clamp(compression+rebound*dt,0,.046)
   }
   const ride=wet*(.018*sin(clock*2.72)+.008*waterWork*sin(paddleAngle-.36)),offset=flex+dryOffset+ride-sink-compression-.135*touchdown*(1-wet);
   const inclineAngle=-atan(incline/4.96)*(1-air)*(1-afloat),bankAngle=atan(bank/4.98)*(1-air)*(1-afloat);
   const pitch=clamp(inclineAngle,-.38,.38)+.017*sway*sin(beat+.22)*(1-.39*horse)+rock+
      (1-walk)*.043*run*cos(beat+.36)-.0032*accel*(1-air)*(1-wet)-.146*flex+floatPitch+.026*touchdown+.011*air*sin(wingAngle-.43)*wind;
   const roll=clamp(bankAngle,-.38,.38)+(.015*sway*(1-.70*horse)+((1-walk)*.03*run))*rollBeat+
      // A positive turn approaches local +X: lower THAT side, not its mate.
      // Air and water use the same steering sign and the full analog
      // range, independent of throttle. Preserve swell and ground loading.
      lean+turnLag*((s.steer!=null?-.044*wet:.024*pace)*(1-air)-.227*air)+wet*.007*cos(2.9*clock);
   // Raw pose resets only the V55 local hardware: valves, closed ladder,
   // wing clevises and period-neutral furniture. Never invoke its tour pose.
   actor.setPose(13);
   if(!inertia.fitted){inertia.attach();inertia.beginDry()}
   model.position.set(shift,offset,0);model.quaternion.setFromEuler(e.set(pitch,0,roll,'YXZ'));
   inv.copy(model.quaternion).invert();let count=0,room=groundFeet.states.filter(d=>d.frozen).length;
   for(const [i,l] of legs.entries()){
     const d=data[i],{u,stance}=legPhase[i],swing=sat((u-stance)/(1-stance));
     if(bottomGait){
       const pin=groundFeet.states[i],held=pin.frozen;
       const engaged=abs(v)>.031||abs(heading)>.038||abs(aim)>.15;
       let reroute=false;
       if(held&&pin.p){
         const x=pin.p.x-s.x,z=pin.p.z-s.z;
         brace.set(x*co-z*si-shift,pin.p.y-s.y-offset,x*si+z*co).applyQuaternion(inv);
         // Anticipate the reachable boundary, while the shoe still has
         // room to lift. A mid-stance reset to nominal XZ is not allowed.
         const sideSpeed=heading*(abs(l.a.z)+abs(l.a.x))*.22;
         const needs=brace.distanceTo(l.h),reserve=.16+.075*abs(v)+abs(sideSpeed)*.15;
         reroute=engaged&&needs>l.L+l.M-reserve;
       }
       const p=groundFeet.step(i,{dt,p:s,speed:v,turn:heading,stance,u,cadence:max(cadence,.43),
          lx:l.a.x,lz:l.a.z-l.z*(.373*horse+.19*pivot)+(l.z<0?.44*horse*(1-pivot)*(1-ease(.42,.92,abs(heading))):0),
          active:engaged,enable:room>1||!held,
          forceLift:reroute,boost:max(horse,pivot*.55),pivot});
       if(p){
         if(held!==pin.frozen)room+=pin.frozen?1:-1;
         const x=p.x-s.x,z=p.z-s.z;
         goal.set(x*co-z*si-shift,p.y-s.y-offset,x*si+z*co).applyQuaternion(inv);
         worldShoe.setFromEuler(e.set(p.pitch,p.yaw-s.yaw,p.roll,'YXZ')).premultiply(inv);
         const error=max(0,goal.distanceTo(l.h)-(l.L+l.M-.018));
         // Retain the analytic anchor, contact cycle and load. The shown
         // sole may follow the rendered surface only within existing reach.
         const skin=groundFeet.visibleSeat(i,p,s.y,s.profile);
         if(skin&&error<.00001){
           brace.copy(goal).add(ray.set(0,skin.dy,0).applyQuaternion(inv));
           const length=brace.distanceTo(l.h);
           if(length<=l.L+l.M-.018&&length>=abs(l.L-l.M)+.00006){
             goal.copy(brace);
             worldShoe.setFromEuler(e.set(p.pitch+skin.dp,p.yaw-s.yaw,p.roll+skin.dr,'YXZ')).premultiply(inv);
           }
         }
         let stroke=0;
         if(wading){
           const bed=p.floorY??floor(p.x,p.z,s.y+5.8,s.profile)?.y??p.y-l.a.y;
           const immersion=max(0,(c.water??s.y)-bed);
           stroke=wet*ease(.015,.895,dep)*max(ease(.157,2.164,immersion),ease(1.95,3.46,dep));
           if(stroke>0)paddleTarget(l,paddleAngle,waterWork,pace,stroke);
         }
         d.trim=error;d.floorMiss=false;d.x=p.x;d.z=p.z;d.valid=p.planted;d.yaw=p.yaw;d.cycle=p.cycle;
         l.ankle.copy(goal);l.shoe.quaternion.copy(worldShoe);link(l,i);
         d.planted=p.planted&&error<.00001&&stroke<.001;
         const heldLoad=mix(.46,1,ease(.015,.092,p.groundedFor));
         d.load=d.planted?max(.13+.87*sin(PI*sat(u/stance))**2,.52*pivot)*heldLoad:0;
         if(d.planted)count++;
         continue;
       }
     }
     const shaping=(1-air)*(1-wet)*(1-wind)*pace;
     const seconds=shaping*(stance*.5-u+ease(0,1,swing))/stride;
     const lx=l.a.x,lz=l.a.z-.373*l.z*horse+clamp(v*seconds,-.86,.86);
     let x=s.x+lx*co+lz*si,z=s.z-lx*si+lz*co;
     const active=abs(v)+abs(heading)>.05||s.mode==='land'&&shaping>.001;
     const grounded=u<stance||!active;
     const usePin=air<.015&&wet<.23&&wind<.48;
     if(usePin&&grounded){
       if(!d.valid||!active){d.x=x;d.z=z;d.valid=true}
       if(hypot(d.x-x,d.z-z)<1.1){x=d.x;z=d.z}else{d.x=x;d.z=z}
     }else d.valid=false;
     const hit=floor(x,z,s.y+(airborne?.03:5.8),airborne?'any':s.profile)??c;
     d.floorMiss=!hit;
     // A submerged seabed is not a leg contact. The leg folds near the
     // hull as it releases water/ground load, then rejoins the stroke.
     const supportY=hit?.y??s.y,footY=(airborne||wet>.005)?
       max(supportY,s.y+offset-.32):supportY;
     const swingUp=sin(PI*swing)**2*mix(mix(.275,.593,run),l.z>0?.445:.385,horse);
     // The first forefoot visibly clears the floor as the other catches.
     // Give the recovering shoe an early tuck rather than just moving
     // the landing clock. Preserve smooth zero height/velocity at both ends.
     const tuckFront=l.z>0?.087*horse*sin(PI*sat(swing/.356))**2:0;
     const h=shaping*(swingUp+tuckFront);
     goal.set((x-s.x)*co-(z-s.z)*si-shift,footY-s.y+l.a.y-offset+h,(x-s.x)*si+(z-s.z)*co);
     if(grounded)goal.y-=h;
     goal.applyQuaternion(inv);
     // Constrain the attempted XZ stride about the hip, preserving sampled
     // toe height where reachable. Keep the unclipped candidate distance
     // out of contact telemetry when the measured surface was too low.
     const maxLink=l.L+l.M-.018,dy=goal.y-l.h.y,dz=goal.z-l.h.z,dx=goal.x-l.h.x;
     const soilTooLow=abs(dy)>maxLink;
     goal.y=l.h.y+clamp(dy,-maxLink,maxLink);
     const span=sqrt(max(0,maxLink**2-(goal.y-l.h.y)**2)),travel=hypot(dx,dz),frac=travel?min(1,span/travel):1;
     if(frac<1){goal.x=l.h.x+dx*frac;goal.z=l.h.z+dz*frac}
     d.trim=max(abs(dy)-maxLink,travel-span,0);
     worldShoe.setFromEuler(e.set(-clamp(atan(incline/4.96),-.38,.38),0,clamp(atan(bank/4.98),-.38,.38),'YXZ')).premultiply(inv);
     if(wet>0){
       // A shoreward shoe can plant before its opposite finishes paddling.
       const bu=wet*(1-air)*(hit?ease(.06,2.5,depthAt(hit,s)):1);
       paddleTarget(l,paddleAngle,waterWork,pace,bu);
     }
     bendAxis.copy(l.pole);
     if(hang>0){
       // In flight the chain hangs FROM its physical hip, not from the
       // lateral footprint of the standing pose. Resolve the direction
       // in a world-up / heading-relative frame before solving original
       // rigid struts. Keep a soft knee bend and a relaxed, toes-down foot.
       const j=airborneSprings[i], responseRate=l.z>0?3.8:4.45;
       const strokeF=wingAngle-.52-.085*l.z-.025*l.s;
       const fore=settle(j.fore,
         clamp(-.036-.158*surge+.135*floatPitch
            +.057*sin(strokeF)*wind,-.325,.185),responseRate,dt);
       const lateral=settle(j.cross,lateralAir,responseRate*.91,dt);
       const span=(l.L+l.M)*(l.z>0?.962:.949);
       const trail=settle(j.trail,trailGoal,responseRate,dt);
       const lateralSin=.065*l.s+lateral,foreSin=fore+.023*l.z;
       brace.set(lateralSin,-sqrt(max(.1,1-lateralSin*lateralSin-foreSin*foreSin)),foreSin)
         .multiplyScalar(span).applyQuaternion(inv);
       pad.copy(l.h).add(brace);
       // Solve the approved hanging leg first. Then rotate its upper
       // strut a few degrees at the fixed socket and the lower strut
       // around the NEW knee. The ankle is that strut's actual endpoint.
       // Feeding the new bend plane into IK retains both authored lengths.
       const grade=trail*hang;
       let shinSwing=0;
       if(grade>1e-6){
         chordAxis.copy(brace).multiplyScalar(1/span);
         const hinge=(l.L*l.L-l.M*l.M+span*span)/(2*span);
         thigh.copy(l.pole).addScaledVector(chordAxis,-l.pole.dot(chordAxis)).normalize()
           .multiplyScalar(sqrt(max(0,l.L*l.L-hinge*hinge))).addScaledVector(chordAxis,hinge);
         shin.copy(brace).sub(thigh);
         const upperAngle=atan2(-thigh.z,-thigh.y);
         const upperTarget=(l.z>0?10:19)*PI/180;
         const shoulderGuide=ease(.035,.60,grade);
         const wantedUpper=mix(upperAngle,upperTarget,shoulderGuide);
         // At high speed the upper strut leans only a little. Preserve the
         // authored outward knee plane and keep the forward strut out of
         // the lower shell when pitch and gravity would otherwise add up.
         const upperSide=mix(thigh.x/l.L,.34*l.s,shoulderGuide);
         const upperSpan=l.L*sqrt(max(.1,1-upperSide*upperSide));
         thigh.set(l.L*upperSide,-cos(wantedUpper)*upperSpan,-sin(wantedUpper)*upperSpan);
         const baseline=atan2(-shin.z,-shin.y);
         shinSwing=grade*(shinLimit-baseline);
         shin.applyQuaternion(segmentTurn.setFromAxisAngle(xAxis,shinSwing));
         pad.copy(l.h).add(thigh).add(shin);
         bendAxis.lerp(thigh.normalize(),hang);
       }
       const droop=.60+.23*fore+.019*l.z;
       qu.setFromEuler(e.set(droop,.072*l.s,-.04*l.s-.20*lateral,'YXZ')).premultiply(inv);
       qu.premultiply(segmentTurn.setFromAxisAngle(xAxis,shinSwing*.86));
       if(hit&&s.y-hit.y<2.0){
         normal.copy(pad).applyQuaternion(model.quaternion);
         const at=floor(s.x+shift*co+normal.x*co+normal.z*si,
                        s.z-shift*si-normal.x*si+normal.z*co,s.y+.03,'any')??hit;
         const skin=max(at.y,at.water??at.y);
         const clearance=.269*cos(droop)+.72*sin(droop)+.06;
         const lift=max(0,skin+clearance-(s.y+offset+normal.y));
         // Resolve clearance along world up; avoid pulling feet into the
         // hull if a discontinuous higher neighbouring surface is sampled.
         if(lift>0)pad.add(brace.set(0,min(.90,lift),0).applyQuaternion(inv));
       }
       goal.lerp(pad,hang);
       worldShoe.slerp(qu,hang);
     }else if(!airborne){const j=airborneSprings[i];j.fore.x=j.fore.v=j.cross.x=j.cross.v=j.trail.x=j.trail.v=0}
     // When only one end of the castle floats, the hull's pitch spans
     // water and solid ground. The shoe on the bank needs the local
     // slope at the actual ankle, after the paddle stroke and reach trim.
     if(!airborne&&hit&&(s.mode==='swim'||s.mode==='land')&&
        depthAt(hit,s)<1.44&&abs(s.y-hit.y)<2.63){
       normal.copy(goal).applyQuaternion(model.quaternion);
       const ay=s.y+offset+normal.y;
       if(ay-hit.y<1.42){
         const x=s.x+(normal.x+shift)*co+normal.z*si;
         const z=s.z-(normal.x+shift)*si+normal.z*co;
         const shoe=groundFeet.seat(i,{x,z,yaw:s.yaw},s.y,s.profile);
         if(shoe&&abs(shoe.y-ay)<.94){
           const w=1-ease(.028,.43,ay-shoe.y);
           if(w>0){
             qu.setFromEuler(e.set(shoe.pitch,0,shoe.roll,'YXZ')).premultiply(inv);
             worldShoe.slerp(qu,w);
             const lift=clamp(shoe.y-ay,-.017,.188)*w;
             goal.add(pad.set(0,lift,0).applyQuaternion(inv));
           }
         }
       }
     }
     if(airborne&&hit&&hit.water===null&&s.y-hit.y<1.7&&s.y>=hit.y-.001){
       // The toe sweeps further down while ankle and shoe blend into their
       // landing positions. Clamp AFTER both blends using the existing
       // nine authored sole samples, only on final approach/initial rise.
       normal.copy(goal).applyQuaternion(model.quaternion);
       qu.copy(model.quaternion).multiply(worldShoe);
       let bottom=Infinity;
       for(const sample of groundFeet.states[i].underside)
         bottom=min(bottom,brace.copy(sample).applyQuaternion(qu).y);
       const contact=hit.y+.001-(s.y+offset+normal.y+bottom);
       if(contact>0)goal.add(pad.set(0,min(.16,contact),0).applyQuaternion(inv));
     }
     l.ankle.copy(goal);l.shoe.quaternion.copy(worldShoe);link(l,i,bendAxis);
     d.planted=!airborne&&grounded&&usePin&&!!hit&&!soilTooLow;d.load=d.planted?mix(.39+.61*sin(PI*sat(u/stance)),.11+.89*sin(PI*sat(u/stance))**2,horse):0;
     if(d.planted)count++;
   }
   const force=1+(.34*sway+((1-walk)*.88*run))*supportOsc+horse*.355*compress+(.21+.115*waterWork)*wet*sin(paddleAngle-1.61)+.33*spread*cos(wingAngle)-1.7*flex;
   // Keep the suspension loaded through the first part of braking;
   // releasing spring drag as soon as speed dips invites an artificial
   // second swing when the last forefoot catches the returning load.
   brakeDamp=bottomGait?max(horse,brakeDamp*Math.exp(-2.55*dt)):0;
   const input={feet:data,blend:pace,pitch,roll,gallop:horse*.38,supportDamping:brakeDamp,accel,force,
     aerial:s.mode==='air'&&response?{trim:floatPitch,rate:body.floatPitch.v,wing:-cos(wingAngle)*response.climb}:null,active:pace>.002||spread>0||wet>.01};
   inertia.integrate(input,max(dt,1/300));inertia.apply();
   const amplitude=response?.stroke??.395;
   const clearance=timber?.select(s,last,dt,{spread,wind,phi:wingAngle,amplitude,rate:flapRate,launch,launchAt:departAt,from});
   if(clearance?.blocked){
     if(hold)for(const [o,p,q,v] of hold){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(v);}
     diag.timberBlocked=true;return diag;
   }
   diag.timberFold=clearance?.folds??null;diag.timberBraced=clearance?.braced??null;
   flightHardware({spread,wet,close,wind,pace,turn:turnLag,phi:wingAngle,paddle:paddleAngle,waterWork,amplitude,folds:clearance?.folds,joints:clearance?.joints});
   // Convert world wind to the castle's port/starboard axis. Let the tail
   // settle with mass instead of snapping; keep the original steering stops.
   const lateral=Number.isFinite(worldWind?.[0]+worldWind?.[1])?worldWind[0]*co-worldWind[1]*si:0;
   const sideLoad=clamp(lateral*.019,-.124,.124)*(air+.15*wet*(1-air));
   crossWind+=(sideLoad-crossWind)*(1-Math.exp(-3.3*dt));
   const steer=clamp(crossWind-turnLag*(.082+.265*wet+.177*air)+(.037*run+.013*sway)*sin(beat-.72)
     +wet*(.082+(.064+.034*waterWork)*pace)*sin(paddleAngle-.38),-.39,.39);
   rudder.pose({mode:spread>wet?'air':wet>.1?'swim':'land',drop:wet,stabilize:spread,rudder:steer},clamp(input.tailLag+crossWind*.11,-.19,.19));
   prev={x:s.x,y:s.y,z:s.z,yaw:s.yaw,v,vy,mode:s.mode,launchAge:s.launchAge};
   actor.group.updateMatrixWorld(true);
   Object.assign(diag,{mode:s.mode,compression,touchdown,air,wet,close,spread,run,horse,lead:0,cadence,tailYaw:steer,tailLag:input.tailLag,windDeflection:crossWind,support:count,bodyY:offset,bodyX:shift,pitch,roll,pivot,launch,wingAngle,wingDrive,flapRate,aerial:response??null,waterStroke,hang});
   return diag;
 }
 const api={actor,update,releaseForDock,resumeFromDock,captureWingStep,diag,
   get dryFoldRemaining(){return prev?.mode==='land'&&!suspended?foldLeft:0;}};
 mounted.set(actor,api);
 return api;
}

