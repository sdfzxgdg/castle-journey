// A short layer over the final playable skeleton. No root, camera, walking
// state, authored clip, carry rack or NPC pose is written by these cues.
import * as T from '../vendor/three.module.min.js'
import {v,sin,PI,max,min,ease,mix} from './gifts77-kit.mjs.js'

const end=[0,2.36,2.64,2.32,2.88,2.44,6.4,2.79,2.14,3.1,2.68]
const focus=[0,.84,.77,1.43,1,.16,1.36,.74,.36,.08,.68]
const axis=new T.Vector3(1,0,0)
const Q=()=>new T.Quaternion()
const pulse=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
export function cue77(stage,c){
 if(!c.foot||c.inside)return null
 const y=stage.water?.16:focus[c.id]
 const target=stage.root.localToWorld(v(0,y,c.id===8?1.45:0))
 return {id:c.id,water:stage.water,pocket:stage.near,target,elapsed:0,link:false,bound:false,
  right:v(),left:v(),palmR:v(),palmL:v(),emit:v(),across:v(),first:false,cancel:!!c.still}
}

// Solve in the parent's frame using the actual lengths. A bent knee changes
// the hem; the contact point and the boot frame on the ground must not move.
function hinge(upper,lower,tip,delta,pole,pose,w){
 const u=lower.position.length(),l=tip.position.length()
 const d=max(Math.abs(u-l)+.00001,min(u+l-.000001,delta.length()))
 const n=delta.normalize(),h=(d*d+u*u-l*l)/(2*d)
 pole.addScaledVector(n,-n.dot(pole)).normalize()
 const elbow=pole.multiplyScalar(Math.sqrt(max(0,u*u-h*h))).addScaledVector(n,h)
 const a=Q().setFromUnitVectors(lower.position.clone().normalize(),elbow.clone().normalize())
 const b=Q().setFromUnitVectors(tip.position.clone().normalize(),n.multiplyScalar(d).sub(elbow).normalize().applyQuaternion(a.clone().invert()))
 upper.quaternion.slerp(a,w);lower.quaternion.slerp(b,w)
 tip.quaternion.slerp(a.multiply(b).invert().multiply(pose),w)
}
function lowerBody(a,drop){
 if(drop<.000001)return
 const move=v(0,drop,0).applyQuaternion(a.pelvis.quaternion.clone().invert())
 for(const {s,leg,knee,foot} of a.legs){
  const frame=leg.quaternion.clone().multiply(knee.quaternion)
  const old=knee.position.clone().applyQuaternion(leg.quaternion)
  const goal=foot.position.clone().applyQuaternion(frame).add(old).add(move)
  const dir=goal.clone().normalize()
  // Use the incoming knee plane until the first few millimetres of travel.
  old.addScaledVector(dir,-old.dot(dir)).normalize().lerp(v(s*.155,0,1),ease(drop/.051))
  hinge(leg,knee,foot,goal,old,frame.multiply(foot.quaternion),1)
 }
 a.pelvis.position.y-=drop
}
function liftCarry(a,arm,g,amount){
 // Preserve the grip on the paper lantern or the bamboo wheel. The object
 // and arm turn rigidly together around the shoulder (parallel shoulder axes).
 const q=Q().setFromAxisAngle(axis,-amount)
 arm.upper.quaternion.premultiply(q)
 if(g){
  const centre=arm.upper.position
  g.position.sub(centre).applyQuaternion(q).add(centre)
  g.quaternion.premultiply(q)
 }
}
// A wave uses the free hand. A two-handed lantern never has to jump
// to the pack to say hello. Both wrists move about the same shoulder line.
export function greet77(a,z,near,t,pitch){
 const w=ease(z.action),s=a.i===7&&!near?1:-1
 const sway=sin(t*(a.i===5?10.1:8.4)+a.i*.367)
 if(a.i===4){
  const tilt=w*((near?.254:.344)+.047*sway)
  for(const arm of a.arms)liftCarry(a,arm,arm.s<0?a.pass[0].g:null,tilt)
  a.paperSwing+=w*.036*sway
  a.head.rotation.z+=.081*w
  return
 }
 if(a.i===10&&!near){
  const arm=a.arms.find(k=>k.s>0)
  liftCarry(a,arm,a.pass.find(r=>r.side>0).g,w*(.36+.085*sway))
  a.head.rotation.z+=.071*w
  return
 }
 const arm=a.arms.find(k=>k.s===s)
 const high=near?ease((pitch+.12)/1.55):0
 const dest=near?v(s*(.375+.069*sway),.346-.529*high,.722):v(s*(.893+.037*sway),.239+.024*sway,.437)
 dest.x-=arm.upper.position.x
 // The near hand has the opposite bind frame. Compensate around
 // its long axis to achieve the same outward palm and relaxed spread.
 const rot=Q().setFromEuler(new T.Euler(-2.932+.534*high,-.115*s,s*(.144+.331*sway),'ZXY'))
 if(near)rot.multiply(Q().setFromAxisAngle(v(0,1,0),PI))
 hinge(arm.upper,arm.el,arm.palm,dest,v(s*.691,-1,.036),rot,w)
 fingers(arm,w,near,.061,.036,0)
 a.head.rotation.z+=s*.043*w
}
function fingers(arm,w,near,curl,point,pinch){
 const {s,thumb}=arm,front=near?-1:1
 for(let j=0;j<4;j++){
  const f=arm.fingers[j],open=j?0:point
  f.position.y=mix(f.position.y,-.093-.017*open,w)
  f.rotation.x=mix(f.rotation.x,-front*(curl+.104*j)*(1-open),w)
  f.rotation.z=mix(f.rotation.z,s*(j-1.5)*(.093-.058*curl)*(1-open),w)
 }
 const p=thumb.position,r=thumb.rotation
 p.x=mix(p.x,-s*(.079-.021*pinch),w)
 p.y=mix(p.y,-.052-.037*pinch,w)
 p.z=mix(p.z,front*(.038+.02*pinch),w)
 r.x=mix(r.x,-front*(.178+.343*pinch),w)
 r.z=mix(r.z,-s*(.46-.624*pinch),w)
}
function reach(arm,w,near,x,y,z,roll,curl=.24,point=0,pinch=0,rise=0){
 if(w<.00001)return
 const {s,upper,el,palm}=arm
 const q=Q().setFromEuler(new T.Euler(-1.456-rise,near?s*PI:0,roll,'ZXY'))
 const delta=v(x-upper.position.x,y,z)
 hinge(upper,el,palm,delta,v(.79*s,-1.07,-.447),q,w)
 fingers(arm,w,near,curl,point,pinch)
}

