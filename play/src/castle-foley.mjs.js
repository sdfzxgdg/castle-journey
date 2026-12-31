import {fluid} from './fluid-drive.mjs.js';
// Self-contained original procedural Foley. No imported recording, model,
// autoplay or gameplay state mutation. Feed exactly once per physics tick,
// AFTER pose.update. This module owns neither the driver nor the clock.
const {abs,min,max,PI,sin,cos,exp,pow,sqrt}=Math;
const sat=x=>min(1,max(0,x)),TAU=2*PI;
// Original 7.14 m/s sound was authored for ordinary swimming. Preserve
// its quiet-to-cruise mix, then spend the remaining audible range up to
// this actual hull's boosted water limit, not an older gait ceiling.
const miniCruiseSound=fluid.miniSea/7.14;
const miniSwimSound=speed=>speed<=fluid.miniSea?speed/7.14:
  miniCruiseSound+(1-miniCruiseSound)*sat((speed-fluid.miniSea)/(fluid.miniSeaBoost-fluid.miniSea));
const solids=new Set(['rock','stone','sky-stone','metal','bridge']);
const flying=(q)=>['depart','arrive','air'].includes(q.mode)||
 (q.airMode&&q.airMode!=='ground')||q.air>.0001;
// Root angular speed already belongs to the filtered visual response:
 // the fitted stroke is radians and its clock is radians per second.
 // An identical packed sail/wood voice loads more under the wider or
 // faster downstroke. Keep preparation / landing and every other sound
 // on their original cue. No keyboard input, pitch or out-of-band click.
function wingAirLoad(a){
 if(!(Number.isFinite(a?.stroke)&&a.stroke>=0&&Number.isFinite(a.rate)&&a.rate>0))return null;
 const work=a.stroke*a.rate-2.46; // normal open-air cruise reference
 return .90+(work<0?.24:.135)*Math.tanh(work/(work<0?.95:.55));
}
export function acousticFrame(diag,rig,s,ground='soil',stage='closed'){
 const mini=diag.mode==='mini';
 return {mini,mode:diag.mode,air:diag.air,airMode:diag.airMode,launch:diag.launch??null,wet:diag.wet,spread:diag.spread,
   speed:s.speed??s.v??0,vy:s.vy??0,x:s.x,z:s.z,y:s.height??s.y,run:diag.run??diag.amount,pivot:diag.pivot??0,ground,stage,
   wing:rig.wings[0].s*rig.wings[0].shoulder.rotation.z,
   wingAirGain:diag.mode==='air'?wingAirLoad(diag.aerial):null,
   legs:(diag.feet??diag.legs).map((p,k)=>({s:p.s,z:p.side??p.z,planted:p.planted,load:p.load,cycle:p.cycle,kick:rig.legs[k].ankle.z}))};
}

// A rig's native landing cycle is stronger evidence than a one-frame
// IK contact dropout. Old rigs/mini fall back to a sustained dry release.
function footEdges(){
 let feet=[];
 function rebase(q,t){
   feet=q?.legs.map(l=>({loaded:l.planted&&l.load>0,cycle:l.cycle,offAt:t,last:-Infinity}))??[];
 }
 function feed(q,t){
   return q.legs.map((l,k)=>{
     const f=feet[k],loaded=l.planted&&l.load>0;
     if(!f)return false;
     if(!loaded){if(f.loaded)f.offAt=t;f.loaded=false;return false;}
     const native=Number.isInteger(l.cycle);
     // Newly supported cycle may first report zero load / unreachable
     // immediately before it becomes a true load-bearing sole.
     const edge=native ? l.cycle!==f.cycle : !f.loaded&&t-f.offAt>=.042&&t-f.last>=.10;
     f.loaded=true;if(native)f.cycle=l.cycle;
     if(edge)f.last=t;
     return edge;
   });
 }
 return {feed,rebase};
}

