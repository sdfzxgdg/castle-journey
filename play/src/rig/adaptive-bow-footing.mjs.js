// Separate rigid screw shoes and a final short fold-down step. Local metres.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const STEP_ARM=.224, TIP_ANGLE=Math.asin(-.08/STEP_ARM);
// Upper detent of the same two rigid hinge links. It stops short of the
// old lower stop; the horizontal tread and the main rail do not move.
const RAISED_DETENT=Math.PI/36, TOE_CLEARANCE=.050;
function raisedToeClear(solid,block,ground,{L,off,rise,lead,stow,leafLength},pitch,frame,z){
 // Conservative boxes around the actual plank, barrel and twin links.
 // The top of the horizontal plate is the same reference as ladderPath.
 const at=(x,y,Z)=>solid(x,y,Z)>=TOE_CLEARANCE;
 function pose(h,Z,a){
  const y=h+STEP_ARM*Math.sin(a),c=Z+STEP_ARM*Math.cos(a);
  for(const [halfW,halfD,bottom] of [[.362,.082,.043],[.385,.018,.062]])
   for(let i=0;i<=6;i++)for(const d of [-halfD,0,halfD])
    if(!at(halfW*(i/3-1),y-bottom,c+d))return false;
  for(const x of [-.318,.318])for(let j=0;j<=4;j++){
   const f=j/4;
   for(const dx of [-.030,0,.030])for(const dz of [-.030,0,.030])
    if(!at(x+dx,h+(y-h)*f-.031,Z+(c-Z)*f+dz))return false;
  }
  return true;
 }
 // The caller already tests the same continuous world-obstacle corridor
 // from z=3.491 onward at x spacing .273 m, z spacing .083 m or less,
 // and radius .30 m. It covers the entire .77 m toe, including the
 // farthest point of its arc; do not requery that volume per joint pose.
 // Extend that check rearward only for the folded toe before the sill.
 for(const Z of [3.04,3.15,3.26,3.37,3.48])for(const x of [-.36,0,.36]){
  const q=ground(x,Z);
  if(!Number.isFinite(q)||block?.(x,Z,q,3.25))return false;
 }
 // First move the still-folded toe with the original axle and leaves,
 // then lower the main rail before its secondary hinge starts opening.
 for(let i=0;i<=16;i++){
  const f=i/16,p=pitch*f;
  if(!pose(rise-off,stow+(lead-stow)*f+leafLength,Math.PI/2)||
     !pose(rise-off,lead+leafLength+(L-leafLength)*f,Math.PI/2)||
     !pose(rise-off*Math.cos(p)-L*Math.sin(p),lead+L*Math.cos(p)-off*Math.sin(p),Math.PI/2))return false;
 }
 for(let i=0;i<=36;i++)
  if(!pose(frame,z,Math.PI/2+(RAISED_DETENT-Math.PI/2)*i/36))return false;
 return true;
}
const PAD_X=.058,PAD_Z=.072, HALF=.374, STROKE=.315, MAX_GRADE=.26, MAX_RISE=.224;
function sole(ground,x,z){
 const y=ground(x,z),gx=(ground(x+PAD_X,z)-ground(x-PAD_X,z))/(2*PAD_X),gz=(ground(x,z+PAD_Z)-ground(x,z-PAD_Z))/(2*PAD_Z);
 if(![y,gx,gz].every(Number.isFinite)||Math.hypot(gx,gz)>MAX_GRADE)return null;
 let seat=y;
 for(const a of [-PAD_X,0,PAD_X])for(const b of [-PAD_Z,0,PAD_Z]){
  const q=ground(x+a,z+b)-gx*a-gz*b;
  if(!Number.isFinite(q)||Math.abs(q-y)>.009)return null;
  seat=Math.max(seat,q);
 }
 return {y:seat,gx,gz};
}
export function fitAdaptiveBow(ground,blockAt,beam){
 const {L,off,rise,lead,raisedClearance}=beam;
 const pitchAt=g=>Math.asin(clamp((rise-g)/Math.hypot(L,off),-1,1))-Math.atan2(off,L);
 let pitch=.64,z,frame,pads;
 for(let i=0;i<8;i++){
  z=lead+L*Math.cos(pitch)-off*Math.sin(pitch);
  pads=[sole(ground,-HALF,z),sole(ground,HALF,z)];
  if(pads.some(p=>!p))return null;
  pitch=clamp(pitchAt(Math.max(...pads.map(p=>p.y))+.067),.506,.798);
 }
 z=lead+L*Math.cos(pitch)-off*Math.sin(pitch);frame=rise-off*Math.cos(pitch)-L*Math.sin(pitch);
 pads=[sole(ground,-HALF,z),sole(ground,HALF,z)];
 if(pads.some(p=>!p)||pads.some(p=>frame-p.y<.053||frame-p.y>STROKE))return null;
 const upperTread=frame+.09*Math.sin(pitch)+.044;
 const shortZ=z+.069, short=sole(ground,0,shortZ);
 const direct=!!short&&upperTread-short.y>=.035&&upperTread-short.y<=MAX_RISE;
 function fitToe(a){
  const treadY=frame+STEP_ARM*Math.sin(a),treadZ=z+STEP_ARM*Math.cos(a),landingZ=direct?shortZ:treadZ+.235;
  const landing=direct?short:sole(ground,0,landingZ);
  if(!landing||(!direct&&(upperTread-treadY>MAX_RISE||treadY-landing.y<.035||treadY-landing.y>MAX_RISE)))return null;
  if(a===RAISED_DETENT){
   if(upperTread-treadY<.035||!raisedToeClear(raisedClearance,blockAt,ground,beam,pitch,frame,z))return null;
  }else for(let j=0;!direct&&j<=28;j++){
   const b=Math.PI/2+(TIP_ANGLE-Math.PI/2)*j/28;
   const y=frame+Math.sin(b)*STEP_ARM,zz=z+Math.cos(b)*STEP_ARM;
   for(const x of [-.33,0,.33])for(const f of [-.079,0,.079]){
    const q=ground(x,zz+f);
    if(!Number.isFinite(q)||q>y-.045||blockAt?.(x,zz+f,q,3.25))return null;
   }
  }
  const centre=ground(0,landingZ);
  for(const x of [-.17,0,.17])for(const zt of [landingZ-.08,landingZ,landingZ+.11]){
   const h=ground(x,zt);
   if(!Number.isFinite(h)||Math.abs(h-centre)>.075||blockAt?.(x,zt,h,3.25))return null;
  }
  const fit={pitch,foot:pads.map(p=>p.y),contactZ:z,goal:frame,adaptive:true,foldedToe:!direct,pads,treadY,treadZ,landingY:centre,landingZ};
  return a===RAISED_DETENT?{...fit,toeAngle:a}:fit;
 }
 return fitToe(TIP_ANGLE)??(!direct&&typeof raisedClearance==='function'?fitToe(RAISED_DETENT):null);
}