export function conduct77(a,g,dt,near,pitch,walk){
 // The gift clock advances immediately after drawing the avatar. Sample the
 // same instant even when a frame straddles the throw or the catch.
 const t=g.elapsed+dt,id=a.i,d=end[id]
 const w=pulse(t,.016,.43,d-.614,d)*(1-.52*walk)
 if(w<=.00001)return
 g.first=!!near;g.link=true
 const fly=id===6,throwing=ease((t-.478)/.391),release=ease((t-.662)/.232)
 const back=pulse(t,4.61,5.43,5.77,6.392)
 const hands=fly?max(pulse(t,.02,.452,.875,1.653),back):w
 const cast=sin(PI*throwing),ready=pulse(t,.018,.357,.466,.883)
 const listen=pulse(t,.514,.88,1.446,2.28),tap=pulse(t,.329,.581,.605,.82)
 const sweep=ease((t-.34)/.69),soften=pulse(t,.83,1.22,d-.62,d)
 const stoop=(id===5?.254:id===9?.202:id===8?.148:id===10&&g.water?.145:0)*
  pulse(t,.014,.639,1.044,id===9?2.284:1.79)*(1-ease(walk/.28))
 const local=g.pocket?v(-.42,1.62,.92):a.p.worldToLocal(g.target.clone())
 const turn=min(1.11,max(-1.11,Math.atan2(local.x,local.z)))
 const bearing=turn*(fly?pulse(t,.538,1.262,4.446,5.543):id===8?sweep:.88)
 if(!near){
  lowerBody(a,stoop)
  const low=id===5||id===9||id===8||g.water
  const gaze=low?.36-.13*soften:id===3?-.242:id===6?-.24+.497*(1-pulse(t,.575,1.27,4.3,5.66)):id===4?-.071:.161
  const lean=.84*stoop+(id===1?.145*listen:id===8?.083*sweep:fly?-.096*hands:.046*ready)
  a.chest.rotation.y+=w*(.437*bearing+(id===8?-.334+.554*sweep:id===2?-.143*cast:.068*ready))
  a.chest.rotation.x+=w*(lean-.081*back)
  a.chest.rotation.z+=w*(id===1?-.162*listen:id===5?-.091*throwing:id===6?.103*ready:.049*cast)
  a.head.rotation.y=mix(a.head.rotation.y,.526*bearing+(id===1?.196*listen:0),w)
  a.head.rotation.x=mix(a.head.rotation.x,gaze-lean*.366+.076*ready,w)
  a.head.rotation.z+=w*(id===1?-.277*listen:id===2?.127*ready:id===4?-.105*soften:.077*cast)
  const u=a.portrait.material.uniforms
  const blink=u.lids.value.x,eye=u.gaze.value
  eye.x=mix(eye.x,.586*bearing,w)
  eye.y=mix(eye.y,.834*gaze,w)
  // Keep the child's own blinks; only open the mouth at the breath.
  const mood=u.mood.value
  mood.y=mix(mood.y,id===1?.116:.245+.396*soften,w)
  if(id===7&&!g.water)mood.x=mix(mood.x,.467,w*listen*(1-blink))
 }
 // Hero camera uses the same arm chain with the sleeve socket tucked back.
 // Aim the contact inside the lower third of that view, not into the lens.
 const eye=near?.574-.65*min(1.24,max(-.31,pitch)):0
 // As the player looks down, keep the fingers and the working end within
 // reach of the lens. Only the first-person land pose needs this correction.
 const lowView=near&&!g.pocket&&!g.water?ease((pitch-.14)/.43):0
 const r=a.arms.find(b=>b.s<0),l=a.arms.find(b=>b.s>0)
 const arm=(s,x,y,z,roll,curl,point,pinch,strength=1)=>{
  const X=near?x*.739:x
  const Y=near?eye+.362*y:y
  const rise=near&&id===6?.189:0
  reach(s<0?r:l,hands*strength,near,X,Y,z,roll,curl,point,pinch,rise)
 }
 g.cuff=near&&fly?.051*hands:0
 switch(id){
 case 1: // Right index strikes the little copper sounding plate in the left.
  arm(1,near?.181:.054,-.181,near?.747:.676,.073,.243)
  arm(-1,-.344+(near?.475:.458)*tap,.197-.3*tap,near?.631:.631-.07*tap,-2.76,.885,1,0)
  break
 case 2: // Pinch, draw the thread taut and let it slide through the other hand.
  arm(-1,-.151-.401*throwing,-.198+.184*throwing,.696,-.544,.414,.28,1)
  arm(1,.187+.232*release,-.176-.058*cast,.639,.579,.26,.43,.94)
  break
 case 3: // Feel the gust on the fingertips before releasing the pennant.
  arm(-1,-.464-.167*throwing,-.23+.604*throwing,.65+.083*cast,-.526,.72-.62*release,.28,1-release)
  arm(1,.589,-.428-.081*cast,.424,.317,.386,0,0,.644)
  break
 case 4:{ // The lantern stays in both hands in either view.
  const frame=near?ease((1.06-pitch)/.82):0
  const lift=w*(.164+.21*throwing-.145*soften+frame*(.604-.059*throwing))
  liftCarry(a,r,a.pass[0].g,lift);liftCarry(a,l,null,lift)
  a.paperSwing+=w*(.07*throwing-.056*soften)
  break
 }
 case 5: // Gather crumbs, small low arc, then fingers open in sequence.
  arm(-1,-.137-.453*throwing,-.295+.194*cast-.016*release+(near?.154*ready:0),.454+.281*throwing+(near?.096*ready:0),-.278-1.56*release,.862-.761*release,.2*release,1-release)
  arm(1,.189+.214*release,-.442+.043*ready,.473,.378,.372)
  break
 case 6: // Receive the floats on the same two palms, then absorb the weight.
  for(const s of [-1,1])arm(s,s*(near?.141:.104),-.237+.246*throwing-.103*back+.088*cast,
   near?.642+.022*throwing:.808+.026*throwing,-s*.038,.197+.168*ready)
  break
 case 7:{ // The pail stays on the right. Loosen the pinch after dipping.
  const free=g.pocket?1:ease((t-1.063)/.258)
  arm(1,.303+.211*release-.048*lowView,g.water?-.236+.216*cast:.024+.096*cast-.207*lowView,.645+.149*release+.087*lowView,
   g.water?2.38:mix(1.16,.61,free),g.water?.916:mix(.633,.448,free),g.water?1:.211*free,g.water?0:1)
  break
 }
 case 8:{ // Point along the trail once the chalk has left the pads.
  const free=g.pocket?1:ease((t-.902)/.216)
  arm(-1,-.694+.812*sweep,-.35+.431*sweep+lowView*(.437-.262*sweep),.469+.252*sweep+.078*lowView,-2.71,mix(.633,.842,free),free,1-free)
  arm(1,.604,-.472,.334,.488,.399,0,0,.756)
  break
 }
 case 9: // Shelter a seed, uncup fingers and watch it land.
  arm(1,.159+.187*throwing,-.085-.286*throwing,.603+.109*throwing,.252+.74*release,.61-.559*release)
  arm(-1,-.188-.316*throwing,.022-.173*throwing,.633,-2.351,.346-.224*release)
  break
 case 10: // Lift the wheel and release the little boat; keep the parasol.
  if(near)for(const s of [-1,1])arm(s,s*(.146+.233*release),-.246+.118*cast,.682+.097*throwing,s*.221,.343-.204*release)
  else liftCarry(a,l,a.pass.find(m=>m.side>0).g,w*(.359-.28*release+.136*cast))
  break
 }
}

