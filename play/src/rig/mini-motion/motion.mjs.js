// Offline Rapier compound collision tracks. 120 Hz simulation, sampled at 24 Hz.
// Magnetic retrieval is a distinct kinematic attractor, not a reverse physics solve.
import {flightGuard} from './flightguard.mjs.js';
import {bake} from './tracks.mjs.js';
import {limit,sweep} from './gait.mjs.js';
const {max,min,sin,cos,PI,exp}=Math;
export function choreography(T,parts) {
 let grade=null,drop=null;
 const V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion(),q0=Q(),q1=Q(),v=V(),rot=new T.Matrix4(),unit=Q();
 const stages=[],boxes=[],events={split:[],join:[]},rate=bake.meta.rate,span=bake.meta.last;
 function piece(d,nodes,n){
   const id=stages.length,[begin,code,hz=rate]=bake.tracks[id],raw=atob(code),bytes=new Uint8Array(raw.length);
   for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
   const values=new Int16Array(bytes.buffer),end=values.length/7-1;
   const hull=new T.Box3(),cloud=[];
   for(const o of nodes)o.traverseVisible(m=>{
    if(!m.isMesh)return;const p=m.geometry.attributes.position;
    for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld);hull.expandByPoint(v);cloud.push(...v)}
   });
   const center=hull.getCenter(V()),p=center.clone(),q=Q(),start=center.clone(),ground=center.clone(),data=new Float32Array(cloud);
   const rest=hull.clone().translate(center.clone().negate());
   for(let i=0;i<data.length;i+=3){data[i]-=center.x;data[i+1]-=center.y;data[i+2]-=center.z}
   const saved=nodes.map(m=>({m,r:m.getWorldPosition(V()).sub(center),parent:m.parent.getWorldPosition(V()),p:m.position.clone(),q:m.quaternion.clone()}));
   const roll=V(.13+.47*sin(id),.21,cos(id*1.81)).normalize();
   const phase=.036*n+(.039*sin(3.96*id)),recall=d.recall+phase,length=1.45+.011*d.order+.07*sin(id*.753),lock=recall+length;
   d.clampAt=max(d.clampAt,lock);d.seat=max(d.seat,lock+.237);
   const lower=(dx=0,dz=0)=>{
    const e=rot.makeRotationFromQuaternion(q).elements;
    let low=Infinity;
    // Seat the object's lower hull on the local tangent plane, not its
    // centre. A long plate going across a slope keeps its true dimensions.
    const a=e[1]-dx*e[0]-dz*e[2],b=e[5]-dx*e[4]-dz*e[6],c=e[9]-dx*e[8]-dz*e[10];
    for(let i=0;i<data.length;i+=3)low=min(low,a*data[i]+b*data[i+1]+c*data[i+2]);
    return -low+.00045;
   };
   function sample(t){
    const j=limit(t*hz-begin,0,end),k=min(end-1,Math.floor(j)),u=j-k,a=7*k,b=a+7;
    for(let z=0;z<3;z++)p.setComponent(z,center.getComponent(z)+((1-u)*values[a+z]+u*values[b+z])/2000);
    q0.fromArray(values,a+3).normalize();q1.fromArray(values,b+3).normalize();q.slerpQuaternions(q0,q1,u);
   }
   const face=new T.Box3(),M=new T.Matrix4(),one=V(1,1,1);
   function dropSupport(guard=false){
    const p0=drop?.(p.x,p.z);
    if(!p0)return lower();
    let y=p0.y+lower(p0.dx,p0.dz);
    if(guard){
      // Compliance changes the footprint after the first contact solve.
      // Take up the true slope *at the new footprint*, and account for
      // curved grades underneath a long piece of rigid stock.
      face.copy(rest).applyMatrix4(M.compose(p,q,one));
      let rise=0;
      for(const x of [face.min.x,(face.min.x+face.max.x)/2,face.max.x])
       for(const z of [face.min.z,(face.min.z+face.max.z)/2,face.max.z]){
         const sheet=drop(x,z);
         if(sheet)rise=max(rise,sheet.y-p0.y-(x-p.x)*p0.dx-(z-p.z)*p0.dz);
       }
      y+=min(.36,rise)+.018;
    }
    return y;
   }
   function apply(){
    const p0=drop&&(!grade||row.f<=0);
    row.floor=p0?dropSupport():lower();
    if(grade&&!p0){
      // Travel relative to the actual ground, including below the water
      // plane. Once the final locating pins enter their sockets the common
      // chassis transform owns support, including pitch and immersion.
      row.floor+=grade(p.x,p.z);
      const seat=sweep(.88,.969,row.f);
      if(seat>0)row.floor+=Math.min(0,p.y-row.floor)*seat;
    }
    p.y=max(p.y,row.floor);
    place();
   }
   function place(){
    for(const row of saved){row.m.position.copy(row.r).applyQuaternion(q).add(p).sub(row.parent);row.m.quaternion.multiplyQuaternions(q,row.q)}
   }
   function refit(){
     // Refit tight local-space bounds after the final contact adjustment.
     // Use source vertex positions rather than a rotated axis-aligned box.
     box.makeEmpty();
     for(let k=0;k<data.length;k+=3)box.expandByPoint(v.fromArray(data,k).applyQuaternion(q).add(p));
   }
   function home(){
    p.copy(center);q.identity();
    for(const row of saved){row.m.position.copy(row.p);row.m.quaternion.copy(row.q)}
   }
   let arc=NaN,previous=NaN;
   const arm=center.clone().setY(0),restRadius=arm.length();
   if(restRadius<.24){
     if(d.id==='room')arm.set(0,0,1);
     else arm.set(0,0,-1);
   }
   // Enter side drums ahead of their shoulder bearings instead of drawing
   // the barrel through the timber hinge when it leaves its outer lane.
   if(d.id==='drum1'||d.id==='drum0')arm.z=1.22;
   if(d.id===14||d.id==='mast')arm.z=1.8;
   if(d.id===7)arm.z=.94;
   if(d.id==='room')arm.set(0,0,-1);
   arm.normalize();
   const bufferRadius=3.53+min(2.78,.72*rest.max.length());
   const apron=V(),socket=V(),side=V();
   const sail=d.id==='port'||d.id==='starboard';
   function rebuild(f,frame,guide=null,dt=1/60){
     // Once the player actually requests recall, the two folded shoulders
     // must yield if the still-steerable hull crosses the recovery yard.
     if(sail&&f<.45){
       const dx=ground.x-frame.position.x,dz=ground.z-frame.position.z;
       const range=Math.hypot(dx,dz),room=8.6;
       if(range<room){
         const travel=min(room-range,dt*9.2),u=travel/max(1e-5,range);
         ground.x+=dx*u;ground.z+=dz*u;
         q1.copy(q);p.copy(ground);q.copy(parked);
         ground.y=dropSupport(true);q.copy(q1);
       }
     }

     row.f=f;
     const prior=guide&&p.clone(),old=guide&&q.clone();
     function applyPlan(near){
       if(!guide){apply();return true}
       p.y=max(p.y,lower());
       const goal=p.clone(),aim=q.clone();
       p.copy(prior);q.copy(old);
       const r=guide.advance(id,goal,aim,guide.amount,near);
       apply();
       return r.latched&&r.remaining<.034&&q.angleTo(aim)<.08;
     }
     if(f<=0){arc=previous=NaN;p.copy(ground);q.copy(parked);apply();return}
     socket.copy(center).applyQuaternion(frame.quaternion).add(frame.position);
     if(f>=1){p.copy(socket);q.copy(frame.quaternion);return applyPlan(true)}
     if(sail){
       const s=d.id==='port'?-1:1;
       const rail=6.25*(1-sweep(0.642,0.997,f)),unseat=1-exp(-8.7*rail);
       side.set(s*rail,0,-.045*unseat).add(center).applyQuaternion(frame.quaternion);
       const dx=ground.x-frame.position.x,dz=ground.z-frame.position.z;
       const from=Math.atan2(dx,dz),to=Math.atan2(side.x,side.z);
       const straight=Math.atan2(sin(to-from),cos(to-from));
       arc=Number.isNaN(arc)?straight:straight+2*PI*Math.round((arc-straight)/(2*PI));
       const u=sweep(0.055,0.65,f),bearing=to-arc*(1-u);
       const extent=Math.hypot(dx,dz),lane=Math.hypot(side.x,side.z);
       // When the two return paths cross, let the starboard spar take
       // the outside of the turn. The contact solver still owns clearance.
       const bypass=s>0?sweep(1.32,2.35,Math.abs(arc))*sweep(.075,.285,f)*(1-sweep(.54,.745,f)):0;
       const radial=extent+(lane-extent)*sweep(.02,.48,f)+3.65*bypass;
       p.set(frame.position.x+sin(bearing)*radial,
             ground.y+(side.y+frame.position.y-ground.y)*sweep(.11,.61,f)+.42*bypass,
             frame.position.z+cos(bearing)*radial);
       q0.setFromAxisAngle(v.set(1,0,0),0.134*unseat).premultiply(frame.quaternion);
       // Consume a fraction of the remaining turn. Starting from the live
       // pose avoids a discontinuous shortest-arc flip at opposite headings.
       const take=sweep(.06,.635,f);
       if(take>=1)q.copy(q0);
       else if(take<=0)q.copy(parked);
       else q.slerp(q0,(take-(previous||0))/(1-(previous||0)));
       previous=take;
       return applyPlan(f>.95);
     }
     // Acquire an exterior lane on the correct side of the live chassis.
     // Unwrap the signed angle once per sample so crossing +/-pi while turning
     // cannot cause a 180-degree jump. Never interpolate through the driver.
     side.copy(arm).applyQuaternion(frame.quaternion);
     const dx=ground.x-frame.position.x,dz=ground.z-frame.position.z;
     const from=Math.atan2(dx,dz),to=Math.atan2(side.x,side.z);
     const straight=Math.atan2(sin(to-from),cos(to-from));
     arc=Number.isNaN(arc)?straight:straight+2*PI*Math.round((arc-straight)/(2*PI));
     let bearing=from+arc*sweep(.32,.705,f);
     // Crossing directly over a grounded pin makes atan2 undefined. Preserve
     // the previous acquisition tangent and unwind it progressively.
     if(!Number.isNaN(previous)&&f<.70){
        const jump=Math.atan2(sin(bearing-previous),cos(bearing-previous));
        const limit=.046+5.62*sweep(.51,.70,f);
        bearing=previous+Math.max(-limit,Math.min(limit,jump));
     }
     previous=bearing;
     const extent=Math.hypot(dx,dz);
     const radial=extent+(bufferRadius-extent)*sweep(.05,.548,f);
     apron.set(frame.position.x+sin(bearing)*radial,socket.y-min(.38,max(.095,socket.y*.088)),frame.position.z+cos(bearing)*radial);
     const weight=limit((d.kg-210)/1120,0,1)
     const rise=sweep(.005,.51+.067*weight,f),lateral=sweep(.625,.9,f),seat=sweep(.91,1,f);
     
     p.copy(apron);
     p.y=ground.y+(apron.y-ground.y)*rise;
     // The brow's joist must briefly clear the upper lip rather than pass
     // through the scooped edge on approach.
     if(d.id==='prow')p.y+=.76*sin(PI*sweep(.51,.926,f))**2;
     // The projecting mast must clear the boiler crown before descending
     // on its guide pin. Other cargo only clears the top of its own mound.
     p.y+=(d.id==='mast'?1.82:d.id==='drum2'?2.85:d.id==='drum1'?.51:d.id==='drum0'?1.84:d.id==='room'?2.93:d.id==='starboard'?2.08:.52)*sin(PI*sweep(0,d.id==='mast'?.94:.67,f))**2;
     if(d.id==='drum2')p.y+=1.54*sin(PI*sweep(0,.31,f))**2;
     if(d.id==='room'||d.id==='keelR'||d.id==='district'||d.id==='starboard'){
       const high=d.id==='room'?2.63:d.id==='district'?1.78:d.id==='keelR'?1.16:1.33;
       p.y+=high*sin(PI*sweep(0,.40,f))**2;
     }
     if((d.id==='keelL'||d.id==='keelR')&&f<.46){
       // Peel away from the centre opening before the heavy shells sweep
       // forward. These are yard-space offsets of the actual original leaves.
       const lift=sin(PI*sweep(0,.46,f))**2;
       p.x+=(d.id==='keelL'?-2.85:2.97)*lift;
       p.y+=.62*lift;
     }
     if(d.id==='room'){
       // On this cut the room sits to the RIGHT of the central lane, not
       // under the mast. Retract INWARD first, then sweep through the rear.
       const slide=sin(PI*sweep(0,.411,f))**2;
       // Lift over the folded fan, then withdraw the hoist as the aft
       // track goes into the hull. The final 10 mm come UP into the sill.
       p.y+=1.41*sweep(.27,.46,f)*(1-sweep(.762,.88,f));
       p.y+=.236*sweep(.745,.86,f)*(1-sweep(.94,1,f));
       p.x-=1.76*slide;
     }
     p.x+=(socket.x-p.x)*lateral;p.z+=(socket.z-p.z)*lateral;
     p.y+=(socket.y-p.y)*seat;
     // Brief suspension compression at contact, settled exactly on the pin.
     p.y-=(.021+.046*weight)*sin(PI*seat)**2;
     q.slerpQuaternions(parked,frame.quaternion,sweep(.07,.687,f));
     return applyPlan(f>.95);
   }
   const parked=Q(),box=new T.Box3();
   const row={id,d,nodes,delta,ground,center,p,q,lower,box,rest,recall,lock,home,rebuild,place,apply,dropSupport,parked,refit,f:0,floor:0};
   sample(span);apply();ground.copy(p);parked.copy(q);
   for(const m of nodes)box.expandByObject(m,true);
   boxes.push(box);d.box.union(box);home();
   const offset=V().subVectors(center,ground);
   const magneticPath=V(-offset.z,0,offset.x).normalize().multiplyScalar(.194*sin(id*3.117));
   function delta(t,join){
     if(!join){
       row.f=0;sample(t);
       const ground=drop?.(p.x,p.z);
       if(ground)p.y+=ground.y*sweep(d.delay+.04,d.delay+.57,t);
       apply();return;
     }
     if(t>=lock+.237){home();return}
     if(t<recall){p.copy(ground);q.copy(parked);apply();return}
     if(t<lock){
       const f=(t-recall)/length,blend=sweep(0,1,f),seat=sweep(.71,1,f),clearance=min(1.4,.28+.235*Math.abs(offset.y));
       // Separate the heap along the part's own rising vector, rotate while
       // clear of the pile, then arrest tangential travel ahead of the lock.
       p.lerpVectors(ground,center,blend).addScaledVector(magneticPath,sin(PI*f)**2);
       p.y+=min(max(0,center.y-p.y)*.53,clearance*sin(PI*f)**2);
       q.slerpQuaternions(parked,unit,sweep(.044,.943,f));
       if(seat)p.addScaledVector(roll,-.019*sin(PI*seat));
     }else{
       const f=(t-lock)/.237,a=sin(PI*3.2*f)*exp(-4*f)*(1-f);
       p.copy(center);p.y-=.045*a;q.setFromAxisAngle(roll,.012*a)
     }
     apply();
   }
   const first=bake.first[id];
   if(first!=null)d.impact=min(d.impact,first);
   stages.push(row);return row;
 }
 for(const d of parts){
   d.box.makeEmpty();d.impact=Infinity;
   d.recall=.396+.389*(d.order-1)+.064*sin(d.order*1.786);d.clampAt=d.seat=0;
   d.cells=d.seam?d.seam.sections.map((o,i)=>piece(d,[o.o],i)):[piece(d,d.nodes,0)];
   d.box.getCenter(d.ground);if(!Number.isFinite(d.impact))d.impact=d.delay+.73;
   d.attack=max(.6,9.81*(d.impact-d.delay));d.stop=span;
   events.split.push([d.delay,'release',d]);events.join.push([d.recall,'rise',d],[d.clampAt,'seat',d]);
 }
 if(stages.length!==bake.meta.bodies)throw Error('Physics/source mismatch');
 for(const [time,id,impulse,pair,kg,speed] of bake.impulses){
   const a=stages[id],d=a.d;
   const point={kg,speed,attack:0,seam:d.seam,ground:a.p,center:a.center,impulse,pair};
   point.attack=limit(1.8*speed+.64*min(speed,impulse/kg),1.87,11);
   events.split.push([time,'impact',point]);
 }
 events.split.sort((a,b)=>a[0]-b[0]);events.join.sort((a,b)=>a[0]-b[0]);
 // Every gallery and terrace is cut into left and right sets of original
 // connected islands. Each set stays welded only to its own keel. The full
 // hull still separates and returns in two independently steerable pieces.
 const bonds=[['district','keelL'],['galleries','keelR'],['drum0','keelR'],['drum1','keelL'],['drum2','keelR'],['stacks','keelR']].map(([skin,keel])=>{
   const p=parts.find(d=>d.id===skin).cells[0],q=parts.find(d=>d.id===keel).cells[0];
   p.welded=q;return {p,q,offset:V().subVectors(p.center,q.center)};
 });
 function weld(){
   // An adjustment required by the lowest member belongs to the entire
   // subassembly, not just the last rail visited by the hierarchy walk.
   for(const {p,q,offset} of bonds){
     p.f=q.f;
     p.q.copy(q.q);p.p.copy(offset).applyQuaternion(q.q).add(q.p);
     const baseline=p.p.y;
     p.apply();
     q.floor=max(q.floor,q.p.y+p.floor-baseline);
     if(p.p.y>baseline)q.p.y+=p.p.y-baseline;
   }
   for(const {p,q,offset} of bonds){q.place();p.p.copy(offset).applyQuaternion(q.q).add(q.p);p.place()}
 }
 // Starboard house 6. The sill is a tenon THROUGH the arcade (242
 // existing stock triangle crossings), not a tie that can fall through it.
 // Keep the tenon indexed but let the jamb slide free along the open facet.
 const arcade=parts.find(d=>d.id==='galleries').cells[0],six=parts.find(d=>d.id===6);
 const member=name=>six.cells.find(r=>r.nodes[0].name.endsWith(' / '+name));
 const jamb=member('right frame'),sill=member('sill');
 // The gable is the upper triangular infill of this very frame. The two
 // original pieces stay in contact instead of leaving a loose shard.
 const cap=member('gable 1'),peak=V().subVectors(cap.center,jamb.center);
 function bindCap(){
   cap.p.copy(peak).applyQuaternion(jamb.q).add(jamb.p);
   const h=cap.p.y;
   cap.q.copy(jamb.q);cap.apply();
   if(cap.p.y>h){jamb.p.y+=cap.p.y-h;jamb.place()}
 }
 const rail=V(),basis=V().subVectors(jamb.center,arcade.center),tenon=V().subVectors(sill.center,arcade.center);
 // Lay the actual face flat. Infer its normal from the face, not a proxy box.
 const trim=jamb.nodes[0],skin=trim.geometry.attributes.position;
 const pt=i=>V().fromBufferAttribute(skin,i).applyMatrix4(trim.matrixWorld);
 const face=pt(1).sub(pt(0)).cross(pt(2).sub(pt(0))).normalize();
 const flat=Q().setFromUnitVectors(face,V(0,face.y<0?-1:1,0));
 const origin=V(), release=Q();
 let previous=NaN;
 function afterArcadeLift(wing,lift){
   if(wing!==arcade||!(lift>0))return;
   sill.p.copy(tenon).applyQuaternion(arcade.q).add(arcade.p);
   sill.q.copy(arcade.q);sill.apply();
   // The approaching jamb follows the same share of the moving rail as
   // before the lift; never apply the rail interpolation a second time.
   const capture=sweep(.70,.817,jamb.f);
   if(capture>0){jamb.p.y+=lift*capture;jamb.apply();bindCap()}
 }
 function seatJamb(t,split,post){
   const q=arcade.q;
   sill.p.copy(tenon).applyQuaternion(q).add(arcade.p);
   sill.q.copy(q);sill.apply();
   if(split){
     const launch=.92;
     // Lift the rebate cleanly off the captive sill before the slot
     // starts moving radially. The fitted lip is 60 mm deep.
     const lip=.10*sweep(six.delay,six.delay+.092,t);
     const x=1.21*sweep(six.delay+.092,launch,t);
     rail.copy(basis);rail.x+=x;rail.y+=lip-.08*x;rail.z+=.08*x;
     rail.applyQuaternion(q).add(arcade.p);
     if(t<=launch){
       if(post){
         guard.releaseStop(jamb);
         origin.copy(rail);release.copy(q);previous=t;
       }
       jamb.p.copy(rail);jamb.q.copy(q);
     }else{
       if(post){
         // Slide to rest on the dry apron after the last compression.
         jamb.p.y+=(jamb.floor-jamb.p.y)*sweep(4.43,5.74,t);
         jamb.place();return bindCap();
       }
       if(!Number.isFinite(previous)){origin.copy(rail);release.copy(q);previous=launch}
       const dt=t-previous;
       jamb.q.slerpQuaternions(release,flat,sweep(0,.635,dt));
       jamb.p.copy(origin);
       // Carry the diagonal tangent out of the arcade. At impact floor
       // support clips the ballistic fall; horizontal travel coasts briefly.
       const f=1-min(1,dt/1.22);
       jamb.p.x+=3.12*(1-f**2);
       jamb.p.y-=1.65*dt+4.905*dt*dt;
       jamb.p.z+=2.13*(1-f**2);
     }
   }else{
     const f=jamb.f;
     if(f<.70)return bindCap();
     const x=4.32*(1-sweep(.703,.95,f)),a=sweep(.70,.817,f);
     // Approach low under the crossbar, then rise into the last 1.05 m.
     const lip=.10*(1-sweep(.95,.998,f));
     rail.copy(basis);rail.x+=x;rail.z+=.08*x;
     rail.y+=lip-.08*min(x,1.05)-.50*sweep(.32,1.34,x);
     rail.applyQuaternion(q).add(arcade.p);
     jamb.p.lerp(rail,a);jamb.q.slerp(q,a);
   }
   jamb.apply();bindCap();
 }

 // Evaluate support contacts at the guided pose and then enforce the
 // captive joints relative to the corrected, not predicted, arcade.

 // The rim and wall share a common seat. The broad-phase guard can
 // displace them differently before the retaining pin opens; re-index
 // the closed joint on the *resolved* drum, then extract along its rail.
 const starCabin=parts.find(d=>d.id===5),starDrum=parts.find(d=>d.id==='drum0').cells[0];
 const starRail=V(),axisStar=V();
 function slideCabin(t){
    if(t>=1.44)return;
    // Take up the 170 mm sill step before unlocking. One shared dog-leg
    // takes the frame clear of both the lower tiles and the aft starboard
    // eaves. Never distort the wall to get it through the gap.
    const free=sweep(.92,1.44,t);
    axisStar.set(1.14*sweep(.19,.84,t),
       .17*sweep(.17,.34,t)*(1-sweep(.47,.73,t)),
       .22*sweep(.34,.69,t)*(1-sweep(.80,1.03,t)));
    for(const r of starCabin.cells){
      starRail.copy(r.center).sub(starDrum.center).add(axisStar);
      starRail.applyQuaternion(starDrum.q).add(starDrum.p);
      r.p.lerp(starRail,1-free);
      r.q.slerp(starDrum.q,1-free);r.apply();
    }
 }
 const guard=flightGuard(T,stages);
 const physicsGuard={...guard,solve(t,dt,frame,split){
    seatJamb(t,split,false);
    guard.solve(t,dt,frame,split);
    seatJamb(t,split,true);
    if(split)slideCabin(t);
 }};
 // A cabin's outside walls stay keyed to their original drum as the
 // supporting side releases. After the retaining sill yields, individual
 // rafters, tiles and walls are released into their own gravity tracks.
 const cabins=parts.filter(d=>d.seam).map(d=>{
   const side=d.center.x<0?'keelL':'keelR';
   return {d,parent:parts.find(m=>m.id===side).cells[0]};
 });
 const moduleTarget=V(),axisTarget=V();
 function clutch(t){
   for(const {d,parent:q} of cabins){
     const fade=sweep(max(.38,d.delay+.16),max(.87,d.delay+.69),t);
     if(fade>=1)continue;
     for(const r of d.cells){
       moduleTarget.copy(r.center).sub(q.center).applyQuaternion(q.q).add(q.p);
       r.p.lerp(moduleTarget,1-fade);
       r.q.slerp(q.q,1-fade);r.apply();
     }
   }
 }
 function straightGuide(frame){
   for(const {d} of cabins){
     const f=d.cells[0].f;
     if(f<=.53||f>=1)continue;
     const address=d.center;
     axisTarget.set(address.x,0,address.z);
     if(d.id===7||d.id===5||d.id===6||d.id===8||d.id===11||d.id===12)axisTarget.z*=.22;
     if(d.id===14)axisTarget.set(0,.88,1);
     if(d.id===1||d.id===3)axisTarget.x*=.2;
     axisTarget.normalize().applyQuaternion(frame.quaternion);
     const clearance=4.32*(1-sweep(.683,.932,f));
     const lift=.23*(1-sweep(.948,1,f));
     for(const r of d.cells){
       moduleTarget.copy(r.center).applyQuaternion(frame.quaternion).add(frame.position);
       moduleTarget.addScaledVector(axisTarget,clearance);moduleTarget.y-=lift;
       r.p.lerp(moduleTarget,sweep(.53,.738,f));
       r.apply();
     }
   }
 }
 const rigid=new Map();
 for(const r of stages){
   const pin=r.welded??r;
   if(!rigid.has(pin))rigid.set(pin,[]);
   rigid.get(pin).push(r);
 }
 function checkDropContact(){
   if(!drop)return;
   // Move a connected rail/keel only as a unit. Never re-seat one weld by
   // stretching its neighbour, and leave the original staged paths intact.
   for(const group of rigid.values()){
     let rise=0;
     for(const r of group){r.floor=r.dropSupport(true);rise=max(rise,r.floor-r.p.y)}
     if(rise>0)for(const r of group){r.p.y+=rise;r.place()}
   }
 }
 function settle(){
   for(const d of parts){
     d.box.makeEmpty();
     for(const r of d.cells){
       r.refit();
       r.ground.copy(r.p);r.parked.copy(r.q);
       d.box.union(r.box);
     }
     d.box.getCenter(d.ground);
   }
   physicsGuard.clear();
 }
 function animate(t,join=false){
  for(const d of parts){
    d.p.set(0,0,0);for(const a of d.cells){a.delta(t,join);d.p.add(a.p)}
    d.p.multiplyScalar(1/d.cells.length)
  }
  if(!join){
    // Start the original welded right-hand shell along its release guide
    // before the stern's fixed mount sweeps across the inner walkway.
    const starboardKeel=bonds.find(({q})=>q.d.id==='keelR').q;
    const easeOut=sweep(.06,.28,t)*(1-sweep(.57,.98,t));
    starboardKeel.p.x+=.98*easeOut;
    starboardKeel.p.z+=.58*sweep(.07,.28,t)*(1-sweep(.62,1.12,t));
    starboardKeel.place();
  }
  weld();
  if(!join)clutch(t);
 }
 // Sort assemblies, not raw shingles: wall courses and roof tiles for one
 // cabin stay grouped rather than rising as unrelated objects.
 const order=[...parts].sort((a,b)=>Math.min(...a.cells.map(r=>r.center.y+r.rest.min.y))-Math.min(...b.cells.map(r=>r.center.y+r.rest.min.y)));
 order.splice(0,0,...order.splice(order.findIndex(d=>d.id==='room'),1));
 const joinSpan=order.length*.23+1.6;
 // Separate cargo slots from their fastened mechanical subassemblies.
 // The workshop is offered through the open back. It doesn't actually
 // move its final support pins home until both keel halves have locked.
 const slot=order.filter(d=>!d.cells[0].welded);
 for(const [j,d] of slot.entries()){
   d.due=1.6+.23*Math.min(j,4)+Math.max(0,j-4)*((joinSpan-1.6-.23*5)/(slot.length-5));
   if(d.id==='room')d.due=2.119;
   // The folded sails sit *outside* the cabin windows. Return them after the
   // wall courses, so they cannot close across the rising outer gables.
   if(d.id==='starboard'||d.id==='port')d.due=joinSpan-.12;
 }
 for(const d of order)if(d.cells[0].welded)d.due=d.cells[0].welded.d.due;
 function sequence(t,d){
   if(d.id==='port'||d.id==='starboard')return 1+(t-d.due)/1.73;
   if(d.id!=='room')return 1+(t-d.due)/1.6;
   return t<=1.48?t/1.6:.925+.075*sweep(1.48,d.due,t);
 }
 
 function attachMoving(t,frame,guide,dt=1/60,height=null){
   grade=height;
   let complete=0;
   for(const [i,d] of order.entries()){
     const f=sequence(t,d);
     d.p.set(0,0,0);
     for(const r of d.cells){const done=r.rebuild(f,frame,guide,dt);if(f>=1&&(!guide||done))complete++;d.p.add(r.p)}
     d.p.multiplyScalar(1/d.cells.length);
   }
   weld();
   if(!guide)straightGuide(frame);
   if(!guide)physicsGuard.solve(t,dt,frame,false);
   grade=null;
   return complete===stages.length;
 }
 return {events,stages,animate,boxes,span,dropFloor:fn=>{drop=fn},checkDropContact,physics:bake.meta,attachMoving,joinSpan,order,physicsGuard,settle,afterArcadeLift};
}
