// The catwalk rail and the lower cable tower already have collision.
// Clamp the new telegraph to them, leaving both feet and both ropes clear.
import * as T from './vendor/three.module.min.js'
import {batch,clamp01,sin,cos,tau} from './sculpt.mjs.js'
import {west,westPath} from './ore-topology.mjs.js'
import {suspension} from './art/cabletrail.mjs.js'
const {abs,hypot,atan2,PI}=Math
const steel=0x304143,brass=0xdfad53,vermilion=0xb53d20,linen=0xffefc9
const smooth=q=>{q=clamp01(q);return q*q*(3-2*q)}
const signal='westSignal107'
const [endX,endZ]=westPath.at(-1),end={x:west.x+endX,z:west.z+endZ}
const paint=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function telegraph(scene){
 const base=new T.Group(),mat=paint()
 scene.add(base);base.name='西坡・兩站聯絡'
 const frame=batch(),handle=batch(),blade=batch(),lamp=batch()
 const [x,z,y]=suspension().towers[0],head=y+20.3
 base.position.set(west.x,0,west.z)
 const u=-94.177,h=west.y3
 // Split clamps sit on the last guard post. The copper key pivots
 // across the face, instead of swinging into the path or the railing.
 for(const dy of [.87,1.11])frame.box(u,h+dy,endZ,.225,.135,.72,brass)
 frame.box(u-.075,h+1.227,endZ,.326,.614,.67,steel)
 frame.box(u+.105,h+1.24,endZ,.071,.515,.598,vermilion)
 for(const s of [-1,1])for(const d of [-1,1])frame.ell(u+.148,h+1.24+s*.213,endZ+d*.25,.021,.021,.021,brass,7,4)
 frame.beam([u+.138,h+1.21,endZ],[u+.281,h+1.21,endZ],.108,brass,14)
 handle.beam([0,0,0],[0,.462,0],.043,steel,9)
 handle.beam([0,.462,0],[.173,.462,0],.064,brass,10)
 handle.ell(.18,.462,0,.101,.1,.1,vermilion,12,7)
 const lever=handle.attach(base,mat,'銅柄')
 lever.position.set(u+.236,h+1.21,endZ)
 // Lattice extension is mounted on the two upper steel crossbars.
 for(const s of [-1,1]){
  frame.beam([x+s*1.061,y-1.75,z],[x,head+.41,z],.214,steel,8,.138)
  frame.beam([x+s*1.061,y-1.75,z+s*2.48],[x,head-4.55,z],.127,steel)
 }
 // The west foot sits below deck level. Keep the lamp above the top
 // rail even from a child's eye at the stop, not just in chase view.
 for(let j=0;j<10;j++){
  const foot=y-1.75+2*j,side=j%2?1:-1
  frame.beam([x+side*(1.061-.094*j),foot,z],[x-side*(.967-.094*j),foot+2,z],.092,brass)
 }
 frame.beam([x-.65,head,z],[x+.68,head,z],.43,brass,12)
 frame.box(x,head+1.74,z,1.62,2.36,2.01,steel)
 frame.box(x,head+3.01,z,1.99,.228,2.49,vermilion)
 frame.beam([x+.79,head+1.79,z],[x+1.27,head+1.79,z],.895,brass,20)
 lamp.ell(x+1.28,head+1.79,z,.303,.76,.76,0xffffff,14,8)
 lamp.ell(u-.084,h+1.571,endZ,.094,.126,.093,0xffffff,9,6)
 const bulb=lamp.attach(base,new T.MeshBasicMaterial({vertexColors:true}),'回信燈')
 frame.attach(base,mat,'信號架')
 blade.box(0,0,1.37,.19,.22,5.76,steel)
 blade.box(0,0,-1.35,.46,.72,.66,brass)
 blade.box(0,0,2.76,.245,1.08,3.829,vermilion)
 for(const v of [2.7,3.48])blade.box(0,0,v,.266,1.11,.428,linen)
 blade.beam([-.19,0,0],[.18,0,0],.34,steel,12)
 const arm=blade.attach(base,mat,'越嶺放行臂')
 arm.position.set(x+.79,head,z)
 return {base,aim:[west.x+x,head+1,west.z+z],move(age){
  const key=smooth(age/.48)-smooth((age-7.2)/.62)
  const clear=smooth((age-.64)/1.16)-smooth((age-7.83)/1.26)
  lever.rotation.x=-.94+key*1.88
  arm.rotation.x=.08-.88*clear
  bulb.material.color.set(clear<.74?0xb13616:(age<2.01||age>2.33&&age<2.82||age>3.14)?0xfff396:0x693e21)
 }}
}
// Flight centreline in metres. The eastbound freight flight takes
// the lower, south lip of the saddle. Empty ships return above the
// north rim. Keep both wide turns clear of the ore line and airfield.
function freightRoute(){
 const points=[
  [2900,577,2640],[3000,594,2738],[3210,636,2667],[3430,645,2568],
  [3640,610,2475],[3840,562,2408],[4020,506,2300],[4220,412,2095],
  [4520,330,1940],[4800,270,1822],[5090,244,1720],[5240,239,1630],
  [5260,255,1520],[5180,254,1450],[4990,244,1500],[4760,240,1572],
  [4510,273,1696],[4240,329,1811],[3980,429,1997],[3730,603,2144],
  [3450,779,2265],[3290,758,2317],[3080,637,2434],[2940,592,2509]
 ].map(a=>new T.Vector3(...a))
 const line=new T.CatmullRomCurve3(points,true)
 line.arcLengthDivisions=512
 return line
}
function freighter(){
 const hull=batch(),rig=batch(),prop=batch()
 // Longitudinal gores around a tapered bag, with two off-white
 // dispatch stripes matching the semaphore. Nose points along +X.
 let prev
 const rings=[[-30,.56],[-25,2.66],[-20,4.76],[-15,6.54],[-11,7.65],[-6,8.54],[0,8.91],[6,8.98],[11,8.68],[15,8.04],[16,7.84],[18,7.26],[19,6.91],[21,6.1],[23,4.94],[24.5,3.52],[25.3,2.16],[25.7,.28]]
 for(const [x,r] of rings){
  const next=[]
  for(let j=0;j<24;j++){
   const a=tau*j/24
   next.push([x,cos(a)*r,sin(a)*r])
   if(j%4===2&&prev)rig.beam(prev[j],next[j],.049,0x674734,4)
  }
  if(prev)for(let j=0;j<24;j++){
   const k=(j+1)%24
   const c=x>24.5?brass:x>11&&x<=21?(x===16||x===19?linen:vermilion):x<=-20?steel:j>=10&&j<14?0x895631:j%2?0xe9c182:0xf7da9f
   hull.quad(prev[j],prev[k],next[k],next[j],c)
   if(x===-15||x===6)rig.beam(next[j],next[k],.143,steel,5)
  }
  prev=next
 }
 hull.ell(25.5,0,0,.47,1.18,1.18,brass,10,6)
 hull.ell(-30,0,0,.53,.68,.68,brass,10,6)
 for(const s of [-1,1]){
  const spine=[-19,0,0],tip=[-31,0,9*s]
  hull.quad(spine,tip,[-34,0,8*s],[-29,0,0],vermilion)
  hull.beam(spine,tip,.184,steel)
  hull.beam([-29,0,0],[-34,0,8*s],.16,brass)
  for(const x of [-15,6]){
   rig.beam([x,-(x===6?6.25:4.47),s*(x===6?6.25:4.47)],[-5+(x===6?10:0),-11.12,s*1.94],.088,steel)
   rig.beam([x,-(x===6?6.25:4.47),s*(x===6?6.25:4.47)],[-1,-11.12,s*1.94],.077,steel)
  }
  hull.beam([0,-10.57,0],[1,-9.34,7.21*s],.226,brass)
  hull.ell(1,-9.34,7.21*s,1.94,.89,.89,steel,9,6)
  rig.beam([2.42,-9.34,7.21*s],[3.33,-9.34,7.21*s],.387,brass,8)
  for(let i=0;i<4;i++)rig.box(3+i*1.36,-10.24,s*1.896,1.05,.89,.181,0xffd58c)
 }
 hull.quad([-17,0,0],[-29,8.91,0],[-33,8.38,0],[-29,0,0],vermilion)
 hull.beam([-17,0,0],[-29,8.91,0],.176,steel)
 hull.beam([-33,8.38,0],[-29,0,0],.15,brass)
 hull.ell(1.4,-11.93,0,9.35,1.55,2.11,steel,14,6)
 hull.box(5.11,-10.2,0,6.22,2.92,3.75,0x743925)
 hull.box(5.11,-8.81,0,6.8,.24,4.12,brass)
 for(let j=0;j<3;j++){
  const x=-5.4+2.53*j
  rig.box(x,-12.1,0,2.42,3.45,4.24,0xb76a37)
  for(const u of [-.77,.77])rig.box(x+u,-12.1,0,.136,3.54,4.32,steel)
 }
 for(const s of [-1,1])prop.beam([0,0,0],[0,0,2.38*s],.14,0x755235,6,.306)
 const group=new T.Group(),mat=paint()
 group.name='西坡・越嶺貨運'
 hull.attach(group,mat,'雙白環郵運飛船')
 rig.attach(group,mat,'懸索與貨艙')
 const airscrew=prop.attach(group,mat,'銅軸木槳')
 airscrew.position.set(3.13,-9.34,7.21)
 const other=airscrew.clone();other.position.z*=-1;group.add(other)
 return group
}
export function west107(scene){
 const station=telegraph(scene)
 const line=freightRoute(),length=line.getLength()
 const ships=[],v=new T.Vector3(),nose=new T.Vector3()
 let sent=-Infinity
 function near(p,t){
  if(!Number.isFinite(p?.x+p?.z+p?.y+t)||abs(p.y-west.y3)>.72||p.x<west.x-94.177||hypot(p.x-end.x,p.z-end.z)>4.85||t-sent<9.2)return []
  return [{id:signal,name:'扳下發車信號',note:'西海索塔・看對面的臂木回信'}]
 }
 function act(id,p,t){
  if(id!==signal||!near(p,t).length)return null
  sent=t
  const [x,y,z]=station.aim
  return {id,look:atan2(x-p.x,z-p.z),pitch:atan2(p.y+1.24-y,hypot(x-p.x,z-p.z)),message:'臂木升起，兩道白紋放行。往風車谷飛，找同樣花紋的貨船。',sound:'spool'}
 }
 function reset(){
  sent=-Infinity;station.base.visible=false
  for(const ship of ships)ship.visible=false
 }
 reset()
 function draw(eye,t,still){
  if(!eye){station.base.visible=false;for(const ship of ships)ship.visible=false;return}
  station.base.visible=hypot(eye.x-end.x,eye.z-end.z)<355
  if(station.base.visible)station.move(t-sent)
  const outside=eye.x<1580||eye.x>6580||eye.z<130||eye.z>4058
  if(outside){
   for(const ship of ships)ship.visible=false
   return
  }
  if(!ships.length){
   const model=freighter()
   for(const scale of [1,.82,.9,1.09]){
    const ship=ships.length?model.clone():model
    ship.scale.setScalar(scale);scene.add(ship);ships.push(ship)
   }
  }
  for(let i=0;i<ships.length;i++){
   const ship=ships[i],u=(.088+t*15.6/length+i/ships.length)%1
   line.getPointAt(u,v)
   const d=eye.distanceToSquared?eye.distanceToSquared(v):(eye.x-v.x)**2+(eye.z-v.z)**2+(eye.y-v.y)**2
   ship.visible=d<1320**2
   if(!ship.visible)continue
   line.getPointAt((u+.003)%1,nose).sub(v)
   ship.position.copy(v)
   ship.rotation.set(0,atan2(-nose.z,nose.x),atan2(nose.y,hypot(nose.x,nose.z))*.42,'YXZ')
   ship.children[1].visible=d<396**2
   for(let k=2;k<4;k++){
    const prop=ship.children[k]
    prop.visible=d<300**2
    if(prop.visible)prop.rotation.x=still?0:(k===2?1:-1)*t*17
   }
  }
 }
 return {near,act,draw,reset}
}
