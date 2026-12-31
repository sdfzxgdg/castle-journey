// Metres in each workbench's local axes. Fixed grain is applied only to the
// stationary timberwork; the blade, treadle and leather move with their finish.
import {batch,shade,tau} from '../sculpt.mjs.js'
import * as T from '../vendor/three.module.min.js'
const {sin,cos,PI}=Math
const oak=0x885335,heart=0x593727,iron=0x323438,edge=0x776854,brass=0xc58c4c
const sides=[-1,1]

// Planks follow the trough, with darker end grain and a worn shoulder.
function board(b,x,y,z,width,height,depth,across,col){
 const a=width/2,h=height/2,l=depth/2,r=.009
 const points=[[-a,-h],[a,-h],[a,h-r],[a-r,h],[-a+r,h],[-a,h-r]]
 const end=j=>points.map(([u,v])=>across?[x+l*j,y+v,z+u]:[x+u,y+v,z+l*j])
 const A=end(-1),B=end(1)
 for(let j=0;j<6;j++){
  const k=(j+1)%6
  b.quad(A[j],A[k],B[k],B[j],col,[.5,.93,1.25,1.05,1.25,.93][j])
 }
 for(const t of [A,B]){
  b.quad(t[0],t[1],t[2],t[5],col,.76)
  b.quad(t[5],t[2],t[3],t[4],col,.91)
 }
}
// Short contact gradients baked only on the inner faces, below the rim and
// underneath the bench. Leave exposed edges free to catch directional light.
export function seatShadows(mesh,w,d,open){
 const {position:p,color:c}=mesh.geometry.attributes
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)),z=Math.abs(p.getZ(i)),y=p.getY(i)
  let f=1
  if(y<=.408)f=.52+.39*sin(Math.max(0,y)*7.6)
  else if(open&&y<.81&&x<w*.5-.062&&z<d*.5-.061){
   const edge=Math.min(w*.5-x,d*.5-z)
   f=1-.36*Math.max(0,1-(y-.52)/.27)*Math.max(0,1-edge/.37)
  }
  c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f)
 }
}
export const benchDrop=.186
export function joinery(b,w,d,open,workingSide){
 // A low lip on the player side exposes the work from a .96 m eye.
 // Shorten only the feet and stays. The tub, hoop and tool keep their scale.
 const foot=open?benchDrop:0
 b.box(0,.46,0,w,.122,d,heart)
 for(let k=0;k<6;k++)board(b,0,.505,(k-2.5)*d/6,d/6-.003,.035,w,true,shade(oak,.81+.15*cos(k*1.53)))
 for(const s of sides){
  const x=s*(w/2-.127)
  b.box(x,.36,0,.114,.103,d-.066,heart)
  for(const t of sides){
   const z=t*(d/2-.12)
   b.box(x,.207+foot/2,z,.144,.444-foot,.145,heart)
   b.box(x,.073+foot,z,.164,.101,.163,iron)
   b.box(x,.126+foot,z,.166,.013,.164,edge)
   b.box(x,.313+foot*.29,z,.164,.058,.171,iron)
   b.beam([x,.178+foot*.77,z],[x-s*.26,.409,z],.046,oak,6)
   b.beam([x,.18+foot*.77,z],[x,.391,z-t*.228],.037,oak,6)
   if(open){
    const a=(w/2-.044)*s,h=t*(d/2-.19)
    const inset=s===workingSide?.106:0
    b.box(a,.649-inset/2,h,.105,.388-inset,.077,iron)
    b.box(a,.844-inset,h,.116,.018,.087,edge)
    for(const y of (inset?[.533,.671]:[.533,.671,.786])){
     b.beam([s*w/2,y,h],[s*(w/2+.018),y,h],.023,edge,8,.018)
     b.beam([s*(w/2+.018),y,h],[s*(w/2+.026),y,h],.015,brass,6,.012)
    }
   }
  }
  if(open)for(let j=0;j<3;j++){
   if(s!==workingSide||j<2)board(b,s*(w/2-.045),.572+j*.106,0,.09,.104,d,false,[0x6d412e,0x925532,0xae7040][j])
   board(b,0,.567+j*.093,s*(d/2-.046),.089,.09,w-.182,true,[0x60341e,0x82472b,0xa95f36][j])
  }
 }
}

