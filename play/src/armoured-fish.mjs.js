// A is not a second vehicle asset. At launch the mounted pressure vessel, its
// two complete quarter vanes and the rudder change parents without changing
// their world matrices. The lift remains aboard the same Big throughout.
import {floatStock} from './rig/float-stock.mjs.js';
import {recordStock} from './rig/parts-record.mjs.js';
import {surfaceAt} from '../atlas.mjs.js';
import {createFishFins,foilSweep} from './armoured-fish-fins.mjs.js';
import {dockApproach,planBowApproach,followBowApproach} from './fish-docking-guide.mjs.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*t*(10+t*(-15+6*t));
const DOME=[-2.31,6.92,-.15], HOLD=3.4, FRONT=12.7;
const DRAFT=.31, MIN_IMMERSION=.25;
const ease=(x,v,k,dt)=>x+(v-x)*(-Math.expm1(-k*dt));
export function createArmouredFish(T,scene,getPlayer,blocks=()=>false){
 const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),finMotion=createFishFins(T);
 let savedRudder=null,homeShell=null,surfaceTrim=false,guideIn=null,dockNoteTime=0,launchParts=[],wakeStamps=[];
 let phase='aboard',owner=null,body=null,recs=[],pins=[],id=null,homeMatches=false,port=V(),station=V(),yaw=0,dy=0,speed=0,turn=0,pitch=0,roll=0,t=0,homeYaw=0,basis=Q(),notice='',capt=null,settled=false;
 const raw=(x,z)=>{const s=surfaceAt(x,z);return s&&Number.isFinite(s.water)?{water:s.water,floor:s.y}:null};
 const bedAt=(x,z)=>raw(x,z)?.floor??Infinity;
 const depthAt=(x,z)=>{const h=raw(x,z);return h?h.water-h.floor:0};
 // A narrow post can enter the notches alongside the swept-forward
 // leading edges. Preserve the close-packed donor envelopes during
 // assembly and include the opened roots for free navigation.
 const openSweep=[...foilSweep,[-2.15,.18,-.99,.94],[2.15,.18,-.99,.94]]
 function fouled(x,y,z,angle){
  // Avoid testing individual paddles in empty water. A collision in a
  // different band of the water column must not block swimming past.
  if(!blocks(x,y-1.65,z,6.55,4.27))return false
  // Off-axis approaches can pass between the nose and centre probes.
  // Include the full width of the mounted pressure dome.
  if(blocks(x,y-1.1,z,1.33,2.4))return true
  const s=Math.sin(angle),c=Math.cos(angle)
  for(const [u,h,v,r] of openSweep){
   if(blocks(x+u*c+v*s,y+h-r-.32,z+v*c-u*s,r,2*r+.74))return true
  }
  return false
 }
 function boxAt(x,y,z,angle){
  if(fouled(x,y,z,angle))return null
  const ss=Math.sin(angle),cc=Math.cos(angle);let floor=-Infinity,water=Infinity;
  for(const [u,v] of [[0,0],[0,1.35],[0,-3.4],[-2.85,-1.55],[2.85,-1.55],[-1,-.4],[1,-.4]]){
   const X=x+u*cc+v*ss,Z=z-u*ss+v*cc,h=raw(X,Z);if(!h)return null;
   floor=Math.max(floor,h.floor);water=Math.min(water,h.water);
   if(blocks(X,y-.9,Z,.32,1.8))return null;
  }
  return {lo:floor+1.96,hi:water-MIN_IMMERSION,water};
 }
 const near=()=>body?body.position.distanceTo(port):Infinity;
 // Each stationary cluster retains its own true height and draft.
 const nearStock=p=>homeShell&&Math.hypot(p.x-station.x,p.z-station.z)<23&&p.y>station.y-7;
 const penetration=(p,a)=>nearStock(p)?homeShell.test(p,a):0;
 const crownCeiling=p=>nearStock(p)?homeShell.ceiling(p):Infinity;
 const touchesMother=(p,y)=>penetration(p,y)>0.0002;
 function restoreRudder(){
  for(const e of savedRudder.nodes){if(e.n===owner.dock.rig.rudder.root)continue;e.n.quaternion.copy(e.q);e.n.position.copy(e.p)}
  for(const e of savedRudder.cloth){e.p.array.set(e.P);e.n.array.set(e.N);e.p.needsUpdate=e.n.needsUpdate=true}
 }
 const TWEEN=3.6,LAUNCH=3.15;
 // Preserve each mounted local transform. The donor cell, two fins and
 // tail have already been detached when the remaining hull breaks up.
 let stock=null,manifest=null,recallOffset=V(),recoveryDelay=0,passage=null,foam=null
 function displacement(u,at){
  if(!foam){
   const g=new T.RingGeometry(.89,1,64).rotateX(-Math.PI/2)
   foam=Array.from({length:4},(_,i)=>{
    const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xd9fffa,transparent:true,depthWrite:false,side:T.DoubleSide}))
    scene.add(m);return m
   })
  }
  for(const [i,m] of foam.entries()){
   const v=clamp((u-at-.053*i)/.38,0,1)
   m.visible=v>0&&v<1
   if(m.visible){
    m.position.copy(station);m.position.y=port.y+.79
    const side=(i%2?1:-1)*2.9,fore=i<2?-2.4:2.4
    m.position.x+=side*Math.cos(homeYaw)+fore*Math.sin(homeYaw)
    m.position.z+=fore*Math.cos(homeYaw)-side*Math.sin(homeYaw)
    m.scale.set(1.4+v*6,1,2+v*7.4)
    m.material.opacity=.45*Math.sin(Math.PI*v)*(1-v)
   }
  }
 }
 function clearFoam(){
  if(!foam)return
  foam[0].geometry.dispose()
  for(const m of foam){m.removeFromParent();m.material.dispose()}
  foam=null
 }
 function releaseHull(layout){
  recallOffset.set(0,0,0);recoveryDelay=0;passage=null
  stock=layout
 }
 // Peel off the original seat before a free transfer. The close approach
 // ends with staged hard-edge seats; refit follows the exact same path back.
 function segment(track,u){let i=1;while(i<track.length-1&&u>track[i].t)i++;return i}
 function curvePoint(m,u,out=V()){
  const q=m.track,i=segment(q,u),a=q[i-1],b=q[i],d=b.t-a.t,k=clamp((u-a.t)/d,0,1);
  if(b.t<=m.unlock||a.t>=.93)return out.copy(a.v).lerp(b.v,smooth(k));
  const k2=k*k,k3=k2*k;
  // Harmonic tangents produce continuous motion through dry-clearance
  // corners without overshooting an authored vertical/lateral extent.
  const tangent=(j,c)=>{
   if(j<=0||j>=q.length-1||q[j].t<=m.unlock||q[j].t>=.93)return 0;
   const p=q[j-1],a=q[j],b=q[j+1],l=(a.local.getComponent(c)-p.local.getComponent(c))/(a.t-p.t),r=(b.local.getComponent(c)-a.local.getComponent(c))/(b.t-a.t);
   return l*r<=0?0:2*l*r/(l+r);
  };
  for(let c=0;c<3;c++)out.setComponent(c,(2*k3-3*k2+1)*a.local.getComponent(c)+(k3-2*k2+k)*d*tangent(i-1,c)+(-2*k3+3*k2)*b.local.getComponent(c)+(k3-k2)*d*tangent(i,c));
  return out.applyQuaternion(basis).add(m.origin);
 }
 // Use the same surveyed corridor in both directions. The origin remains
 // fixed at launch, then the whole track translates to the recalled port.
 const fallG=9.81;
 function launchPose(m,seconds){
  const {r,shift,water,pull,finish,drift,cock,joint}=m;
  const qq=r.fromQ.clone();let center,dropStage=false;
  if(seconds<m.clearAt){
   const time=Math.max(0,seconds-m.start);
   let k=1;while(k<shift.length-1&&time>shift[k][0])k++;
   const a=shift[k-1],b=shift[k],fade=smooth(clamp((time-a[0])/(b[0]-a[0]),0,1));
   center=a[1].clone().lerp(b[1],fade);
  }else if(seconds<m.impact){
   const d=seconds-m.clearAt;
   center=m.over.clone();center.y-=m.gravity*d*d*.5;dropStage=true;
  }else if(seconds<m.settled){
   const u=clamp((seconds-m.impact)/(m.settled-m.impact),0,1),sink=1-(1-u)*(1-u)*(1-u);
   center=m.hit.clone().lerp(m.raft,sink);
   if(cock)qq.multiply(Q().setFromAxisAngle(V(0,0,1),cock*Math.sin(Math.PI*u)*Math.exp(-2*u)));
  }else if(seconds<pull){
   const u=smooth(clamp((seconds-m.settled)/(pull-m.settled),0,1));
   center=m.raft.clone().addScaledVector(drift,u);
  }else{
   const t=clamp((seconds-pull)/(finish-pull),0,1);
   center=curvePoint(m.merge,t);
   const u=smooth(clamp((t-.12)/.74,0,1));qq.slerp(r.toQ,u);
   // The tilt above is a held original shell/axis while floating, not
   // moving the whole vehicle up to fake an engagement.
   if(joint&&t<.84)qq.multiply(Q().setFromAxisAngle(V(0,0,1),joint*Math.sin(t*Math.PI)*smooth(clamp((.84-t)/.19,0,1))*.46));
  }
  if(seconds>=finish)qq.copy(r.toQ);
  return {center,rotation:qq,dropStage,position:m.kind==='cell'?center.clone().sub(V(...DOME).applyQuaternion(qq)):center};
 }
 function launchFrame(elapsed){
  const seconds=elapsed;
  for(const m of launchParts){
   const p=launchPose(m,seconds);
   m.r.m.position.copy(p.position).add(recallOffset);m.r.m.quaternion.copy(p.rotation);m.r.m.scale.copy(m.r.worldS);
  }
  for(const {mesh,link} of wakeStamps){
   const t=(seconds-link.impact)/.89,show=t>=0&&t<1;
   mesh.visible=show;
   if(show){const r=link.kind==='cell'?1.37:.83;
    mesh.scale.setScalar(r*(.60+t*1.35));mesh.material.opacity=(1-t)*(1-t)*.50;}
  }
 }
 function buildLaunchWakers(){
  const geom=new T.RingGeometry(.81,1,36);geom.rotateX(-Math.PI/2);
  wakeStamps=launchParts.map(link=>{
   const mat=new T.MeshBasicMaterial({color:0xd6f6e9,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
   const mesh=new T.Mesh(geom,mat);mesh.name='A · sea-contact ripple';
   mesh.position.set(link.hit.x,link.water+.028,link.hit.z);mesh.visible=false;scene.add(mesh);return {mesh,link};
  });
 }
 function clearLaunchWakers(){
  if(!wakeStamps.length)return;
  wakeStamps[0].mesh.geometry.dispose();
  for(const {mesh} of wakeStamps){mesh.removeFromParent();mesh.material.dispose()}
  wakeStamps=[];
 }
 function measureLaunch(delta=null){
  for(const m of launchParts){
   for(let j=0;j<=100;j++){
    const sec=LAUNCH*j/100,p=launchPose(m,sec);
    if(delta)p.center.add(delta)
    const {x,y,z}=p.center,wet=raw(x,z);
    const min=m.kind==='cell'?1.22:m.kind==='rudder'?1.58:1.03;
    if(!wet||Math.abs(wet.water-m.water-(delta?.y??0))>.001||y-min<wet.floor||blocks(x,y-min,z,.83,min*2))return false;
   }
  }return true;
 }
 function captureParts(snapshot){
  const R=owner.dock.rig;const dark=R.model.getObjectByName('steel dome 2');
  if(!dark)return false;
  const parts=[dark,...R.wings.map(w=>w.fin),R.rudder.root];if(parts.some(m=>!m?.parent))return false;
  R.model.updateWorldMatrix(true,true);const ob=R.model.localToWorld(V(0,0,0));
  station.copy(ob);homeYaw=snapshot.yaw;basis.copy(pose(homeYaw,0,0));
  if(depthAt(snapshot.x,snapshot.z)<3.8){notice='shallow';return false}
  const relative=(x,y,z)=>V(x,0,z).applyQuaternion(basis).add(V(ob.x,y,ob.z));
  port.copy(relative(0,0,FRONT));const h=raw(port.x,port.z);if(!h){notice='shallow';return false}
  port.y=h.water-.75;
  const waterRoom=boxAt(port.x,port.y,port.z,homeYaw);
  if(!waterRoom||depthAt(port.x,port.z)<8||waterRoom.lo>port.y-.12){notice='shallow';return false}
  recs=parts.map(m=>({m,p:m.parent,x:m.position.clone(),q:m.quaternion.clone(),s:m.scale.clone(),uuid:m.uuid,
    from:m.getWorldPosition(V()),fromQ:m.getWorldQuaternion(Q()),worldS:m.getWorldScale(V())}));
  id=dark.uuid;homeShell=null;
  const water=h.water,at=relative
  const cellOffset=V(...DOME)
  recs[0].toQ=pose(homeYaw,.149,0).multiply(pose(1.37,0,0))
  for(let i=1;i<=2;i++){
   const side=R.wings[i-1].s
   recs[i].end=at(side*1.238,port.y+.19,FRONT-.44)
   recs[i].toQ=basis.clone().multiply(finMotion.glide(side))
  }
  recs[3].end=at(0,port.y+.20,FRONT-1.77)
  recs[3].toQ=basis.clone()
  const roofQ=R.model.getWorldQuaternion(Q()),storedCell=recs[0].from.clone().add(cellOffset.clone().applyQuaternion(recs[0].fromQ));
  const unseat=storedCell.clone().add(V(-.65,-.02,.16).applyQuaternion(roofQ));
  const makeDrop=(r,kind,start,legs,bump,raftXYZ,pull,finish,surface,mergePath,roll=0)=>{
   const from=kind==='cell'?r.from.clone().add(cellOffset.clone().applyQuaternion(r.fromQ)):r.from.clone();
   // 'legs' lift no unmounted part. They describe a mechanical unseat
   // before the independently falling component meets the water.
   const shift=[[0,from],...legs],over=shift.at(-1)[1],clearAt=start+shift.at(-1)[0];
   const raft=at(...raftXYZ), hit=over.clone();hit.y=Math.min(over.y-.09,surface);
   const gravity=kind==='cell'?fallG:fallG*.43;
   const impact=clearAt+Math.sqrt((over.y-hit.y)*2/gravity),settled=impact+(kind==='cell'?.39:.18);
   const drift=raft.clone().sub(hit);drift.y=0;drift.multiplyScalar(.22);
   const landing=kind==='cell'?port.clone():r.end.clone();
   const points=[[0,raft.clone().add(drift)],...mergePath,[1,landing]];
   const iq=basis.clone().invert(),track=points.map(([t,v])=>({t,v,local:v.clone().sub(station).applyQuaternion(iq)}));
   return {r,kind,start,shift,over,clearAt,gravity,hit,impact,raft,settled,drift,pull:Math.max(pull,settled+.05),finish,water,cock:bump,joint:roll,merge:{track,unlock:0,origin:station.clone()}};
  };
  // The upper dome only slides out of its exact original two seat contacts,
  // clears the stock port shoulder, then falls with gravity. There is no arc
  // to the bow; the entirely separate transfer starts after buoyant settling.
  const leftSeam=storedCell.clone().add(V(-2.20,-.055,1.40).applyQuaternion(roofQ));
  const emptySide=at(-5.96,leftSeam.y-.015,1.43);
  // Seconds here (including the fall under g) are simulation seconds.
  // Contact effects and the moving donor share precisely the same clock.
  launchParts=[makeDrop(recs[0],'cell',0,[[.10,unseat],[.26,leftSeam],[.39,emptySide]],-.09,
    [-5.91,water-.43,1.43],1.65,2.76,water+.87,
    [[.26,at(-5.94,water-.62,6.29)],[.52,at(-5.08,water-.89,10.31)],[.76,at(-2.18,water-.82,FRONT+.27)],[.95,at(-.34,water-.73,FRONT+.04)]],-.06)];
  for(let i=1;i<=2;i++){
   const r=recs[i],side=R.wings[i-1].s,unlock=r.from.clone().add(V(side*1.36,0,0).applyQuaternion(roofQ));
   const s=[side*7.18,Math.min(r.from.y-.015,water-.89),-3.15];
   launchParts.push(makeDrop(r,'vane',i===1?.05:.13,[[.15,unlock],[.32,at(...s)]],side*.11,
     [side*7.09,water-1.11,-3.12],.86+(i-1)*.10,2.96+(i-1)*.065,water-1.04,
     [[.23,at(side*8.09,water-1.12,2.50)],[.50,at(side*8.36,water-1.10,9.4)],[.75,at(side*5.31,water-.94,FRONT-.41)],[.95,at(side*1.96,port.y+.13,FRONT-.44)]],side*.06));
  }
  launchParts.push(makeDrop(recs[3],'rudder',.12,[[.25,at(0,Math.min(recs[3].from.y-.01,water-.38),-7.58)]],-.10,
    [.06,water-1.16,-7.65],1.02,3.15,water-.83,
    [[.22,at(4.22,water-1.45,-6.85)],[.39,at(6.92,water-2.16,-1.90)],[.63,at(7.19,water-3.29,5.90)],[.79,at(2.98,water-3.29,8.42)],[.89,at(.56,water-2.95,10.12)],[.963,at(.06,water-1.17,10.84)]],.03));
  const layout=floatStock(T,R.model,parts)
  if(!layout.room(raw,blocks)){notice='floatSpace';return false}
  if(!measureLaunch()){notice='launchBlocked';return false;}
  savedRudder={nodes:[],cloth:[]};
  R.rudder.root.traverse(n=>savedRudder.nodes.push({n,q:n.quaternion.clone(),p:n.position.clone()}));
  for(const c of R.rudder.cloth){const p=c.o.geometry.attributes.position,n=c.o.geometry.attributes.normal;savedRudder.cloth.push({p,n,P:p.array.slice(),N:n.array.slice()})}
  body=new T.Group();body.name='A · occupied pressure cell';scene.add(body);body.position.copy(port);body.quaternion.copy(basis);body.updateMatrixWorld(true);
  manifest=recordStock(R.model,parts);
  for(const r of recs)scene.attach(r.m);
  releaseHull(layout);homeShell=null;buildLaunchWakers();launchFrame(0);return true;
 }
 function assembleAtBow(){
  clearLaunchWakers();owner.dock.rig.model.updateWorldMatrix(true,true);homeShell=stock.guard();surfaceTrim=true;launchFrame(LAUNCH);for(const r of recs)body.attach(r.m);body.updateMatrixWorld(true);
  pins=owner.dock.rig.wings.map(w=>({n:w.fin,s:w.s,q:w.fin.quaternion.clone()}));
 }
 function returnHome(){
  stock.depart(0);clearFoam();
  const audit=manifest.latch()
  homeMatches=audit.valid
  if(!homeMatches)notice='mount'
  stock=null
  body.removeFromParent();body=null;homeShell=null;guideIn=null;dockNoteTime=0;surfaceTrim=false;settled=true;phase='aboard';owner=null;t=0;
 }
 const yawError=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 // The original final capture check and path; call it only after the fish
 // is stopped in the same stage as a manually lined-up carrier.
 function legacyCatch(pos,a){
  if(pos.distanceTo(port)>HOLD)return false;
  for(let i=0;i<=12;i++){
   const u=i/12,p=pos.clone().lerp(port,u),g=a+yawError(homeYaw,a)*u,box=boxAt(p.x,p.y,p.z,g);
   if(!box||p.y<box.lo||p.y>Math.min(box.hi,crownCeiling(p))+.001||touchesMother(p,g))return false;
  }
  return true;
 }
 const safeApproach=q=>{
  const box=boxAt(q.x,q.y,q.z,q.a);
  if(!box||q.y<box.lo+.012||q.y>box.hi+.001||q.y>crownCeiling(V(q.x,q.y,q.z))+.003)return false;
  return !touchesMother(V(q.x,q.y,q.z),q.a);
 };
 // The pilot camera is inside the pressure cell. Keep the separately
 // parked hull visible because those cabins and folded spars still
 // occupy the water behind the player. No scene walk on a camera tick.
 let inWindow=false
 function windowView(enabled){
  const show=!!enabled&&phase==='sailing'&&!!body
  if(show!==inWindow){
   inWindow=show
   if(body)body.visible=!show
  }
  return show
 }
 function enterCatch(){
  if(!legacyCatch(body.position,yaw)){notice='blocked';return false;}
  windowView(false)
  capt={x:body.position.clone(),q:body.quaternion.clone()};guideIn=null;surfaceTrim=false;phase='capture';t=0;
  return true;
 }
 function endGuide(reason){
  guideIn=null;notice=reason;dockNoteTime=2.6;
 }
 // The pressure cell is much smaller than the returning castle. If a
 // beacon clips the hull, try a short sideways correction at the surface.
 // All positions are proposals until the full approach and every part fit.
 function reunion(s,point,sea,ahead=false){
  let reason='blocked'
  const baseX=point.x-port.x,baseZ=point.z-port.z,dy=sea.water-(port.y+.75)
  const target=V(),p=V(),angle=yawError(homeYaw,yaw)
  for(const r of ahead?[3.4]:[0,1.35,2.38,3.4]){
   for(const k of r&&!ahead?[2,-2,0,4,1,-1,3,-3]:[0]){
    const a=homeYaw+k*Math.PI/4
    const delta=V(baseX+r*Math.sin(a),dy,baseZ+r*Math.cos(a))
    const nx=s.x+delta.x,nz=s.z+delta.z
    if(blocks(nx,sea.water,nz,11,13))continue
    let clear=true
    for(let b=0;b<6.28&&clear;b+=.39)for(const width of b?[6,12,16]:[0,6,12,16]){
     const q=raw(nx+Math.sin(b)*width,nz+Math.cos(b)*width)
     if(!q||q.water!==sea.water||q.water-q.floor<8){clear=false;break}
    }
    if(!clear){if(!r)reason='shallow';continue}
    target.copy(port).add(delta)
    for(let i=0;i<=28;i++){
     const u=i/28,g=yaw+angle*u
     p.copy(point).lerp(target,u)
     const box=boxAt(p.x,p.y,p.z,g)
     if(!box||p.y<box.lo||p.y>box.hi+.003||
        r&&(touchesMother(p,g)||p.y>crownCeiling(p)+.003)){clear=false;break}
    }
    if(!clear||!stock.room(raw,blocks,delta)||!measureLaunch(delta))continue
    // Predict the pressure cell and its extended vanes in the original
    // stock frame. A reverse tow may have to pass around the occupied bow.
    const tow=stock.tow(raw,blocks,delta,(x,z,u)=>{
     p.lerpVectors(point,target,u);p.x-=x;p.z-=z
     return nearStock(p)&&homeShell.test(p,yaw+angle*u)>.0002
    },ahead)
    if(tow)return {nx,nz,delta,tow}
    // A buoy just behind the flues can block their final approach.
    // Allow a single alternate catch one boat-length farther forward.
    if(!ahead)return reunion(s,point,sea,true)
    reason='blocked'
   }
  }
  notice=reason;return null
 }
 function toggle(){
  const p=getPlayer(),s=p.snapshot();notice='';
  if(phase==='sailing'){
   if(guideIn){endGuide('dockCancel');return true;}
   const point=body.position,sea=raw(point.x,point.z);
   if(!sea||sea.water-point.y>1.3){notice='dockDepth';return false}
   if(Math.abs(speed)>1.6||Math.abs(dy)>.9){notice='slow';return false}
   if(Math.hypot(point.x-port.x,point.z-port.z)>4){
    const berth=reunion(s,point,sea)
    if(!berth)return false
    const {nx,nz,delta}=berth
    passage=berth.tow
    owner.shiftCarrier({...s,x:nx,z:nz,y:sea.water,v:0,vy:0,mode:'swim'})
    recoveryDelay=Math.min(2.6,Math.sqrt(delta.length())*.091)+passage.delay
    stock.travel(0,passage)
    station.add(delta);port.add(delta);
    recallOffset.copy(delta);
    homeShell=null;
    windowView(false)
    capt={x:body.position.clone(),q:body.quaternion.clone()}
    guideIn=null;surfaceTrim=false;phase='capture';t=0;return true
   }
   const pos=body.position,gate=dockApproach(pos,port,homeYaw,speed,dy);
   if(gate.reason){notice=gate.reason;dockNoteTime=3.0;return false;}
   // Do not make an already mated, resting fish drive out and back.
   if(gate.range<.16&&Math.abs(yawError(homeYaw,yaw))<.10&&Math.abs(speed)<.12&&Math.abs(dy)<.55)
    return enterCatch();
   guideIn=planBowApproach({x:pos.x,y:pos.y,z:pos.z,a:yaw},port,homeYaw,{speed,dy,turn},
    safeApproach,q=>legacyCatch(V(q.x,q.y,q.z),q.a));
   if(!guideIn){notice='blocked';dockNoteTime=3;return false;}
   surfaceTrim=false;
   return true;
  }
  if(phase!=='aboard')return true;
  if(s.mode!=='swim'||p.onFoot||s.mini||p.dock.stage!=='closed'){notice='dry';return false}
  if(Math.abs(s.v??0)>.55||Math.abs(s.vy??0)>.35){notice='slow';return false}
  owner=p;if(!captureParts(s)){owner=null;notice=notice||'rig';return false}
  homeMatches=settled=false;phase='assemble';t=dy=speed=turn=pitch=roll=0;yaw=homeYaw;surfaceTrim=false;guideIn=null;dockNoteTime=0;finMotion.reset();return true;
 }
 const pose=(a,p,r)=>Q().setFromEuler(new T.Euler(p,a,r,'YXZ'));
 function tick(dt,input={}){
  if(phase==='aboard'||dt<=0)return;
  t+=dt;
  if(phase==='assemble'||phase==='unbuild'){
   if(phase==='assemble'){stock.depart(Math.min(t,LAUNCH));displacement(t/LAUNCH,.34);launchFrame(Math.min(LAUNCH,t));if(t>=LAUNCH){assembleAtBow();phase='sailing';t=0;}}
   else{const u=clamp(t/TWEEN,0,1),reverse=LAUNCH*(1-u);stock.depart(reverse);displacement(u,.17);launchFrame(reverse);if(u===1)returnHome();}
   return;
  }
  if(phase==='capture'){
   const f=clamp(t/(1.34+recoveryDelay),0,1),u=smooth(f);stock.travel(f,passage);body.position.copy(capt.x).lerp(port,u);body.quaternion.copy(capt.q).slerp(basis,u);
   finMotion.stow(pins,owner.dock.rig.rudder,savedRudder,u);
   if(f>=1){for(const pin of pins)pin.n.quaternion.copy(pin.q);
    restoreRudder();body.updateMatrixWorld(true);
    for(const r of recs)scene.attach(r.m);
    launchFrame(LAUNCH);phase='unbuild';t=0;speed=dy=turn=pitch=roll=0;
   }return;
  }
  if(dockNoteTime>0&&(dockNoteTime-=dt)<=0&&['dockCancel','dockBow','dockDepth','blocked','near','slow','reef'].includes(notice))notice='';
  if(guideIn){
   if(Math.abs(input.drive??0)+Math.abs(input.strafe??0)+Math.abs(input.rise??0)>.001||input.boost){
    endGuide('dockCancel'); // same position/pilot velocities continue normally
   }else{
    const q=followBowApproach(guideIn,dt),next=q.pose,old=body.position;
    if(!safeApproach(next)){endGuide('blocked');speed=dy=turn=0;return}
    speed=((next.x-old.x)*Math.sin(yaw)+(next.z-old.z)*Math.cos(yaw))/dt;
    dy=(next.y-old.y)/dt;turn=yawError(next.a,yaw)/dt;
    yaw=next.a;body.position.set(next.x,next.y,next.z);
    // Retain the usual articulation response while the trim and thrust
    // ease into the catch. Position, fin angle and control never jump.
    const drive=clamp(speed/1.35,-1,1),rise=clamp(dy/.63,-1,1);
    finMotion.prepare(dt,drive,speed,clamp(turn/.90,-1,1),rise,false);
    pitch=ease(pitch,-.12*rise,2.7,dt);roll=ease(roll,-.075*turn,4.72,dt);
    body.quaternion.copy(pose(yaw,pitch,roll));
    const box=boxAt(next.x,next.y,next.z,yaw);
    finMotion.step(dt,pins,owner.dock.rig.rudder,box&&next.y-box.lo<6?bedAt:null,box?box.water-next.y:Infinity);
    guideIn.index=q.index;guideIn.elapsed=q.elapsed;
    if(q.done){speed=dy=turn=0;if(!enterCatch())endGuide('blocked');}
    return;
   }
  }
  const drive=clamp(input.drive??0,-1,1),steer=clamp(input.strafe??0,-1,1),pwr=input.boost?1.52:1;
  const tracking=input.followCamera&&drive>0&&Math.abs(steer)<.01&&Number.isFinite(input.travelYaw)
  const delta=tracking?yawError(input.travelYaw,yaw):0
  const rudder=tracking?clamp(3.26*(delta-turn*.119),-1,1):-steer
  // Neutral third-person chase elevation does not cause a slow dive.
  // Keyboard depth overrides the lens. Automated routes keep their solver.
  const eye=tracking&&Number.isFinite(input.footPitch)?input.footPitch:0
  const lens=clamp((Math.max(0,eye-.085)+Math.min(0,eye+.29))*2.31,-1,1)
  const rise=clamp(input.rise||lens,-1,1)
  const manual=!!input.followCamera,bend=manual?rudder*rudder:0
  const drag=manual&&!drive?1.15:.27+.53*bend
  speed+=(drive*(drive>0?2.8:1.7)*pwr*(1-.42*bend)-drag*speed-.061*speed*Math.abs(speed))*dt;
  const stroke=finMotion.prepare(dt,drive,speed,rudder,rise,input.boost);
  // Vane angle changes first. Angular inertia responds to the delayed
  // water load, not directly to the keyboard or the visual bank.
  // Camera and direct steering both wait for the real scull. Ease off
  // against the projected heading, so releasing the outside fin in a
  // camera turn does not produce an alternating correction.
  const agility=2.87-.39*clamp(Math.abs(speed)/5,0,1)
  const target=tracking?agility*stroke.follow:manual?agility*stroke.waterLoad:.90*stroke.waterLoad
  turn=ease(turn,target,tracking?14.4:8,dt);
  const current=body.position,oldPen=penetration(current,yaw);let dyaw=turn*dt;
  if(Math.abs(dyaw)>1e-10){
   const rotPen=penetration(current,yaw+dyaw);
   if(fouled(current.x,current.y,current.z,yaw+dyaw)){dyaw=0;turn=0;notice='reef';dockNoteTime=1.4}
   else if(rotPen>.0002&&rotPen>=oldPen-1e-7){dyaw=0;turn=0;notice='dockBow';dockNoteTime=1.4}
   else yaw+=dyaw;
  }
  // A bearing may *only* sweep into clear water; a previous-contact
  // state, if any, may move out continuously but never sink further in.
  const currentPen=dyaw?penetration(current,yaw):oldPen;
  const clearFrom=(pos,before)=>{const p=penetration(pos,yaw);return p<=.0002||p<before-1e-8};

  const old=body.position,next=old.clone().add(V(Math.sin(yaw)*speed*dt,0,Math.cos(yaw)*speed*dt));
  const oldCeiling=crownCeiling(old);
  // Reject the attempted displacement on its own axis. A remote headland
  // or surface cannot move the vessel to the *home dock's* altitude.
  const here=boxAt(old.x,old.y,old.z,yaw);if(here)here.hi=Math.min(here.hi,oldCeiling);
  const water=here?.water,gap=Number.isFinite(water)?water-old.y:Infinity;
  const freeSurface=here&&here.hi>=water-DRAFT-.06&&here.lo<water-DRAFT-.13;
  if(rise<0||!freeSurface||gap>1.8)surfaceTrim=false;
  else if(rise>0&&gap<1.63)surfaceTrim=true;
  if(surfaceTrim){
   // Hydrostatic restoring force near the surface, critically damped.
   // X leaves trim immediately. A submerged release still coasts as before.
   const equilibrium=water-DRAFT-.035*Math.min(1,Math.abs(speed)/5);
   dy+=(6.25*(equilibrium-old.y)-4.9*dy)*dt;
  }else dy+=(rise*2.8-.71*dy-.085*dy*Math.abs(dy))*dt;
  next.y=old.y+dy*dt;
  let box=boxAt(next.x,next.y,next.z,yaw);
  const proposedCeiling=crownCeiling(next);if(box)box.hi=Math.min(box.hi,proposedCeiling);
  if(old.y>proposedCeiling+.02||rise>0&&next.y>proposedCeiling)notice='overhead';else if(notice==='overhead')notice='';
  if(!box||box.lo>box.hi||old.y<box.lo-.02||old.y>box.hi+.02||!clearFrom(V(next.x,old.y,next.z),currentPen)){
   if(!box){notice='reef';dockNoteTime=1.4}
   next.x=old.x;next.z=old.z;speed*=.7;box=here;
  }
  if(!box||box.hi<box.lo){next.copy(old);dy=0;}
  else{const yy=clamp(next.y,box.lo,box.hi);
   const ystep=Math.abs(dy*dt)+.001;next.y=old.y+clamp(yy-old.y,-ystep,ystep);
   const fromPen=next.x===old.x&&next.z===old.z?currentPen:penetration(V(next.x,old.y,next.z),yaw);
   if(!clearFrom(next,fromPen)){next.y=old.y;dy=0;notice='overhead'}
   else if(notice==='reef'&&Math.hypot(next.x-old.x,next.z-old.z)>.01)notice=''
   else if(notice==='overhead'&&Math.abs(next.y-old.y)>.0004)notice='';
   if(yy!==old.y+dy*dt)dy=0;
  }
  body.position.copy(next);
  const surfaceBlend=surfaceTrim?clamp((1.25-gap)/.84,0,1):0;
  pitch=ease(pitch,-.195*rise*(1-.88*surfaceBlend),4.25,dt);
  // Forward is +Z and left is +X. Negative bank lowers the inside left
  // fin when A is pressed; right turn leans right.
  roll=ease(roll,-.125*turn*(1-.40*surfaceBlend),4.72,dt);
  body.quaternion.copy(pose(yaw+stroke.sway*(1-.36*surfaceBlend),pitch,roll));
  finMotion.step(dt,pins,owner.dock.rig.rudder,box&&body.position.y-box.lo<6?bedAt:null,box?box.water-body.position.y:Infinity);
 }
 function read(){const approach=body&&phase==='sailing'?dockApproach(body.position,port,homeYaw,speed,dy):null;
 return {phase,dock:approach?{ready:!approach.reason,stage:guideIn?.steps[guideIn.index]?.name??null,bearing:approach.front,horizontal:approach.range,speed,vertical:dy}:null,position:body?.position.toArray()??null,seat:station.toArray(),port:port.toArray(),depth:body?Math.max(0,(raw(body.position.x,body.position.z)?.water??0)-body.position.y):0,yaw,serial:id,parts:recs.flatMap(r=>{const a=[];r.m.traverse(m=>{if(m.isMesh)a.push(m.uuid)});return a}),homeMatches,settled,reason:notice,range:near(),staging:launchParts.map(m=>({type:m.kind,id:m.r.uuid,xyz:m.r.m.getWorldPosition(V()).toArray()}))}}
 // A third-person eye shares the normal world chase azimuth, not the
 // rotating rudder heading. Blending the focus and radius at E transfers
 // ownership without rotating either shot. There is no special limited
 // dragging mode while the real parts assemble or return.
 const viewTarget=V(),viewEye=V(),eyeStep=V(),motherEyeRay=new T.Raycaster(),eyeHits=[];
 function bedForEye(x,z){
  const terrain=surfaceAt(x,z);
  return terrain?{floor:terrain.y,water:terrain.water}:null;
 }
 const sinArc=u=>Math.sin(Math.PI*u)**2
 function camera(c,az,pitch,zoom,bowView=false){
  if(!body)return;
  windowView(false)
  const v=body.position,s=owner.snapshot(),phaseMix=phase==='assemble'?smooth(clamp(t/LAUNCH,0,1)):phase==='unbuild'?1-smooth(clamp(t/TWEEN,0,1)):1;
  const normalRadius=Math.hypot(c.position.x-s.x,c.position.z-s.z),normalHeight=c.position.y-s.y-4.6;
  // Open the sightline to the bow while heavy pieces are on the water.
  // At either end both the bearing and focus coincide with the live controls.
  const reveal=sinArc(phaseMix);
  const berthBlend=smooth(clamp((19-v.distanceTo(port))/16,0,1))
  // The quarter view exists only during the transfer. Once control is
  // handed over, the optical axis and the W command share the same yaw.
  // Near the floating stock raise the eye over the bow instead of silently
  // steering the camera eighty degrees away from the commanded heading.
  const launch=phase==='assemble'?clamp(t/LAUNCH,0,1):0
  const staging=smooth(clamp(launch/.48,0,1))*(1-smooth(clamp((launch-.63)/.37,0,1)))
  if(staging>0){
   // Establish the nearer three-quarter view once per launch. Never
   // flip banks while the player rotates across the ±π seam.
   const shots=launchParts[0].shots??=new WeakMap()
   let shot=shots.get(c)
   if(!shot){
    const portSide=homeYaw+1.57,bowSide=homeYaw-2.81
    const bow=Math.abs(yawError(portSide,az))<=Math.abs(yawError(bowSide,az))?portSide:bowSide
    shot={bow,shift:yawError(bow,az)};shots.set(c,shot)
   }
   shot.shift=staging===1?yawError(shot.bow,az):shot.shift+yawError(shot.bow-az,shot.shift)
   az+=shot.shift*staging
  }
  const vx=v.x-s.x,vz=v.z-s.z,range=Math.hypot(vx,vz)
  const towards=(vx*Math.sin(az)+vz*Math.cos(az))/Math.max(range,.01)
  const clearDeck=berthBlend*smooth(clamp((towards-.26)/.62,0,1))*smooth(clamp((v.y-port.y+2.2)/1.98,0,1))*smooth(clamp((phaseMix-.57)/.38,0,1))
  const r=clamp(5.5+6*zoom,5,13),lift=reveal*4.1;
  let h=normalRadius*(1-phaseMix)+r*Math.cos(pitch)*phaseMix;
  h+=staging*Math.max(0,16-h)
  // Pull inside the marker ring before a long lens sweeps across it.
  // Keep a single continuous radius through the outward splash.
  const longLens=phase==='assemble'?smooth(clamp((normalRadius-32)/40,0,1)):0
  const swingIn=smooth(clamp(launch/(.24+.18*longLens),0,1))*(1-smooth(clamp((launch-.51)/.24,0,1)))
  const approach=1-swingIn*Math.max(0,1-(14.5+1.5*staging)/Math.max(.1,h))
  h*=approach
  let y=(normalHeight*(1-phaseMix)+r*Math.sin(pitch)*phaseMix)*approach+lift;
  // An extreme zoom begins outside the lamp ring. Rise above it as
  // the radius closes, before allowing a short-range mast correction.
  y+=longLens*smooth(clamp(launch/.24,0,1))*(1-smooth(clamp((launch-.38)/.21,0,1)))*Math.max(0,.95*h-y)
  y+=staging*Math.max(0,13.4-y)
  y+=clearDeck*Math.max(0,.77*h+.55-y)
  viewTarget.set(s.x,s.y+4.6,s.z).lerp(viewEye.set(v.x,v.y+.12,v.z),phaseMix);
  if(staging>0){
   // Keep the moving donor in shot before it reaches the empty berth.
   const cell=launchParts[0].r.m
   eyeStep.set(...DOME).applyQuaternion(cell.quaternion).add(cell.position)
   viewTarget.lerp(eyeStep,.49*staging)
   viewTarget.y-=1.4*staging
  }
  viewEye.set(viewTarget.x-Math.sin(az)*h,viewTarget.y+y,viewTarget.z-Math.cos(az)*h);
  // Only existing physical bed and the waterline constrain a steep look.
  // Moving the eye up or along its ray preserves the explicitly chosen azimuth.
  const dx0=viewEye.x-station.x,dz0=viewEye.z-station.z,r0=Math.hypot(dx0,dz0)
  // During the launch the raised side view clears the deck even as it
  // flies over the centreline. Pushing such a shot radially out of a
  // circle at r≈0 can flip the camera a half turn in one frame.
  if(phase!=='assemble'&&phaseMix<1&&r0<10.8&&r0>.001){
   const blend=smooth(clamp((1-phaseMix)/.15,0,1))
   viewEye.x+=dx0*(10.8/r0-1)*blend;viewEye.z+=dz0*(10.8/r0-1)*blend
  }
  const f=bedForEye(viewEye.x,viewEye.z);
  if(f){
   const lifted=Math.max(clearDeck,bowView&&Number.isFinite(f.water)?smooth(clamp((v.y-f.water+1.7)/.94,0,1))*smooth(clamp((23-v.distanceTo(port))/7,0,1)):0);
   const wetView=Number.isFinite(f.water)?(1-lifted)*smooth(clamp((f.water-v.y-.5)/1.25,0,1)):0;
   const waterCeiling=f.water-.42-.56*berthBlend;
   const worldY=Math.max(viewEye.y,f.floor+.36);
   const submerged=f.floor+.36<waterCeiling?worldY+(Math.min(worldY,waterCeiling)-worldY)*wetView:worldY;
   const w=smooth(clamp((phaseMix-.71)/.29,0,1));
   viewEye.y=worldY+(submerged-worldY)*w;
  }
  // When the fish is free of the mother, clip only the ray radius against
  // the actual stationary rig, never swing sideways or steer the boat.
  // During the transfer the interpolated target can be inside the mother;
  // retain the outgoing eye in that part rather than tracing from inside.
  const fromMother=Math.hypot(viewTarget.x-station.x,viewTarget.z-station.z);
  // Ease in depth before a ray actually reaches the castle. A narrow
  // rail crossing at the edge of the mesh can otherwise change the
  // nearest ray hit by a metre at a time while E moves the fish.
  if(phaseMix>.73&&fromMother>.1&&fromMother<26){
   const x=viewTarget.x-station.x,z=viewTarget.z-station.z;
   const dx=viewEye.x-viewTarget.x,dz=viewEye.z-viewTarget.z,r2=dx*dx+dz*dz;
   const along=clamp(-(x*dx+z*dz)/Math.max(.001,r2),0,1);
   const gap=Math.hypot(x+dx*along,z+dz*along);
   const waterMetal=smooth(clamp((viewEye.y-station.y+4.5)/2.1,0,1))*smooth(clamp((station.y+10.5-viewEye.y)/2.0,0,1));
   const weight=smooth(clamp((phaseMix-.73)/.27,0,1))*smooth(clamp((10.6-gap)/3.5,0,1))*waterMetal*(1-clearDeck);
   const h=Math.sqrt(r2),limit=Math.max(5.4,fromMother-7.3);
   if(h>limit&&weight>0)viewEye.lerp(viewTarget,weight*(1-limit/h));
  }
  const clearanceMix=smooth(clamp((phaseMix-.74)/.26,0,1))*smooth(clamp((fromMother-8.8)/3.1,0,1));
  if(clearanceMix>0){
   eyeStep.subVectors(viewEye,viewTarget);
   const len=eyeStep.length(),n=Math.max(2,Math.ceil(len/1));
   let safe=len;
   for(let i=1;i<=n;i++){
    const u=i/n,q=bedForEye(viewTarget.x+eyeStep.x*u,viewTarget.z+eyeStep.z*u);
    const ex=viewTarget.x+eyeStep.x*u,ey=viewTarget.y+eyeStep.y*u,ez=viewTarget.z+eyeStep.z*u
    const wall=ey< -3&&Math.abs(ex-8040)<150&&ez>4490&&ez<4800&&blocks(ex,ey-.18,ez,.28,.36)
    if(wall||q&&ey<q.floor+.28){safe=Math.max(.5,len*(i-1)/n);break;}
   }
   if(Math.hypot(viewEye.x-station.x,viewEye.z-station.z)<27){
    eyeHits.length=0;
    motherEyeRay.set(viewTarget,eyeStep.normalize());motherEyeRay.near=.15;motherEyeRay.far=safe;
    motherEyeRay.intersectObject(owner.dock.rig.model,true,eyeHits);
    if(eyeHits.length)safe=Math.min(safe,Math.max(.45,eyeHits[0].distance-.32));
   }else eyeStep.normalize();
   // The recovered camera's ray gradually becomes the normal external
   // Big chase again. Do not drop the whole geometry clearance on one
   // frame as the interpolation leaves the front-water shot.
   if(safe<len)viewEye.copy(viewTarget).addScaledVector(eyeStep,len+(safe-len)*clearanceMix);
  }
  // Frame the incoming keel as well as the occupied pressure cell.
  // Follow the measured world-space formation through the high part of
  // the arc, then ease back to the bow view as the sockets come together.
  if(phase==='capture'||phase==='unbuild'){
   const capture=phase==='capture',seconds=1.34+recoveryDelay
   const u=capture?smooth(clamp(t/Math.min(.82,.36*seconds),0,1))
    :1-smooth(clamp((t/TWEEN-.29)/.71,0,1))
   const target=V(s.x+4*Math.sin(homeYaw),s.y+4,s.z+4*Math.cos(homeYaw))
   // Choose the nearer quarter once. During recovery a live orbit
   // crossing ±π must keep its winding; reselecting the shortest path
   // on each frame caused the shot to skip across the entire castle.
   const shots=capt.shots??=new WeakMap()
   let shot=shots.get(c)
   const long=recallOffset.lengthSq()>16
   if(!shot){
    let best=Infinity
    // Frame the tow side-on from the nearest bank. If it is already
    // coming from behind us, the opposite bank can cost a full half-turn.
    const normal=Math.atan2(recallOffset.x,recallOffset.z)+Math.PI*.5
    for(const sign of [-1,1])for(const flip of [0,Math.PI]){
     const bow=homeYaw+sign*1.19
     const offset=long?yawError(normal+flip,bow):0
     const score=Math.abs(yawError(bow+offset,az))+.8*Math.abs(offset)+.24*Math.abs(yawError(bow,az))
     if(score<best){best=score;shot={bow,offset}}
    }
    shots.set(c,shot)
   }
   let heading=shot.bow,radius=32,elevation=7.5
   if(capture&&long){
    const delta=shot.offset
    const travel=1-smooth(clamp((t/seconds-.59)/.41,0,1))
    const reach=stock.incoming.clone().sub(v)
    const size=Math.min(102,reach.length())
    const tangent=Math.tan((c.fov||60)*Math.PI/360)*Math.min(1,c.aspect||1)
    const arm=clamp((size*.54+12)/Math.max(.31,tangent),32,143)
    heading+=delta*travel
    radius+=(arm-radius)*travel;elevation+=(arm*.27-7.5)*travel
    target.lerp(reach.setLength(size*.49).add(v),travel)
   }
   const currentAngle=Math.atan2(viewTarget.x-viewEye.x,viewTarget.z-viewEye.z)
   const currentRadius=Math.hypot(viewTarget.x-viewEye.x,viewTarget.z-viewEye.z)
   const currentY=viewEye.y-viewTarget.y
   const desired=yawError(heading,currentAngle)
   const shift=shot.shift===undefined||u===1?desired:shot.shift+yawError(desired,shot.shift)
   shot.shift=shift
   const orbit=currentAngle+shift*u
   // Open the field before the keel starts moving, especially
   // when W has left the viewer facing away from the original berth.
   // Keep the slower orbit and the normal final handoff untouched.
   const frame=capture&&long?smooth(clamp(t/Math.min(.628,.36*seconds),0,1)):u
   const distance=currentRadius+(radius-currentRadius)*frame
   viewTarget.lerp(target,frame)
   viewEye.set(viewTarget.x-distance*Math.sin(orbit),viewTarget.y+currentY+(elevation-currentY)*frame,
    viewTarget.z-distance*Math.cos(orbit))
   viewEye.y=Math.max(viewEye.y,(bedForEye(viewEye.x,viewEye.z)?.floor??0)+.4)
  }
  // The ordinary chase collision path hands off to this camera while
  // parts are in flight. Push in along the same ray before a marker mast
  // fills the frame. Feather the radius so its edge never jumps a whole
  // step as we orbit past; retain the occupied and returning parts.
  if(phase!=='sailing'){
   eyeStep.subVectors(viewEye,viewTarget)
   const len=eyeStep.length()
   const reachFade=smooth(clamp((57-len)/12,0,1))*(1-longLens*(1-smooth(clamp((launch-.23)/.13,0,1))))
   if(len>10&&reachFade>0){
    eyeStep.divideScalar(len)
    let safe=len
    // Keep probe stations fixed relative to the target while dollying.
    // Marching from the viewer made the grid slide with each wheel step.
    for(let i=0,n=Math.ceil((len-9)/.7);i<=n;i++){
     const at=Math.min(len,9+i*.7)
     const x=viewTarget.x+eyeStep.x*at,y=viewTarget.y+eyeStep.y*at,z=viewTarget.z+eyeStep.z*at
     // Use a symmetric probe both across and above the sightline.
     // A thin, hard vertical gate made the camera jump several metres
     // as the line of sight grazed the lantern at a steep pitch.
     const reach=4.26
     if(y<.1||!blocks(x,y-reach,z,reach,2*reach))continue
     let lo=.34,hi=reach
     for(let j=0;j<7;j++){
      const r=(lo+hi)*.5
      if(blocks(x,y-r,z,r,2*r))hi=r
      else lo=r
     }
     const fade=smooth(clamp((reach-lo)/(reach-.9),0,1))*reachFade*smooth(clamp(y/1.1,0,1))
     safe=Math.min(safe,len+(Math.max(9.25,at-2.14)-len)*fade)
    }
    if(safe<len)viewEye.copy(viewTarget).addScaledVector(eyeStep,safe)
   }
  }
  c.position.copy(viewEye);c.lookAt(viewTarget);
 }
 // A small live control sample. Avoid traversing 18 animated parts on every steering tick.
 function helmData(){return {yaw,dy,speed,turn,roll,pitch,port,homeYaw,water:port.y+.75,aligning:!!guideIn}}
 return {toggle,tick,camera,windowView,read,helmData,
 inventory:()=>manifest?.inspect(true),
 get transfer(){return phase==='assemble'?t/LAUNCH:phase==='unbuild'?1-t/TWEEN:phase==='aboard'?0:1},
 get splashes(){return wakeStamps},get age(){return t},get active(){return phase!=='aboard'},get phase(){return phase},get position(){return body?.position},get reason(){return notice}};
}

