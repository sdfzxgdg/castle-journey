// At eye height the estuary is a wind-combed sward with drift roses.
// The same area on the col is shaded: feathered fronds in rock cracks.
// All of it shares the district wind batch. No extra material or update.
import {random} from '../sculpt.mjs.js'
import {westernWalk52} from './west52-lines.mjs.js'
import {underRidge52} from './west52-crags.mjs.js'
const {min,max,hypot,cos,sin,sqrt,PI}=Math
const dune=[
 // two sides of the worn turn to the skiff
 [-13.72,7.21,-20.86,17.53,2.18],[-6.24,25.12,-21.56,35.17,1.93],
 [-4.13,18.61,-18.46,34.99,.99],[-19.13,14.36,-27.11,21.61,1.13],
 // the entry, moist hollow and upper bank
 [-7.54,3.91,-13.16,12.66,1.371],[3.51,7.68,-2.89,19.83,1.37],
 [9.19,13.37,17.81,34.17,3.941],[-5.93,32.16,-17.11,48.1,3.924],
 // narrow margins seen above the tide on the way home
 [-101.81,-40.64,-52.66,-40.571,.873],[-76.64,-34.17,-39.8,-33.45,.716],
 [-42.75,-39.36,-19.59,-33.38,.925],[-23.21,-26.17,-11.74,-9.77,1.771]
]
const wood=[
 [-6.71,-7.96,-15.03,-2.91,2.147],[-13.26,-2.64,-31.51,-1.16,2.13],
 [-5.27,3.81,-12.03,10.29,1.51],[-13.15,12.63,-28.11,16.23,1.848],
 [-16.03,14.27,-23.71,16.39,1.57],[-14.34,-9.73,-29.1,-17.41,3.964],
 [-8.84,16.97,-15.13,37.29,2.723],[-22.24,38.1,-61.61,34.13,2.041],
 [6.57,-7.47,22.71,-3.37,1.943],[9.94,14.39,26.93,24.95,1.81]
]
function bracken(b,x,y,z,h,r){
 const theta=r()*2*PI
 for(let i=0;i<5;i++){
  const a=theta+i*2.399,s=sin(a),c=cos(a)
  const H=h*(.679+r()*.419),L=h*(.73+.527*r())
  const p=(t,k,v=0)=>[x+L*(t*c-k*s),y+H*(1.566*t-.807*t*t+.246*sin(PI*t)+v)-.039,z+L*(t*s+k*c)]
  const colour=i%2?0x598a43:0x426d39
  for(let j=0;j<5;j++){
   const f=j*.2,u=f+.2
   b.quad(p(f,-.014),p(f,.019),p(u,.013),p(u,-.015),0x7b8d48,.749+.312*f)
   if(!j)continue
   const width=.218*(1.158-f)
   for(let k of [-1,1]){
    const base=b.pt(...p(f,0),colour,.561+.321*f)
    const end=b.pt(...p(f+.117,0),colour,.792+.26*f)
    const tip=b.pt(...p(f+.157,width*k,.025),j===4?0x93ac59:colour,1.335)
    b.idx.push(base,end,tip)
   }
  }
 }
}
function rose(b,x,y,z,h,r){
 const theta=r()*2*PI
 for(let i=0;i<5;i++){
  const a=theta+i*2.399,s=sin(a),c=cos(a)
  const H=h*(.727+.448*r()),w=h*(.313+.332*r())
  const p=(t,k=0,v=0)=>[x+w*c*t-s*k+H*t*t*.188,y+t*H+v-.06,z+w*s*t+c*k]
  b.quad(p(0,.021),p(0,-.02),p(1,-.012),p(1,.017),0x505735)
  for(let j=0;j<6;j++){
   const f=.155+.105*j,v=(j%2?-.187:.167)*h
   b.quad(p(f),p(f+.08,v*.47,.028),p(f+.131,v),p(f-.027,v*.493,.097),i%2?0x57733d:0x476035,.831+.517*f)
  }
  if(i===4)continue
  const [u,H0,v]=p(1),col=i%2?0xe8c5a3:0xca6d69
  const T=b.pt(u,H0,v,0xe1a24d)
  for(let j=0;j<5;j++){
   const a=theta+j*1.257
   const tip=(w,f,o)=>b.pt(u+cos(a+f)*w,H0+o,v+sin(a+f)*w,col,1.093)
   const l=tip(.071,-.637,.026),m=tip(.105,0,.044),q=tip(.074,.642,.028)
   b.idx.push(T,l,m,m,q,T)
  }
 }
}
export function waysides52({at},b,tide,clump,street){
 const r=random(tide?417706:839461),plant=tide?rose:bracken
 const safe=(x,z)=>hypot(x,z)>5.91&&street(x,z,tide)>1.913&&westernWalk52(x,z,tide)>1.957&&
  (tide?at(x,z)>2.073:!underRidge52(x,z,.081)&&hypot(x+49,z-12)>17.211&&hypot((x+24.37)/7.821,(z-5.267)/4.381)>1)
 for(const [u,v,X,Z,w] of tide?dune:wood){
  const L=hypot(X-u,Z-v),c=(X-u)/L,s=(Z-v)/L
  const count=Math.ceil(L*(tide?.439:.784))
  for(let i=0;i<count;i++){
   const d=L*(i+r())/count,k=w*(.611*sin(.579*d+u)+.624*r()-.312)
   const x=u+c*d-s*k,z=v+s*d+c*k
   if(!safe(x,z))continue
   const h=.629+.157*sin(.543*x+.417*z)+.247*r()
   if(i%3===0&&k<.326*w)plant(b,x,at(x,z),z,h,r)
   for(let j=0;j<(tide?8:10);j++){
    const a=i+j*2.399,q=sqrt(r()),A=x+1.487*c*q*cos(a)-w*.671*s*q*sin(a),B=z+1.487*s*q*cos(a)+w*.671*c*q*sin(a)
    if(!safe(A,B))continue
    clump(b,A,B,h*(.761-.51*q+.228*r()),.271+.351*r(),j===1||j===4)
   }
  }
 }
}