export function castleContacts(emit){
 let previous=null,older=null,launched=false,descent=0,release=-1,bed=-1,currentBed='',count=0,wingAt=-1,hopPending=false,hopDescent=0;
 const cool=Array(4).fill(-1),dryFeet=footEdges();
 function reset(){previous=older=null;launched=false;descent=0;hopPending=false;hopDescent=0;release=bed=wingAt=-1;cool.fill(-1);dryFeet.rebase();currentBed=''}
 function feed(t,q){
   if(!q||(q.stage&&q.stage!=='closed')||!['land','swim','mini','full','air','depart','arrive'].includes(q.mode)){
     reset();return;
   }
   let p=previous;
   if(!p||q.mini!==p.mini||Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)>3){
     reset();previous=q;dryFeet.rebase(q,t);return;
   }
   const airborne=!!flying(q),wet=q.wet>.002||q.mode==='swim'||q.ground==='water';
   const speed=abs(q.speed);
   const pace=sat((q.mini&&wet?miniSwimSound(speed):speed/(q.mini?12.4:wet?18.5:5.8))+
     (!q.mini&&!airborne&&!wet?.18*sat(q.pivot??0):0));
   const dry=!airborne&&!wet&&!q.hopAir;
   const goodDry=dry&&!p.hopAir&&(p.wet??0)<=.002&&!flying(p);
   let dryEdge=[];
   if(goodDry)dryEdge=dryFeet.feed(q,t);
   else dryFeet.rebase(q,t);
   const send=(kind,gain,side=0,leg=-1)=>emit({kind,t,mini:q.mini,leg,pace,material:solids.has(q.ground)?'stone':'soil',
     gain,pan:.21*side,...(leg>=0?{load:q.legs[leg].load,cycle:q.legs[leg].cycle}:{}),variant:(count++*3+max(0,leg))%5});
   const arriving=q.mode==='arrive'||q.airMode==='landing',leaving=q.mode==='depart'||q.airMode==='launch'||!!q.launch;
   if(airborne&&q.mini){reset();return} // Invalid input: no flight voices or ground feet.
   if(q.mini){
     if(wet){hopPending=false;hopDescent=0;}
     else if(q.hopAir){
       if(!p.hopAir){send('mini-push',.56+.13*pace);hopPending=true;hopDescent=0;}
       hopDescent=max(hopDescent,-q.hopV);
     }else if(hopPending&&q.legs.some(l=>l.planted&&l.load>0)){
       send('mini-touch',.88+.19*sat(hopDescent/3.1));release=t+.064;
       hopPending=false;hopDescent=0;
     }
   }else{
     if(leaving&&p.mode!=='depart'&&p.airMode!=='launch'&&!p.launch)launched=false;
     if(leaving&&q.spread>.045&&p.spread<=.045)send('brace',.77);
     if(leaving&&!launched&&(q.launch?!q.launch.grounded&&q.vy>.05:q.vy>.05||q.air>.001)){
       launched=true;send('launch',wet?.59:.93);
     }
     if(arriving)descent=max(descent,-q.vy);
     const touch=(p.mode==='arrive'&&!airborne)||
       (p.airMode==='landing'&&p.air>.0001&&q.air<=.0001);
     if(touch){
       send(wet?'kick':'land',.84+.22*sat(descent/6.6));
       release=t+.19;descent=0;launched=false;
     }
     // One stroke as the shoulder reverses into the power half-cycle.
     const downbeat=q.launch
       ?q.launch.downstroke&&(!p.launch?.downstroke||p.launch.beat!==q.launch.beat)
       :older&&p.wing>older.wing&&q.wing<=p.wing;
     if(airborne&&q.spread>.7&&downbeat&&t>wingAt){
       send('wing',q.wingAirGain??(.71+.23*q.air));wingAt=t+.48;
     }
   }
   const texture=airborne&&(q.air>.015||q.spread>.38)?'air':
      !airborne&&!q.hopAir&&wet&&pace>.025?'wake':'';
   if(texture&&(texture!==currentBed||t>=bed)){
     const strength=texture==='air'?.38+.39*q.air+.19*sat(abs(q.vy)/5):(.33+.6*pace)*(q.mini?.79:1);
     send(texture,strength,(count%2?1:-1)*.65);bed=t+.325;
   }
   currentBed=texture;
   if(!airborne&&!q.hopAir&&t>release)for(const [k,l] of q.legs.entries()){
     if(t<cool[k])continue;
     if(wet){
       // Peak forward ankle reach, then water displaced on the back stroke.
       if(q.wet>.55&&pace>.025&&older&&p.legs[k].kick>older.legs[k].kick&&l.kick<=p.legs[k].kick){
         send('kick',(.48+.41*pace)*(q.mini?.72:.89),l.s,k);cool[k]=t+.35;
       }
     }else if(pace>.022&&dryEdge[k]){
       const load=.65+.35*sat(l.load);
       send('step',(.53+.44*sqrt(pace))*load*(l.z>0?1:.83)*(q.mini?.79:1)*(l.s>0?.84:1),l.s,k);
       cool[k]=t+.087;
     }
   }
   older=p;previous=q;
 }
 return {feed,reset};
}

