import {waterY} from './atlas.mjs.js'
import {ferry} from './west52.mjs.js'
import {heron52} from './art/west52-heron.mjs.js'
const {sin,cos,hypot,max,min,PI,atan2,abs,sqrt,exp}=Math,tau=2*PI
const clamp=(a,l=0,h=1)=>min(h,max(l,a))
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const turn=a=>atan2(sin(a),cos(a))
const meet=(a,b,f)=>a+(b-a)*f
// The shed occupies x -56.3…-43.4 at z 4.7…20.6. Its old "birds"
// stood beside the hulls, partly on dry ground. Two protected margins
// on either side of the real channel stay shallow all the way to high water.
const stations=[
 // z, range, body scale, E delay, resting bearing
 [35.72,.27,1.077,null,-2.35],[.55,.39,1.012,.36,-1.05],
 [-3.02,.56,.894,.85,-2.28],[-6.66,.48,.96,1.53,-1.23],
 [39.94,.37,.927,null,-.86],[46.19,.82,1.016,2.27,-2.43]
]
function shoreline(at,wet,z,d,north){
 // Solve waterY - atlasHeight = d on the bank. This includes the
 // taper of the actual water mesh and a delayed ebb during ferry trips.
 let l=north?-51:-61,r=north?-36:-46
 for(let k=0;k<14;k++){
  const m=(l+r)*.5
  if(at(m,z)+d>wet(m,z))r=m
  else l=m
 }
 return .5*(l+r)
}
function ripples({T,parent},wet){
 const marks=[],material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.49,side:T.DoubleSide})
 const g=new T.RingGeometry(.935,1,32,1,0,PI*1.75),color=[]
 for(let j=0;j<g.attributes.position.count;j++)color.push(.82,.896,.81,Math.pow(sin(PI*(j%33)/32),.44))
 g.setAttribute('color',new T.Float32BufferAttribute(color,4))
 const o=new T.InstancedMesh(g,material,30),joint=new T.Object3D(),fade=new T.Color()
 o.name='鷺足與啄水漣漪';o.frustumCulled=false;o.visible=false;o.count=0;parent.add(o)
 function push(x,z,t,bill){
  if(marks.length<30)marks.push({x,z,t,bill})
 }
 function update(t){
  let n=0
  for(let j=marks.length-1;j>=0;j--){
   const m=marks[j],u=(t-m.t)/(m.bill?1.08:.76)
   if(u>=1||u<0){marks.splice(j,1);continue}
   const r=.018+(m.bill?.286:.174)*sqrt(u)
   joint.position.set(m.x,wet(m.x,m.z)+.008,m.z)
   joint.rotation.set(-.5*PI,0,m.t+.33*u)
   joint.scale.setScalar(r);joint.updateMatrix()
   o.setMatrixAt(n,joint.matrix);o.setColorAt(n,fade.setScalar(1-u*u));n++
  }
  o.visible=n>0;o.count=n
  if(n){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
 }
 return {push,update}
}
function plant(b,t,at,wet,ripple,reset,lift){
 const {x,z,yaw,size:s,feet,vx,vz}=b,S=sin(yaw),C=cos(yaw)
 const speed=min(1.72,hypot(vx,vz))
 let h=(.613+.006*sin(t*2.17+b.phase)-.04*b.scoop)*s+at(x,z),lean=0
 for(let j=0;j<2;j++){
  const f=feet[j],side=j*2-1
  const u=x+s*(side*.061*C+(-.039+side*.033)*S),v=z+s*((-.039+side*.033)*C-side*.061*S)
  if(reset||lift>0){
   f.x=u;f.z=v;f.a=yaw;f.start=null;f.lift=0
   f.y=at(u,v)+.005
   b.swing=-1
  }else if(b.swing===-1){
   const d=hypot(f.x-u,f.z-v),active=d>.075*s||abs(turn(yaw-f.a))>.42
   if(active&&(b.next===j||d>.205*s||speed<.058)){
    f.start=t;f.length=clamp(.23-.09*speed,.123,.228)
    f.x0=f.x;f.z0=f.z;f.a0=f.a
    f.x1=u+clamp(vx,-1.52,1.52)*f.length*1.3;f.z1=v+clamp(vz,-1.52,1.52)*f.length*1.3
    f.a1=f.a+turn(yaw-f.a)
    b.swing=j
   }
  }
  if(f.start!=null){
   const a=clamp((t-f.start)/f.length),c=ease(a)
   f.x=meet(f.x0,f.x1,c);f.z=meet(f.z0,f.z1,c);f.a=meet(f.a0,f.a1,c)
   f.lift=sin(PI*a)
   f.y=at(f.x,f.z)+.005+(.109+.031*speed)*s*f.lift
   if(a>=1){
    b.swing=-1;f.start=null;b.next=1-j
    if(!b.fly&&f.y<wet(f.x,f.z))ripple.push(f.x,f.z,t,false)
   }
  }
  f.gX=(at(f.x+.041,f.z)-at(f.x-.041,f.z))/.082
  f.gZ=(at(f.x,f.z+.041)-at(f.x,f.z-.041))/.082
  // Lower the hips before an extended step would separate the links.
  const d2=((f.x-u)/s+side*.033*S)**2+((f.z-v)/s+side*.033*C)**2
  lean=max(lean,f.lift)
  h=min(h,f.y+s*(.067+sqrt(max(.022,.625**2-d2))))
  if(lift>0)f.y+=lift
 }
 return h-.017*lean*s+lift
}
function passage(b,t,age,u,v,p,near,boat,reset){
 let alarm=b.alarm
 const start=b.delay!=null&&age>b.delay&&age<b.delay+3.2&&(!Number.isFinite(b.lastAge)||b.lastAge<=b.delay)
 if((start||near<1.73||boat<4.41||near<3.34&&p.speed>3.75)&&(!alarm||t-alarm.t>alarm.span+.91)){
  const span=16.23+2.88*b.jitter
  alarm=b.alarm={x:reset?u:b.x,z:reset?v:b.z,span,t:start?t-(age-b.delay):t}
 }
 b.lastAge=age
 b.x=u;b.z=v;b.fly=0;b.glide=0;b.wings=0
 if(!alarm)return 0
 const dt=t-alarm.t,a=clamp((dt-.24)/alarm.span)
 if(a>=1||dt<0){b.alarm=null;return 0}
 const s=sin(PI*a),l=sin(a*tau)
 // Lift away from the dock before crossing the view to the house.
 // Start at the old shoreline but land at the new one.
 b.x=meet(alarm.x,u,ease(a))-s*s*(54+7.2*b.jitter)-l*9.9
 b.z=meet(alarm.z,v,ease(a))+s*(b.north?(-2.3+7.23*l):(8.03+5.27*l))
 b.wings=ease(dt/.421)*ease((alarm.span+.24-dt)/.514)
 b.fly=ease((dt-.24)/.53)*ease((alarm.span+.24-dt)/.795)
 b.glide=ease((s-.48)/.22)*(.668+.287*cos(t*1.907))
 return s*(14.6+3.43*b.jitter)+.038*sin(t*b.rate)*b.fly*(1-b.glide)
}
export function marshBirds52(api){
 const {X,Z,parent,at,r,motion}=api,wet=(x,z)=>waterY(X+x,Z+z)
 const ripple=ripples(api,wet)
 // Keep the original two random samples per bird. The rest of the
 // district must not move when changing only wildlife behaviour.
 const birds=stations.map(([z,range,size,delay,bearing],j)=>{
  const jitter=r(),phase=j*1.714+jitter*2.54,rate=(2.06+.313*r())*tau
  return {...heron52(parent,size),j,home:z,north:z<3,range,size,jitter,phase,rate,delay,bearing,feet:[{},{}],next:j%2,yaw:bearing,swing:-1}
 })
 let last=-1,px=0,pz=0
 const p={x:0,z:0,speed:0}
 function update(age,t,traveller){
  const dx=traveller.x-X,dz=traveller.z-Z
  const reset=t<last||last===-1||t-last>1,dt=reset?0:min(.13,max(0,t-last))
  p.x=dx;p.z=dz;p.speed=dt<.01?0:hypot(dx-px,dz-pz)/dt
  last=t;px=dx;pz=dz
  for(const b of birds){
   const d=hypot(dx+55,dz-b.home,traveller.y)
   if(d>179){b.o.visible=false;b.sleep=true;continue}
   const init=reset||b.sleep||b.x==null
   b.o.visible=true;b.o.castShadow=d<67;b.sleep=false
   const x0=b.x,z0=b.z
   const off=init?99:hypot(dx-x0,dz-z0,max(0,traveller.y-b.y-.51))
   const boat=ferry.row&&!init?hypot(ferry.row.x-X-x0,ferry.row.z-Z-z0):99
   const avoid=ease((5.65-min(off,boat-.85))/3.4)
   const sign=dz<b.home?1:-1
   const sidestep=avoid*sign*(b.north?.82:1.186)
   b.retreat=init?0:meet(b.retreat,sidestep,1-exp(-1.38*dt))
   const a=t*(.326+.122*b.jitter)+b.phase
   const z=b.home+b.range*(.62*sin(a)+.38*sin(.717*a))+(1-(b.fly||0))*b.retreat
   const x=shoreline(at,wet,z,.129*b.size+.012*sin(a*.42),b.north)
   const lift=passage(b,t,age,x,z,p,off,boat,init)
   b.vx=init||!dt?0:(b.x-x0)/dt;b.vz=init||!dt?0:(b.z-z0)/dt
   const speed=hypot(b.vx,b.vz)
   const walk=ease((speed-.069)/.222)
   const idle=b.bearing+.35*sin(a*.684)-.12*sin(a*1.52)
   const forward=idle+turn(atan2(b.vx,b.vz)-idle)*walk
   b.yaw=init?idle:b.yaw+clamp(turn(forward-b.yaw),-dt*4.36,dt*4.36)
   // A stationary observer at the rail can still see a strike after
   // the initial two watchful seconds. A moving oar never habituates.
   b.quiet=!init&&p.speed<.27&&off>2.49&&boat>5.62?b.quiet+dt:0
   b.watch=avoid*(1-ease((b.quiet-1.24)/1.41))*(1-b.fly)
   b.glance=turn(atan2(p.x-b.x,p.z-b.z)-b.yaw)*.24*b.watch
   const peck=(t/(5.48+b.jitter*.97)+b.phase*.331)%1
   const strike=ease((peck-.314)/.179)*ease((.714-peck)/.182)
   const canFeed=1-ease((speed-.14)/.35)
   b.scoop=init?0:meet(b.scoop,strike*canFeed*(1-b.watch)*(b.alarm?0:1),1-exp(-18*dt))
   const ground=plant(b,t,at,wet,ripple,init||b.air&&lift<=0,lift)
   if(b.air&&lift<=0&&d<68&&!init)ripple.push(b.x,b.z,t,true)
   b.air=lift>0
   b.y=meet(ground,wet(b.x,b.z)+.546*b.size+lift,b.fly)
   b.billY=wet(b.x+.946*sin(b.yaw),b.z+.946*cos(b.yaw))
   b.pose(b,t)
   const tip=b.tip
   if(tip.y<=waterY(tip.x+X,tip.z+Z)&&tip.y>at(tip.x,tip.z)){
    if(!b.dipping&&!b.fly)ripple.push(tip.x,tip.z,t,true)
    b.dipping=true
   }else b.dipping=false
  }
  ripple.update(t)
 }
 motion.push(update)
 return birds
}
