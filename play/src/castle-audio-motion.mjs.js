// Original mechanical and fluid Foley. One-shot material detail is gated by
// the existing sole mixer. The two free-running fluid layers never chase
// the animation clock or change playback rate with Shift.
import {fluid} from './fluid-drive.mjs.js'
import {hz} from './castle-foley.mjs.js'
const {abs,sin,cos,exp,min,max,PI}=Math
const unit=x=>min(1,max(0,x)),tau=2*PI
const random=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1)
const surfaces={
 // resonant grit, backing cavity, grain strength, dry rubbing friction
 stone:[2030,411,.28,.26],wood:[1060,223,.18,.16],mud:[343,155,.32,.14],
 grass:[1315,261,.14,.095],sand:[1845,352,.16,.21]
}

export function mechanismSample(e){
 const latch=e.kind==='latch',release=e.kind==='vent',lock=e.kind==='lock'
 const rub=e.kind.startsWith('scrub:')
 const [grit,body,grain,friction]=surfaces[e.kind.split(':')[1]]||surfaces.stone
 const v=e.variant??0,r=random(7489+v*987+Math.round(grit))
 const pcm=new Float32Array(Math.ceil(hz*(lock?.58:release?.31:latch?.36:rub?.295:.369)))
 // Damped partials of two separate jaws and the enclosed air behind them.
 function tap(delay,f,amp,life){
  const start=Math.floor(hz*delay),w=tau*f*(1+.025*r())/hz,fall=exp(-1/(life*hz))
  for(let i=start,g=amp;i<pcm.length&&g>1e-5;i++,g*=fall)
   pcm[i]+=g*min(1,(i-start)/34)*sin((i-start)*w)
 }
 function brush(delay,f,amp,attack,life){
  const start=Math.floor(hz*delay),a=1-exp(-tau*f/hz),b=1-exp(-tau*f*.28/hz)
  const fall=exp(-1/(life*hz)),rise=1/(attack*hz)
  let hi=0,lo=0
  for(let i=start,g=amp;i<pcm.length&&g>1e-5;i++,g*=fall){
   const x=r()
   hi+=a*(x-hi);lo+=b*(x-lo)
   pcm[i]+=g*min(1,(i-start)*rise)*(hi-lo)
  }
 }
 if(lock){
  // Two locking dogs share one loaded crossbeam. The brief metal-on-metal
  // rasp closes into a low, damped frame, with a little slack in the bolt.
  brush(0,1820,.94,.001,.021)
  tap(.001,309,.16,.047);tap(.003,856,.09,.042)
  tap(.004,118,.23,.072);tap(.008,69,.21,.092)
  brush(.007,321,1.3,.004,.086)
  tap(.029,465,.12,.031);tap(.031,1347,.073,.026)
  brush(.028,3560,.77,.0006,.016)
  tap(.066,178,.077,.05);brush(.074,1920,.36,.001,.018)
 }else if(latch){
  // Each joint seats once. A timber tenon beds with a short scuff;
  // metal guides ring more, heavy wing bearings take up slack twice.
  const wood=v===0,wing=v===2,contact=wood?.011:wing?.022:.006;
  brush(0,wood?1060:3110,.72,.001,.016)
  brush(.002,wood?446:753,1.06,.003,.046)
  brush(contact,wood?2700:4780,.78,.0004,.010)
  tap(contact,wood?257:wing?164:380,.111,.028)
  tap(contact+.001,wood?116:wing?87:153,.123,.056)
  tap(contact+.002,wood?397:wing?623:955,.058,wood?.017:.046)
  if(wood){
   brush(.026,1760,.48,.007,.039)
   tap(.034,641,.037,.020)
  }else{
   tap(contact+.008,wing?1164:1871,.039,.049)
   brush(.042,2470,.54,.001,.024)
   tap(.044,wing?283:587,.071,.035)
   if(wing)brush(.062,525,1.2,.003,.058)
  }
 }else if(release){
  const catchTime=.019+.003*r()
  brush(0,2780,.86,.0006,.009)
  tap(.001,1013,.13,.023)
  tap(.003,2210,.064,.019)
  tap(catchTime,402,.22,.023)
  tap(catchTime+.002,1674,.132,.038)
  brush(catchTime,3684,.63,.001,.015)
  brush(catchTime+.004,3350,.35,.024,.068)
 }else{
  // Shearing contact while pivoting, or grain crushed under the shoe.
  brush(0,grit,rub?1.8*friction:1.84*grain,.003,rub?.085:.032)
  brush(.011,body,.42,.006,.045)
  for(let n=0;n<(rub?10:5);n++){
   const t=.005+(r()+1)*(rub?.08:.035)
   brush(t,grit*(1+.38*r()),(rub?friction:grain)*(1.13+.52*r()),.0009,.007)
  }
  if(!rub){
   const slack=.036+.012*r()
   tap(slack,body,.093,.032)
   brush(slack,1620,.28,.001,.016)
   tap(slack+.012,764,.052,.037)
   tap(slack+.017,1436,.023,.026)
   // A brief pressure bleed, not a free-running hiss at idle.
   if(v===2)brush(.067,2390,.146,.031,.081)
  }
 }
 for(let i=0;i<pcm.length;i++)pcm[i]=Math.tanh(pcm[i])*min(1,(pcm.length-1-i)/973)
 return pcm
}

