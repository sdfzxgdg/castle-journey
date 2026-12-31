// The landing lies on the haul road. Keep the cart centre and the line
// from the hatch to the pennant open. The work bays are walk-in spaces.
import * as T from '../vendor/three.module.min.js'
import {bearings77} from '../art/dunes77-press.mjs.js'
import {parcel,block} from '../atlas.mjs.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {X,Z} from './village-plan.mjs.js'
import {finishSurface} from '../art/weathering.mjs.js'
import {sprays,scatter,leaves} from '../art/canopy.mjs.js'
import {person} from '../people.mjs.js'
const {sin,cos,abs,min,max,PI,hypot,atan2,sqrt}=Math
const beam=0x815136,willow=0xb17c49,dry=0xca9e56,oak=0x583525,tar=0x45332d,iron=0x453c36,skin=0xcb9760,lime=0xebc285,sea=0x36736a,red=0xa1442d
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
const toned=type=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),type)
const canvas=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
export function loadbay52(H,x,z,a=0,y=H(x,z)){
 const c=cos(a),s=sin(a)
 const P=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
 const grade=(u,v)=>H(x+c*u+s*v,z-s*u+c*v)-y
 const box=(b,u,h,v,w,l,d,color)=>b.box(...P(u,h,v),w,l,d,color,a)
 const solid=(u,v,w,d,b,t)=>{
  const [i,h,j]=P(u,b,v)
  parcel(X+i,Z+j,w,d,h,y+t,-a)
 }
 const post=(u,v,r,t)=>{
  const [i,_,j]=P(u,0,v)
  block(X+i,Z+j,r,H(i,j)-.45,y+t)
 }
 return {P,grade,box,post,solid,y}
}
function awning(K,M,w,d,h,tone,shade=0){
 const {wood,canvas,detail}=K,{P,grade,box,post,solid}=M
 for(let s of [-1,1]){
  for(let j of [-1,1]){
   const x=.5*w*s,z=.5*d*j,u=h-.317*j
   wood.beam(P(x,grade(x,z)-.496,z),P(x,u+.242,z),.113,oak,7,.089)
   post(x,z,.124,u+.25)
   wood.beam(P(x,u-.921,z),P(x-s*.717,u,z),.062,beam,6)
   for(let i=0;i<3;i++)detail.beam(P(x,u-.139+i*.066,z),P(x,u-.097+i*.066,z),.135,dry,7)
  }
  wood.beam(P(-w*.5-.216,h-.317*s,s*d*.5),P(w*.5+.216,h-.317*s,s*d*.5),.107,beam,7)
  wood.beam(P(w*.5*s,h+.317,-.5*d),P(w*.5*s,h-.317,.5*d),.117,beam,7)
 }
 const cut=(i,q)=>P(w*1.026*(i/17-.5),h+.434-q*.684-.21*sin(PI*q)-.047*cos(i*.817),d*1.047*(q-.5))
 for(let i=0;i<17;i++){
  const c=i%6===0?0xe3bc87:i%6===1?0xe6d2a8:tone
  for(let j=0;j<5;j++)canvas.quad(cut(i,j/5),cut(i+1,j/5),cut(i+1,(j+1)/5),cut(i,(j+1)/5),c,.944+.053*cos(i*2.36))
  const end=k=>{
   const [x,p,z]=cut(k,1)
   return [x,p-.26-.149*abs(cos(k*.55+shade)),z]
  }
  canvas.quad(cut(i,1),cut(i+1,1),end(i+1),end(i),c,.87)
 }
 solid(0,0,w+.18,d+.18,h-.68,h+.478)
}
function sack(K,M,u,v,S=1,y=M.grade(u,v)){
 const {P}=M,b=K.detail
 let prev
 for(const [f,t] of [[0,.209],[.05,.279],[.18,.318],[.49,.296],[.677,.219],[.752,.079],[.846,.129]]){
  const row=[]
  for(let i=0;i<9;i++){
   const a=i*tau/9,d=t*S*(1+.076*cos(3*a)+.038*sin(2*a+.988*f))
   row.push(b.pt(...P(u+d*cos(a)+.057*f,y+S*f,v+d*.93*sin(a)),f===.752?oak:f===.49?0x996741:0xcfa16b,.927+.074*cos(i)))
  }
  if(prev)b.band(prev,row)
  prev=row
 }
 b.beam(P(u+.038,y+.73*S,v),P(u+.046,y+.774*S,v),.102*S,tar,7)
}
function barrel(K,M,u,v,s=1){
 const b=K.wood,y=M.grade(u,v),P=(a,h,d)=>M.P(u+s*d*cos(a),y+s*h,v+s*d*sin(a))
 for(let j=0;j<12;j++){
  const a=j*tau/12,q=a+tau/12-.027,c=j%3?0x905431:0xb37a48
  b.quad(P(a,.019,.332),P(q,.019,.332),P(q,.427,.421),P(a,.427,.421),c)
  b.quad(P(a,.427,.421),P(q,.427,.421),P(q,.86,.358),P(a,.86,.358),c)
 }
 for(let [h,d]of [[.083,.356],[.436,.431],[.749,.384]])K.detail.beam(M.P(u,y+s*h,v),M.P(u,y+s*(h+.054),v),s*d,tar,11)
 for(let j=0;j<6;j++){
  const a=j*2.3962
  K.detail.ell(...M.P(u+.176*s*sin(a),y+s*.794,v+.176*s*cos(a)),s*.227,s*.136,s*.154,dry,6,4,a,.21)
 }
 M.post(u,v,s*.397,y+.878*s)
}
function wagon(K,M){
 const {P,grade,box,solid}=M,{wood,detail}=K
 const axle=max(grade(-.873,0),grade(.873,0))+.662
 for(let i of [-1,1]){
  const R=axle-grade(i*.873,0)
  const ring=a=>P(i*.873,axle+R*sin(a),R*cos(a))
  for(let j=0;j<16;j++){
   const a=j*tau/16
   wood.beam(ring(a),ring(a+tau/16),.082,oak,6)
   if(j%2===0)detail.beam(P(.873*i,axle,0),ring(a),.052,willow,4)
  }
  wood.beam(P(i*.714,axle,0),P(i*1.053,axle,0),.117,iron,8)
  wood.beam(P(i*.559,axle,-.799),P(i*.491,grade(i*.49,3.192)+.039,3.192),.078,beam,7)
  box(wood,.673*i,axle+.398,0,.112,.43,2.339,beam)
  box(wood,0,axle+.376,i*1.072,1.231,.399,.116,willow)
 }
 for(let j=-2;j<=2;j++)box(wood,j*.242,axle+.112,0,.228,.151,2.225,willow)
 for(const s of [-1,1])for(let j=-1;j<=1;j++)sack(K,M,s*.268,j*.584,.893,axle+.185)
 solid(0,0,1.933,2.32,-.447,axle+.979)
 for(let s of [-1,1])solid(s*.524,2.104,.187,2.146,-.292,axle)
}
// A feeder beneath the cart crossing emerges by the barley. Exposed
// wetted faces fall from the 152.81 m cistern to the two field outlets.
export const sluice52=[[0,0,.802],[0,1.53,.763],[0,2.92,.624],[0,5.42,.544],[0,7.3,.502],[0,9.617,.491],[0,11.271,.435]]
function irrigation(K,root,H){
 const {P,grade,box,solid,post}=loadbay52(H,-39,-28)
 const {wood,stone,detail,water}=K
 for(let i=1;i<sluice52.length;i++){
  const [_,a,A]=sluice52[i-1],[,b,B]=sluice52[i]
  const d=5.885
  for(let s of [-1,1]){
   const edge=(z,t,u,h)=>P(s*(.45+u),t+h,d+z)
   stone.quad(edge(a,A,0,.137),edge(a,A,.301,.137),edge(b,B,.301,.137),edge(b,B,0,.137),i%2?skin:lime)
   for(let w of [0,.301])stone.quad(edge(a,A,w,.137),edge(a,A,w,-1.23),edge(b,B,w,-1.23),edge(b,B,w,.137),0x9e6f4e)
  }
  water.quad(P(-.467,A,d+a),P(.467,A,d+a),P(.467,B,d+b),P(-.467,B,d+b),0x3b9487)
 }
 solid(0,11.46,1.504,11.61,-.417,.929)
 for(let i of [-1,1]){
  box(stone,6.648*i,.126,17.062,12.094,.721,.247,earthTone(i))
  box(stone,6.578*i,.137,18.078,13.61,.744,.276,0xbc895b)
  solid(6.617*i,17.54,13.19,1.269,-.349,.513)
  const q=13.217*i
  water.quad(P(0,.436,17.134),P(q,.237,17.134),P(q,.237,18.032),P(0,.436,18.032),0x4ca192)
  for(const k of [-1,1]){
   const z=17.525+k*.539
   wood.beam(P(q,-.228,z),P(q,.861,z),.068,oak,6)
  }
  box(wood,q,.193,17.481,.09,.676,.926,willow)
  box(wood,q,.68,17.481,.198,.135,1.143,oak)
 }
 // Working headwindlass. Rope always meets both the drum and handle.
 const axle=batch(),pail=batch()
 for(let j=-3;j<=3;j++)axle.beam([0,0,.107*j-.041],[0,0,.107*j+.041],.484,dry,9)
 axle.beam([0,0,-4.39],[0,0,4.39],.31,oak,11)
 const rim=a=>[.724*cos(a),.724*sin(a),4.318]
 for(let k=0;k<12;k++){
  const p=tau*k/12
  axle.beam(rim(p),rim(p+tau/12),.087,beam,6)
  if(k%2===0)axle.beam([0,0,4.318],rim(p),.051,willow,5)
 }
 axle.beam(rim(0),[.724,0,4.772],.062,iron,7)
 const bail=j=>[.433*cos(j*PI/8),.732+.422*sin(j*PI/8),0]
 for(let j=0;j<8;j++)pail.beam(bail(j),bail(j+1),.027,iron,6)
 for(let j=0;j<12;j++){
  const p=j*tau/12,q=p+tau/12-.021
  pail.quad([.29*cos(p),0,.29*sin(p)],[.29*cos(q),0,.29*sin(q)],[.433*cos(q),.756,.433*sin(q)],[.433*cos(p),.756,.433*sin(p)],j%3?willow:beam)
 }
 for(const [h,v] of [[.094,.316],[.671,.424]])pail.beam([0,h,0],[0,h+.064,0],v,iron,12)
 const material=toned('town')
 const wheel=axle.attach(root,material,'泉庭・木轆轤'),bucket=pail.attach(root,material,'泉庭・井桶')
 const line=new T.Mesh(new T.CylinderGeometry(.032,.032,1,6),new T.MeshLambertMaterial({color:0x8b6532}))
 line.name='泉庭・井繩';root.add(line)
 wheel.position.set(...P(-3,5.88,0))
 bearings77(wood,stone,P)
 for(let s of [-1,1]){
  post(-3,3.9*s,.399,6.224)
  wood.beam(P(-3,3.677,3.9*s),P(-3,5.194,2.449*s),.183,beam,6)
 }
 solid(-3,0,.854,9.26,5.33,6.491)
 return (t,d)=>{
  wheel.visible=bucket.visible=line.visible=d<371
  if(d>=371)return
  const stroke=2.711*smooth(.54+.594*sin(.446*t-1.26)),low=.367+stroke
  bucket.position.set(...P(-2.514,low,0))
  const len=5.88-low-1.154
  line.position.set(...P(-2.514,5.88-.5*len,0))
  line.scale.y=len
  wheel.rotation.z=stroke/.484
 }
}
const earthTone=s=>s<0?0xc39563:0xbe9057


