import {oreDetail128,oreTimber128,shaftLamp128} from './ore-detail128.mjs.js'
import {oreRidge128} from './ore-ridge128.mjs.js'
import {oreViaduct} from './ore-viaduct96.mjs.js'
import {mineLode52} from './ore52-lode.mjs.js'
import {mineFlanks52,schist52} from './ore52-faults.mjs.js'
import {mineWard} from './ore52-bents.mjs.js'
import {snowVillage52} from './snow52-village.mjs.js'
import {ledgeFlight} from '../inhabitants/ridge-birds.mjs.js'
// Iron viaduct on the old 72 m alignment. The roofed mine, foot deck,
// rail height and all 159 treads take their measures from ore-topology.
import * as T from '../vendor/three.module.min.js'
import {height,block,parcel} from '../atlas.mjs.js'
import {mine} from '../ore-topology.mjs.js'
import {batch,tau} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {sin,cos,PI,hypot,min,max,abs,ceil}=Math
const steel=0x3f4647,black=0x252732,brass=0xd49a49,cream=0xedd8aa,rust=0x98462a,wood=0x87502c,slate=0x484341
const {x:X,y:H,z:Z,n,stride,start,end,turn,rise,columns,stops,bank,rail}=mine
const top=rail-H
const at=(x,z)=>height(X+x,Z+z)-H
const room=(x,z,w,d,y,Y)=>parcel(X+x,Z+z,w,d,H+y,H+Y)
const post=(x,z,r,y,Y)=>block(X+x,Z+z,r,H+y,H+Y)
const mat=s=>finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),s)
function railings(b,a,c,s,hit=true){
 const [x,y,z]=a,[w,h,d]=c,n=ceil(hypot(w-x,d-z)/1.72)
 for(let k=0;k<=n;k++){
  const t=k/n,U=x+(w-x)*t,W=z+(d-z)*t,Y=y+(h-y)*t
  b.beam([U,Y-.18,W],[U,Y+1.044,W],.054,steel,7)
  b.beam([U,Y+.936,W],[U,Y+1.101,W],.068,brass,7)
 }
 for(let j of [.431,.747,1.033])b.beam([x,y+j,z],[w,h+j,d],j===1.033?.066:.029,j===1.033?s:steel,6)
 if(hit){
  if(abs(h-y)<.01)room((x+w)/2,(z+d)/2,.09+abs(w-x),.09+abs(z-d),y-.182,y+1.055)
  else room((x+w)/2,(z+d)/2,.094+abs(w-x),.094+abs(z-d),min(y,h)-.331,max(y,h)+1.063)
 }
}
function oreStairs(b,t,light,glow){
 for(let j=0;j<3;j++){
  const x=columns[j],lower=n*rise*j,sgn=j%2?-1:1,z0=j%2?end:start,z1=j%2?start:end
  for(let k=0;k<n;k++){
   const z=z0+sgn*(k+.5)*stride,y=lower+(k+1)*rise
   t.box(x,y-.093,z,2.85,.186,stride-.003,k%4?0x946238:0x7f5131)
   b.box(x,y-.022,z-sgn*(stride*.5-.024),2.85,.046,.052,k%3?0x9d7648:brass)
   if(k%3===0)b.box(x,y-.221,z,2.901,.112,.116,steel)
   if(k%5===0){
    // Solid understructure, recessed below each lowest nose. It blocks
    // traversal through a flight, without reaching the tread above.
    const h=y-.446
    if(h>.02)room(x,z+sgn*.945,2.846,2.316,-.47,h)
   }
  }
  for(const s of [-1,1]){
   const a=x+s*1.351
   railings(b,[a,lower,z0],[a,lower+n*rise,z1],wood)
   b.beam([a,lower-.299,z0],[a,lower+n*rise-.299,z1],.139,rust,7)
   const p=k=>[a,lower+k*n*rise-.071,z0+k*(z1-z0)]
   for(let k=0;k<6;k++){
    const u=p(k/6),v=p((k+1)/6)
    if(u[1]>0){
     b.beam([a,-.331,u[2]],u,.126,steel,8)
     b.beam([a,-.12,u[2]],v,.083,0x71463b,6)
    }
    if(k%3===0){
     light.ell(a,u[1]+1.249,u[2],.092,.141,.092,0xffbf60,9,6)
     glow.push([a,u[1]+1.249,u[2],1.624,1.644,0xffab52])
    }
   }
  }
  if(j<2){
   const v=turn[j],c=x+1.8,y=lower+n*rise
   t.box(c,y-.116,v,6.444,.232,3.013,0x925e37)
   room(c,v,6.444,3.01,y-.431,y-.259)
   railings(b,[x-1.349,y,z1+2.92*sgn],[x+4.951,y,z1+2.92*sgn],wood)
   for(const a of [x-1.351,x+4.951])railings(b,[a,y,z1],[a,y,z1+2.92*sgn],wood)
   for(let m=-1;m<=1;m++)b.beam([c-3.19,y-.295,v+m],[c+3.19,y-.295,v+m],.139,steel,7)
  }
 }
 const x=columns[2],z=(end+65.383)*.5
 t.box(x,top-.101,z,2.84,.202,65.394-end,wood)
 room(x,z,2.84,65.394-end,top-.343,top-.226)
 for(const d of [-1,1])railings(b,[x+1.351*d,top,end],[x+1.351*d,top,65.422],wood)
}
function girders(b,t,wall){
 // Ground roads 16 (west) and 15 (east) run underneath. The last
 // span cantilevers over the climbing road rather than standing in it.
 const piers=[-69,-51,-32,10,32.9,45.17,55.92]
 for(let [i,x] of piers.entries()){
  const y=at(x,72)-4
  wall.box(x,y+3.317,72,4.525,7.81,8.739,0x655747)
  for(const s of [-1,1]){
   const z=72+s*3.091
   b.beam([x,y+2.844,z],[x,top-1.376,z],.651,rust,9,.463)
   for(let j=0;j<4;j++){
    const h=y+4+j*(top-y-5.61)*.25
    b.beam([x,h,z],[x,h+.332,z],.715,steel,9)
    b.beam([x,h,z],[x,h+(top-y-5.61)*.25,72-s*3.091],.151,steel,6)
   }
  }
  b.box(x,top-1.662,71.894,3.416,.926,9.831,steel)
  room(x,72,4.55,8.771,y,top-.891)
  if(i===piers.length-1)continue
  const w=piers[i+1],l=w-x,h=min(13.47,.368*l)
  for(const s of [-1,1]){
   const z=72+3.37*s,k=2*ceil(l/7.327)
   let a=null
   for(let j=0;j<=k;j++){
    const u=j/k,X=x+l*u
    const p=[X,top-2.421-h*(1-sin(u*PI)),z],q=[X,top-.814,z]
    b.beam(p,q,.119,0x894832,6)
    if(a){
     b.beam(a[0],p,.329,rust,7)
     b.beam(a[1],q,.227,steel,7)
     b.beam(a[j%2],j%2?p:q,.089,0xa25e41,6)
     b.box(X,p[1],z,.612,.534,.48,steel)
     for(const d of [-1,1])b.ell(X+d*.178,p[1],z+s*.211,.099,.096,.073,brass,8,4)
    }
    a=[p,q]
   }
  }
 }
 b.box(.036,top-.914,72,139.811,1.047,6.231,steel)
 room(0,72,139.79,6.23,top-1.413,top+5.611)
 for(let i=0;i<193;i++){
  const x=-69.59+i*.724
  if(x> -50&&x<16)continue
  t.box(x,top-.319,72,.391,.197,4.267,0x6e4930)
  for(const s of [-1,1])b.box(x,top-.204,72+1.297*s,.41,.061,.419,steel)
 }
 for(const [a,c] of [[-69.86,-50],[16,69.8]])for(const s of [-1,1]){
  b.box((a+c)*.5,top-.115,72+s*1.297,c-a,.173,.089,0x625247)
  b.box((a+c)*.5,top-.026,72+s*1.297,c-a,.056,.145,0xc6bda8)
 }
 for(let i=0;i<217;i++){
  const x=-70.004+i*.469
  t.box(x,top-.112,67.605,.464,.224,4.473,i%3?0x76543d:0x866251)
  if(i%7===0){
   b.beam([x,top-.299,65.549],[x,top-.299,71.39],.094,steel,7)
   b.beam([x,top-.297,65.549],[x,top-2.96,71.451],.117,rust,6)
  }
 }
 room(-19.27,67.605,101.81,4.516,top-.519,top-.239)
 for(let [x,w] of [[-70.11,20.76],[23.61,31.42]])railings(b,[x,top,65.462],[w,top,65.462],rust)
 for(let [x,w] of [[-70.11,-60.736],[-57.34,20.475],[23.861,31.42]])railings(b,[x,top,69.607],[w,top,69.607],rust)
 for(let x of [-70.106,31.42])railings(b,[x,top,65.462],[x,top,69.607],rust)
}
function pithead(b,t,rock,light,glow){
 // Twin east/west shafts are slotted into the hillside. Never cover
 // the lane at platform height, including the camera facing west.
 for(const s of [-1,1]){
  const w=s<0?53.384:44.648,step=s<0?4.599:3.599
  const ring=(a,j)=>[s*(w+j*step),top+3.184+5.053*sin(a),70.698+6.384*cos(a)]
  // Light timber snow shed on the east side, above the road cut.
  // The inner bent and a through-truss carry the unsupported end.
  if(s>0){
   for(const a of [0,PI]){
    const [x,,z]=ring(a,0),[u]=ring(a,7)
    const y=top-1.036
    t.box((x+u)/2,y,z,u-x+.296,.661,.533,wood)
    b.box((x+u)/2,y-.39,z,u-x+.344,.133,.692,steel)
    room((x+u)/2,z,u-x+.326,.674,y-.466,top+3.304)
    for(let i=0;i<7;i++){
     const A=ring(a,i),B=ring(a,i+1),d=i<3?A:B
     b.beam(A,B,.171,rust,7)
     b.beam([A[0],y,z],[B[0],y,z],.146,steel,7)
     b.beam([i<3?B[0]:A[0],y,z],d,.158,rust,7)
     b.ell(A[0],y,z+.311*cos(a),.135,.135,.058,brass,9,6)
    }
    t.beam([u,y,z],ring(a,7),.209,wood,8)
    b.beam([x-1,at(x-1,z)-.425,z],[x,y,z],.576,steel,8,.466)
    post(x-1,z,.618,at(x-1,z)-1,y+.061)
   }
   for(let i=0;i<=7;i++){
    const x=w+step*i
    b.beam([x,top-1.19,64.129],[x,top-1.19,77.261],.224,steel,7)
   }
   // Freeze no part of the hill across the diagonal approach below.
   room((w+69.856)/2,70.698,25.331,13.057,top-1.479,top+8.251)
  }
  for(let j=0;j<7;j++){
   for(let k=0;k<17;k++){
    const a=k*PI/17,c=(k+1)*PI/17
    const A=ring(a,j),B=ring(c,j),C=ring(c,j+1),D=ring(a,j+1)
    if(s<0)rock.quad(A,B,C,D,k%3?0x4e4c48:0x615445)
    else t.quad(A,B,C,D,k%3?0x734938:0x915638)
    t.beam(A,B,.237,j%2?0x744134:0x915938,6)
    if(j===6&&s>0)t.beam(C,D,.237,0x744134,6)
    if(k%4===2)b.beam(A,D,.08,0x927044,6)
   }
   for(const a of [0,PI]){
    const [x,y,z]=ring(a,j)
    const foot=s<0?at(x,z)-.747:top-1.038
    t.beam([x,foot,z],[x,y+.131,z],.207,barkTone(j),8)
    post(x,z,.302,foot-.22,y+.081)
    if(a!==0&&s<0){
     const g=ring(a,j+1)
     rock.quad([x,top-1,z],[x,y,z],g,[g[0],top-1,z],0x564d44)
    }
   }
   const [x,y,z]=ring(1.88,j)
   b.beam([x,y-.035,z],[x,top+4.745,z],.057,steel,6)
   shaftLamp128(b,light,x,top+4.585,z)
   glow.push([x,top+4.585,z,4.557,4.553,0xff964e])
  }
  if(s>0)continue
  // Westbound rack line continues through this arch.
  mineFlanks52(rock,at,room,top)
 }
 glow.push([-66.612,top+1.846,65.21,4.9,5.27,0x46dce4])
}
const barkTone=j=>j%3?0x774538:0x603629
// Regular maintenance access on the outer side of each stack. Keep all
// new steelwork inside the registered radius and at the cap height.
function flueAccess(b,x,h){
 const z=-41,y=at(x,z),side=x<0?-1:1
 const P=(i,v,r)=>[x+r*cos(i*PI/5),y+v,z+r*sin(i*PI/5)]
 const deck=h*(x<0?.797:.833),outer=3.47
 const dark=0x302b2a,lead=0x69635d,ochre=0xb3763e
 for(let i=0;i<10;i++){
  // Support gussets, tread lip and shadowed soffit. The closed hatch sits on
  // the outboard edge of the platform directly above the ladder.
  const q=(k,r,d)=>P(i+k,deck+d,r)
  b.quad(q(0,2.53,0),q(1,2.53,0),q(1,outer,0),q(0,outer,0),lead)
  b.quad(q(0,outer,0),q(1,outer,0),q(1,outer,-.173),q(0,outer,-.173),rust)
  b.quad(q(0,outer,-.173),q(1,outer,-.173),q(1,2.51,-.173),q(0,2.51,-.173),dark)
  b.beam(q(0,2.57,-.91),q(0,3.411,-.125),.087,steel,5)
  b.beam(q(0,3.395,-.144),q(0,3.395,1.061),.056,steel,6)
  for(const v of [.545,1.039])b.beam(q(0,3.395,v),q(1,3.395,v),.052,v>1?ochre:steel,6)
  // A soot-dark liner over the old closed cap. Use a shallow rebate
  // rather than raising the crown above the flight clearance.
  b.quad(P(i,h-.69,2.444),P(i,h-.052,2.665),P(i+1,h-.052,2.665),P(i+1,h-.69,2.444),0x9d6045)
  b.quad(P(i,h-.052,2.665),P(i,h+.018,2.116),P(i+1,h+.018,2.116),P(i+1,h-.052,2.665),i%3?0x72554a:0x614740)
  b.idx.push(b.pt(...P(i,h+.022,2.151),0x211d1f),b.pt(x,y+h+.022,z,0x100e10),b.pt(...P(i+1,h+.022,2.151),0x211d1f))
 }
 const ladder=(s,v,r=3.282)=>[x+side*r,y+v,z+s*.333]
 const start=.62*h+.86
 b.box(x+side*3.036,y+deck+.033,z,.595,.063,.859,dark)
 b.box(x+side*3.036,y+deck+.069,z,.511,.036,.741,steel)
 for(const s of [-1,1]){
  b.beam(ladder(s,start),ladder(s,deck-.128),.055,ochre,6)
  for(const v of [start+.693,deck-.843])b.beam(ladder(s,v,2.51),ladder(s,v),.058,steel,5)
 }
 for(let v=start+.297;v<deck-.188;v+=.369)b.beam(ladder(-1,v),ladder(1,v),.039,lead,5)
}
export function coalroad(g){
 const root=new T.Group();root.position.y=H;g.add(root)
 const b=batch(),t=batch(),wall=batch(),lamps=batch(),glow=[]
 root.name='煤峽・鐵橋與沿崖棧梯'
 flueAccess(b,-22,40);flueAccess(b,19,50)
 oreStairs(b,t,lamps,glow)
 girders(b,t,wall)
 oreViaduct(b,t,wall,lamps,glow)
 pithead(b,t,wall,lamps,glow)
 oreDetail128(root,top)
 oreRidge128(root)
 const steelwork=b.attach(root,mat('town'),'扇形橋桁與月台護欄',true)
 const oak=t.attach(root,oreTimber128(top),'坑道鋼軌枕木與階梯',true)
 wall.attach(root,schist52(),'冰蝕岩層與坑口')
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 lamps.attach(root,lit,'礦石光與油燈')
 const intensity={value:.239}
 haloes(root,glow,intensity)
 const town=mineWard(g),lode=mineLode52(root,top),street=snowVillage52(g,mine)
 const birds=ledgeFlight(root,[
  [15.283,top+1.093,65.462,PI,2.04,2.831,1,1.33],
  [19.891,top+1.093,65.462,PI,1.377,2.133,-1,1.13,3.476],
  [-38.398,top+1.093,65.462,PI,3.12,3.97,1,1.27,4.417]
 ])
 return (call,t,p)=>{
  if(p){town(p);street(p);lode.visible=hypot(p.x-X+64,p.z-Z-64.5,p.y-mine.rail)<76}
  birds(t,p)
  lit.color.setScalar(.927+.557*daylight.night)
  intensity.value=.218+.27*daylight.night+.03*sin(t*3.19)
 }
}
