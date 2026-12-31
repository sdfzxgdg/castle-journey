// The two garden stops illuminate the old armillary.
// Local coordinates are shared by airborne and on-foot views of the island.
import * as T from './vendor/three.module.min.js'
import {batch,random,tau} from './sculpt.mjs.js'
import {pins} from './routes.mjs.js'
import {route101} from './guide101.mjs.js'
const {cos,sin,hypot,abs,atan2,min,max}=Math
const bloom='bloom110',basin='basin110',atlas='atlas110'
const stone=0xb9b9a3,bronze=0x688982,gold=0xe2b769
const ease=v=>{const t=min(1,max(0,v));return t*t*(3-2*t)}
function shrine(parent,mat){
 const rock=batch(),flowers=batch(),r=random(8472)
 for(const [y,w,h,d,c] of [[.06,1.45,.23,2.42,0x7d897b],[.23,1.23,.13,2.2,stone],[.83,.57,1.12,1.63,0x919c89],[1.42,.67,.11,1.79,stone]]){
  rock.box(0,y,0,w,h,d,c)
 }
 rock.box(.3,.93,0,.06,.77,1.28,0x425650)
 const sun=(a,R,x=.36)=>[x,.96+R*sin(a),R*cos(a)]
 for(let i=0;i<24;i++){
  const a=tau*i/24
  rock.beam(sun(a,.24),sun(a+tau/24,.24),.018,gold,5,.018,false)
  if(i%3===0)rock.beam(sun(a,.065),sun(a,.32),.036,gold,5,.008)
 }
 rock.ell(.37,.96,0,.055,.087,.087,gold)
 for(const s of [-1,1])for(let i=0;i<3;i++){
  rock.beam([.35,.91-i*.073,s*.33],[.35,1.17-i*.122,s*.57],.033,bronze,5,.018)
 }
 for(let i=0;i<32;i++)rock.ell(r()*.5-.25,1.48,r()*1.61-.805,.11+r()*.12,.057+r()*.052,.17,i%2?0x536d43:0x809351,6,3,0,.22)
 rock.beam([.51,.28,0],[.51,.46,0],.14,bronze,12,.19)
 rock.beam([.51,.44,0],[.51,.48,0],.206,gold,12,.2)
 for(let i=0;i<11;i++){
  const a=i*2.4,y=.35+r()*.19,z=.5*cos(a),x=.51+.17*sin(a)
  flowers.beam([.51,0,0],[x,y,z],.014,0x6f864b,5)
  flowers.ell(x,.6*y,z*.69,.039,.038,.145,0x9caf6b,5,3,a)
  for(let j=0;j<5;j++){
   const t=j*tau/5
   flowers.ell(x+.046*sin(t),y+.044*cos(t),z+.05*sin(t),.047,.05,.048,i%3?0xfff9d8:0xeec4ac,5,3,t)
  }
  flowers.ell(x+.05,y,z,.042,.042,.042,0xf8aa34,6,3)
 }
 const base=rock.attach(parent,mat,'古樹・守望碑',true)
 base.position.set(51.25,233.98,0)
 const posy=flowers.attach(base,mat,'古樹・獻花')
 posy.position.y=.46
 return {base,posy}
}
function mirror(parent,mat){
 const city=batch(),r=random(444),ripples=batch()
 // Water reflection in relief, with its own foundation below the coping.
 for(let i=0;i<10;i++){
  const t=tau*i/10,x=1.27*cos(t),z=1.27*sin(t),h=.64+r()*.7
  city.beam([x,0,z],[x,h,z],.234,stone,9,.18)
  city.beam([x,h,z],[x,h+.074,z],.232,gold,9)
  city.beam([x,h+.074,z],[x,h+.43,z],.235,bronze,9,.035)
  for(let j=0;j<6;j++){
   const a=tau*j/6
   city.box(x+.185*sin(a),h-.165,z+.185*cos(a),.068,.19,.033,0x38565e,a)
  }
  const span=j=>[1.26*cos(t+tau*j/60),.21+.3*sin(j*Math.PI/6),1.26*sin(t+tau*j/60)]
  for(let j=0;j<6;j++)city.beam(span(j),span(j+1),.073,stone,6,.073,false)
  city.beam([x,.55,z],[0,.8,0],.046,bronze)
 }
 for(const [y,h,w,v,c] of [[0,.77,.68,.59,bronze],[.77,.95,.7,.66,gold],[.95,1.84,.45,.365,stone],[1.84,1.97,.51,.51,gold],[1.97,2.56,.52,.07,bronze],[2.56,2.92,.054,.013,gold]]){
  city.beam([0,y,0],[0,h,0],w,c,14,v)
 }
 for(let i=0;i<12;i++){
  const a=tau*i/12
  city.box(.422*sin(a),1.34,.422*cos(a),.103,.48,.05,0x365553,a)
 }
 for(let i=0;i<60;i++){
  const a=tau*i/60
  if(i%10<8)ripples.beam([cos(a),0,sin(a)],[cos(a+tau/60),0,sin(a+tau/60)],.009,0xabecf3,4,.009,false)
 }
 const model=city.attach(parent,mat,'花庭・水鏡城')
 model.position.set(126.4,252.185,7.25)
 const water=ripples.attach(parent,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}),'花庭・同心漣漪')
 water.position.set(126.4,252.286,7.25)
 return {model,water}
}
function chart(parent,plan){
 const b=batch(),track=route101.map(id=>pins[id])
 const scale=i=>{
  const list=track.map(p=>p[i]),l=min(...list),h=max(...list)
  return p=>(p[i]-l)/(h-l)-.5
 }
 const east=scale(1),south=scale(2),stages=[]
 // Player looks east. West is screen-left. Build index ranges once to
 // replay the route on the armillary without rebuilding meshes per frame.
 let last
 for(const [i,p] of track.entries()){
  const a=[0,-south(p)*3.45,-east(p)*6.7]
  if(last)b.beam(last,a,.014,0x85dbea,5,.014,false)
  const radius=i===track.length-1?.137:i===0?.104:.07
  b.ell(...a,radius,radius,radius,i===0||i===track.length-1?0xffc467:0xfaf4cd,8,4)
  stages.push(b.idx.length);last=a
 }
 const stars=b.attach(parent,new T.MeshBasicMaterial({vertexColors:true}),'渾儀・群星旅圖')
 stars.position.set(plan.x+2.35,plan.y+3.67,plan.z)
 return {stars,stages}
}
export function skyMemory110(city,plan){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82})
 const {base,posy}=shrine(city.group,mat),{model,water}=mirror(city.group,mat),{stars,stages}=chart(city.group,plan)
 const earned=new Set()
 let age=0,flowers=0,rise=0,show=0,face
 function near([x,y,z]){
  if(abs(y-234.08)<.85&&hypot(x-51.25,z)<5.12)return bloom
  if(abs(y-252.1)<.85&&(hypot(x-120.4,z-13.3)<4.52||hypot(x-126.4,z-7.25)<4.8))return basin
  if(abs(y-plan.y)<.25&&hypot(x-plan.x,z-plan.z)<5.08)return atlas
  return null
 }
 function read(p){return {near:near(p),earned:[...earned]}}
 function notes(p){
  const n=near(p),done=earned.has(n)
  if(n===bloom||n===basin)return {
   name:n===bloom?'古樹守望碑':'水鏡蓮池',
   hint:'E '+(n===bloom?done?'再添一束花':'為守望者獻花':done?'重映水中城':'喚醒蓮池裡的水中城')+(done?'　·　W + Q 往'+(n===bloom?'水鏡蓮池':'東廊'):'')
  }
  return null
 }
 function action(p,message){
  const n=near(p)
  if(!n)return message
  if(n===atlas){
   if(!message||!earned.has(bloom)||!earned.has(basin))return message?message+'　·　'+(!earned.has(bloom)?'循原路到古樹守望碑獻花':'花庭蓮池還在等你'):message
   earned.add(atlas);show=0
   return '星圖亮起，渾儀打開了城內通道　·　E 進入九層'
  }
  earned.add(n)
  const [x,y,z]=p,[tx,ty,tz]=n===bloom?[51.62,234.94,0]:[126.4,253.52,7.25]
  face={yaw:atan2(tx-x,tz-z),pitch:atan2(y+1.64-ty,hypot(tx-x,tz-z))}
  if(n===bloom){
   flowers=0
   return earned.has(basin)?'花與水已共鳴，去東廊轉動渾儀':'白花迎風，沿石橋到樹梢花庭尋找蓮池'
  }
  rise=0
  return earned.has(bloom)?'水中浮起一座城　·　往東廊轉動渾儀，看看回憶':'水中浮起一座城　·　古樹環道有一座守望碑'
 }
 function restore(ids=[]){
  earned.clear()
  for(const id of [bloom,basin,atlas])if(ids.includes(id))earned.add(id)
  flowers=rise=show=10
 }
 function tick(dt,[x,y,z]){
  base.visible=hypot(x-51,y-234,z)<86
  model.visible=water.visible=hypot(x-126,y-252,z-7)<95
  stars.visible=earned.has(atlas)&&hypot(x-plan.x,y-plan.y,z-plan.z)<29
  if(!base.visible&&!model.visible&&!stars.visible)return
  age+=dt
  posy.visible=earned.has(bloom)
  if(posy.visible&&base.visible)posy.scale.setScalar(.01+.99*ease((flowers+=dt)/.77))
  if(model.visible){
   const v=earned.has(basin)?ease((rise+=dt)/2.25):0,wave=(age*.52)%1
   model.scale.y=.102+.898*v
   water.scale.setScalar(.53+wave*1.49)
   water.material.opacity=(1-wave)*.79
  }
  if(stars.visible){
   show+=dt
   stars.geometry.setDrawRange(0,stages[min(stages.length-1,Math.floor(show*6))])
   stars.position.y=plan.y+3.67+.068*sin(age*1.76)
  }
 }
 return {tick,read,notes,action,restore,near,has:id=>earned.has(id),subject:()=>face,solid:(x,z)=>abs(x-51.25)<1.03&&abs(z)<1.52,
  pond:(x,z)=>hypot(x-126.4,z-7.25)<2.68}
}
