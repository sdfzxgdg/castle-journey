// Fixed-step presentation driven by accepted position, independent of frame rate.
// The solver reads contacts and never modifies the physical stance or the castle.
import {craft} from './wayfarer.mjs.js'
const {sin,cos,PI,atan2,acos,abs,min,max,hypot,exp,sqrt}=Math
const tau=2*PI,L=.414,ankle=.083
const clamp=(x,a,b)=>min(b,max(a,x)),sat=x=>clamp(x,0,1),blend=(x,y,t)=>x+(y-x)*t
const angle=x=>atan2(sin(x),cos(x)),smooth=x=>sat(x)**2*(3-2*sat(x))
export function walker(T,scene,support){
 const link={}
 const rig=craft(T,scene),{root,pelvis,body,head,bag,eyes,limbs,scarf,hat}=rig
 // Eye-level sleeves share the actual gloves, grip targets, fabric and light.
 // World-space geometry is depth-tested; there is no screen overlay or second camera.
 const fore=new T.Group();fore.name='旅人・近身';fore.visible=false;scene.add(fore)
 const grips=limbs.map(({s,shoulder})=>{
  const sleeve=shoulder.clone(),elbow=sleeve.children[0],hand=elbow.children[0]
  sleeve.traverse(o=>{o.castShadow=false;o.receiveShadow=true})
  fore.add(sleeve)
  return {s,sleeve,elbow,hand}
 })
 let active=false,px=0,pz=0,py=0,lastSole=0,heading=0,phase=0,pace=0,weight=0,lean=0,turn=0
 let jump=0,impact=0,air=false,clock=0,nod=0,stepUp=0,gesture=0,action=0
 // Opacity fades with ankle clearance. Local soles follow the contact normal.
 const soft=new T.PlaneGeometry(.26,.42)
 soft.rotateX(-Math.PI/2)
 const soleShade=limbs.map(()=>{
  const mat=new T.ShaderMaterial({
   uniforms:{opacity:{value:.38}},transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
   vertexShader:'varying vec2 q; void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 q; uniform float opacity; void main(){float k=1.-smoothstep(.1,1.,dot(q,q));gl_FragColor=vec4(.103,.074,.047,k*opacity);}'})
  const m=new T.Mesh(soft,mat);m.name='step shade';root.add(m);return m
 })
 // One edge per actual heel strike, read by the audio clock after all
 // fixed steps. Rebase/idle and airborne strides must be silent.
 const soleEvent={n:0,side:0,v:0,impact:false}
 const feet=limbs.map(()=>({y:0,z:0,tilt:0,floor:0,contact:false}))
 function reset(rebase=false){
  link.reset?.(rebase);active=false;root.visible=false;fore.visible=false
  pace=weight=phase=lean=turn=impact=jump=gesture=action=stepUp=nod=0;air=false
  for(let f of feet)Object.assign(f,{y:0,z:0,tilt:0,floor:0,contact:false})
 }
 function step(v,dt,yaw,pitch,wave,mode='wave',first=false,subject=null){
  if(v.stage!=='foot'||!v.foot){if(active)reset(true);return}
  const p=v.foot
  if(!active||v.footRebase||hypot(p.x-px,p.z-pz)>1.4||abs(py-p.y)>1){
   reset(true);active=true;heading=yaw;px=p.x;pz=p.z;py=p.y
  }
  clock+=dt
  const dx=p.x-px,dz=p.z-pz,dy=p.y-py,ds=hypot(dx,dz),speed=min(6,ds/dt)
  const ease=k=>1-exp(-k*dt)
  const airborne=!!v.footAirborne
  const lift=airborne?max(0,v.eye.y-1.585-p.y):0
  if(air&&!airborne)impact=1
  jump=blend(jump,airborne?1:0,ease(19))
  impact*=exp(-10*dt)
  // Looking at the front of a waving traveller must never spin the body.
  // A local interaction owns one fixed subject, not the live viewing angle.
  const face=v.footClimb?.yaw??(first?yaw:ds>.0001?atan2(dx,dz):wave>.74&&Number.isFinite(subject)?subject:heading)
  const diff=angle(face-heading)
  const delta=clamp(diff*ease(airborne?7:18),-dt*11,dt*11)
  heading=angle(heading+delta)
  turn=blend(turn,clamp(delta/dt/9,-1,1),ease(12))
  const acc=(speed-pace)
  lean=blend(lean,clamp(acc*.22,-.143,.125),ease(10))
  pace=blend(pace,speed,ease(16))
  weight=blend(weight,smooth(speed/.98),ease(speed>.2?21:17))
  if(weight<.001)weight=0
  const run=smooth((pace-1.63)/3.36),cycle=1.21+run*1.06
  if(!airborne)phase=(phase+ds/cycle)%1
  const striding=weight*(1-jump),swing=sin(tau*phase),breath=sin(clock*2.67)
  const heel=blend(.585,.35,run)
  const grade=ds>.001&&!airborne?clamp(dy/ds,-.48,.48):0
  stepUp=blend(stepUp,grade,ease(8))
  const bob=.5-.5*cos(phase*tau*2)
  let waist=.885-striding*(.059-.033*bob)+.023*run*striding*bob-.085*impact-.055*jump+.003*breath
  const C=cos(heading),S=sin(heading)
  function floor(x,z){
   const sample=v.localFloor?v.localFloor(p.x+x*C+z*S,p.z-x*S+z*C):v.s.profile==='inn'?null:support(p.x+x*C+z*S,p.z-x*S+z*C,p.y+.32,v.s.profile)
   return sample&&sample.water==null&&Number.isFinite(sample.y)&&abs(sample.y-p.y)<.34?sample.y-p.y:0
  }
  for(let i=0;i<2;i++){
   const {s}=limbs[i],f=feet[i],u=(phase+i*.5)%1
   const free=sat((u-heel)/(1-heel)),d=cycle*heel
   let z=d*(u<heel?.5-u/heel:smooth(free)-.5)*striding
   const toe=sin(PI*free),h=toe*(.112+run*.17)*striding
   z+=jump*(s===1?.285:-.184)
   const x=s*.089,sole=floor(x,z),tip=floor(x,z+.135),back=floor(x,z-.06)
   const slope=clamp(-atan2(tip-back,.195),-.49,.49)
   const floorTarget=max(sole,tip+.135*sin(slope),back-.06*sin(slope))
   f.floor=free===0?floorTarget:blend(f.floor,floorTarget,ease(36))
   f.tilt=blend(f.tilt,slope*(1-jump)+toe*(.5-free)*1.47*striding+jump*(s>0?.12:.66),ease(26))
   const grounded=free===0&&!airborne
   if((air&&!airborne&&i===0)||(!link.z&&!air&&grounded&&!f.contact&&ds>.00025)){
    soleEvent.n++;soleEvent.side=s;soleEvent.v=pace;soleEvent.impact=air
   }
   f.z=z;f.contact=grounded
   f.y=ankle+(1-jump)*max(f.floor,sole-.011)+h+jump*(s===1?.175:.079)
   f.y+=max(0,.135*sin(f.tilt)+tip-f.floor,back-f.floor-.06*sin(f.tilt))*(1-jump)
   const m=soleShade[i],groundAtHeel=floor(x,z+.04)
   m.position.set(x,groundAtHeel+.014-lift,z+.04)
   m.rotation.set(slope,0,clamp(atan2(floor(x+.085,z)-floor(x-.085,z),.17),-.46,.46))
   m.material.uniforms.opacity.value=.435*sat(1-(lift+f.y-ankle-sole)*3.7)
   m.visible=m.material.uniforms.opacity.value>.01
   waist=min(waist,f.y+sqrt(max(.12,(2*L-.002)**2-z*z)))
  }
  // Feet stay planted while the hip moves behind the heels. Reverse the
  // offset in the two-bone solve, so the knee bend does not drag a boot.
  const stoop=mode==='stoop'?action*(1-striding)*(1-jump):0,backShift=stoop*.112
  waist=max(.586,waist-.239*stoop)
  root.position.set(p.x,p.y+lift,p.z);root.rotation.y=heading
  pelvis.position.set(-.018*swing*striding,waist,-backShift)
  body.rotation.set(.043+.19*run*weight+lean+.092*jump+.15*impact+.21*stepUp+.83*stoop,
    -.138*striding*cos(phase*tau)-turn*.17,-turn*.093*weight+.029*swing*striding,'YXZ')
  bag.rotation.x=-.032+.053*bob*striding-.18*lean+.11*stoop
  bag.position.y=.226+.015*striding*sin(phase*tau*2-.65)+.004*breath
  const glance=angle(yaw-heading)
  nod=blend(nod,clamp(glance,-.63,.63)*smooth((2.65-abs(glance))/.8),ease(7))
  head.rotation.set(clamp(pitch*.31,-.23,.32)-body.rotation.x*.73+.017*breath+.42*stoop,nod-body.rotation.y*.68,turn*.056,'YXZ')
  hat.rotation.x=-.049+.016*striding*bob
  eyes.scale.y=1-.94*max(0,1-abs(clock%3.81-.12)*14)
  eyes.position.x=.00114*sin(clock*2.4)+.00154*nod
  const reaching=mode==='reach'||mode==='stoop'
  if(wave>0)gesture=blend(gesture,min(1,wave*2.6,(2.25-wave)*4),ease(19))
  else gesture*=exp(-14*dt)
  action=blend(action,gesture*(1-jump),ease(20))
  for(let i=0;i<2;i++){
   const {s,hip,shin,boot,shoulder,elbow,hand}=limbs[i],f=feet[i]
   const down=waist-f.y,ankleZ=f.z+backShift,half=acos(clamp(hypot(down,ankleZ)/(2*L),.05,.99998))
   hip.rotation.x=-atan2(ankleZ,down)-half
   shin.rotation.x=2*half
   boot.rotation.x=f.tilt-hip.rotation.x-shin.rotation.x
   const greet=s<0?action:0
   shoulder.rotation.z=s*(.131+.048*striding+.46*jump+greet*(reaching?.086:.49))
   const drive=f.z*1.55*weight
   shoulder.rotation.x=blend(.058+drive+run*.29*weight+s*.52*jump-.09*turn,reaching?-1.17+.26*stoop:-1.59,greet)-.56*stoop*(s>0?1:0)
   elbow.rotation.x=blend(-.22-.92*run*weight-.11*weight-.43*jump,reaching?-.32:-1.31,greet)
   elbow.rotation.z=greet*(reaching?.16:.24*sin(clock*9))
   hand.rotation.x=-.075-.12*jump+greet*.15*sin(clock*11)
   hand.rotation.y=-s*.15*weight+greet*(reaching?.18:-1.31)
   hand.morphTargetInfluences[0]=blend(.29+.33*run*weight+.07*jump+.052*sin(clock*2+s),reaching?.48:.009,greet)
  }
  for(let i=0;i<scarf.length;i++){
   const f=scarf[i],wind=sin(clock*(4.7+2*weight)-i*.97)
   f.rotation.x=i===0?.637+.572*weight+.088*wind+.169*jump:-.041+.143*wind
   f.rotation.z=i===0?-.746+.083*wind:.091+.112*cos(clock*5-i*.92)+turn*.2
  }
  rig.fit()
  const was=link.z?.phase
  const upRate=(p.y+lift-lastSole)/dt
  lastSole=p.y+lift
  link.tick?.({p,dt,speed:pace,ds,grade,turn,climb:v.footClimb,upRate,rawTurn:delta/dt/9,air:jump,impact,action,mode,wave,look:nod,pitch,profile:v.s.profile,rebase:!!v.footRebase})
  // Keep sounds tied to the active rig even when two draw frames are skipped.
  if(was!=null&&!v.footRebase&&!air&&!airborne&&ds>.00025&&ds<.55){
   const step=link.z.phase
   if(step<was||was<.5&&step>=.5){
    soleEvent.n++;soleEvent.side=step<was?1:-1;soleEvent.v=pace;soleEvent.impact=false
   }
  }
  px=p.x;pz=p.z;py=p.y;air=airborne
 }
 function sleeves(visible,camera,az,el,mode,still){
  fore.visible=Boolean(visible&&active)
  if(!fore.visible)return
  // Maintain the shoulder baseline through uphill/downhill looks. A reaching
  // elbow follows the gaze. While still, the hands hang below the sightline.
  const run=smooth((pace-1.23)/3.59),lift=(still?.46:1)*run*weight,low=sat(el*1.49)
  fore.position.copy(root.position);fore.rotation.y=az
  // The shoulder joint stays behind the eye when looking down. The cuff
  // and the thumb may swing into frame without exposing the sleeve socket.
  fore.position.x-=.204*low*sin(az);fore.position.z-=.204*low*cos(az)
  for(const {s,sleeve,elbow,hand} of grips){
   const swing=s*cos(tau*phase-.68)*weight*(still?.26:1)
   const reach=s<0?action:0,greet=mode==='wave',effort=max(jump,lift)
   const arc=.42+.157*effort+.093*low+.33*swing*(.71+.29*run)
   const x=s*(.207-.011*low-.036*reach)*clamp(camera.aspect*.83,.83,1)
   sleeve.position.set(x,-.242-.012*swing,-.047)
   sleeve.rotation.set(-blend(arc,greet?.96:1.22-el*.67,reach),s*.016,s*(.121+.093*effort+.028*reach))
   elbow.rotation.set(-blend(.877+.24*weight+.12*low+.37*lift,greet?1.26:.394,reach),-.084*s,-s*(.105+.14*effort+reach*(greet?.055+.16*sin(clock*7):.19)))
   hand.rotation.set(.024+.15*swing+.055*jump,blend(s*.52,greet?-1.37:.58,reach),.068*reach*sin(clock*9))
   hand.morphTargetInfluences[0]=limbs[s>0?1:0].hand.morphTargetInfluences[0]
  }
 }
 const state=()=>({heading,pace,phase,air,impact,action,jump,feet:feet.map(({contact,z,y,tilt})=>({contact,z,y,tilt})),waist:pelvis.position.y,lift:root.position.y-py})
 reset()
 return {link,rig,root,step,reset,state,sleeves,fore,soleEvent}
}
