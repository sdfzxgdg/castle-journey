import {excursion} from './sky116/tour.mjs.js'
import {skyMemory110} from './sky-memory110.mjs.js'
import {skyX,skyZ,skyBase} from './atlas.mjs.js'
import {ashlar} from './art/sky-ashlar.mjs.js'
import {liftCage} from './art/sky-threshold.mjs.js'
import {ringPlan} from './interior-ink52.mjs.js'
import {astrolabe} from './art/astrolabe.mjs.js'
import {skyRain} from './sky-rain100.mjs.js'
import {daylight} from './almanac.mjs.js'
import {rookery} from './inhabitants/rookery.mjs.js'
import {hangingGarden} from './inhabitants/canopy.mjs.js'
import {castings} from './art/moon52-cast.mjs.js'
import {moonGarden} from './art/oldcity.mjs.js'
import {patina} from './patina.mjs.js'
// The private D8 city owns both its floor and its movement solver. The only
// transition is the lift landing in the Moon-spring garden. No save IO here.
import {createModel} from './assets/late/models/10/scape.mjs.js?v=137s5'
import {createLaputaGardener,makeGardenerFlowers,PASS_SECONDS} from './assets/actors/laputa-gardener-r40/rig.mjs.js'
const {sin,cos,atan2,hypot,min,max,abs,round,PI}=Math
const dist=([x,y,z],[a,b,c])=>hypot(x-a,y-b,z-c)
// A single ward lives on the island, both while circling it and while
// walking. Only the blind turn into the buried aqueduct has a private set.
const cities=new WeakMap()
export const upperGate={x:skyX,z:skyZ+404,y:skyBase+76.08,label:'南泊台入城坡口'}
export const atPier=(p,s)=>s?.profile==='sky'&&abs(s.y-upperGate.y)<.42&&
 abs(s.x-skyX)<22&&abs(s.z-(skyZ+411))<21&&abs(p.x-skyX)<21&&p.z>skyZ+388&&p.z<skyZ+432&&abs(p.y-upperGate.y)<.53
