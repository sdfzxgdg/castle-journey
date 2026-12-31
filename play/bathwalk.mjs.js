import {waiting115} from './inhabitants/visitor115.mjs.js'
// The owner's D8 inn, with its authored walking bounds, steps, boiler room and switches.
import {bathPlan} from './interior-ink52.mjs.js'
import {createModel} from './assets/early/assets/bathhouse-model.mjs.js'
import {riverHills,innSurface} from './art/bathlands.mjs.js'
import {bathCoast,westPier} from './art/bath-coast110.mjs.js'
import {lampInk} from './art/lamplight.mjs.js'
import {cedar77,forecourt77} from './art/inn77.mjs.js'
import {edge,entry,floorAt,crossing} from './crosswater.mjs.js'
import {rainline} from './rainline.mjs.js'
import {inn90} from './inn90.mjs.js'
import {innFloors92} from './inn-floors92.mjs.js'
import {daylight} from './almanac.mjs.js'
import {springHall} from './spring-hall.mjs.js'
import {bellLedge} from './inhabitants/bell-ledge.mjs.js'
import {redSpan} from './inhabitants/courtyard.mjs.js'
import {evening,corridor} from './inhabitants/lanterns.mjs.js'
export function bathwalk(T){
 const scene=new T.Scene(),inn=createModel(T,{operatorPresent:true,westPier}),{group,move,ground,apply}=inn
 const dusk=new T.HemisphereLight(0xffdee0,0x7c5262,1.18)
 const sun=new T.DirectionalLight(0xffbf89,1.62);sun.position.set(-54,55,64)
 const rim=new T.DirectionalLight(0xa5c4ff,.73);rim.position.set(33,23,-54)
 scene.fog=new T.FogExp2(0xcd9997,.0045)
 const twilight={value:0},clock={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(400,32,18),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{night:twilight,time:clock},
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;uniform float night,time;void main(){
    vec3 n=normalize(v);float h=smoothstep(0.,.67,n.y);
    vec3 high=mix(vec3(.139,.251,.475),vec3(.056,.057,.152),night);
    vec3 low=mix(vec3(1.,.661,.351),vec3(.789,.316,.292),night);
    vec3 c=mix(low,high,pow(h,.616));
    float x=max(dot(normalize(vec3(-1.,.078,.516)),n),0.);
    vec2 p=n.xz/max(.047,n.y+.151);p.x+=time*.003;
    float a=sin(p.x*2.8+sin(p.y*2.72))+sin(p.y*6.81+p.x*2.08)+.51*sin(p.y*12.52+p.x*3.48);
    float band=smoothstep(.51,2.11,a)*smoothstep(.0,.075,n.y)*(1.-smoothstep(.11,.56,n.y));
    c+=vec3(.257,.109,.08)*band;
    c+=vec3(1.,.403,.129)*(.644*pow(x,37.)+.672*pow(x,612.));
    c+=vec3(1.48,1.11,.558)*smoothstep(.99973,.99987,x);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 for(const mesh of group.children)if(mesh.name.startsWith('sky / indigo'))mesh.visible=false
 scene.add(group,sky,dusk,sun,rim)
 const heat={value:0}
 riverHills(scene)
 const art92=innSurface(group,clock,heat)
 // The boiler drums, walls, coal and tools all end at least a metre
 // below the solid guest floor. The outdoor bell and the stairs stay lit.
 const cellar=group.children.filter(m=>m.visible&&/^stoke:(?:stone|drum|bench|rack|lamps|tanks|coal|gallery|desk|pipepass)\b/.test(m.name))
 let cellarVisible=true
 function screenCellar(){
  const show=p.y<1.28||p.x>15.7||p.z>14.5
  if(show===cellarVisible)return
  cellarVisible=show
  for(const m of cellar)m.visible=show
 }
 for(const m of group.children){
  if(!m.isMesh||!m.material.isMeshStandardMaterial||m.material.emissiveIntensity>1.02)continue
  const deck=m.name.startsWith('bridge')
  if(deck||m.name.startsWith('main /')||m.name.startsWith('plinth')){
   if(deck||m.name==='main / gate | structure')cedar77(m.material,twilight,deck)
   else lampInk(m.material,twilight,'town','inn')
   m.receiveShadow=true;m.castShadow=!deck
  }
 }
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:145})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00026;sun.shadow.normalBias=.018;sun.shadow.radius=2;scene.add(sun.target)
 const street=crossing(T,scene,twilight),p={x:4,z:entry,y:floorAt(entry)+1.56},yaw=Math.PI,pitch=-.08
 street(p.z,0)
 const floors=innFloors92(T,scene,p,()=>guest.toBath())
 const line=rainline(scene,p,twilight),guest=springHall(scene,p,floors.shaft),ledge=bellLedge(scene),bridge=redSpan(scene)
 const coast=bathCoast(scene,p,inn,floors)
 const welcome=inn90(T,scene,p)
 let subjectFace=null
 line.tick(0,0,0)
 const stops=inn.stops.filter(o=>o.id!=='treads')
 const visitor115=waiting115(scene,ground,twilight)
 const life=evening(T,inn,scene),hall=corridor(p)
 const porch=forecourt77(scene,inn,twilight)
 // A short errand from the bridge. Keep free walking and the return route intact.
 let errand112=false
 function offer112(){errand112=true}
 function resume126({errand,brew}){
  errand112=errand
  if(brew)floors.restoreBrew126(brew)
 }
 const status126=()=>({errand:errand112,brew:floors.infusion()[0]||0})
 function pier112(){
  if(!errand112||p.z>61||p.z<42||p.x>7.1)return
  const side=p.x<2||Math.abs(p.z-44.8)<.16
  const x=side?-10.14:4,d=Math.hypot(x-p.x,44.8-p.z)
  if(side&&d<.23)return null
  const facing=Math.atan2(x-p.x,44.8-p.z)
  return {az:facing,facing,tilt:.04,label:'替小宵取藥'}
 }
 function ahead(back=false){
  if(!back){const path=pier112();if(path!==undefined)return path}
  if(line.selected())return line.guide(back)
  const dock=coast.guide()
  if(dock)return dock
  const upstairs=floors.guide(back)
  if(upstairs!==undefined)return upstairs
  const guide=welcome.guide(back)
  if(guide!==undefined)return guide
  if(guest.active())return guest.ahead(back)
  if(p.z<(back?61.9:edge))return hall(back)
  const a=Math.atan2(4-p.x,(back?entry+1:edge-1)-p.z)
  return {az:a,facing:a,tilt:back?.01:-.08,label:back?'隧道':p.z>96?'河灘':'橋頭'}
 }
 const near=()=>{
  let best=Infinity,target
  for(const o of stops){
   const d=Math.hypot(o.x-p.x,o.z-p.z)
   if(d<o.radius&&d<best){target=o;best=d}
  }
  return target
 }
 const effects={bell:0,feed:0,desk:0},desired={...effects}
 const exit=()=>p.z>entry-2
 function action(){
  subjectFace=null
  const rail=line.action()
  if(rail){subjectFace=line.subject();return rail}
  const upstairs=floors.action()
  if(upstairs){subjectFace=floors.subject();return upstairs}
  const desk=welcome.action(guest)
  if(desk){subjectFace=welcome.face();return desk}
  const warm=guest.action()
  if(warm){
   subjectFace=guest.subject()
   if(p.z< -8.01){floors.fromTop();return '俯看花燈大堂　·　Q + W 往升降機'}
   return warm
  }
  const delivered112=coast.read()?.herbBasket==='ready'
  const courier=coast.action()
  if(delivered112&&courier)errand112=false
  if(courier)return courier
  const flight=bridge.action(p)
  if(flight){subjectFace=bridge.subject();return flight}
  const o=near()
  if(!o)return ''
  if(o.id==='bell'){ledge.ring();subjectFace=ledge.look(p)}
  desired[o.id]=1-desired[o.id]
  return o.label+'　·　'+(desired[o.id]?o.action:'復位')
 }
 function tick(dt,input={}){
  const {drive=0,strafe=0,boost=false,yaw:a=yaw}=input,d=(boost?4.5:2.35)*dt/Math.max(1,Math.hypot(drive,strafe))
  const dx=d*(drive*Math.sin(a)-strafe*Math.cos(a)),dz=d*(drive*Math.cos(a)+strafe*Math.sin(a))
  if(input.returnInn)floors.returning()
  const hallWalk=!floors.owns()&&guest.active()
  const gx=hallWalk&&welcome.blocked(p.x+dx,p.z)?0:dx
  const gz=hallWalk&&welcome.blocked(p.x+gx,p.z+dz)?0:dz
  if(line.move(dx,dz)||floors.move(dx,dz)||guest.move(gx,gz)){
   // The connected station and guest floors have their own walking constraints.
  }else if(p.z+dz>=edge){
   p.z=Math.min(entry+1,p.z+dz)
   p.x=Math.max(1.65,Math.min(6.35,p.x+dx))
   p.y=floorAt(p.z)+1.56
  }else if(drive||strafe)move(p,dx,dz)
  street(p.z,dt,p.x)
  clock.value+=dt;heat.value=effects.feed
  line.tick(dt,dx,dz)
  welcome.tick(dt,heat.value)
  const status=welcome.state(),night=Math.max(daylight.night,daylight.dusk*.74)
  screenCellar();floors.tick(dt,night,status)
  const [scent,blend]=floors.infusion()
  guest.tick(dt,{scent,blend,temperature:status.temperature})
  art92?.(dt,p,guest.read(),night)
  ledge.tick(dt,p)
  bridge.tick(dt,p)
  visitor115(dt,p)
  coast.tick(dt)
  porch(p)
  sky.position.set(p.x,0,p.z)
  scene.fog.density=.0045-.00198*Math.min(1,Math.max(0,-(p.x+12)/81))
  sun.position.set(p.x-54,55,p.z+64);sun.target.position.set(p.x,0,p.z)
  sun.intensity=1.91-.72*twilight.value
  rim.intensity=.71+.22*twilight.value
  dusk.intensity=1.27-.21*twilight.value
  for(let key in desired){
   const gap=desired[key]-effects[key]
   if(!gap)continue
   effects[key]+=Math.sign(gap)*Math.min(Math.abs(gap),dt*1.75);apply(key,effects[key])
  }
  life.tick(dt,p,effects)
 }
 function read(){
  const rail=line.read()
  if(rail)return {...p,yaw,pitch,...rail,service:life.state(),canExit:false}
  const extra=floors.read()
  if(floors.owns()||extra.name)return {...p,yaw,pitch,inn90:welcome.state(),service:life.state(),...extra}
  const warm=guest.read()
  if(warm){
   const info=welcome.read(warm)
   if(p.z< -8.01&&extra.floor92.visit)info.hint='Q + W 往升降機　·　C + W 回紅橋'
   else if(p.z<17&&p.z>8.64&&!info.hint.startsWith('E'))info.hint='左側升降機　·　'+info.hint
   if(info.name==='東湯・清水閘'&&extra.floor92.blend>=1)info.hint=(extra.floor92.infusion===1?'松葉湯':'柚花湯')+'　·　'+info.hint
   return {...p,yaw,pitch,...info,service:life.state(),...extra}
  }
  if(p.z>=edge)return {...p,yaw,pitch,name:p.z>115?'林間草坡':p.z>96?'石灘':'燈火坡街',hint:'Q + W 穿過市街前往紅橋　·　'+(exit()?'E 回隧道':'C + W 循高路返回'),service:life.state(),canExit:exit()}
  const dock=coast.read()
  if(pier112()&&!dock)return {...p,yaw,pitch,name:'燈影湯屋・紅橋',hint:'W + Q 替小宵去西棧道取藥　·　B 回隧道外',canExit:false,service:life.state()}
  if(dock){
   if(!errand112&&dock.herbBasket==='idle'&&floors.infusion()[0])dock.hint='W + Q 沿紅橋往東湯　·　E 再送湯牌'
   return {...p,yaw,pitch,...dock,service:life.state(),canExit:false}
  }
  const flight=bridge.read(p)
  if(flight)return {...p,yaw,pitch,name:'燈影湯屋・紅橋',hint:'E 抬頭看紙鳥　·　Q + W 入內　·　C + W 回隧道',flight,service:life.state(),canExit:false}
  const o=near(),name=p.z>26.8?'燈影湯屋・紅橋':p.z>15.1?'燈影湯屋・迴廊':p.x>24?'燈影湯屋・臨谷外梯':'燈影湯屋・鍋爐房'
  const hint=o?'E '+o.action:exit()?'沿紅橋入內　·　E 回隧道':p.z>23?'走進門廊，沿右側迴廊找外梯。':p.z>=15.1?'沿迴廊向東，到銅鈴處轉下外梯。':p.x>24?'下樓後轉向低門。':'沿管線到爐邊。'
  return {...p,yaw,pitch,name,ledge:ledge.read(),hint:hint+(o?.id==='desk'?'　·　C + W 回隧道':'　·　Q + W 往工作臺'),service:life.state(),canExit:exit()}
 }
 function guideYaw(){
  const [x,z]=p.z>=17.6&&p.x<5.8?[4,64]:p.z>=17.45?[4,18]:p.x>25?[26.16,18]:[26.16,.9]
  return ahead(true)?.facing??Math.atan2(x-p.x,z-p.z)
 }
 function subject(){
  if(subjectFace)return subjectFace
  const o=near()
  if(!o)return
  if(o.id==='desk'){
   const [x,y,z]=inn.sockets.operator.position
   return {yaw:Math.atan2(x-p.x,z-p.z),pitch:-.113}
  }
  // Frame the grate together with the small carriers on the ground.
  if(o.id==='feed')return {yaw:Math.atan2(-3.05-p.x,2.82-p.z),pitch:.268}
  return {yaw:Math.atan2(o.tx-p.x,o.tz-p.z),pitch:.15}
 }
 // This world has a separate origin. Keep its exact walking surface and
 // let the traveller and the camera share the same primary body coordinates.
 const eye=new T.Vector3(),foot=new T.Vector3()
 const body={stage:'foot',s:{profile:'inn'},eye,foot}
 function standing(){
  foot.set(p.x,p.y-1.56,p.z)
  eye.set(p.x,p.y,p.z)
 }
 function floor(x,z){
  if(line.selected())return foot.y
  if(floors.owns())return floors.floor(x,z)
  if(guest.active()&&z<17.4)return .038+.164*Math.min(12,Math.max(0,1+Math.floor((-3.68-z)/.36)))
  return z>=edge?floorAt(z):ground(x,z)
 }
 function blocks(x,y,z){
  if(line.aboard())return true
  if(line.selected())return Math.hypot(x-p.x,z-p.z)>2.36||y<foot.y+.2
  if(floors.owns())return floors.blocks(x,y,z)
  if(y<floor(x,z)+.18)return true
  if(z>=edge)return Math.abs(x-4)>2.3
  if(guest.active()&&z<19.1){
   // Keep the boots back from the cabinet, but allow a shoulder camera
   // into the clearance in front of the silk valance and brass cornice.
   const gallery=foot.y>1.9&&Math.abs(x-4)<1.73&&z>=-10.66&&z< -10.33&&y<4.13
   return floors.blocks(x,y,z)||welcome.blocked(x,z)||!gallery&&!guest.plan.valid(x,z)||y>foot.y+2.82
  }
  if(!inn.walkable(x,z))return true
  return z<26.8&&y>floor(x,z)+2.43
 }
 // Work in the same swept shoulder rig as outdoor walking. Only lift the
 // pivot when looking over a tub or across the counter. Keep yaw untouched
 // and fade out the automatic pitch on the first deliberate camera drag.
 const smooth=v=>{const u=Math.min(1,Math.max(0,v));return u*u*(3-2*u)}
 let assist=0,sampled=0
 function framing(az,tilt,aspect=1,manual=false){
  if(floors.owns()){
   assist=0;sampled=clock.value
   const i=floors.level()
   if(!i||floors.busy())return null
   // The top rail is taller than the small traveller's eyes. Lift only
   // the camera pivot on the bridge, preserving the player's free orbit.
   if(p.z>=8.75&&Math.abs(p.x-4)<3.62){
    const w=smooth((p.z-8.75)/.44)*smooth((3.62-Math.abs(p.x-4))/.87)*smooth((-Math.cos(az)-.49)/.37)
    const tiltAim=.294+.074*i
    const clearance=2.781+Math.max(0,p.z-9.183)*1.42
    return {az,tilt:manual?tilt:tilt+(tiltAim-tilt)*w,side:.19-.114*w,rise:.48+w*clearance,aboveRail:w>.895}
   }
   const east=p.x>9,h=east?{x:12.21,z:1.05,tx:13.81,tz:1.05}:floors.spots[i]
   // Look over the handrail (1.10 m), not straight into it. On a
   // deliberate turn, the visitor retains both yaw and pitch.
   const d=Math.hypot(p.x-h.x,p.z-h.z)
   // Looking out from the east shelf, the rail is higher than the
   // traveller's eyes and there is under a metre behind their back.
   // Raise the pivot through the turn so it can look across the atrium.
   if(east&&d<3.91&&Math.sin(az)<0){
    const w=smooth((3.91-d)/2.39)*smooth((-Math.sin(az)-.04)/.62)
    const tiltAim=i===3?.065:.188
    const lean=-.29*smooth((12.57-p.x)/.45)
    return {az,tilt:manual?tilt:tilt+(tiltAim-tilt)*w,side:.19+(lean-.19)*w,
     rise:.48+3.036*w,aboveRail:w>.889}
   }
   const align=Math.cos(az-Math.atan2(h.tx-p.x,h.tz-p.z))
   const weight=smooth((3.57-d)/2.36)*smooth((align-.14)/.64)
   const tiltAim=east?.101:i===3?.308:.356,lean=(east?-.84:.805)*Math.min(1,aspect*.822)
   return {az,tilt:manual?tilt:tilt+(tiltAim-tilt)*weight,
    side:.19+(lean-.19)*weight,rise:.48+weight*1.472}
  }
  if(!guest.active()){assist=0;sampled=clock.value;return null}
  const elapsed=Math.max(0,clock.value-sampled)
  sampled=clock.value
  const {east,west}=guest.plan,desk=welcome.counter
  const tub=p.z<1.6&&Math.abs(p.x-4)>5.2,top=p.z< -6.1
  const [x,z]=p.x>4?east:west
  const tx=tub?x:top?4:desk.x,tz=tub?-5.82:top?11:desk.z
  const distance=tub?Math.hypot(x-p.x,z-p.z):top?Math.max(0,p.z+9.46):Math.hypot(desk.x-p.x,desk.z-p.z)
  const weight=smooth((tub?4.12-distance:top?3.36-distance:5.07-distance)/2.84)*
   smooth((Math.cos(az-Math.atan2(tx-p.x,tz-p.z))-.22)/.65)
  if(!weight){assist=0;return null}
  const aim=manual?0:weight*((tub?.336:top?.236:.14)-tilt)
  assist+=(aim-assist)*(1-Math.exp(-elapsed*12))
  const width=Math.min(1,Math.max(.43,aspect*.84))
  const lean=tub?(x>4?.87:-.87):top?.36:.73
  return {az,tilt:tilt+assist,side:.19+(lean*width-.19)*weight,rise:(tub?2.32:top?1.17:1.42)*weight}
 }
 standing()
 return {scene,body,read,tick(dt,input){tick(dt,input);standing()},floor,blocks,framing,
  cancelRail(){
   const message=line.cancelRide()
   if(message){subjectFace=null;standing()}
   return message
  },
  aboard:line.aboard,guideYaw,ahead,offer112,resume126,status126,action,subject,menu92:floors.menu,ride92:floors.ride,landingAz:floors.landingAz,plan:bathPlan(inn,guest,line,edge,entry,floors)}
}