// Discrete staves carry the hoops. The lip drains through a short copper pipe.
export function sluice(b,flow,ore){
 b.box(0,.56,0,1.161,.03,2.06,0x498486)
 for(let k=-3;k<=3;k++){
  board(b,0,.576,k*.25,.043,.097,1.16,true,0x563a2e)
  for(const s of sides)b.box(.544*s,.603,k*.25,.052,.051,.066,iron)
  for(let n=0;n<6;n++){
   const x=(n-2.5)*.177+.026*cos(k*n+2)
   const z=k*.25-.065-.018*sin(k+n)
   ore.ell(x,.575,z,.088,.024+.012*sin(n+k),.053,n%3?0x303739:0x495153,6,3)
   ore.ell(x+.016,.593,z,.028,.012,.021,n%2?0x687179:0x444f53,5,3)
   const c=n%2?0xbadbc4:0x80c5be
   flow.quad([x-.018,.578,z-.064],[x+.009,.578,z-.058],[x+.017,.578,z+.011],[x,.578,z+.012],c)
  }
 }
 for(const s of sides)b.box(s*.131,.752,-.896,.095,.456,.23,heart)
 b.box(0,.919,-.88,.54,.059,.447,oak)
 const p=(i,y,r)=>[r*cos(i*tau/16),y,-.89+r*sin(i*tau/16)]
 for(let n=0;n<16;n++){
  const c=shade(oak,1+.18*sin(n*2.481))
  b.quad(p(n,.947,.204),p(n+1,.947,.204),p(n+1,1.381,.25),p(n,1.381,.25),c)
  b.quad(p(n,1.381,.25),p(n+1,1.381,.25),p(n+1,1.381,.216),p(n,1.381,.216),c,1.54)
  b.quad(p(n,1.339,.216),p(n+1,1.339,.216),p(n+1,1.381,.216),p(n,1.381,.216),heart)
 }
 for(const y of [.963,1.057,1.311]){
  const r=.213+(y-.947)*.106
  b.beam([0,y,-.89],[0,y+.035,-.89],r,0x9f6334,16,r+.004)
  b.beam([0,y+.035,-.89],[0,y+.04,-.89],r+.005,brass,16)
 }
 b.beam([0,1.346,-.89],[0,1.35,-.89],.218,0x407879,16)
 b.beam([0,1.129,-.699],[0,1.129,-.478],.055,0x834c30,12)
 b.beam([0,1.129,-.523],[0,1.129,-.466],.069,brass,12)
 b.beam([0,1.129,-.471],[0,1.129,-.463],.049,0x352920,12)
 b.beam([0,1.129,-.575],[0,1.254,-.575],.018,iron,8)
 b.beam([-.089,1.254,-.575],[.089,1.254,-.575],.018,brass,8)
 // The arc is continuous with the nozzle. Distance down the fall grows as t².
 const arc=(u,k)=>{
  const a=k*tau/9,r=.044-.021*u+.007*sin(13*u+2*a)*u
  return [r*cos(a),1.129-.558*u*u+r*sin(a)*(1-u),-.465+.171*u+r*sin(a)*u]
 }
 for(let i=0;i<9;i++)for(let j=0;j<9;j++)
  flow.quad(arc(i/9,j),arc(i/9,j+1),arc((i+1)/9,j+1),arc((i+1)/9,j),[0x91cccc,0x75aeb1,0xc2e6db,0x6ba2ad][j%4],.87+.16*sin(i+j))
 for(let k=0;k<14;k++)flow.ell(.071*cos(k*2.4),.579,-.31+.048*sin(k*2.4),.024,.017,.026,0xccede6,5,3)
}

function charcoal(b,x,y,z,seed,len=.239,r=.081){
 const angle=(r<.05?.035:.114)*sin(seed*3.8)
 const V=(i,k)=>{
  const a=i*tau/7,u=(1+.121*sin(5*i+seed))*r*(k?.87:1)
  return [x+u*cos(a)+k*len*sin(angle),y+u*sin(a)+k*.017,z+k*len*cos(angle)]
 }
 for(let i=0;i<7;i++){
  b.quad(V(i,0),V(i+1,0),V(i+1,1),V(i,1),0x39363b,.82+.36*cos(i*4.3+seed))
  for(const k of [0,1]){
   const a=V(i,k),c=V(i+1,k)
   const m=[x+k*len*sin(angle),y+k*.017,z+k*len*cos(angle)]
   b.idx.push(b.pt(...a,0x51494a,.7),b.pt(...c,0x504950,1.16),b.pt(...m,0x302e33))
  }
 }
}
export function coalBin(b,scoop,load){
 b.box(.278,.674,0,.071,.306,1.052,heart)
 for(let k=0;k<30;k++){
  const x=-.56+k%5*.172,z=-.433+Math.floor(k/5)%3*.29,y=.606+Math.floor(k/15)*.147
  charcoal(b,x,y,z,k)
 }
 // Raised fork at the rear and a socket in the lip support the idle scoop.
 for(const s of sides){
  const top=.94-s*.031
  b.box(-.294+s*.12,top-.103,-.442,.052,.164,.066,heart)
  b.box(-.294+s*.12,top-.032,-.442,.064,.064,.078,iron)
 }
 b.box(-.29,.867,-.442,.33,.05,.075,edge)
 b.box(-.224,.96,.545,.115,.397,.097,oak)
 b.box(-.224,1.147,.54,.125,.035,.106,iron)
 for(let k=0;k<9;k++)charcoal(load,.408+(k%2)*.161,.602+Math.floor(k/6)*.139,-.43+Math.floor(k/2)%3*.299,k+1,.235,.075)
 board(scoop,0,.006,0,.333,.036,.363,true,iron)
 for(const s of sides){
  scoop.box(s*.158,.054,0,.024,.111,.361,iron)
  scoop.box(s*.16,.11,0,.026,.014,.361,edge)
 }
 scoop.box(0,.057,.17,.31,.101,.025,iron)
 scoop.box(0,.024,-.184,.323,.018,.028,edge)
 scoop.beam([0,.071,.138],[0,.268,.897],.038,0xaf7648,10,.03)
 scoop.beam([0,.071,.138],[0,.108,.282],.049,edge,10,.046)
 for(let i=0;i<4;i++)scoop.beam([0,.225+i*.011,.736+.042*i],[0,.234+i*.011,.772+.042*i],.036,heart,10)
 for(let k=-1;k<=1;k++)charcoal(scoop,k*.091,.071,-.13,k,.244,.044)
}

