// Five existing parts; no mesh edits, scaling, extra hull or re-parenting.
// Only call AFTER the original dry src.setPose(te,permit), 26 <= te <= 41.
// This is NOT a general m.sample hook: the normal swim path owns its own seal.
const STROKE=.29, HOME=2.457;
const push=x=>{const u=Math.max(0,Math.min(1,(x-.015)/.404));return u*u*u*(10+u*(-15+6*u))};
export function mountDrySeal(rig){
  const {seal,jaw,model}=rig;
  if(!seal||seal.children.length!==5||seal.parent!==model||jaw.parent!==model||
    Math.abs(seal.position.y-HOME)>1e-8||Math.abs(jaw.rotation.x)>1e-8||
    seal.position.z!==0||seal.position.x!==0||seal.quaternion.w!==1)
    throw Error('Mount on settled dry V55, mouth closed');
  const home=seal.position.clone(), p=home.clone();
  let owned=false;
  function requireLatched(){if(owned)throw Error('First stow ramp, jaw and seal on dry land')}
  function follow(state){
    if(!state || !(state.mode==='entry'||(state.t===41&&state.mode==='run'))){
      requireLatched();
      return null; // no writes on water/air/normal land samples
    }
    const gate=state.go?Math.min(state.t-26,41-state.t,5.5):0;
    const stroke=STROKE*push(gate), parked=state.jaw>=1-1e-8 && stroke===STROKE;
    if(state.jaw>0 && Math.abs(stroke-STROKE)>1e-8)throw Error('Jaw moved before gate cleared sill');
    // Seat on the forward guide; once seated ride the existing cheek trunnion.
    // Use the actual quaternion so reversal is identical even when seeking.
    p.copy(home); p.z+=stroke;
    if(state.jaw>0)p.sub(jaw.position).applyQuaternion(jaw.quaternion).add(jaw.position);
    seal.position.copy(p);
    if(state.jaw>0)seal.quaternion.copy(jaw.quaternion); else seal.quaternion.identity();
    owned=stroke>0||state.jaw>0;
    seal.updateWorldMatrix(true,true);
    return {stroke,angle:jaw.rotation.x,latched:!owned,
      parked,sealClearForCrossing:!!state.stairSafe&&parked};
  }
  return {follow,requireLatched, get latched(){return !owned}};
}
