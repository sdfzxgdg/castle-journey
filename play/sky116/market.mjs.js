// Old dyers' arcade. The southern window looks back down into the flooded ward.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
const {sin,cos,PI,abs,floor,atan2,hypot,min,max}=Math,tau=2*PI
const pale=0xffe1ae,ochre=0xe5b47f,stone=0xbc906c,tile=0xb95335,umber=0x795037,
 dark=0x4a3530,iron=0x343e40,gold=0xedad56,teal=0x548387,slate=0x385366
const frame=(x,z,a)=>(u,h,v)=>[x+u*cos(a)+v*sin(a),h,z-u*sin(a)+v*cos(a)]
function paint(interior=false){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=>interior?'stool116':'market116'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 room;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroom=position;')
  s.fragmentShader=`varying vec3 room;
   float fleck(vec2 co){
    vec3 p=fract(vec3(co.xyx)*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float washes(vec2 p){
    vec2 u=fract(p);u=u*u*(3.-2.*u);vec2 b=floor(p);
    return mix(mix(fleck(b),fleck(b+vec2(1.,0.)),u.x),mix(fleck(b+vec2(0.,1.)),fleck(b+1.),u.x),u.y);
   }\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=room.xz+room.y*vec2(.67,1.03);
    float m=washes(q*2.7)*.36+washes(q*10.3)*.32+washes(q*44.)*.32;
    diffuseColor.rgb*=.66+.66*m;
    ${interior?`
     vec2 ray=room.xy+vec2(-.46,.97)*(10.72-room.z);
     float poolMask=1.-smoothstep(1.65,1.92,length(ray-vec2(0.,2.19)));
     float leafMask=washes(ray*vec2(3.4,4.6))*.72+washes(ray*9.4)*.28;
     float lit=poolMask*smoothstep(.24,.47,leafMask);
     float bounce=exp(-.27*length(room-vec3(0.,1.,9.4)));
     float wall=1.-smoothstep(.1,1.28,room.y);
     float seam=smoothstep(10.21,10.73,room.z);
     diffuseColor.rgb*=mix(vec3(.48,.51,.64),vec3(1.91,1.66,1.12),lit)+vec3(.75,.49,.21)*bounce;
     diffuseColor.rgb*=1.-.28*seam*wall;
    `:`
     float line=room.y-.27-.13*m;
     float old=(1.-smoothstep(-.04,.05,line))*smoothstep(-1.6,-.55,line);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.57,.81,.89),old);
     diffuseColor.rgb*=1.-.27*exp(-72.*abs(line));
    `}
   `)
 }
 return m
}
export function market({group}){
 const r=random(4165),town=batch(),inside=batch(),green=batch(),cloth=batch()
 const {box,beam,quad,ell}=town
 const {box:B,beam:L,quad:Q,ell:E}=inside
 function ivy(x,h,z,d,w=.3){
  for(let i=0;i<5;i++){
   let u=x+(r()-.5)*w,v=z+(r()-.5)*.22,H=h
   const n=4+floor(r()*8),step=d*(.43+.59*r())/n
   for(let j=0;j<n;j++){
    const a=r()*tau,t=u+.08*cos(a),b=v+.065*sin(a)
    green.beam([u,H,v],[t,H-step,b],.013,0x697131,4,.011,false)
    const X=t+.104*cos(a),Z=b+.104*sin(a),k=.091+.081*r()
    green.quad([t,H,b],[X+k*sin(a),H-.069,Z-k*cos(a)],[X+.1*cos(a),H-.25,Z+.1*sin(a)],[X-k*sin(a),H-.07,Z+k*cos(a)],r()<.51?0x7e9c38:0xb0ba44)
    u=t;v=b;H-=step
   }
  }
 }
 // The room is open to the north. All reveals and the exterior edge surround
 // the same aperture so a camera can see through it at an oblique angle.
 const R=1.81,H=2.2,W=4.53
 B(0,-.15,6.6,9.13,.22,8.99,stone)
 for(let i=-6;i<=6;i++)for(let j=0;j<14;j++)
  B(i*.69,-.058,2.36+j*.636,.678,.059,.624,[0xb88565,0xd0a778,0xc49470,0xe0b388][floor(r()*4)])
 for(const s of [-1,1]){
  B(s*W,2.45,6.76,.38,5.08,8.46,ochre)
  B(s*(W-.24),.13,6.75,.17,.28,8.36,stone)
  B(s*(W-.27),4.42,6.75,.24,.24,8.3,umber)
  for(const z of [2.74,6.23,10.54]){
   B(s*(W-.27),2.14,z,.25,4.35,.29,umber)
   B(s*(W-.27),.29,z,.36,.59,.4,stone)
  }
 }
 B(0,4.98,6.75,9.5,.23,8.6,umber)
 for(let i=-5;i<=5;i++)B(i*.89,4.77,6.74,.19,.28,8.76,dark)
 for(const z of [2.7,6.1,10.51])B(0,4.5,z,9.14,.31,.31,umber)
 for(let i=0;i<64;i++){
  const a=i*tau/64,b=(i+1)*tau/64
  const pt=(t,r,z)=>[r*cos(t),H+r*sin(t),z]
  const edge=(t,z)=>pt(t,min(W/abs(cos(t)),(sin(t)>0?4.97-H:H+.055)/abs(sin(t))),z)
  for(const z of [10.71,11.09])Q(pt(a,R,z),pt(b,R,z),edge(b,z),edge(a,z),ochre)
  Q(pt(a,R,10.71),pt(b,R,10.71),pt(b,R,11.09),pt(a,R,11.09),pale)
  L(pt(a,R+.065,10.69),pt(b,R+.065,10.69),.107,pale,7,.107,false)
  L(pt(a,R+.25,10.706),pt(b,R+.25,10.706),.045,stone,5,.045,false)
  L(pt(a,R,11.09),pt(b,R,11.09),.057,stone,5,.057,false)
 }
 for(let i=0;i<8;i++)ivy(1.7+.38*i,4.68,10.49,1.17+2.1*r(),.58)
 for(let i=0;i<6;i++)ivy(-.81-.49*i,.48+.17*i*i*.47,10.56,.58,.56)
 // Low oak observation step. Its collision disc is supplied by the room host.
 L([0,-.035,8],[0,.11,8],1.25,dark,32)
 L([0,.1,8],[0,.29,8],1.2,umber,32)
 L([0,.28,8],[0,.36,8],1.3,0xb17743,32)
 for(let i=-4;i<=4;i++){
  const r=Math.sqrt(1.28**2-(.252*i)**2)
  B(.252*i,.361,8,.008,.003,2*r,umber)
 }
 for(let i=0;i<16;i++){
  const a=tau*i/16
  E(1.15*cos(a),.362,8+1.15*sin(a),.027,.005,.027,iron,6,3)
 }
 // Carpenter's bench and ceramics, on the left looking out at the bells.
 for(const x of [1.84,3.73])for(const z of [8.99,9.86]){
  B(x,.46,z,.126,1,.126,umber)
  B(x,.1,z,.15,.22,.15,dark)
 }
 for(let i=0;i<4;i++)B(2.78,1,8.96+i*.31,2.34,.116,.3,i%2?0x95613b:0x845133)
 B(2.77,.82,8.98,2.04,.26,.099,dark)
 B(2.77,.28,9.76,2.03,.11,.12,dark)
 for(const [x,z,R,h] of [[2.19,9.24,.129,.245],[3.43,9.61,.175,.34]]){
  L([x,1.06,z],[x,1.06+h,z],R*.66,pale,18,R)
  L([x,1.06+h,z],[x,1.07+h,z],R,teal,18,R*.98)
  L([x,1.07+h,z],[x,1.074+h,z],R*.88,dark,18)
  for(let i=0;i<12;i++){
   const p=j=>[x+R*(.85+.54*cos(j*tau/12)),1.06+h*(.55+.32*sin(j*tau/12)),z]
   L(p(i),p(i+1),.016,pale,5,.016,false)
  }
  for(let i=0;i<11;i++){
   const a=tau*i/11
   E(x+.84*R*sin(a),1.064+h*.55,z+.84*R*cos(a),.015,.03,.015,teal,5,3)
  }
 }
 for(let i=0;i<13;i++){
  const X=2.63+i*.043,c=i===1||i===11?teal:0xffe2b5
  B(X,1.067,9.27,.045,.014,.94,c)
  B(X,.79,8.79+.026*sin(i*2),.047,.568+.033*sin(i),.043,c)
  L([X,.49,8.78],[X+.017,.415+r()*.045,8.76],.008,pale,4)
 }
 for(let i=0;i<4;i++)B(3.93,.95+.89*i,7.64,.79,.095,2.43,umber)
 for(let i=0;i<24;i++){
  const j=floor(i/8),z=6.71+i%8*.25,h=.37+.28*r()
  B(3.91,1+.89*j+h/2,z,.51,h,.215,[teal,stone,dark,umber][i%4])
  B(3.648,1.11+.89*j,z,.02,.036,.215,gold)
 }
 for(const z of [6.43,8.84])B(3.95,1.91,z,.78,3.74,.11,dark)
 function arch(x,h,z,A,R,d,W){
  const p=frame(x,z,A)
  const v=(j,R,z)=>p(R*cos(j*PI/14),h+R*sin(j*PI/14),z)
  for(let i=0;i<14;i++){
   const t=R+W*(i===6||i===7?1.16:1)
   for(const s of [-d,d])quad(v(i,R,s),v(i+1,R,s),v(i+1,t,s),v(i,t,s),i%2?ochre:pale)
   for(const r of [R,t])quad(v(i,r,-d),v(i+1,r,-d),v(i+1,r,d),v(i,r,d),r===R?stone:pale)
  }
 }
 function house(x,z,A,w,d,h,base,near=false){
  const p=frame(x,z,A),plaster=r()<.52?ochre:0xf3d4a0
  box(x,(h+base)/2,z,w,h-base,d,plaster,A)
  box(...p(0,h-.23,0),w+.24,.21,d+.21,pale,A)
  const top=h+.28*w
  for(const s of [-1,1]){
   const q=(u,t)=>p(u,t,d*.5*s)
   quad(q(-w*.5,h),q(0,top),q(w*.5,h),q(.02,h),plaster)
   const at=(k,j)=>p(s*k*(w*.5+.34),top-(.28*w+.16)*k,j*(d*.5+.29))
   quad(at(0,-1),at(1,-1),at(1,1),at(0,1),tile)
   for(let i=0;i<8;i++)beam(at(i/8,-1),at(i/8,1),.056,i%2?0xcd743f:0xe78a55,5)
   for(let j=-1;j<=1;j+=near?.088:.158)beam(at(0,j),at(1,j),.073,r()<.64?0xd7764f:0xea9862,5)
   for(let i=-1;i<=1;i++){
    const at=(u,b,v)=>p(i*.29*w+u,h-1.5+b,s*(d*.5+v))
    box(...at(0,0,.01),w*.158,1.49,.106,slate,A)
    box(...at(0,-.82,.067),w*.19,.16,.28,pale,A)
    box(...at(0,0,.063),.053,1.45,.063,umber,A)
    if(near)for(const side of [-1,1])box(...at(side*.112*w,0,.06),.058*w,1.54,.15,teal,A)
   }
   if(near)ivy(...p(s*w*.43,h-.34,d*.52),2.8)
  }
  box(...p(.28*w,top-.27,.26*d),.51,1.89,.53,stone,A)
  box(...p(.28*w,top+.69,.26*d),.66,.16,.67,pale,A)
 }
 // A second, lower skyline is only visible through the window and the alleys.
 box(0,-6.14,27,106,.35,45,0x379ca4)
 for(const [x,z,a,w,d,h] of [[-8,17,.21,6,5,-1.16],[9,16,-.09,6,6,.05],[-3,16,.04,4,4,-2.1],[8,23,0,5,4,-.9],[-12,25,.17,7,4,1.3],[-15,17,-.2,5,6,1.4],[14,23,.14,5,7,2.6],[5,33,.3,5,4,1.9],[-8,33,.2,6,4,1.95]])house(x,z,a,w,d,h,-7)
 for(let k=0;k<3;k++){
  const a=25+k*1.1,w=14+k*.6,h=-1.26+k*1.24
  box(0,(h-7)/2,a,w,7+h,3,stone)
  box(0,h,a,w+.4,.26,3.21,pale)
  for(let i=-2;i<=2;i++){
   const x=i*2.74
   box(x,h-1.4,a-1.52,1.71,1.97,.22,slate)
   arch(x,h-1.13,a-1.7,0,.85,.18,.19)
   ivy(x+1,h+.11,a-1.65,1.23,.82)
  }
 }
 const z=27.3
 for(const u of [-3.72,0,3.72]){
  box(u,4.27,z,.91,6.2,1.43,ochre)
  for(const y of [1.56,2.03,5.06,7.49])box(u,y,z,1.18,.25,1.72,pale)
  for(let j=-1;j<=1;j++)box(u+j*.29,7.56+r()*.22,z,.32,.49,1.18,stone)
  ivy(u,2,z-.84,1.59,.76)
 }
 for(const s of [-1,1]){
  const x=s*1.86
  arch(x,5.19,z,0,1.41,.67,.49)
  box(x,5.11,z,3.05,.18,.24,dark)
  for(const [u,v,a,b,c] of [[5.11,4.49,.068,.086,iron],[4.49,4.28,.24,.38,stone],[4.28,3.76,.38,.52,0xac7a40],[3.76,3.6,.52,.71,gold],[3.6,3.53,.71,.71,dark],[3.53,3.34,.073,.094,iron]])beam([x,u,z],[x,v,z],a,c,14,b)
  for(let j=-4;j<=4;j++){
   const q=j*.331,h=5.04+Math.sqrt(1.9**2-q*q),top=7.11+s*q*.29+r()*.29
   box(x+q,(h+top)/2,z,.338,top-h,1.2,ochre)
  }
  ivy(s*3.71,7.62,z-.72,1.38)
 }
 // Arcaded north street: its stepped houses share a flood mark and an open shop front.
 box(0,-3.7,-9,49,7.24,40.27,stone)
 for(let i=-4;i<=4;i++)house(i*5.44,-16-r()*1.21,0,5.52,5.8,4.34+r()*5.83,-.19,true)
 for(let i=0;i<4;i++)for(const s of [-1,1])house(s*(19.93+r()),7.2-5.69*i,-s*PI/2,5.63,5.6,5+r()*6,-.17,true)
 for(let i=-4;i<=4;i++){
  const x=i*4.5
  box(x,-.084,-12.54,4.47,.13,2.53,pale)
  box(x,.99,-12.97,2.82,2.39,.24,slate)
  box(x+2.25,1.38,-12.11,.58,2.84,.85,stone)
  box(x+2.25,2.68,-12.11,.87,.21,.98,pale)
  arch(x,2.72,-12.11,0,1.94,.39,.33)
  box(x,5.06,-12.11,4.52,.28,.99,pale)
  if(i%2===0)ivy(x,5.21,-11.61,1.89,1.5)
 }
 for(const s of [-1,1]){
  box(s*11.08,.39,10.48,12.95,1.03,.81,stone)
  box(s*11.08,.93,10.48,13,.17,1.04,pale)
  for(let i=0;i<5;i++)ivy(s*(5.12+i*2.79),1.05,10.03,.84)
 }
 // Dye cloth hangs in distinct folds below a sagging cable. The low hems
 // stay on the shop side of the lane.
 const pin=(t,z)=>[-15.96+t*12.1,4.77-.58*sin(PI*t),z+.066*sin(t*13)]
 for(const z of [-10.83,-10.31]){
  for(const t of [0,1])beam(pin(t,z),[-15.96+t*12.1,0,z],.092,umber,8,.142)
  for(let i=0;i<40;i++)beam(pin(i/40,z),pin((i+1)/40,z),.025,dark,4)
  for(let i=0;i<8;i++){
   const c=[teal,0xbe5339,pale,0x618998,0xdb9442][(i+(z<-10?0:3))%5],h=1.43+r()*.66
   const hem=(j,k)=>{
    const [x,y,b]=pin((i+.08+.83*j/14)/8,z)
    return [x,y-k*(h+.065*sin(j*1.23)),b+.086*sin(j*1.61)+k*.12]
   }
   for(let j=0;j<14;j++)for(const [a,b,t] of [[0,.82,c],[.82,.86,pale],[.86,.92,c],[.92,.94,pale],[.94,1,c]])
    cloth.quad(hem(j,a),hem(j+1,a),hem(j+1,b),hem(j,b),t)
   for(const j of [1,13])cloth.box(...hem(j,0),.068,.14,.071,umber)
  }
 }
 for(const [x,z,a] of [[6.15,-2.65,.14],[-6.9,-1.74,-.2],[-9.9,-1.96,.11],[13.99,-3,1.38]]){
  const p=frame(x,z,a)
  for(const s of [-1,1])for(const b of [-1,1])box(...p(1.04*s,.48,b*.48),.085,1,.095,dark,a)
  box(...p(0,.98,0),2.56,.1,1.19,umber,a)
  for(const s of [-1,1]){
   box(...p(.61*s,1.12,0),1.1,.24,.91,0xab723f,a)
   for(let i=0;i<15;i++)ell(...p(.61*s+(i%5-2)*.205,1.26+r()*.07,(floor(i/5)-1)*.242),.123,.126,.123,s<0?0xdb6230:0xe2b73d,7,4)
  }
 }
 town.attach(group,paint(),'退水街・鐘樓遠景')
 inside.attach(group,paint(true),'南窗・踏台與茶具')
 green.attach(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'長春藤')
 const silk=cloth.attach(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'染坊・長廊')
 const attr=silk.geometry.attributes.position,rest=attr.array.slice()
 return (_,time)=>{
  for(let i=0;i<rest.length;i+=3)attr.array[i+2]=rest[i+2]+.076*max(0,4.16-rest[i+1])*sin(time*1.69+rest[i]*1.16+rest[i+1])
  attr.needsUpdate=true
 }
}
