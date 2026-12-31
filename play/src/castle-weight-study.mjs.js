// Full dry weight contact. An impulsive shoe compresses the ground at contact;
// no sustain, music, or imported recording. 130-220 Hz is a second body
// resonance, not merely a sub tone. Three consistent original takes.
export const weightHz=48000,weightLength=.242;
export function soleMass(variant=0){
 const n=Math.round(weightHz*weightLength),a=new Float32Array(n),T=2*Math.PI;
 let seed=311133+variant*3957,low=0,mid=0,dust=0,phi=0,body=0,pin=0;
 for(let i=0;i<n;i++){
   const t=i/weightHz,attack=1-Math.exp(-t/.0025),tail=Math.min(1,(weightLength-t)/.045);
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const x=seed/2147483648-1;
   low+=(x-low)*.0109;mid+=(x-mid)*.023;dust+=(x-dust)*.042;
   phi+=(59+3.15*variant+17*Math.exp(-t/.018))*T/weightHz;
   body+=(147+8.4*variant+16*Math.exp(-t/.014))*T/weightHz;
   pin+=(189+5.1*variant+14*Math.exp(-t/.010))*T/weightHz;
   const pressure=(.39*Math.sin(phi)+.51*(mid-low))*Math.exp(-t/.030);
   const phone=(.29*Math.sin(body)+.12*Math.sin(pin))*Math.exp(-t/.045);
   const texture=.62*(dust-mid)*Math.exp(-t/.038);
   a[i]=Math.tanh((pressure+phone+texture)*attack*tail*1.25);
 }
 return a;
}
export function weightCue(e){
 if(e.kind!=='step'||e.mini||!(e.load>0)||!Number.isInteger(e.leg)||e.leg<0)return null;
 // The same event owns onset and material. Do not turn a loud load into an
 // extra musical hit at a later, guessed time.
 return {...e,kind:'sole-mass',variant:e.variant%3,rate:1,pace:.54,pan:e.pan*.78,
   gain:e.gain*(.43+.25*Math.sqrt(Math.min(1,e.load)))};
}
