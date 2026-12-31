import * as T from '../vendor/three.module.min.js'
import {gateGrowth} from './sheep-gates.mjs.js'
import {separateBeds} from '../bed-bounds52.mjs.js'
import {fissures,shelter} from './saddle52.mjs.js'
import {atCot} from './homestead.mjs.js'
import {height,waterY,block,collision} from '../atlas.mjs.js'
import {batch,random,sin,cos,hypot,tau,abs,max,min,shade} from '../sculpt.mjs.js'
import {scatter,plantation,leaves as fronds,sprays} from './canopy.mjs.js'
import {outcrop,eglantine} from './karst.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {bridle,reliefNoise as field,stepAt,gapToRoad,aerodrome} from './folds.mjs.js'
// Tabular limestone follows the strike of a ridge. Break the horizontal
// beds with joints, constrictions and a recessed section under each lip.
export function shelfStone(b,r,x,z,w,h,d,angle,base,soil,hard=true){
 const Y=height(x,z),n=7+Math.floor(r()*4),C=cos(angle),S=sin(angle)
 const verts=[],lean=r()*.28-.14,slope=r()*.27-.14
 let lo=Y,hi=Y
 for(let i=0;i<n;i++){
  const a=(i+.24*r())*tau/n,R=.81+.26*r()
  const u=w*Math.sign(cos(a))*Math.pow(abs(cos(a)),.75)*R,v=d*R*sin(a)
  const X=x+C*u+S*v,Z=z-S*u+C*v,L=height(X,Z)
  lo=min(lo,L);hi=max(hi,L)
  verts.push([u,v,r()*.14+.12*cos(a-.87)])
 }
 const roof=Y+h
 if(hi>roof+h*.96||lo<waterY(x,z)-.05)return
 const beds=h>3.8?4:h>1.02?2:1
 const skin=(t,s)=>verts.map(([u,v,k])=>{
  const m=s+.056*r(),U=u*m+lean*t*w,V=v*m+.06*t*d
  return [x+C*U+S*V,t<0?lo-.31*h:(Y+h*(t+1.07*k)+slope*u+.096*v),z-S*U+C*V]
 })
 let prev=skin(-1,.94)
 function link(a,t){
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   b.quad(prev[i],a[i],a[j],prev[j],base,(t+.105*cos(tau*i/n))*(.91+r()*.17))
  }
  prev=a
 }
 for(let k=0;k<beds;k++){
  const t=(k+1)/beds,s=1.04-.26*t
  if(k)link(skin(k/beds+.051/beds,s*1.05),.55)
  link(skin(t-.13/beds,s),.68+r()*.19)
  link(skin(t-.05/beds,s*.96),1.17)
  link(skin(t,s*.89),.76)
 }
 const cap=[x+w*lean*C,Math.max(hi,roof)+.067*h,z-w*lean*S]
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  b.idx.push(b.pt(...prev[j],base,1.13),b.pt(...prev[i],base,1),b.pt(...cap,base,1.08))
 }
 soil.paint(x,z,w*1.4,d*1.4,.44)
 if(hard&&h>.26)block(x,z,.85*min(w,d),lo-.48,roof+.11*h)
}
// The distant tree geometry uses a complex silhouette instead of multiplying
// the foreground skeleton by the number of trees on a mountain.
const poles=new Map()
function pole(fir,kind){
 if(poles.has(kind))return poles.get(kind)
 const b=batch(),l=kind==='Oak1'?.085:-.039
 b.beam([0,-.26,0],[l,.87,.018],fir?.083:.104,0x694334,5,.022,false)
 for(let i=0;i<(fir?5:7);i++){
  const a=i*2.4+.58,r=fir?.62-.069*i:.47+.197*sin(i*3.73)
  const t=fir?.288+i*.107:.222+i*.061
  b.beam([l*t,t,.007],[r*cos(a),t+(fir?.038:.245),r*sin(a)],.047,0x765039,3,.013,false)
 }
 const geo=b.geometry();poles.set(kind,geo)
 return geo
}
export function timberline(scene,soil){
 const r=random(285332),stone=batch(),lowStone=batch(),parts=[],near=[],named=[],brush=[],groups=new Map(),used=[]
 const mat=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock')
 const leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const clear=(x,z)=>Math.abs(z-6530+(x-1500)*.27083333)*.9653
 const add=(x,z,h,pine=false,close=false)=>{
  const y=height(x,z)
  const [a,b]=aerodrome(x,z)
  if(y<waterY(x,z)+.46||y>191||abs(a)<251&&b>-68&&b<146||
    x>1487&&x<2002&&clear(x,z)<12.7||atCot(x,z,3.8)||bridle(x,z)<6.7||gapToRoad(x,z)<12||hypot(x-1500,z-6530)<21||hypot(x-1555,z-6515)<10)return
  if(hypot(x-1488,z-6514)<48&&abs(x-1500-(z-6530)*.6667)<7)return
  const slope=max(abs(height(x-3,z)-height(x+3,z)),abs(height(x,z-3)-height(x,z+3)))/6
  if(slope>.62||collision(x,y,z,1.2,h))return
  const W=h*(pine?.163+.093*r():.296+.179*r())
  const color=pine?[0x2f503c,0x3d593e,0x566839,0x3d6347][used.length%4]:[0x567333,0x82983e,0x45672d,0x697936,0x88924a][used.length%5]
  const yaw=tau*r(),d=W*(.7+r()*.44)
  block(x,z,h*(pine?.031:.039),y-.95,y+h*.73)
  block(x,z,W*.71,y+(pine?.31:.41)*h,y+h*.95)
  if(close){
   near.push(['Oak'+(used.length%2),x,y-.26,z,W*1.43,h,d*1.27,color,yaw,.07*r()-.035,.046*r()-.024])
   if(h>9)for(let m=0;m<7;m++){
    const a=tau*(m+.45*r())/7,U=x+sin(a)*h*.131,V=z+cos(a)*h*.125
    lowStone.beam([x,y+.97,z],[U,height(U,V)-.09,V],.227,0x64513d,7,.051)
   }
   for(let m=0;m<6;m++){
    const u=x+(r()-.5)*W,v=z+(r()-.5)*W
    if(bridle(u,v)<2.6)continue
    const t=gateGrowth(u,v,.53+r()*.83)
    brush.push(['Hedge',u,height(u,v)-.16,v,t*1.22,t,t,0x668037,r()*tau])
   }
  }else{
   const id=(x/312|0)*100+(z/318|0)
   if(!groups.has(id))groups.set(id,{x:(x/312|0)*312+156,z:(z/318|0)*318+159,t:[[],[]]})
   groups.get(id).t[Number(pine)].push([x,y-.16,z,W,h,d,color,yaw,r()*.07-.035,.069*r()-.034])
  }
  soil.paint(x,z,W*1.17,d*1.18,.52)
  used.push([x,z])
 }
 // A gate in the windbreak frames the walking approach. The older trees
 // are rooted into the earth, with the sheltered young ones beneath them.
 for(const [x,z,h] of [[1541,6540,10.8],[1531,6534,12.3],[1508,6550,15.2],[1486,6557,10.5],
  [1463,6543,11],[1447,6538,13],[1454,6500,12],[1490,6476,10],[1576,6499,9.4],
  [1555,6476,12.6],[1590,6456,12],[1622,6464,11.5],[1650,6450,13],[1716,6442,13],
  [1640,6542,14],[1663,6538,9],[1708,6538,13],[1741,6525,11],[1447,6422,10.8],
  [1439,6437,14],[1476,6438,13.5],[1944,6623,12.8],[2045,6594,11.7],[2158,6478,12.6]])add(x,z,h,false,true)
 for(let i=0;i<13339;i++){
  const x=917+r()*1622,z=5599+r()*1509,d=hypot((x-1687)/881,(z-6374)/811)
  if(d>1||hypot(x-1540,z-6515)<110)continue
  const y=height(x,z)
  const H=field(x/111,z/116),v=field(x/33,z/43)
  const weight=.54*H+.31*v+.17*field(x/17,z/15)+.19*stepAt(71,114,y)-.11*stepAt(143,187,y)
  if(weight<.263||weight<.41&&r()>.41)continue
  const pine=y>106||z<5850&&r()<.63||H>.52&&r()<.68
  add(x,z,(pine?9.1:7.4)+r()*(pine?9.2:7.1),pine)
 }
 // Lateral fans are cut by the drainage line. Small firs colonise
 // the shaded gullies before the windswept crest.
 for(let k=0;k<41;k++){
  const a=1135+r()*229,b=6417+r()*604
  for(let j=0;j<42;j++){
   const L=r()*2-1,u=a+L*39+(r()-.5)*57,v=b-L*56+(r()-.5)*48
   const H=height(u,v)
   if(H<72||H>169||H>135&&r()<.38||abs(field(u/57,v/61))<.081)continue
   add(u,v,(7.1+r()*12.7)*(1.-.26*stepAt(115,168,H)),H>105||r()<.53)
  }
 }
 for(let k=0;k<22;k++){
  const x=1290+r()*198,z=6540+r()*177
  if(hypot(x-1460,z-6530)<26)continue
  for(let j=0;j<6;j++)add(x+25*r(),z+18*r(),7+r()*10.4,false)
 }
 // Holm oaks shelter the workshops, breaking into sloping beech
 // copses below the saddle. Use separate seeds for mass and accents.
 const breeze=random(769200)
 for(let group=0;group<36;group++){
  const u=-344+breeze()*566,v=158+breeze()*244
  for(let j=0;j<19;j++){
   const U=u+94*(breeze()-.5),V=v+.162*(U-u)+36*(breeze()-.5)
   const X=1980+.5*U+.8660254*V,Z=6400-.8660254*U+.5*V
   if(V<147||gapToRoad(X,Z)<16||height(X,Z)<75)continue
   add(X,Z,5+13.8*breeze(),V>261&&breeze()<.44)
  }
 }
 for(const [u,v,h] of [[-157,148,14],[-146,160,17],[-181,159,19],[-126,152,13],[-58,159,13],[-44,147,15],[-24,155,18],[12,151,11],[42,159,17],[75,157,13]]){
  add(1980+.5*u+.8660254*v,6400-.8660254*u+.5*v,h,false,true)
 }
 const wood=random(562277)
 for(let j=0;j<32;j++){
  const x=1211+wood()*353,z=6048+wood()*134
  for(let k=0;k<17;k++){
   const u=x+(wood()-.5)*58,v=z+(wood()-.5)*28
   if(height(u,v)<waterY(u,v)+1.34||height(u,v)<60)continue
   add(u,v,6.3+11*wood(),wood()<.43||height(u,v)>114)
  }
 }
 for(let i=0;i<115;i++){
  const x=1195+i*3.19,z=6210+15*sin(x*.071)+23*wood()
  if(abs(x-1400)<10||height(x,z)<66.4)continue
  add(x,z,6.7+8.97*wood(),i%3===1)
 }
 for(let k=0;k<32;k++){
  const x=1231+312*wood(),z=5965+119*wood(),Y=height(x,z)
  if(Y<94||Y>171||gapToRoad(x,z)<36)continue
  shelfStone(stone,wood,x,z,6+10*wood(),4.47+7.14*wood(),5+4.76*wood(),.4+wood(),Y>136?0xb5b7ac:0x7e8272,soil)
 }
 for(const g of groups.values()){
  g.mesh=[]
  for(let i=0;i<2;i++){
   const list=g.t[i];if(!list.length)continue
   const kind=i?'Fir2':(g.x+g.z)%4?'Oak0':'Oak1'
   const body=list.map(row=>{let s=row.slice();s[6]=0xe6e1d7;return s})
   const poles=scatter(scene,pole(i,kind),body,leaves,'牧野・枝架',false)
   const leaves52=scatter(scene,sprays(kind,1),list,fronds(i?'Fir':'Oak'),'牧野・枝葉',false)
   if(poles)poles.layers.enable(8)
   if(leaves52)leaves52.layers.enable(8)
   g.mesh.push({kind,poles,leaves52})
  }
 }
 const meadow=shelter(scene,soil,lowStone,brush,near)
 const stand=plantation(scene,near,8),bracken=plantation(scene,brush)
 fissures(stone,soil)
 for(const [x,z,w,h] of [[1546,6503.8,1.3,.78],[1561,6527.24,1.5,.86],[1491,6549,1.4,.8],
  [1471,6510,2.2,1.25],[1520,6504,1.57,.69],[1523,6506,.86,.47],[1574,6496,2.8,1.56],
  [1502,6467,1.78,1.09],[1553,6491,1.1,.52],[1685,6447,2.8,1.24],[1817,6416,1.8,.95]]){
  const a=.53+r()*.4
  for(let j=0;j<8;j++){
   const X=x+(j?6*r()-3:0),Z=z+(j?6*r()-3:0),t=j?.11+r()*.36:1
   // Leave a full-size stride on both sides of the centreline.
   if(X>=1491&&clear(X,Z)<11.21+w*t||atCot(X,Z,.83)||bridle(X,Z)<3.1||collision(X,height(X,Z),Z,t*w,.8))continue
   outcrop(lowStone,X,Z,w*t,h*t,w*t*.68,a+.3*r(),j%2?0x786d59:0x928677,soil)
  }
 }
 const hips=eglantine(scene,[[1545.2,6504.77,.89],[1544.4,6505.08,.63],[1546.4,6502.46,.84],
  [1558,6528.2,.9],[1522.7,6505,1.28],[1541.6,6538,1.01],[1530,6533,.89],[1508.4,6552.28,1.29],
  [1502,6466,1.32],[1471.27,6509.35,1.22],[1554,6491,.83],[1563.8,6529.24,1.4],[1572.8,6497,1.24],...meadow.buds])
 const hills=stone.attach(scene,mat,'西坡・節理露頭'),skirts=lowStone.attach(scene,mat,'草原・石礫與樹根',true)
 if(hills)hills.layers.enable(8)
 if(skirts){skirts.layers.enable(8);separateBeds(skirts,77,.27)}
 return (p,full)=>{
  for(const g of groups.values()){
   const d=hypot(g.x-p.x,g.z-p.z)
   for(const {kind,poles,leaves52} of g.mesh){
    const show=d<(full?2650:1550)
    leaves52.visible=show;poles.visible=d<(full?1360:825)
    if(show){
     leaves52.geometry=sprays(kind,d<(full?327:219)?0:d<(full?726:497)?1:2)
     leaves52.castShadow=d<(full?302:210)
    }
   }
  }
  const d=hypot(p.x-1540,p.z-6512)
  const fringe=min(d,hypot(p.x-2050,p.z-6482))
  stand(fringe);bracken(fringe);meadow.update(d,full)
  hips.visible=d<(full?223:144)
  if(hills)hills.visible=d<3400
  if(skirts)skirts.visible=d<503
 }
}
