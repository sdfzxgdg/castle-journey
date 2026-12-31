// Ambient mix derives from the same station, river, weather, pose and
// surface as the visual scene. Gains are linear before the master bus.
import {cliffs,wharfs} from './inlets.mjs.js'
import {stream as brook} from './landscape.mjs.js'
import {canal52,gateZ52,turnOut52} from './art/paddy52-survey.mjs.js'
import {bend,rill} from './dune/mill-river.mjs.js'
const {min,max,abs,hypot,cos,sin}=Math
export const unit=x=>max(0,min(1,x))
export function pan(point,ear,yaw){
 if(!point||!ear)return 0
 const x=point.x-ear.x,z=point.z-ear.z,d=hypot(x,z)
 // Looking in +Z, screen right is -X. Avoid a hard swap at the ear.
 return (-cos(yaw)*x+sin(yaw)*z)/max(2.4,d)*.84
}
// Project the sound onto the white limestone apron, not the summit of
// the stack. Fade the diffuse sea separately from the breaking lip.
function shore(p,ear,coast){
 let cliff=0,pier=0,rockPan=0,pierPan=0
 if(coast>0&&p.y<47){
  const u=p.x-6900,v=p.z-5770
  if(abs(u)<416&&abs(v+134)<371){
   for(const [x,z,w,d] of cliffs){
    const dx=u-x,dz=v-z,r=max(.01,hypot(dx/w,dz/d))
    const q={x:6900+x+.99*dx/r,z:5770+z+.99*dz/r}
    const a=unit(1-hypot(q.x-p.x,q.z-p.z,p.y)/81)
    if(a>cliff){cliff=a;rockPan=pan(q,p,ear)}
   }
  }
  for(const a of wharfs){
   if(abs(a.X-p.x)>26)continue
   const end=a.Z+a.end-a.v
   const q={x:a.X,z:min(max(a.Z,end),max(min(a.Z,end),p.z))}
   const k=unit(1-hypot(p.x-q.x,p.z-q.z,p.y-a.h)/23)
   if(k>pier){
    pier=k
    // Mooring rope is on the outboard edge, not underfoot.
    q.x+=(p.x<a.X?-1:1)*(a.width*.5-.28)
    pierPan=pan(q,p,ear)
   }
  }
 }
 return {cliff:coast*cliff,pier:coast*pier,rockPan,pierPan}
}
export function soundfield(o,t){
 const {p,ride,ear=0,room='',site,eaves,view,craft,night=0,rain=0,breeze=1}=o
 const plane=!!o.plane,broom=!!o.broom,mount=!!o.mount
 const aboard=!!o.cabin,walker=!!o.walking&&!mount&&!ride&&!plane&&!broom&&!craft&&!aboard&&!room
 const bath=room==='bath'&&!!o.inn&&!view?.rail&&!/外梯|紅橋/.test(view?.name||'')
 const inside=aboard||!!eaves||bath
 const boat=ride?.skiff,rail=!!view?.rail,bus=!!ride&&!boat
 const depth=craft?max(0,(craft.water??0)-p.y-.52):0
 const dive=unit(depth/8),salt=unit(depth/42)
 const low=craft?14800/(1+.87*depth+.014*depth*depth)+287:bath?3960:inside?2850:15800
 const id=craft?'fish':mount?(o.mount.id===8?'birdmount':'deer'):plane?(o.plane.glide?'glider':'plane'):broom?'broom':boat?'row':ride?.railState?'mountain':bus?'bus':rail?'rail':room||
   (aboard?'bridge':inside?'cottage':walker?'foot':'hull')
 const transit=ride?.railState?(ride.railState==='ride'?11:0):ride?.busState==='ride'?13:o.speed??0
 const velocity=craft?.speed??ride?.speed??view?.rail?.speed??o.mount?.v??o.plane?.v??o.broom?.v??transit
 const reference=craft?22:boat?5:mount?7:plane?(o.plane.glide?27:53):18
 // Castle contact, acceleration and slipstream are rendered by the rig.
 const speed=!craft&&!ride&&!rail&&!plane&&!broom&&!mount&&(o.swim||o.inAir)?0:unit(abs(velocity)/reference)
 const outside=!inside&&!room&&!craft&&!o.shaft
 const near=(x,z,r)=>unit(1-hypot(x-p.x,z-p.z)/r)
 const d=1550-p.z,valley=outside&&abs(p.x-5480)<203&&d>32&&d<559&&p.y<185
 const woods=outside?max(near(5908,2497,454),near(6457,2892,281))*unit((281-p.y)/67):0
 const farm=outside?near(3626,4663,304)*unit(1-abs(p.y-114)/37):0
 const green=room==='sky'?.57:outside?max(woods,farm,near(1500,6530,284)*.67,near(2980,5660,237)*.66,near(2160,4680,226)*.53):0
 let bank=null,stream=0,gate=0
 if(valley){
  bank={x:5480+bend(d),z:p.z}
  stream=unit((rill(d)+45-abs(bank.x-p.x))/49)
 }else if(farm){
  const side=p.x<3640?-1:1,z=min(29.2,max(-30.67,p.z-4710))
  bank={x:3640+side*(canal52+turnOut52(side,z)),z:4710+z}
  const sluice={x:3640+side*canal52,z:4710+gateZ52}
  gate=near(sluice.x,sluice.z,15)*farm
  stream=max(gate,near(bank.x,bank.z,12)*farm*.56)
  if(gate>.21)bank=sluice
 }else if(woods&&p.x>6300){
  // Follow the real winding stream and its two ends, irrespective of
  // the nearest map pin. A ridge or overflight is not a water source.
  const z=min(-25,max(-89,p.z-2980))
  bank={x:6450+brook(z),z:2980+z}
  stream=near(bank.x,bank.z,47)*unit(1-abs(p.y-184)/29)
 }else if(outside){
  bank=p.z<2866?{x:5930,z:2522}:{x:5544,z:3610}
  stream=near(bank.x,bank.z,p.z<2866?109:124)*.386*unit(1-abs(p.y-(p.z<2866?176:89))/47)
 }
 // Guest floor and boiler room occupy the same plan. The east valve
 // already exposes its actual mixed-water temperature, in degrees C.
 const boiler=bath&&/鍋爐/.test(view?.name||'')
 const pools=bath&&!boiler&&!view?.floor92?.level&&p.y>1.1&&p.y<4.3
 const heat=unit(((view?.inn90?.temperature??31)-31)/12)
 const east=pools?near(13.487,-5.82,18)*(.32+.68*heat):0
 const west=pools?near(-5.487,-5.82,15)*.47:0
 const steam=boiler?near(-3.05,2.82,23):max(east,west)
 const ventPan=steam?pan(boiler?{x:-3.05,z:2.82}:{x:east>=west?13.487:-5.487,z:-5.82},p,ear):0
 const coast=inside||room||o.shaft?0:craft||boat||o.swim?1:plane?unit(1-(p.y-1)/115):unit(1-(p.y-1)/33)
 const {cliff,pier,rockPan,pierPan}=shore(p,ear,coast*(1-dive))
 const cloudy=unit(rain),gust=unit((breeze-.25)*.57+.25*sin(.613*t)+.13*sin(1.16*t))
 const wing=!craft&&(broom||plane)
 const gale=(.28+.72*gust+1.55*speed*(wing?1:mount?.28:.09))*(inside?.14:craft?.09:o.shaft?.12:1)
 const swell=unit(.49+.31*sin(t*1.19+.53*sin(.37*t))+.12*cos(.82*t)+.08*sin(.251*t))
 const wave=coast*(.42+.58*swell)*(1-dive)
 const wind=(.009+.029*gale+.016*green*(.32+.68*gust))*(1-.86*dive)
 const wetRoof=inside&&!aboard?.57:inside?.19:o.shaft?0:1
 const shower=cloudy*wetRoof*(1-dive)
 const current=craft&&o.phase==='sailing'?unit(hypot(speed,(craft.dy||0)/8)+.11*abs(craft.turn||0)*speed):0
 const drift=craft?sin(ear-(craft.yaw||0))*(craft.speed<0?1:-1)*.58:0
 const rush=craft?.012+.057*current:bus?.041*speed:boat?.024*speed:rail?.031*speed:0
 const vapour=steam*(.53+.29*sin(.72*t)+.18*cos(1.63*t))
 const levels=[wind+.029*wave+.024*stream+.021*shower+rush+.012*vapour,
  .004*gale+.011*wave+.018*cliff*swell+.021*stream+.034*shower+.011*gust*green+.022*current+.019*vapour,
  .002*gale+.002*wave+.009*cliff*swell+.007*stream+.026*shower+.009*green*gust+.016*vapour,
  .016*speed+.026*dive+.013*salt+.013*wing*speed+.011*cliff*swell]
 const freqs=[craft?128+95*current:198+96*wave+53*gust,craft?383+273*current:785+587*green+966*shower+362*stream+864*steam,
  4150+461*gust-770*shower-1270*steam,craft?69+11*current:86+42*speed]
 const edge=stream?pan(bank,p,ear):steam?ventPan:craft?drift:cliff?rockPan:pier?pierPan:0
 const focus=unit(max(stream*1.9,steam*1.9,cliff,pier*.63,current))
 const pans=[edge*focus*.24,edge*focus,edge*focus*.57,0]
 const birds=!craft&&!boat&&!inside&&!bus&&!plane&&!broom&&!rail&&!o.shaft&&night<.54&&cloudy<.46&&
  (walker||room==='sky')&&(green>.25||coast>.44||site===4||valley)
 return {id,walker,low,levels,freqs,pans,edge,speed,inside,stream,depth,green,coast,birds,dive,shower,
  woods,gate,farm,cliff,pier,rockPan,pierPan,bath,steam,ventPan,current,drift,gust,swell}
}

// A short rasp with a moving spectral peak. Two irregular calls differ
// in both timing and vocal tract. Synthesised once at the device rate.
export function crowVoice(rate,variation){
 const duration=variation?.41:.54,n=Math.floor(rate*duration)
 const wave=new Float32Array(n)
 let phase=0,hiss=0,seed=variation?814:903,lo=0,mid=0
 for(let i=0;i<n;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const u=i/n,t=i/rate,p=seed/2147483648-1
  hiss+=.217*(p-hiss)
  const attack=unit(u*12)*unit((1-u)*5.13)
  const fundamental=(variation?507:443)*(1+.197*sin(u*4.13)-.16*u+.083*hiss+.017*sin(162*t))
  phase+=fundamental/rate;phase-=Math.floor(phase)
  const g=(phase-.24)*6.4
  const rasp=2.44*Math.exp(-g*g)-.681+.55*hiss+.094*p
  const cutoff=2*sin(Math.PI*min(.21,(1604+286*sin(u*3.87)+151*variation)/rate))
  lo+=cutoff*mid;mid+=cutoff*(rasp-lo-.57*mid)
  wave[i]=attack*(.87+.13*sin(72*t+.32*hiss))*Math.tanh(.235*rasp+.65*mid)
 }
 return wave
}