export function bellows(b,lid,skin){
 b.beam([.47,.61,-.49],[.47,.61,.49],.067,iron,12)
 for(const s of sides){
  b.box(.47,.596,.435*s,.208,.151,.088,heart)
  b.beam([.47,.61,.39*s],[.47,.61,.481*s],.089,edge,12,.071)
  b.beam([.47,.61,.477*s],[.47,.61,.499*s],.045,brass,8,.032)
 }
 for(let j=-2;j<=2;j++)board(lid,-.55,.03,.154*j,.152,.1,1.55,true,shade(0xb3743f,.84+.15*cos(j*2.15)))
 for(const x of [-1.174,-1.061,-.948,-.11,.099]){
  lid.box(x,.088,0,.045,.029,.771,x<-.8?heart:iron)
  for(const s of sides)lid.beam([x,.099,s*.316],[x,.113,s*.316],.014,brass,6)
 }
 // Eight ridges are bound along the fixed toe and pivoting treadle. Store the
 // fraction up each fold so both seams stay fastened as the foot presses down.
 const rings=[]
 for(let n=0;n<=8;n++){
  const w=n%2?.349:.318,r=.07,k=n/8,u=n%2?-.82:-.778,v=n%2?.34:.298
  rings.push([[u,-w+r],[u+r,-w],[v-r,-w],[v,-w+r],[v,w-r],[v-r,w],[u+r,w],[u,w-r]]
   .map(([x,z])=>skin.pt(x,k,z,n%2?0xaa6342:0x46211a)))
 }
 for(let i=1;i<rings.length;i++)skin.band(rings[i],rings[i-1])
 // Fireclay lining, stagger the brick bonds on alternate courses.
 b.box(1.30,.164,0,.548,.333,.766,0x422c26)
 for(let j=0;j<4;j++){
  const y=.057+j*.121
  for(const s of sides){
   for(let k=-1;k<=1;k++){
    const c=(k+j)%2?0x89442d:0xa15a3d
    b.box(1.3+s*.225,y,k*(j%2?.251:.179),.106,.117,j%2?.248:.176,c)
   }
   for(const k of [-1,1])b.box(1.3+k*(j%2?.085:.141),y,s*.327,j%2?.164:.277,.117,.111,j%2?0x6f392b:0x813f2e)
  }
 }
 b.beam([.605,.623,0],[1.062,.357,0],.114,iron,12,.073)
 for(const f of [.05,.26,.76,.91]){
  const point=t=>[.605+.457*t,.623-.266*t,0]
  b.beam(point(f),point(f+.073),.126-.041*f,edge,12)
 }
 for(let n=0;n<14;n++)b.ell(1.30+.13*sin(n*5),.369+.02*cos(n*1.6),.186*cos(n*8),.069,.066,.081,0x3b2c2b,6,4,0,.16)
}
export function bindLeather(mesh){
 const g=mesh.geometry,attr=g.attributes.position,rest=attr.array.slice()
 let theta
 attr.setUsage(T.DynamicDrawUsage)
 return a=>{
  if(theta===a)return
  theta=a
  const c=cos(a),s=sin(a)
  for(let i=0;i<attr.count;i++){
   const x=rest[i*3],f=rest[i*3+1]
   attr.setXY(i,x+f*((x-.47)*(c-1)+.019*s),.522+f*(.088+(x-.47)*s-.019*c))
  }
  attr.needsUpdate=true
  g.computeVertexNormals()
 }
}
export function hearth(root){
 const flame=batch()
 for(let i=0;i<9;i++){
  const x=.106*cos(2.4*i),z=.184*sin(2.4*i),h=.154+.128*cos(1.71*i)**2
  const ring=(r,y,col)=>Array.from({length:6},(_,j)=>flame.pt(x+.049*y+cos(j*PI/3)*r,h*y,z+r*sin(j*PI/3),col))
  const fuel=ring(.051,0,0xf74613),core=ring(.039,.35,0xffc443),tip=ring(.002,1,0xf77923)
  flame.band(core,fuel);flame.band(tip,core)
 }
 const fire=flame.attach(root,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'風箱・炭火')
 fire.position.set(1.3,.39,0)
 return fire
}