// Fixed-rate mono voices, diffuse stereo placement at the output bus. Five
// seeded mallet/plate responses per class. Free-running noise is generated
// off the audio thread and can be cached ahead of first use.
export const hz=48000;
export function voice({kind,mini=false,variant=0,material='stone'}){
 const lengths={step:mini?.27:.45,kick:.66,wake:.82,air:.86,wing:.74,brace:.68,launch:1.04,land:.94};
 if(!(kind in lengths)||mini&&['air','wing','brace','launch','land'].includes(kind))throw Error('No such castle voice');
 const out=new Float32Array(Math.ceil(hz*lengths[kind]));
 let seed=(671273+317*variant+101*Number(mini)+kind.charCodeAt(1)*53)>>>0;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pitch=.96+.08*random(),stone=material==='stone';
 const r=(lo,hi)=>lo+(hi-lo)*random();
 function ring(start,f,amp,tau,bend=0,attack=.00068){
   const n=Math.round(start*hz),N=min(out.length-n,Math.ceil(8*tau*hz));
   let phase=0;
   const a=1/(tau*hz),b=1/(hz*attack),freq=TAU*f*pitch/hz;
   for(let i=0;i<N;i++){
     phase+=freq*(1+bend*exp(-i*a*5));
     out[n+i]+=amp*(1-exp(-i*b))*exp(-i*a)*sin(phase);
   }
 }
 // Two-pole constant-peak resonant noise with a rounded rise and a
 // critically short release for the strike. No tonal percussion loops.
 function noise(start,f,q,amp,tau,attack=.0015){
   const w=TAU*f*pitch/hz,alpha=sin(w)/(2*q),a=2*cos(w)/(1+alpha),b=(alpha-1)/(1+alpha);
   const c=alpha/(1+alpha),n=Math.round(start*hz),N=min(out.length-n,Math.ceil(8*tau*hz));
   let x1=0,x2=0,y1=0,y2=0;
   for(let i=0;i<N;i++){
     const x=random()*2-1,y=c*(x-x2)+a*y1+b*y2;
     x2=x1;x1=x;y2=y1;y1=y;
     out[n+i]+=amp*y*exp(-i/(hz*tau))*(1-exp(-i/(hz*attack)));
   }
 }
 function iron(start,pitchScale,gain,decay){
   // Short, inharmonic, damped partials of the foot plate, plus two
   // separate bolted shell transients after compression.
   for(const [f,a,d] of [[174,.109,.044],[319,.088,.057],[518,.083,.036],
     [811,.059,.028],[1281,.041,.052],[1976,.022,.021],[2931,.024,.012]]){
     ring(start+r(0,.002),f*pitchScale*r(.98,1.02),gain*a,d*decay,.013);
   }
   for(let k=0;k<3;k++){
     const t=start+(.021+k*.021+r(0,.009))*decay,b=gain*(1-.25*k);
     noise(t,1860,1.9,b*.128,.009,.00058);
     ring(t,703*pitchScale*r(.93,1.07),b*.039,.021*decay);
     ring(t,1467*pitchScale*r(.94,1.04),b*.034,.032*decay);
   }
 }
 if(kind==='step'||kind==='land'){
   const landing=kind==='land',size=mini?1.44:landing?.85:1;
   const gap=mini?.62:landing?1.67:1;
   const scale=landing?1.31:1;
   // Thump and cavity pressure: pitch settles as the foot loads. Two
   // wider noise bodies prevent a pitched bass drum from carrying the hit.
   ring(.002,59*size,.203*scale,.051*gap,.85,.003);
   ring(.006,98*size,.151*scale,.044*gap,.42,.002);
   noise(.0015,119*size,.85,2.8*scale,.054*gap,.003);
   noise(.004,270*size,.71,1.14*scale,.057*gap,.004);
   noise(0,stone?1315:634,.75,stone?.49:.38,.014*gap,.00048);
   noise(.001,stone?3671:2041,1.13,stone?.21:.108,.009*gap,.00033);
   if(!stone)noise(.019,334,.86,.58,.062,.012);
   iron(.003,size,stone?1:.57,gap);
   // The shoe stops at the ground but the roof and retaining clips don't.
   // Give the larger structure a longer, uneven secondary settling tail.
   const slack=mini?.041:.072,metal=stone?1:.69;
   noise(slack*.38,mini?301:117,1.2,mini?.62:1.39,mini?.045:.09,.01);
   for(let j=0;j<4;j++){
     const t=slack*r(.63,1.71),a=metal*r(.033,.064);
     ring(t, size*[583,959,1431,2117][j]*r(.921,1.09),a,mini?.027:.045,.031);
     noise(t,mini?2620:1860,1.12,.203,.014,.00049);
   }
   if(!mini){
     ring(.042,93,.059,.092,.06,.013);
     ring(.006,42,.095,.061,.22,.002);
   }
   if(landing){
     noise(.042,204,.7,2.17,.075,.002);iron(.046,.94,1,.89);
     noise(.125,94,1.1,1.26,.139,.019);iron(.146,.83,.6,1.22);
   }
 }else if(kind==='brace'){
   // Piston drag and straining of the deck before the legs release.
   noise(0,231,.78,.82,.26,.076);noise(.08,1200,1.5,.38,.21,.11);
   for(const t of [.022,.083,.176,.285,.389]){
     ring(t,r(139,191),.086,.034,-.071);
     noise(t,914,.93,.31,.014);
   }
   iron(.239,.86,.44,1.36);iron(.372,.78,.52,.93);
 }else if(kind==='launch'){
   noise(0,94,.68,2.5,.119,.008);noise(.006,215,.87,.94,.087);
   ring(0,75,.22,.087,.35);iron(0,.98,.84,1.17);
   noise(.014,891,.69,.71,.18,.042);noise(.053,3318,.87,.216,.16,.05);
   noise(.053,263,.94,1.44,.18,.068);iron(.176,1.09,.27,.71);
 }else if(kind==='kick'){
   const k=mini?1.36:1;
   noise(.003,120*k,1.31,1.52,.127,.011);noise(.006,375*k,.95,.66,.138,.016);
   noise(.019,1922*k,.96,.211,.117,.018);noise(.034,4834,.94,.089,.161,.038);
   for(let j=0;j<9;j++){
     const delay=r(.011,.138);
     ring(delay,r(139,413)*k,.079,r(.011,.023),-.37,.0011);
   }
   for(let j=0;j<78;j++){
     const t=r(.008,.38),f=r(255,1160)*k;
     ring(t,f,.073*exp(-t/.254),r(.005,.015),-.37,.00077);
   }
 }else if(kind==='wing'){
   noise(0,137,.89,1.86,.22,.067);
   noise(.013,441,.95,.64,.188,.071);noise(.079,2214,.91,.144,.162,.073);
   for(const t of [.08,.103,.174,.22]){
     noise(t,342,.83,.47,.033);noise(t+.002,1750,.76,.174,.019);
   }
   iron(.026,.73,.27,1.3);
 }else{
   const spray=kind==='wake';
   noise(0,spray?181:111,.81,spray?.82:.96,.77,.163);
   noise(.009,spray?753:439,.82,spray?.264:.31,.56,.138);
   noise(.012,spray?3596:2197,.88,spray?.068:.051,.63,.133);
   if(spray)for(let j=0;j<100;j++){
     const t=r(.005,.78);
     ring(t,r(310,1300),r(.013,.042),r(.003,.016),-.31,.001);
   }
   for(let i=0;i<out.length;i++)out[i]*=sin(PI*i/out.length)**1.34;
 }
 // High pass rumble below the audible fundamental. Smoothly cap only
 // individual samples; use one fixed mixer gain across both hulls.
 let lp=0;
 for(let i=0;i<out.length;i++){
   lp+=.0043*(out[i]-lp);out[i]=Math.tanh((out[i]-lp)*1.21)*sat((out.length-i)/520);
 }
 return out;
}

