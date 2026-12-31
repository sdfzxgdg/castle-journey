// Bridges the independent motion solvers to the one main-world castled actor.
// Construction captures stock matrices at the identity; scene coordinates are
// applied only via the original object once assembly-local parts are measured.
export function connectCanonicalMini(T,actor,terrain,{couple,installUnified,onEvent=()=>{},detachUnlocked=true,hatchFactory=null}){
 const group=actor.group, parent=group.parent;
 if(!parent)throw Error('Castled actor must already belong to a world');
 const local=group.matrix.clone(), p=group.position.clone(), q=group.quaternion.clone(), scale=group.scale.clone();
 const chassis=actor.rig.model,body=chassis.position.clone(),bodyQ=chassis.quaternion.clone();
 let rig,motion;
 try{
  group.removeFromParent();group.position.set(0,0,0);group.quaternion.identity();group.scale.set(1,1,1);
  // The stock shapes are authored in a level release frame. Don't bake
  // a previous turn's sway or the resting hull's slope into the deck.
  chassis.position.set(0,0,0);chassis.quaternion.identity();
  group.updateMatrix();group.updateMatrixWorld(true);
  rig=couple(T,actor,onEvent,{terrain,dev:false,unlockedAt:detachUnlocked?'sky-city':null});
  motion=installUnified(T,actor,{terrain,state:{x:0,z:0,yaw:0,speed:0,spin:0,walking:false},rig});
 }finally{
  chassis.position.copy(body);chassis.quaternion.copy(bodyQ);
  group.position.copy(p);group.quaternion.copy(q);group.scale.copy(scale);group.matrix.copy(local);
  parent.add(group);group.updateMatrixWorld(true);
 }
 const hatch=hatchFactory?.(T,actor,{terrain,rig},motion)??null;
 let hopHeld=false;
 const api={
  state:rig.state,rig,motion,hatch,
  split(input){if(hatch?.lock()||!motion.canDetach())return false;hopHeld=false;motion.beforeAction();return rig.detach(input)},
  tick(dt,input={}){
   const hop=!!input.hop;
   if(hop&&!hopHeld)motion.requestHop?.();
   hopHeld=hop;
   rig.tick(dt,input);if(rig.state.mode!=='full')motion.update(dt);
  },
  join(){return !hatch?.lock()&&motion.canDetach()&&rig.join()},
  acceptance:()=>rig.acceptance()
 };
 return api;
}
