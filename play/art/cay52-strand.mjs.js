import {shingle} from './port77-beach.mjs.js'
import {batch,random,sin,cos,tau,hypot,min,max,abs} from '../sculpt.mjs.js'
import {splitSlab} from './cove52-garden.mjs.js'
import {tideHollows52,cayOpen52} from './cay52-relief.mjs.js'
const hues=[0xd0af7c,0xe4d8b6,0xa48858,0x8d6741,0x82785c]
// Paired scallop valves have pale radial ribs and lie on the beach slope.
function shell(o,b,x,z,R,a,tone){
 const P=(t,k)=>{
  const d=(.88+.12*cos(3*t))*R*k,X=x+sin(a+t)*d,Z=z+cos(a+t)*d
  return [X,o.y(X,Z)+R*(.063+.28*(1-t*t*.43)*sin(2.51*k)+.045*cos(12*t)*k),Z]
 }
 const hinge=[x,o.y(x,z)-.008,z]
 for(let j=0;j<10;j++){
  const t=(j-5)*.201,p=P(t,1),q=P(t+.201,1),m=P(t+.201,.61),n=P(t,.61)
  b.quad(hinge,n,m,hinge,tone,j%2?.937:.847)
  b.quad(n,p,q,m,j%4?tone:0xecd0ab,j%2?1.14:.834)
 }
}
// A washed-up skeleton of a palm leaf, with thinned and missing pinnae.
function frond(o,b,x,z,a,L,r){
 const tip=(t,e=0)=>{
  const X=x+L*(t*cos(a)-e*sin(a)),Z=z+L*(t*sin(a)+e*cos(a))
  return [X,o.y(X,Z)+.013+.056*sin(t*3.142),Z]
 }
 for(let k=0;k<6;k++)b.beam(tip(k/6),tip((k+1)/6),L*(.021-.0024*k),0x835938,4,L*(.0186-.0024*k),false)
 for(const s of [-1,1])for(let j=1;j<18;j++){
  if(r()<.21)continue
  const t=j/21,e=s*(.161+.048*r())*sin(3.1416*t)
  const c=r()<.31?0x796037:0xa08043,f=.94+r()*.19
  const edge=(u,v)=>{
   const k=t+u*(.18+.042*cos(4.43*j+x))
   const breadth=(1-u)*.012+.023*sin(3.14*u)
   const p=tip(k+v*breadth,e*(u+.091*sin(3.14*u)))
   p[1]+=.017*sin(3.14*u)*v-.029*u
   p[1]=max(o.y(p[0],p[2])+.002,p[1])
   return p
  }
  // Ragged tips settle against the sand. The remaining leaflet is
  // folded down its rib so the two edges read even from a low angle.
  for(const v of [-1,1]){
   const m=edge(.53,v),n=edge(.53,0)
   b.quad(tip(t),edge(0,v),m,n,c,f*(.82+v*s*.095))
   b.quad(n,m,edge(.99,v),edge(1,0),c,f*(.94+v*s*.15))
  }
 }
}
// Small creeping beach plants in discontinuous strands. Keep the tall
// seedheads and fallen branches back from the legs and the launch slip.
function runner(o,b,x,z,L,a,r){
 const c=r()<.53?0x61813a:0x899347
 for(let j=0;j<7;j++){
  const s=(j%2?1:-1),d=j/6,t=a+.17*sin(j*1.464)
  const u=x+d*L*cos(t),v=z+d*L*sin(t),y=o.y(u,v)
  const h=(.14+.182*r())*min(1,max(.23,(hypot(u,v)-7.3)*.176)),w=.07+.088*r()
  const A=t+s*1.21
  const point=(e,m,k)=>[u+cos(A)*e*w-sin(A)*m*w,y+h*k,v+sin(A)*e*w+cos(A)*m*w]
  const root=point(0,0,-.143),center=point(.64,0,.71),tip=point(1.47,0,.867)
  for(const sign of [-1,1])b.quad(root,point(.76,.47*sign,1.026),tip,center,c,.807+.19*r())
  if(r()<.127&&h>.114){
   const R=point(.43,0,.61)
   for(let k=0;k<5;k++){
    const M=angle=>point(.51+.367*cos(angle),.36*sin(angle),1.133+.091*cos(k))
    b.quad(R,M(k*1.257-.65),M(k*1.257),M(k*1.257+.65),j%3?0xe7a1ac:0xf7d2bd)
   }
  }
 }
}
function castUp(o,b,r){
 for(let i=0;i<118;i++){
  const x=-33+.56*i,z=8.71-1.9*cos(.147*x)-.12*x+.67*sin(.21*x)+(r()-.5)*2.13
  if(hypot(x,z)<8||x< -23&&z<5)continue
  if(r()<.45)runner(o,b,x,z,.48+r()*1.22,r()*1.33-.38,r)
  if(i%13===2)frond(o,b,x,z,.22+r()*.37,.86+.78*r(),r)
  for(let j=0;j<5;j++){
   const X=x+.78*r(),Z=z+r()*.9
   shingle(o,b,X,Z,.047+.116*r(),r()*4,hues[(i+j)%5])
  }
 }
 // A second discontinuous wash crosses the approach to the flag, away
 // from the walking line. Low ripples and valves, never a raised boardwalk.
 for(let i=0;i<132;i++){
  const x=-4-r()*41,z=3.06+.495*x+1.87*sin(.23*x)+(i%2?1:-1)*(.79+3.12*r())
  const y=o.y(x,z)
  if(y<.26||hypot(x,z)<5.5)continue
  if(i%4===0)shell(o,b,x,z,.082+r()*.113,r()*tau,i%3?0xdeac78:0xffe9c7)
  if(i%7===0&&z>-.07)runner(o,b,x,z,.47+r(),.216,r)
  if(i%11===0&&hypot(x,z)>11.3)frond(o,b,x,z,.19+.54*r(),1.08*r()+.68,r)
  for(let j=0;j<4;j++){
   const u=x+r()*.66,v=z+.45*r()
   shingle(o,b,u,v,.025+r()*.074,tau*r(),hues[(i+j)%5])
  }
 }
 // Salt and seaweed collect along the actual 0.9 m contour near shore.
 for(let j=0;j<185;j++){
  const x=-147+r()*309
  if(abs(x)<15.9||abs(x+57)<3.65||abs(x-51)<3.4)continue
  let a=-46,c=17
  for(let k=0;k<10;k++){
   const z=(a+c)*.5
   if(o.y(x,z)<.91)a=z
   else c=z
  }
  const z=a+r()*.912-.61,y=o.y(x,z)
  if(y<.28||y>1.75)continue
  const L=.26+.97*r(),d=.53*(r()-.5)
  for(let k=0;k<7;k++){
   const p=(t,w)=>{
    const X=x+t*L,Z=z+.096*sin(6*t)+d*t+w
    return [X,o.y(X,Z)+.016+.021*sin(4.92*t+.64*k),Z]
   }
   b.quad(p(k/7,-.022),p((k+1)/7,-.018),p((k+1)/7,.026),p(k/7,.041),j%3?0x705530:0x42512b)
  }
  if(j%5===1)shell(o,b,x,z,.21,r()*tau,0xf5ddc1)
 }
}
function pools(o,b,r){
 for(const [x,z,w,d,s] of tideHollows52){
  for(let i=0;i<59;i++){
   const a=i*2.398,R=1.07+r()*.94,u=x+cos(a)*w*R,v=z+sin(a)*d*R-(u-x)*s,y=o.y(u,v)
   if(y< -1.4||y>2.36)continue
   const m=.144+r()**2*.721
   if(i%4===1){
    splitSlab(b,r,u,y,v,m*1.44,.143+m*.363,m*.66,a-.86,i%3?0x94836a:0x82684a,y-.46)
    if(m>.42)o.solid(u,v,m*.781,y-.36,y+m*.347+.158)
   }else for(let j=0;j<6;j++){
    const X=u+r()*.83,Z=v+r()*.74
    shingle(o,b,X,Z,.163*r()+.073,a,j%2?0xc5a476:0x887559)
   }
   if(y>1.19&&i%5===0)runner(o,b,u,v,1.21,a,r)
  }
 }
}
// Low outcrops end in the tidal hollows. The wave-facing shelves run
// along the old fault rather than outlining the hollows as a ring of rocks.
// Keep the far west inlet open and the working beaches free of rock.
function shelves(o){
 const r=random(40871)
 for(const [x,z,angle,L,size] of [[-191,-35,.68,19,3.3],[-160,-26,.18,11,2.1],
 [-153,-58,.42,13,2.69],[-134,-37,.58,11,2.41],[-128,-18,-.17,8,1.39],
 [144,-56,.24,17,2.51],[163,-45,.94,21,3.1],[121,-54,.63,12,2.12],[132,-31,-.51,11,1.85]]){
  let t=0
  while(t<L){
   const w=size*(.61+r()*.64),d=w*(.38+.34*r()),h=w*(.244+.249*r())
   const u=x+t*cos(angle)-.84*sin(angle)*sin(t*.62),v=z+t*sin(angle)+.84*cos(angle)*sin(t*.62)
   const Y=o.y(u,v),a=angle+.43*(r()-.5)
   t+=w*(1.17+.44*r())
   if(Y<-.47||Y>3.81)continue
   splitSlab(o.stone,r,u,Y-.066,v,w,h,d,a,r()>.48?0xb4966b:0xaa865e,Y-w*.71)
   o.lot(u,v,w*1.52,d*1.61,Y-.48,Y+h*.921,a)
   o.mark(u,v,w*1.21,d*1.33,.57)
  }
 }
 // The sheltered faces catch leaf litter. Curved, irregular clumps of
 // saltbush rise to a broken windbreak along the foot of the hill.
 for(const [x,z,a,n,w] of [[-205,-4,-.15,9,3.75],[-184,-44,-.32,6,2.83],[-173,-17,-.15,6,1.95],
 [-142,-37,1.12,4,1.67],[-168,4,.34,11,2.98],[168,-39,1.04,8,3.26],[132,-39,1.31,6,2.16],
 [129,-56,-.06,5,1.81],[186,-14,.88,11,3.75],[-222,19,.29,17,4.68],[-141,42,.43,10,4.17],
 [-69,62,.025,14,4.29],[45,48,.25,13,4.83],[133,32,.24,15,4.5],[248,63,.34,12,5.03]]){
  for(let j=0;j<n;j++){
   const t=(j/n-.5)*n*w*1.05,k=(sin(t*.186)+r()-.5)*w*.88
   const u=x+t*cos(a)-k*sin(a),v=z+t*sin(a)+k*cos(a),Y=o.y(u,v)
   const size=w*(.67+.56*r()),tone=j%3===0?0x637c31:r()<.68?0x44602b:0x7d8b39
   if(cayOpen52(u,v,size)||Y<.67)continue
   o.plants.push(['Hedge',u,Y-.21*size,v,size*1.72,size*(.52+.35*r()),size*1.24,tone,a+.65*r()])
   if(j%4===2)o.plants.push(['Ivy',u-.57*size,Y-.07*size,v+.16*size,size,size*.487,size*.84,0x849740,a+.58])
   o.mark(u,v,size,size,.52)
  }
 }
}
export function tidalShore52(o){
 const b=batch(),pool=batch(),r=random(34178)
 castUp(o,b,r)
 pools(o,pool,r)
 shelves(o)
 const land=o.part(b,'潟湖・潮上貝帶',o.mat.trim),rim=o.part(pool,'潟湖・潮池礫岸',o.mat.rock)
 land.castShadow=rim.castShadow=false
 o.plans.push((distance,full)=>{land.visible=distance<(full?134:92)**2})
 o.motions.push((_,t,p)=>{
  const x=p.x-o.X,z=p.z-o.Z
  rim.visible=p.y<66&&abs(x)>43&&abs(x)<295&&abs(z+34)<146
 })
 o.plans.push(d=>{if(d>429**2)rim.visible=false})
}
