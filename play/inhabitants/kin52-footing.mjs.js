// Shared footing on the forest banks. A hoof stays in world space
// during stance, including a change of course or the last step of a trot.
import {Vector3,Quaternion} from '../vendor/three.module.min.js'
import {height} from '../atlas.mjs.js'
const {max,min,sin,cos,PI,hypot,sqrt}=Math
const A=new Vector3(),B=new Vector3(),C=new Vector3(),D=new Vector3()
const u=new Vector3(),v=new Vector3(),q=new Quaternion(),r=new Quaternion()
const unbank=new Quaternion()
const through=(a,b,c,d,out)=>out.setFromUnitVectors(u.subVectors(b,a).normalize(),v.subVectors(d,c).normalize())
const sat=(x,a,b)=>max(a,min(b,x))
function track(l,m){
 const x=m.root.position.x,z=m.root.position.z,c=cos(m.angle),s=sin(m.angle)
 l.print={x:x+m.size*(l.d.x*c+l.d.z*s),z:z+m.size*(l.d.z*c-l.d.x*s),lift:0,up:false}
}
export function stand(m){
 m.step=m.pace=m.settle=0
 for(const l of m.legs)track(l,m)
}
// Contact timing is simulation based. A skipped graphical frame cannot
// move a planted hoof, re-trigger a step or keep a foot up while grazing.
export function gait(m,dt,dx,dz,turn){
 const {root,size,step,angle,deer}=m,bound=m.bound||0,stance=deer?.553-.369*bound:.602
 const travel=hypot(dx,dz)/size+.735*Math.abs(turn)
 const walking=travel>.0005,rate=walking?max(m.slowBeat??.84,travel/(m.stride*dt)):m.slowBeat<.5?.56:1.82
 if(walking)m.settle=1
 else if(m.settle<=0)return
 const delta=dt*rate
 m.step=(step+delta)%1
 m.pace=walking?min(1,travel/(dt*.95)):max(0,m.pace-dt*6)
 m.settle-=delta
 for(const l of m.legs){
  const f=l.print,t=(1+m.step+l.offset+(l.runPhase||0)*bound)%1
  // A planted leg can be well behind the shoulder after a sudden pivot.
  // Let this foot start its swing early rather than pull the knee straight.
  if(!f.up&&t<stance&&walking){
   const x=(f.x-root.position.x)/size,z=(f.z-root.position.z)/size
   const sx=l.d.x-(x*cos(angle)-z*sin(angle)),sz=l.d.z-(z*cos(angle)+x*sin(angle))
   const trailing=sx*((dx*cos(angle)-dz*sin(angle))/size+l.d.z*turn)
    +sz*((dz*cos(angle)+dx*sin(angle))/size-l.d.x*turn)
   if(trailing>0&&hypot(sx,sz)>.182+.05*l.offset+.085*bound)f.release=t
  }
  if(f.up&&(t<delta||f.phase>.68&&t<.32))f.release=null
  f.phase=t
  const leave=f.release??stance,up=t>=leave&&m.settle>0
  if(!up&&!f.up)continue
  if(!f.up){
   f.x0=f.x;f.z0=f.z
  }
  const fraction=up?(t-leave)/(1-leave):1
  const mix=fraction*fraction*(3-2*fraction)
  // Place the toe a half-stance ahead of the moving shoulder. A turning
  // animal steps around its stationary hindquarters in a much smaller arc.
  // A running mount gathers the hind feet under the belly before reaching
  // forward. Aim at where the body will be at touchdown, otherwise a fast
  // swing chases the moving hip too late and snaps straight at the hock.
  const lead=(stance*.5+bound*(1-leave)*(1-fraction))/delta
  const a=angle+sat(lead*turn,-.41,.41),c=cos(a),s=sin(a)
  const toX=root.position.x+dx*lead+size*(l.d.x*c+l.d.z*s)
  const toZ=root.position.z+dz*lead+size*(l.d.z*c-l.d.x*s)
  f.x=f.x0+(toX-f.x0)*mix;f.z=f.z0+(toZ-f.z0)*mix
  if(!up)f.release=null
  f.up=up
  f.lift=up?sin(PI*fraction)**1.36*(.31+.69*m.pace)*(deer?.145+.043*bound:.107)*(m.liftScale??1):0
  if(bound&&!l.front)f.lift*=1+bound*(.26+.21*cos(PI*fraction))
 }
}
export function seat(m,mounted=false){
 const {root,size,angle,joints}=m,s=sin(angle),c=cos(angle)
 const chest=joints.Chest
 // Keep hip sockets under the shoulders while retaining the breathing
 // height and neck motion. The two segments bend towards opposite poles.
 chest.rotation.y=0;chest.scale.x=1
 if(mounted)unbank.copy(chest.quaternion).invert()
 const bob=chest.position.y-chest.userData.rest.y
 for(const l of m.legs){
  const {a,b,c:restC,d,AB,BC,CD,hip,knee,hock,foot,front,print:f}=l
  const dx=(f.x-root.position.x)/size,dz=(f.z-root.position.z)/size
  D.set(c*dx-s*dz,d.y+(height(f.x,f.z)-root.position.y)/size+f.lift,s*dx+c*dz)
  // Solve in the tilted parent's frame so rocking the back never sweeps
  // a planted hoof through the ground. The toe uncurls before contact.
  if(mounted)D.sub(chest.position).applyQuaternion(unbank).add(chest.position)
  A.copy(a);A.y+=bob
  // Over a downhill edge, tuck a swinging toe instead of lengthening the
  // forearm. Ease the correction away before touchdown; stance stays fixed.
  if(mounted&&f.up){
   const reach=A.distanceTo(D),excess=reach-(AB+BC+CD-.018)
   if(excess>0)D.lerp(A,excess*min(1,f.lift/.075)/reach)
  }
  // The shoulder blade glides at downhill contact, particularly on
  // short-legged piglets. Do not lengthen the forearm to reach the bank.
  const dy=sqrt(max(.01,(AB+BC+CD-.004)**2-(D.x-A.x)**2-(D.z-A.z)**2))
  const lower=sat(A.y-D.y-dy,0,front?.085:.052)
  hip.position.y=a.y-chest.userData.rest.y-lower
  A.y-=lower
  // Share a sideways reach with the pastern instead of stretching only
  // the upper two links. Blend towards a straight chain at full reach.
  const reach=max(.01,A.distanceTo(D)),cross=(D.x-A.x)/reach
  const sagittal=CD*sqrt(max(0,1-cross*cross))
  const bent=l.rest[2]+sat((D.z-d.z)*1.17,-.45,.45)+(front?-3.7:3.7)*f.lift
  const extend=sat(11*(reach/(AB+BC+CD)-.899),0,.97)
  const axis=Math.atan2(D.z-A.z,A.y-D.y)
  let phi=bent+(axis-bent)*extend
  if(mounted){
   // Limit the pastern fold by the remaining thigh + shank reach. At
   // mid-swing a high hind hoof otherwise pulls the knee nearly straight
   // and stretches both links even though the chain still has slack.
   const slack=(AB+BC-.002)**2-(reach-CD)**2
   const room=Math.acos(sat(1-slack/(2*reach*CD*max(.001,1-cross*cross)),-1,1))
   phi=axis+room*Math.tanh((phi-axis)/max(.001,room))
  }
  C.set(D.x-CD*cross,D.y+sagittal*cos(phi),D.z-sagittal*sin(phi))
  u.subVectors(C,A)
  const length=max(.0001,u.length()),stretch=max(1,length/(AB+BC-.001))
  u.multiplyScalar(1/length)
  const span=(length*length+stretch*stretch*(AB*AB-BC*BC))/(2*length)
  const bend=sqrt(max(0,AB*AB*stretch*stretch-span*span))
  v.set(0,0,front?-1:1);v.addScaledVector(u,-v.dot(u)).normalize()
  B.copy(A).addScaledVector(u,span).addScaledVector(v,bend)
  knee.position.subVectors(b,a).multiplyScalar(stretch)
  hock.position.subVectors(restC,b).multiplyScalar(stretch)
  through(a,b,A,B,hip.quaternion)
  through(b,restC,B,C,q)
  through(restC,d,C,D,r)
  knee.quaternion.copy(hip.quaternion).invert().multiply(q)
  hock.quaternion.copy(q).invert().multiply(r)
  foot.quaternion.copy(r).invert()
  if(mounted){
   foot.quaternion.multiply(unbank)
   if(f.up)foot.rotateX((front?1.62:2.1)*f.lift*m.bound)
  }
  foot.userData.down=!f.up
 }
}
