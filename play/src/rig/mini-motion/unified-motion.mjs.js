import {MINI_BOUND} from './gait.mjs.js';
import {fluid,extraFluidWork} from '../../fluid-drive.mjs.js';
// One visible V55 hull. This adapter never spawns another carrier, multiplies
// its scale, takes input ownership or changes a world-space drive transform.
// Install immediately after mainApproach, beforeAction before E, then update
// exactly once after each physics tick. Local frame is metres; +Z is the bow.
import {fitRudder} from './rudder.mjs.js';
import {suspension} from './inertia.mjs.js';
import {profile,sample} from './secondary.mjs.js';
const {sin,cos,PI,min,max,abs,sqrt,hypot}=Math;
const sat=x=>max(0,min(1,x));
const ease=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
const tau=PI*2;
const mod=a=>a-Math.floor(a);
const clamp=(a,b)=>max(-b,min(a,b));
const active=new WeakMap();
export function installUnified(T,castle,approach){
 if(active.has(castle))return active.get(castle);
 const R=castle.rig,{model,legs}=R,{state:s,shell}=approach.rig;
 if(!shell||s.mode!=='full'||!R.model.getObjectByName('01 · Plated keel and prow'))
   throw Error('Unified motion needs a freshly mounted full V55 drive rig');
 const V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion();
 const rudder=R.rudder||fitRudder(T,R),ref=suspension(T,castle);
 const fullPin=V(0,2.79,-3.135),smallPin=V(0,2.18,-2.206);
 // Full-hull lighting is driven by how much daylight enters the jaw.
 // Once the workshop is outside, its original boards are in open air;
 // a closed mouth must no longer black the entire detached room out.
 const workshop=approach.rig.parts.find(p=>p.id==='room').cells[0];
 const lining=workshop.nodes[0].material.color;
 const foot=legs.map(l=>({s:l.s,z:l.z,planted:false,load:0,margin:0,phase:0,stance:0,seat:null,held:0}));
 const v=V(),n=V(),ray=V(),target=V(),start=V(),end=V(),carry=V(),axis=V(),delta=Q(),inv=Q(),dn=Q(),extra=Q();
 const mounts=[];
 for(const [k,pin] of shell.modules.entries()){
   const name=pin.o.name;
   const kind=pin.o===shell.stack?'stack':shell.fins.includes(pin.o)?'vane':
     name.startsWith('04 · steam elbow')?'pipe':
     name.startsWith('01J · scoop')?'jaw':
     name.startsWith('11 ·')?'teeth':null;
   if(!kind)continue;
   const side=pin.b.x<0?-1:1;
   const hinge=kind==='vane'?V(-.48,.877*side,0):kind==='pipe'?V(.4,side,.31):
     kind==='stack'?V(.78,.055,.66):V(1,0,0);
   mounts.push({pin,side,hinge:hinge.normalize(),p:profile(name,kind,kind==='stack'?4:(side+1)/2,pin.b.toArray())});
 }
 const miniRelay=profile('Keel fan linkage','tail',0,smallPin.toArray());
 let phase=0,clock=0,lastSpeed=0,lastMode='full',paddle=0,waterTrim=0;
 let hatchDrop=0;
 const setHatchDrop=v=>{hatchDrop=clamp(v,.280);};
 let vBias=0,reentry=0,wetLinkageTurn=0;
 const diag={airMode:'ground',air:0,spread:0,mode:'full',cadence:0,amount:0,lift:0,pitch:0,roll:0,wet:0,drive:0,legs:foot,contactCount:4,
   tailYaw:0,tailLag:0,compact:0,tailMeshes:0};
 rudder.root.traverse(o=>{if(o.isMesh)diag.tailMeshes++});

 const ground=(x,z)=>approach.terrain.height(x,z);
 const wave=4.21,airQ=Q(),terrainQ=Q(),tiltQ=Q(),pad=V(),normal=V();
 let airMode='ground',airTime=0,air=0,spread=0,flexion=0,wind=0;
 // A jump is not a miniature flight. Keep the driver, walls, edge checks
 // and world support live: no fixed-speed, runway-length or level-pad gate.
 // The locked sidesaddle and the release/return sequence own their inputs.
 const duration=.76,gravity=15,boost=duration*gravity/2,press=.11,catchTime=.23;
 const hop={live:false,t:0,y:0,vy:0,phase:'ground',from:0,to:0,rate:0};
 diag.hop=hop;
 function canHop(){
   return s.mode==='mini'&&!hop.live&&s.wet<=.005;
 }
 function requestHop(){
   if(!canHop())return false;
   // Match the next push-off at running pace. At rest all four shoes
   // are already grounded, so an idle or walking jump need not wait.
   const rate=diag.cadence||1.41,a=ease(12.4,MINI_BOUND,s.speed),front=.462-.013*a;
   const end=.214-.068*a+.077-.005*a-.012;
   const push=f=>.161+mod(f-phase-rate*.161)/rate;
   const rear=push(end),lead=push(end+front),running=diag.amount>.99;
   const wait=running?min(lead,rear):.207;
   const from=running?(rear<=lead?end:end+front):mod(phase+wait*rate);
   Object.assign(hop,{live:true,t:-wait,from,to:from<front?front+.004:1.004,
      rate,phase:'gather',launchY:s.height,lastFloor:s.height,slopeV:0,impact:0,caught:false});
   return true;
 }
 const canDetach=()=>!hop.live&&airMode==='ground'&&(!diag.close||s.mode!=='full');
 function toggleFlight(){
   if(s.mode!=='full'||(airMode!=='ground'&&airMode!=='air'))return false;
   airMode=airMode==='ground'?'launch':'landing';airTime=0;diag.airMode=airMode;
   return true;
 }
 function airborne(dt,water){
   airTime+=dt;
   if(airMode==='launch'&&airTime>=2.44)airMode='air';
   if(airMode==='landing'&&airTime>=2.08)airMode='ground';
   if(airMode==='ground'){air=spread=flexion=wind=0;return}
   const up=airMode==='launch',down=airMode==='landing',t=airTime;
   const asc=ease(.94,2.44,t);
   air=up?asc:down?1-ease(0,1.35,t):1;
   spread=up?ease(.16,.92,t):down?1-ease(1.41,2.08,t):1;
   wind=up?ease(0,.26,t):down?1-ease(1.63,2.08,t):1;
   flexion=(1-water)*(up?-.484*(ease(.31,.766,t)-ease(.785,1.021,t)):
     down?-.294*(ease(1.29,1.53,t)-ease(1.53,2.008,t)):0);
 }
 const plantableForHatch=()=>!hop.live&&s.wet<=.005&&!s.walking&&abs(s.speed)<.005;
 function alignWings(wet,seal,pace,turn){
   const phi=clock*5.81,flap=sin(phi),stroke=wind*(.043+.957*spread);
   const splay=(1.495*(1-spread)+.155*spread)+flap*(.019*wind+.376*stroke);
   const endAngle=-1.483*(1-spread)+(splay-.064+.129*stroke*sin(phi-.69))*spread;
   for(const w of R.wings){
     const side=w.s,beat=wave*clock+.079*side;
     // Integrated with the original hinged shoulder, trim and elbow mounts.
     w.shoulder.rotation.z+=side*(splay-1.495);
     w.fold.rotation.z=side*(endAngle-splay);
     w.tail.rotation.z+=side*spread*(-1.39+.17*sin(phi-.674)*stroke);
     w.fin.rotation.set(spread*(-.094+.136*sin(phi-.61))+wet*(-.134-.035*pace*sin(beat-1.091)),
       wet*(side*(.043+.169*pace)+.181*pace*sin(beat)+turn*.038),side*spread*(.112+.078*stroke*sin(phi-.54)),'YXZ');
     w.trimLink.update(pad.set(side*3.457,5.47,-2.563),normal.set(side*.779,0,-.521).applyQuaternion(w.tail.quaternion).add(w.tail.position));
     w.link.update(pad.set(side*3.445,3.492,.642),normal.set(side*1.058,0,.622).applyQuaternion(w.shoulder.quaternion).add(w.shoulder.position));
     w.elbow.update(pad.set(side*(abs(w.fold.position.x)-.467),.021,-1.194),normal.set(side*.359,.055,-1.171).applyQuaternion(w.fold.quaternion).add(w.fold.position));
   }
   R.jaw.rotation.x=R.jaw.rotation.x*(1-seal)-.351*seal;
   for(const r of R.rams)r.jaw.update(pad.set(r.s*1.734,2.766,2.34),normal.set(r.s*1.672,.117,.461).applyQuaternion(R.jaw.quaternion).add(R.jaw.position));
 }
 function groundTilt(x,z,span,q,active){
   const dx=(ground(x+span,z)-ground(x-span,z))/(2*span);
   const dz=(ground(x,z+span)-ground(x,z-span))/(2*span);
   return q.setFromEuler(axisEuler.set(-Math.atan(dz)*active,0,Math.atan(dx)*active,'YXZ'));
 }
 function beforeAction(){
   // Restore the authored solid ranges before the assembly solver cuts them.
   // On a rejected request the same carrier simply re-mounts on the next tick.
   if(ref.fitted)ref.remove();
   if(base.valid){model.position.copy(base.p);model.quaternion.copy(base.q);base.valid=false}
 }
 const base={p:V(),q:Q(),valid:false};
 const seatPos=V(),seatForward=V(),baseInv=Q(),seatQ=Q();
 // Each bone remains a rigid bar. The two piston ends follow the same knee
 // position, with the miniature using the original separated sleeve and rod.
 function links(l,index,full){
   const {ankle,knee,h,pole,L,M,z}=l;
   ray.subVectors(ankle,h);let d=ray.length();
   foot[index].margin=L+M-d;
   if(d>L+M-.00001){d=L+M-.00001;ankle.copy(h).addScaledVector(ray.normalize(),d)}
   else ray.normalize();
   // As the shoe recovers, curl the upper arm away from the jaw and
   // boiler instead of driving the piston backwards into the chassis.
   n.copy(pole);
   if(!full)n.z+=z*(z>0?.23*ease(5.35,12.4,s.speed):.278*ease(4.65,8.1,s.speed))*ease(.29,.82,ankle.y);
   n.addScaledVector(ray,-n.dot(ray)).normalize();
   const k=(L*L-M*M+d*d)/(2*d);
   knee.copy(h).addScaledVector(ray,k).addScaledVector(n,sqrt(max(0,L*L-k*k)));
   l.upper.aim(h,knee);l.lower.aim(knee,ankle);l.kneecap.position.copy(knee);l.shoe.position.copy(ankle);
   start.copy(h).lerp(knee,.415);start.z+=.098*z;
   end.copy(knee).lerp(ankle,.755);
   if(full)l.damper.update(start,end);else shell.dampers[index].solve(start,end);
 }
 function miniMotion(d,dt,wet,turn,work){
   // Rest transforms are reconstructed from each original pin, never added
   // to the last frame. Metal feet, flexible leaves and latched jaw respond
   // differently to the same contact forces, including braking and turns.
   for(const {pin,side,hinge,p} of mounts){
     let a=sample(p,d,dt);
     if(p.kind==='vane')a+=wet*(.051+(.116+.045*work)*(.54+.39*sin(paddle+side*.15)+turn*side*.057));
     if(p.kind==='stack')a=clamp(.93*s.flex+1.7*a,.149);
     if(p.kind==='jaw')a-=.079*wet;
     extra.setFromAxisAngle(hinge,a).multiply(pin.r);
     pin.o.position.copy(pin.b).add(v.copy(pin.arm).applyQuaternion(extra));
     pin.o.quaternion.multiplyQuaternions(extra,pin.q);
   }
   return sample(miniRelay,d,dt);
 }
 function update(dt=1/60){
   dt=max(1/1000,min(.12,dt||1/60));clock+=dt;
   const full=s.mode==='full',mini=s.mode==='mini'||(s.mode==='split'&&s.emerging),D=full?approach.state:s;
   
   if(!full){
     const socket=target.copy(workshop.center).applyQuaternion(model.quaternion).add(model.position);
     const clearance=socket.distanceTo(workshop.p);
     lining.setScalar(.034+.966*ease(.05,.94,clearance));
   }
   const speed=D.speed||0,turn=D.spin||0;
   const floor=full?ground(0,0):0,sea=s.waterline??-.78;
   const depth=sea-floor;
   const float=full?ease(1.2,3.42,depth):0;
   if(full)airborne(dt,float);
   const wet=full?float*(1-air):ease(.07,.68,s.wet||0);
   const close=full?ease(-.57,.66,depth)*(1-air):0;
   // A wet rudder has mass even when the camera-relative course is changed
   // instantly. Keep the pilot and dry pieces unchanged; only the deployed
   // linkage follows the true turn with a bounded speed.
   const wetLinkage=!full&&s.mode==='mini'&&!s.boundAir?ease(.75,.93,s.wet||0):0;
   if(wetLinkage>0)wetLinkageTurn+=clamp(turn-wetLinkageTurn,6.2*dt);
   else wetLinkageTurn=turn;
   const displayTurn=turn+wetLinkage*(wetLinkageTurn-turn);
   const airborneLeg=ease(0,.26,air);
   const groundY=max(floor,sea-3.27);
   if(full){
     D.cruise=max(wet,air);
     model.position.set(0,groundY*(1-air)+(10.7+.21*sin(clock*2.57))*air,0);
     groundTilt(0,0,2.28,model.quaternion,(1-float)*(1-air));
   }
   // restore() reinserts the original 73 children by ordered array splice;
   // reattach the VERY SAME rudder, not a replacement from a second hull.
   if(!model.children.includes(rudder.root))model.add(rudder.root);
   if(R.seal&&!model.children.includes(R.seal))model.add(R.seal);
   if(full&&!ref.fitted){ref.attach();ref.beginDry()}
   if(!full&&ref.fitted)throw Error('call motion.beforeAction() before approach.action()');
   const compact=full?0:mini?1:s.mode==='split'?ease(.16,1.6,s.t):
     1-ease(.09,1.41,s.t);
   rudder.root.position.lerpVectors(fullPin,smallPin,compact);
   // The yoke slides UP the transom while the workshop leaves behind the
   // driver and dips UNDER the raised returning cabin. Same wood and canvas
   // throughout, with the bolted steering ring always attached to the stern.
   const splitGate=s.mode==='split'?ease(.145,.474,s.t)*(1-ease(1.93,2.45,s.t)):0;
   const joinGate=s.mode==='join'?ease(.04,.28,s.t)*(1-ease(1.395,1.69,s.t)):0;
   rudder.root.position.y+=1.69*splitGate-1.12*joinGate;
   rudder.root.rotation.x=.176*splitGate-.065*joinGate;
   // The exhaust saddle moves with the starboard keel. As the stern
   // swings towards it, trim the hinged rudder across the opening and
   // fold the rack down as one piece. Do not alter heading or input.
   const exiting=s.mode==='split'?ease(.09,.39,s.t)*(1-ease(.91,1.34,s.t)):0;
   const toward=exiting*ease(0,.2,s.speed)*(1-ease(0,.12,s.yaw));
   let trim=exiting*min(.62,max(0,-s.yaw)*2.3);
   // Keep the existing hull-mounted slide below the low exhaust lip on
   // that side. Its stop must stay high enough for the workshop to pass.
   const lip=s.mode==='split'?ease(.22,.49,s.t)*(1-ease(.75,1.17,s.t))*
        ease(0,.07,-s.yaw)*ease(0,.70,s.speed):0;
   // Drop the rack only after the raised workshop lintel has passed.
   rudder.root.position.y-=(.235+.245*ease(.54,.77,s.t))*lip;
   // Inside the original debris field bring the fan over to the free
   // side of the first open rib bay before the keel and roofs arrive.
   // Fade with distance from the field, not an input or a required pose.
   if(s.mode==='join'&&lastMode!=='join')reentry=1-ease(4.25,6.18,hypot(s.x,s.z));
   const lane=s.mode==='join'?reentry*ease(.53,.75,s.t)*(1-ease(4.48,5.05,s.t)):0;
   // Keep the rack below the trailing roof course until it has seated.
   const roof=s.mode==='join'?ease(2.35,2.83,s.t)*(1-ease(3.52,4,s.t)):0;
   rudder.rack.rotation.x=-.422*joinGate-.42*toward-.30*lip-.78*roof-.36*lane;
   trim-=.58*lane;
   // Once the roof has passed, unwind the downward pitch before the
   // accommodation frames arrive. Tuck the fan inwards, then follow
   // the restored steering trim as the last roof section clears.
   const tuck=s.mode==='join'?reentry*ease(3.38,3.83,s.t)*(1-ease(4.49,5.05,s.t)):0;
   rudder.rack.rotation.x+=.28*tuck;
   trim-=.26*tuck;
   if(lastMode!==s.mode){
     lastSpeed=speed;
     if(s.mode==='split'){for(const m of mounts)m.p.v=m.p.angle=0;miniRelay.v=miniRelay.angle=0;}
   }
   const acceleration=clamp((speed-lastSpeed)/dt,12);lastSpeed=speed;
   vBias+=(acceleration-vBias)*(1-Math.exp(-13*dt));
   const pace=ease(.02,full?1.71:3.6,abs(speed)+abs(turn)*.83);
   const waterWork=mini?ease(fluid.miniSea*.93,fluid.miniSeaBoost,abs(speed)):0;
   const waterStroke=4.03+wet*(1.88*waterWork+(mini?.55*extraFluidWork(fluid.miniSeaBoost,abs(speed)):0));
   paddle=mod((paddle+dt*waterStroke)/tau)*tau;
   waterTrim+=(wet*waterWork*.095-waterTrim)*(1-Math.exp(-8.8*dt));
   // Higher speed comes from a longer fore-aft sweep, not faster feet.
   // Stretch from 6.05 m to 7.60 m per stride. Reduce support duty,
   // rather than outrun the pistons or spin faster than the original sprint.
   const fast=mini?ease(12.4,MINI_BOUND,speed)*(1-wet):0;
   const bound=mini?ease(5.35,12.4,speed)*(1-wet):0;
   const top=full?3.22:6.96;
   const run=ease(full?1.86:3.44,top,speed);
   // Keep old planted stride length. Extra travel above the old native
   // ceiling requires more actual contact cycles, not longer pinned slides.
   const cadenceGain=mini?1+min(1,max(0,abs(speed)/MINI_BOUND-1))*(1-wet):1;
   const cadence=((full?1.03:1.41)+(full?.37:.92)*min(1,abs(speed)/top)-.28*bound+.24*fast)*cadenceGain;
   phase=mod(phase+dt*cadence);
   let off=false,load=0,flightU=0;
   if(hop.live){
     const prev=hop.t,t=hop.t+=dt;
     if(!mini||hop.caught&&t-hop.impact>=catchTime||t<=0&&s.wet>.005){
       Object.assign(hop,{live:false,y:0,vy:0,phase:'ground'});
     }else{
       if(prev<=0){
         // Launch along the local slope. Absolute vertical travel is then
         // ballistic: a ramp or landing below you changes the touchdown
         // time, not the mid-air height of the arc.
         const slopeV=clamp((s.height-hop.launchY)/dt,max(.05,abs(speed)*.58));
         hop.slopeV=slopeV;
         hop.launchY=s.height-max(0,t)*slopeV;
       }
       if(t>0&&!hop.caught){
         const absolute=hop.launchY+(boost+hop.slopeV-.5*gravity*t)*t;
         hop.y=max(0,absolute-s.height);
         hop.vy=boost+hop.slopeV-gravity*t;
         if(hop.y<=0){
           hop.caught=true;hop.impact=t;hop.vy=0;
         }
       }
       off=t>0&&!hop.caught;
       const landed=hop.caught?t-hop.impact:0;
       load=ease(-.207,-press,t)*(1-ease(press,catchTime,landed));
       hop.phase=off?'bound':t< -press?'gather':t<=0?'push':'absorb';
       // Reaching the floor early shortens the tuck. A drop extends it.
       if(hop.caught)flightU=1;
       else if(off){
         const v=hop.vy-clamp((s.height-hop.lastFloor)/dt,max(.05,abs(speed)*.58));
         const remaining=(v+sqrt(v*v+2*gravity*hop.y))/gravity;
         flightU=sat(t/(t+remaining));
       }
       hop.lastFloor=s.height;
       if(t<=0)phase=mod(hop.from+t*hop.rate);
       else if(off){
         const sweep=hop.to-hop.from,tc=sweep/(2*hop.rate);
         const p=Math.exp(-duration/tc),u=duration*flightU;
         const f=(1-Math.exp(-u/tc)+Math.exp((u-duration)/tc)-p)/(2*(1-p));
         phase=mod(hop.from+f*sweep);
       }else if(landed<dt)phase=mod(hop.to);
     }
   }
   s.boundAir=off;
   // Use the sloping road itself as the stance plane. Its height and the
   // vertical position of the airborne body stay separate. Rough terrain
   // must not toggle a gallop back to alternating walking diagonals.
   let uneven=0;
   if(full)uneven=max(abs(ground(0,3.7)-floor),abs(ground(0,-3.7)-floor),abs(ground(3.7,0)-floor),abs(ground(-3.7,0)-floor));
   const terrainRide=mini&&wet<.001&&!!approach.terrain;
   if(terrainRide){
     groundTilt(s.x,s.z,1.96,terrainQ,1);
     terrainQ.multiply(extra.setFromAxisAngle(axis.set(0,1,0),s.yaw));
     const correct=inv.copy(terrainQ).invert().multiply(model.quaternion);
     for(const l of legs){
       l.ankle.applyQuaternion(correct);
       l.shoe.quaternion.premultiply(correct);
     }
     model.quaternion.copy(terrainQ);
   }
   let amount=(mini||full)?run*(1-ease(0,.095,uneven))*(1-wet)*(1-wind):0;
   if(mini&&amount>.999)amount=1;
   // Four beats: one hind foot, the other, one forefoot, then its mate.
   // Short unsupported intervals after both the tucked and extended pushes.
   const stride=phase*tau,rollWave=sin(stride-.35),fall=cos(2*stride-2.34+.53*bound);
   // Gather over the two leading landings, roll the shoulders forward,
   // then let the rear pair load and thrust through a longer airborne arc.
   const arc=amount*bound;
   const motion=(full||mini)?1:0;
   const soft=motion*pace*(1-wet)*(1-amount)*(1-wind);
   let lift=flexion+(full?.027:.035)*soft*sin(2*stride)+amount*((full?.101:.116)-(full?.133:.142)*fall)+arc*(.059-.071*fall)+fast*(.029-.023*fall);
   let pitch=motion*((full?.017:.020)*soft*sin(stride+.22)+amount*(full?.039:.052)*cos(stride+.36)
      -arc*(.052*cos(stride+.36)+.081*cos(stride-.80))+.004*wet*sin(2.3*clock)+waterTrim-.0032*vBias*(1-wet)-.151*flexion+air*(.022*sin(clock*2.51)-.038*pace));
   let roll=motion*((.015*soft+(full?.028:.035)*amount)*rollWave+wet*.007*cos(2.9*clock)+(.024*(1-wet)+.15*air)*turn*pace+air*.02*cos(clock*1.6));
   if(load>0){
     // Cubic push and mirrored landing absorption: body height and vertical
     // velocity meet the ballistic range continuously at both ground events.
     const u=sat(1+(hop.caught?hop.impact-hop.t:hop.t)/press);
     const spring=-.206+.326*ease(0,1,u)+boost*press*u*u*(u-1);
     lift+=load*(spring-lift);
     pitch+=load*(-.087*cos(PI*flightU)-pitch);roll*=1-.8*load;
   }
   if(mini&&plantableForHatch())lift-=hatchDrop;
   const seaHop=wet*(.017*sin(clock*2.72)+.012*waterWork*sin(paddle-.38))*motion;
   base.p.copy(model.position);base.q.copy(model.quaternion);base.valid=true;
   delta.setFromEuler(axisEuler.set(pitch,0,roll,'YXZ'));
   model.position.y+=lift+seaHop+hop.y;
   model.quaternion.multiply(delta);inv.copy(delta).invert();
   carry.set(0,lift+seaHop,0).applyQuaternion(dn.copy(base.q).invert());
   let count=0,sideLoad=0;
   const plantable=terrainRide&&!off;
   baseInv.copy(base.q).invert();
   for(const [i,l] of legs.entries()){
     const phase0=(l.z>0?.50-.038*arc-.013*fast:0)+(l.s>0?.108-.031*arc-.005*fast:0);
     const f=mod(phase-phase0),stance=full?.278:.245-.031*arc-.068*fast;
     const u=sat((f-stance)/(1-stance)),height=sin(PI*u)**2;
     const p=foot[i];p.phase=f;p.stance=stance;
     if(amount>0){
       // In stance, compensate velocity and yaw back to the instant of
       // centred support. Swing interpolates the two adjacent contact arcs.
       const seconds=(stance*.5-f+ease(0,1,u))/cadence;
       const xd=full?l.a.x:l.s*(2.4-.14*arc-.077*fast), zd=full?l.a.z:l.z*(1.949-(l.z<0?.236:.166)*arc-.047*fast);
       const spin=turn*seconds, dist=clamp(speed,mini?MINI_BOUND*cadenceGain:top)*seconds*(arc>0&&abs(spin)>1e-6?sin(spin*.5)/(spin*.5):1);
       const fore=zd*cos(spin)-xd*sin(spin)+dist*cos(spin*.5);
       const across=xd*cos(spin)+zd*sin(spin)+dist*sin(spin*.5);
       // A tucked early hock keeps the rear piston inside its sleeve
       // while the kicking foot folds up during the first unsupported arc.
       const tuckHock=l.z<0?(.24*arc+.109*fast+.054*ease(8.5,11.2,speed))*sin(PI*min(1,u/.46))**2:0;
       // Keep the toes in recovery a little longer as the forefoot reaches.
       // This shortens the piston stroke, not the foot contact or the bar.
       const toeLift=l.z>0?.245*ease(10.15,14.0,speed)*sin(PI*sat((u-.69)/.31))**2:0;
       // At the top of the backswing, pass the rear shoe just below
       // the fan and boiler, not straight through their pivots.
       const under=l.z<0?.188*ease(4.4,7.15,speed)*sin(PI*sat((u-.32)/.38))**2:0;
       target.set(across+l.s*(.065+.11*arc)*height,l.a.y+height*(full?.466:.53+.142*arc)+tuckHock+toeLift-under,fore);
       l.ankle.lerp(target,amount);
       // Independent shoe rotation around its bolt; never scale a foot.
       dn.setFromAxisAngle(axis.set(0,1,0),spin);
       dn.multiply(extra.setFromAxisAngle(axis.set(1,0,0),height*(.13+.115*arc)*(1-2*u)*(1-.93*load)));
       l.shoe.quaternion.slerp(dn,amount);
     }
     if(mini&&wet>0){
       // Compact articulated legs paddle from their original hip mounts.
       const kick=paddle+(l.s*l.z>0?0:PI)+(l.z<0?.31:0),phasePower=pace*(.71+.29*waterWork);
       target.set(l.s*(2.38+.104*phasePower*sin(kick)),
          l.a.y+.19+(.13+.079*waterWork)*phasePower*sin(kick),
          l.z*1.949-(.36+.24*waterWork)*phasePower*cos(kick));
       l.ankle.lerp(target,wet);
       l.shoe.quaternion.slerp(dn.setFromEuler(axisEuler.set(.11+(.29+.13*waterWork)*phasePower*cos(kick),.102*l.s,.04*l.s,'YXZ')),wet);
     }
     if(plantable){
       const candidate=approach.rig.targets[i];
       const underlay=candidate.seat===true;
       const want=amount>.999?f<stance:
         underlay&&(amount<.001||f<stance||l.ankle.y-l.a.y<.0045);
       // Lock the original sole (not merely an ankle/heading marker).
       // Tiny bridge contacts survive the preceding gait's phase even
       // when acceleration switches to or from the four-beat cycle.
       const hold=.065-.009*fast+.022*ease(.14,.88,abs(turn))*(1-fast);
       if(p.seat)p.held+=dt;
       if(p.seat&&!want&&p.held>=hold)p.seat=null;
       if(!p.seat&&want){
         seatPos.copy(l.ankle).applyQuaternion(base.q).add(base.p);
         seatQ.copy(base.q).multiply(l.shoe.quaternion);
         seatForward.set(0,0,1).applyQuaternion(seatQ);
         const yaw=Math.atan2(seatForward.x,seatForward.z);
         const x=seatPos.x,z=seatPos.z;
         groundTilt(x,z,.39,tiltQ,1);
         const rot=tiltQ.clone().multiply(seatQ.setFromAxisAngle(axis.set(0,1,0),yaw));
         const rise=l.a.y/max(.8,normal.set(0,1,0).applyQuaternion(rot).y);
         p.seat={x,y:ground(x,z)+rise,z,rot};p.held=0;
       }
       if(p.seat){
         const {x,y,z,rot}=p.seat;
         l.ankle.copy(seatPos.set(x,y,z)).sub(base.p).applyQuaternion(baseInv);
         l.shoe.quaternion.copy(baseInv).multiply(rot);
       }
     }else{p.seat=null;p.held=0;}
     if(full){
       // Convert the gait contact into the sloping shore frame before
       // blending toward a folded or swimming local foot target.
       const x=l.ankle.x,z=l.ankle.z;
       groundTilt(x,z,.44,terrainQ,1);
       l.ankle.y+=ground(x,z)-groundY+.026*sat(uneven*2);
       airQ.copy(base.q).invert();l.ankle.applyQuaternion(airQ);
       l.shoe.quaternion.premultiply(terrainQ).premultiply(airQ);
       if(wet>0){
         const kick=4.03*clock+(l.s*l.z>0?0:PI)+(l.z<0?.43:0);
         target.set(l.s*(2.346+.235*pace*sin(kick)),.967+.18*pace*sin(kick),l.a.z-.51*pace*cos(kick));
         l.ankle.lerp(target,wet);
         l.shoe.quaternion.slerp(tiltQ.setFromEuler(axisEuler.set(.14+.42*pace*cos(kick),.207*l.s,.081*l.s,'YXZ')),wet);
       }
       if(airborneLeg>0){
         target.copy(l.a);target.x+=.102*l.s;target.z-=.148*l.z;target.y+=1.019;
         l.ankle.lerp(target,airborneLeg);
         l.shoe.quaternion.slerp(tiltQ.setFromEuler(axisEuler.set(.034,.178*l.s,0,'YXZ')),airborneLeg);
       }
     }
     if(load>0&&!p.seat&&l.ankle.y>l.a.y){
       // A leaping body never packs the feet against the tank during
       // compression: reduce non-support swing during push and absorption,
       // leaving the planted world anchor, toe path and linkage intact.
       const gather=load*(1-ease(-.015,.102,hop.caught?hop.impact-hop.t:hop.t));
       l.ankle.y-=.815*gather*(l.ankle.y-l.a.y);
     }
     if(off){
       // Fold both pairs during the free span. Pull the trailing limbs
       // towards their sockets; the shoes are not sliding on the ground.
       const front=l.z>0,tuck=ease(0,front?.21:.32,flightU)*(1-ease(front?.64:.76,1,flightU));
       const reach=ease(.41,.89,flightU);
       // Bring the forefeet up first, trail the hocks, then reach for
       // contact before the hind pair. No walking cycle in mid-air.
       l.ankle.y+=tuck*((front?.864:.81)-l.ankle.y);
       l.ankle.z+=tuck*((front?1.58+.60*reach:-2.04+.46*reach)-l.ankle.z);
       l.ankle.x+=tuck*(l.s*2.28-l.ankle.x);
       l.shoe.quaternion.slerp(extra.setFromAxisAngle(axis.set(1,0,0),front?.19-.27*reach:-.22+.25*reach),tuck);
     }
     p.planted=plantable?!!p.seat:!off&&!wet&&air<.001&&(amount>.999?f<stance:l.ankle.y<l.a.y+.027);
     p.load=p.planted?(plantable?(.37+.62*ease(0,.060,p.held)):(amount>.999?.27+.73*sin(PI*f/stance):.65)):0;
     if(p.planted){count++;sideLoad+=l.s*p.load}
     if(motion){
      l.ankle.addScaledVector(carry,(wet-1)*(1-airborneLeg)).applyQuaternion(inv);
      l.shoe.quaternion.premultiply(inv);links(l,i,full);
     }
   }
   const force=1+(.34*soft+.88*amount)*fall+wet*(.21+.13*waterWork)*sin(full?clock*2.58:paddle-1.61)+.33*spread*cos(5.81*clock)-1.7*flexion;
   let lag=0;
   if(full){
      const input={feet:foot,blend:pace,pitch,roll,accel:vBias,force,active:pace>.002};
      ref.integrate(input,dt);ref.apply();lag=input.tailLag;alignWings(wet,close,pace,turn);
   }else if(mini){
      const d={accel:vBias,force:off?0:force+load*.52,pitch,roll,sway:sideLoad,twist:.62*pace*sin(stride+.3),
        mode:wet>.1?'water':'dry'};
      lag=miniMotion(d,dt,wet,displayTurn,waterWork);
   }
   const yaw=clamp(-displayTurn*(.082+.27*wet)+(.037*amount+.013*soft)*sin(stride-.72)
       +wet*(.082+(.064+.041*waterWork)*pace)*sin((full?4.03*clock:paddle)-.38)-.18*air*turn,.39);
   rudder.pose({mode:spread>wet?'air':wet>.1?'swim':'land',drop:wet,stabilize:spread,rudder:yaw+trim},lag);
   castle.group.updateMatrixWorld(true);
   Object.assign(diag,{mode:s.mode,cadence,amount,lift,pitch,roll,wet,drive:speed,
       contactCount:count,tailYaw:yaw+trim,tailLag:lag,compact,airMode,air,spread,close,waterStroke,hatchDrop:mini&&plantableForHatch()?hatchDrop:0});
   lastMode=s.mode;
   return diag;
 }
 const axisEuler=new T.Euler();
 const api={hop,canHop,requestHop,update,beforeAction,diag,ref,rudder,mounts,toggleFlight,canDetach,setHatchDrop};active.set(castle,api);rudder.pose({mode:'land',drop:0,rudder:0});
 return api;
}

