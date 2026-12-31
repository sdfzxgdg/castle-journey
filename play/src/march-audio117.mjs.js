// The coast supplies moving shells before frustum culling. The ear takes
// the last frame; no second herd simulation or per-leg audio nodes.
let weight=0,grit=0,dx=0,dz=0,gx=0,gz=0,px=0,py=0,pz=0
export const march117={
 begin(){weight=grit=dx=dz=gx=gz=0},
 add(x,y,z,len,move,d,p){
  if(!(move>0&&len>0&&d<725))return
  px=p.x;py=p.y;pz=p.z
  const mass=move*move*len/24
  const ground=mass*(1-d/725)**2/(1+(d/180)**2)
  const feet=d<215?mass*(1-d/215)**3:0
  const r=1/Math.max(12,d),a=(x-px)*r,b=(z-pz)*r
  weight+=ground;dx+=a*ground;dz+=b*ground
  grit+=feet;gx+=a*feet;gz+=b*feet
 }
}

// Original procedural pressure pulses and small clusters of sand scuffs.
// Fold each decay across the seam. Different lengths avoid a shared beat.
export function tread117(ctx,close){
 const rate=16000,n=close?68321:95363
 const buffer=ctx.createBuffer(1,n,rate),v=buffer.getChannelData(0)
 let seed=close?973:277
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let m=0;m<(close?41:133);m++){
  let start=Math.floor(n*rnd())
  const heft=.34+.66*rnd()
  for(let j=0;j<(close?4:1);j++){
   const hz=close?157+171*rnd():43+44*rnd()
   const step=2*Math.PI*hz/rate
   const len=Math.round(rate*(close?.046+.06*rnd():.23+.18*rnd()))
   const a=heft*(.26+.74*rnd())
   let grain=0,phase=0
   for(let i=0;i<len;i++){
    const t=i/len
    phase+=step*(1.17-.46*t)
    grain+=(2*rnd()-1-grain)*(close?.49:.12)
    const shape=Math.min(1,t*(close?38:14))*(1-t)**4
    v[(start+i)%n]+=a*shape*(Math.sin(phase)+(close?1.19:.58)*grain+.29*Math.sin(phase*1.86))
   }
   start+=Math.round(rate*(.017+.048*rnd()))
  }
 }
 let peak=0
 for(const q of v)peak=Math.max(peak,Math.abs(q))
 for(let i=0;i<n;i++)v[i]/=peak
 return buffer
}
export function processionAudio(ctx,out){
 const cache=[],voices=[]
 let level=0,near=0
 function start(i){
  const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.()
  src.buffer=cache[i]??=tread117(ctx,i)
  src.loop=true;gain.gain.value=0;src.connect(gain)
  if(pan){gain.connect(pan);pan.connect(out)}else gain.connect(out)
  src.onended=()=>{src.disconnect();gain.disconnect();pan?.disconnect()}
  src.start(ctx.currentTime)
  voices.push({src,gain:gain.gain,pan:pan?.pan})
 }
 function stop(fast=false){
  const t=ctx.currentTime
  for(const {src,gain} of voices){
   gain.setTargetAtTime(0,t,fast?.009:.041)
   src.stop(t+(fast?.061:.25))
  }
  voices.length=0;level=near=0
 }
 function tick(o){
  const {p,ear=0}=o
  if(!weight||o.craft||o.cabin||o.room||o.eaves||o.shaft||
     Math.hypot(px-p.x,py-p.y,pz-p.z)>80)return stop()
  level=Math.sqrt(weight/(weight+90))
  near=Math.sqrt(grit/(grit+11))
  if(level<.007)return stop()
  const t=ctx.currentTime
  if(!voices.length)start(0)
  if(near>.007&&voices.length===1)start(1)
  const bearing=(a,b,w)=>(-Math.cos(ear)*a+Math.sin(ear)*b)/Math.max(.0001,w)
  voices[0].gain.setTargetAtTime(.194*level,t,.142)
  voices[0].pan?.setTargetAtTime(.57*bearing(dx,dz,weight),t,.13)
  if(voices[1]){
   voices[1].gain.setTargetAtTime(.121*near,t,.081)
   voices[1].pan?.setTargetAtTime(.81*bearing(gx,gz,grit),t,.09)
  }
 }
 return {tick,stop,read:()=>({level,near,voices:voices.length})}
}