// Build two decorrelated, non-commensurate loops. Crossfade an actual
// continuation into the head, so sample and slope remain natural at wrap.
export function flowSample(water,spray){
 const rate=24000,n=water?spray?65743:81877:spray?77641:86069,fade=4080
 const r=random(92137+n),a=1-exp(-tau*(spray?water?4680:2030:water?354:177)/rate)
 const b=1-exp(-tau*(spray?water?690:380:water?54:47)/rate)
 const data=new Float32Array(n+fade)
 let hi=0,lo=0,swirl=0
 for(let i=0;i<data.length;i++){
  const x=r()
  hi+=a*(x-hi);lo+=b*(x-lo);swirl+=(r()-swirl)*.00096
  data[i]=(hi-lo)*(.83+.17*Math.tanh(54*swirl))
 }
 if(water&&spray){
  // Rising, individually damped bubbles in the aerated bow wave.
  for(let j=0;j<256;j++){
   const start=Math.floor((1+r())*.5*data.length),w=(960+r()*689)*tau/rate
   const amp=.09+.066*r(),fall=exp(-1/(rate*(.010+.005*r())))
   let p=0
   for(let i=start,g=1;i<data.length&&g>.001;g*=fall,i++){
    p+=w*(1-.39*g)
    data[i]+=amp*min(1,(i-start)/38)*g*sin(p)
   }
  }
 }
 for(let i=0;i<fade;i++){
  const f=.5*PI*i/(fade-1)
  data[i]=cos(f)*data[i+n]+sin(f)*data[i]
 }
 let energy=0
 for(let i=0;i<n;i++)energy+=data[i]*data[i]
 const scale=.05/Math.sqrt(energy/n)
 for(let i=0;i<n;i++)data[i]*=scale
 return {rate,pcm:data.subarray(0,n)}
}

export function movingAirAndWater(ctx,destination){
 const cache=new Map(),tails=new Set()
 let current=null,last=null
 function layer(water,spray,at){
  const key=2*Number(water)+Number(spray)
  if(!cache.has(key)){
   const {rate,pcm}=flowSample(water,spray)
   const b=ctx.createBuffer(1,pcm.length,rate)
   b.getChannelData(0).set(pcm);cache.set(key,b)
  }
  const source=ctx.createBufferSource(),amp=ctx.createGain(),pan=ctx.createStereoPanner?.()
  source.buffer=cache.get(key);source.loop=true
  source.connect(amp);amp.gain.value=0
  if(pan){amp.connect(pan);pan.connect(destination)}else amp.connect(destination)
  source.onended=()=>{tails.delete(source);source.disconnect();amp.disconnect();pan?.disconnect()}
  tails.add(source);source.start(at)
  return {source,amp,pan}
 }
 function release(at){
  if(!current)return
  for(const {source,amp} of current.layers){
   amp.gain.setTargetAtTime(0,at,.063)
   source.stop(at+.47)
  }
  current=null
 }
 function follow(q,s,dt,at){
  const airborne=q&&!q.mini&&(q.mode==='air'||q.mode==='arrive'||
    q.mode==='depart'&&q.launch?.grounded===false)
  const depth=q&&(!q.mini?q.mode==='swim':!q.hopAir)?unit(q.wet??0):0
  const wet=depth>.002&&!airborne
  const jump=last&&q&&Math.hypot(last.x-q.x,last.z-q.z,last.y-q.y)>3
  const yaw=s?.yaw??0,diff=last&&!jump?yaw-last.yaw:0
  const turn=Math.tanh(Math.atan2(sin(diff),cos(diff))/max(.001,dt))
  last=q?{x:q.x,y:q.y,z:q.z,yaw}:null
  if(current&&(jump||current.water!==wet||!airborne&&!wet))release(at)
  if(!airborne&&!wet)return
  const speed=abs(q.speed)
  if(!current){
   if(wet&&speed<.08)return
   current={water:wet,layers:[layer(wet,false,at),layer(wet,true,at)]}
  }
  const u=wet?unit(speed/(q.mini?fluid.miniSeaBoost*2:17.55)):
    unit(Math.hypot(speed,q.vy)/(fluid.airBoost*1.7))
  const altitude=unit((s.y??0)/430),bend=abs(turn)
  const load=wet?depth*(q.mini?.74:1):(.87+.13*altitude)
  // Velocity as delivered by the contact solver, including coasting.
  // A small hull wash settles near silence while afloat. No retrigger at turns.
  const pressure=wet?.019+.56*Math.sqrt(u)+.11*u:.093+.207*u+.066*altitude
  const spray=wet?.028*Math.sqrt(u)+.425*u*(1+.38*bend):.025+.186*u*u+.053*bend*u
  for(let i=0;i<2;i++){
   const {amp,pan}=current.layers[i]
   amp.gain.setTargetAtTime(.63*load*(i?spray:pressure),at,i?.072:.118)
   pan?.pan.setTargetAtTime(turn*(i?.47:-.16)*Math.sqrt(u),at,.088)
  }
 }
 function silence(){
  for(const source of tails){source.stop();source.disconnect()}
  tails.clear();last=current=null
 }
 return {follow,silence,get live(){return tails.size}}
}
