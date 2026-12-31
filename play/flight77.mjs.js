// Borrow the actual spot aircraft. The operator and castle stay at the same
// walkable point, while this module exclusively controls the borrowed object.
import * as T from './vendor/three.module.min.js'
import {height} from './atlas.mjs.js'
import {daylight} from './almanac.mjs.js'
import {visits,elapsed,reached} from './outings.mjs.js'
import {rest92,yoke92} from './dune/ivory-wing92.mjs.js'
import {cycle} from './dune/sailplane.mjs.js'
import {courier,airscrew} from './art/courier.mjs.js'
import {batch} from './sculpt.mjs.js'
import {approach,taxi,clearance,stripYaw,angle,clamp,smooth} from './flight-route77.mjs.js'
const {sin,cos,PI,min,max,hypot,atan2,abs,exp,sqrt,tan}=Math
const ease=(a,b,g,dt)=>a+(b-a)*(1-exp(-g*dt))
const step=(a,b,d)=>a+clamp(b-a,-d,d)
// Keep pull-up loads bounded when a pilot changes altitude or hands over.
// Reserve a little more positive acceleration when skimming a ridge.
const vertical=(a,b,g,dt,margin=0)=>a+clamp(ease(a,b,g,dt)-a,-8.18*dt,(11.2+margin)*dt)
const stand=id=>visits.find(q=>q.id===id)
const V=(...v)=>new T.Vector3(...v)
function aircraft(scene){
 const fleet=[]
 function register(model,id,label,x,y,z,yaw,extra={}){
  if(!model?.parent)return
  const stop=stand(id)
  const origin={x,y,z,yaw}
  const item={model,id,label,stop,origin,owner:model.parent,glide:id===8,...extra}
  fleet.push(item)
  return item
 }
 const demo=scene.getObjectByName(stand(1).label)?.getObjectByName('螺旋槳')?.parent
 register(demo,1,'跑道木翼機',1995,height(1995,6340.5)+1.84,6340.5,stripYaw,{color:0xf0ca86})
 const wing=scene.getObjectByName('風車谷・回流滑翔翼')
 register(wing,8,'風車村滑翔翼',5506,154,1505,PI)
 const hangar=scene.getObjectByName('風起草場・機關庫')
 // Only complete apron ships. The two opened engines on service stands stay put.
 for(const m of hangar?.children||[])if(m.name==='停機坪・木翼運輸機'){
  const pos=m.getWorldPosition(V()),u=m.position.x
  const color=u< -50?0x496683:u< -19?0xc03724:0xefaa31
  const unit=register(m,1,'停機坪木翼機',pos.x,pos.y,pos.z,angle(hangar.rotation.y+m.rotation.y),{color,parked:true,modelHomeU:u-26})
  unit.roll=taxi({...unit.origin,u,v:m.position.z})
 }
 return fleet
}
// The board, bezels and enamel markings share the seat's one static mesh.
// Only three pointers turn. Viewed from behind in +Z, +X is screen left.
function panel97(b,seat,color){
 const brass=0xd2a369,ivory=0xffedc1,ebony=0x191b1e,walnut=0x62371f
 const cy=.544,cz=.838,span=PI*.75
 const edge=[[-.424,.162],[-.424,.559],[-.374,.655],[-.29,.673],[.29,.673],[.374,.655],[.424,.559],[.424,.162]]
 // Bevel the plywood blank and return its lower corners to the longerons.
 let prev
 for(const [z,k,c] of [[.976,.96,walnut],[.954,1,0x945830],[.907,1,0x855331],[.891,.98,0xa66b42],[.883,.953,walnut]]){
  const row=edge.map(([x,y])=>b.pt(x*k,(y-.414)*k+.414,z,c))
  if(prev)b.band(row,prev)
  if(!prev||z===.883){
   const mid=b.pt(0,.414,z,c)
   const ring=prev?row:row.slice().reverse()
   for(let j=0;j<ring.length;j++)b.idx.push(ring[j],ring[(j+1)%ring.length],mid)
  }
  prev=row
 }
 for(let i=1;i<edge.length-2;i++){
  const p=j=>[...edge[j],.901]
  b.beam(p(i),p(i+1),.016,0x3e261f,10)
  b.ell(...p(i),.016,.016,.016,0x3e261f)
  if(i===edge.length-3)b.ell(...p(i+1),.016,.016,.016,0x3e261f)
 }
 for(const side of [-1,1]){
  b.beam([side*.384,.19,.956],[side*.509,.188,.791],.026,ebony,7)
  b.box(side*.273,.366,.881,.163,.019,.006,color)
  for(const y of [.21,.533]){
   b.beam([side*.383,y,.874],[side*.383,y,.884],.011,brass,12)
   b.box(side*.383,y,.873,.014,.002,.002,ebony)
  }
 }
 const glyphs={
  '0':['02860'],'1':['317','68'],'2':['025368'],'3':['0286','35'],'4':['035','28'],
  '5':['203586'],'6':['206853'],'7':['027'],'8':['02860','35'],'9':['6853025'],
  K:['06','2348'],M:['60428'],H:['06','28','35'],'/':['62'],S:['203586'],'-':['35']
 }
 // Outline strokes on the dial. No separate text texture or screen overlay.
 const points=[[0,0],[1,0],[2,0],[0,2],[1,2],[2,2],[0,4],[1,4],[2,4]]
 function lettering(text,x,y,size,tone){
  const u=size/4,w=u*.35
  for(let j=0;j<text.length;j++){
   const X=x+u*(1+(text.length-1-2*j)*1.6)
   for(const line of glyphs[text[j]]){
    for(let k=1;k<line.length;k++){
     const [a,c]=points[line[k-1]],[d,e]=points[line[k]],r=w/hypot(d-a,e-c)
     const corner=(p,q,s)=>[X-u*p+s*(e-c)*r,y+u*(2-q)-s*(d-a)*r,cz-.002]
     b.quad(corner(a,c,1),corner(d,e,1),corner(d,e,-1),corner(a,c,-1),tone)
    }
   }
  }
 }
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 function dial(x,r,id,nums,units){
  const light=id===1,ink=light?ebony:ivory
  const disc=(a,z,d,c)=>b.beam([x,cy,cz+z],[x,cy,cz+d],r*a,c,44)
  disc(1,.023,.049,ebony);disc(.969,.011,.024,brass)
  disc(.9,.003,.013,0x503a2a);disc(.865,0,.005,light?0xf4e3bf:id===0?0x1b2124:0x19303a)
  const at=(a,len)=>[x-r*len*sin(a),cy+r*len*cos(a),cz-.002]
  for(let j=0;j<=24;j++){
   const a=(j/12-1)*span,major=j%6===0
   const tone=id===0&&j>=21?0xff6c41:id===2&&j<6?0x75c4dc:ink
   b.beam(at(a,.821),at(a,major?.674:.749),major?.0022:.0012,tone,5)
   if(major){
    const [u,v]=at(a,.519)
    lettering(String(nums[j/6]),u,v,.014,ink)
   }
  }
  lettering(units,x,cy-r*.598,.012,ink)
  const pin=batch()
  pin.beam([0,-.021,0],[0,r*.733,0],.0049,light?0xa62b18:0xff9b51,7,.0016)
  pin.ell(0,0,-.002,.009,.009,.004,brass,12,5)
  pin.ell(0,0,-.006,.004,.004,.002,ebony,9,4)
  const arm=pin.attach(seat,material,['地速','海拔','升降率'][id])
  arm.position.set(x,cy,cz-.01)
  return arm
 }
 const speed=dial(.241,.105,0,[0,60,120,180,240],'KM/H')
 const altitude=dial(0,.115,1,[0,150,300,450,600],'M')
 const climb=dial(-.241,.105,2,[-20,-10,0,10,20],'M/S')
 return p=>{
  speed.rotation.z=span*clamp(abs(p.v)*3.6/120-1,-1,1)
  altitude.rotation.z=span*clamp(p.y/300-1,-1,1)
  climb.rotation.z=span*clamp(p.vy/20,-1,1)
 }
}
function fit(unit){
 const {model,glide}=unit
 const seat=new T.Group(),b=batch()
 seat.name='試飛・座面'
 if(glide){
  // The deck is the reference plane. Never fit the runway seat onto it.
  seat.name='滑翔翼・腳踏原點'
  seat.position.set(0,rest92.y+.49,rest92.z)
  seat.userData.grip89={x:yoke92.x,y:yoke92.y-.49,z:yoke92.z,standing:true}
  model.add(seat);unit.seat=seat
  return
 }
 seat.position.set(0,.49,-1.12)
 const walnut=0x643d25,brass=0xcc9e55,leather=0x89482e,iron=0x343836
 b.box(0,-.082,.015,.61,.14,.51,walnut)
 b.ell(0,-.031,.03,.31,.048,.24,leather,16,6)
 b.box(0,.17,-.245,.53,.45,.064,leather)
 for(const s of [-1,1]){
  b.beam([s*.246,-.118,-.19],[s*.23,.397,-.262],.026,brass,7)
  b.beam([s*.216,-.09,.18],[s*.232,-.38,.57],.036,walnut,7)
  b.beam([s*.21,-.38,.57],[s*.22,-.37,.74],.06,iron,8)
  b.beam([s*.227,-.137,-.195],[s*.22,-.37,.57],.024,brass,7)
 }
 // In seat metres. The former 72 mm thick bar sat ahead of the
 // fingertips. Share the physical centreline with the pilot's wrist IK.
 const {y,z}=seat.userData.grip89={y:.264,z:.294}
 b.beam([0,-.34,.55],[0,y,z],.019,iron,10)
 b.beam([-.199,y,z],[.199,y,z],.0115,walnut,14)
 b.beam([-.064,y,z],[.064,y,z],.018,brass,12)
 for(const s of [-1,1]){
  b.beam([s*.098,y,z],[s*.188,y,z],.0122,leather,14)
  b.beam([s*.19,y,z],[s*.201,y,z],.014,brass,12)
 }
 {
  unit.original=model.geometry
  unit.cockpit=courier(unit.color,false,false,true).geometry()
  unit.prop=model.getObjectByName('螺旋槳')
  if(!unit.prop){
   const blade=batch();airscrew(blade)
   unit.prop=blade.attach(model,model.material,'試飛・螺旋槳',true)
  }
  unit.panel=panel97(b,seat,unit.color)
 }
 b.attach(seat,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'皮座與操縱桿',true)
 model.add(seat)
 unit.seat=seat
}
export function localFlight(scene){
 const fleet=aircraft(scene),eye=V()
 let f=null,unit=null,plan=null,base=null
 // Interpolate visual transforms only. Physics, navigation and input stay at 60 Hz.
 // Coastal breeze climbs the windward face. Two elevation samples every
 // 1/8 second are enough at gliding speed. No extra terrain pass for planes.
 let liftClock=0,liftTarget=0
 function ridgeWind(dt){
  if((liftClock-=dt)<=0){
   liftClock=.125
   const a=height(f.x-17,f.z-24),b=height(f.x+17,f.z+24)
   const slope=clamp((b-a)/58.82,-.23,.71)
   const altitude=1-smooth((f.y-(a+b)*.5-64)/182)
   const wind=clamp(daylight.wind,.55,1.3)
   liftTarget=slope*4.28*altitude*wind
  }
  f.ridge=ease(f.ridge,liftTarget,1.41,dt)
  return f.ridge
 }
 const previous={},pose={},linear=['x','y','z','v','vy','pitch','bank','turn','age'],angular=['yaw','prop']
 function remember(){
  for(const k of linear)previous[k]=f[k]
  for(const k of angular)previous[k]=f[k]
 }
 function pick(p,t){
  if(f||!p||![p.x,p.y,p.z].every(Number.isFinite))return null
  let best=null,limit=Infinity
  for(const u of fleet){
   const {model,id,glide,origin:o,parked}=u
   if(!model.visible||!model.parent||abs(p.y-o.y)>5.1)continue
   const near=hypot(p.x-o.x,p.z-o.z)
   if(near>(glide?9.6:11.5)&&!(!parked&&reached(p,u.stop)))continue
   if(!parked){
    // Do not commandeer an E demonstration while it is off the ground.
    if(Number.isFinite(t)&&elapsed(id,t)<(glide?cycle:13))continue
    if(model.position.y&&hypot(model.position.x+u.owner.position.x-o.x,model.position.z+u.owner.position.z-o.z)>.16)continue
   }
   if(near<limit){limit=near;best=u}
  }
  return best
 }
 function near(pos,t){
  const u=pick(pos,t)
  return u?{label:u.label,id:u.id,x:u.origin.x,z:u.origin.z}:null
 }
 function begin(pos,t){
  const u=pick(pos,t)
  if(!u)return false
  unit=u
  if(!u.seat)fit(u)
  const m=u.model
  m.userData.piloted77=true
  scene.add(m);m.visible=u.seat.visible=true
  if(u.prop){m.geometry=u.cockpit;u.prop.visible=true}
  base=u.roll?.at(u.roll.length)??u.origin
  f={...u.origin,id:u.id,label:u.label,v:0,vy:0,bank:0,pitch:0,turn:0,prop:0,phase:'ready',
   returning:false,assist:false,age:0,d:0,glide:u.glide}
  if(f.glide){liftClock=liftTarget=f.ridge=0}
  remember();frame(t)
  return true
 }
 function leave(){
  if(!unit)return false
  const {model:m,origin:o,owner,seat,prop,original,parked}=unit
  seat.visible=false
  owner.add(m)
  m.position.set(o.x,o.y,o.z);owner.worldToLocal(m.position)
  m.rotation.set(0,angle(o.yaw-owner.rotation.y),0,'YXZ')
  if(prop){m.geometry=original;prop.visible=!parked;prop.rotation.z=0}
  m.userData.sailControls77?.(0,0,0,0)
  delete m.userData.piloted77
  f=unit=base=plan=null
  return true
 }
 function home(){
  if(!f||['final','dock','taxiIn'].includes(f.phase))return false
  f.returning=!f.returning
  if(!f.returning){plan=null;if(f.phase==='return')f.phase='air'}
  return true
 }
 function taxiStep(dt,back){
  const r=unit.roll,left=max(0,r.length-f.d)
  f.v=step(f.v,min(back?4.2:6.1,back?sqrt(3.9*left):7),dt*2.96)
  f.d=min(r.length,f.d+max(f.v,.04)*dt)
  Object.assign(f,r.at(back?r.length-f.d:f.d))
  f.y=height(f.x,f.z)+1.84
  if(f.d===r.length){
   if(back){leave();return 'home'}
   f.phase='launch';f.d=0
  }
 }
 function settleGear(){
  if(f.glide)return
  // The main tyres extend to z=2.02 and the tailwheel to z=-5.971.
  // Reserve their swept depth while pitching up or flaring onto the strip.
  const gap=max(0,f.y-height(f.x,f.z)-1.84)
  f.pitch=clamp(f.pitch,-atan2(gap,2.03),atan2(gap,6))
 }
 function takeoff(dt){
  const gl=f.glide,threshold=gl?7:36
  f.v=step(f.v,gl?21:38,dt*(gl?8.2:7.45))
  f.d+=dt*f.v
  f.x=base.x+sin(f.yaw)*f.d;f.z=base.z+cos(f.yaw)*f.d
  const climb=gl?7.2:12.4
  f.vy=vertical(f.vy,f.d>threshold?climb:0,2.65,dt)
  f.y=max(f.y+f.vy*dt,height(f.x,f.z)+(gl?1.17:1.84))
  f.pitch=ease(f.pitch,atan2(f.vy,max(17,f.v))+.036*smooth((f.d-threshold+6)/12),4,dt)
  settleGear()
  if(f.d>(gl?122:226)){f.phase='air';f.d=0}
 }
 function cruise(dt,input){
  const {drive=0,strafe=0,rise=0,boost=false}=input
  const gl=f.glide,approachSpeed=gl?15:25
  if(f.x<390||f.z<390||f.x>10810||f.z>7410)f.returning=true
  const trim=f.returning?approachSpeed:gl?drive>0?(boost?29:24):drive<0?13.5:19:
   drive>0?(boost?58:46):drive<0?22:35
  // Exchange height for airspeed in a dive. Retain control authority at
  // minimum trim and the unmodified calibrated speed on final approach.
  const speed=gl&&!f.returning?clamp(trim-3.41*clamp(rise,-1,1)-.83*abs(f.bank),12.3,31.5):trim
  f.v=step(f.v,speed,(gl?4.5:8.4)*dt)
  if(f.returning&&abs(f.v-approachSpeed)<.1&&abs(f.bank)<.1){
   plan=approach(f,base,gl)
   f.phase='return';f.d=0
   return
  }
  const target=f.returning?0:clamp(strafe,-1,1)*(gl?.79:.94)
  f.bank=ease(f.bank,target,3.41,dt)
  const rate=-9.81*tan(f.bank)/max(12,f.v)
  f.yaw=angle(f.yaw+rate*dt)
  const up=gl?9.2:18,down=gl?10:16
  let desired=f.returning?0:clamp(rise,-1,1)*(rise>0?up:down)
  if(gl&&!f.returning){
   const wind=ridgeWind(dt)
   const sink=.56+.0082*(f.v-17)**2+.85*(1/cos(f.bank)-1)
   desired+=clamp(1-abs(rise),0,1)*(wind-sink)
  }
  // Sweep the projected turn, accounting for climb rate rather than waiting
  // for a collision under the centre of the fuselage.
  let low=0
  for(let i=0;i<=9;i++){
   const t=i*.55,dist=t*f.v,a=f.yaw+rate*t*.5
   const x=f.x+sin(a)*dist,z=f.z+cos(a)*dist
   low=max(low,clearance(x,z)-max(0,t-1.21)*up*.68)
  }
  f.assist=f.y<low+3&&desired<0
  const ceiling=hypot(f.x-1240,f.z-2700)<850?280:gl?405:544
  const vy=clamp(max(min(desired,(ceiling-f.y)*.65),(low-f.y)*.91),-down,up)
  f.vy=vertical(f.vy,vy,2.9,dt,f.y<low-5?3.7:0)
  f.x+=sin(f.yaw)*dt*f.v;f.z+=cos(f.yaw)*dt*f.v
  f.y+=f.vy*dt
  f.pitch=ease(f.pitch,atan2(f.vy,f.v)+(gl?.028:.052),3.2,dt)
 }
 function inbound(dt){
  f.d=min(plan.length,f.d+dt*f.v)
  const p=plan.at(f.d),target=plan.target(f.d+f.v*.74)
  f.x=p.x;f.z=p.z;f.yaw=p.yaw
  f.bank=ease(f.bank,-Math.atan(p.k*f.v*f.v/9.81),4.1,dt)
  f.vy=vertical(f.vy,clamp((target-f.y)*1.5,-12,13),3.8,dt)
  f.y+=f.vy*dt;f.pitch=ease(f.pitch,atan2(f.vy,f.v)+.04,3.2,dt)
  if(f.d===plan.length){
   f.phase='final';f.d=0;f.yaw=plan.yaw
   f.entry=f.y;f.approachGradient=f.vy/max(1,f.v);f.assist=false
  }
 }
 function finalStep(dt){
  const gl=f.glide,dist=plan.distance,ground=gl?154:76.84
  const wheels=gl?1.87:unit.parked?158-unit.modelHomeU:112
  const remaining=max(0,dist-f.d)
  f.v=min(f.v,sqrt(2*(gl?4.84:2.62)*remaining))
  f.d=min(dist,f.d+max(f.v,.04)*dt)
  const left=dist-f.d,ratio=clamp((left-wheels)/(dist-wheels),0,1)
  // Cubic Hermite descent. Match the incoming climb gradient, rather
  // than switching instantly from level flight to a steep descent.
  const lead=f.approachGradient*(dist-wheels)
  const y=ground+(f.entry-ground)*smooth(ratio)+lead*ratio*ratio*(1-ratio)
  f.vy=(y-f.y)/dt;f.y=y
  f.x=base.x-sin(plan.yaw)*left;f.z=base.z-cos(plan.yaw)*left
  f.pitch=ease(f.pitch,atan2(f.vy,max(12,f.v))+.052*smooth(ratio*11),4,dt)
  if(gl&&left<3.281)f.pitch*=Math.pow(smooth((left-1.7)/1.581),60*dt)
  settleGear()
  f.bank=ease(f.bank,0,3.9,dt)
  if(left===0){
   f.v=f.vy=f.bank=f.pitch=f.d=0
   f.phase=unit.parked?'taxiIn':'dock'
  }
 }
 function stepFlight(dt,input){
  f.age+=dt
  f.prop=(f.prop+dt*(f.phase==='dock'?0:6+min(1,f.v/21)*54))%(2*PI)
  if(f.phase==='ready'){
   if(f.returning){leave();return 'home'}
   if(input.drive>0)f.phase=unit.parked?'taxiOut':'launch'
  }else if(f.phase==='taxiOut'||f.phase==='taxiIn')return taxiStep(dt,f.phase==='taxiIn')
  else if(f.phase==='launch')takeoff(dt)
  else if(f.phase==='air')cruise(dt,input)
  else if(f.phase==='return')inbound(dt)
  else if(f.phase==='final')finalStep(dt)
  else if(f.phase==='dock'){
   f.d+=dt
   if(f.glide){f.turn=PI*smooth(f.d/3.7);f.yaw=f.turn}
   if(f.d>=(f.glide?3.7:.6)){leave();return 'home'}
  }
 }
 function tick(dt,input={},t){
  if(!f||!Number.isFinite(dt)||dt<=0)return
  const n=Math.ceil(min(dt,.25)*60),h=min(dt,.25)/n
  for(let i=0;i<n;i++){
   remember()
   if(stepFlight(h,input)==='home')return 'home'
  }
 }
 function hint(){
  if(f.phase==='ready')return (f.glide?'W 放飛滑翔翼':'W 滑跑起飛')+'　·　V 切換視角　·　B 下機'
  if(f.phase==='taxiOut'||f.phase==='launch')return (f.returning?'起飛後自動回航':'離地後可自由轉向')+'　·　V 切換視角　·　B 結束'
  if(['final','dock','taxiIn'].includes(f.phase))return (f.glide?'對準回收轉台':'進場降落，滑回停機位')+'　·　B 結束'
  if(f.returning)return '自動回航　·　Q 或移動鍵接手　·　V 切換視角　·　B 結束'
  return (f.assist?'地形保護　·　':f.glide&&f.ridge>1.31&&f.vy>.35?'迎風上升　·　':'')+'W S 變速　A D 轉彎　空白上升　X 下降　V 換視角　W + Q 回航　B 結束'
 }
 function frame(t=0,alpha=1){
  if(!f)return null
  const u=clamp(alpha,0,1)
  for(const k of linear)pose[k]=previous[k]+(f[k]-previous[k])*u
  for(const k of angular)pose[k]=previous[k]+angle(f[k]-previous[k])*u
  const {model:m,seat,prop}=unit
  m.position.set(pose.x,pose.y,pose.z);m.rotation.set(-pose.pitch,pose.yaw,pose.bank,'YXZ')
  if(prop){prop.rotation.z=pose.prop;unit.panel(pose)}
  if(f.glide){
   const gap=f.phase==='air'||f.phase==='return'?3:hypot(pose.x-unit.origin.x,pose.z-unit.origin.z)
   m.userData.sailControls77?.(min(1,pose.v/14),t+pose.age-f.age,-pose.pitch,pose.bank,pose.turn,gap)
  }
  const float=f.glide?smooth((pose.v-7)/15):0
  if(f.glide)seat.localToWorld(eye.set(0,.442-.031*float,.017+.051*float))
  else seat.localToWorld(eye.set(0,.83,.095))
  return {seat,eye,pose,float,cockpit:!!unit.panel,radius:f.glide?6.57:11.2,hint:hint()}
 }
 return {near,begin,tick,home,leave,frame,get render(){return f?{...pose}:null},get state(){return f}}
}
