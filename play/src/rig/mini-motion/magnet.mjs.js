import {floorAt,gradeAt,submerged,SEA,MOUTH,limit,sweep,acceptance,transport,DOCK,BERTH} from './gait.mjs.js';
import {source} from './assembly.mjs.js';
import {contactRoute} from './contact-route.mjs.js';
import {compactStock} from './compact-stock.mjs.js';
import {choreography} from './motion.mjs.js';
const {PI,sin,cos,abs,sqrt,min,max,hypot}=Math;
export function couple(T,castle,onEvent=()=>{},scene={}) {
 const {group,rig:{model,legs}}=castle,V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion();
 const base=source(T,castle),{parts,shell}=base,show=choreography(T,parts),{events,boxes}=show;
 base.restore();
 const exit=1.80,fallEnd=show.span+.125,returnEnd=show.joinSpan;
 // Keep the release clearance around the original shoes, not around the
 // departing driver. Do not withdraw this spacer and pull grounded cargo
 // inward when the rig travels past 4.7 m. All work stays in berth space.
 const parkedFrame={position:V(),quaternion:Q()};
 const emergeAt=2.45,brakeAt=fallEnd-1.23,stopAt=fallEnd-.56;
 let compact=null;
 let exitYaw=0,cruise=0,tempo=1,releaseTick=0;
 const driftStep=1/60;
 function planWalk(){
    // Leave braking and steering space on narrow or oblique aprons. The
    // original terrain provider still has final say at each motion substep.
    const compact=terrain.dropLayout?.();
    const graded=compact||Boolean(terrain.dropGround?.(0,0));
    if(!compact){
     exitYaw=0;
     let clear=0,y=terrain.height(0,0);
     while(clear<14.5){const z=clear+.25,h=terrain.height(0,z);
      if(terrain.onMap&&!terrain.onMap(0,z)||terrain.wet(0,z)>.001||abs(h-y)>(graded?.088:.11))break;
      clear=z;if(graded)y=h;
     }
     return min(.962,max(.18,(clear-4.5)/10.65));
    }
    function room(yaw){
     let clear=0,y=terrain.height(0,0);
     while(clear<14.5){
      const d=clear+.5,x=Math.sin(yaw)*d,z=Math.cos(yaw)*d,h=terrain.height(x,z);
      if(terrain.onMap&&!terrain.onMap(x,z)||terrain.wet(x,z)>.001||
          abs(h-y)>(compact?.62:graded?.176:.22))break;
      clear=d;if(graded)y=h;
     }
     return clear;
    }
    exitYaw=0;let distance=room(0),best=distance;
    if(compact&&distance<10){
     // Follow a walkable ledge instead of automatically driving straight
     // over it. Turn with the existing planted gait; never reorient/warp.
     for(const angle of [.52,-.52,1.05,-1.05,1.57,-1.57,2.1,-2.1,2.62,-2.62,PI]){
      const length=room(angle),score=length-abs(angle)*.78;
      if(score>best+.01){best=score;distance=length;exitYaw=angle;}
     }
    }
    return min(.962,max(0,(distance-3.9)/10.65));
 }
 const walk={go:0,turn:0,run:false,stop:false};
 function emerge(){
    // Only request a throttle. The ordinary acceleration limits, planted
    // diagonals, floor probes, collisions and residual body sway still run.
    s.emerging=s.t>=emergeAt;
    const error=Math.atan2(Math.sin(exitYaw-s.yaw),Math.cos(exitYaw-s.yaw));
    walk.turn=compact&&s.t>1.45&&s.t<stopAt?limit(error*1.75,-1,1):0;
    walk.go=cruise*(compact?max(0,Math.cos(error))**4:1)*sweep(emergeAt,emergeAt+.77,s.t)*(1-sweep(brakeAt,stopAt,s.t));
    return walk;
 }
 const terrain=scene.terrain||{height:(x,z)=>floorAt(z),grade:(x,z)=>gradeAt(z),wet:(x,z)=>submerged(z)};
 const driver=transport(legs,boxes,fallEnd,returnEnd,terrain),s=driver.s;
 const guard=scene.contacts?contactRoute(T,scene.contacts.engine,show.stages,scene.contacts.shapes):null;
 function join(){
  if(!driver.close())return false;
  const {distance}=acceptance(s,boxes,terrain.stockReach);
  // A longer pull gains visible flight time rather than flinging the
  // farthest roofs across several dozen metres in the old 1.6 s beat.
  tempo=1/(1+.033*max(0,distance-19));
  guard?.reset();
  return true;
 }
 Object.assign(s,{waterline:SEA,wet:0,grade:0,height:0,canFly:false,unlocked:false,time:0,flex:0,sway:0,clock:0});
 function unlock(id){if(id==='sky-city')s.unlocked=true;return s.unlocked}
 if(scene.dev)unlock('sky-city');else unlock(scene.unlockedAt);
  // Draw exactly the usable lobe of the berth, not the obstructed part of
 // the circle. Same support / clearance function as the physical interlock.
 const perimeter=[];

 function detach(){
    if(!s.unlocked||s.mode!=='full')return false;
    const compactPlan=terrain.dropLayout?.();
    cruise=planWalk();
    compact=compactPlan?compactStock(T,show,compactPlan,exitYaw):null;
    releaseTick=0;
    show.dropFloor(terrain.dropGround?.(0,0)?terrain.dropGround:null);
    if(!driver.open())return false;
    base.release();Object.assign(s,{emerging:false,wet:0,time:0,grade:0,height:0,clock:0,flex:0,sway:0,prior:0});
    show.physicsGuard.clear();if(compact)compact.fall(0);else show.animate(0,false);group.updateMatrixWorld(true);return true;
 }
 const crossAxis=V(0,0,1),ep=V(),off=V(),terrainQ=Q(),inv=Q(),yAxis=V(0,1,0),xAxis=V(1,0,0),local=Q(),tilt=Q(),ray=V(),bend=V(),start=V(),end=V(),world=V();
 function solve(l,foot,index){
    const {ankle,knee,h,a,pole,L,M,z}=l;
    const wet=s.wet,fx=foot.x,fz=foot.z,grade=terrain.grade(fx,fz),support=terrain.height(fx,fz),slope=Math.atan(grade);
    const clearance=grade===0?0:Math.min(.013,.032*Math.abs(grade));
    const y=support+a.y/Math.cos(slope)+clearance+foot.lift;
    world.set(fx,y,fz).sub(model.position).applyQuaternion(inv);
    ankle.copy(world);
    if(wet>0){
      const wave=3.03*s.clock+1.84*(l.s*l.z);
      world.set(l.s*2.256,.38+.041*sin(wave),l.z*2.078-.123*cos(wave));
      ankle.lerp(world,wet);
    }
    tilt.setFromAxisAngle(xAxis,-slope);local.setFromAxisAngle(yAxis,foot.yaw);
    l.shoe.quaternion.copy(inv).multiply(tilt).multiply(local);
    if(wet>0)l.shoe.quaternion.slerp(local.setFromAxisAngle(xAxis,.388*z),wet);
    // Use the authored shoe, not just its ankle, over the crest and shore.
    ep.copy(ankle).applyQuaternion(model.quaternion).add(model.position);
    if(!terrain.profile&&ep.z>24&&ep.z<85){
      terrainQ.multiplyQuaternions(model.quaternion,l.shoe.quaternion);
      const pos=l.shoe.geometry.attributes.position;let need=0;
      for(let i=0;i<pos.count;i++){
        off.fromBufferAttribute(pos,i).applyQuaternion(terrainQ);
        need=max(need,terrain.height(ep.x+off.x,ep.z+off.z)-ep.y-off.y);
      }
      if(need>0)ankle.add(world.set(0,need+.0005,0).applyQuaternion(inv));
    }
    ray.subVectors(ankle,h);const d=ray.length();
    if(d>L+M-.00001)ankle.copy(h).addScaledVector(ray,(L+M-.00001)/d);
    const depth=ankle.distanceTo(h);ray.normalize();
    bend.copy(pole).addScaledVector(ray,-pole.dot(ray)).normalize();
    const k=(L*L-M*M+depth*depth)/(2*depth);
    knee.copy(h).addScaledVector(ray,k).addScaledVector(bend,sqrt(max(0,L*L-k*k)));
    l.upper.aim(h,knee);l.lower.aim(knee,ankle);l.kneecap.position.copy(knee);l.shoe.position.copy(ankle);
    start.copy(h).lerp(knee,.415);start.z+=.098*z;end.copy(knee).lerp(ankle,.755);
    shell.dampers[index].solve(start,end);return d-L-M;
 }
 function drive(dt,input){
    const old=s.speed;s.clock+=dt;
    driver.step(dt,s.mode==='split'?emerge():input);
    const wet=s.wet=terrain.wet(s.x,s.z),h=terrain.height(s.x,s.z);
    const accel=(s.speed-old)/dt,freq=2*PI*(1.64+.151*4);
    s.sway+=(freq*freq*(limit(.0128*accel,-.115,.115)-s.flex)-.62*freq*s.sway)*dt;
    s.flex=limit(s.flex+dt*s.sway,-.149,.149);
    const immersion=s.mode==='join'?sweep(returnEnd-1.43,returnEnd,s.t*tempo):0;
    s.waterline=terrain.waterLine?.(s.x,s.z)??SEA;
    s.height=wet>0?max(h,s.waterline-MOUTH-(3.27-MOUTH)*immersion)+wet*.018*sin(2.28*s.clock):h;
    s.grade=terrain.grade(s.x,s.z)*(1-wet);
    // Afloat: no nose-first planing, no flying. The fins stay at the same hinges.
    model.position.set(s.x,s.height,s.z);
    // The parked hull starts at its level datum. Let the chassis take up
    // the road angle only as its shoulders leave the steam rails. Applying
    // all of the slope in the first tick shoves a rail through the aft fin.
    const gradeShare=s.mode==='split'?sweep(.13,.61,s.t):1;
    model.quaternion.setFromAxisAngle(xAxis,-Math.atan(s.grade)*gradeShare);
    // Continuing a return on a cross-slope must use the same 1.96 m stance
    // plane as the compact walk. Omitting roll tilts a socket into the knee.
    if(s.mode==='join'&&wet<.001&&scene.terrain){
      const side=(terrain.height(s.x+1.96,s.z)-terrain.height(s.x-1.96,s.z))/3.92;
      if(Number.isFinite(side))model.quaternion.multiply(terrainQ.setFromAxisAngle(crossAxis,Math.atan(limit(side,-.31,.31))));
    }
    model.quaternion.multiply(local.setFromAxisAngle(yAxis,s.yaw));
    if(s.mode==='split'&&s.t<exit)shell.fit(s.t);
    else if(s.mode==='join'){
      // Deploy the compact core as the lower keel halves approach, not six
      // seconds after they close around the compact pressure vessel.
      shell.fit(exit*(1-sweep(.09,1.41,s.t*tempo)));
    }
    else shell.accessories(s.flex,sweep(.07,.63,wet),s.clock*4.03,s.spin);
 }
 // This is a telescoping stop keyed to the apron, not the driver. The
 // workshop's downhill slide must never be reeled back in when the driver
 // clears the central lane. Keep its shoe beyond both rear spar tails.
 const carriage=parts.find(p=>p.id==='room').cells[0];
 function slideOut(t){
    const k=sweep(.18,2.75,t);
    const limit=carriage.center.z-12.13*k;
    // Guide the shoe between keel hooks; a freely yawing driver has no
    // influence on that local hold-down cleat.
    carriage.p.x*=1-sweep(.39,.68,t)*(1-sweep(.86,1.41,t));
    const stroke=terrain.dropStroke?.()??0;
    // A shorter metered rail descent is available when the rear end is
    // beside a cliff or parapet. Workshop remains one original rigid
    // piece; no part slides after it has settled.
    carriage.p.z=min(carriage.p.z,limit)+stroke*sweep(.72,2.59,t);
    if(terrain.dropGround?.(0,0))carriage.apply();
    carriage.p.y+=(carriage.floor-carriage.p.y)*sweep(1.11,2.0,t);
    carriage.place();
 }
 // The two existing front grilles slide on diagonal stays, then turn
 // around the outer jambs. Translating the entire keel while releasing it
 // reintroduces a collision between its heel and the workshop.
 const fore=parts.filter(d=>d.id==='district'||d.id==='galleries').map(d=>{
   const r=d.cells[0],grille=d.nodes.find(o=>o.name.endsWith('.prow'));
   const attached=show.stages.filter(c=>c===r.welded||c.welded===r.welded);
   const sign=d.id==='district'?-1:1;
   return {r,attached,grille,sign,pin:V(2.01*sign,3.67,1.42)};
 });
 function foreStop(t,split){
   if(split&&t>2.045)return;
   for(const {r,attached,grille,sign,pin} of fore){
     const f=r.f;
     if(!split&&(f<.34||f>=1))continue;
     if(split){
       const rail=sweep(0,.245,t)*(1-sweep(1.15,1.924,t));
       const swing=1.31*sweep(.001,.48,t)*(1-sweep(1.05,2.045,t));
       local.setFromAxisAngle(yAxis,swing*sign);
       bend.copy(pin).applyQuaternion(local);
       off.set(sign*.75,.12,.52).multiplyScalar(rail).add(pin).sub(bend);
       grille.position.add(off.applyQuaternion(grille.quaternion));
       grille.quaternion.multiply(local);
     }
     const P=grille.geometry.attributes.position;
     grille.updateMatrix();const m=grille.matrix.elements;
     let bottom=Infinity;
     for(let k=0;k<P.count;k++)
       bottom=Math.min(bottom,m[1]*P.getX(k)+m[5]*P.getY(k)+m[9]*P.getZ(k)+m[13]);
     if(split){
       const p=terrain.dropGround?.(grille.position.x,grille.position.z);
       grille.position.y+=Math.max(0,(p?.y??0)+.00045-bottom);
     }else{
       // Approach above the moving strut, then seat the entire rigid side.
       const lift=(model.position.y+1.938-bottom)*sweep(.34,.625,f)*(1-sweep(.967,1,f));
       if(lift>0){for(const cell of attached){cell.p.y+=lift;cell.place()}show.afterArcadeLift?.(r,lift);}
     }
   }
 }
 // On a close approach from aft the port-side keel takes a wide bend
 // to keep its long overhang out of the moving fan. Move the complete
 // welded unit, not its individual plates. The capture pin is unchanged.
 const port=fore.find(d=>d.r.d.id==='district').attached;
 const keel=port.find(r=>r.d.id==='keelL'), keelAxis=V();
 function railLoad(){
   const u=keel.f;
   const via=sweep(.02,.23,u)*(1-sweep(.45,.585,u))*(1-sweep(5.5,8.44,hypot(s.x,s.z)));
   if(!via)return;
   keelAxis.set(0,0,-1).applyQuaternion(model.quaternion);
   const dist=keelAxis.dot(off.copy(keel.p).sub(model.position));
   const delta=2.8*via*sweep(2.35,4.72,dist);
   if(delta>0){
     for(const r of port){r.p.addScaledVector(keelAxis,delta);r.place()}
   }
 }
 function tick(seconds,input={}){
   if(s.mode==='full')return;
   const last=s.mode,prev=s.t;
   let dt=seconds;
   while(dt>1e-7){const slice=min(dt,1/120);drive(slice,input);dt-=slice}
   if(last==='split'){
     // Calibrated release contact volume must not vary with rendering.
     // The driver's original 120 Hz integration is separate. Only the
     // airborne stock solver consumes these constant 60 Hz contact steps.
     while((releaseTick+1)*driftStep<=s.t+1e-9){
       const t=++releaseTick*driftStep;
       if(compact)compact.fall(t);else {show.animate(t,false);show.physicsGuard.solve(t,driftStep,parkedFrame,true);
       slideOut(t);foreStop(t,true);show.checkDropContact();}
       if(t>=fallEnd){show.settle();s.emerging=false;s.mode='mini';break}
     }
     for(const [at,kind,d] of (compact?.sounds??events.split))if(at>prev&&at<=s.t)onEvent(kind,d,s.t-at);
   }else if(last==='join'){
     if(guard)guard.amount=Math.min(.75,seconds*29);
     const visual=s.t*tempo;
     const all=compact?compact.join(visual,model):show.attachMoving(visual,model,guard,seconds,terrain.height);if(!compact){foreStop(visual,false);railLoad();}
     for(const [i,d] of show.order.entries()){
       if(d.cells[0].welded)continue;const at=d.due/tempo;if(at>prev&&at<=s.t)onEvent('seat',d,s.t-at);
     }
     if(visual>=returnEnd&&all){show.dropFloor(null);base.restore();s.mode='full';s.rebuilt=true;return}
   }
   // A 90/120 Hz display can draw before the first 60 Hz release
   // step. Keep the parked struts in that interval; do not load a
   // downhill knee into a side leaf which has not unlatched yet.
   if(last==='split'&&!releaseTick)return;
   inv.copy(model.quaternion).invert();
   s.maxExtension=max(...legs.map((l,j)=>solve(l,driver.targets[j],j)));
 }
 function stage(){
  if(s.mode==='full')return !s.unlocked?'抵達雲根浮城後解鎖':s.rebuilt?'全堡已復原':'雲根浮城 · 小堡已解鎖';
  if(s.mode==='mini')return s.wet>.98?'水面巡航':s.wet>.02?'涉水':Math.abs(s.grade)>.1?'越坡':'小堡就緒';
  const n=s.mode==='join'?show.order.filter((d,i)=>s.t*tempo>=d.due).length:parts.filter(d=>s.t>=d.impact).length;
  return (s.mode==='split'?(n===parts.length?'小堡離堆':n?'失磁散落':'磁力鬆脫'):'逐件接回')+' · '+n+' / '+parts.length;
 }
 const progress=()=>s.mode==='full'?0:s.mode==='split'?min(1,s.t/fallEnd):s.mode==='join'?min(1,s.t*tempo/returnEnd):1;
 return {state:s,parts,fallEnd,returnEnd,boxes,detach,join,targets:driver.targets,tick,dock:DOCK,radius:BERTH,shell,perimeter,show,unlock,
  get compactLoose(){return compact?.looseHouseCount??null},get compactSheets(){return compact?.looseSheets??null},get progress(){return progress()},get stage(){return stage()},get active(){return s.mode!=='full'},
  acceptance:()=>acceptance(s,boxes,terrain.stockReach)};
}



