import {acousticFrame,castleBus,castleContacts} from './castle-foley.mjs.js';
import {selectCue,unpack} from './castle-bank.mjs.js';
import {recoveryVoice} from './castle-audio-fallback.mjs.js';
import {soleMass,weightCue} from './castle-weight-study.mjs.js';
import {fullSoleMixer,fullSoleSurface,fullSoleSample,isFullSoleVoice} from './castle-heavy-steps.mjs.js';
import {movingAirAndWater,mechanismSample} from './castle-audio-motion.mjs.js';
import {assemblyVoice} from './castle-assembly-audio.mjs.js';
import {hullMaterial} from './field-ground77.mjs.js';

// Use only after the canonical solver has applied its joint transforms.
// The automatic walk-out uses the same shoe contacts as piloted travel.
export function miniAcousticFrame(engine,rig,s,ground='soil',stage='closed'){
 const diag=engine?.motion?.diag;
 const walkingOut=engine?.state?.mode==='split'&&engine.state.emerging;
 if((!walkingOut&&engine?.state?.mode!=='mini')||diag?.mode!==engine?.state?.mode||diag?.legs?.length!==4)return null;
 const hop=engine.motion.hop;
 return {...acousticFrame(walkingOut?{...diag,mode:'mini'}:diag,rig,s,ground,stage),
   hopAir:!!hop?.live&&hop.phase==='bound',hopV:hop?.vy??0};
}

