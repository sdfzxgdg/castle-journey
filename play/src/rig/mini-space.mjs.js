// Use the canonical hull's parked frame for physical staging. World collision
// and floor queries remain authoritative; the miniature yard is not imported.
import {classifyCrossing,CONTACTS} from '../ground-traversal.mjs.js';
import {locateStock,pullCorridor} from './stock-ground.mjs.js';
const finite=(...xs)=>xs.every(Number.isFinite);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=(a,b,x)=>{const n=clamp((x-a)/(b-a));return n*n*(3-2*n)};
export const MINI_RADIUS=4.62,MINI_HEIGHT=7.4,STEP_HOP_RESERVE=2.05;
export function makeMiniSpace(anchor,{support,driveSupport=support,collision=()=>false,assemblyCollision=null}={}){
 if(!anchor||!finite(anchor.x,anchor.y,anchor.z,anchor.yaw)||typeof support!=='function')throw Error('A settled world anchor and support are required');
 const {x,y,z,yaw}=anchor,profile=anchor.profile??'top',c=Math.cos(yaw),s=Math.sin(yaw);
 const position=(u,v,w=0)=>({x:x+c*u+s*v,y:y+w,z:z-s*u+c*v});
 const inverse=(X,Y,Z)=>({x:c*(X-x)-s*(Z-z),y:Y-y,z:s*(X-x)+c*(Z-z)});
 let reference=y;
 function surface(u,v,ref=reference,staging=false){
  if(!finite(u,v,ref))return null;
  const p=position(u,v),layer=profile==='sky'?(staging?'sky':'mini-sky'):profile;
  let r=support(p.x,p.z,ref+5.8,layer);
  // Assembly needs the rendered ground under the chassis, including lawn,
  // not a parking permit for a second full-size hull.
  if(profile==='sky'&&!r&&staging)r=support(p.x,p.z,ref+5.8,'mini-sky');
  if(profile==='sky'&&!r&&!staging){
   // Newly reachable off-road structural triangles share the pilot's
   // external support ray. It excludes the pedestrian flower court (#37),
   // roofs and the abstract 294m flight datum; do not synthesize a floor.
   const actual=driveSupport(p.x,p.z,ref+5.8,'sky-drive');
   if(actual?.kind==='sky-stone'&&actual.water===null&&Math.abs(actual.y-ref)<=2.25)r=actual;
  }
  if(!r||!Number.isFinite(r.y)||!(r.water==null||Number.isFinite(r.water)))return null;
  return {...r,x:p.x,z:p.z,localY:r.y-y,localWater:r.water==null?null:r.water-y};
 }
 function updateReference(localY){if(Number.isFinite(localY))reference=y+localY;}
 const height=(u,v)=>surface(u,v)?.localY??reference-y;
 const waterLine=(u,v)=>surface(u,v)?.localWater??null;
 const wet=(u,v)=>{const r=surface(u,v);return r?.localWater==null?0:ease(.08,2.4,r.localWater-r.localY)};
 const grade=(u,v)=>(height(u,v+.045)-height(u,v-.045))/.09;
 // Only certify the existing grass-to-paving seams. Never allow an
 // unsupported perimeter or a real obstacle, even with the hull in flight.
 let edgeHint='';
 function meadowStep(from,to,u,v,pose){
  const rise=to.y-from.y;
  if(Math.abs(rise)<=CONTACTS.mini.skim)return true;
  const d=Math.hypot(u-pose.x,v-pose.z);
  if(d<1e-8)return false;
  // The compact shoe requires a continuous real tread beyond the edge.
  const X=(u-pose.x)/d,Z=(v-pose.z)/d,{width,depth,jump}=CONTACTS.mini;
  const seat=[-width*.5,0,width*.5].every(a=>[depth*.19,depth*.6,depth].every(b=>{
   const p=surface(u+X*b+Z*a,v+Z*b-X*a,to.y);
   return p&&p.water===null&&Math.abs(p.y-to.y)<=.157;
  }));
  const band=classifyCrossing({rise,width:seat?width:0,depth:seat?depth:0,safe:true},'mini');
  if(band==='skim'||band==='step')return true;
  if((band!=='jump'&&band!=='drop')||!seat||Math.abs(rise)>jump+.0001)return false;
  if(pose.airborne&&pose.bottom>=Math.max(from.y,to.y)+.035)return true;
  edgeHint='jump';return false;
 }
 function onMap(u,v,pose=null){
  edgeHint='';
  const r=surface(u,v);
  if(!r)return false;
  const base=Math.max(r.y,r.water??r.y);
  if(Math.abs(base-reference)>2.25)return false;
  if(collision(r.x,base,r.z,MINI_RADIUS,MINI_HEIGHT,profile==='sky'?{miniPhysical:true}:undefined))return false;
  if(profile==='sky'&&pose&&r.water===null){
   const before=surface(pose.x,pose.z,reference);
   if(before?.water===null&&(before.openMeadow||r.openMeadow)&&!meadowStep(before,r,u,v,pose))return false;
  }
  return true;
 }
 // Read-only reserve for a newly transferred planted impulse. Use the
 // exact compact support at each point and the *same* radius; the reserve
 // flag asks the sky mesh to include the roof above the normal envelope.
 function clearStepHop(u,v,yaw,heightReserve){
  const floor=surface(u,v);if(profile!=='sky'||floor?.water!==null)return false;
  const apex=floor.y+heightReserve,dx=Math.sin(yaw),dz=Math.cos(yaw);
  let last={x:u,z:v};
  for(let i=0;i<=10;i++){
   const x=u+dx*i*.10,z=v+dz*i*.10,to=surface(x,z),extra=apex-to?.y;
   if(to?.water!==null||!(extra>=0&&extra<=STEP_HOP_RESERVE)||
      !onMap(x,z,{...last,airborne:true,bottom:apex})||
      collision(to.x,to.y,to.z,MINI_RADIUS,MINI_HEIGHT+extra,{miniHopReserve:true}))return false;
   last={x,z};
  }
  return true;
 }
 // Big hulls and Mini use different neighbourhood meshes. On a real outdoor
 // meadow keep the big rig mobile if the compact body's parked swept
 // footprint would already overlap a pool rim, a pergola or other solid.
 function splitMeadowBlocked(){
  if(profile!=='sky')return false;
  const p=surface(0,0);
  return !!p?.openMeadow&&p.water===null&&
   collision(p.x,p.y,p.z,MINI_RADIUS,MINI_HEIGHT,{miniPhysical:true});
 }
 // The compact choreography unfolds at the parked centre before it can
 // choose a direction. If that initial footprint overlaps a real solid,
 // even the first planted step would be rejected by normal movement.
 function compactStartBlocked(){
  const p=surface(0,0);
  return !!p&&p.water===null&&
   collision(p.x,p.y,p.z,MINI_RADIUS,MINI_HEIGHT,profile==='sky'?{miniPhysical:true}:undefined);
 }
 // Validate the actual occupied centre, not a marked berth or its yaw.
 const stageFloor=(u,v,ref=y)=>surface(u,v,ref,true);
 const dry=p=>p&&!(p.water!=null&&p.y<p.water-.005);
 function centreIssue(u,v){
  const r=stageFloor(u,v,reference);
  if(!r)return 'ground';
  if(!dry(r))return 'wet';
  if(Math.abs(r.y-reference)>1.35)return 'rough';
  // Same authority and extents as before; only retain the reason.
  return stockSolid({...r,y:r.y+.17},1.8,6.8)?'obstacle':'';
 }
 const fullSupport=(u,v)=>!centreIssue(u,v);
 // Recombining in place must keep the restored full hull's own ground
 // stratum and clearance, not just the Mini's narrower local contact.
 function canReassemble(u,v){
  if(!fullSupport(u,v))return false;
  if(profile!=='sky')return true;
  const p=position(u,v),q=driveSupport(p.x,p.z,reference+5.8,'sky-drive');
  return dry(q)&&Math.abs(q.y-reference)<=.5;
 }
 function stockSolid(p,r,h){
  if(!p)return true;
  return collision(p.x,p.y,p.z,r,h)||!!assemblyCollision?.(p.x,p.y,p.z,r,h,profile);
 }
 function locate(){
  const result=locateStock({ground:stageFloor,solid:stockSolid,full:fullSupport});
  if(!result.why)return result;
  const cause=centreIssue(0,0);
  if(cause)return {...result,cause};
  const ground=(u,v)=>{
   const g=stageFloor(u,v,y);
   return dry(g)&&Math.abs(g.y-y)<3?g:null;
  };
  // A diagonal exit beside a ledge can leave one connected route to a
  // wider stone bay behind the pile. Reserve it for the existing Mini;
  // do not park a second hull or certify any point without its own floor.
  function recoveryStrip(yaw){
   if(profile!=='sky'||Math.abs(yaw)<.92||Math.abs(yaw)>1.18)return null;
   const side=Math.sign(yaw);
   const lane=[[10.84464,3.74200],[10.30464,3.74214],[8.14410,1.58269],[8.14382,.50269],
    [7.60369,-.03718],[7.60083,-11.37718]].map(([u,v])=>[u*side,v]);
   let previous=null;
   for(let i=1;i<lane.length;i++){
    const [a,b]=lane[i-1],[c,d]=lane[i],n=Math.ceil(Math.hypot(c-a,d-b)/.20);
    for(let j=0;j<=n;j++){
     const u=a+(c-a)*j/n,v=b+(d-b)*j/n,seat=surface(u,v);
     if(!seat||seat.water!==null||previous&&Math.abs(seat.y-previous.y)>.11||
        !onMap(u,v,previous&&{x:previous.u,z:previous.v,airborne:false,bottom:previous.y}))return null;
     previous={u,v,y:seat.y};
    }
   }
   const [a,b]=lane.at(-1);
   return canReassemble(a,b)&&compactPull(a,b)?lane:null;
  }
  return {why:'',compact:true,ground,solid:stockSolid,stroke:0,recoveryStrip};
 }
 // A constrained berth has no 31 m wide debris fan. Sweep the actual
 // centreline of the recall, not the fan from the open-ground choreography.
 function compactPull(u,v){
  if(!fullSupport(u,v)||Math.hypot(u,v)>96)return false;
  const n=Math.ceil(Math.hypot(u,v)/1.25),to=stageFloor(u,v,reference);
  for(let i=1;i<n;i++){
   const t=i/n,w=position(u*t,v*t),h=y+(to.y-y)*t;
   // Bounds of the parked carriage (not an imaginary ground apron).
   if(stockSolid({...w,y:h+.70},2.85,5.85)||stockSolid({...w,y:h+4.0},3.8,5.15))return false;
  }
  return true;
 }
 let pullMemo=null;
 const flightCells=new Map();
 function canPull(u,v,compact=false){
  if(!fullSupport(u,v))return false;
  // When driving during capture, cache one stationary proof (not a
  // rounded cell which could step across the edge of a wall).
  if(pullMemo?.u===u&&pullMemo?.v===v&&pullMemo?.reference===reference)return pullMemo.ok;
  // The fan includes a 32 cm movement reserve. Re-solve when a driver
  // actually crosses it, not once for both 120 Hz gait substeps.
  if(pullMemo?.ok&&!pullMemo.sky&&Math.hypot(u-pullMemo.u,v-pullMemo.v)<.31&&
     Math.abs(reference-pullMemo.reference)<.09)return true;
  function flightSolid(p,r,h){
   const k=[p.x,p.y,p.z,r,h].join(':');
   if(flightCells.has(k))return flightCells.get(k);
   const v=stockSolid(p,r,h);
   if(flightCells.size>4096)flightCells.clear();
   flightCells.set(k,v);return v;
  }
  const ok=compact?compactPull(u,v):pullCorridor(u,v,{ground:stageFloor,solid:flightSolid,reference,anchorY:y,sky:profile==='sky'});
  pullMemo={u,v,reference,ok,sky:profile==='sky'};return ok;
 }
 return {position,inverse,surface,updateReference,height,waterLine,wet,grade,onMap,clearStepHop,splitMeadowBlocked,compactStartBlocked,get edgeHint(){return edgeHint},canStage:()=>!locate().why,locate,fullSupport,canReassemble,canPull};
}
