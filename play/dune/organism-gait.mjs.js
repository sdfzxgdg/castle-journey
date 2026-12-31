// Articulated metachronal gait. Standalone ES module, +Y up, +Z forward.
// Absolute distance (not an integrated velocity) is the state variable.
// This makes stance contact deterministic under seeking or a dropped frame.
const {PI,sin,cos,sqrt,hypot,atan2,acos,floor,min,max,abs}=Math;
const TAU=2*PI,rad=PI/180;
const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
const mul=(p,s)=>[p[0]*s,p[1]*s,p[2]*s];
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const len=p=>hypot(p[0],p[1],p[2]);
const unit=p=>mul(p,1/len(p));
const yaw=(p,a)=>[p[0]*cos(a)+p[2]*sin(a),p[1],p[2]*cos(a)-p[0]*sin(a)];
const sat=x=>max(0,min(1,x));
const angle=(a,b)=>acos(max(-1,min(1,dot(a,b)/(len(a)*len(b)))));
const signed=(v,s)=>[v[0]*s,v[1],v[2]];
const mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const q5=t=>t*t*t*(10+t*(6*t-15));            // f'=f''=0 at both ends
const arc=t=>64*(t*(1-t))**3;                   // likewise; max 1
const finite=(v,n)=>{if(!Number.isFinite(v))throw new RangeError(n+' must be finite');return v};
const positive=(v,n)=>{if(!(finite(v,n)>0))throw new RangeError(n+' must be positive');return v;};
const point=(v,n)=>{if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))throw new TypeError(n+' needs [x,y,z]');return v.slice()};
const degRange=(a,b)=>Object.freeze([a*rad,b*rad]);
export const JOINT_LIMITS=Object.freeze({
  // Measured against the outward side axis and the horizontal leg plane.
  hipYaw:degRange(-76,59),hipElevation:degRange(-67,43),
  knee:degRange(18,145),ankle:degRange(5,165),toePitch:degRange(19,52),
  oralYaw:degRange(-33,33),oralRoot:degRange(24,70),oralElbow:degRange(12,55),
  oralHook:degRange(38,84),headPitch:degRange(-3,3),headYaw:degRange(-3.2,3.2),
  headRoll:degRange(-1.65,1.65),shellPitch:degRange(-1.3,1.3),
  shellYaw:degRange(-.9,.9),shellRoll:degRange(-1,1)
});
// Generic rows for a neutral 8-unit chassis. Positive X supplied once; mirrored
// at assembly. Each row accepts its own style of foot, knee pole and limits.
export function makeRows(n=10){
  if(!Number.isInteger(n)||n<1)throw new RangeError('rows must be a positive integer');
  return Array.from({length:n},(_,i)=>{
    const t=n===1?0:i/(n-1);
    return {hip:[1.19-.25*t,.575-.16*t,3.28-5.65*t],
      offset:[.459-.089*t,0,.19-.05*t],toe:.181-.036*t,lift:.117-.04*t,
      toePitch:(32+3*t)*rad,toeSplay:.205-.034*t,
      pole:[.77,.57,-.41+.117*t]};
  });
}
export function makePalps(n=4){
  if(!Number.isInteger(n)||n<0)throw new RangeError('palps must be nonnegative');
  return Array.from({length:n},(_,i)=>{
    const t=n<=1?0:i/(n-1);
    return {base:[.213+.62*t,.782-.126*t,3.735-.268*t],lengths:[.239-.023*t,.208-.024*t,.166-.028*t]};
  });
}
// Inverse kinematics. Project the pole into the normal section of the line
// joining hip and ankle. The two radius constraints determine a unique knee.
// No endpoint clamping: unreachable presets must be reported, never slide.
export function solveLeg(hip,ankle,pole,upper,lower){
  const axis=sub(ankle,hip),d=len(axis);
  if(!(d>abs(upper-lower)+1e-8&&d<upper+lower-1e-8))
    throw new RangeError('IK unreachable: d='+d.toFixed(4)+' segments='+upper+'+'+lower);
  const along=mul(axis,1/d),perp=sub(pole,mul(along,dot(pole,along)));
  if(len(perp)<1e-6)throw new RangeError('IK pole parallel to leg');
  const p=(upper*upper-lower*lower+d*d)/(2*d);
  return add(hip,add(mul(along,p),mul(unit(perp),sqrt(max(0,upper*upper-p*p)))));
}
const toeVec=(pitch,heading,length)=>mul([sin(heading)*cos(pitch),-sin(pitch),cos(heading)*cos(pitch)],length);
function prepRow(raw,i,cfg){
  const hip=point(raw.hip,'hip'),offset=point(raw.offset??[.4,0,.175],'offset');
  const toe=positive(raw.toe??.164,'toe'),lift=positive(raw.lift??.1,'lift'),
        toePitch=raw.toePitch??.57,toeSplay=raw.toeSplay??.182;
  const rest=[hip[0]+offset[0],offset[1],hip[2]+offset[2]];
  const d=len(sub(sub(rest,hip),toeVec(toePitch,toeSplay,toe)));
  const reach=1.20*hypot(d,cfg.stride*cfg.duty*.5);
  return {hip,rest,toe,lift,toePitch,toeSplay,
    upper:positive(raw.upper??.495*reach,'upper'),lower:positive(raw.lower??.505*reach,'lower'),
    pole:point(raw.pole??[.77,.57,-.38],'pole'),lag:finite(raw.lag??i*cfg.delay,'lag'),
    limits:{...cfg.limits,...raw.limits},lateral:raw.lateral??.045};
}
function prepPalp(o,i,cfg){
  const lengths=point(o.lengths,'palp lengths');lengths.forEach(l=>positive(l,'palp length'));
  return {base:point(o.base,'palp origin'),lengths,
    phase:finite(o.phase??i*.58,'palp phase'),limits:{...cfg.limits,...o.limits}};
}
function validate(angles,limits,id){
  for(const name in angles){
    const v=angles[name],bound=limits[name];
    if(!Number.isFinite(v)||!bound||v<bound[0]-1e-7||v>bound[1]+1e-7)
      throw new RangeError(id+'.'+name+' = '+(v/rad).toFixed(3)+'° outside local travel');
  }
}
// Path convention: [x,z,yaw] at any signed distance; yaw is unwrapped.
// Support-surface height may vary slowly. No obstacle planning is performed.
export function createGait(options={}){
  const cfg={
    stride:positive(options.stride??.638,'stride'),period:positive(options.period??.92,'period'),
    duty:finite(options.duty??.677,'duty'),delay:finite(options.delay??.086,'delay'),
    oppositeLag:finite(options.oppositeLag??.5,'oppositeLag'),
    origin:point(options.origin??[0,0,0],'origin'),path:options.path??(d=>[0,d,0]),
    ground:options.ground??(()=>0),limits:{...JOINT_LIMITS,...options.limits},
    headPivot:point(options.headPivot??[0,1.11,2.34],'head pivot'),
    shellPivot:point(options.shellPivot??[0,1.16,1.48],'shell pivot'),
    bob:options.bob??.014,sway:options.sway??.014
  };
  if(cfg.duty<=.5||cfg.duty>=.91)throw new RangeError('duty must be in (.5,.91)');
  const rows=(Array.isArray(options.rows)?options.rows:makeRows(options.rows)).map((r,i)=>prepRow(r,i,cfg));
  const palps=(Array.isArray(options.palps)?options.palps:makePalps(options.palps)).map((o,i)=>prepPalp(o,i,cfg));
  const {origin,path,ground,stride,period,duty,headPivot,shellPivot}=cfg;
  const at=d=>{
    const [x,z,heading]=path(d);
    const px=x+origin[0],pz=z+origin[2];
    return {p:[px,origin[1]+ground(px,pz),pz],heading};
  };
  const anchor=(cycle,lag,home)=>{
    const distance=(cycle+lag+duty*.5)*stride;
    const pose=at(distance),p=add(pose.p,yaw(home,pose.heading));
    p[1]=origin[1]+ground(p[0],p[2])+home[1];
    return {p,heading:pose.heading};
  };
  function sample(seconds,settings={}){
    finite(seconds,'seconds');
    const distance=finite(settings.distance??seconds*stride/period,'distance');
    const turns=distance/stride,tau=TAU*turns;
    const here=at(distance),root=here.p,heading=here.heading;
    const local=world=>yaw(sub(world,root),-heading);
    const body=[cfg.sway*sin(tau-.24),-cfg.bob*cos(2*tau),0];
    const legs=[];
    for(let i=0;i<rows.length;i++)for(const side of [-1,1]){
      const row=rows[i],lag=row.lag+(side>0?cfg.oppositeLag:0);
      const cycle=floor(turns-lag),phase=turns-lag-cycle,stance=phase<duty;
      const home=signed(row.rest,side),fix=anchor(cycle,lag,home);
      let contact=fix.p,orientation=fix.heading,pitch=row.toePitch;
      let u=0;
      if(!stance){
        u=sat((phase-duty)/(1-duty));
        const next=anchor(cycle+1,lag,home),f=q5(u),lift=arc(u);
        orientation=mix(fix.heading,next.heading,f);
        contact=add(lerp(fix.p,next.p,f),yaw([side*row.lateral*lift,row.lift*lift,0],orientation));
        pitch+=lift*(.145+.052*cos(PI*u));
      }
      const foot=local(contact),toe=toeVec(pitch,orientation-heading+side*row.toeSplay,row.toe);
      const hip=add(signed(row.hip,side),body),ankle=sub(foot,toe);
      const knee=solveLeg(hip,ankle,signed(row.pole,side),row.upper,row.lower);
      const A=sub(knee,hip),B=sub(ankle,knee);
      const angles={hipYaw:atan2(A[2],side*A[0]),hipElevation:atan2(A[1],hypot(A[0],A[2])),
        knee:angle(A,B),ankle:angle(B,toe),toePitch:pitch};
      validate(angles,row.limits,'row'+i+' side'+side);
      legs.push({row:i,side,cycle,phase,stance,swing:u,hip,knee,ankle,foot,world:contact,angles,
        lengths:[row.upper,row.lower,row.toe]});
    }
    // Independent siblings: moving the head never moves the first valve.
    // Oral chains inherit only the skull transform; no filament controller.
    const h=settings.headGain??1,v=settings.shellGain??1,b=settings.mouthGain??1;
    const ht=settings.headTime??seconds,mt=settings.mouthTime??seconds;
    const head={pivot:headPivot,rotation:[h*(.021*sin(tau-.51)+.012*sin(1.67*ht)),
      h*.037*sin(1.219*ht+.34),h*.017*sin(tau+.35)]};
    const shell={pivot:shellPivot,rotation:[v*.016*sin(tau-1.15),v*.007*sin(tau*.5-.25),v*.011*cos(tau+.52)]};
    validate({headPitch:head.rotation[0],headYaw:head.rotation[1],headRoll:head.rotation[2],
      shellPitch:shell.rotation[0],shellYaw:shell.rotation[1],shellRoll:shell.rotation[2]},cfg.limits,'cervical');
    const mouth=[];
    for(let i=0;i<palps.length;i++)for(const side of [-1,1]){
      const r=palps[i],phi=mt*TAU*.79-r.phase+(side>0?.51:0);
      const angles={oralYaw:side*(.121+b*(.082*sin(phi+.35)+.043*cos(1.02*mt))),
        oralRoot:.806+b*.231*sin(phi),oralElbow:.57+b*.245*sin(phi-.72),
        oralHook:1.076+b*.294*sin(phi-1.39)};
      // Sparse absolute FK overrides: [left0, right0, left1, right1, ...].
      // Never share an object or gain between adjacent oral joints.
      const override=settings.palpAngles?.[mouth.length];
      if(override)for(const key in angles)if(override[key]!==undefined)angles[key]=override[key];
      validate(angles,r.limits,'palp'+i+' side'+side);
      const joints=[signed(r.base,side)];let pitch=0;
      for(let j=0;j<3;j++){
        pitch+=[angles.oralRoot,angles.oralElbow,angles.oralHook][j];
        joints.push(add(joints[j],toeVec(pitch,angles.oralYaw,r.lengths[j])));
      }
      mouth.push({row:i,side,angles,joints,lengths:r.lengths});
    }
    return {seconds,distance,root,heading,body,legs,mouth,head,shell};
  }
  return {sample,rows,palps,config:cfg};
}

