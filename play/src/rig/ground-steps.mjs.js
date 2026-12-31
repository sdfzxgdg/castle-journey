// Coord convention +Z bow. Root pose and camera own no shoe anchors.
const {sin,cos,atan,atan2,hypot,min,max,abs,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const sat=v=>clamp(v,0,1);
const smooth=v=>v*v*v*(v*(6*v-15)+10);
const lerp=(a,b,t)=>a+(b-a)*t;
const angle=(p,q,t)=>p+atan2(sin(q-p),cos(q-p))*t;
export function futureShoe(p,speed,turn,seconds,lx,lz){
 const yaw=p.yaw+turn*seconds,k=turn*seconds/2;
 const middle=p.yaw+k,d=speed*seconds*(abs(k)<1e-5?1:sin(k)/k);
 return {x:p.x+sin(middle)*d+cos(yaw)*lx+sin(yaw)*lz,
         z:p.z+cos(middle)*d-sin(yaw)*lx+cos(yaw)*lz,yaw};
}
export function makeGroundFeet(T,legs,support,rendered=support){
 const vec=new T.Vector3(),euler=new T.Euler(),q=new T.Quaternion();
 const legsState=legs.map(l=>{
  const p=l.shoe.geometry.attributes.position;let minY=Infinity, sole=0;
  for(let j=0;j<p.count;j++)if(p.getY(j)<minY){minY=p.getY(j);sole=j;}
  // Preserve actual shoe vertices, not a test box around the ankle. Use
  // extrema of the original low sole in the eight compass directions.
  const underside=[...Array(8)].map((_,k)=>{
   const a=k*PI/4;let best=-Infinity,id=0;
   for(let j=0;j<p.count;j++)if(p.getY(j)-minY<.00045){
    const f=p.getX(j)*sin(a)+p.getZ(j)*cos(a)-.14*(p.getY(j)-minY);
    if(f>best){best=f;id=j}
   }
   return new T.Vector3().fromBufferAttribute(p,id);
  });
  underside.push(new T.Vector3().fromBufferAttribute(p,sole));
  return {underside,p:null,from:null,target:null,t:0,span:1,cycle:0,frozen:false,groundedFor:1,steppingTurn:0};
 });
 function reset(){for(const d of legsState){d.p=d.from=d.target=null;d.t=0;d.frozen=false;d.groundedFor=1;d.steppingTurn=0}}
 function seat(i,p,y,profile,floor=support){
  const pose=legsState[i],ray=(x,z)=>floor(x,z,y+5.8,profile);
  const center=ray(p.x,p.z);if(!center||!Number.isFinite(center.y))return null;
  const c=cos(p.yaw),s=sin(p.yaw),l=.24,b=(x,z)=>ray(p.x+x*c+z*s,p.z-x*s+z*c)?.y??center.y;
  const pitch=-atan(clamp((b(0,l)-b(0,-l))/(2*l),-.49,.49));
  const roll=atan(clamp((b(l,0)-b(-l,0))/(2*l),-.49,.49));
  q.setFromEuler(euler.set(pitch,p.yaw,roll,'YXZ'));
  let high=-Infinity;
  for(const u of pose.underside){
   vec.copy(u).applyQuaternion(q);
   high=max(high,(ray(p.x+vec.x,p.z+vec.z)?.y??center.y)-vec.y);
  }
  return {...p,y:high,pitch,roll,floorY:center.y};
 }
 function step(i,{
  dt,p,speed,turn,stance,u,cadence,lx,lz,active,enable,forceLift=false,
  boost=0,pivot=0
 }){
  const d=legsState[i],leg=legs[i],dry=(x)=>seat(i,x,p.y,p.profile);
  const footprint=()=>dry(futureShoe(p,0,0,0,lx,lz));
  const stanceTime=stance/(2*cadence)*(1-.16*sat((abs(turn)-.33)/.80));
  const want=u<stance||!active;
  if(!d.p){
   d.p=footprint();d.frozen=!!d.p;d.from=null;d.target=null;
  }
  if(!d.p)return null;
  if(d.frozen){
   d.groundedFor+=dt;
   // A phase change does not cancel a loaded foot immediately after a
   // touchdown. The support window is measured from the actual strike.
   const hold=.095+.065*max(d.steppingTurn,pivot);
   const scheduled=(u<.91||forceLift);
   if(!enable||d.groundedFor<hold||!forceLift&&(want||!active||!scheduled)){
    return {...d.p,planted:true,cycle:d.cycle,groundedFor:d.groundedFor};
   }
   d.frozen=false;d.t=0;d.from=d.p;d.target=null;d.steppingTurn=pivot;
   // When the control comes off or phase crosses shorten the final move,
   // never turn an airborne shoe into an instant ground anchor.
   d.span=max(.155,(1-u)/max(.38,cadence));
   if(want||forceLift)d.span=min(.29,d.span);
  }
  const seconds=max(0,d.span-d.t),future=seconds+stanceTime;
  const candidate=dry(futureShoe(p,speed,turn,future,lx,lz));
  if(candidate){
   if(!d.target)d.target=candidate;
   else{
    const k=1-Math.exp(-20*dt);
    for(const a of ['x','z','y','pitch','roll','floorY'])d.target[a]=lerp(d.target[a],candidate[a],k);
    d.target.yaw=angle(d.target.yaw,candidate.yaw,k);
   }
  }
  d.target??=d.from;
  d.t=min(d.span,d.t+dt);
  const f=sat(d.t/d.span),blend=smooth(f),a=d.from,b=d.target;
  const x=lerp(a.x,b.x,blend),z=lerp(a.z,b.z,blend),yaw=angle(a.yaw,b.yaw,blend);
  // Give the recovering sole small clearance, with a derivative of zero
  // at launch and landing. For a rising slope interpolate above the actual
  // contact plane at the current shoe, not straight through the slope.
  const floor=dry({x,z,yaw});
  let y=lerp(a.y,b.y,blend);
  if(floor)y=max(y,floor.y);
  if(f>=1&&floor){
   d.p=floor;d.target=null;d.from=null;d.frozen=true;d.cycle++;d.groundedFor=0;
   return {...d.p,planted:true,cycle:d.cycle,groundedFor:0};
  }
  const h=sin(PI*f)**2*(.235+.122*boost);
  return {x,y:y+h,z,yaw,pitch:lerp(a.pitch,b.pitch,blend),roll:lerp(a.roll,b.roll,blend),planted:false,cycle:d.cycle};
 }
 function visibleSeat(i,p,y,profile){
  if(rendered===support||profile!=='top')return null;
  const d=legsState[i],pin=d.frozen?d.p:null;
  if(pin&&d.visiblePin===pin)return d.visible;
  const showSeat=seat(i,p,y,profile,rendered),realSeat=seat(i,p,y,profile);
  const result=showSeat&&realSeat?{dy:showSeat.y-realSeat.y,
   dp:showSeat.pitch-realSeat.pitch,dr:showSeat.roll-realSeat.roll}:null;
  if(pin){d.visiblePin=pin;d.visible=result;}
  return result&&(result.dy||result.dp||result.dr)?result:null;
 }
 return {step,reset,states:legsState,visibleSeat,seat};
}
