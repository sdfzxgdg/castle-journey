// Fitted to the owner-supplied D8 alcove. The spare pestle, weighing
// pans and old drawer stay on the counter. All dimensions are in metres
// before the one uniform bench conversion below.
import {bench} from '../assets/actors/kamaji-desk-v4/model.mjs.js'
import {batch} from '../sculpt.mjs.js'
const {sin,cos,PI}=Math
const timber=0x763d26,steel=0x505059,iron=0x302f39,brass=0xb07b41,cream=0xe8ce97,red=0x7d261c
export const counterScale=(1.146+.053/2-.59)/bench.tableTop
export const seatShift=.248
export const gripOffset=[0,.211,.0605]
function wrapDigits(hand,s){
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.038
  hand.getObjectByName('彎曲指節 '+j).userData.flex([
   [x,.143,.008],[x*1.13,.190,.0196],[x*1.19,.230,.0228],[x*1.16,.252,.06],
   [x*1.11,.233,.098],[x,.204,.098]
  ])
 }
 hand.getObjectByName('側拇指').userData.flex([[s*.053,.058,.004],[s*.097,.122,.047],
  [s*.093,.173,.087],[s*.063,.193,.0974]])
}
// The grinding hand is rigid relative to the moving pestle. Work from
// its actual ellipsoid in tool space rather than aiming at an arbitrary
// point in the table plane. Four pads curl around the front, thumb behind.
function grindingGrip(T,hand){
 const inverse=hand.quaternion.clone().invert()
 const digit=([x,h,z])=>new T.Vector3(x-.2493,h-.139,z-.010).applyQuaternion(inverse).toArray()
 for(let j=0;j<4;j++){
  const h=[.050,.080,.111,.141][j]
  const w=Math.sqrt(1-(h/bench.radii[1])**2)+[.022,.015,-.013,.006][j]
  const path=[[.084,h+.017,.040],[.050,h+.006,.047],[.017,h,.041*w+.0112],
   [-.014,h,.041*w+.0098],[-.045*w-.0083,h,.014],[-.045*w-.0084,h,-.005]]
  hand.getObjectByName('彎曲指節 '+j).userData.flex([[(j-1.5)*.038,.143,.008],...path.map(digit)])
 }
 hand.getObjectByName('側拇指').userData.flex([[.053,.058,.004],
  ...[[.154,.172,-.022],[.094,.128,-.041],[.043,.104,-.046],[.004,.093,-.0488]].map(digit)])
}
export function stokingPost(T,pivot,actor){
 grindingGrip(T,actor.arms[5].hand)
 const wood=batch(),metal=batch(),rubber=batch(),knobs=[],registers=[],swings=[]
 const material=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const down=(.335+.032-.59)/counterScale
 // Two runners under the thighs and a worn top cushion carry the seated
 // mass to the top of the existing D8 pad, rather than to an empty point.
 for(let s of [-1,1]){
  const u=s*.526
  for(let z of [-.644,.239]){
   wood.box(u,.238,z,.148,.476,.143,timber)
   metal.box(u,.057,z,.162,.096,.155,iron)
  }
  wood.box(u,.457,-.182,.182,.097,1.207,timber)
  wood.beam([u,.056,-.665],[u,.462,.27],.063,timber,5)
  wood.beam([u,.056,.249],[u,.462,-.646],.057,0x683e2b,5)
 }
 wood.box(0,.531,-.084,1.762,.069,1.327,0x835331)
 rubber.box(0,.59525,-.062,1.714,.0595,1.308,0x572b2e)
 for(let d of [-1,1])rubber.beam([d*.831,.617,-.664],[d*.831,.617,.581],.021,0xb98b55,8)
 // Four handles. The upper pair steer the counterweighted lines. The
 // lower rockers pivot on the original operator's raised wooden plinth.
 for(const a of actor.arms){
  if(a.i===2)continue
  const {i,s,hand}=a
  wrapDigits(hand,s)
  const touch=new T.Vector3(...gripOffset)
  const axis=new T.Quaternion()
  if(i===1)axis.setFromRotationMatrix(new T.Matrix4().makeBasis(
   new T.Vector3(0,0,s),new T.Vector3(s,0,0),new T.Vector3(0,1,0)))
  const offset=touch.clone().applyQuaternion(axis)
  const b=batch(),z=i?.432:.092
  b.beam([-.174,0,0],[.174,0,0],.027,0x6b3322,12)
  for(let k of [-1,1]){
   b.beam([k*.123,0,0],[k*.164,0,0],.033,brass,10)
   b.ell(k*.166,0,0,.025,.039,.039,iron,10,6)
   if(!i)b.beam([k*.144,.012,0],[0,.195,0],.013,brass,7)
  }
  const grip=b.attach(pivot,material(),i?'調風把手':s<0?'藥格拉桿':'爐閘拉桿')
  grip.quaternion.copy(axis)
  const row={i,s,grip,hand,offset,z,orientation:axis,pole:i?[.95*s,-.079,-.74]:[.733*s,.641,-.638]}
  knobs.push(row)
  if(i){
   const x=s*1.536,y=.842
   metal.beam([x,down,z],[x,y,z],.063,steel,9)
   metal.beam([x,down,z],[x,down+.056,z],.147,iron,12)
   metal.beam([x,.012,z],[x,.152,z],.095,brass,11)
   const bar=batch()
   bar.beam([0,0,-.147],[0,.461,-.147],.033,0x714329,9)
   bar.beam([0,0,-.184],[0,0,.076],.068,brass,13)
   bar.ell(0,.461,-.147,.052,.052,.058,brass,10,6)
   const arm=bar.attach(pivot,material(),'調風銅閥')
   arm.position.set(x,y,z)
   swings.push({row,arm})
  }else{
   const x=1.193*s,h=3.214,r=.173
   const pulley=batch()
   for(let i=0;i<18;i++){
    const q=k=>[0,r*cos(PI*k/9),r*sin(PI*k/9)]
    pulley.beam(q(i),q(i+1),.024,brass,6)
    if(i%3===0)pulley.beam([0,0,0],q(i),.014,steel,6)
   }
   const disk=pulley.attach(pivot,material(),'風閘滑輪')
   disk.position.set(x,h,z-r)
   metal.beam([x-.171,h,z-r],[x+.196,h,z-r],.044,iron,10)
   metal.beam([x+s*.169,h,z-r],[x+s*.169,h+.271,z-r],.036,brass,8)
   metal.beam([x,h,z-2*r],[x,down+.137,z-2*r],.012,brass,6)
   metal.beam([x,down+.11,z-2*r],[x,down+.11,z+.238],.056,iron,7)
   metal.beam([x,down,z-2*r],[x,down+.314,z-2*r],.081,steel,10)
   metal.beam([x,down+.237,z-2*r],[x,down+.324,z-2*r],.09,brass,10)
   metal.beam([x,down+.11,z+.238],[s*1.536,down+.11,z+.340],.051,steel,7)
   const cable=new T.Mesh(new T.CylinderGeometry(.012,.012,1,7),new T.MeshLambertMaterial({color:0xc69559}))
   pivot.add(cable);cable.name='黃銅編索'
   registers.push({row,x,h,z,r,disk,cable})
  }
 }
 metal.beam([-1.769,3.476,-.081],[1.769,3.476,-.081],.077,steel,9)
 for(let s of [-1,1]){
  const x=s*1.729
  metal.beam([x,down,-.081],[x,3.514,-.081],.059,steel,11)
  for(let y of [down,.331,2.716,3.338])metal.beam([x,y,-.081],[x,y+.119,-.081],.09,brass,10)
  metal.beam([x,2.79,-.081],[x*.751,3.473,-.081],.047,steel,7)
  metal.beam([x,.473,-.081],[x,.473,.432],.046,steel,9)
  metal.beam([x,.473,.432],[s*1.529,.473,.432],.068,brass,8)
  metal.beam([x,.473,-.081],[x,.473,-.714],.071,red,8)
  metal.beam([x,.473,-.714],[x,down,-.714],.072,red,9)
  metal.ell(x,.473,-.714,.081,.084,.093,brass,9,7)
  metal.beam([x,down,-.714],[x,down+.118,-.714],.095,iron,9)
 }
 // The left pressure piston travels through a slotted backboard and
 // stays in contact with the authored drawer's left runner.
 const X=-.294/counterScale,Y=.053/counterScale,rear=(-2.194-pivot.position.z)/counterScale
 const push=new T.Mesh(new T.CylinderGeometry(.020,.020,1,10),new T.MeshLambertMaterial({color:brass}))
 push.name='藥格推桿';push.rotation.x=PI*.5;pivot.add(push)
 metal.beam([-1.193,.045,-.254],[-1.193,.045,.713],.034,brass,8)
 metal.beam([-1.193,.045,.713],[X,Y,.713],.042,steel,8)
 metal.beam([X,Y,.713],[X,Y,1.384],.063,iron,11)
 metal.beam([X,Y,1.322],[X,Y,1.384],.075,brass,11)
 wood.attach(pivot,material(),'座下交叉枋')
 rubber.attach(pivot,material(),'舊坐墊上緣')
 metal.attach(pivot,material(),'雙索管架與側閥')
 function station(s,i){return knobs[i*2+(s===1?1:0)]}
 function apply(t,drawer,feed){
  // The two-to-one reeving links the 394 mm drawer to the left pull.
  // The right lead is the boiler damper on the same authored feed stroke.
  for(const {row,x,h,z,r,disk,cable} of registers){
   const pull=row.s<0?.394*drawer/(2*counterScale):1.185*feed/(6*counterScale)
   const v=2.296-pull
   row.grip.position.set(x,v,z)
   const d=h-v-.193
   cable.scale.y=d;cable.position.set(x,h-.5*d,z)
   disk.rotation.x=pull/r
  }
  const tip=rear+.394*drawer/counterScale
  push.position.set(X,Y,(1.359+tip)*.5);push.scale.y=tip-1.359
  for(const {row,arm} of swings){
   const a=.172*sin(PI*t*.5+1.241*row.s)+.061*sin(PI*t*.25)+.051*feed
   arm.rotation.z=-row.s*a
   row.grip.position.set(arm.position.x+.461*row.s*sin(a),arm.position.y+.461*cos(a),row.z)
  }
  for(const row of knobs){
   const {x,y,z}=row.grip.position,o=row.offset
   row.end=[x-o.x,y-o.y,z-o.z]
  }
  actor.pose(t,{station})
 }
 function read(){
  return {arms:actor.arms.length,desk:(2.296-knobs[0].grip.position.y)*2*counterScale,
   damper:(2.296-knobs[1].grip.position.y)*6*counterScale,
   rocker:swings[0].arm.rotation.z}
 }
 return {apply,knobs,swings,registers,push,read}
}
