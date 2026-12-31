// Host-side lifecycle for the existing split solvers. No scene is swapped,
// no second hull is created, and cockpit navigation stays in world metres.
import {landRecall,ease} from '../land-recall103.mjs.js'
import {miniViewControls,wrapHeading} from '../view-motion.mjs.js';
import {cruiseCourse,freeSeaCoursePilot} from '../cruise.mjs.js';
import {makeMiniSpace} from './mini-space.mjs.js';
import {stockReach,miniAssemblyHint} from './stock-ground.mjs.js';
const a=(x)=>Number.isFinite(x)?x:0;
export function makeMiniSession({mount,park,moveStock,restore,rebase,support,driveSupport=support,collision,assemblyCollision,footMove=null,at=(space,s)=>space.position(s.x,s.z,s.height),permit=()=>false,language=()=>'zh-Hant'}){
 if(![mount,park,restore,rebase,support].every(f=>typeof f==='function'))throw Error('Missing host mini-session hook');
 let waterPilot=null,miniYard=null;
 let engine=null,space=null,anchor=null,base=null,meters=0,was=null,lastReason='',dropPlan=null,rejection=null;
 // A short compass suggestion only after a real player-requested recall is
 // out of reach. It never offers permission to assemble or directs steering.
 let recall=null,fetchParts=null,offer=null
 function inFlight(dt){
  const f=fetchParts
  f.age+=dt
  const k=Math.min(1,f.age/f.time)
  for(const group of f.groups){
   const {start,end,rise,nodes,seat}=group
   const phase=(k-start)/(end-start),u=ease(phase)
   const spring=ease(phase/.15)*ease((1-phase)/.18)
   const lift=group.lift(u)+spring*rise+u*seat
   f.rotation.setFromAxisAngle(f.vertical,f.yaw*(1-u))
   for(const a of nodes){
    a.node.position.copy(a.to).applyQuaternion(f.rotation).addScaledVector(f.offset,1-u)
    a.node.position.y+=lift
    a.node.quaternion.multiplyQuaternions(f.rotation,a.q)
    a.node.updateMatrix()
   }
  }
  if(k>=1)fetchParts=null
 }
 const narrow='請讓小堡回到地面，再按 E 拼回。';
 const blockedParkNotice='這裡的池沿或障礙物會卡住小堡。可先起飛，降到旁邊的開闊處再拆。';
 const masked='回收路線被地形擋住了。繞到散件同一側，再按 E。';
 const splitReason={ground:'找不到穩固的落腳處。換到平坦空地，再拆小堡。',wet:'先駛上岸，停穩後再拆小堡。',air:'先降落停穩，再拆小堡。',obstacle:'堡身旁有障礙，零件展不開。請退到空地再拆。',edge:'散件會越過岸邊或斷崖。往較寬的地面移動再拆堡。',rough:'地面有落差，散件無法穩定落地。請換到平緩處。',wall:'散件會撞到牆或樹。移到旁邊的空地再拆堡。'};
 let frameStep=0,edgeHint='',stepHop=null;
 // Only this planted, camera-compatible start may store an intention. It
 // cannot trigger on a later mid-air J, old direction, reverse or sprint.
 const pushSpeed=1.05;
 const compatible=(go,turn)=>go>=.72&&Math.abs(turn)<=.26;
 const nearStart=s=>stepHop&&Math.hypot(s.x-stepHop.x,s.z-stepHop.z)<=.32&&
   Math.abs(wrapHeading(s.yaw-stepHop.yaw))<=.15;
 function stepPose(s,hop){
  return {x:s.x,z:s.z,airborne:hop?.phase==='bound'&&s.boundAir,
   bottom:anchor.y+a(s.height)+a(hop?.y)+Math.min(0,a(hop?.vy))*frameStep-7.5*frameStep**2};
 }
 function stepHopPush(s,go,turn,dt){
  const hop=engine.motion?.hop;
  if(!stepHop?.ledge||stepHop.used||!nearStart(s)||!compatible(go,turn)||
     hop?.phase!=='bound'||hop.caught||hop.vy<=0||s.wet>.005)return 0;
  if(stepHop.reserve===undefined)stepHop.reserve=space.clearStepHop(s.x,s.z,s.yaw,1.10);
  if(!stepHop.reserve)return 0;
  const stride=pushSpeed*go;
  // Give it traction only when the genuine ballistic shoe clears the same
  // crossing. Never change its height, heading, gravity or final support.
  if(!space.onMap(s.x+Math.sin(s.yaw)*stride*dt,s.z+Math.cos(s.yaw)*stride*dt,stepPose(s,hop)))return 0;
  stepHop.used=true;
  return stride;
 }
 function onMap(x,z){
  const actual=state(),phase=actual?.mode,hop=engine?.motion?.hop;
  // Keep floor and airborne soles separate. On descent reserve the entire
  // upcoming frame; the original motion driver already substeps within it.
  const pose=phase==='mini'&&anchor?.profile==='sky'&&actual.wet<=.005?stepPose(actual,hop):null;
  if(!space.onMap(x,z,pose)){
   if(space.edgeHint)edgeHint=space.edgeHint;
   if(stepHop&&nearStart(actual)&&space.edgeHint==='jump'&&
      (hop?.phase==='gather'||hop?.phase==='push'))stepHop.ledge=true;
   return false;
  }
  // Only reserve a full footprint over the auto-egress's true first
  // 9.5 m; the remainder is the compact chassis's braking preview.
  if(phase==='split'||phase==='full'&&z<=10)return space.wet(x,z)<.001;
  return phase!=='join'||space.canReassemble(x,z)&&space.canPull(x,z,dropPlan?.compact);
 }
 const terrain={profile:()=>anchor?.profile??'top',stockReach,dropLayout:()=>dropPlan?.compact?dropPlan:null,dropStroke:()=>dropPlan?.stroke??0,dropGround:(x,z)=>dropPlan?.plane?.(x,z)??null,height:(x,z)=>space.height(x,z),grade:(x,z)=>space.grade(x,z),
  onMap,stepHopPush,wet:(x,z)=>space.wet(x,z),waterLine:(x,z)=>space.waterLine(x,z)};
 const state=()=>engine?.state;
 function activate(s){
  if(anchor)return false;
  if(!s||!permit(s))return false;
  if(s.mode!=='land'){lastReason=splitReason[s.mode==='swim'?'wet':'air'];return false}
  if(Math.abs(a(s.v))>.08||Math.abs(a(s.vy))>.07){lastReason='先停穩大堡，再按 E 拆開。';return false}
  const proposed=makeMiniSpace(s,{support,driveSupport,collision,assemblyCollision});
  const fit=proposed.locate();
  // The complete hull already stands here. A walking-radius check can
  // see a rail beside the pilot; it governs subsequent motion, not E.
  const under=proposed.surface(0,0);
  if(fit.why||!under||Math.abs(under.y-s.y)>1.35){lastReason=splitReason[fit.cause||fit.why||(!under?'ground':'rough')]??splitReason.ground;return false}
  if(proposed.splitMeadowBlocked()){
   lastReason=blockedParkNotice;return false;
  }
  if(fit.compact&&proposed.compactStartBlocked()){
   lastReason='小堡展開會卡到旁邊的障礙。把大堡移到附近空地，停穩再按 E。';return false;
  }
  if(!park(s)){lastReason='城堡尚未停穩';return false}
  anchor={...s};space=proposed;dropPlan=fit;base={...s};meters=0;was={x:0,z:0,y:0};
  try {
   engine??=mount(terrain,anchor);
   if(!engine.split({speed:s.v})){finish(s);lastReason='城堡還無法分離';return false}
  } catch(e){finish(s);throw e;}
  lastReason='';return true;
 }
 function finish(p){
  const target={...p};miniYard=null;
  waterPilot=null;stepHop=null;rejection=null;recall=null;fetchParts=null;offer=null;anchor=null;space=null;dropPlan=null;base=null;was=null;
  rebase(target);restore(target);
 }
 function snapshot(){
  if(!anchor)return null;
  const s=state(),p=at(space,s);
  // Freeze the real exit heading and the parked parts' extent once. The
  // route planner never receives or modifies the live collision boxes.
  if(!miniYard&&s.mode==='mini'&&engine.rig.boxes?.length){
   let radius=0
   for(const {min:l,max:h} of engine.rig.boxes)radius=Math.max(radius,
    Math.hypot(Math.max(Math.abs(l.x),Math.abs(h.x)),Math.max(Math.abs(l.z),Math.abs(h.z))))
   miniYard=Object.freeze({x:anchor.x,z:anchor.z,radius,yaw:Math.atan2(p.x-anchor.x,p.z-anchor.z)})
  }
  return {...base,...p,miniYard:s.mode==='mini'?miniYard:null,yaw:anchor.yaw+a(s.yaw),mode:s.wet>.75?'swim':'land',mini:s.mode,recallFlight:fetchParts?Math.min(1,fetchParts.age/fetchParts.time):null,assembly:engine.rig.progress,
   // At 0 km/h the last diagonal can still be planting. Expose the stop
   // only; the command must still pass join() and the full footprint test.
   planting:s.mode==='mini'&&!!s.walking&&Math.abs(s.speed)<.1388&&Math.abs(s.spin)<=.045&&
     !s.boundAir&&s.wet<=.02&&!engine.motion?.hop?.live&&!engine.hatch?.lock(),
   hopping:!!engine.motion?.hop?.live,jumpHeight:a(engine.motion?.hop?.y),
   v:a(s.speed),vy:a(s.vy),m:a(base.m)+meters,error:s.blocked&&edgeHint==='jump'?(language()==='ja'?'助走をつけて段差をジャンプ':'稍微退開，跳過這道階坎。'):miniAssemblyHint(s.blocked,language())};
 }
 function tick(dt,input={}){
  if(!anchor)return null;
  dt=Math.max(0,Math.min(.065,a(dt)));
  if(dt===0)return snapshot();
  if(fetchParts){inFlight(dt);return snapshot()}
  if(offer&&((offer.remaining-=dt)<=0||input.drive||input.turn||input.strafe||input.hop||input.stop)){offer=null;lastReason=''}
  const before=state().mode;
  const hatch=engine.hatch;
  const heading=anchor.yaw+a(state().yaw),manual=Number.isFinite(input.travelYaw);
  let steer;
  if(manual&&before==='mini'&&state().wet>.75&&!state().boundAir&&!input.stop&&!hatch?.lock()){
   // The compact hull still propels along its bow, never skating across
   // its heading. Match the main hull's manual course only after floating.
   const c=cruiseCourse(input,1);
   const reverse=input.drive<0&&!input.strafe&&Math.abs(wrapHeading(c.yaw-heading))>2.5;
   if(reverse)c.yaw+=Math.PI;
   waterPilot??=freeSeaCoursePilot(1.17,state().spin);
   if(state().blocked)waterPilot.reset();
   const thrust=c.amount*Math.max(0,Math.cos(c.yaw-heading));
   steer={go:reverse?-thrust:thrust,waterRate:waterPilot(heading,c,dt)/dt};
  }else{
   waterPilot=null;
   steer=manual?miniViewControls(input,heading):{go:a(input.drive),turn:a(input.turn)};
  }
  // The hatch is already stationary before free walking starts. The parked
  // chassis must not probe its exterior road against the visitor's indoor cell.
  const s=state(),hop=engine.motion?.hop;
  const wantsStepHop=before==='mini'&&anchor.profile==='sky'&&!hatch?.lock()&&!hatch?.onFoot?.()&&
    !input.stop&&!input.boost&&s.wet<=.005&&compatible(steer.go,steer.turn);
  if(!wantsStepHop)stepHop=null;
  else if(!hop?.live){
   stepHop=input.hop&&!s.boundAir&&Math.abs(s.speed)<=.085?{x:s.x,z:s.z,yaw:s.yaw,ledge:false,used:false}:null;
  }
  frameStep=dt;edgeHint='';
  if(!hatch?.onFoot?.())engine.tick(dt,hatch?.lock()?{go:0,turn:0,stop:true}:{...steer,run:!!input.boost,hop:!!input.hop,stop:!!input.stop});
  const beforeFoot=hatch?.onFoot?.();
  hatch?.tick(dt,{forward:a(input.drive),strafe:a(input.strafe),run:!!input.boost,yaw:input.footYaw,pitch:input.footPitch,footMove});
  if(!beforeFoot&&hatch?.onFoot?.()&&hatch.conflict)lastReason=hatch.conflict;
  const next=state(),p=at(space,next);
  if(recall){
   recall.remaining-=dt;recall.check-=dt;
   if(recall.remaining<=0||hatch?.lock()||next.mode!=='mini'||next.wet>.02)recall=null;
   else if(recall.check<=0){
    if(engine.acceptance?.().can&&space.canReassemble(next.x,next.z))recall=null;
    else recall.check=.25;
   }
  }
  meters+=Math.hypot(next.x-was.x,next.z-was.z);
  space.updateReference(p.y-anchor.y);
  if(lastReason===narrow&&space.fullSupport(next.x,next.z))lastReason='';
  if(rejection&&Math.hypot(rejection.x-next.x,rejection.z-next.z)>.8){lastReason='';rejection=null}
  was={x:next.x,y:p.y,z:next.z};
  if(before==='join'&&next.mode==='full'){
   const done={...snapshot(),mini:null};finish(done);return done;
  }
  return snapshot();
 }
 // Find a safe receiving layout without moving the occupied chassis or
 // rebasing an unconfirmed request. Side bays are explicit opt-ins.
 function findStage(p,angle){
  const yaw=p.yaw+angle,gap=15
  const x=p.x-gap*Math.sin(yaw),z=p.z-gap*Math.cos(yaw)
  const f=support(x,z,p.y+4,p.profile)
  if(!f||f.water!=null||Math.abs(f.y-p.y)>4.6)return null
  const target={...anchor,x,y:f.y,z,yaw}
  const next=makeMiniSpace(target,{support,driveSupport,collision,assemblyCollision})
  const fit=next.locate()
  if(fit.why)return null
  next.updateReference(p.y-f.y)
  if(!next.canReassemble(0,gap)||!next.canPull(0,gap,dropPlan?.compact))return null
  // A full-size collapsed layout needs its entire parking area, even if
  // a different compact drop would have fitted at the receiving end.
  if(fit.compact&&!dropPlan?.compact)return null
  if(dropPlan?.compact){
   const seen=new Set()
   for(const a of engine.rig.show.stages){
    const b=a.box
    for(const u of [b.min.x,b.max.x])for(const v of [b.min.z,b.max.z]){
     const key=u.toFixed(1)+','+v.toFixed(1)
     if(seen.has(key))continue
     seen.add(key)
     const at=next.surface(u,v,f.y,true)
     if(!at||at.water!=null||Math.abs(at.y-f.y)>2.5||collision(at.x,Math.max(at.y,f.y+b.min.y),at.z,.19,Math.max(.2,b.max.y-b.min.y)))return null
    }
   }
  }
  return {next,target,fit,gap,angle}
 }
 function fetch(p){
  if(collision(p.x,p.y,p.z,9.65,11.7)){
   offer=null
   lastReason='大堡會碰到旁邊的障礙。請把小堡移到較寬的空地再合體。';return false
  }
  let plan=findStage(p,0)
  if(!plan&&offer)plan=findStage(p,offer.angle)
  if(!plan){
   for(const n of [1,-1,2,-2,3,-3,4]){
    const angle=n*Math.PI/4
    plan=findStage(p,angle)
    if(!plan)continue
    const side=['','右後方','右側','右前方','正前方'][Math.abs(n)].replace('右',n>0?'右':'左')
    offer={angle,remaining:8}
    lastReason=side+'有空地。再按 E 確認接回零件，移動即可取消。'
    return false
   }
   offer=null
   lastReason='周圍的地形放不下散件。開到附近的空地，停穩再按 E。'
   return false
  }
  offer=null
  const {target,next,fit,gap}=plan
  const m=state(),old={x:m.x,z:m.z,height:m.height,yaw:m.yaw,spin:m.spin,speed:m.speed}
  const offset=wrapHeading(anchor.yaw-target.yaw)
  // These are the planted targets in the original *stock* frame, not
  // offsets from the pilot. Carry them through the same change of basis.
  const planted=engine.rig.targets.map(foot=>{
   const q=space.position(foot.x,foot.z)
   const at=next.inverse(q.x,p.y,q.z)
   return {foot,x:at.x,z:at.z,yaw:wrapHeading(foot.yaw+offset)}
  })
  const passage=landRecall(anchor,target,p,collision)
  const rotations=engine.rig.parts[0].nodes[0].quaternion
  const rotation=rotations.clone().identity(),vertical=engine.rig.parts[0].nodes[0].position.clone().set(0,1,0)
  const from=next.inverse(anchor.x,anchor.y,anchor.z)
  const origin=vertical.clone().set(from.x,from.y,from.z)
  // Account for the new ground under a settled group. Keep each bonded
  // assembly rigid; fragmented shingles retain their original positions.
  const rigid=new Map()
  for(const part of engine.rig.parts){
   const pin=part.cells[0].welded?.d??part
   if(!rigid.has(pin))rigid.set(pin,{nodes:[],cells:[],kg:0,box:part.box.clone()})
   const g=rigid.get(pin)
   g.nodes.push(...part.nodes);g.cells.push(...part.cells)
   g.kg+=part.kg;g.box.union(part.box)
  }
  const staged=Array.from(rigid.values(),({nodes,kg,box,cells})=>{
   let seat=0
   if(!dropPlan?.compact){
    for(const r of cells){
     const {min,max}=r.box
     for(const x of [min.x,(min.x+max.x)*.5,max.x])for(const z of [min.z,(min.z+max.z)*.5,max.z])
      seat=Math.max(seat,next.height(x,z)-min.y)
    }
   }
   return {cells,seat,...passage.timing(box,kg),nodes:nodes.map(node=>({node,to:node.position.clone(),q:node.quaternion.clone()}))}
  })
  Object.assign(m,{x:0,z:gap,height:p.y-target.y,yaw:wrapHeading(p.yaw-target.yaw),spin:0,speed:0})
  if(!engine.join()){
   Object.assign(m,old)
   lastReason='請等小堡穩住腳步再接回零件。'
   return false
  }
  // Commit only once the unchanged game interlock accepts the landing.
  for(const {foot,x,z,yaw} of planted)Object.assign(foot,{x,z,yaw})
  space=next;anchor=target;was={x:0,z:gap};moveStock(target)
  if(!dropPlan?.compact)dropPlan=fit
  for(const {cells,seat} of staged)if(seat>0)for(const r of cells)r.ground.y+=seat
  fetchParts={groups:staged,age:0,time:passage.time,
    offset:origin,vertical,rotation,yaw:offset}
  inFlight(0);rejection=null;lastReason=''
  return true
 }
 function join(){
  if(!anchor||state().mode!=='mini'||engine.hatch?.lock())return false;
  recall=null;
  if(state().boundAir||engine.motion?.hop?.live||state().wet>.02){lastReason=narrow;return false}
  // Remote recall. Stage the original detached pieces in a clear zone
  // astern, while keeping the occupied chassis at its exact world pose.
  const m=state();
  if(Math.abs(m.speed)>.08||Math.abs(m.spin)>.045||m.walking){
   lastReason='放開方向鍵，等小堡停穩再按 E。';return false;
  }
  if(Math.hypot(m.x,m.z)>28 || !space.canPull(m.x,m.z,dropPlan?.compact)){
   return fetch(snapshot())
  }
  offer=null
  const risk=engine.acceptance?.();
  if(risk&&!risk.can){
   rejection={x:state().x,z:state().z};
   if(anchor.profile==='sky')recall={point:Object.freeze([anchor.x,anchor.y,anchor.z]),remaining:10,check:.25};
   lastReason=Number.isFinite(risk.distance)?
    `再靠近散件約 ${Math.max(1,Math.ceil(risk.distance-stockReach))} 公尺，按 E 拼回。`:'靠近散件後，按 E 拼回。';
   return false;
  }
  // Radius alone is not enough on a narrow street. Keep normal steering
  // during the build but verify each substep of the final footprint.
  if(!space.canReassemble(state().x,state().z)){
   if(anchor.profile==='sky'){
    rejection={x:state().x,z:state().z};
    recall={point:Object.freeze([anchor.x,anchor.y,anchor.z]),remaining:10,check:.25};
    lastReason='這裡有小堡的足場，但沒有大堡的淨空。回到散件旁的開闊處，再拼回大堡。';
   }else lastReason=narrow;
   return false;
  }
  if(!space.canPull(state().x,state().z,dropPlan?.compact)){rejection={x:state().x,z:state().z};lastReason=masked;return false}
  if(!engine.join()){lastReason='目前不能拼回大堡';return false}
  lastReason='';return true;
 }
 function leave(){
  if(offer){offer=null;lastReason=''}
  if(!anchor||state().mode!=='mini'||!engine.hatch||engine.hatch.lock())return false;
  const yes=engine.hatch.go();lastReason=yes?'':engine.hatch.conflict;return yes;
 }
 function board(){
  if(!anchor||!engine.hatch)return false;
  const yes=engine.hatch.board();if(yes)lastReason='';else if(engine.hatch.conflict)lastReason=engine.hatch.conflict;return yes;
 }
 return {activate,join,leave,board,tick,snapshot,terrain,
  disembark:(p,yaw)=>!!(anchor&&state().mode==='mini'&&engine.hatch?.disembark?.(p,yaw)),
  clearParkNotice(){if(!anchor)lastReason='';},
  retireWaterNotice(s){
   // Leaving real water retires only that obsolete E refusal. An accepted
   // shore transition neither retries the input nor dismisses other advice.
   if(anchor||lastReason!==splitReason.wet||s.mode!=='land')return;
   const q=support(s.x,s.z,s.y+5.8,s.profile);
   if(q&&Number.isFinite(q.y)&&(q.water===null||Number.isFinite(q.water)&&q.y>=q.water))lastReason='';
  },
  get hatch(){return anchor?engine?.hatch?.snapshot()??null:null},get reason(){return miniAssemblyHint(lastReason,language())},
  get recallGuide(){return recall?.point??null},get audioFrame(){return anchor?engine:null},get active(){return !!anchor},get anchor(){return anchor&&{...anchor}}};
}
