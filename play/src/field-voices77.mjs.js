// Small, reusable mono Foley takes. Every take can be rendered identically
// without DOM, timers, a network or an audio device. Frequencies in Hz and
// durations in seconds. All timing of the *next* step comes from the rig.
import {forestTake} from '../inhabitants/voices111.mjs.js'
export const sampleRate=24000
const {min,max,sin,cos,exp,sqrt,PI,tanh,round,ceil,abs}=Math,H=sampleRate,T=2*PI/H
// Mass, heel stiffness, boot cavity, heel-to-toe interval, fabric, prop.
// Character 7 wears hollow rubber boots. The other costume models share
// hide boots: change load and scuff, keep the distinctive carried object.
export const travellers=[
 [.93,.73,139,.042,1270,'cape'],[1.11,1.19,165,.034,952,'wrench'],
 [.87,.71,159,.038,2130,'sewing'],[.83,.94,183,.030,2310,'paper'],
 [.68,.58,145,.054,870,'tags'],[.94,1.04,190,.028,1680,'satchel'],
 [1.17,1.09,128,.039,1140,'rope'],[.84,.79,208,.057,2780,'bucket'],
 [1.32,.88,113,.047,826,'sticks'],[.89,.82,155,.043,1552,'seeds'],
 [.77,.92,203,.032,2978,'leaf']
]
const animalFeet=[[1.27,1.65,238,.017,1070,'hoof'],[1.11,1.24,181,.028,1630,'claw']]
export const personId=i=>Number.isInteger(i)&&i>=0&&i<travellers.length?i:0
// Take length excludes any Web Audio reflection. Long tails have a fixed
// end fade. No per-take peak normalisation, so a quiet fabric stays quiet.
const lengths={
 sole:.31,gear:.39,hand:.24,latch:.28,hinge:.69,rope:.52,canvas:.5,roll:.58,
 paper:.43,chain:.62,splash:.54,under:.64,drop:.27,flock:.62,rush:.64,vent:.67,
 anvil:.56,bell:2.6,horn:1.56,shell:.54,sonar:1.15,wing:.51,fire:.23,rails:.33,
 bird:.47,gull:.72,night:.71,wolf:.58,boar:.53,deer:.45,rattle:.56,
 birdmount:.42,leaves:.58,paws:.25,grain:.39,engine:.6,surf:1.32
}
export const effects=Object.keys(lengths)
export function renderTake(kind,variant=0,role=0,floor='earth'){
 const duration=lengths[kind]
 if(typeof duration!=='number')throw new RangeError('Unknown field effect')
 const out=new Float32Array(round(duration*H)),n=out.length
 let seed=0x75d629
 // Air absorption changes the same call, not the animal making it.
 const sourceRole=kind==='wolf'||kind==='deer'||kind==='boar'?role&7:role
 for(const c of [kind,variant,sourceRole,floor].join('|'))seed=(Math.imul(16777619,seed)^c.charCodeAt(0))>>>0
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const r=(a,b)=>a+rand()*(b-a)
 const pitch=r(.955,1.045),len=r(.91,1.09)
 // Resonant surface struck by a short excitation. A chirp is used only
 // for compliant shells, moving air cavities and animal vocal tracts.
 function mode(t,f,a,d,bend=0,on=.0009){
  let phase=0,tail=1,up=1,shift=bend
  const i0=round(t*H),end=min(n,i0+ceil(6*d*H)),w=f*T*pitch
  const k=exp(-1/(d*H)),ka=exp(-1/(on*H)),kb=exp(-3/(d*H))
  for(let i=i0;i<end;i++){
   phase+=w*(1+shift)
   out[i]+=a*tail*(1-up)*sin(phase)
   tail*=k;up*=ka;shift*=kb
  }
 }
 // Constant-energy two-pole noise burst. Normalise for bandwidth; softer
 // materials change the envelope and impact spectrum independently.
 function noise(t,f,a,d,q=.91,on=.0013){
  const i0=round(t*H),end=min(n,i0+ceil(6*d*H)),w=min(2.58,f*T*pitch)
  const b=sin(w)/(2*q),c=b/(1+b),u=2*cos(w)/(1+b),v=(b-1)/(b+1)
  const k=exp(-1/(d*H)),ka=exp(-1/(on*H)),amp=a*sqrt(c)
  let x1=0,x2=0,y1=0,y2=0,tail=1,up=1
  for(let i=i0;i<end;i++){
   const x=2*rand()-1,y=x-x2+u*y1+v*y2
   x2=x1;x1=x;y2=y1;y1=y
   out[i]+=amp*y*(1-up)*tail
   up*=ka;tail*=k
  }
 }
 function flecks(num,t,span,hz,a,d){
  for(let k=0;k<num;k++)noise(t+r(0,span),hz*r(.62,1.52),a*r(.44,1.18),d*r(.52,1.5),r(.7,2.9),.00028)
 }
 function strike(t,hz,gain,decay,partials){
  noise(t,hz*3.4,.47*gain,.006,.67,.00034)
  for(let j=0;j<partials.length;j++)mode(t+.00011*j,hz*partials[j],gain/(1+j*.72),decay/(1+.36*j),.009,.00041)
 }
 const wood=(t,h,a,d=.023)=>strike(t,h,a,d,[1,2.31,3.82,6.25])
 const brass=(t,h,a,d=.069)=>strike(t,h,a,d,[1,1.483,2.78,4.86])
 const rustle=(t,h,a,d)=>{
  noise(t,h,a,d,1.23,d*.337);noise(t+.017,h*2.51,a*.46,d*.61,.86,d*.27)
 }
 function bubbles(count,t,width,hz,gain){
  for(let i=0;i<count;i++){
   const a=t+r(0,width)
   mode(a,hz*r(.6,2.45),gain*r(.23,1),r(.0036,.015),r(-.38,-.07),.00065)
  }
 }
 function cloth(profile){
  const [, , , ,f,prop]=profile
  rustle(.008,f,.164,.063*len)
  const t=r(.036,.08)
  switch(prop){
   case 'cape':rustle(.047,833,.184,.066);noise(.102,354,.096,.034);break
   case 'wrench':brass(t,1507,.123,.035);brass(t+.029,973,.093,.019);noise(.052,421,.167,.027);break
   case 'sewing':rustle(.064,2030,.214,.061);noise(.03,687,.109,.046);brass(.12,2281,.037,.019);break
   case 'paper':flecks(16,.04,.095,4200,.106,.003);noise(.051,3360,.127,.032);break
   case 'tags':wood(t,621,.116,.017);wood(t+r(.019,.049),931,.091,.02);break
   case 'satchel':noise(t,367,.256,.031);rustle(.052,2662,.157,.061);wood(.09,683,.055);break
   case 'rope':rustle(.014,518,.292,.058);flecks(10,.018,.076,1380,.079,.007);break
   case 'bucket':strike(.03,436,.164,.037,[1,1.78,3.3]);brass(t+.057,1790,.083,.019);break
   case 'sticks':wood(.048,377,.156);wood(t+.025,493,.112);flecks(8,.08,.084,1123,.094,.0081);break
   case 'seeds':flecks(21,.025,.108,3460,.096,.0037);wood(.092,932,.055,.012);break
   case 'leaf':rustle(.072,2254,.204,.075);wood(.105,761,.096,.019);break
  }
 }
 function boot(profile){
  const [load,k,f,delay,h,prop]=profile
  const heel=.001,ball=delay*len
  const hard=floor==='metal'||floor==='stone'
  const timber=floor==='wood'||floor==='stairs'
  const loose=floor==='snow'||floor==='sand'||floor==='leaves'||floor==='mud'
  const hit=load*(hard?1.05:loose?.74:.92)
  const gap=(hard?.00105:timber?.00215:.0027)/k
  // Ground load -> pressure in boot -> second contact under front of sole.
  noise(heel,f*.95,.387*hit,.029*len,.82,gap)
  noise(heel,337*k,.248*hit,.018,.71,gap*.77)
  mode(heel,f*.81,.149*hit,.026,.65,.002)
  noise(heel,(hard?2627:1210)*k,(hard?.208:.091)*hit,.0091,1.16,gap*.35)
  noise(ball,417*k,.22*load,.021,.81,.0026)
  noise(ball+.006,988*k,.135*k,.026,.8,.0041)
  rustle(ball+.021,h,.052,.042)
  // The near-mic sound of cloth and load settling belongs to the gait,
  // even on steps where the separate loose prop never hits its carrier.
  // Keep it behind the boot and vary the delay with the stance.
  switch(prop){
   case 'cape':rustle(ball+.043*len,647,.098,.056);noise(ball+.069,294,.068,.026,1.38);break
   case 'wrench':noise(.029,966,.118,.012,2.2);mode(ball,403,.081,.016,.094);break
   case 'sewing':rustle(.056*len,2236,.112,.054);rustle(.11*len,1480,.073,.035);break
   case 'paper':noise(.022,1033,.111,.012,1.5);rustle(.103*len,3647,.093,.033);break
   case 'tags':rustle(.087*len,806,.057,.034);break
   case 'satchel':noise(.066*len,443,.112,.024);rustle(.037,2079,.06,.026);break
   case 'rope':noise(.078*len,262,.137,.017);noise(.027,1546,.102,.018,1.7);break
   case 'bucket':
    mode(.008,228,.18,.029,.33);noise(.021,938,.184,.016,4.5)
    mode(ball+.017,499,.102,.018,-.33);break
   case 'sticks':noise(.094*len,293,.127,.021);mode(.081*len,405,.043,.019,.21);break
   case 'seeds':flecks(10,.064*len,.052,4272,.058,.003);rustle(.064,1680,.073,.023);break
   case 'leaf':noise(.016,1437,.089,.011);rustle(.069*len,2160,.093,.037);break
   case 'hoof':wood(heel,446,.177,.015);wood(.009,701,.089,.019);break
   case 'claw':
    for(let j=0;j<3;j++)noise(ball+j*.009,2360+j*530,.093,.007,2.3)
  }
  switch(floor){
   case 'earth':
    noise(ball,572,.159,.033);flecks(8,.013,.056,1886,.087,.005);break
   case 'grass':
    rustle(.017,2380,.215,.043);flecks(19,.018,.096,3536,.092,.0064)
    noise(.072,1465,.126,.028,1.7,.0065);break
   case 'leaves':
    rustle(.022,1398,.274,.055);flecks(30,.01,.134,3654,.144,.0052)
    wood(r(.02,.096),1245,.084,.007);break
   case 'gravel':
    for(let j=0;j<11;j++){
     const when=r(.003,.113)
     noise(when,r(1120,4129),r(.089,.211),.0074,1.22,.00028)
     mode(when,r(730,2031),.075,.0044)
    }
    break
   case 'stone':
    noise(heel,3051,.221,.007,.8,.00051);mode(.002,514,.132,.021,.03)
    noise(ball+.001,2165,.172,.016,1.37);flecks(5,ball,.044,3911,.063,.0027);break
   case 'sand':
    noise(.015,867,.186,.059,.7,.019);rustle(.026,3636,.214,.053)
    flecks(21,.052,.098,5322,.049,.0041);break
   case 'snow':
    noise(.018,412,.233,.045,1.6,.012);noise(.033,1054,.206,.041,2.2,.014)
    flecks(22,.016,.116,2160,.151,.0054);noise(.086,2168,.141,.029,4.2,.014);break
   case 'stairs':case 'wood':{
    // The boot loads a board between supports. Shorter treads flex
    // less. Keep a dull second contact, without a metallic fastener ring.
    const tread=floor==='stairs',force=sqrt(load),edge=min(1.1,k)
    mode(heel,tread?161:118,.176*force,tread?.029:.042,.025,.003)
    wood(.004,tread?232:184,.13*force*edge,.023)
    noise(ball,347,.109*force,.019,1.06,.004)
    noise(ball+.019,695,.074*edge,.023,2.8,.008)
    break
   }
   case 'metal':
    brass(heel,369,.241,.094);brass(ball,1036,.137,.052);noise(.005,1735,.127,.016);break
   case 'mud':
    noise(heel,315,.196,.048);bubbles(13,.025,.069,331,.096)
    noise(.104,516,.169,.021,2.16,.011);mode(.141,314,.069,.017,-.49);break
   case 'water':
    noise(.006,607,.257,.048);noise(.021,2657,.174,.061,1.1,.012);bubbles(36,.008,.157,715,.114);break
  }
 }
 // A varying air source excites an animal-sized vocal tract. Irregular
 // pulse width, approach and breath replace simple oscillator beeps.
 function call(t,span,hz,end,gain,rough,tract){
  let phase=0,breath=0,lo=0,mid=0
  const i0=round(t*H),count=round(span*H),jitter=r(3.7,6.2)
  for(let j=0;j<count&&j+i0<n;j++){
   const u=j/count,x=2*rand()-1
   breath+=.138*(x-breath)
   const pitchNow=(hz+(end-hz)*u+.23*hz*sin(u*jitter))*(1+rough*breath+.039*sin(u*49))
   phase=(phase+pitchNow*T*pitch)%(2*PI)
   const val=sin(phase)+rough*(sin(phase*2)+.47*sin(phase*3)+1.18*breath+.14*x)
   const freq=2*sin(.5*T*tract*(1+.152*sin(3.7*u)))
   lo+=freq*mid;mid+=freq*(val-lo-.69*mid)
   const edge=min(1,u*8)*min(1,(1-u)*4.2)
   out[i0+j]+=gain*edge*(.53*val+.37*mid)*(.71+.29*sin(2.9*u))
  }
 }
 switch(kind){
  case 'sole':boot(role===11||role===12?animalFeet[role-11]:travellers[personId(role)]);break
  case 'gear':cloth(travellers[personId(role)]);break
  case 'hand':noise(.001,472,.248,.034);noise(.005,1250,.143,.023);rustle(.043,2376,.134,.045);break
  case 'latch':brass(.002,824,.191,.032);noise(.024,396,.27,.021);wood(.065,218,.224,.034);break
  case 'hinge':
   rustle(0,372,.304,.137);noise(.018,836,.131,.144,5.16,.039)
   for(let j=0;j<12;j++)wood(.015+j*.026+j*j*.0013,r(224,403),r(.04,.13),.012)
   brass(.489,648,.139,.054);break
  case 'rope':
   rustle(0,680,.268,.138);rustle(.068,1492,.181,.083)
   for(let j=0;j<23;j++)noise(.012+j*.0079+j*j*.00017,r(623,948),r(.065,.162),.0073,3.8)
   break
  case 'canvas':
   for(const i of [0,.076,.175,.265]){rustle(i,r(630,1560),.194,.044);noise(i+.014,292,.161,.022)}
   flecks(11,.034,.228,2571,.089,.008);break
  case 'paper':rustle(0,2994,.253,.083);flecks(16,.022,.203,3868,.162,.005);rustle(.137,1821,.142,.043);break
  case 'roll':
   noise(0,126,.361,.147,.74,.026);noise(.024,526,.187,.132,.83,.021)
   for(let i=0;i<7;i++)wood(i*.059,243,r(.046,.114),.021)
   break
  case 'chain':
   for(let i=0;i<9;i++){
    const t=i*.045+r(0,.019)
    brass(t,r(713,1243),r(.076,.145),.037);noise(t+.004,1524,.136,.013)
   }
   break
  case 'splash':
   noise(.001,251,.331,.069);noise(.004,788,.261,.087);rustle(.014,2772,.243,.114)
   bubbles(64,.006,.223,620,.091);flecks(19,.119,.252,3122,.071,.009);break
  case 'under':noise(.003,183,.325,.112,.89,.034);bubbles(37,.006,.382,394,.122);break
  case 'drop':noise(.002,1849,.126,.011);bubbles(6,.002,.058,907,.134);mode(.011,645,.099,.024,-.41);break
  case 'wing':rustle(0,361,.41,.095);rustle(.048,1759,.179,.086);flecks(8,.028,.103,1055,.07,.02);break
  case 'flock':
   for(let i=0;i<6;i++){const t=.069*i+r(0,.021);rustle(t,446,.173,.031);rustle(t+.018,2135,.155,.046)}
   break
  case 'rush':rustle(0,233,.34,.161);rustle(.034,836,.164,.127);noise(.039,2511,.096,.124,.93,.054);break
  case 'vent':rustle(.003,1267,.217,.111);noise(.062,2614,.18,.112,1.17,.032);brass(.418,624,.086,.045);break
  case 'anvil':brass(.001,727,.292,.101);brass(.006,1685,.123,.116);noise(.003,2353,.23,.009);break
  case 'bell':
   noise(.001,462,.185,.019);noise(.003,2169,.177,.008)
   for(const [f,a,d] of [[177,.149,.58],[324,.182,.42],[461,.127,.36],[713,.098,.25],[987,.096,.22],[1457,.062,.173],[2153,.042,.104]]){
    mode(.003,f,a,d,.003,.004);mode(.004,f*1.007,.47*a,d*.84,0,.004)
   }
   break
  case 'horn':
   mode(.01,123,.228,.409,.019,.052);mode(.01,185,.126,.436,.026,.091)
   mode(.024,370,.058,.339,-.02,.076);noise(0,287,.103,.334,1.84,.063);break
  case 'shell':
   for(const t of [0,.046,.162,.204,.273])strike(t,r(1179,1627),r(.09,.16),.058,[1,1.67,2.68])
   break
  case 'sonar':mode(.001,647,.264,.158,.26,.007);noise(0,971,.125,.114,2.4,.021)
   for(const t of [.263,.511,.734]){noise(t,706,.104,.058,6.7,.016);mode(t,657,.059*(1-t),.087,.014,.014)}
   break
  case 'fire':noise(.002,222,.172,.018);flecks(11,.008,.116,3260,.154,.0041);break
  case 'rails':noise(0,129,.274,.031);brass(.002,315,.157,.042);brass(.105,527,.128,.029);noise(.108,223,.22,.029);break
  case 'bird':call(.01,.115,1832,2610,.19,.22,2770);call(.182,.169,2541,1341,.136,.09,2483);break
  case 'gull':call(.012,.466,1120,662,.158,.45,1784);call(.471,.197,871,571,.112,.51,1662);break
  case 'night':
   for(let j=0;j<5;j++)noise(.026+j*.092,3791,.124,.024,19,.004)
   noise(.1,4701,.062,.118,14,.018);break
  case 'wolf':case 'boar':case 'deer':
   forestTake(out,H,kind,variant,role,r);break
  case 'birdmount':call(.013,.244,658,418,.204,.64,1560);call(.277,.104,536,493,.102,.4,1045);break
  case 'rattle':
   for(let i=0;i<8;i++)wood(.019+i*.032+i*i*.0021,r(718,1035),.159-.014*i,.014)
   break
  case 'leaves':rustle(.012,1760,.204,.123);flecks(35,.059,.338,3671,.089,.007);break
  case 'grain':flecks(25,.003,.237,2517,.131,.0042);noise(.016,836,.136,.058,1.44,.015);break
  case 'paws':noise(.004,173,.241,.028);noise(.021,478,.23,.032);flecks(12,.013,.071,2080,.095,.007);break
  case 'surf':rustle(.003,399,.35,.301);rustle(.116,1761,.238,.256);bubbles(88,.064,.52,716,.042);break
  case 'engine':
   // Whole cycles at both ends. The blade beat pulses against an uneven
   // multi-cylinder exhaust. Broadband slipstream is separate, non-looped.
   for(let i=0;i<n;i++){
    const t=2*PI*i/n,shaft=t*24+.063*sin(7*t)+.043*sin(13*t)
    const pressure=.73+.13*sin(3*t)+.071*cos(11*t)
    out[i]=.48*(.45*sin(shaft)+.33*sin(2*shaft+.4)+.156*cos(4*shaft)+
     pressure*(.27*sin(3*shaft+.51)+.128*sin(6*shaft)+.089*cos(9*shaft+.4)+.07*sin(13*shaft)))
   }
   return out
 }
 let low=0
 for(let i=0;i<n;i++){
  low+=.0054*(out[i]-low)
  out[i]=tanh(1.08*(out[i]-low))*min(1,i/9,(n-1-i)/239)
 }
 return out
}
