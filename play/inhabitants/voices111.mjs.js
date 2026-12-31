// These are mono field-mixer takes. Role bits keep the variants and the
// acoustic distance in its existing bounded PCM cache, with no new nodes.
const reply=1,elder=2,young=4,distant=8
const {sin,cos,PI,exp,min,max,hypot,round}=Math
const unit=x=>max(0,min(1,x))
const smooth=x=>(x=unit(x),x*x*(3-2*x))

// A damped, peak-normalised band for a cavity excited by pressure or air.
function cavity(hz,q,rate){
 const w=2*PI*hz/rate,b=sin(w)/(2*q),c=b/(1+b),u=2*cos(w)/(1+b),v=2*c-1
 let x1=0,x2=0,y1=0,y2=0
 return x=>{
  const y=c*(x-x2)+u*y1+v*y2
  x2=x1;x1=x;y2=y1;y1=y
  return y
 }
}
export function forestTake(out,rate,kind,variant,role,r){
 const alert=role&reply,big=role&elder,small=role&young
 const wolf=kind==='wolf',deer=kind==='deer',take=variant%3
 const size=(big?.71:small?1.36:1)*r(.961,1.041)
 const chest=cavity((wolf?334:deer?573:249)*size,2.4,rate)
 const muzzle=cavity((wolf?843:deer?1418:575)*size,deer?3.1:4.2,rate)
 const hiss=cavity((wolf?2035:deer?3080:1583)*size,1.5,rate)
 const flutter=cavity((big?104:163)*size,1.8,rate)
 // Independent pressure contours, in seconds. The tiny nasal intake and
 // closing puff lead or follow the main air column; no repeated loops.
 const start=deer?.016:wolf?.049:.026
 const span=(wolf?[.346,.405,.306]:deer?[.166,.208,.14]:[.21,.245,.287])[take]
  *(small?.83:big?1.35:1)*(alert?1.07:1)
 const attack=deer?(alert?.007:.016):wolf?.061:big?.066:.031
 const release=span*(wolf?.49:deer?.71:.43)
 const gap=deer?.105:wolf?.128:.143
 const second=start+span+r(.017,.043)
 const trim=(small?.78:big?.64:1)*(deer?.839:wolf||big?1:1.11)
 const f0=(wolf?141:big?64:99)*(small?1.5:1)*(alert?1.21:1)*r(.933,1.06)
 const shift=r(.26,.42),breakup=r(.052,.118)
 let phase=0,flow=0,cycle=1,friction=1,lp=0,air=0
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=unit((t-start)/span),x=r(-1,1)
  const main=smooth((t-start)/attack)*smooth((start+span-t)/release)
  const after=smooth((t-second)/.021)*smooth((second+gap-t)/(.78*gap))*(big||take===1?0:take===0?.51:.34)
  const intake=smooth(t/.021)*smooth((start+.042-t)/.043)
  flow+=.013*(x-flow)
  let y
  if(deer){
   // A quick unvoiced nasal blow: valves part, then close unevenly.
   // A responding animal adds a short higher, pinched edge at onset.
   const open=main*(1-.3*exp(-((u-.57)**2)/.003)+.9*flow)+after
   const puff=x*open
   y=.41*chest(puff)+.54*muzzle(puff)+(.19+(alert?.23:.09)*(1-u))*hiss(puff)
  }else{
   // Vocal fold closures vary cycle by cycle. A wolf opens into a soft
   // throaty huff; the pig's snout flutters with each uneven exhalation.
   const glide=wolf?1+shift*sin(4.1*u)-.21*u:1.21-.42*u+.066*sin(8*u)
   phase+=f0*glide*cycle/rate
   if(phase>=1){
    phase-=1
    cycle=1+r(-breakup,breakup)
    friction=r(.59,1.14)
   }
   const fold=sin(2*PI*phase)-.52*sin(4*PI*phase)+.27*sin(6*PI*phase)
   const pulse=fold*friction*(main+after*.46)
   const breath=x*(.31*intake+main*(wolf?.77:1.07)+after)
   if(wolf){
    const jaw=smooth(u/.36)*(1-u)
    y=.108*pulse+.132*chest(pulse+breath)+muzzle(.76*breath+jaw*pulse)*.22+.16*hiss(breath)
   }else{
    const snort=breath*(.65+.32*sin(2*PI*phase)+.69*flow)
    y=.091*pulse+.152*chest(pulse+snort)+.31*muzzle(snort+.53*pulse)+.23*hiss(snort)
    y+=(big?.37:.14)*flutter(pulse+.75*breath)
   }
  }
  if(role&distant){
   lp+=.32*(y-lp);air+=.34*(lp-air)
   y=air
  }
  out[i]=y*trim
 }
}

