// One flight clock shared by support, leg loading and the real wing joints.
// +sin(angle) raises both tips. The working half-stroke has cos(angle)<0.
const {PI,sin,cos,min,max}=Math;
const sat=x=>max(0,min(1,x));
const ease=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u);};
const OPEN=.53,STROKE=.82,GATHER=OPEN+3*STROKE;
const POWER_TOP=GATHER+STROKE*.5;
const PULSE_START=POWER_TOP+.065;
export const LAUNCH_TIME=5.32;
const POWER_END=GATHER+STROKE,NEXT_TOP=POWER_TOP+STROKE,NEXT_END=POWER_END+STROKE;
const TAU=2*PI;
// Double integral of a sin² thrust pulse; after the stroke the existing
// upward momentum coasts, losing speed to weight rather than gaining new lift.
function impulse(a,b,t){
 const span=b-a,u=(t-a)/span;
 if(u<=0)return 0;
 if(u>=1)return span*span*(.25+.5*(u-1));
 return span*span*(.25*u*u+(cos(TAU*u)-1)/(2*TAU*TAU));
}
function distance(t){
 const u=max(0,t-PULSE_START);
 return max(0,48*impulse(PULSE_START,POWER_END,t)+27*impulse(NEXT_TOP,NEXT_END,t)-1.54*u*u);
}
const scale=1.22/distance(LAUNCH_TIME);
// Before an actual upward trajectory exists the support still carries the
// legs. Determine that point from the same power curve, not a second timer.
let a=PULSE_START,b=POWER_END;
for(let i=0;i<32;i++){const m=(a+b)*.5;if(distance(m)>1e-10)b=m;else a=m;}
export const LAUNCH_RELEASE=b;
export function departAt(seconds){
 const t=max(0,min(LAUNCH_TIME,seconds));
 const cycles=(t-OPEN)/STROKE;
 const angle=TAU*cycles-PI*.5;
 const beat=t<OPEN?0:1+Math.floor(cycles);
 const downstroke=beat>0&&cos(angle)<0;
 const grounded=t<=LAUNCH_RELEASE;
 const raw=distance(t)*scale,brake=sat((raw-.78)/.44);
 const height01=raw<.78?raw:.78+.44*(brake-.5*brake*brake);
 const crouch=ease(GATHER,POWER_TOP-.025,t)*(1-ease(LAUNCH_RELEASE-.105,LAUNCH_RELEASE+.115,t));
 return {t,beat,angle,grounded,downstroke,powered:!grounded&&downstroke&&(t<POWER_END||t>=NEXT_TOP&&t<NEXT_END),
   height01,crouch,spread:ease(.10,OPEN,t),stroke:ease(.23,OPEN+.14,t)};
}