// Optional Three adapter. Supply an existing THREE namespace; no GL context,
// time source or renderer dependencies. Attach rest-space meshes directly to
// .body, .head or .shell; link meshes use +Y from 0..1 and world-unit radii.
export function createWalker(T,options={}){
  const gait=createGait(options);
  const node=(parent,name)=>{const o=new T.Group();o.name=name;if(parent)parent.add(o);return o};
  const group=node(null,'Locomotion'),travel=node(group,'Travel'),body=node(travel,'Weight shift');
  const head=node(body,'Independent skull'),shell=node(body,'First valve');
  const bones=node(travel,'Leg chains'),oral=node(head,'Oral chains');
  const vec=()=>new T.Vector3(),ax=vec(),ay=vec(),az=vec(),u=vec(),v=vec(),pivot=vec(),basis=new T.Matrix4();
  const allDrawables=[];
  const mat=(c,n)=>{const m=new T.MeshStandardMaterial({color:c,roughness:.76});m.name=n;return m};
  const colors=options.colors??[0x657b77,0x91a299,0xd3c4a1,0xb98f77,0x785f59];
  const materials=colors.map((c,i)=>mat(c,['Femur','Tibia','Toe','Palp','Joint'][i]));
  const geometry=new Map();
  function shape(kind,r){
    const key=kind+':'+r;if(geometry.has(key))return geometry.get(key);
    // Proximal ends close under the joint; the final toe tapers to the exact
    // point passed to IK. No shoe sphere pushes the foot through the floor.
    const profile=kind===0?[[0,-.06],[.72,-.01],[1,.25],[.96,.52],[.69,.85],[.47,.99],[0,1.03]]:
      kind===1?[[0,-.035],[.76,.009],[.97,.23],[.85,.56],[.63,.9],[.45,.99],[0,1.025]]:
      [[0,-.025],[.8,0],[.87,.164],[.61,.394],[.33,.71],[.14,.877],[0,1]];
    const g=new T.LatheGeometry(profile.map(([k,y])=>new T.Vector2(k*r,y)),12);
    geometry.set(key,g);return g;
  }
  function part(parent,g,m,name){
    const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=o.castShadow=true;
    parent.add(o);allDrawables.push(o);return o;
  }
  const jointGeo=new T.SphereGeometry(1,12,8);
  function chain(parent,row,side,front,lengths){
    const holder=node(parent,(front?'Palp ':'Leg ')+row+(side>0?' R':' L'));
    const links=[],joints=[];
    for(let i=0;i<3;i++){
      const j=node(holder,['Socket','Flexor','Wrist'][i]),link=node(holder,['Upper','Lower','Tip'][i]);
      links.push(link);joints.push(j);
      if(options.geometry!==false){
        const w=front?[.117,.099,.073][i]:[.089,.058,.036][i];
        const r=min(w,[.37,.34,.324][i]*lengths[i]);
        part(link,shape(i,r),materials[front?3:i],'Articulated section');
        const knob=part(j,jointGeo,materials[front?3:4],'Hinge cap');
        knob.scale.setScalar(min(r*.87,i===2?.044:.083));
      }
    }
    const tip=node(holder,'Contact centre');joints.push(tip);
    return {row,side,holder,links,joints,tip};
  }
  const legs=[],mouth=[];
  for(const [i,r] of gait.rows.entries())for(const s of [-1,1])
    legs.push(chain(bones,i,s,false,[r.upper,r.lower,r.toe]));
  for(const [i,r] of gait.palps.entries())for(const s of [-1,1])
    mouth.push(chain(oral,i,s,true,r.lengths));
  function hinge(target,channel){
    // Pivot-space rotation of a mesh already authored in rest coordinates.
    target.rotation.set(...channel.rotation,'YXZ');
    target.position.fromArray(channel.pivot).sub(pivot.fromArray(channel.pivot).applyQuaternion(target.quaternion));
  }
  function place(rig,points){
    for(let k=0;k<4;k++)rig.joints[k].position.fromArray(points[k]);
    // The bend plane defines roll so custom noncircular legs don't corkscrew.
    const J=rig.joints;
    u.subVectors(J[1].position,J[0].position);v.subVectors(J[2].position,J[1].position);
    ax.crossVectors(u,v).normalize();
    for(let k=0;k<3;k++){
      const obj=rig.links[k];
      obj.position.copy(J[k].position);
      ay.subVectors(J[k+1].position,J[k].position);
      const length=ay.length();ay.multiplyScalar(1/length);
      az.crossVectors(ax,ay);
      if(az.lengthSq()<1e-10)az.crossVectors(u,ay);
      az.normalize();v.crossVectors(ay,az);
      obj.quaternion.setFromRotationMatrix(basis.makeBasis(v,ay,az));
      obj.scale.set(1,length,1);
    }
  }
  function apply(state,settings={}){
    if(settings.inPlace??options.inPlace??false)travel.position.set(0,0,0);
    else travel.position.fromArray(state.root);
    travel.rotation.y=state.heading;
    body.position.fromArray(state.body);hinge(head,state.head);hinge(shell,state.shell);
    for(let i=0;i<legs.length;i++){
      const a=state.legs[i];place(legs[i],[a.hip,a.knee,a.ankle,a.foot]);
    }
    for(let i=0;i<mouth.length;i++)place(mouth[i],state.mouth[i].joints);
    return state;
  }
  const animate=(seconds,settings={})=>apply(gait.sample(seconds,settings),settings);
  const setVisible=flag=>{for(const o of allDrawables)o.visible=!!flag;};
  const dispose=()=>{for(const g of geometry.values())g.dispose();jointGeo.dispose();for(const m of materials)m.dispose();};
  animate(0);
  return {group,travel,body,head,shell,bones,oral,legs,mouth,gait,sample:gait.sample,animate,apply,setVisible,dispose};
}
