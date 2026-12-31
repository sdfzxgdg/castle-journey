// Optional seated poses. The walking point is never teleported to a
// furniture collider. The view stays room-local and yaw remains the
// player's yaw, including when navigation turns the moving hull.
import {place52} from './cabin-breakfast.mjs.js'
import {bed,table,stair} from './cabin-plan.mjs.js'
import {seatFrame89} from './cabin-hands.mjs.js'
import {craft} from './cabin-craft.mjs.js'
const {sin,cos,abs,PI,min,max,hypot}=Math
const sat=x=>max(0,min(1,x))
const ease=x=>{const u=sat(x);return u*u*(3-2*u)}
const mix=(a,b,t)=>a+(b-a)*t
const brass=0xdb9948,iron=0xafa378
const stool={x:table.x+1.024,z:table.z-.263},berth={x:bed.x+.699,z:bed.z+.348}
const {x:plateX,z:plateZ}=place52
const tipY=place52.y+place52.scale*(place52.base+.04)
const span=4.42
export function quiltPoint52(u,v){
  const {x,z}=bed
  const b=(u-.5)*2,edge=max(0,(abs(b)-.787)/.213),foot=max(0,(v-.837)/.163)
  const x0=x+.973*b-(b<0?-1:1)*edge*.153
  const rip=.021*sin(15*u+4*v)+.014*cos(23*v+u*5)+.011*sin(42*u-14*v)+.006*sin(68*u+4*v)
  const px=x0+.025*edge*sin(29*v),pz=z-.672+2.09*v-.207*foot+.016*sin(32*u)*foot
  const py=.682+.033*cos(b*2.74)+rip-.318*edge**1.5-.236*foot**1.66-.013*v
  // Linen compresses directly under the two covers. The previous hardback
  // floated centimetres above the troughs in the bedspread.
  const cover=abs(px-x-.284)
  const amount=min(1,max(0,min(.303-cover,.259-abs(pz-z+.042))/.084))
  return [px,py+amount*(.677+.116*cover-py),pz]
}
export function wake52(s){
 Object.assign(s,{seat:'',weight:0,eat:0,dish:false,settling:false,inSeat:0,stepIn:.712,sleep103:null})
}
export function takeSeat52(s,p,place,eat=false){
 const point=place==='bed'?berth:stool
 if(place!==s.seat)wake52(s)
 s.seat=place;s.settling=true;s.inSeat=0
 s.stepIn=Number.isFinite(p.x+p.z)?max(.692,hypot(p.x-point.x,p.z-point.z)*.667):.692
 s.eat=eat?1:0
 s.dish=eat
}
// The room's walking point stays at the side of the bed. All seat,
// hand, pillow and eyelid tracks share a fixed simulation clock.
export function startSleep103(s,p,hour,still){
 takeSeat52(s,p,'bed')
 s.stepIn=.39+max(.64,s.stepIn)
 s.sleep103={hour,still:!!still,elapsed:0,blink:0,shifted:false,lie:0,blend:0,phase:'approach'}
}
export function sleepTick103(s,dt,rest,cloth){
 const r=s.sleep103
 if(!r)return
 r.elapsed+=dt
 const t=r.elapsed,a=s.stepIn,u=t-a
 const close=r.still?.1:a+2.38,closed=close+(r.still?.34:.52)
 const open=closed+.57,awake=open+(r.still?.38:.62)
 const end=r.still?awake+.09:a+6
 r.blink=ease((t-close)/(closed-close))-ease((t-open)/(awake-open))
 // Change the world only after a fully black interval, never on keydown.
 if(!r.shifted&&t>=closed+.22){r.shifted=true;rest(r.hour)}
 r.phase=t>=open?'waking':t>=closed?'asleep':t>=close?'closing':u>=1.37?'recline':u>=0?'tuck':'approach'
 if(!r.still){
  r.blend=ease(t/.39)*(1-ease((t-end+.39)/.39))
  r.lie=ease((u-1.37)/1.08)*(1-ease((t-awake+.09)/.93))
  s.weight=sat((t-.39)/(a-.39))*(1-sat((u-4.93)/.68))
  s.inSeat=max(0,u)
  if(!r.cloth&&u>.19){r.cloth=true;cloth()}
 }
 if(t>=end)wake52(s)
}
function bedEye103(p,s){
 const r=s.sleep103,u=ease(s.weight)
 const press=.052*sin(PI*sat(s.inSeat/1.36))
 // Cross the mattress edge, lower the hips, then turn towards the pillow.
 // A small lift before the sit keeps the movement distinct from lying down.
 const eye=sat((s.weight-.24)/.76)
 const y=mix(1.017,1.376-press,ease(eye))+.067*sin(PI*u)
 const lean=r.lie,breath=.006*sin(r.elapsed*3.1)*u
 return {
  x:mix(mix(p.x,berth.x-press,u),bed.x-.117,lean),
  y:p.y+mix(y,1.013,lean)+breath,
  z:mix(mix(p.z,berth.z,u),bed.z-.734,lean),bob:0,
  look:u,az:mix(-1.503,.085,lean),pitch:mix(.917,-1.33,lean),roll:-.091*sin(PI*lean)
 }
}
export function seatedTick52(s,dt,moving,still){
 if(!s.seat)return
 if(moving)s.settling=false
 const u=still?(s.settling?1:0):sat(s.weight+dt*(s.settling?1/s.stepIn:-1/min(.58,.54*s.stepIn)))
 s.weight=u
 if(!u&&!s.settling){wake52(s);return}
 if(u===1){
  s.inSeat+=dt
  if(s.dish)s.eat=sat(1-s.inSeat/span)
 }
}
export function cabinEye52(p,s,still){
 if(s.sleep103)return bedEye103(p,s)
 const up=ease(s.weight),inBed=s.seat==='bed'
 const pt=inBed?berth:stool
 // A traveller sits above the mattress and leans a little into the pillow
 // at waking. Use the same physical return point when steering resumes.
 const tuck=inBed&&!still?.046*sin(PI*sat(s.inSeat/1.36)):0
 const bite=s.dish&&!still?.028*sin(PI*sat(s.inSeat/3.73)):0
 const breath=still?0:.0043*sin(s.inSeat*3.1)*up
 return {x:mix(p.x,pt.x-bite-tuck,up),y:p.y+mix(1.61,inBed?1.376-tuck:1.284,up)+breath,
  z:mix(p.z,pt.z,up),bob:(still?0:.014*sin(p.bob))*(1-up)}
}
const group=(T,par,name)=>{
 const obj=new T.Group();obj.name=name;par.add(obj);return obj
}
function chair(T,room){
 const feet=group(T,room,'窗邊・抽出的橡木凳')
 feet.position.set(table.x+.214,0,stool.z)
 const m=craft(T,feet,{bevel:false})
 m.pot(0,.477,0,.212,.067,0x915132,[[0,.01],[.934,.01],[1,.182],[1,.779],[.966,.978],[0,1]],'oak')
 m.pot(0,.542,0,.19,.034,0x306555,[[0,0],[.943,0],[1,.32],[.94,.77],[.716,.92],[0,1]],'linen')
 m.ring(0,.553,0,.185,.0048,0xecbd77,PI/2,0,'linen')
 for(let j=0;j<3;j++){
  const a=j*PI*2/3+.48,c=cos(a),v=sin(a)
  const leg=(w,y)=>[w*c,y,w*v]
  m.rod(leg(.166,.081),leg(.124,.48),.022,0x6b3928,'oak',.031)
  m.rod(leg(.166,.084),leg(.164,.112),.023,brass)
 }
 m.ring(0,.231,0,.148,.012,0x956140,PI/2,0,'oak')
 m.bake()
 return (p,s,t)=>{
  feet.visible=p.level===0
  feet.position.set(mix(table.x+.214,stool.x,t),0,stool.z)
  feet.rotation.y=-.073*t
 }
}
// Keep the food, room and quilt in the same physical frame as the grip.
function arm(T,room){
 const g=group(T,room,'旅行者・靠窗坐姿')
 const contact=seatFrame89(T,room,g)
 const cutlery=group(T,g,'窗邊・叉起早餐'),tuck=group(T,g,'床邊・撫平被角')
 const metal=craft(T,cutlery,{bevel:false})
 metal.rod([.066,.009,0],[.221,.06,0],.0035,iron,'iron',.0046)
 metal.oval(.064,.012,0,.027,.004,.017,iron,'iron',0,0,.233)
 for(let j=0;j<4;j++){
  const z=(j-1.5)*.0078
  metal.rod([.054,.012,z],[0,0,z],.0021,iron,'iron',.0016)
 }
 metal.rod([.099,.018,0],[.231,.065,0],.0048,0x82462a,'oak',.0063)
 metal.rod([.213,.058,0],[.229,.065,0],.009,brass)
 metal.bake()
 const morsel=group(T,cutlery,'叉上的煎蛋'),bite=craft(T,morsel,{bevel:false})
 bite.oval(.019,.004,0,.024,.007,.016,0xf6d591,'clay',-.23,.33,.12)
 bite.oval(.012,.009,-.009,.016,.007,.012,0xffe5b8,'clay',-.31,.42)
 bite.oval(.024,.013,.006,.013,.006,.013,0xf19b2d,'clay',-.27,.46,.16)
 bite.oval(.021,.019,.004,.002,.0018,.006,0x537238,'clay',0,.44)
 bite.bake()
 g.visible=false
 return (p,s,still)=>{
  const inBed=s.seat==='bed',f=s.inSeat,canLift=s.weight===1&&s.settling&&!still
  const eat=!inBed&&s.dish&&f<3.84
  g.visible=canLift&&(inBed?f<1.61:eat)
  if(!g.visible)return
  const {x,y,z}=p.eye
  cutlery.visible=!inBed;tuck.visible=inBed
  if(inBed){
   const u=ease(f/.57)-ease((f-1.06)/.55)
   // Glide between the raised quilting knots, clear of the open book.
   const tx=x+.033-.439*u,tz=z-.138+.463*ease(f/1.37)
   const height=(dx,dz)=>quiltPoint52(.5+(tx+dx-bed.x)/1.946,(tz+dz-bed.z+.672)/2.09)[1]
   const surface=height(0,0)
   tuck.position.set(tx,stair.upper+surface-.00185+.076*(1-u)+.024*sin(PI*u),tz)
   tuck.rotation.set(Math.atan2(height(0,-.04)-height(0,.04),.08),.047+.24*u,
    Math.atan2(height(.045,0)-surface,.045)-.28*(1-u))
   contact(tuck,true,u)
  }else{
   const second=f>=1.73,cycle=second?f-1.73:f
   const enter=ease(f/.45)-ease((f-3.367)/.473)
   const lift=ease((cycle-.519)/.636)-ease((cycle-1.192)/.534)
   // Switch sides on the way down, while the fork is still aloft.
   // A binary switch at the start of bite two jumped across the plate.
   const bite=2*ease((f-1.181)/.547)-1
   const scoop=.032*(1-ease(f/.381)+ease((f-1.32)/.401)-ease((f-1.73)/.381))
   cutlery.position.set(mix(x-.083,mix(plateX+bite*.071,x-.114,lift),enter),
    mix(.794,mix(tipY+scoop,y-.112,lift)+.052*sin(PI*lift),enter),
    mix(z-.269,mix(plateZ+bite*.026,z-.037,lift),enter))
   cutlery.rotation.set(.015,.452+.594*lift+.543*(1-enter),.188-.26*lift)
   morsel.visible=cycle>.472&&cycle<1.15
   contact(cutlery,false,1)
  }
 }
}
export function comfort52(T,room){
 const seat=chair(T,room),armPose=arm(T,room)
 return (p,s,still)=>{
  seat(p,s,s.seat==='table'?ease(s.weight):0)
  armPose(p,s,still)
 }
}
