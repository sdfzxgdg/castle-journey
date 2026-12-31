// Passive adapter: no edits to the kinematic contact solver, its clock, or
// its model. Impact events refer to the same baked collision track as split.
export function assemblyTap(couple,emit){
 return (T,actor,onEvent,options)=>{
  const seen=new Set(),socket=new T.Vector3(),model=actor.rig.model;
  let splitting=false;
  const rig=couple(T,actor,(kind,part,late)=>{
   onEvent?.(kind,part,late);
   if(splitting&&(kind==='release'||kind==='impact'))emit({kind,part,late,t:rig.state.t});
  },options);
  const step=rig.tick;
  rig.tick=(dt,input)=>{
   const joining=rig.state.mode==='join';
   splitting=rig.state.mode==='split';
   const result=step(dt,input);
   splitting=false;
   if(!joining){seen.clear();return result;}
   // Observe the actual fitted model after magnetic physics, before the
   // unified chassis pose. Never use scheduler 'due' as a seating event.
   // The solver restores the entire chassis in the finishing tick. Its
   // detached cell transforms no longer represent individual contacts.
   if(rig.state.mode!=='join'){
    if(rig.state.mode==='full'&&rig.state.rebuilt)emit({kind:'lock',late:0,t:rig.state.t});
    seen.clear();return result;
   }
   const t=rig.state.t;
   for(const part of rig.parts){
    if(seen.has(part)||part.cells[0]?.welded)continue; // belongs to its parent
    let error=0,rotation=0;
    const seated=part.cells.every(row=>{
     if(!(row.f>=1))return false;
     socket.copy(row.center).applyQuaternion(model.quaternion).add(model.position);
     error=Math.max(error,socket.distanceTo(row.p));rotation=Math.max(rotation,row.q.angleTo(model.quaternion));
     return error<.039&&rotation<.081;
    });
    if(seated){
     seen.add(part);emit({kind:'seat',part,late:0,t,error,rotation});
    }
   }
   return result;
  };
  return rig;
 };
}

const unit=x=>Math.min(1,Math.max(0,x));
// Separate pin release and seating from shell impacts. The latter retain
// the existing packed (or recovery) body, never both at the same contact.
// The impact track encodes many strips of the same collision; coalesce.
export function assemblyVoice({kind,part}){
 if(kind==='lock')return {kind:'lock',mini:false,variant:0,pan:0,pace:.54,rate:1,gain:.78,score:1};
 const weight=unit(Math.sqrt((part.kg??0)/1420));
 const strength=unit((part.speed??0)/7*.54+Math.log1p((part.impulse??0)/3000)*.118);
 // Pins and catches belong to their sockets, not to the abandoned stock pile.
 const location=kind==='impact'?part.ground:part.center;
 const pan=.38*Math.max(-1,Math.min(1,(location?.x??part.center?.x??0)/7));
 const material=part.seam?'soil':'stone';
 if(kind==='impact')return {kind:'land',mini:false,variant:0,material,pan,pace:0,rate:.98-.18*weight,
   gain:.24+.49*strength+.095*weight,score:strength+.2*weight};
 const variant=Math.min(2,Math.floor(weight*2.99));
 if(kind==='release')return {kind:'vent',mini:true,variant,pan,pace:.54,rate:1.13-.18*weight,
   gain:.22+.26*weight,score:weight};
 if(kind==='seat'){
  // Same beam sections share their latch material, with slight differences
  // in tension. Mirrored wing roots are one simultaneous, centred event.
  const wood=typeof part.id==='number'||part.id==='room',wing=part.id==='port'||part.id==='starboard';
  const variation=wood?Math.sin(2.4*(part.order??0)):0;
  return {kind:'latch',mini:true,variant:wood?0:wing?2:1,pan,pace:.54,
    rate:1.07-.16*weight+.093*variation,gain:(.22+.31*weight)*(wood?.81+.13*variation:1),score:weight};
 }
 return null;
}