// The pack, lake and three upland family ranges from kin52. Only request
// the allocating snapshot here, then use the actual moving positions.
const ranges=[[6441,2913,44],[5982,2620,56],[6393,2921,29],[6254,2828,29],[6079,2692,29]]
const species={boar:'boar',elder:'boar','bank-pigs':'boar','brush-pigs':'boar',
 deer:'deer',runner:'deer','hill-deer':'deer'}
// Read the visible actors only on foot. One
// source wins each scan. A deliberate reply beats a nearby bystander.
export function forestCalls(play,rnd,pan){
 let scan=0,next=0,quiet=0,brush=0,last=null,responded=null
 function reset(){scan=next=quiet=brush=0;last=responded=null}
 function tick(o,t,s){
  if(t<scan)return false
  scan=t+.26
  const ear=o.p
  if(!s.walker||s.inside||o.shaft||!o.wild||
     !ranges.some(([x,z,d])=>hypot(ear.x-x,ear.z-z)<d)){
   last=responded=null;return false
  }
  const w=typeof o.wild==='function'?o.wild():o.wild
  let choice=null
  function consider(kind,p,key,role,react,answer=false){
   if(!p)return
   const d=hypot(p.x-ear.x,p.z-ear.z,(p.y??ear.y)-ear.y)
   if(!(d<21))return
   const score=d-(answer?21:0)
   if(!choice||score<choice.score)choice={kind,p,key,role,d,react:!!react,score}
  }
  if(w?.wolves){
   const m=w.wolf
   consider('wolf',m,'wolf',0,m?.act==='yield'||m?.act==='answer',m?.act==='answer')
   for(const b of w.pack||[])consider('wolf',b,'cub'+b.member,young,b.act==='answer'||b.act==='yield')
  }
  for(const g of (Array.isArray(w)?w:w?.wild)||[]){
   const kind=species[g.kind]
   if(!g.visible||!kind)continue
   if(g.location){
    const [x,y,z]=g.location
    consider(kind,{x,y,z,act:g.act},g.kind,g.kind==='elder'?elder:0,g.reply>0,g.reply>0)
   }
   g.members?.forEach((m,i)=>consider(kind,m,g.kind+i,i?young:0,g.alert))
   g.companions?.forEach((m,i)=>consider('boar',m,'adult'+i,0,m.act==='yield'))
  }
  if(!choice){last=responded=null;return false}
  const {kind,p,key,role,d,react}=choice
  const side=pan(p,ear,o.ear||0),gain=(kind==='deer'?.43:.28)*unit((21-d)/10)/(1+.022*d*d)
  const same=last?.key===key
  const step=same?hypot(p.x-last.x,p.z-last.z):0
  last={key,x:p.x,z:p.z}
  // A reaction that started in the tail of a breath can still be heard
  // after the gap, only while the animal is actually responding.
  if(!react)responded=null
  if(t>=quiet&&(t>=next||react&&responded!==key)){
   const voice=role|(react?reply:0)|(d>9?distant:0)
   if(!play(kind,gain,side,0,.965+.07*rnd(),voice,'earth',null,true))return false
   if(react)responded=key
   quiet=t+1.45;next=t+6.1+5.8*rnd()
   return true
  }
  // A passing body brushes the verge. An actor change, a motionless
  // stride pose or a long discontinuity is not a physical contact.
  if(t>=brush&&step>.12&&step<2&&d<9&&
     (p.speed>.28||['walk','step','run','stride','flee'].includes(p.act))){
   brush=t+.59+.53*rnd()
   return play('paws',gain*.42,side,0,kind==='boar'?.78:1.16,0,'earth',null,true)
  }
  return false
 }
 return {tick,reset}
}
