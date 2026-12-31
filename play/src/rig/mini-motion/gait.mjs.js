// Local docking coordinates: +Z is the original bow, +X starboard.
// Grounded diagonal gait and permissive circular capture use the same IK targets.
import {fluid,mix as fluidMix,loadAt,pressure} from '../../fluid-drive.mjs.js';
import {boostCap,criticalPath} from '../../native-boost.mjs.js';
const {PI,sin,cos,abs,hypot,max,min,atan2}=Math;
export const limit=(x,a,b)=>min(b,max(a,x));
export const sweep=(a,b,n)=>{const u=limit((n-a)/(b-a),0,1);return u*u*(3-2*u)};
export const wrap=a=>atan2(sin(a),cos(a));
export const DOCK=14.35, BERTH=6.25, RADIUS=4.62, CENTER=1.06;
export const MAGNET_REACH=19;
// Dry forward bounding is available only once the pilot has actually
// cleared the split. Keep the input, shore, reverse and assembly contracts.
export const MINI_BOUND=17.4;
export const SEA=-.78, MOUTH=2.099;
export function floorAt(z){
 return 4.25*sweep(26,44,z)*(1-sweep(47,65,z))-5.67*sweep(65,83,z)
}
export const gradeAt=z=>(floorAt(z+.045)-floorAt(z-.045))/.09;
export const submerged=z=>sweep(.42,MOUTH+1.26,SEA-floorAt(z));
export const onMap=(x,z)=>Math.abs(x)<55&&z>=-24&&z<=111;
const footprintOffsets=[[-3.3,0],[3.3,0],[0,-3.3],[0,3.3]];
export function flatDryFootprint(terrain,x,z,wet){
 if(wet>=.001||abs(terrain.grade?.(x,z)??gradeAt(z))>=.006)return false;
 const height=terrain.height??((_,z)=>floorAt(z)),h=height(x,z);
 return footprintOffsets.every(([dx,dz])=>abs(height(x+dx,z+dz)-h)<.011);
}
const near=(a,b,s)=>a+limit(b-a,-s,s);
export function hits(blocks,x,z){
 return blocks.some(({min:lo,max:hi})=>hypot(max(0,lo.x-x,x-hi.x),max(0,lo.z-z,z-hi.z))<RADIUS)
}
export function acceptance(p,blocks=[],reach=MAGNET_REACH){
 const lateral=abs(p.x),depth=abs(p.z),angle=abs(wrap(p.yaw))*180/PI;
 const distance=blocks.length?Math.min(...blocks.map(({min:lo,max:hi})=>hypot(max(0,lo.x-p.x,p.x-hi.x),max(0,lo.z-p.z,p.z-hi.z)))):hypot(lateral,depth);
 const range=distance<=reach,settled=abs(p.speed)<=.085&&abs(p.spin)<=.045&&!p.walking;
 return {distance,side:range,range,aligned:true,settled,lateral,depth,angle,clear:true,why:range?'':'靠近你留下的任一散件，再按 E。',can:range};
}
const ref=(x,z,yaw,leg,compact=0)=>{
 const lx=leg.a.x+(leg.s*2.40-leg.a.x)*compact,lz=leg.a.z+(leg.z*1.949-leg.a.z)*compact;
 return {x:x+cos(yaw)*lx+sin(yaw)*lz,z:z+cos(yaw)*lz-sin(yaw)*lx,yaw,lift:0,seat:true};
};
const mix=(a,b,t,h,settle=false)=>{
 const q=settle?t*t*t*(t*(6*t-15)+10):sweep(0,1,t);
 return {x:a.x+q*(b.x-a.x),z:a.z+q*(b.z-a.z),yaw:a.yaw+q*wrap(b.yaw-a.yaw),lift:h*sin(PI*t)**2,seat:t>=1};
};
function steps(u,n,path,l,h){
 let p=Math.min(u*n,n),k=min(n-1,Math.floor(p)),v=p-k;
 // One diagonal is planted throughout each half-cycle, including the seam.
 const swing=(l.s*l.z>0?0:1)===(k&1);
 const at=i=>path(i<0?0:i>=n-2?1:(i+1.45)/n,l);
 if(u===0||u===1)return path(u,l);
 return swing?mix(at(k-2),at(k),v,h):at(k-1);
}
export function transport(legs,blocks,fallEnd,returnEnd,terrain={}){
 const s={mode:'full',x:0,z:0,yaw:0,speed:0,spin:0,walking:false,t:0,blocked:'',distance:0,odometer:0,travelled:false};
 let mayExit=true,phase=0,parity=0,start=null,duration=.28,locked=false,finish=0,waterPower=0;
 const targets=legs.map(l=>ref(0,0,0,l));let origins=[],touchdown=[];
 function open(motion={}){
  if(s.mode!=='full')return false;
  Object.assign(s,{mode:'split',x:0,z:0,yaw:0,speed:0,spin:0,walking:false,t:0,blocked:'',distance:0,odometer:0,travelled:false});
  s.speed=motion.speed||0;s.spin=motion.spin||0;
  for(let i=0;i<4;i++)targets[i]=ref(0,0,0,legs[i]);
  mayExit=true;phase=0;parity=0;finish=0;locked=false;waterPower=0;return true;
 }
 function close(){
  if(s.mode!=='mini'||!acceptance(s,blocks,terrain.stockReach).can)return false;
  s.mode='join';s.t=0;s.blocked='';return true;
 }
 function beginStep(){
  phase=0;duration=limit(.193-.021*abs(s.speed)-.042*abs(s.spin),.074,.193);
  origins=targets.map(f=>({...f}));touchdown=[];
 }
 function drive(dt,input){
  let throttle=limit(input.go||0,-1,1),steer=limit(input.turn||0,-1,1);
  const wet=terrain.wet?.(s.x,s.z)??submerged(s.z);let top=input.fine?.73:input.run?6.96+.18*wet:4.36+.39*wet;
  const fine=!!input.fine,brake=!!input.stop,free=s.mode==='mini'&&s.boundAir;
  // Tune only planted miniature travel. Give the stock solver back its
  // full response before the water-band blend begins or a hop leaves land.
  const dry=s.mode==='mini'&&!free?1-sweep(0,.06,wet):0;
  // D + right thumb is clockwise as seen from above (+Z forward).
  const bound=s.mode==='mini'&&throttle>0&&input.run&&!fine&&!brake;
  let headroom=0;
  if(bound){
    const xAhead=s.x+sin(s.yaw)*6.8,zAhead=s.z+cos(s.yaw)*6.8;
    const rise=terrain.height?abs(terrain.height(xAhead,zAhead)-terrain.height(s.x,s.z)):0;
    // A few cm of road crown should not turn a sprint into a walk.
    // Grade reduces available thrust progressively, not the gait itself.
    const grade=rise/6.8;
    headroom=(1-.58*sweep(.085,.49,grade))*(1-wet);
    top+=(MINI_BOUND-top)*headroom;
  }
  // The actual shore gradually blends the water band, without affecting
  // how the minicastle handles before it floats or can hop on dry ground.
  if(s.mode==='mini'&&input.run&&!fine&&!brake)top=boostCap(top)*(1-.35*dry);
  const afloat=s.mode==='mini'?sweep(.06,.95,wet):0;
  waterPower=afloat>0?pressure(waterPower,!!input.run&&!fine&&!brake,dt,.74,.58):0;
  const waterBand=fluidMix(fluid.miniSea,boostCap(fluid.miniSeaBoost),loadAt(0,1,waterPower));
  if(!fine&&!brake)top=fluidMix(top,waterBand,afloat);
  // The brake still stops a ground step; after take-off the same drive
  // carries momentum, with only limited steering until first contact.
  const want=brake?0:throttle*top;
  const rising=abs(want)>abs(s.speed)&&want*s.speed>=0;
  const dryRate=(brake?17+6*sweep(12.4,17.4,s.speed):abs(want)>abs(s.speed)?4.79+headroom*(3.48+3.72*sweep(4.5,9.6,s.speed)):6.98+3.6*sweep(6.96,9.8,s.speed)+6.5*sweep(12.4,17.4,s.speed))*(1-wet*.26);
  // Keep the original coast in its original band. Retire only the new
  // extra speed faster when a turn or release asks for less thrust.
  const overspeed=max(0,abs(s.speed)-fluidMix(MINI_BOUND,fluid.miniSeaBoost,afloat));
  const extraBrake=s.mode==='mini'&&!rising?min(34,overspeed*3.2):0;
  if(!free)s.speed=near(s.speed,want,dt*((brake?dryRate:fluidMix(dryRate,rising?3.84+1.16*waterPower:5.45,afloat))+extraBrake));
  // A camera-relative water command is already rate-limited. Keep
  // the grounded spin solver and all jump / brake constraints intact.
  if(s.mode==='mini'&&wet>.75&&!free&&!brake&&Number.isFinite(input.waterRate))s.spin=limit(input.waterRate,-1.17,1.17);
  else{
   const turnGain=fine?1:1+.18*dry;
   s.spin=near(s.spin,brake?0:steer*(fine?.33:1.17)/(1+.055*abs(s.speed))*(free?.22:1)*turnGain,dt*(brake?9:4.6*turnGain));
  }
  s.yaw=wrap(s.yaw+s.spin*dt);s.blocked='';
  // A certified planted hop may retain its own ground push once. Debris
  // and the normal world gate still test the resulting physical substep.
  if(free&&abs(s.speed)<=.045&&!brake)s.speed=terrain.stepHopPush?.(s,throttle,steer,dt)||s.speed;
  const dx=sin(s.yaw)*s.speed*dt,dz=cos(s.yaw)*s.speed*dt;
  const nx=s.x+dx,nz=s.z+dz;
  // The fallen structure surrounds the pilot. Until the whole chassis has
  // left this envelope, testing each overlapping fragment for approach can
  // deadlock every exit at once. Only enforce re-entry after clearing it.
  let hit=false;
  if(s.mode==='mini'&&mayExit&&!hits(blocks,s.x,s.z))mayExit=false;
  function openPath(t){
   const x=s.x+t*dx,z=s.z+t*dz;
   if(s.mode==='mini'&&!mayExit)for(const {min:lo,max:hi} of blocks){
    const d=(x,z)=>hypot(max(0,lo.x-x,x-hi.x),max(0,lo.z-z,z-hi.z));
    if(d(x,z)<3.06&&d(x,z)+1e-5<d(s.x,s.z)){hit=true;return false;}
   }
   return terrain.onMap?.(x,z)??onMap(x,z);
  }
  const fast=s.mode==='mini'&&(input.run||abs(s.speed)>MINI_BOUND+1e-7)&&hypot(dx,dz)>.075;
  if(!(fast?criticalPath(dx,dz,0,.075,openPath):openPath(1))){
   s.blocked=hit?'前方有落屋，先反向退開':'前方已到路緣或太窄，請轉向';s.speed=0;
  }else{
   s.x=nx;s.z=nz;s.odometer+=hypot(dx,dz);
  }
  s.distance=acceptance(s,blocks,terrain.stockReach).distance;s.travelled ||= hypot(s.x,s.z)>3;
  const compact=s.mode==='split'?sweep(.045,1.485,s.t):s.mode==='join'?1-sweep(.09,1.41,s.t):1;
  // Place the same feet at their full-width sockets as the hip is extended.
  // If the player is stationary each diagonal still steps, the weight-bearing
  // pair stays put. Avoid sliding all four feet together when the shell opens.
  const moving=abs(s.speed)+2*abs(s.spin)>1e-6 || (compact>0&&compact<1);
  if(!moving&&!s.walking)return;
  if(!s.walking){s.walking=true;parity=0;beginStep()}
  if(moving){finish=0;locked=false;}
  else if(!locked){locked=true;finish=3;}
  phase=min(1,phase+dt/duration);if(phase>1-1e-8)phase=1;
  const ahead=duration*(1.39-phase);
  const dryTurn=s.mode==='mini'&&flatDryFootprint(terrain,s.x,s.z,wet);
  for(let i=0;i<4;i++){
   const l=legs[i];if((l.s*l.z>0?0:1)!==parity)continue;
   let f=ref(s.x+sin(s.yaw)*ahead*s.speed,s.z+cos(s.yaw)*ahead*s.speed,s.yaw+ahead*s.spin,l,compact);
   // A planted diagonal does not chase the hull. Commit the next dry
   // turning target before its descent, so it arrives at zero XZ velocity.
   const settle=dryTurn&&(!!touchdown[i]||abs(s.spin)>.045);
   if(settle&&phase>=.70)f=touchdown[i]??=f;
   const d=hypot(f.x-origins[i].x,f.z-origins[i].z);
   targets[i]=mix(origins[i],f,phase,min(.42,.26*d+.01),settle);
  }
  if(phase>=1){
   parity^=1;
   if(!moving&&--finish<=0){s.walking=false;locked=false;}
   else beginStep();
  }
 }
 function step(dt,input={}){
  if(s.mode==='full')return;
  if(s.mode==='split'||s.mode==='join')s.t+=dt;
  drive(dt,input);
 }
 return {s,open,close,targets,step};
}


