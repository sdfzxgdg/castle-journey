// Constant-geometry donor vanes: scull at their original bearings and let the
// pressure cell glide. This animation never writes the boat's velocity/heading.
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const filtered=(x,v,k,dt)=>x+(v-x)*(-Math.expm1(-k*dt));
const curve=(lo,hi,v)=>{const f=cap((v-lo)/(hi-lo),0,1);return f*f*(3-2*f)};
// Volumes swept by the real vane tips and rudder at full extension and
// full tuck, in the pilot frame. Also used against the separated stock.
// Each tuple is [side, height, fore-aft, radius].
export const foilSweep=[[0,.22,-4,.84],[0,1.49,-3.7,.88]]
for(const s of [-1,1])for(const [x,y,z,r] of [
 [1.75,.08,-1.33,.79],[2.65,.14,-2.07,.97],[3.62,.45,-2.89,1.03],
 [4.63,.65,-2.72,.94],[4.17,.93,-3.66,.85],[3.23,.39,-4.15,.89],
 [2.06,.12,-4.43,.88],[1.08,.46,-3.78,.91]
])foilSweep.push([s*x,y,z,r])
export function createFishFins(T){
 const e=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion(),goal=new T.Quaternion();
 let beat,thrust,steering,waterLoad,follow,lift,skim,opening,flow,slipstream,boostPower,stowState,release,releaseAge;
 const reset=()=>{beat=thrust=steering=waterLoad=follow=lift=skim=flow=slipstream=boostPower=0;opening=1;stowState=release=null;releaseAge=0}; reset();
 function prepare(dt,drive,speed,command,rise,boost){
  flow=cap(Math.abs(speed)/5,0,1);
  opening=filtered(opening,1,3.2,dt);thrust=filtered(thrust,drive,drive?3.6:2.0,dt);
  // Preview the scull at the bearing, then develop finite force in water.
  const bearing=filtered(steering,command,14.5,dt);
  // Pressure at the previous hinge angle is what can steer this tick.
  follow=filtered(follow,steering,18,dt);
  const loaded=filtered(waterLoad,steering,7.0,dt);
  // Countersteering transfers drag across the hinge over several ticks:
  // a loaded vane cannot instantaneously scull in the opposite direction.
  steering+=steering*command<-.08?cap(bearing-steering,-5*dt,5*dt):bearing-steering;
  waterLoad=loaded;
  lift=filtered(lift,rise,4.8,dt);
  boostPower=filtered(boostPower,boost&&drive>0?1:0,3.6,dt);
  const load=curve(.07,.40,thrust);
  const tuck=cap(load*curve(.55,4.5,speed)*.62+boostPower*curve(.20,4.0,speed)*.38,0,1);
  slipstream=filtered(slipstream,tuck,tuck>slipstream?3.8:2.1,dt);
  const demand=Math.abs(thrust),heave=Math.abs(lift);
  beat=(beat+dt*(2.4+3.1*demand+1.5*boostPower+1.15*Math.abs(steering)+.8*heave))%(2*Math.PI);
  // A tail beat bends around the central line but doesn't wiggle the
  // player's trajectory/camera target or disturb the saved glide curve.
  const sway=(.029*demand+.093*slipstream)*Math.sin(beat-.58)*(1-.62*Math.abs(steering));
  return {waterLoad,follow,sway};
 }
 // Cache real silhouette vertices at stock proportions, once per assembly.
 // Test actual projected blade points against the local seabed when the
 // hull's existing support contacts indicate that the submarine is near it.
 const guards=new WeakMap(),m=new T.Matrix4(),rel=new T.Matrix4(),inverse=new T.Matrix4(),
  vec=new T.Vector3(),qa=new T.Quaternion(),axis=new T.Vector3(0,0,1);
 function witness(pin){
  if(guards.has(pin))return guards.get(pin);
  const dirs=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)
   if(a||b||c)dirs.push({a,b,c,s:-Infinity,p:new T.Vector3()});
  pin.n.updateWorldMatrix(true,true);inverse.copy(pin.n.matrixWorld).invert();
  pin.n.traverseVisible(o=>{
   const g=o.isMesh&&o.geometry;if(!g)return;
   rel.multiplyMatrices(inverse,o.matrixWorld);
   const v=g.attributes.position,ix=g.index?.array,ids=ix?new Set(ix):Array.from({length:v.count},(_,i)=>i);
   for(const i of ids){
    vec.fromBufferAttribute(v,i).applyMatrix4(rel);
    for(const d of dirs){const k=vec.x*d.a+vec.y*d.b+vec.z*d.c;
     if(k>d.s){d.s=k;d.p.copy(vec)}}
   }
  });
  const w={points:[...new Map(dirs.map(d=>[d.p.toArray().join(','),d.p])).values()],angle:0};
  guards.set(pin,w);return w;
 }
 function step(dt,pins,rudder,bed,gap=Infinity){
  skim=filtered(skim,1-curve(.34,1.24,gap),5.8,dt);
  stowState=null;
  const ease=(x,v,k)=>filtered(x,v,k,dt);
  const work=Math.abs(thrust),bend=Math.abs(steering),heave=Math.abs(lift);
  const stroke=Math.sin(beat),feather=Math.cos(beat);
  const tailWork=cap(.78*work+.25*bend+.11*heave+.18*flow,0,1);
  const tailSweep=(.39+.11*slipstream+.06*boostPower)*tailWork;
  const tailAngle=opening*(.21*steering+.086*waterLoad+tailSweep*(1-.47*bend)*(.88*Math.sin(beat-1.05)+.12*Math.sin(2*beat-1.82)));
  for(const pin of pins){
   // Positive local X is the swimmer's left. Left turn first uses the
   // right paddle while its inner vane feathers; reverse sculls forward.
   const s=pin.s,out=-s*steering,outside=Math.max(0,out),inside=Math.max(0,-out);
   const tuck=slipstream*(1-.82*outside);
   const amp=.014*flow+work*.115*(1-.82*tuck)*(1-.60*inside)+.24*outside+.018*inside+.075*heave;
   const sign=1-2*curve(.06,.52,-thrust),scull=sign*amp*stroke-.22*outside;
   // Preserve the yaw corridor occupied by the six original rudder
   // stays. In a hard turn the outside blade opens to catch water.
   const room=cap(-s*tailAngle/.49,0,1);
   const featherYaw=cap(.05+.08*inside+scull+.54*tuck,-.42,.59-.08*bend-.145*room);
   // Fold toward the actual aft sockets and feather the blades with the
   // flow. Release extends smoothly again; no force is added to coast.
   e.set((-.05-.27*lift+.18*tuck+amp*.43*feather)*opening,
    s*featherYaw*opening,
    s*(-.71+.13*inside-.27*tuck+amp*.37*feather+.232*skim*(1-.73*tuck))*opening,'YXZ');
   q.setFromEuler(e);goal.copy(q);
   if(bed){
    const w=witness(pin);pin.n.parent.updateWorldMatrix(true,false);
    // Tuck at the existing hinge before a loaded paddle would cut the bed.
    // Do not alter the hull, velocity, landing pad, or water depth.
    const clearance=(candidate)=>{
     m.compose(pin.n.position,candidate,pin.n.scale).premultiply(pin.n.parent.matrixWorld);
     let d=Infinity;for(const tip of w.points){
      vec.copy(tip).applyMatrix4(m);d=Math.min(d,vec.y-bed(vec.x,vec.z));
     }return d;
    };
    const gap=clearance(goal),want=cap((1.15-gap)*.52,0,.78);
    w.angle=ease(w.angle,want,want>w.angle?16:5);
    if(w.angle>1e-6){
     const original=q.copy(goal);qa.setFromAxisAngle(axis,s*w.angle);goal.multiplyQuaternions(qa,original);
     for(let j=0;j<2;j++){const rem=clearance(goal);if(rem>.18||w.angle>=.95)break;
      w.angle=Math.min(.95,w.angle+(.24-rem)*.53);qa.setFromAxisAngle(axis,s*w.angle);goal.multiplyQuaternions(qa,original)}
    }
   }else if(guards.has(pin)){const w=guards.get(pin);w.angle=ease(w.angle,0,5);if(w.angle>1e-6){qa.setFromAxisAngle(axis,s*w.angle);goal.premultiply(qa)}}
   pin.n.quaternion.copy(goal);
  }
  // At speed the central fan supplies most thrust. Its loaded side
  // keeps a wider corridor while the other blade feathers inboard.
  // A freshly released fan still has the mother's measured hinge
  // angles. Let water load it before applying the swimming stroke.
  let drop=.82+.12*tailWork,flex=.046*lift,angle=tailAngle
  if(releaseAge<.34){
   release??=readFan(rudder)
   releaseAge+=dt
   const rest=1-curve(0,.34,releaseAge)
   drop+=(release[0]-drop)*rest
   flex+=(release[1]-flex)*rest
   angle+=(release[2]-angle)*rest
  }
  rudder.pose({mode:'swim',drop,rudder:angle},flex);
 }
 // Recover the shared deploy and flex values from the actual outer
 // stays. fitRudder weights those two by .68 and 1 respectively.
 function readFan(rudder,targets=null){
  const angle=r=>targets?e.setFromQuaternion(targets.get(r.g),'XYZ').x:r.g.rotation.x;
  const a=rudder.ribs[0],b=rudder.ribs[5],ka=a.a+.016-a.rest,kb=b.a+.016-b.rest;
  const va=angle(a)-a.rest,vb=angle(b)-b.rest,drop=(va-.68*vb)/(ka-.68*kb);
  return [drop,vb-kb*drop,targets?e.setFromQuaternion(targets.get(rudder.yaw),'YXZ').y:rudder.yaw.rotation.y];
 }
 // Rebuild the continuous pose from the actual stock hinges at both ends.
 // Interpolating only vertex buffers would make the canvas and spars disagree.
 function stow(pins,rudder,saved,u){
  if(!stowState){
   const targets=new Map(saved.nodes.map(o=>[o.n,o.q]));
   stowState={pins:pins.map(p=>p.n.quaternion.clone()),from:readFan(rudder),to:readFan(rudder,targets)};
  }
  const k=cap(u,0,1),{from,to}=stowState;
  const v=i=>from[i]+(to[i]-from[i])*k;
  pins.forEach((p,i)=>p.n.quaternion.copy(stowState.pins[i]).slerp(p.q,k));
  rudder.pose({mode:'swim',drop:v(0),rudder:v(2)},v(1));
 }
 // The fish leaves and returns to the cradles in its glide pose. There
 // is no frame with the original upright paddles clipping the waterline.
 const glide=s=>new T.Quaternion().setFromEuler(e.set(-.05,s*.05,-s*.71,'YXZ'))
 return {prepare,step,reset,stow,glide};
}
