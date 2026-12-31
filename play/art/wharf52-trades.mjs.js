// A shipwright dressing a replacement strake and the ferry clerk checking
// the day's manifests. They respond to the existing cargo / ferry bell.
import * as T from '../vendor/three.module.min.js'
import {person} from '../people.mjs.js'
import {batch,shade} from '../sculpt.mjs.js'
import {iron,oak,steel,ore,tar,pale} from './dock52-craft.mjs.js'
const {PI,sin,cos,min,max,acos,atan2}=Math
const gold=0xc49346,book=0x4b342b
export const trades52={
 17:{x:-21.56,z:10.29,a:0,cut:2,name:'船匠與刨床'},
 19:{x:-11.21,z:-19.55,a:PI/2,cut:1,name:'渡船郵務與行李車'}
}
const fade=t=>{const s=min(1,max(0,t));return s*s*(3-2*s)}
function transform(o,c){
 const {x,z,a}=c,y=o.y(x,z)
 const P=(u,h,v)=>[x+u*cos(a)+v*sin(a),y+h,z-u*sin(a)+v*cos(a)]
 const foot=(u,v,drop=0)=>{const [x,_,z]=P(u,0,v);return [x,o.y(x,z)-drop,z]}
 const lot=(u,v,w,d,b,t)=>{
  const [x,y,z]=P(u,0,v)
  o.lot(x,z,w,d,y+b,y+t,-a)
 }
 return {P,foot,lot}
}

