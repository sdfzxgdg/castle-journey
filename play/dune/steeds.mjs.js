// V3 sheet 41. Positive Z is forward. Distances are metres; the two birds
// share a stance and skeleton but have different head and covert colours.
import * as T from '../vendor/three.module.min.js'
import {batch,random,shade,tau} from '../sculpt.mjs.js'
import {groom,profile,sweep,finishForm,soft} from '../art/anatomy.mjs.js'
const {sin,cos,PI,min,max,hypot,floor,sqrt}=Math
const V=(...a)=>new T.Vector3(...a)
const up=V(0,1,0)
function bone(parent,label,x=0,y=0,z=0){
 const g=new T.Group()
 g.name=label;g.position.set(x,y,z);parent.add(g)
 return g
}
function keel(b,rows,tone,n=23){
 let last
 for(let [z,y,w,h] of rows){
  const row=[]
  for(let i=0;i<n;i++){
   const a=tau*i/n
   const c=typeof tone==='function'?tone(z,y,w,h,a):tone
   row.push(b.pt(w*cos(a),y+h*sin(a),z,c,.87+.24*sin(a)))
  }
  if(last)b.band(last,row)
  last=row
 }
}
function leg(parent,s,feather){
 const high=bone(parent,'後收的股羽'),low=bone(parent,'跗蹠與鱗片'),paw=bone(parent,'承重爪')
 const shin=batch(),thigh=batch(),claw=batch(),coat=groom(s===1?71:83)
 profile(thigh,[[0,.051,.052,0],[.07,.061,.064,0],[.22,.115,.126,.018],
  [.46,.154,.174,.022],[.76,.18,.201,.02],[1,.141,.166,0]],feather,15)
 for(let k=0;k<17;k++)for(let j=0;j<3;j++){
  let a=tau*k/17+j*.24,u=.78-.192*j,w=.169-j*.021
  coat.tuft([cos(a)*w,u,.028+sin(a)*w],[cos(a)*(w-.044),u-.39-.075*cos(2.25*k),.021+sin(a)*(w-.051)],
   [cos(a),.1,sin(a)],.036,.008,shade(feather,.79+.29*sin(k*2.4)),3,.015)
 }
 finishForm(thigh,high,'膝上羽束')
 coat.model(high,'腿側覆羽')
 profile(shin,[[-.015,.046,.06,0],[.05,.056,.061,0],[.163,.045,.046,0],
  [.49,.039,.044,0],[.79,.045,.05,0],[.934,.062,.067,.002],[1,.071,.078,.001],[1.056,.057,.066,0]],0x885640,13)
 for(let i=0;i<21;i++){
  const v=.041+.045*i,w=.039+.026*(2*v-1)**4
  const path=Array.from({length:5},(_,j)=>{let a=PI*j*.25;return [cos(a)*w,v-.008*sin(a),sin(a)*(w+.005)]})
  sweep(shin,path,[.002,.0068,.0061,.002],i<8?0xbc8d5a:0xab795a,5,5)
 }
 finishForm(shin,low,'跗蹠紋理與踝節',.66)
 claw.ell(0,.057,0,.083,.062,.095,0x9e7650,12,6)
 for(const [x,z] of [[-.153,.131],[0,.204],[.143,.137],[.051,-.107]]){
  const end=[x*s,.036,z]
  const tip=[x*s*1.196,.002,z*1.193]
  sweep(claw,[[0,.065,0],[x*s*.42,.062,z*.38],[x*s*.72,.04,z*.76],end],[.041,.038,.026,.019],0xbb904c,8,8)
  sweep(claw,[end,[x*s*1.117,.032,z*1.096],tip],[.021,.015,.001],0xefd09e,7)
  for(let n=0;n<3;n++){
   const u=.49+.16*n
   claw.ell(x*s*u,.065-.018*u,z*u,.031-.003*n,.016,.026,0xc9a567,8,4)
  }
 }
 finishForm(claw,paw,'三趾及後方距爪',.56)
 const foot=V(),ankle=V(),hip=V(),hock=V(),d=V(),q=V()
 function span(o,a,b){
  q.subVectors(b,a);o.scale.y=q.length();o.position.copy(a)
  o.quaternion.setFromUnitVectors(up,q.normalize())
 }
 // Map total travel to the alternating contacts, including the backward
 // step away from the manger. The toes stay fixed during a weight transfer.
 return (distance,plant)=>{
  const stride=1.03,t=distance/stride+(s===1?.026:.525),u=t-floor(t)
  const swing=soft(.606,1,u)
  // Roll onto the toes before advancing. While the claw is still under
  // load its horizontal contact point stays fixed on the ground.
  const reach=.012+stride*(.277-u+max(0,min(1,(swing-.009)/.982)))
  const lift=.128*sin(PI*swing)
  if(plant)foot.set(plant.x,plant.y,plant.z)
  else foot.set(.157*s,lift,reach)
  paw.position.copy(foot);paw.rotation.x=plant?plant.roll:.28*sin(tau*swing)
  ankle.copy(foot);ankle.y+=.071;ankle.z-=.012
  return (y,shift,lean)=>{
   hip.set(.152*s+shift,y-.096,-.013-.094*lean)
   d.subVectors(hip,ankle)
   const L=d.length(),shin=.622,thigh=.535
   const a=min(L-.005,(shin*shin-thigh*thigh+L*L)/(2*L))
   hock.copy(ankle).addScaledVector(d,a/L)
   const depth=sqrt(max(0,shin*shin-a*a))
   hock.y+=depth*d.z/L;hock.z-=depth*d.y/L
   span(low,ankle,hock);span(high,hock,hip)
  }
 }
}
function crown(parent,red,base){
 const head=bone(parent,'頸枕',0,.856,.054),shell=batch(),throat=batch(),eyes=batch(),tufts=groom(red?51:52)
 const black=0x191d25,ochre=0xd6a447,russet=red?0x955345:0x43536d
 // The upper mandible turns down past the separate hinged lower beak.
 keel(shell,[[-.213,-.026,.008,.009],[-.167,.006,.123,.129],[-.069,.023,.159,.171],
  [.036,.018,.164,.148],[.129,.015,.137,.128],[.195,-.009,.094,.09],[.222,-.022,.01,.007]],base,24)
 keel(shell,[[.098,-.015,.105,.093],[.166,-.025,.112,.121],[.225,-.041,.1,.106],
  [.296,-.058,.083,.095],[.368,-.086,.06,.084],[.405,-.126,.034,.067],
  [.406,-.182,.019,.041],[.397,-.214,.004,.002]],
  (z,y,w,h,a)=>z>.399?0xa36d2b:sin(a)<-.41?0xbb802f:0xe0b555,18)
 const jaw=bone(head,'下喙',0,-.065,.104)
 keel(throat,[[0,-.031,.092,.033],[.067,-.038,.083,.046],[.159,-.044,.066,.036],[.252,-.056,.007,.006]],0xb38842,13)
 for(const s of [-1,1]){
  sweep(shell,[[s*.119,-.041,.115],[s*.107,-.061,.196],[s*.09,-.084,.259],
    [s*.062,-.112,.347],[s*.029,-.147,.401]],[.002,.006,.004,.002],0x664427,7)
  // Nose opening set into the upper mandible.
  shell.ell(.086*s,.013,.25,.0055,.0134,.022,0x634428,9,5,-s*.222)
  const line=[[.017*s,.087,.17],[.071*s,.094,.14],[.115*s,.107,.102],[.141*s,.115,.066],[.146*s,.112,.031]]
  sweep(shell,line,[.005,.021,.022,.015,.002],0xdcaa56,12,13,.72,[1,0,0])
  sweep(shell,[[s*.068,.072,.138],[s*.094,.08,.124],[s*.142,.092,.088],[s*.152,.091,.048]],[.014,.017,.016,.003],0x25272e,9,10)
  // Recess the eye under the orbital ridge. The lens follows the taper
  // towards the bill instead of protruding directly to either side.
  shell.ell(.121*s,.059,.109,.029,.032,.037,0x222329,15,10,-s*.656)
  eyes.ell(.134*s,.059,.12,.018,.022,.021,0xb57531,15,9,-s*.647)
  eyes.ell(.142*s,.061,.127,.011,.017,.015,0x14121b,12,8,-s*.65)
  eyes.ell(.151*s,.068,.136,.0037,.004,.0045,0xfff3cc,9,5)
  sweep(shell,[[s*.099,.049,.139],[s*.123,.035,.132],[s*.15,.037,.105],[s*.156,.061,.077]],
   [.001,.005,.004,.001],0x786450,6,8)
  for(let k=0;k<6;k++){
   const f=k/5,P=[s*(.023+.099*f),.097+.028*f,.169-.095*f]
   tufts.tuft(P,[P[0]+s*(.035+.017*f),P[1]+.005,P[2]-.082],[s*.5,.8,.27],
    .013,.005,shade(ochre,.87+.18*sin(k*2.4)),4,.005)
  }
  for(let k=0;k<15;k++){
   const a=k*.39,X=.125+.018*cos(a),Z=.053-.014*k,Y=.051+.075*sin(a)
   tufts.tuft([s*X,Y,Z],[s*(X+.028),Y-.065,Z-.147],[s,.35,-.1],
    .031,.011,shade(base,.94+.21*cos(a)),4,.018)
  }
 }
 // A russet band is visible even before the smaller bird turns its head.
 for(let i=0;i<22;i++){
  const v=i/22,x=(i%7-3)*.033,h=Math.abs(x)
  tufts.tuft([x,.098-.208*h,.139-.204*v],
   [x*(1.32+.085*cos(1.76*i)),.213+.075*sin(v*5.85)-.53*h+.016*cos(3*i),-.104-.316*v-.086*sin(2.8*i)],[x,.9,-.23],
   .033,.01,i<8?russet:i<13?base:black,6,.039)
 }
 for(let k=0;k<27;k++){
  const s=k%2===0?1:-1,v=k/27,x=.018+.117*v
  tufts.tuft([x*s,.096-v*.071,-.039],[s*(x+.021+.03*sin(3.1*k)),.103-.131*v,-.304+.021*sin(4.974*k)],
   [s,.85-.65*v,-.13],.027,.009,shade(base,.71+.34*sin(2.4*k)),5,.061)
 }
 finishForm(shell,head,'鉤喙、眉骨與鼻孔',.57)
 const amber=finishForm(eyes,head,'琥珀眼',.33)
 tufts.model(head,'額羽和深色後冠')
 finishForm(throat,jaw,'咬合面',.57)
 // Scale each lid around the correct height instead of the neck pivot.
 amber.geometry.translate(0,-.061,0);amber.position.y=.061
 return {head,jaw,amber}
}
export function horseclaw(parent,red=false){
 const root=bone(parent,red?'鳥馬・栗額':'鳥馬・藍額')
 const rng=random(red?1782:1781),blue=red?0x384153:0x3a485c,shade2=red?0x414656:0x3c4c67
 const torso=bone(root,'重心'),tail=bone(torso,'尾綜骨',0,.184,-.465)
 const neck=bone(torso,'頸根',0,.159,.284)
 const body=batch(),sleeve=batch(),coat=groom(72),ruff=groom(8),train=groom(17)
 const hips=[-1,1].map(s=>leg(root,s,blue))
 keel(body,[[-.732,.147,.015,.015],[-.572,.135,.241,.232],[-.412,.127,.301,.321],
  [-.114,.093,.364,.378],[.118,.115,.358,.388],[.3,.145,.313,.362],
  [.478,.183,.221,.278],[.546,.224,.029,.053]],blue,26)
 for(let i=0;i<11;i++){
  const z=-.573+i*.093,r=.73+.27*sin(i*.287)
  for(let j=0;j<16;j++){
   const a=tau*(j+.369*i+.147*sin(j+6*i))/16,x=.344*r*cos(a),y=.112+.361*r*sin(a)
   coat.tuft([x,y,z],[x*1.05,y-.067+.048*sin(a),z-.244-.127*rng()],
    [cos(a),sin(a),-.08],.062,.012,shade(blue,.68+.23*sin(a)+.42*rng()),4,.045)
  }
 }
 // The crop narrows into the chest under the neck. Downy tips settle
 // on both sides of the keel, including the bare patch below the throat.
 const down=random(red?44:45)
 for(let k=0;k<4;k++)for(let j=0;j<16;j++){
  const a=PI*(j+.38*k+down()*.562)/16,rr=.924-.072*k
  const x=.294*rr*cos(a),z=.286+.238*rr*sin(a),y=.276-.098*k
  const dx=cos(a)*.043,dz=sin(a)*.042
  coat.tuft([x,y,z],[x+dx,y-.137-.059*down(),z+dz-.11*(1-sin(a))],
   [cos(a),-.318,sin(a)],.026+.016*down(),.007,shade(blue,.757+.37*down()),4,.03+.021*down())
 }
 // Separate light-edged coverts, primaries and a long divided tail.
 for(const s of [-1,1]){
  for(let j=0;j<5;j++)for(let i=0;i<9;i++){
   const t=i/8,x=s*(.22+.106*sin(PI*t)+j*.009),y=.386-.28*t,z=.292-.095*j
   coat.tuft([x,y,z],[x+s*.056,y-.09-.126*t,z-.29-.264*t-.042*j],
    [s,.26,-.22],.054,.012,shade(shade2,.77+.35*rng()),5,.061)
  }
 }
 for(let i=0;i<29;i++){
  const a=i*2.399,reach=.492+.362*rng(),k=i/29
  train.tuft([.168*cos(a),.136*sin(a),0],[.246*cos(a),.216*sin(a)+.168-.21*k,-reach],
   [.41*cos(a),sin(a),-.33],.051,.015,shade(blue,.54+.41*rng()),6,-.037)
 }
 profile(sleeve,[[-.139,.204,.202,0],[.012,.243,.242,-.01],[.244,.214,.206,.026],[.433,.158,.151,.053],
  [.616,.127,.136,.044],[.805,.124,.127,.019],[.89,.126,.129,.022]],blue,20)
 for(let j=0;j<8;j++)for(let i=0;i<17;i++){
  const a=tau*(i+.449*j+.291*down())/17,y=.815-.081*j+.021*down(),w=.128+.13*(1-y)**2
  ruff.tuft([w*cos(a),y,.033+w*sin(a)],[(w+.036)*cos(a),y-.19-.062*rng(),.035+(w+.032)*sin(a)],
   [cos(a),.13,sin(a)],.027+.011*(1-y),.006,shade(shade2,.72+.39*rng()),4,.018+.016*down())
 }
 finishForm(body,torso,'胸腹與臀')
 finishForm(sleeve,neck,'頸部')
 coat.model(torso,'初級飛羽與覆羽')
 ruff.model(neck,'頸羽')
 train.model(tail,'尾羽')
 const {head,jaw,amber}=crown(neck,red,blue)
 function pose(t,{travel=0,bow=0,interest=0,ridden=null}={}){
  const a=t*(red?1.42:1.57)+(red?1.12:0),cycle=travel*2*PI/1.03
  const lift=sin(cycle)**2
  const y=1.238+.009*sin(a)-.048*lift-.117*bow+(ridden?.bob??0),shift=.029*cos(cycle)+.007*sin(a*.37)
  const lean=.084*lift+.261*bow+(ridden?.lean??0)
  torso.position.set(shift,y,.011*lift);torso.rotation.x=lean;torso.rotation.z=-.031*cos(cycle)
  const bite=sin(a*5.15)
  neck.rotation.x=.062+.079*sin(a*.53)*(1-.59*bow)+.021*lift+bow*(1.585+.056*bite)
  neck.rotation.y=(red?.19:-.15)*(.58*interest+sin(a*.31)*.51)*(1-bow)
  head.rotation.x=-neck.rotation.x-lean+.054*cos(a)+bow*(.538+.086*bite)-.065*interest
  head.rotation.y=(.21*cos(.69*a)+.082*sin(1.3*a))*(1-.8*bow)
  head.rotation.z=.09*cos(a*.61)*(1-bow)+.12*interest
  jaw.rotation.x=(.18+.14*bite)*bow+.025*max(0,sin(4.1*a))
  tail.rotation.x=.067*sin(a*1.41)+.044*sin(cycle)+.13*bow;tail.rotation.y=.113*sin(.67*a)
  amber.scale.y=1-.97*soft(.991,.999,sin(1.19*a))
  if(ridden){
   neck.rotation.y+=ridden.look;torso.rotation.z+=ridden.bank
   tail.rotation.y-=.46*ridden.look
  }
  for(let i=0;i<hips.length;i++)hips[i](travel,ridden?.feet[i])(y,shift,lean)
 }
 pose(0)
 return {root,pose,head,neck,torso,jaw}
}
