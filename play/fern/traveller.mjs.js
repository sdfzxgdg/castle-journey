import {asset137} from '../asset137.js'
import {wingPose92} from './wing-pose92.mjs.js'
import {innerCuff77} from './inner-cuff77.mjs.js'
import {easeHands77} from './hand-pose77.mjs.js'
import {carryTray77,trayWool77} from './tray77.mjs.js'
import {cameraGrip77} from './camera-grip77.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {bellows} from './bellows77.mjs.js'
import {fieldLight} from './light.mjs.js'
import {shell} from './actor.mjs.js'
import {Motions as M,Acting} from './poses.mjs.js'
import {sew,fitGrip,costumeCue} from './phys.mjs.js'
import {mix,sat,ease,life} from './life.mjs.js'
import {solveLegs} from './ground.mjs.js'
const {sin,cos,min,max,abs,PI}=Math
const C=M.size
const V=T.Vector3,Q=T.Quaternion
const get=async path=>{
 const resp=await asset137('assets/fern/'+path)
 if(!resp.ok)throw Error('Missing traveller asset '+path)
 return resp
}
const clips=new Map()
function read(id,time){
 if(!clips.has(id))clips.set(id,M.build(id))
 const c=clips.get(id)
 return M.read(c,(time%c.duration)/c.duration)
}
const newObject=(n,parent)=>{
 const o=new T.Group();o.name=n;parent.add(o);return o
}
function poseJoint(r,to,w=1){
 for(let j=0;j<to.length;j++)r[j]=mix(r[j],to[j],w)
}
function armTo(b,rig,s,point,w,palmFrame=null){
 const k=s<0?'R':'L'
 const inv=rig.keyed.Chest.clone().invert()
 const anchor=new V().setFromMatrixPosition(rig.keyed['Arm'+k]).applyMatrix4(inv)
 const axis=point.clone().applyMatrix4(inv).sub(anchor)
 const upper=new V(s*.060,-.183,.018),lower=new V(s*.036,-.168,.020)
 const a=upper.length(),l=lower.length()+(palmFrame?0:.072),d=max(.095,min(a+l-.001,axis.length()))
 axis.normalize()
 const hint=palmFrame?new V(s*.84,-1,.26):new V(s*.85,-1,-.24)
 hint.addScaledVector(axis,-hint.dot(axis)).normalize()
 const h=(d*d+a*a-l*l)/(2*d)
 const elbow=axis.clone().multiplyScalar(h).addScaledVector(hint,Math.sqrt(max(0,a*a-h*h)))
 const q=new Q().setFromUnitVectors(upper.normalize(),elbow.clone().normalize())
 const r=new Q().setFromUnitVectors(lower.normalize(),axis.multiplyScalar(d).sub(elbow).normalize().applyQuaternion(q.clone().invert()))
 const hand=new Q()
 if(palmFrame)hand.copy(q).multiply(r).invert().multiply(new Q().setFromRotationMatrix(inv)).multiply(palmFrame)
 for(const [key,y] of [['Arm',q],['Elbow',r],['Hand',hand]]){
  const old=b[key+k],q0=new Q().setFromEuler(new T.Euler(...old.slice(0,3)))
  const e=new T.Euler().setFromQuaternion(q0.slerp(y,w))
  poseJoint(old,[e.x,e.y,e.z])
 }
}
export async function dress(avatar,support){
 const art=new Image();art.src='assets/fern/design.png'
 const [model,pattern,data,trim]=await Promise.all([get('wardrobe.glb').then(r=>r.arrayBuffer()),get('sewn.json').then(r=>r.json()),get('wool.bin').then(r=>r.arrayBuffer()),get('travel.bin').then(r=>r.arrayBuffer()),art.decode()])
 const {body,portrait}=await shell(new Uint8Array(model),art,new Uint8Array(trim))
 const base=avatar.root,legacy=avatar.rig,rig=body.userData.rig
 const trayWool=trayWool77(body)
 const {hood,coat,hands,bake}=sew(pattern,new Int8Array(data),portrait,body)
 const inner=innerCuff77(T,body)
 const skin=newObject('風行 72・綠帽小探險家',base);skin.scale.setScalar(C)
 skin.add(body,portrait.head)
 const light=fieldLight(skin,base,rig),box77=bellows(skin,portrait)
 const holdCamera=cameraGrip77(box77.gear)
 const shades=base.children.filter(o=>o.name==='step shade')
 const fore=avatar.fore
 const hideLegacy=()=>{for(const o of base.children)if(o!==skin&&!shades.includes(o))o.visible=false}
 hideLegacy()
 for(const m of fore.children)m.visible=false
 const armLayer=body.children.filter(o=>/^(Lantern sleeve|Shearling)/.test(o.name)||o.children.some(c=>c.name.endsWith('Index')))
 const hem=body.getObjectByName('Rolled hem'),mantle=hem.parent
 const boots=body.children.filter(o=>/^(07 |08 |21 |22 )/.test(o.name))
 const actor=life(),{z}=actor
 const fingertip=body.getObjectByName('R Index')
 const detail={active:false,clip:'idle',hands:false,mode:'',parent:'',boots:[]}
 const springTip=new V()
 let profile,groundY=0,look=0,pitch=0,still=false,inside=false,active=false,carry=null
 let tap='',touch=null,ride=null
 const hint=(name)=>{tap=name;actor.reserve()}
 function reset(rebase=false){
  actor.reset(rebase);box77.reset();active=false;skin.visible=false;tap='';touch=ride=carry=null
 }
 function tick(p){
  if(!active||p.rebase){actor.reset(true);active=true}
  groundY=p.p.y;profile=p.profile;look=p.look;pitch=p.pitch
  if(p.wave===0&&z.action<.01)tap=''
  actor.advance(p.dt,{...p,still,yawRate:Math.max(-1,Math.min(1,(p.rawTurn??p.turn)))})
  z.climb=p.climb||null
  z.vertical=Math.max(-1,Math.min(1,p.upRate/4))
  if(z.climb)z.detail='climb'
 }
 avatar.touch70=(pt,w)=>{touch={pt:pt.clone(),w}}
 const fields=(x,d)=>inside?null:support(x,d,groundY+.32,profile)
 const slope=(a,t)=>a<.25?0:Math.min(1,t)
 function rest(t){return read('idle',t)}
 function debug(camera){
  // Project the keyed wrists and ankles only when the local test harness requests it.
  const uv=k=>{
   const v=new V().setFromMatrixPosition(rig.keyed[k])
   return skin.localToWorld(v).project(camera).toArray()
  }
  const palms89=[]
  if(skin.visible)skin.traverseVisible(o=>{
   if(o.geometry?.attributes.skin77)palms89.push({name:o.name,id:o.id,tips:o.userData.ends77.length,
    finite:o.geometry.attributes.position.array.every(Number.isFinite)})
  })
  const worn=detail.role&&detail.visible?(fore.visible?fore:base).getObjectByName('Overcoat'):null
  return {garment106:skin.visible?{coat:mantle.visible,hem:hem.id,legs:boots.filter(o=>o.visible).map(o=>o.id),scale:skin.scale.toArray()}:
   worn?{coat:worn.visible,hem:worn.id}:null,
   palms89,sleeve89:borrowed?.lower.children.map(o=>[o.name,o.material.id]),world:fore.position.toArray(),camera:camera.position.toArray(),joints:['HandR','HandL','BootR','BootL'].map(uv)}
 }
 // The walking controller is suspended during seated actions. Reuse the
 // fitted actor, including the actual skin shader, cuffs and hand geometry.
 const right=body.getObjectByName('R Palm'),lining=body.getObjectByName('Double knit · wrist lining')
 let borrowed=null
 const ownSkin=right.material
 const heroUpper=body.getObjectByName('Lantern sleeve R'),heroFacing=body.getObjectByName('Shearling R')
 const bindDown=new V(0,-1,0)
 function releaseSleeve(){
  if(!borrowed)return
  borrowed.upper.removeFromParent();borrowed.lower.removeFromParent()
  borrowed=null
 }
 const wrist=new V(),elbow=new V(),shoulder=new V(),sleeveAxis=new V(),rotation=new Q()
 const inverseBind=new T.Matrix4(),weave=new T.Matrix4()
 const restLower=new V(-.036,-.168,.02),restUpper=new V(-.06,-.183,.018)
 const lowerLength=restLower.length(),upperLength=restUpper.length()
 restLower.normalize();restUpper.normalize()
 function setJoint(name,p,r,length=1){
  const joint=rig.keyed[name],palette=rig.palette[rig.index[name]]
  inverseBind.copy(joint).invert().multiply(palette)
  joint.makeRotationFromQuaternion(r).setPosition(p)
  if(length!==1){
   // Only the hidden, upper length of the cloth bridges the seat and eye.
   // Preserve the cross-section and the unscaled hand, cuff and forearm.
   const {x,y,z}=restUpper,k=length-1
   joint.multiply(weave.set(1+k*x*x,k*x*y,k*x*z,0,k*y*x,1+k*y*y,k*y*z,0,k*z*x,k*z*y,1+k*z*z,0,0,0,0,1))
  }
  palette.multiplyMatrices(joint,inverseBind)
 }
 function seatPose(frame,context){
  if(skin.parent!==frame.group)frame.group.add(skin)
  skin.visible=true;portrait.head.visible=false;box77.hide()
  body.userData.release77()
  for(const o of body.children)o.visible=o===right.parent||o.name==='Lantern sleeve R'||o.name==='Shearling R'
  // Keep the geometry by its bind-space bounds, translating the actor
  // with the utensil rather than stretching the arm to reach the table.
  wrist.set(-.235,.49,.032)
  skin.position.copy(frame.wrist).addScaledVector(wrist,-C)
  elbow.copy(wrist).addScaledVector(frame.toward,lowerLength)
  // The seated lens is higher than the child's standing shoulder.
  // Carry the far seam to the right shoulder just beyond the image.
  shoulder.set(.232,-.187,-.094).applyQuaternion(context.camera.quaternion).add(context.camera.position)
  frame.group.worldToLocal(shoulder)
  shoulder.sub(skin.position).divideScalar(C)
  sleeveAxis.subVectors(shoulder,elbow)
  const length=max(upperLength,sleeveAxis.length())
  heroUpper.material.uniforms.sleeveLength89.value=length/upperLength
  shoulder.copy(elbow).addScaledVector(sleeveAxis.normalize(),length)
  setJoint('ArmR',shoulder,rotation.setFromUnitVectors(restUpper,sleeveAxis.negate()),length/upperLength)
  setJoint('ElbowR',elbow,rotation.setFromUnitVectors(restLower,sleeveAxis.copy(frame.toward).negate()))
  setJoint('HandR',wrist,frame.rotation)
  trayWool(0,.88)
  hands({seat89:frame,phase:0,grab:0},false)
  inner()
  // The lining is a single indexed part shared by the two forearms.
  lining.geometry.setDrawRange(0,lining.geometry.index.count/2)
  light(context,true,null,null,z)
  const partner=context.party?.seatArm89?.()
  if(borrowed!==partner?.sleeve89)releaseSleeve()
  if(partner){
   right.material=partner.nearSkin.mesh.material
   heroUpper.visible=heroFacing.visible=false
   if(!borrowed){
    borrowed=partner.sleeve89
    skin.add(borrowed.upper,borrowed.lower)
   }
   const {upper,lower}=borrowed
   upper.position.copy(shoulder);lower.position.copy(elbow)
   // Gather only the seated copies. Keep the cuff and its piping together
   // and shorten the forearm underneath, just as for the breakfast tray.
   const roll=frame.kind==='fork'?.11:0,width=roll?.74:1
   for(const piece of lower.children){
    const fore=piece.geometry===partner.fore.geometry
    piece.scale.set(width,fore?1-roll*1.19/.406:1,width)
    piece.position.y=fore?0:roll
   }
   upper.scale.y=upper.scale.x*length/upperLength
   upper.quaternion.setFromUnitVectors(bindDown,sleeveAxis.subVectors(elbow,shoulder).normalize())
   lower.quaternion.setFromUnitVectors(bindDown,sleeveAxis.subVectors(wrist,elbow).normalize())
  }
  Object.assign(detail,{active:true,visible:true,near:true,role:context.party?.lead||0,clip:frame.kind,
   hands:1,feet:0,parent:frame.group.name,seat89:frame.kind,mode:frame.kind,contact:true,tip:fingertip.getWorldPosition(springTip).toArray()})
  touch=ride=null
 }
 function draw(dt,q,context){
  still=context.still;inside=context.inside
  const cabin=inside&&base.parent?.userData
  const fire=cabin&&cabin.fire89
  if(fire?.prop)fire.prop.visible=fire.group.visible&&fore.visible
  const seatFrame=cabin&&(cabin.scope89?.group?.visible?cabin.scope89:fire?.group?.visible&&fore.visible?fire:cabin.seatFrame89)
  if(seatFrame&&seatFrame.group.visible&&!ride&&!q)return seatPose(seatFrame,context)
  if(detail.seat89){
   releaseSleeve()
   heroUpper.material.uniforms.sleeveLength89.value=1
   detail.seat89=null;right.material=ownSkin
   lining.geometry.setDrawRange(0,Infinity)
   skin.position.set(0,0,0)
  }
  if(!ride)detail.wing92=null
  const fp=fore.visible&&!q&&!ride
  if(ride&&!ride.parent.visible)ride=null
  const seat=ride?.seat,flight=ride?.flight
  const show=!!ride||base.visible||fp
  detail.active=show;detail.tray77=false;skin.visible=show
  if(!show){detail.visible=false;detail.hands=0;touch=null;return}
  const parent=ride?.parent||(fp?fore:base)
  const order=parent.parent?.userData.breakfast77
  actor.reserve(!!(ride||q||order?.carry||touch||z.climb||context.lift77>0||context.through77||context.talent77&&!context.talent77.cancel))
  if(skin.parent!==parent)parent.add(skin)
  if(parent===base)hideLegacy()
  for(const o of fore.children)if(o!==skin)o.visible=false
  const time=z.time,t=ride?.time??time
  const age=z.pull>=0?z.pull:z.latch
  const phase=z.phase,run=z.run*z.weight,action=z.action
  const quiet=rest(t),stride=M.tween(read('walk',phase*.96),read('run',phase*.64),z.run)
  let pose=M.tween(quiet,stride,z.weight)
  // Locomotion reuses foot phase, not face time. Keep gaze and breathing non-periodic.
  pose.face=quiet.face.slice()
  if(q||ride)pose=rest(t)
  const wave=z.mode==='wave',stoop=z.mode==='stoop',readBook=tap==='read',spool=tap==='spool'
  const mood=ride?'auto':action>.14?(wave?'smile':stoop?'soft':'think'):'auto'
  let f=Acting.compose(pose,mood,null,1,0,z.breath*.48)
  const b=f.bones
  const cue=costumeCue('idle',t,hood,.38,f)
  cue.drop=z.down;cue.run=run;cue.lag=z.tail*.18;cue.ripple=z.wind*(.16+.55*run)
  cue.phase=phase*2*PI;cue.sway=z.coat
  cue.lift=z.tail*.47+sin(4*PI*phase-.28)*.15*run
  // Keep the expression alive across stride loops and interruptible stops.
  if(!q&&!ride&&action<.01){
   f.face[2]=Math.min(.95,f.face[2]+run*.39)
   f.face[3]=Math.min(.91,f.face[3]+run*(.52+.114*sin(z.beat*3.1)))
  }
  const swing=still?.22:1
  if(q){
   const duck=legacy.body.rotation.x,r=q.stepPhase
   b.Chest[0]=duck;b.Head[0]=legacy.head.rotation.x
   b.Head[1]=.042*sin(r);cue.stairs=.63
   const carry=q.stride?.active??1
   b.Chest[1]=legacy.body.rotation.y;b.Chest[2]=legacy.body.rotation.z
   b.Head[2]=legacy.head.rotation.z
   b.Pack[0]=-.055-.087*duck+.026*carry*sin(r*2-.76)
   b.Pack[4]=.006*carry*sin(2*r-.76)
   cue.phase=r;cue.sway=.086*carry*sin(r-.32);cue.lift=.036+.074*carry*sin(r*2-.46)
   for(const [i,k] of ['R','L'].entries()){
    const l=legacy.limbs[i]
    for(const [joint,m] of [['Arm',l.shoulder],['Elbow',l.elbow],['Hand',l.hand]])poseJoint(b[joint+k],m.rotation.toArray().slice(0,3))
    b['Arm'+k][2]+=(i?1:-1)*.14
   }
  }else if(ride?.wing){
   wingPose92(b,ride,cue,t,still)
  }else if(ride){
   const u=ride.u
   b.Body[4]=mix(0,(seat?.541:.153)/C-.589,u);b.Body[5]=seat?0:-.109*u/C
   b.Chest[0]=ride.tilt;b.Head[0]=-.77*ride.tilt;b.Head[2]=-(ride.bank||0)*.34
   cue.run=flight?ride.speed:0;cue.drop=flight?max(z.down,u):z.down;cue.fold=u
   for(const s of [-1,1]){
    const k=s>0?'L':'R'
    b['Thigh'+k][0]=-u*(ride.straddle?.76:seat?1.49:.92);b['Thigh'+k][2]=s*u*(ride.straddle?.98:.4)
    b['Shin'+k][0]=u*(ride.straddle?.82:seat?1.16:.94)
    if(ride.straddle){b['Shin'+k][2]=-s*u*.67;b['Boot'+k][1]=s*.16}
    b['Boot'+k][0]=u*.23
   }
  }else{
   const br=z.brake,turn=z.bank,land=z.impact
   b.Chest[0]+=-.122*br+.126*land+.22*z.grade+.085*z.air
   b.Body[1]-=.135*z.trail
   b.Body[3]+=.028*z.shift
   b.Chest[2]-=.225*z.shift;b.Chest[1]+=.114*turn+.158*z.glance
   b.Chest[0]+=.049*abs(z.shift)
   if(!still){
    b.ArmR[2]-=.123*Math.max(0,z.shift)
    b.ArmL[2]+=.123*Math.max(0,-z.shift)
    b.ArmL[0]+=.094*z.bank;b.ArmR[0]-=.094*z.bank
   }
   b.Head[0]+=max(-.21,min(.27,pitch*.45))+.063*br+.13*land
   b.Head[1]+=.67*look+.225*z.glance-.073*z.trail;b.Head[2]+=.106*turn
   b.Pack[1]-=z.swing*.28+.093*z.trail;b.Pack[0]-=br*.18
   b.Pack[4]+=swing*(.013*run*sin(phase*4*PI-.65)-.027*land)
   const glance=sat(z.still-3.4)*(.16*sin(t*1.21)+.05*cos(t*2.53))
   b.Head[1]+=glance;f.face[1]=sat(f.face[1]+glance+look*.16+z.lead*.23)
   f.face[3]+=z.breath*.14*(1+sin(z.beat*4))
   if(Number.isFinite(context.selfiePitch)&&!z.climb){
    b.Head[0]-=max(-.21,min(.27,pitch*.45))+max(-.21,min(.29,context.selfiePitch*.68))
    b.Head[1]-=glance+.67*look+.225*z.glance
    f.face[1]=.5
   }
   if(z.air>.01&&!z.climb){
    for(const s of [-1,1]){
     const k=s===1?'L':'R'
     b['Arm'+k][2]+=s*z.air*.77;b['Arm'+k][0]-=(.55+s*.27)*z.air
     b['Elbow'+k][0]-=.32*z.air
    }
   }
   if(z.climb){
    const u=z.climb.progress,press=ease(u/.17)*(1-ease((u-.65)/.26))
    const reach=press*(1-ease((u-.34)/.41))
    b.Chest[0]+=.51*press+.16*reach
    b.Head[0]-=.39*press;b.Head[1]+=.092*press
    b.Pack[0]+=.21*press
    b.ArmL[2]=.23;b.ArmR[2]=-.23
    cue.lift=.41*press;cue.reach=press;cue.stairs=.67
   }
   if(action>.002&&!z.climb){
    const w=action,sw=sin(9*t)
    b.Chest[0]+=w*(stoop?.63:readBook?.32:wave?.044:.15)
    b.Chest[1]-=.2*w;b.Head[1]+=.14*w
    b.Head[0]+=w*(stoop?.12:wave?.052:readBook?.24:-.083)
    b.Head[2]+=.07*w*(wave?cos(5*t):1)
    poseJoint(b.ArmR,wave?[-1.173,-.04,-.898]:[-1.12+(stoop?.413:.0)+(spool?.19*sw:0),-.12,-.20],w)
    poseJoint(b.ElbowR,wave?[-1.685,.075,.144*sw-.049]:[-.48+(spool?.18*cos(9*t):0),.07,.14],w)
    poseJoint(b.HandR,wave?[-.111+.559*sw,.425,-.029-.206*sw]:[-.15,.17,.02],w)
    poseJoint(b.ArmL,[-.24,.14,.29+(stoop?.35:0)],w)
    cue.reach=w
    if(wave){
     cue.hello77=w
     // The shoulder rolls forward before the forearm clears the brim.
     if(!fp){b.ArmR[3]-=.028*w;b.ArmR[4]+=.012*w;b.ArmR[5]+=.048*w}
    }
   }
   if(z.blend>.001){
    const keep=[b.Chest.slice(),b.Head.slice()]
    const pull=costumeCue('stop',age,hood,.3,f)
    if(z.pull<0)for(const [i,joint] of [b.Chest,b.Head].entries())
     for(let j=0;j<3;j++)joint[j]=mix(keep[i][j],joint[j],z.blend)
    Object.assign(cue,{end:age,pull:true,grab:pull.grab*z.blend,settle:pull.settle*z.blend,drop:z.down,interrupt:z.blend})
   }
  }
  if(!ride)solveLegs(f,z,base,context.localFloor||fields,q,shades,groundY,still)
  const bow=cue.grab||0
  if(!ride&&!q){
   const clothTime=z.pull>=0?2.46+age:z.fall>=0?.48+z.fall:run>.08?1.8138+.64*phase:0
   cue.drape69=bake({id:'trail',time:clothTime,drop:z.down},!still,true)
  }
  // Per-frame motion is shared by every layer. Keep each point's phase,
  // wind, skirt clearance and contact solver at the original cadence.
  const side=z.coat,stepX=run*.023*sin(phase*PI*2+1.3),stepY=.029*run*cos(2*PI*phase+.7)
  const stepZ=z.brake*.063-.012*run,flap=4*PI*phase,wind=.012*z.wind
  cue.sim={add(p,a,v,{wind:h,c,u}){
   const motion=h*swing*(ride||q?.25:1)
   p.x+=motion*(-.079*side+wind*sin(3.4*t+u*3)+stepX)
   p.z+=motion*(stepZ+.017*run*sin(flap+u)+.033*side*u)
   p.y+=motion*(.023*abs(side)*u+stepY*u+.023*z.impact)
   if(ride){p.y+=h*.165*ride.u;p.z+=h*.14*ride.u*max(0,c)}
  }}
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const a=b['Silk'+(s>0?'L':'R')+j]
   a[1]+=(z.swing*.33+sin(t*5.1-j*.89+s*.3)*.14*z.wind)*swing
   a[2]+=swing*(.09*z.tail+.079*sin(t*5.4-j*.81+s)*z.wind)
  }
  const hand=fp&&fore.visible
  if(hand&&!bow){
   for(const [i,k] of ['R','L'].entries()){
    const d=fore.children[i]
    for(const [n,m] of [['Arm',d],['Elbow',d.children[0]],['Hand',d.children[0].children[0]]])poseJoint(b[n+k],m.rotation.toArray().slice(0,3))
   }
   easeHands77(b,z,context.party?.lead||0,t,still,touch)
  }
  rig.pose(f)
  if(hand&&context.wellTouch>0&&!bow&&!q&&!ride&&!context.party?.lead){
   // Meet the sensory fan below eye level with the existing two-bone
   // reach. Follow only small changes in gaze, never pull the camera.
   const w=context.wellTouch,glance=max(-.32,min(.44,pitch))
   armTo(b,rig,-1,new V(-.096,.968-.24*glance,.302).divideScalar(C),w)
   rig.pose(f)
  }
  if(cue.pull)fitGrip(T,rig,f,cue,hood)
  if(cue.hello77&&!hand&&!ride&&!q&&!bow){
   // Keep the greeting clear of the hood. The wrist leads, the open palm
   // follows, and the shoulder catches a smaller part of the movement.
   const k=sin(9*t-.19),a=.333*k-.138
   const y=new V(-sin(a),-cos(a),-.058).normalize(),x=new V(.144,-.098,1)
   x.addScaledVector(y,-x.dot(y)).normalize()
   const facing=new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,new V().crossVectors(x,y)))
   const w=ease((cue.hello77-.118)/.882)
   armTo(b,rig,-1,new V(-.361+.028*sin(9*t+.41),1.029+.011*cos(9*t),.284+.022*k),w,facing)
   rig.pose(f)
  }
  if(ride){
   if(!ride.wing||!globalThis.__sailFinish)detail.wing92=null
   for(const [i,l] of ride.limbs.entries()){
    const target=ride.parent.worldToLocal(l.hand.getWorldPosition(new V())).divideScalar(C)
    if(ride.grip89){
     // Both wrists face over the same crossbar, index fingers inboard.
     const palm=new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(
      new V(0,l.s,0),new V(0,0,-1),new V(-l.s,0,0)))
     armTo(b,rig,l.s,target,ride.u,palm)
     cue.yoke89=true
    }else armTo(b,rig,l.s,target,ride.u)
   }
   rig.pose(f)
   if(ride.wing&&globalThis.__sailFinish){
    detail.wing92=ride.limbs.map(l=>{
     const n=l.s<0?'R':'L'
     const actual=new V().setFromMatrixPosition(rig.keyed['Hand'+n]).multiplyScalar(C)
     const boot=new V().setFromMatrixPosition(rig.keyed['Boot'+n]).multiplyScalar(C)
     return {side:l.s,miss:actual.distanceTo(l.hand.position),boot:boot.toArray(),load:ride.float}
    })
   }
  }
  if(z.climb&&!q&&!ride){
   const {progress:u,lip}=z.climb
   const press=ease(u/.161)*(1-ease((u-.636)/.263))
   const a=base.rotation.y,right=new V(cos(a),0,-sin(a))
   const target=new V(lip.x,lip.y+.037,lip.z).sub(base.position)
   for(const sign of [-1,1]){
    const wrist=target.clone().addScaledVector(right,sign*.155)
    wrist.applyAxisAngle(new V(0,1,0),-a).divideScalar(C)
    armTo(b,rig,sign,wrist,press)
   }
   rig.pose(f)
  }
  if(touch&&!ride&&!q&&!fp){
   skin.updateWorldMatrix(true,false)
   armTo(b,rig,-1,skin.worldToLocal(touch.pt),touch.w);rig.pose(f)
  }
  const breakfast=!!(order?.carry&&!q&&!ride&&!z.climb&&!context.through77&&!(context.lift77>0))
  if(breakfast){
   // Downward free-arm views tuck the shoulders behind the eye to keep
   // the sleeve socket out of sight. Keep the tray ahead of the chest.
   if(hand)fore.position.lerp(base.position,.78)
   carryTray77(order,parent,rig,b,!!context.party?.lead,hand,pitch,still,z)
   rig.pose(f);cue.tray77=true;cue.grab=0;cue.reach=0
  }
  detail.tray77=breakfast
  if(context.party?.lead){
   box77.hide();skin.visible=false
   const near=hand||ride?.eye
   const live=context.party.attach(parent,b,z,q,ride,near,t,touch,springTip,breakfast,context.talent77,dt,pitch,still,context.camera)
   light(context,near,q,ride,z)
   Object.assign(detail,{version:77,role:context.party.lead,turn:z.glance,banking:z.shift,yaw:base.rotation.y,mode:tap||z.mode,
    clip:ride?seat?'row':'ride':q?q.descending?'down':'up':z.detail,drop:0,grip:bow,
    hands:live.arms.length,feet:live.legs.filter(l=>l.leg.visible).length,near:!!near,phase,pace:z.pace,bank:z.bank,action,contact:!!touch,
    parent:parent.name,visible:live.root.visible,tip:springTip.toArray(),boots:live.legs.map(l=>l.foot.getWorldPosition(new V()).toArray())})
   touch=null;ride=null
   return
  }
  const raised77=!ride&&!q&&!z.climb?(context.lift77||0):0
  cue.raised77=raised77
  box77.update(rig,t,dt,z,raised77,still,!!(hand||ride?.eye),!!(q||ride||z.climb),!!context.through77)
  holdCamera(b,rig,cue,raised77,context.clickAge77)
  if(raised77>0)rig.pose(f)
  body.userData.release77()
  const rolled=cue.pull?ease((cue.end-1.183)/.29)*(1-ease((cue.end-3.423)/.218))*(cue.interrupt??1):0
  // Looking down raises the forearms. Let the thick cuffs settle toward
  // the elbows, without moving the fingers, changing joint lengths or
  // replacing the lined, full-size sleeves in third person.
  const gather=hand&&!bow?.54*ease((pitch-.28)/.65):0
  const cuff=breakfast?1:ride?.eye ? .94 : max(rolled,gather)
  trayWool(max((cue.camera77||0)*.853,cuff),max((cue.camera77||0),ease((cue.hello77||0)*1.27),cuff))
  if(!hand)body.userData.fit(cue)
  hands(cue,false)
  inner()
  const near=hand||ride?.eye
  // The hem follows the very same knee guards and stride as in the chase
  // view. Keep the head and pack out of the eye and the camera lens clear.
  // At a level gaze skip the cloth solve while it is below the frustum.
  const wear=hand&&pitch>.45&&!context.through77&&!breakfast
  if(!hand||wear)coat(f,cue,false,wear?fore:null,context.camera)
  for(const o of body.children)o.visible=!near||armLayer.includes(o)||hand&&boots.includes(o)||wear&&o===mantle
  portrait.head.visible=!near
  skin.position.set(0,0,0)

  light(context,near,q,ride,z)
  if(!near){
   portrait.pose(rig.keyed.Head,f,mood,1,false,0)
   if(raised77>.54){
    const eye=ease((raised77-.54)/.45)
    const {lids,gaze}=portrait.U
    lids.value.y=max(lids.value.y,.976*eye)
    gaze.value.multiplyScalar(1-.94*eye)
   }
   hood.update(rig,false,cue)
  }
  if(fingertip)fingertip.getWorldPosition(springTip)
  Object.assign(detail,{version:77,role:0,camera77:box77.read(),turn:z.glance,banking:z.shift,yaw:base.rotation.y,mode:tap||z.mode,clip:ride?seat?'row':'ride':q?q.descending?'down':'up':z.detail,drop:cue.drop,grip:bow,holdDown:z.keepDown,hoodPush77:cue.brim77??null,
   hands:armLayer.length,feet:boots.filter(o=>o.visible).length,near:!!near,phase,pace:z.pace,bank:z.bank,action,contact:!!touch,
   parent:parent.name,visible:skin.visible,tip:springTip.toArray(),boots:['L','R'].map(k=>new V().setFromMatrixPosition(rig.keyed['Boot'+k]).toArray())})
  touch=null;ride=null
 }
 function vehicle(v){ride=v;v.legacy.visible=false}
 return {reset,tick,draw,debug,hint,vehicle,toggle:actor.toggle,read:()=>({...detail}),tip:springTip,z}
}