// Resolve the material only at a physical contact. Hull and person use
// the same surveys; the existing full-sole mixer still owns its headroom
// and the packed mini voices preserve their original gait and mass.
function contactSurface(state,foot,support){
 return hullMaterial(state,foot,support,fullSoleSurface);
}
export function castleAudio(output,support,repl=globalThis){
 let context=null,bus=null,clock=0,wall=-Infinity,bank=null,installed=null,status='preload',state=null,playbackPace=1,soleFrame=null;
 // While walking outside the sound is heard from the traveller, not the helm.
 let listener=null
 function emit(cue,at){
  if(!listener)return bus.play(cue,at)
  const dx=state.x-listener.x,dz=state.z-listener.z
  const d=Math.max(1,Math.hypot(dx,dz,state.y-listener.y))
  if(d>95)return
  const side=(dz*Math.sin(listener.yaw)-dx*Math.cos(listener.yaw))/d
  bus.play({...cue,gain:cue.gain*Math.min(.57,8/d)*Math.min(1,(95-d)/33),
   pan:.8*side+.16*(cue.pan||0)},at)
 }
 let flow=null,detailAt=-Infinity,pivot=0,waterLoad=0;
 const heavySoles=fullSoleMixer();
 const queued=new Map(),lastContact=new Map(),gap={release:.083,impact:.095,seat:.058,lock:.18};
 function assembly(e){
  const o=output();
  if(!o||o.ctx.state!=='running'||o.destination.gain?.value===0||repl.document?.visibilityState==='hidden')return;
  const cue=assemblyVoice(e);
  if(!cue)return;
  const prior=queued.get(e.kind);
  if(!prior){queued.set(e.kind,{cue,late:e.late,mass:cue.score});return;}
  // Simultaneous mirrored catches share one strike, centred between the
  // contacts. Do not bias the stereo image toward the first array element.
  const mass=prior.mass+cue.score;
  const centre=(prior.cue.pan*prior.mass+cue.pan*cue.score)/(mass||1);
  if(cue.score>prior.cue.score){prior.cue=cue;prior.late=e.late;}
  if(e.kind==='seat'||e.kind==='release')prior.cue.pan=centre;
  prior.mass=mass;
 }
 // A preview gateway can return login HTML or no small media asset.
 // Audiovisual controls must remain usable. Enable the lightweight, native
 // voice immediately and replace it only after a verified bank arrives.
 if(repl.AudioContext||repl.webkitAudioContext){
  if(repl.fetch)repl.fetch(new URL('../assets/audio/castle-foley.pcm',import.meta.url),{
    credentials:'same-origin',cache:'no-cache'
  }).then(r=>{
    if(!r.ok||/text\/html/i.test(r.headers?.get('Content-Type')??''))throw Error('Castle Foley bank unavailable');
    return r.arrayBuffer();
  }).then(b=>{bank=unpack(b);status='packed';}).catch(()=>{status='recovery';});
  else status='recovery';
 }
 function sample(e){
  if(isFullSoleVoice(e))return fullSoleSample(e);
  if(e.kind==='sole-mass')return soleMass(e.variant);
  if(e.kind==='lock'||e.kind==='vent'||e.kind==='latch'||e.kind.startsWith('scrub:')||e.kind.startsWith('grain:'))return mechanismSample(e);
  return installed?installed.sample(e):recoveryVoice(e);
 }
 const contacts=castleContacts(e=>{
  // The fluid layers are continuous. Keep real paddle and wing beats,
  // suppress both kinds of legacy 325 ms texture retrigger.
  if(e.kind==='wake'||e.kind==='air')return;
  if(e.kind==='kick'&&e.leg>=0){
   if(!waterLoad)return;
   e.gain*=waterLoad*(.59+.29*Math.sqrt(e.pace));
  }
  // This one voice replaces the packed plate strike and old added sub layer
  // only for a real, full-size, load-bearing dry walking contact at 1x.
  if(e.kind==='step'&&state?.mode==='land'&&!state.mini&&!e.mini&&playbackPace===1&&e.leg>=0&&e.load>0){
   const surface=contactSurface(state,soleFrame?.[e.leg],support);
   const cue=heavySoles.cue(e,surface,wall);
   if(cue){
    if(cue.gain>0)emit(cue,wall);
    // One secondary response per loaded pair, never a synthetic gait.
    if(cue.gain>.18&&wall>detailAt){
     const rub=pivot>.18;
     const gain=Math.min(.58,cue.gain*(.32+.13*e.pace+.22*pivot));
     emit({...cue,kind:(rub?'scrub:':'grain:')+surface,gain,pan:e.pan*1.52},wall+.009);
     detailAt=wall+.143;
    }
    return;
   }
  }
  // A material lookup is only needed at impact, never on every gait tick.
  // The mini's same shoes push and catch its short hop. Re-use the
  // original PCM with a shorter attack or slower, heavier landing tone.
  if(e.kind==='mini-push'||e.kind==='mini-touch'){
   e.rate=e.kind==='mini-touch'?.89:1.11;e.kind='step';
  }
  if(e.kind==='step'||e.kind==='land'){
   const material=contactSurface(state,soleFrame?.[e.leg],support);
   e.material=material==='stone'||material==='wood'?'stone':'soil';
   const rate=material==='wood'?.91:material==='mud'?.88:material==='sand'?.94:1;
   e.rate=(e.rate??1)*rate;
  }
  // Keep the mechanical downstroke tied to the rig. Leave space for the
  // continuous air bed and let the load, not a click track, set the emphasis.
  if(e.kind==='wing'){
   const load=state?.mode==='air'?.53:.74
   const k=Math.sin(e.t*1.37+.32*Math.sin(e.t*.53))
   e={...e,gain:e.gain*load*(1+.11*k),rate:(e.rate??1)*(1+.035*k)}
  }
  emit(selectCue(e),wall);
  // Real-time gameplay only. Do not pile deep hits on every substep at
  // 6x/10x inspection, nor on an assembly impact or flight landing.
  const amount=state.mode==='land'&&!state.mini&&playbackPace===1&&weightCue(e);
  if(amount)emit(amount,wall);
 });
 function silence(){
  contacts.reset();heavySoles.clear();queued.clear();lastContact.clear();wall=detailAt=-Infinity;bus?.silence();flow?.silence();
 }
 function tick(dt,view,pose,pace=1,mini=null,ear=null){
  const o=output();
  if(!o||o.ctx.state!=='running'||o.destination.gain?.value===0||repl.document?.visibilityState==='hidden'){if(wall!==-Infinity||queued.size)silence();return;}
  if(context!==o.ctx){
   flow?.silence();flow=movingAirAndWater(o.ctx,o.destination);
   contacts.reset();heavySoles.clear();wall=detailAt=-Infinity;
   bus?.dispose();context=o.ctx;installed=bank;bus=castleBus(context,o.destination,sample);
  }else if(installed!==bank){
   // Already playing fallback impacts keep their own buffer until the
   // natural tail ends. Only later contacts consult the new bank.
   installed=bank;bus.refreshSamples();
  }
  // advance once per fixed physics tick, not at display refresh rate. On
  // an underrun re-anchor without making up beats in the old wall time.
  const now=context.currentTime;
  clock+=dt;
  wall=Math.min(now+.085,Math.max(now+.017,wall+dt/Math.max(1,pace)));
  for(const [kind,{cue,late}] of queued){
   if(clock-(lastContact.get(kind)??-Infinity)>=gap[kind]){
    lastContact.set(kind,clock);
    bus.play(selectCue(cue),Math.max(now+.008,wall-(late??0)/Math.max(1,pace)));
   }
  }
  queued.clear();
  const s=state=view?.s;playbackPace=pace;soleFrame=pose?.diag?.feet;
  listener=Number.isFinite(ear)&&view?.stage==='foot'&&view.foot&&s?.mode==='land'&&!s.mini?{...view.foot,yaw:ear}:null
  if(!s||view.stage!=='closed'&&!listener){flow.follow(null,null,dt,wall);contacts.feed(clock,null);return;}
  const ground=s.mode==='swim'?'water':'soil';
  const q=s.mini?miniAcousticFrame(mini,pose.actor.rig,s,ground,view.stage):
    acousticFrame(pose.diag,pose.actor.rig,s,ground,listener?'closed':view.stage);
  pivot=Math.abs(q?.pivot??0);
  waterLoad=q&&(q.mini||q.mode==='swim')?Math.min(1,q.wet??0):0;
  flow.follow(q,s,dt,wall);
  contacts.feed(clock,q);
 }
 return {tick,silence,assembly,get flowVoices(){return flow?.live??0;},get bankState(){return status;}};
}
