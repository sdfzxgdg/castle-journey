import {waterY,height} from '../atlas.mjs.js';const waterAt=(x,z)=>({level:waterY(x,z),sd:height(x,z)-waterY(x,z)});

const PREFIX='full-sole:',HZ=48000,LENGTH=.218,BIN=.008;
const sat=x=>Math.max(0,Math.min(1,x)),TAU=2*Math.PI;
// Frequencies are low modes of a soft impact and the shell/body response,
// not a pitched instrument. Material changes compliance and onset as well.
const materials={
 grass:[56,111,.054,.044,.0037,.044,310,.17,.040],
 mud:[49,101,.068,.049,.0053,.051,207,.25,.029],
 stone:[64,124,.044,.039,.0029,.036,670,.24,.060],
 wood:[58,116,.057,.046,.0036,.047,414,.22,.043],
 sand:[52,106,.058,.044,.0046,.049,360,.23,.033]
};
const woody=new Set(['wood','plank','planks','bridge-wood','wood-bridge','quay-entry','port-pier']);
const hard=new Set(['stone','rock','metal','sky-stone','cape-rock','clock-square-stone','lee-limestone','runway','bridge']);
const sandy=new Set(['sand','white-sand','cove-sand']);
export function fullSoleSurface(state,foot,support,query=waterAt){
 const canUse=foot?.planted&&Number.isFinite(foot.x)&&Number.isFinite(foot.z)&&Math.hypot(foot.x-state.x,foot.z-state.z)<28;
 const x=canUse?foot.x:state.x,z=canUse?foot.z:state.z;
 const q=support?.(x,z,state.y+5.8,state.profile);
 if(woody.has(q?.surface)||woody.has(q?.kind)||q?.material==='wood')return 'wood';
 if(hard.has(q?.surface)||hard.has(q?.kind))return 'stone';
 if(sandy.has(q?.surface)||sandy.has(q?.kind))return 'sand';
 if(q?.kind==='mud'||q?.surface==='mud'||q?.surface==='wet-earth')return 'mud';
 if(q&&Number.isFinite(q.y)){
  const w=query(x,z);
  if(w&&Number.isFinite(w.level)&&Math.abs(q.y-w.level)<1.55&&w.sd>-38&&w.sd<13)return 'mud';
 }
 return 'grass';
}
const bank=new Map();
export function isFullSoleVoice(e){return typeof e.kind==='string'&&e.kind.startsWith(PREFIX);}
function getVoice(e){
 const id=e.kind+'/'+e.variant;
 if(bank.has(id))return bank.get(id);
 const [f0,f1,t0,t1,attack,lag,skin,grit,mechanism]=materials[e.kind.slice(PREFIX.length)]??materials.grass;
 const v=(e.variant??0)-1,n=Math.round(HZ*LENGTH),count=Math.ceil(LENGTH/BIN)+1;
 const pcm=new Float32Array(n),maxima=new Float32Array(count);
 let seed=(0x49c0ffee+1907*(v+1)+173*f0)>>>0,deep=0,mid=0,grain=0,p0=0,p1=0,plate=0,reply=0,body=0;
 const b=f=>1-Math.exp(-TAU*f/HZ),a0=b(86),a1=b(skin),ag=b(skin*1.8);
 for(let i=0;i<n;i++){
  const t=i/HZ,metal=t-lag,tail=1-sat((t-(LENGTH-.029))/.029);
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const x=seed/2147483648-1;
  deep+=(x-deep)*a0;mid+=(x-mid)*a1;grain+=(x-grain)*ag;
  p0+=(f0+1.6*v+5.1*Math.exp(-t/.020))*TAU/HZ;
  p1+=(f1+2.7*v+3.9*Math.exp(-t/.018))*TAU/HZ;
  body+=(f1*1.24-1.17*v)*TAU/HZ;
  plate+=(333+7*v+(skin-400)*.14)*TAU/HZ;
  reply+=(716-14*v+(skin-400)*.26)*TAU/HZ;
  const round=1-Math.exp(-t/attack),thud=.49*Math.sin(p0)*Math.exp(-t/t0);
  const identity=(.360*Math.sin(p1+.47)+.081*Math.sin(body-.38))*Math.exp(-t/t1);
  const pressure=(.78*deep+.30*(mid-deep))*Math.exp(-t/(t0*.92));
  const ground=grit*(.57*(mid-deep)+.43*(grain-mid))*Math.exp(-t/.027);
  const settled=metal<=0?0:(1-Math.exp(-metal/.0052))*Math.exp(-metal/.025);
  const bolts=1.24*mechanism*settled*(.57*Math.sin(plate)+.27*Math.sin(reply)+.48*(grain-mid));
  const y=pcm[i]=Math.tanh((round*(thud+identity+pressure+ground)+bolts)*.95)*tail;
  const k=Math.floor(t/BIN);maxima[k]=Math.max(maxima[k],Math.abs(y));
 }
 for(let i=maxima.length-2;i>=0;i--)maxima[i]=Math.max(maxima[i],maxima[i+1]);
 const r={pcm,maxima};bank.set(id,r);return r;
}
export function fullSoleSample(e){return getVoice(e).pcm;}
export function fullSoleMixer(){
 let prior=[],last=-Infinity;
 return {clear(){prior=[];last=-Infinity;},cue(e,surface,at){
  if(e.kind!=='step'||e.mini||!Number.isInteger(e.leg)||e.leg<0||!(e.load>0)||!Number.isFinite(at))return null;
  if(at<last-1e-6)prior=[];last=at;
  prior=prior.filter(q=>at-q.at<LENGTH);
  let residual=0;
  // Peaks are suffix bounds over the real cached waveforms. Close impacts
  // yield headroom to the already sounding soles; no gait edge is invented.
  for(const q of prior)residual+=q.gain*q.maxima[Math.floor(Math.max(0,at-q.at)/BIN)];
  const variant=((Math.trunc(e.variant??0)%3)+3)%3;
  const cue={...e,kind:PREFIX+(Object.hasOwn(materials,surface)?surface:'grass'),variant,pace:.54,rate:1,pan:e.pan*.65};
  const {maxima}=getVoice(cue),load=Math.sqrt(sat(e.load));
  const demand=(.57+.54*sat(e.gain))*(.81+.23*load);
  cue.gain=Math.max(0,Math.min(demand/(1+.44*residual),(.91-residual)/Math.max(.01,maxima[0])));
  if(cue.gain>0)prior.push({at,gain:cue.gain,maxima});
  return cue;
 }};
}