// Grain separates in a small hand-powered winnower. The crank pin and
// the miller's wrist are driven by one angle in spindle space.
const shed=[35.119,-7.91,-PI/2]
function sortHouse(K,root,H){
 const M=loadbay52(H,...shed),{P,grade,box,solid}=M,{detail,wood,stone}=K
 awning(K,M,9.813,5.338,3.533,sea)
 const h=1.019
 for(let i of [-1,1]){
  for(let s of [-1,1]){
   const u=1.671+i*.997,v=.496*s
   wood.beam(P(u,-.281,v),P(u,h+.149,v),.076,beam,6)
   wood.beam(P(u,.061,v),P(u-.714*i,h,v),.054,oak,5)
   if(s<0)box(wood,u,.967,0,.16,.134,1.361,beam)
  }
  if(i<0)wood.beam(P(.569,h,0),P(2.77,h,0),.087,iron,8)
  const side=(u,v,w)=>P(1.658+w*i,1.43+u,v)
  wood.quad(side(.041,-.202,.28),side(.041,.202,.28),side(.786,.663,.941),side(.786,-.663,.941),willow)
  wood.quad(side(.041,.202*i,-.28),side(.041,.202*i,.28),side(.786,.663*i,.941),side(.786,.663*i,-.941),beam)
  box(wood,1.65,h+.021,.528*i,2.448,.769,.099,beam)
  box(wood,1.65,h+.328,.542*i,2.656,.123,.139,oak)
 }
 solid(1.68,0,2.455,1.21,-.171,2.271)
 box(wood,1.7,.521,.883,1.011,.117,.733,willow)
 box(wood,1.721,.491,1.156,.921,.125,.546,beam)
 solid(1.709,.85,1.018,.956,.228,.671)
 // Strapped hopper, cornice and feed grate above the receiving tray.
 for(let s of [-1,1]){
  box(wood,1.658,2.224,.669*s,1.962,.081,.089,oak)
  box(wood,1.658+.95*s,2.224,0,.096,.092,1.382,willow)
  box(wood,1.658,1.456,.218*s,.681,.087,.081,tar)
  box(wood,1.7+s*.461,.592,.961,.066,.109,.937,oak)
  for(let x of [-1.067,-.389,.379,1.063]){
   const z=s*.528
   box(wood,1.65+x,1.031,z,.069,.822,.17,oak)
  }
 }
 box(wood,1.694,.716,.586,.892,.148,.137,tar)
 for(let j=-3;j<=3;j++){
  box(wood,1.694+.112*j,.726,.667,.039,.182,.05,iron)
  for(let i=0;i<5;i++){
   const m=i*7+j+.31
   detail.ell(...P(1.696+.091*j+.044*sin(m*3.709),.587+.017*cos(2.073*m),.737+i*.084+.048*cos(m)),.044,.027,.077,i%3?dry:0xe9b349,6,3,j,.11)
  }
 }
 for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++)detail.ell(...P(1.65+i*.173,2.157-.021*j*j,.188*j),.151,.116,.153,dry,5,3,i,.13)
 barrel(K,M,1.688,1.743,.469)
 for(let j=0;j<5;j++)barrel(K,M,3.73,j*.938-1.947,.973)
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)sack(K,M,-3.986+.595*i,j*.619-1.991,.98)
 solid(-3.393,-1.071,1.812,2.463,-.123,.873)
 // The top of the load rests on the lower bags.
 for(let j=0;j<3;j++)sack(K,M,-3.346,j*.65-1.677,.941,.694)
 for(let s of [-1,1]){
  box(wood,-3.393,.416,1.27+.391*s,1.85,.852,.079,oak)
  box(wood,-3.393,1.143,1.27+.391*s,1.91,.551,.06,willow)
 }
 box(wood,-3.393,.831,1.27,1.993,.16,.973,beam)
 solid(-3.393,1.27,2.067,.972,-.16,1.43)
 const rotor=batch()
 const radius=.121,ring=a=>[.644,.385*cos(a),.385*sin(a)]
 for(let j=0;j<17;j++){
  const a=tau*j/17,q=a+tau/17
  rotor.beam(ring(a),ring(q),.047,tar,6)
  if(j%2===0)rotor.beam([.644,0,0],ring(a),.039,willow,5)
 }
 for(let i=0;i<5;i++){
  const a=tau*i/5
  const edge=(x,d)=>[x,d*cos(a),d*sin(a)]
  // Hopper throat is at h + .452. The spinning paddles clear its lip.
  rotor.quad(edge(.824,0),edge(2.487,0),edge(2.487,.422),edge(.824,.422),oak)
 }
 // Right hand turns the crank.
 rotor.beam([.187,0,0],[.676,0,0],.046,iron,8)
 rotor.beam([.403,0,0],[.403,radius,0],.033,iron,6)
 rotor.beam([.093,radius,0],[.422,radius,0],.026,willow,8)
 const drive=rotor.attach(root,toned('town'),'穀場・風選扇軸',true)
 drive.position.set(...P(0,h,0));drive.rotation.order='YXZ';drive.rotation.y=shed[2]
 const stand=P(0,0,-.275),height=H(stand[0],stand[2])
 M.post(0,-.275,.294,height-M.y+1.668)
 let miller
 return (t,d,p)=>{
  const close=hypot(p.x-X-stand[0],p.y-height,p.z-Z-stand[2])
  drive.visible=close<89
  if(!drive.visible){if(miller)miller.root.visible=false;return}
  const angle=2.197*t+.332*sin(.877*t)
  drive.rotation.x=angle
  if(!miller){
   miller=person(T,root,false,5)
   miller.root.name='穀場・揚穀人'
   miller.root.position.set(stand[0],height,stand[2]);miller.root.rotation.y=shed[2]
  }
  miller.root.visible=close<49
  if(!miller.root.visible)return
  miller.animate(t,0)
  const {chest,arms,head}=miller,arm=arms[1].arm,elbow=arms[1].elbow
  chest.position.set(0,.866,0);chest.rotation.set(0,0,0)
  const visitor=smooth((6.69-close)/3.42)
  const glance=atan2(p.z-Z-stand[2],X+stand[0]-p.x)
  head.rotation.y=(1-visitor)*(.319+.203*cos(.749*t))+visitor*min(.646,max(-.646,glance))
  head.rotation.x=.129+.055*sin(angle)-visitor*.249
  const down=height+.866+arm.position.y-M.y-h-radius*cos(angle),forward=.275+radius*sin(angle)
  const a=.249,b=.268,bend=-Math.acos(max(-1,min(1,(down*down+forward*forward-a*a-b*b)/(2*a*b))))
  arm.rotation.set(-atan2(forward,down)-atan2(b*sin(bend),a+b*cos(bend)),0,0)
  elbow.rotation.set(bend,0,0)
 }
}
// A second, open floor. Sawn reeds support a rack. Ears gathered at
// the foot of each stook fan out above a real binding.
function drying(K,H){
 const {wood,detail,canvas,r}=K
 for(let [x,z,angle,s] of [[-23.47,5.653,.714,1],[23.814,10.807,-.645,.836],[-10.393,-28.67,-.267,.943]]){
  const M=loadbay52(H,x,z,angle),{P,grade,solid}=M
  for(let i of [-1,1]){
   const u=i*2.631*s
   for(let j of [-1,1]){
    wood.beam(P(u,grade(u,.699*j)-.286,.699*j),P(u,s*2.306,-.174*j),.082,oak,6)
   }
   solid(u,0,.183,1.579,-.274,s*2.29)
  }
  for(let h of [.96,1.733])wood.beam(P(-2.932*s,s*h,0),P(2.932*s,s*h,0),.073,beam,6)
  solid(0,0,5.617*s,.717,.25*s,1.957*s)
  for(let j=0;j<14;j++){
   const u=(j-6.5)*.351*s
   const A=[0xa87733,0xbc8f4b,0xd8ab5d,0xc59652][j%4],L=.713+.181*r()
   for(const k of [-1,1]){
    const t=1.75+.088*cos(2.361*j)
    const line=f=>P(u+.037*sin(f*3.71*j),s*(t-f*L),(.119+.337*f)*k)
    wood.beam(line(.04),line(1),.114*s,A,6,.181*s)
    detail.beam(line(.211),line(.288),.134*s,oak,5)
    for(let j=0;j<5;j++){
     const [a,b,c]=line(1),u=a+.119*cos(j*2.39),v=c+.094*sin(j*2.39)
     detail.beam([u,b+.113,v],[u+.056,b-.245*r(),v+.113*k],.029,0xecd299,4,.013,false)
    }
   }
  }
 }
 wagon(K,loadbay52(H,-24.72,12.808,1.41))
 const stall=loadbay52(H,-11.66,-34.643,.041)
 awning(K,stall,7.116,4.004,3.416,red,1.315)
 for(let j=-2;j<=2;j++){
  barrel(K,stall,1.127*j,-1.081,1.053)
  if(j<0)barrel(K,stall,1.176*j,.709,.901)
  else sack(K,stall,j*.649,.638,.996)
 }
 stall.solid(.597,.731,1.937,.711,-.361,.889)
 const lot=loadbay52(H,10.91,-28.17,-.31)
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   const u=side*.728,z=.941*j
   const ray=(d,h,f=1)=>lot.P(u+.344*f*cos(d)+h*.07,lot.grade(u,z)+h,z+.347*f*sin(d))
   for(let n=0;n<9;n++){
    const a=n*tau/9
    wood.beam(ray(a,-.061,1.42),ray(a,.994,.467),.101,0x99743b,5,.086)
    wood.beam(ray(a,.912,.462),ray(a,1.76+.419*r(),1.138),.089,dry,5,.122)
   }
   const q=h=>lot.P(u+.071,h,z)
   detail.beam(q(.873),q(.973),.267,oak,9)
   lot.post(u,z,.481,1.89)
  }
 }
}


