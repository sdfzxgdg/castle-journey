// Original one-shots for fieldMixer. No clock, loop or independent audio bus.
// The seed controls impact spacing, bubble size and material resonances.
const {min,max,sin,cos,PI,exp,round,sqrt}=Math
const lengths={breaker111:1.92,timber111:.82,rill111:1.14,sluice111:1.22,foam111:.94}
export function placeVoice(kind,v=0,rate=24000){
 const duration=lengths[kind]
 if(typeof duration!=='number')return null
 const out=new Float32Array(round(rate*duration)),tau=2*PI/rate
 let seed=76131+v*16807+kind.charCodeAt(0)
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const between=(a,b)=>a+(b-a)*random()
 // Filter a fresh jet of air or water. Power compensation keeps narrow
 // strands audible without making spray painfully bright.
 function jet(start,hz,Q,gain,attack,tail){
  const w=tau*min(rate*.414,hz),alpha=sin(w)/(2*Q),b=alpha/(1+alpha)
  const a1=2*cos(w)/(1+alpha),a2=(alpha-1)/(alpha+1),amount=gain*sqrt(b)
  let u=0,v=0,x=0,y=0,rise=1,fall=1
  const up=exp(-1/(attack*rate)),down=exp(-1/(tail*rate))
  const end=min(out.length,round((start+tail*6)*rate))
  for(let i=round(start*rate);i<end;i++){
   const n=random()*2-1,s=n-v+a1*x+a2*y
   out[i]+=amount*s*(1-rise)*fall
   y=x;x=s;v=u;u=n;rise*=up;fall*=down
  }
 }
 function ring(t,hz,gain,tail,slope=0){
  const k=exp(-1/(rate*tail)),a=exp(-1/(rate*.0011)),w=hz*tau
  let phase=0,fall=1,rise=1
  const end=min(out.length,round((t+tail*6)*rate))
  for(let i=round(t*rate);i<end;i++){
   phase+=w*(1+slope*(1-fall))
   out[i]+=gain*fall*(1-rise)*sin(phase)
   rise*=a;fall*=k
  }
 }
 function bubbles(t,width,num,hz,gain){
  for(let i=0;i<num;i++){
   const size=between(.55,1.5),start=t+width*random()**1.7
   ring(start,hz/size,gain*between(.23,1)*size,.008*size,between(.07,.28))
  }
 }
 if(kind==='timber111'){
  // Load transfers between pegged beams in a few slips, then settles.
  const f=between(141,222),n=5+v*2
  let t=.012
  jet(t,f*2.8,3.9,.128,.019,.117)
  for(let i=0;i<n;i++){
   const force=.11*(1-.6*i/n)*between(.59,1)
   ring(t,f,force,.037);ring(t,f*2.37,force*.64,.024)
   ring(t,f*4.82,force*.41,.015)
   jet(t,f*6,1.52,force,.001,.009)
   t+=between(.009,.042)+i*.003
  }
  ring(t+.083,f*.82,.082,.044)
 }else if(kind==='breaker111'){
  // Incoming swell, a broken lip, then receding finer water over rock.
  const crest=between(.24,.37)
  jet(.002,167,.84,.31,.19,.49)
  jet(crest,406,.79,.38,.027,.231)
  jet(crest+.043,1793,.9,.22,.079,.34)
  for(let i=0;i<5;i++){
   const t=crest+.123+i*.178+between(0,.053)
   jet(t,between(1211,3690),1.43,.13-i*.016,.043,.157)
   bubbles(t,.147,13,531+117*i,.038-i*.005)
  }
 }else if(kind==='foam111'){
  // A few clusters carried astern, leaving gaps between them.
  for(let i=0;i<3;i++){
   const t=.003+i*between(.137,.286)
   jet(t,153+i*74,.78,.196,.014,.114)
   bubbles(t,.206,13+v*3,263+109*i,.066-i*.007)
  }
 }else{
  const gate=kind==='sluice111',runs=gate?3:5+v
  for(let i=0;i<runs;i++){
   const t=.003+i*.812/runs+between(0,.09)
   const hz=gate?between(305,628):between(781,1920)
   jet(t,hz,.85,.146,.031,.138)
   jet(t+.023,hz*2.4,.94,.109,.011,.073)
   bubbles(t,.152,gate?17:9,hz*.82,.036)
  }
  if(gate)jet(.013,229,2.1,.164,.047,.28)
 }
 const fade=round(.06*rate)
 for(let i=0;i<fade;i++)out[out.length-1-i]*=i/fade
 return out
}