export function castleBus(ctx,destination=ctx.destination,sample=voice){
 const master=ctx.createGain(),cache=new Map(),live=new Set();
 master.gain.value=.63;master.connect(destination);
 function buffer(e){
   const id=[e.kind,e.mini,e.kind==='step'||e.kind==='land'?e.material:'',e.variant].join('/');
   if(cache.has(id))return cache.get(id);
   const samples=sample(e),b=ctx.createBuffer(1,samples.length,hz);
   b.getChannelData(0).set(samples);cache.set(id,b);return b;
 }
 function play(e,when=ctx.currentTime){
   const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?.();
   s.buffer=buffer(e);s.playbackRate.value=(e.rate??1)*(1+.064*(e.pace-.54));
   s.connect(g);g.gain.value=e.gain;
   if(p){p.pan.value=e.pan;g.connect(p);p.connect(master)}else g.connect(master);
   live.add(s);s.onended=()=>{live.delete(s);s.disconnect();g.disconnect();p?.disconnect();};
   // A retained pin is a short transient, not a full foot resonance.
   if(e.span){
     const tail=e.span/s.playbackRate.value;
     g.gain.setValueAtTime(e.gain,when);
     g.gain.setValueAtTime(e.gain,when+tail*.73);
     g.gain.linearRampToValueAtTime(0,when+tail);
     s.start(when,e.offset??0,e.span);
   }else s.start(when);
 }
 function silence(){
   for(const source of live){try{source.stop();}catch{}source.disconnect();}
   live.clear();
 }
 return {play,master,buffer,silence,refreshSamples:()=>cache.clear(),get voices(){return cache.size},
   dispose(){silence();master.disconnect();cache.clear()}};
}
