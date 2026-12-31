import {Motions as M} from './poses.mjs.js'
import {mix,ease,sat} from './life.mjs.js'
const {abs,min,max,sin,cos,atan2,sqrt,PI}=Math
const S=M.size
const remap=(u,a,b)=>u<a?u*b/a:b+(u-a)*(1-b)/(1-a)
// Sample the same accepted walk surface as the controller. Torso settles over
// both supporting boots. Swing toes may clear a riser, never drive the player.
export function solveLegs(frame,z,base,terrain,crossing,shades,groundY,still){
 const b=frame.bones,body=b.Body,C=cos(base.rotation.y),A=sin(base.rotation.y),feet=[]
 const score=crossing?.stride
 if(score){
  // Separate the lateral weight shift from the planted world target. A
  // recycled idle bone rotation would swing the support foot under load.
  body.fill(0);body[3]=score.sway/S;body[4]=-.026-score.dip/S
 }
 const sample=(x,d)=>{
  if(!terrain||crossing||z.air>.15)return 0
  const p=terrain(base.position.x+(x*C+d*A)*S,base.position.z+(d*C-x*A)*S)
  return p&&p.water==null&&abs(p.y-groundY)<.32?(p.y-groundY)/S:0
 }
 const moving=z.weight*(1-z.air),duck=z.mode==='stoop'?z.action*(1-moving):0
 const h0=.589+body[4],hipYaw=body[1]
 let hip=h0-.13*duck-.056*z.impact-.045*abs(z.brake)-.022*abs(z.shift)
 for(const [i,s] of [-1,1].entries()){
  const u=(z.phase+(i===0?.5:0))%1,support=mix(.54,.21,z.run)
  const w=M.step(remap(u,support,.596),false,false),r=M.step(remap(u,support,.346),true,false)
  const stride=mix(w.z*1.63,r.z*1.07,z.run)*moving
  let f=mix(.013*s,stride,moving)+s*z.air*.106
  let lift=mix(w.lift,r.lift,z.run)*moving+z.air*(s>0?.13:.068)
  let tilt=mix(w.angle,r.angle,z.run)*moving+.33*z.air
  const brake=max(0,z.brake)
  f+=s*(.103*brake+.039*abs(z.bank)*(1-moving))
  if(!crossing&&z.climb){
   const u=z.climb.progress,plant=ease((u-(s>0?.13:.33))/.26)*(1-ease((u-(s>0?.49:.695))/.265))
   lift=.236*plant+.028*sin(PI*u);f=.231*plant-.041*(1-plant)
   tilt=(1-plant)*.52*sin(PI*u)
  }else if(!crossing&&z.air>.025){
   const take=sat((z.vertical+1)*.5)
   f+=s*z.air*(.029+.045*take);lift+=z.air*(.032+.044*(1-abs(z.vertical)))
   tilt-=z.air*(s>0?.22:.08)*(1-take)
  }
  if(crossing){
   const q=crossing,boot=q.boots?.[i]
   f=boot?((boot.x-q.x)*A+(boot.z-q.z)*C)/S:s*.144*cos(q.stepPhase)*sin(PI*q.progress)
   lift=boot?(boot.y-q.y)/S:.116*max(0,s*sin(q.stepPhase))*sin(PI*q.progress)
   tilt=score?score.angles[i]:.17*max(0,s*sin(q.stepPhase))
  }
  if(!score)f=max(-.34,min(.34,f))
  let x=s*.094,toeYaw=0
  if(score){
   const target=score.boots[i]
   x+=((target.x-crossing.x)*C-(target.z-crossing.z)*A)/S
  }
  const anchor=z.plants[i],carrier=base.rotation.y
  if(!crossing&&z.air<.045){
   const pivot=(z.stepArc+(s>0?.5:0))%1,twist=z.turnSize
   lift+=.055*twist*Math.max(0,sin(pivot*2*PI))**2
   f+=.064*twist*cos(2*pivot*PI)
   const release=sin(PI*sat((u-support)/(1-support)))
   x+=moving*(.037*z.trail+.044*s*abs(z.trail))*release
   // A loaded turn pivots around the ball of the planted boot. Cap the
   // correction if travel reverses while a foot is still loaded.
   const canLock=moving>.86&&z.pace>.92&&z.impact<.07&&Math.abs(z.brake)<.53
   const ball=.11314*cos(tilt)-.09264*sin(tilt)
   if(canLock&&u<support){
     const next=!anchor.live||u<anchor.u
     const slow=z.run<.18
     const since=anchor.began==null?0:z.time-anchor.began
     // A short second step carries a tight walking pivot. The two support
     // intervals are separated by an actual heel lift, even at a low frame rate.
     const replant=anchor.willStep&&since>.108
     const P=base.position
     if(next||replant){
       anchor.peel=0;anchor.began=undefined;anchor.willStep=undefined
       anchor.x=P.x+S*(x*C+(f+ball)*A);anchor.z=P.z+S*((f+ball)*C-x*A)
       anchor.yaw=carrier
     }
     const a=(anchor.x-P.x)/S,d=(anchor.z-P.z)/S
     const twist=Math.atan2(sin(anchor.yaw-carrier),cos(anchor.yaw-carrier))
     toeYaw=max(-.82,min(.82,twist))
     const deltaX=a*C-d*A-ball*sin(toeYaw)-x,deltaZ=d*C+a*A-ball*cos(toeYaw)-f
     // Release the inside heel before its ankle crosses the loaded knee. Keep
     // the toe stationary during the load, then swing it round at shoe height.
     // Turning far enough to require a new step must not stretch a femur.
     const side=s*deltaX,stress=max(-side/.056,side/.131,abs(deltaZ)/.142,abs(twist)/.83)
     if(stress>.72&&anchor.began==null)anchor.began=z.time
     if(anchor.began!=null){
       const t=z.time-anchor.began
       const force=.1+.19*ease((stress-.72)/.65)
       anchor.peel=max(anchor.peel,force,ease(t/.059))
     }
     const exit=anchor.peel,age=anchor.began==null?0:z.time-anchor.began
     const gain=min(1,1/max(.00001,stress))*(1-ease(age/.108))
     anchor.dx=gain*deltaX;anchor.df=gain*deltaZ
     anchor.angle=toeYaw*(1-ease(age/.158));anchor.live=true;anchor.u=u
     x+=anchor.dx;f+=anchor.df;toeYaw=anchor.angle
     if(anchor.peel&&anchor.willStep==null)anchor.willStep=slow&&u<support-.248
     const pulse=anchor.willStep?1-ease((age-.052)/.06):1
     const swing=exit*pulse
     lift+=(slow?.029:.061)*swing;tilt+=.136*swing
   }else{
     anchor.live=false
     if(canLock&&u>=support&&anchor.dx!=null){
       const w=1-ease((u-support)/.215)
       x+=anchor.dx*w;f+=anchor.df*w;toeYaw=(anchor.angle||0)*w
       lift+=(z.run<.18?.029:.061)*anchor.peel*w;tilt+=.136*anchor.peel*w
     }else{anchor.dx=undefined;anchor.peel=0}
   }
  }else{anchor.live=false;anchor.dx=undefined;anchor.peel=0}
  anchor.clearance=lift*S
  const mid=sample(x,f),toe=sample(x,f+.111),heel=sample(x,f-.066)
  const bank=max(-.46,min(.46,-atan2(toe-heel,.177)))
  tilt+=bank*(1-sat(8*lift))
  // The sole is tilted in local boot coordinates. On flat land the lift
  // calculation already includes its rocker. Never add the roll twice.
  const ground=max(mid,heel-.066*sin(tilt),toe+.111*sin(tilt))-max(0,-.066*sin(tilt),.111*sin(tilt))
  const floor=M.footRise(tilt,false)+ground,H=floor+lift
  const [xx,,zz]=M.ry([x-body[3],0,f-body[5]],-hipYaw)
  hip=min(hip,H+sqrt(max(.008,.489**2-zz*zz-(xx-s*.071)**2)))
  feet.push({k:s>0?'L':'R',s,zz,side:xx-s*.094,H,tilt,toeYaw,floor})
  const m=shades[i]
  m.position.set(x*S,(mid+.008)*S,f*S)
  m.rotation.x=bank
  m.visible=!crossing&&lift<.18&&z.air<.25
  m.material.uniforms.opacity.value=.47*sat(1-6*lift-2*z.air)
 }
 body[4]=max(score?.213:.31,hip)-.589
 for(const {s,k,H,zz,side,tilt,toeYaw,floor} of feet){
  // When the heel folds very high, the knee must still be able to reach
  // laterally. Limit the free swing, never the height of a loaded sole.
  const dx=s*.023+side,leanLimit=.56
  const minL=max(0,(abs(dx)-Math.sign(dx)*s*.023*cos(leanLimit))/sin(leanLimit))
  const need=sqrt(max(.093**2,.496*minL-zz*zz-dx*dx+.023**2))
  const h=body[4]+.589-H,space=H-floor
  const reserve=need-h
  const lower=score?0:min(max(0,space),.5*(reserve+sqrt(reserve*reserve+.00036)))
  const angles=M.legFrame(s,max(.093,h+lower),zz,side,tilt,toeYaw-hipYaw)
  for(const [i,n] of ['Thigh','Shin','Boot'].entries()){
   const q=b[n+k];q.fill(0);q.splice(0,angles[i].length,...angles[i])
  }
 }
}
