import {block} from '../atlas.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,hypot,PI,tau,min,max,abs} from '../sculpt.mjs.js'
import {inField,onPlot,reserved} from '../dune/village-plan.mjs.js'
import {field} from './verge.mjs.js'
import {plantation,talus} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const wood=0x674431,ash=0x9c734a,stone=0xe7bd7c,dusk=0x3b3431,jade=0x397269
// Rings and cloth follow the old drying terraces. Handrails, struts and
// grain baskets stop short of the path to the glider or windward apron.
export function lowVillage(group,H,parcels){
 const r=random(6882),b=batch(),cloth=batch(),orchard=[],grass=[],rocks=[]
 const pick=P=>P[Math.floor(r()*P.length)]
 const F=new T.Group();group.add(F)
 for(const [x,y,z,w,h,j] of parcels){
  const P=(a,r,Y)=>[x+sin(a)*r,y+Y,z+cos(a)*r]
  // Reuse the solid core and roof of orchard.mjs. A louvred lantern
  // ventilates the grain. Its projecting cap protects the open slats.
  const lid=w*.33,vent=j%3===1?.59:.34
  b.beam(P(0,0,h+2.88),P(0,0,h+2.9+vent),lid*.91,dusk,12)
  b.beam(P(0,0,h+2.9+vent),P(0,0,h+3.13+vent),lid*1.15,j%3===1?jade:0x884328,12,lid*.68)
  for(let k=0;k<12;k++){
   const a=k*tau/12,v=(k+1)*tau/12
   b.beam(P(a,.94*w,h+.341),P(a,.362*w,h+2.94),.139,j%3?0xb77239:wood,7,.19)
   b.beam(P(a,.33*w,h+2.91),P(v,.33*w,h+2.91),.159,ash,7)
   // Seat the eave brace between vent bays, clear of the slats.
   const mid=(a+v)/2
   b.beam(P(mid,.873*w,h-1.99),P(mid,.938*w,h-.397),.119,wood,5)
   // The dark recess already belongs to the long-range core. Fold
   // each blade twice to catch edge light and cast a real shadow.
   const r0=.89*w+.276
   const jamb=(s,y0,d)=>[x+sin(a)*(r0+d)+cos(a)*s,y+h-1.9+y0,z+cos(a)*(r0+d)-sin(a)*s]
   for(const side of [-1,1]){
    b.box(...jamb(.564*side,0,.012),.116,1.87,.308,wood,a)
    b.box(...jamb(0,.914*side,.023),1.391,.147,.443,side>0?wood:stone,a)
   }
   for(let i=-2;i<=2;i++){
    const l=i*.316
    const c=(j+k)%3?ash:jade
    b.quad(jamb(-.52,l+.116,.025),jamb(.52,l+.116,.025),jamb(.52,l-.026,.153),jamb(-.52,l-.026,.153),c)
    b.quad(jamb(-.52,l-.026,.153),jamb(.52,l-.026,.153),jamb(.52,l-.085,.153),jamb(-.52,l-.085,.153),c,.76)
   }
   b.beam(P(a,.89*lid,h+2.91),P(a,.89*lid,h+2.93+vent),.079,ash,5)
   // Keep the porch bay free of projecting side windows.
   if(!k)continue
   if(h<7.44||(k+j)%4!==0)continue
   const A=a+.142,U=.94*w+.32
   b.box(...P(A,U,3.4),1.47,1.95,.42,dusk,A)
   for(const l of [-1,1]){
    const x0=A+l*.81/U
    b.box(...P(x0,U+.137,3.39),.176,2.14,.5,ash,x0)
    b.box(...P(A,U+.18,3.39+l*.92),1.78,.18,.59,wood,A)
   }
   b.box(...P(A,U+.23,3.39),.064,1.97,.12,stone,A)
   for(let f=0;f<4;f++)b.box(...P(A,U+.217,2.76+f*.39),1.423,.105,.159,ash,A)
  }
  const angle=j*2.4,stove=P(angle,w*.48,h+1.42)
  b.beam(stove,P(angle,w*.48,h+4.61),.582,0x99603b,9,.416)
  b.beam(P(angle,w*.48,h+4.37),P(angle,w*.48,h+4.66),.546,stone,9)
  // woven reed mats on a frame over the shade side
  const awning=pick([0x743e23,0xbc5233,0xb9ad77,0x397169])
  const side=(u,v,Y)=>[x+u,y+Y,z+v+w*.96]
  const door=.01*w+.269
  const board=(u,Y,v,width,dy,d,c)=>b.box(...side(u,v+door,Y),width,dy,d,c)
  for(let i=0;i<8;i++)board((i-3.5)*.273,1.56,0,.263,3.097,.092,i%3?wood:0x78523b)
  board(0,3.204,-.076,2.88,.267,.603,ash)
  board(0,3.453,-.103,3.25,.199,.721,stone)
  for(const s of [-1,1]){
   board(1.228*s,1.522,-.093,.243,3.419,.552,0x9e633d)
   for(const y of [.511,2.697])board(.641*s,y,.059,.971,.141,.081,dusk)
   board(.167*s,1.41,.083,.095,.438,.122,ash)
   const X=x+s*2.29,Z=z+w*.96+2.75
   b.beam([X,min(H(X,Z)-.38,y-.12),Z],side(s*2.29,2.75,3.18),.093,wood)
   b.beam(side(s*2.29,2.75,3.02),side(s*2.29,-1.34,3.96),.122,ash)
   b.beam(side(s*2.29,2.75,2.437),side(s*1.664,2.75,3.069),.058,wood)
   b.beam(side(s*2.29,2.75,2.327),side(s*2.29,1.888,3.21),.074,ash)
  }
  b.beam(side(-2.4,2.75,3.07),side(2.4,2.75,3.07),.091,wood)
  for(let i=-5;i<=4;i++){
   const q=(u,l)=>side(u*.48,-1.31+4.16*l,4.02-.91*l-.27*sin(PI*l)-.037*cos(2*u))
   const hem=u=>{const [x,y,z]=q(u,1);return [x,y-.151-.051*cos(u*2),z]}
   cloth.quad(q(i,1),q(i+1,1),hem(i+1),hem(i),i%4===0?0xcdb78c:awning,.76)
   for(let n=0;n<5;n++)cloth.quad(q(i,n/5),q(i+1,n/5),q(i+1,n/5+.2),q(i,n/5+.2),i%4===0?0xe2c79b:awning)
  }
  for(let k=0;k<8;k++){
   const t=angle+k*.16,v=w*1.09,X=x+sin(t)*v,Z=z+cos(t)*v
   const U=H(X,Z)
   if(k%4===1){
    b.beam([X,U-.33,Z],[X,U+.67,Z],.431,0xba6937,12,.593)
    b.beam([X,U+.634,Z],[X,U+.881,Z],.593,0x995537,12,.254)
   }else orchard.push(['Ivy',X,U-.143,Z,1.431,1.45,1.14,0x80a150,t])
  }
 }
 for(let i=0;i<615;i++){
  const n=r()*tau,d=4+r()**.6*93,x=d*cos(n),z=d*sin(n)*.75
  if(reserved(x,z,.8)||onPlot(x,z,.2)||inField(x,z))continue
  const h=H(x,z),w=.26+r()*.85
  if(i%9===0)rocks.push(['Granite'+(13+i%3+Math.floor(r()*2)),x,h-w*.31,z,w*.69,w*.54,w*.61,0xb79a74,n])
  else grass.push([x,h-.091,z,w*1.24,w*.83,w,i%3?0xa8aa4c:0xd8b668,n])
 }
 const mat=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town')
 b.attach(F,mat,'風車台廊、屋檐與曬穀棚',true)
 cloth.attach(F,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'帆布、遮陽蓆與風向旗',true)
 const low=plantation(F,orchard),edge=field(F,grass)
 talus(F,rocks,finishSurface(new T.MeshLambertMaterial({vertexColors:true}),'rock'))
 return d=>{F.visible=d<911;if(!F.visible)return;low(d);edge.visible=d<226}
}
// A dressed stone headrace. Its crest falls from the wind-drawn cistern
// to the first river cell. Both ends are surveyed, not fitted to hilly UVs.
export const leat=(d,q=0,h=0)=>{
 const t=(d-33.68)/20.32
 return [-39+1.6*t+.69*sin(t*PI)+q,152.806-.05*t-.556*t**10+h,-d]
}
export function canal(H,b,water){
 for(let i=0;i<24;i++){
  const n=33.68+i*20.32/24,N=33.68+(i+1)*20.32/24
  for(const side of [-1,1]){
   const at=(d,w,h)=>leat(d,(.872+w)*side,h)
   for(const w of [0,.457])b.quad(at(n,w,-1.52),at(N,w,-1.52),at(N,w,.223),at(n,w,.223),i%3?0xa86e48:0xab7d5b)
   b.quad(at(n,0,.224),at(N,0,.224),at(N,.457,.224),at(n,.457,.224),i%3?0xe0c494:0xc3a07c)
   if(i%3===1)b.quad(at(n,-.036,.247),at(n+.074,-.036,.247),at(n+.074,.496,.247),at(n,.496,.247),0x926343)
   const [x,y,z]=at((n+N)*.5,.23,.21)
   block(5480+x,1550+z,.452,H(x,z)-1.55,y)
  }
  water.quad(leat(n,-.89),leat(N,-.89),leat(N,.89),leat(n,.89),0x3c9e98)
 }
}