export const onRamp=(p,s)=>atPier(p,s)&&abs(p.x-upperGate.x)<=3.21&&abs(p.z-upperGate.z)<=2.61
export function enterCourts(scene,from=null){
 const ward=cities.get(scene)
 if(!ward)throw Error('無法找到高城升降台')
 ward.enter(from)
 return ward
}
export function* skywalk(T,island=null,world=null){
 const city=yield* createModel(T)
 yield
 const scene=new T.Scene(),walker=city.createWalk()
 const origin=walker.start('stand').slice()
 scene.background=new T.Color(0xa3d9e1)
 scene.fog=new T.FogExp2(0xc8e2ea,.00165)
 const sun=new T.DirectionalLight(0xffe9c2,2.14),hemi=new T.HemisphereLight(0xfffcf0,0xb0b69a,1.84)
 const rim=new T.DirectionalLight(0xc2e4ff,.83)
 rim.position.set(-7,4,-8)
 const bounce=new T.DirectionalLight(0xffe5ab,1.28);bounce.position.set(3,5,8);scene.add(bounce)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:2,far:107})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00034;sun.shadow.normalBias=.023;sun.shadow.radius=2
 scene.add(sun,sun.target,hemi,rim)
 const integrated=!!island
 function seat(inWard){
  if(integrated&&inWard){
   island.add(city.root)
   city.root.position.set(0,skyBase,0)
  }else{
   scene.add(city.root)
   city.root.position.set(0,0,0)
  }
 }
 seat(true)
 let inTown=true,active=false
 const eye=new T.Vector3(),at=[0,0,0]
 const body={stage:'foot',s:{profile:'sky'},eye,foot:new T.Vector3()}
 const tour=excursion(body)
 const branch=()=>!inTown||walker.inside()
 const local=x=>integrated&&inTown?x:0
 const floor=(x,z)=>{
  if(tour.active)return tour.floor(x,z)
  const y=walker.lensFloor(x-local(skyX),z-local(skyZ))
  return (Number.isFinite(y)?y:walker.p[1])+local(skyBase)
 }
 const elbow=(x,y,z)=>walker.lensHit(x-local(skyX),y-local(skyBase),z-local(skyZ))
 const branchGround=(x,z)=>({y:floor(x,z)})
 const blocks=(x,y,z)=>abs(y-skyBase-253.5)<1.55&&memory.pond(x-skyX,z-skyZ)||abs(y-skyBase-gy)<4.85&&(lift.solid(x-skyX,z-skyZ)||
  y<skyBase+gy+2.83&&y>skyBase+gy-.24&&(rain.solid(x-skyX,z-skyZ)||memory.solid(x-skyX,z-skyZ)))
 const tiles=[]

 // Retire the independent dome and the faceted cloud deck.
 city.group.traverse(m=>{
   if(!m.isMesh)return
   const k=parseInt(m.name)
   // The last indices in batch 34 were temporary floor markings for the
   // vacant study. Leave the sky court, columns and walking data intact.
   if(k===34&&Number.isInteger(city.upper.markerIndexStart))
    m.geometry.setDrawRange(0,city.upper.markerIndexStart)
   if(k===16||k===17){m.visible=false;return}
   // Keep the embossed old upper-court vertices. Only the building stone
   // takes the same joint width, hue and weathering as the exposed facade.
   if([3,4,5,6,7,12,19,20,21,22,23,24,25,26,27,28,29,33,36].includes(k)){
    m.material=ashlar(m.geometry.attributes.path52?'path':[3,4,5,7,12,19,20,27,28,29].includes(k)?'city':'pier')
    if(m.geometry.index.count>17000)tiles.push(m)
   }else if(k<=41&&k!==40)patina(m,[8,9,10,11,14,32,37,41].includes(k)?'green':'wall')
   m.castShadow=[3,4,5,7,8,12,13,14,15,19,20,26,27,28,29,30,34,36,39,41].includes(k)
   m.receiveShadow=[3,4,5,6,7,8,11,12,13,19,20,22,23,24,25,28,32,33,34,36,37,38].includes(k)
 })
 // Ground the archived mechanical gardener in its reserved, level meadow.
 const gx=20.45,gz=-67.5,gy=walker.floor(gx,gz,234.04),angle=.18
 const ground=(u,v)=>walker.floor(gx+u*cos(angle)+v*sin(angle),gz+v*cos(angle)-u*sin(angle),gy)-gy
 const bed=new T.Group()
 bed.position.set(gx,gy,gz);bed.rotation.y=angle
 city.group.add(bed)
 yield
 const gardener=createLaputaGardener(T,bed,{ground,flowerGround:ground})
 gardener.root.userData.subject104='機械守衛'
 castings(gardener)
 makeGardenerFlowers(T,bed,ground)
 const flock=rookery(T,gardener,bed,ground,PASS_SECONDS)
 yield
 const newLeaves=moonGarden(city,walker,gx,gz,gy)
 newLeaves(origin)
 // Two ends of one mechanism. The upper aperture is set just behind
 // the walking line, so the outward view frames the same path and keeper.
 const yaw=atan2(gx-origin[0],gz-origin[2])+.14,pitch=-.065
 const bearing=yaw+PI
 const lift=liftCage(T,city.group,origin[0],origin[2],bearing,origin[1],.618)
 let stamp=0,walked=0,stuck=0,face=null
 const day=new T.Color(0xa3d9e1),sunset=new T.Color(0xeaa377),night=new T.Color(0x142d4b)
 const duskSun=new T.Color(0xffaa5d),moon=new T.Color(0xaacaff),dim=new T.Color(0x426497)
 const haze=new T.Color(0xffe6c2)
 function lighting(){
  const {heat,dusk,night:blue,cloud}=daylight
  scene.background.copy(day).lerp(sunset,dusk*.79).lerp(night,blue)
  scene.fog.color.copy(scene.background).lerp(haze,(1-blue)*.292)
  scene.fog.density=.00165+cloud*.00043
  sun.color.setHex(0xffe9c2).lerp(duskSun,dusk).lerp(moon,blue)
  sun.intensity=(.55+1.68*heat)*(1-.39*cloud)
  hemi.intensity=.716+.887*heat
  hemi.color.setHex(0xffffef).lerp(moon,blue)
  hemi.groundColor.setHex(0xb1b797).lerp(dim,blue)
  bounce.color.setHex(0xffe5ab).lerp(moon,blue)
  bounce.intensity=.386+.672*heat
  rim.intensity=.272+.457*heat
 }
 // Keep traversed points, including stairs and side passages. A direct
 // bearing to the exit would send players through the trunk and walls.
 let homePoint=origin,viaPier=false
 const trail=[homePoint]
 // Derive the turns from the archived, walkable network, including its height.
 const top=city.upper.itinerary.slice(0,158).map(v=>v.p)
 function nearest(points,p){
  let k=0,best=Infinity
  for(let j=0;j<points.length;j++){const d=dist(points[j],p);if(d<best){best=d;k=j}}
  return k
 }
 const loop=city.itinerary.map(v=>v.p),start=nearest(loop,origin)
 const join=nearest(loop.slice(0,start),top[0])
 const fromLift=loop.slice(join,start+1).reverse().concat(top)
 // Long colonnade chords otherwise send nearest-point steering back
 // to the previous end of the same segment on every frame.
 const fromPier=[loop[0]]
 for(let j=1;j<=join;j++){
  const a=loop[j-1],b=loop[j],n=Math.ceil(dist(a,b)/1.586)
  for(let i=1;i<=n;i++)fromPier.push(b.map((v,k)=>a[k]+(v-a[k])*i/n))
 }
 const splice=fromPier.length
 fromPier.push(...top)
 let steps=fromLift
 yield
 const drift=hangingGarden(T,city,walker,steps)
 yield
 const chamber=astrolabe(city,walker)
 const rain=skyRain(city)
 yield
 const memory=skyMemory110(city,chamber.plan)
 // The south slope meets the sky bridge before the memorial. Follow
 // the existing ring up to the stone, then retrace it on the way out.
 const shrine=nearest(fromLift,[51.25,234.08,0])
 const detour=fromLift.slice(shrine,start-join).reverse()
 const southernVisit=fromPier.slice(0,splice).concat(detour)
 const viaShrine=detour.slice().reverse().concat(fromPier.slice(splice-1))
 let turn=1,returning=false,unanswered=null
 const exitOpen=()=>dist(homePoint,walker.p)<=(viaPier?.34:4.55)&&walker.scene==='city'
 const exitName=()=>viaPier?'南泊台':'月泉升降口'
 function mission(){
  if(exitOpen()&&(memory.has('atlas110')||tour.visited))return '重訪　·　E 直達城內九層'
  if(returning)return memory.near(walker.p)==='atlas110'?'星圖已亮　·　E 探索城內九層':'星圖已亮　·　回'+exitName()
  if(!memory.has('bloom110'))return '1 / 4　到古樹守望碑獻花'
  if(!memory.has('basin110'))return '2 / 4　喚醒水鏡蓮池'
  return chamber.chosen()?'4 / 4　進控制室轉動渾儀':'3 / 4　到東廊尋找螢石'
 }
 function nextSite(){
  if(!memory.has('bloom110'))return '古樹守望碑'
  if(!memory.has('basin110'))return '水鏡蓮池'
  return chamber.chosen()?'飛行石控制室':'東廊'
 }
 function ahead(){
  if(tour.active)return tour.ahead()
  const p=walker.p
  // If the player walks through an unlit stop by hand, guide them back
  // on the trail they actually walked rather than cutting across the pond.
  if(returning||unanswered&&!memory.has(unanswered)&&memory.near(p)!==unanswered){
   if(exitOpen())return null
   const facing=guideYaw()
   return {x:p[0]+sin(facing),z:p[2]+cos(facing),facing,az:facing,tilt:.09,label:returning?exitName():nextSite()}
  }
  // Let a single W + Q stop for the interaction; the ordinary movement
  // keys remain free to walk past these landmarks.
  const here=memory.near(p)
  if(here&&(!memory.has(here)||here==='atlas110'))return null
  if(chamber.chosen())return chamber.ahead()
  if(chamber.atEast())return null
  if(walker.scene!=='city')return null
  if(turn>=steps.length||dist(p,steps[turn])>7.7)turn=nearest(steps,p)
  while(turn<steps.length&&hypot(steps[turn][0]-p[0],steps[turn][2]-p[2])<.118&&abs(steps[turn][1]-p[1])<1)turn++
  if(turn>=steps.length||dist(p,steps[turn])>9){
   if(trail.length<2)return null
   const facing=guideYaw()
   return {x:p[0]+sin(facing),z:p[2]+cos(facing),facing,az:facing,tilt:.06,label:'沿來路接回主徑'}
  }
  const n=steps[turn],sight=steps[min(turn+4,steps.length-1)]
  const slope=viaPier&&steps!==viaShrine&&turn<splice-1
  const label=slope?(n[1]<137?'曙光坡':n[1]<144?'南市集':n[1]<192?'高架長坡':n[1]<207?'蓄水花園':'環樹石橋'):nextSite()
  return {x:n[0],z:n[2],label,facing:atan2(n[0]-p[0],n[2]-p[2]),az:atan2(sight[0]-p[0],sight[2]-p[2]),tilt:.028-atan2(sight[1]-p[1],max(1,hypot(sight[0]-p[0],sight[2]-p[2])))*.77}
 }
 function trace(){
   const p=walker.p
   if(dist(p,homePoint)<(viaPier?.23:1.85)){trail.length=1;walked=0;return}
   while(trail.length>1&&dist(p,trail[trail.length-2])<1.02){
     const last=trail.pop()
     walked-=dist(last,trail.at(-1))
   }
   const d=dist(p,trail.at(-1))
   if(d<.86)return
   // A genuine loop can also rejoin an earlier trace at the same height.
   for(let i=trail.length-5;i>=0;i--){
    if(dist(p,trail[i])<.61){
     while(trail.length>i+1){const last=trail.pop();walked-=dist(last,trail.at(-1))}
     return
    }
   }
   trail.push(p.slice());walked+=d
 }
 function guideYaw(){
   if(tour.active)return tour.ahead()?.facing??0
   const p=walker.p
   let k=trail.length-1
   while(k>0&&dist(p,trail[k])<1.03)k--
   const q=trail[k]
   if(k===0&&dist(p,homePoint)<(viaPier?.08:1.1))return viaPier?0:yaw
   return atan2(q[0]-p[0],q[2]-p[2])
 }
 // Leave the sightline to the flowers, pool or stars clear once the
 // traveller stops to look. The user's own orbit always takes priority.
 let viewing=null,blend=0
 function framing(az,tilt,aspect,manual){
  if(tour.active)return manual?null:tour.framing(az,tilt,aspect)
  if(manual||!blend)return null
  const w=blend*Math.min(1,aspect*.86)
  return {az:az+.155*w,tilt:tilt+.092*w,side:(branch()?.19:.39)+.69*w,rise:1.08*w}
 }
 function tick(dt,input={},time){
   if(tour.active){body.localFloor=branchGround;tour.tick(dt,input);return}
   const {drive=0,strafe=0,boost=false,yaw:a=yaw}=input
   const amount=hypot(drive,strafe),move=min(.1,max(0,dt))*(boost?6.3:2.68)/max(1,amount)
   if(amount>.01)viewing=null
   blend+=((viewing?1:0)-blend)*(1-Math.exp(-dt*8))
   if(!viewing&&blend<.001)blend=0
   if(amount>.01&&move>0){
    const dx=(sin(a)*drive-cos(a)*strafe)*move,dz=(cos(a)*drive+sin(a)*strafe)*move
    const [x,y,z]=walker.p
    const bump=(x,z)=>abs(y-252.1)<1&&memory.pond(x,z)||abs(y-gy)<3.55&&(hypot(x-gx-.08,z-gz-.45)<1.22||lift.solid(x,z)||rain.solid(x,z)||memory.solid(x,z))
    const ok=!bump(x+dx,z+dz)&&chamber.move(dx,dz)
    if(ok){
     trace();stuck=0
     const near=memory.near(walker.p)
     if(exitOpen()||memory.has(unanswered))unanswered=null
     if(!unanswered&&near&&!memory.has(near))unanswered=near
    }else stuck+=dt
   }else stuck=0
   const [x,y,z]=walker.p,d=hypot(x-gx,y-gy,z-gz)
   if(inTown!==(walker.scene==='city')){inTown=walker.scene==='city';seat(inTown)}
   if(!integrated||!inTown){
    sun.target.position.set(x,y,z)
    sun.position.copy(sun.target.position).addScaledVector(daylight.sun,52)
    lighting()
   }
   bed.visible=d<145
   stamp=Number.isFinite(time)?time:stamp+dt
   if(bed.visible)flock.tick(dt,stamp,walker.p,d)
   drift(stamp,walker.p);newLeaves(walker.p);chamber.tick(stamp,dt)
   rain.tick(stamp,dt,walker.p);memory.tick(dt,walker.p)
   lift(stamp)
   body.foot.set(x,y,z)
   if(inTown&&integrated){body.foot.x+=skyX;body.foot.y+=skyBase;body.foot.z+=skyZ}
   body.localFloor=branch()?branchGround:null
   eye.copy(body.foot);eye.y+=1.64
 }
 function read(group=false){
   if(tour.active)return tour.read()
   const [x,y,z]=walker.p,home=dist(homePoint,walker.p),canExit=exitOpen()
   const name=walker.place()||(y>250?'樹梢花庭':y>235?'凌空石橋':y>230?hypot(x,z)<60?'古樹環道':'月泉花園':y>198?'古樹懸橋':y>192?'高城花圃':y>144?'塔間長坡':y>136?hypot(x,z)<140?'垂根庭':'中城街道':y>78?'曙光坡':'巡城環道')
   const metres=round(max(home,walked+dist(walker.p,trail.at(-1))))
   const target=ahead()
   const hint=canExit?(viaPier?'E 回泊台':'E 搭升降梯回外環')+(returning?'　·　P 留下最後一張照片':'　·　W + Q 往'+(target?.label||nextSite())):
    (stuck>.3?'前方受阻，沿步道繞行　·　':'')+(target?'W + Q 往'+target.label:'往'+nextSite())
   const notes=memory.notes(walker.p)||chamber.read()||(!canExit&&!flock.query(walker.p)?rain.read(walker.p):null)
   if(returning&&!canExit){
    const prompt=(memory.near(walker.p)==='atlas110'?group?'P 取景、V 全員合照　·　':'P 拍下星圖　·　':'')+'W + Q 回'+exitName()+'　'+metres+' m'
    return {x,y:y+1.64,z,yaw,pitch,name:notes?.name||name,canExit,sky110:memory.read(walker.p),hint:prompt}
   }
   if(notes&&viaPier)notes.hint=notes.hint.replace('升降口','泊台')
   return {x,y:y+1.64,z,yaw,pitch,name,keeper:flock.query(walker.p)?flock.read():undefined,hint:!canExit&&flock.query(walker.p)?flock.hint()+'　·　W + Q 往'+nextSite():hint,canExit,sky110:memory.read(walker.p),...notes}
 }
 function annex(){
   if(tour.active||!active)return null
   const atDial=memory.near(walker.p)==='atlas110'&&memory.has('atlas110')
   // The original landing is a shortcut for return visits only.
   if(atDial||exitOpen()&&(memory.has('atlas110')||tour.visited))return [7,'home','月泉育苗庭']
   return null
 }
 function branch116(){
  const link=annex()
  if(!link)return
  blend=0;viewing=face=null
  const note=tour.open(link[0],link[1])
  tick(0)
  return note
 }
 function action(){
  if(tour.active){
   const result=tour.action()
   if(!tour.active&&memory.near(walker.p)==='atlas110')returning=true
   tick(0)
   return !tour.active&&returning?'回到控制室　·　W + Q 回'+exitName():result
  }
  const greeting=flock.hello(walker.p)
  if(greeting){face=flock.subject();return greeting}
  if(memory.notes(walker.p)){
   const reply=memory.action(walker.p)
   if(steps===southernVisit&&memory.has('bloom110')){
    steps=viaShrine;turn=nearest(steps,walker.p)
   }
   face=memory.subject();viewing=face
   return reply
  }
  const message=memory.action(walker.p,chamber.action())
  if(message&&memory.near(walker.p)==='atlas110'&&memory.has('atlas110'))returning=true
  if(!message&&!chamber.read()){
   const water=rain.action(walker.p)
   if(water){face=rain.subject();return water}
  }
  face=message?chamber.subject():null
  viewing=message&&memory.read(walker.p).near?face:null
  return message
 }
 function outside(p,t,refresh){
  if(active)return
  const x=p.x-skyX,y=p.y-skyBase,z=p.z-skyZ,d=hypot(x-gx,y-gy,z-gz)
  at[0]=x;at[1]=y;at[2]=z
  const dt=min(.1,max(0,t-stamp))
   rain.tick(t,dt,at);memory.tick(dt,at)
  if(refresh){
   bed.visible=d<145
   newLeaves(at)
  }
  // A distant island entering the frustum must not change every forest shader.
  chamber.lightAt(at)
  if(d<350){
   stamp=t
   if(bed.visible)flock.tick(dt,t,at,d)
   drift(t,at);lift(t);chamber.tick(t,dt,at)
  }
 }
 function reset(from){
  tour.leave()
  viewing=null;blend=0;returning=false;unanswered=null
  viaPier=!!from
  steps=viaPier?fromPier:fromLift
  walker.start(viaPier?'entry':'stand')
  homePoint=origin
  if(viaPier){
   const x=from.x-skyX,z=from.z-skyZ
   const y=walker.floor(x,z,from.y-skyBase)
   if(!Number.isFinite(y)||abs(y+skyBase-from.y)>.21)throw Error('南泊台踏面錯位')
   walker.p=[x,y,z]
   homePoint=walker.p.slice()
  }
  trail[0]=homePoint
  walker.inRoom=false
  if(!inTown){inTown=true;seat(true)}
  trail.length=1;turn=viaPier?0:1;stuck=walked=0;face=null
  tick(0)
 }
 function enter(from){active=true;reset(from)}
 function leave(){reset();active=false}
 tick(0)
 const liftSite={x:skyX+origin[0],y:skyBase+origin[1],z:skyZ+origin[2],a:bearing,scale:.618}
 const outerPlan=ringPlan(city,{x:gx,y:gy,z:gz,lift:origin},chamber.plan)
 const ward={liftSite,mission,annex,branch116,get scene(){return tour.scene||(integrated&&inTown?world:scene)},get eye(){return !tour.active&&integrated&&inTown?eye:null},
  floor,get localBlock(){return tour.active?tour.block:branch()?elbow:null},
  portrait112:()=>!tour.active&&memory.has('atlas110')&&memory.near(walker.p)==='atlas110'&&walker.p[0]<chamber.plan.x-4.32&&abs(walker.p[2]-chamber.plan.z)<.85,
  get active(){return active},get pier(){return viaPier},body,blocks,city,tiles,enter,leave,outside,
  read,tick,guideYaw,ahead,action,framing,restore110(ids){
   memory.restore(ids);tour.restore(ids)
   if(viaPier)steps=memory.has('bloom110')?fromPier:southernVisit
  },subject:()=>tour.active?tour.face:face,get plan(){return tour.active?tour.plan:outerPlan}}
 if(integrated)cities.set(world,ward)
 return ward
}