// Read the terminal ring *after* shaping the fingers. A wrist bone alone
// is a poor anchor for narrow thread, crumbs or a swept pointing gesture.
function contact(arm,out,finger){
 if(!finger)return arm.palm.localToWorld(out.set(0,-.122,arm.thumb.position.z<0?-.064:.064))
 // Sparks, cotton and seed launches leave the visible index pad after
 // the grip has settled, including the bent thumb and narrow bobbin.
 const surface=arm.nearSkin
 if(surface?.mesh.visible)return surface.mesh.localToWorld(out.fromBufferAttribute(surface.mesh.geometry.attributes.position,surface.fields[0].peak))
 const [start,count]=arm.fingers[0].userData.span
 const p=arm.hand.geometry.attributes.position
 let x=0,y=0,z=0
 for(let k=start+count-10;k<start+count;k++){x+=p.getX(k);y+=p.getY(k);z+=p.getZ(k)}
 return arm.hand.localToWorld(out.set(x*.1,y*.1,z*.1))
}
export function contacts77(a,g,near){
 // Let the raised cuff gather over its lining. settle() restores all these
 // offsets before each draw; no change to the visible wrist or sleeve mesh.
 if(g.cuff)for(const {palm,facing,welt,fore} of a.arms){
  facing.position.addScaledVector(palm.position,-g.cuff/palm.position.length())
  welt.position.copy(facing.position)
  fore.scale.y-=g.cuff*1.19/.406
 }
 const r=a.arms.find(b=>b.s<0),l=a.arms.find(b=>b.s>0)
 contact(r,g.right,true);contact(l,g.left,true)
 contact(r,g.palmR);contact(l,g.palmL)
 g.across.subVectors(g.palmL,g.palmR)
 if(a.i===4)a.lanternPaper.localToWorld(g.emit.set(0,-.356,.239))
 else if(a.i===10&&!near)a.pass.find(m=>m.side>0).g.localToWorld(g.emit.set(0,.21,.258))
 else if(a.i===6||a.i===10)g.emit.lerpVectors(g.palmR,g.palmL,.5)
 // Seat the pommel between pads. The established near and field
 // rigs use opposite palm axes. Leave the pail and water cue alone.
 else if(a.i===7&&!g.water&&!g.pocket){
  const side=near?-1:1
  l.palm.localToWorld(g.emit.set(side*.081,-.147,side*.086))
 }else if(a.i===8&&!g.pocket){
  const side=near?-1:1
  r.palm.localToWorld(g.emit.set(-side*.126,-.147,side*.074))
  r.palm.localToWorld((g.nib??=v()).set(-side*.065,-.147,side*.074))
 }else g.emit.copy(a.i===9||a.i===1?g.palmL:a.i===7?g.left:a.i===5?g.palmR:g.right)
}