// Living edges stop short of the hatch, service road and bird run.
// The walls shelter the low half of the field; heads bend over the lip.
function margins(K,root,H){
 const {r,stone,wood,detail}=K,rows=[]
 for(const [x,z,u,v,w]of [[-55.9,10.16,-29.8,10.09,1],[-29.19,-8.12,-29.24,2.52,.76],
  [-48.541,-37.95,-43.982,-38.33,.86],[28.277,12.644,47.648,12.621,.79],
  [-29.449,23.411,-14.412,24.158,.783],[2.453,-49.915,12.335,-50.03,.653],
  [7.281,-32.151,12.41,-32.834,.671],[-28.763,-30.741,-22.861,-30.84,.646]]){
  const L=hypot(u-x,v-z),A=atan2(z-v,u-x),n=Math.ceil(L/1.23),c=cos(A),s=sin(A)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,X=x+t*(u-x),Z=z+t*(v-z)
   const Y=H(X,Z),h=(.487+.13*r())*w
   stone.box(X,Y+h-.113,Z,L/n-.018,.217,.533,i%3?lime:0xc28d50,A)
   stone.box(X,Y+(h-.662)*.5,Z,L/n,(h+.619),.468,i%2?earthTone(i):0xab7853,A)
   if(i%4!==1)rows.push([X-.467*s,Y-.183,Z-.467*c,.531+.719*r(),h+.56*r(),.611+.313*r(),i%3===2?0x657c29:0x748238,A])
  }
  parcel(X+(u+x)*.5,Z+(v+z)*.5,L,.542,min(H(x,z),H(u,v))-.62,max(H(x,z),H(u,v))+.593*w,-A)
 }
 for(const [x,z,radius,count] of [[-23.71,5.603,2.73,31],[23.21,11.676,3.651,26],[-16.171,16.917,4.34,51],
  [-18.633,-4.576,3.652,49],[-6.11,-23.62,4.65,43],[19.116,-6.779,2.078,28],
  [-28.621,-25.26,3.19,23],[-32.317,-26.731,3.737,39],[10.441,-26.381,3.479,26],
  [7.336,21.583,4.613,39],[27.216,1.106,3.946,23],[-58.117,-7.19,3.331,23]]){
  for(let j=0;j<count;j++){
   const a=r()*tau,d=radius*sqrt(r()),u=x+d*sin(a),v=z+d*cos(a)
   if(hypot(u,v)<15.91||u>0&&abs(.596*u+.803*v)<2.83||u<0&&abs(.583*u-.812*v)<2.73)continue
   const h=H(u,v),width=.12+.348*r(),t=width*(.43+r()*.943)
   if(j%4===1&&hypot(u,v)>20.1)rows.push([u,h-.073,v,width,t,width*.837,j%3?0x758931:0x9e9c39,a])
   else for(let i=0;i<5;i++){
    const q=i*2.32+a,f=t*(.512+.632*r())
    const base=[u+.106*sin(q),h-.091,v+.106*cos(q)]
    const C=[u+.218*sin(q)+.04,h+.69*f,v+.215*cos(q)]
    const E=[u+.253*sin(q)+.12,h+f,v+.251*cos(q)]
    detail.quad(base,[base[0]+.067*cos(q),base[1],base[2]-.067*sin(q)],C,E,j%3?0x909139:dry)
   }
  }
 }
 for(let i=0;i<386;i++){
  const d=4.24+r()*28.693,l=(i%2?-1:1)*(1.699+1.33*r()**2)
  const c=i%4<2?.803:-.812,s=i%4<2?-.596:-.583,x=d*c-l*s,z=d*s+l*c
  const h=H(x,z),w=.028+.118*r()
  detail.ell(x,h-.014,z,w,.016+.027*r(),w*.628,[0xaa7554,0xb58860,0xd9b887,0xe5b067][i%4],5,3,i,.14)
 }
 const lower=scatter(root,sprays('Hedge',1),rows,leaves('Hedge'),'泉庭・壟畔香草',false)
 return d=>{lower.visible=d<259;if(lower.visible)lower.geometry=sprays('Hedge',d<109?1:2)}
}
// A short trip between market and water. Path length drives the feet.
// The pannier sits on the chest frame so it follows torso breathing,
// turns, and the weight shift rather than hovering behind the carrier.
function porter52(root,H){
 let actor,travel=.89,direction=-1,yaw=1.971,previous=null,wait=0,ease=0,hello=0
 function bring(){
  actor=person(T,root,false,2)
  actor.root.name='泉庭・背簍人'
  const b=batch(),A=(h,t,add=0)=>[(.172+h*.079+add)*cos(t),-.099+h*.455,-.267+(.114+h*.048+add)*sin(t)]
  for(let i=0;i<12;i++){
   const t=tau*i/12,z=tau*(i+1)/12
   b.quad(A(0,t),A(1,t),A(1,z),A(0,z),i%2?willow:0xc49455)
   b.beam(A(.04,t),A(1,t),.013,oak,5)
   for(let j=0;j<=6;j++)b.beam(A(j/6,t),A(j/6,z),j%3?.008:.017,j%3?dry:beam,5)
   b.beam(A(.986,t,-.021),A(1.23+.223*sin(i*1.73)**2,t,.019),.025,0xe0b769,6,.012)
   b.quad([0,.343,-.267],A(.977,t),A(.977,z),[0,.343,-.267],0xb89049)
  }
  for(const s of [-1,1]){
   const path=[[s*.163,-.061,-.265],[s*.156,.376,-.177],[s*.137,.431,-.042],[s*.126,.383,.116],[s*.113,.165,.147],[s*.168,-.007,-.039],[s*.163,-.061,-.265]]
   for(let j=1;j<path.length;j++)b.beam(path[j-1],path[j],.026,0x845027,6)
  }
  b.attach(actor.chest,toned('town'),'風谷・編竹背簍',true)
 }
 const route=t=>[-13.88*(1-t)**2-38.824*t*(1-t)-33.242*t*t,-31.337*(1-t)**2-44.36*t*(1-t)-18.967*t*t]
 return (t,d,p)=>{
  const dt=previous==null?0:min(.145,max(0,t-previous));previous=t
  const [u,v]=route(travel),dist=hypot(X+u-p.x,Z+v-p.z,H(u,v)-p.y)
  if(dist>68){if(actor)actor.root.visible=false;return}
  if(!actor)bring()
  actor.root.visible=true
  const [nu,nv]=route(travel+.003*direction),du=nu-u,dv=nv-v
  const heading=atan2(du,dv),front=(p.x-X-u)*sin(heading)+(p.z-Z-v)*cos(heading)
  const yieldWay=front>-.21&&dist<2.849
  if(wait>0){
   wait=max(0,wait-dt)
   if(wait<=0)direction=-direction
  }
  const omega=heading-yaw,delta=atan2(sin(omega),cos(omega))
  yaw+=min(3.243*dt,max(-3.243*dt,delta))
  const speed=wait>0||yieldWay?0:max(0,cos(delta))*(1.173+.095*sin(t*1.23))
  ease+=(speed-ease)*(1-Math.exp(-6.11*dt))
  hello+=((yieldWay?1:0)-hello)*(1-Math.exp(-4.1*dt))
  const next=travel+direction*ease*dt*.003/hypot(du,dv)
  if(wait<=0&&(next>1||next<0))wait=direction>0?2.8:4.3
  travel=min(1,max(0,next))
  const [x,z]=route(travel)
  actor.root.position.set(x,H(x,z),z);actor.root.rotation.y=yaw
  actor.animate(t,hypot(x-u,z-v),hello)
  const look=atan2(p.x-X-u,p.z-Z-v)-yaw
  actor.head.rotation.y+=hello*min(.8,max(-.8,atan2(sin(look),cos(look))))
 }
}
export function yard52(parent,H){
 const root=new T.Group();parent.add(root);root.name='村口・風選與曬穀場'
 const K={wood:batch(),stone:batch(),canvas:batch(),water:batch(),detail:batch(),r:random(988312)}
 const lift=irrigation(K,root,H),miller=sortHouse(K,root,H)
 drying(K,H)
 const verge=margins(K,root,H),porter=porter52(root,H)
 const rock=K.stone.attach(root,toned('rock'),'泉庭・分水堰與田埂',true)
 const beam=K.wood.attach(root,toned('town'),'穀場・車架與水閘',true)
 const cloth=K.canvas.attach(root,canvas(),'穀場・蔭棚',true)
 const fine=K.detail.attach(root,canvas(),'穀場・綁草與穀殼')
 const sheet=K.water.attach(root,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:34}),'泉庭・灌田水線')
 return (p,t,d)=>{
  root.visible=d<637
  if(!root.visible)return
  rock.castShadow=beam.castShadow=cloth.castShadow=d<143
  fine.visible=d<106;sheet.visible=d<318
  lift(t,d);miller(t,d,p);porter(t,d,p);verge(d)
 }
}
