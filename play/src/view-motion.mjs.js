// Three's world convention: an eye facing +Z has its SCREEN right at -X.
// Same movement basis as the original V8 keyboard and touch joystick.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const wrapHeading=d=>Math.atan2(Math.sin(d),Math.cos(d));
export function viewVector(yaw,forward=0,right=0){
 forward=clamp(forward,-1,1);right=clamp(right,-1,1);
 const amount=Math.hypot(forward,right),div=Math.max(1,amount),s=Math.sin(yaw),c=Math.cos(yaw);
 return {x:(s*forward-c*right)/div,z:(c*forward+s*right)/div,magnitude:Math.min(1,amount)};
}
export function miniViewControls(input,heading){
 const {drive=0,strafe=0,travelYaw}=input;
 const d=viewVector(travelYaw,drive,strafe);
 if(!d.magnitude)return {go:0,turn:0};
 let error=wrapHeading(Math.atan2(d.x,d.z)-heading);
 // An existing reverse remains available without forcing a forward 180° turn.
 // Side travel follows the compact hull's existing pivot/stride solver.
 const reverse=drive<0&&Math.abs(strafe)<.01&&Math.abs(error)>2.5;
 if(reverse)error=wrapHeading(error+Math.PI);
 return {go:(reverse?-1:1)*d.magnitude*Math.max(0,Math.cos(error)),turn:clamp(error*3.2,-1,1)};
}