function cart(b,f,{P,foot,lot}){
 // The brake is on. Solid axle, brass crook, brass-resisted cases and
 // bundles of mail on the timber deck above two chocked wheels.
 const x=-1.91,z=.431
 const at=(u,h,v)=>P(x+u,h,z+v)
 const box=(B,X,h,Z,w,a,d,c)=>B.box(...at(X,h,Z),w,a,d,c,PI/2)
 const contacts=[foot(x-.61,z-.432),foot(x+.61,z-.432)]
 const y=(contacts[0][1]+contacts[1][1])*.5-P(0,0,0)[1]+.329
 for(let j=0;j<2;j++){
  const dx=j?1:-1,p=contacts[j]
  const v=[p[0],p[1]+.317,p[2]]
  // Wheel axis follows the camber. Set each tyre on its own grade.
  const axle=(k,h,d)=>[v[0]+d,v[1]+h,v[2]+k]
  b.beam(axle(-.061,0,0),axle(.061,0,0),.319,tar,13)
  for(let i=0;i<9;i++){
   const a=i*PI/4.5
   f.beam(axle(-dx*.063,0,0),axle(-dx*.064,.261*sin(a),.261*cos(a)),.018,gold,4)
  }
  f.beam(axle(-.111,0,0),axle(.111,0,0),.089,steel,8)
  b.beam(v,at(dx*.562,y+.159,-.22),.053,iron,5)
  b.beam(at(dx*.542,y+.124,.34),foot(x+dx*.542,z+.359,.046),.043,iron,6)
  b.beam(at(dx*.535,y+.121,-.38),at(dx*.535,y+.915,-.52),.032,gold,6)
 }
 box(b,0,y+.13,0,1.256,.089,.88,oak)
 b.beam(at(-.535,y+.915,-.52),at(.535,y+.915,-.52),.04,book,6)
 for(const [X,h,w,d,H,c] of [[0,.167,1.09,.712,.341,0x814129],[-.12,.514,.79,.56,.255,0x275349],[.22,.776,.486,.35,.147,0xb78856]]){
  box(b,X,y+h+H*.5,0,w,H,d,c)
  box(f,X,y+h+H*.631,0,w+.03,.019,d+.018,shade(c,1.569))
  for(const s of [-1,1]){
   box(f,X+s*w*.312,y+h+H*.5,0,.046,H+.009,d+.029,book)
   box(f,X+s*w*.312,y+h+H*.628,d*.5+.022,.063,.074,.021,gold)
  }
  box(f,X,y+h+H*.759,d*.5+.043,.184,.04,.061,book)
  box(f,X-.114,y+h+H*.38,d*.5+.024,.083,.112,.017,pale)
 }
 lot(x,z,1.446,1.161,-1,y+1.051)
}
function bench(b,f,oT,mail){
 const {P,foot,lot}=oT,angle=mail?PI/2:0
 const w=mail?.542:1.77,board=mail?.811:.719
 for(const s of [-1,1]){
  const u=s*(w-.136)
  for(const a of [-1,1]){
   const v=.419+a*.213
   b.beam(foot(u,v,.083),P(u,board-.048,v),mail?.051:.078,mail?0x275e58:oak,5,.053)
   f.beam(foot(u,v,-.034),P(u,board-.069,.419-.2*a),.029,book,4)
  }
  b.beam(P(u,board-.098,.126),P(u,board-.098,.71),.061,book,5)
 }
 b.box(...P(0,board-.037,.421),w*2,.074,.616,mail?0x6f4332:oak,angle)
 if(mail){
  cart(b,f,oT)
  b.box(...P(-.047,.826,.396),.583,.039,.391,0x6a331e,angle)
  for(const s of [-1,1]){
   f.box(...P(-.047+s*.134,.849,.396),.253,.016,.357,pale,angle)
   for(let k=0;k<8;k++)f.box(...P(-.047+s*.134,.858+.0003*k,.272+k*.031),k%3?.2:.129,.002,.006,steel,angle)
  }
  for(let j=0;j<5;j++)f.box(...P(.381,.824+j*.027,.421),.227,.026,.169,j===4?0xe6c684:pale,angle+.09*cos(3*j))
  f.box(...P(.371,.949,.421),.039,.007,.171,ore,angle)
 }else{
  // Bed, clamped board, curled shavings and a parked joiner's square.
  b.box(...P(0,.732,.391),3.456,.038,.526,book)
  b.box(...P(0,.788,.394),3.288,.08,.427,0xd7a463)
  for(const u of [-1.28,1.292]){
   f.box(...P(u,.709,.659),.082,.382,.087,steel)
   f.box(...P(u,.884,.539),.097,.063,.262,iron)
   f.beam(P(u,.437,.61),P(u,.592,.623),.028,iron,5)
  }
  f.box(...P(.967,.84,.368),.279,.025,.037,iron)
  f.box(...P(.839,.844,.462),.042,.026,.207,steel)
  for(let j=0;j<16;j++){
   const U=-1.23+j*.051
   const curl=i=>P(U+.068*i,.861+.038*sin(.999*i),.427+.1*cos(j*2)+.031*cos(.999*i))
   for(let i=0;i<7;i++)f.beam(curl(i),curl(i+1),.009,0xeac585,3,.008,false)
  }
 }
 lot(0,.414,w*2,.602,-1,board+.117)
}
export function tradeBeat52(id,t,age){
 const mail=id===19,hello=fade(age/.642)*(1-fade((age-(mail?1.72:2.96))/.814))
 const u=mail?.5+.5*sin(4.91*t):fade(.5+.5*sin(3.816*t))
 const k=hello
 return {hello,reach:mail?.329+.049*u:.241+.205*u*(1-k),h:mail?.914:.908}
}
function reach({arm,elbow},chest,h,z){
 const x=chest.rotation.x,d=chest.position.y+.316*cos(x)-h,a=.249,b=.268,forward=z-.316*sin(x)
 const bend=-acos(min(.99999,max(-.9998,(d*d+forward*forward-a*a-b*b)/(2*a*b))))
 const above=-atan2(forward,d)-atan2(b*sin(bend),a+b*cos(bend))-x
 arm.rotation.set(above,0,0)
 elbow.rotation.set(bend,0,0)
}
export function shoreTrade52(o,b,f){
 const c=trades52[o.id],mail=o.id===19,{x,z,a}=c,Y=o.y(x,z)
 const plan=transform(o,c)
 bench(b,f,plan,mail)
 o.solid(x,z,.273,Y-.18,Y+1.639)
 o.mark(x,z,.87,.67,.78)
 let m,tool,near=false,noticed=-1e6
 function rig(){
  m=person(T,o.frame,false,c.cut)
  m.root.name=c.name
  m.root.position.set(x,Y,z);m.root.rotation.y=a
  for(const leg of m.legs){
   const u=leg.leg.position.x,G=(du,dv)=>plan.foot(u+du,dv)[1]
   leg.grade={y:G(0,0)-Y,x:Math.atan2(G(-.118,0)-G(.118,0),.236),z:Math.atan2(G(0,-.084)-G(0,.084),.168)}
  }
  if(mail)return
  const plane=batch()
  plane.box(0,.019,0,.104,.039,.221,iron)
  plane.box(0,.056,.013,.092,.043,.18,book)
  plane.beam([0,.051,-.047],[0,.106,-.022],.026,oak,7)
  tool=plane.attach(m.root,o.mat.trim,'刨刀',true)
 }
 o.plans.push(d=>{if(m&&d>86**2){m.root.visible=false;near=false}})
 // The worker is in the same stationary footprint even when culled.
 o.motions.push((age,t,p)=>{
  const dx=p.x-o.X-x,dz=p.z-o.Z-z,show=dx*dx+dz*dz+(p.y-Y)**2<37**2
  if(!show){if(m)m.root.visible=false;near=false;return}
  if(!m)rig()
  m.root.visible=true
  const d=Math.hypot(dx,dz)
  if(!near&&d<4.68&&Math.abs(p.y-Y)<1.26){noticed=t;near=true}
  if(d>6.57||Math.abs(p.y-Y)>2.73)near=false
  const elapsed=t-noticed
  const {hello,reach:stroke,h}=tradeBeat52(o.id,t,age)
  const bearing=atan2(dx,dz)-a,direction=atan2(sin(bearing),cos(bearing))
  // A short pause for someone on the public side of the counter. Keep
  // the bill and hand plane seated, and let an E signal take precedence.
  const glance=fade(elapsed/.326)*(1-fade((elapsed-1.76)/.68))*fade((1.79-Math.abs(direction))/.61)*(1-hello)
  const zTarget=stroke+glance*((mail?.37:.286)-stroke)
  m.animate(t,0,hello,false,1-hello)
  // The resting palm stays on the bench. Lift the other via a high
  // waypoint so it cannot lower through the worktop before waving.
  for(const {leg,shoe,grade} of m.legs){
   leg.position.y+=grade.y
   shoe.rotation.x+=grade.z;shoe.rotation.z=-grade.x
  }
  m.chest.rotation.set(.314-.241*hello,0,0)
  m.chest.position.x=0
  m.head.rotation.y+=hello*(mail?.87:-.704)
  m.head.rotation.x+=hello*(mail?-.095:-.459)
  m.head.rotation.x+=glance*(-.412-m.head.rotation.x-min(.176,max(-.164,atan2(p.y-Y+.14,d))))
  m.head.rotation.y+=glance*(min(.68,max(-.68,direction))-m.head.rotation.y)
  const [hand,other]=m.arms
  reach(hand,m.chest,h+(1.462-h)*hello,zTarget+.157*sin(PI*hello))
  hand.arm.rotation.y=-hello*(.436+.251*sin(7.83*t))
  reach(other,m.chest,mail?.914:.884,mail?.385:.406)
  if(tool)tool.position.set(hand.arm.position.x,.829,zTarget)
 })
}

