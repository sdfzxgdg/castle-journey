// A holdfast is a barycentre on a real, transformed face, not a guessed
// offset from the centre of a stone. Calculated only on entry to the bay.
import * as T from '../vendor/three.module.min.js'
import {sin,cos,min,max,abs,tau,PI} from '../sculpt.mjs.js'
import {floor77} from './tidegarden77-piers.mjs.js'
const V=()=>new T.Vector3()
const banks=[
 // Host point, preferred horizontal direction, spread, community.
 [23,-29,-163,-1,-.4,2.11,0],[-22,-25,-151,1,-.6,2.28,1],
 [-21,-37,-145,1,-.32,2.55,2],[21,-34,-154,-1,.14,1.96,2],
 [-17,-29,-110,.22,-1,2.11,0],[17,-29,-110,-.21,-1,2.36,2],
 [13,-20,-111,-.07,-1,1.93,1],[-13,-20,-111,.19,-1,1.53,2],
 [-18,-34,-99,.86,.9,2.03,0],[15,-24,-98,-.33,1,2.17,1],
 [18,-40,-103,-.78,.48,1.77,2],[-18,-40,-99,.81,.34,2.43,1],
 [-14,-70,-61,.83,.2,1.31,2],[-13,-73,-26,.79,.62,1.24,0],
 [13,-72,-27,-.41,1,.84,1],[-14,-71,-20,.97,.24,1.57,2],
 [14,-71,-12,-.72,-1,2.11,1],[14,-71,-12,-.99,.41,1.54,0],
 [14,-71,-12,-.98,-.38,2.51,2],[-14,-71,-20,.89,.56,1.79,1],
 [-14,-71,-6,.78,-.28,1.52,1],[14,-65,0,-1,-.1,1.66,2],
 [-14,-65,8,1,-.37,2.12,0],[15,-65,14,-1,.17,1.29,1],
 [-15,-65,24,1,-.05,1.55,2],[15,-65,29,-1,-.22,1.81,0],
 [-16,-65,38,.89,-.25,1.42,1],[15,-65,45,-1,.2,1.83,2]
]
function substrates(garden){
 const hosts=[],M=new T.Matrix4()
 for(const g of garden.children){
  if(!g.isInstancedMesh||!g.name.startsWith('斷岩・Granite'))continue
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,M)
   const p=V().setFromMatrixPosition(M)
   if(abs(p.x)<8||abs(p.x)>27||p.z< -171||p.z>52)continue
   hosts.push({p,M:M.clone(),g:g.geometry})
  }
 }
 return hosts
}
function contact(host,direction,scale){
 const {M,g,p}=host,attr=g.attributes.position,ix=g.index
 const a=V(),b=V(),c=V(),mid=V(),delta=V(),n=V()
 const read=(v,j)=>v.fromBufferAttribute(attr,ix?ix.getX(j):j).applyMatrix4(M)
 let target=null,best=-Infinity
 for(let i=0;i<(ix?ix.count:attr.count);i+=3){
  read(a,i);read(b,i+1);read(c,i+2)
  mid.copy(a).add(b).add(c).multiplyScalar(1/3)
  delta.copy(mid).sub(p)
  n.crossVectors(b.sub(a),c.sub(a)).normalize()
  if(n.dot(delta)<0)n.negate()
  const dot=n.dot(direction)
  if(dot<.62||n.y<-.11||abs(mid.x)<8.6+scale*.771||mid.y<floor77(mid.x,mid.z)+scale*.46)continue
  const score=3.46*dot+delta.dot(direction)*.24-.119*abs(delta.y-scale*.42)
  if(score<=best)continue
  best=score
  target={p:mid.clone(),normal:n.clone()}
 }
 return target
}
// Low, tiered foliose growth. A darker underside folds back into the
// rock; living colour is strongest along the curled, growing lip.
function lip(b,P,s,q,col){
 let prev
 const path=[[.061,-.063,.41],[.43,-.029,.56],[.94,.089,.69],[1,.141,1.26],
  [.983,.174,1.51],[.891,.158,1.09],[.47,.126,.91],[.071,.071,.63]]
 for(const [r,y,w] of path){
  const row=[]
  for(let j=0;j<=16;j++){
   const a=(j-8)*.121,fold=sin(11.84*a+q)
   const R=s*r*(1+.091*sin(a*5.36+q)+.053*fold)
   const h=s*y+s*r*(.092*sin(2.81*a-q)+.061*fold*r+.041*cos(17*a+q))
   row.push(b.pt(...P(sin(a)*R*1.23,h,cos(a)*R-.113*s),w>1.2?0xffcb93:col,w*(1+.12*fold)))
  }
  if(prev)b.band(prev,row,false)
  prev=row
 }
}
// Hollow, asymmetric oscula. Keep the inner wall in shadow at the rim.
function cups(b,P,s,q){
 for(let i=0;i<4;i++){
  const angle=q+i*2.3,w=s*(.071+.024*cos(angle)),height=s*(.36+.172*sin(angle+2.8))
  let prev
  for(const [v,r,c,t] of [[-.12,.53,0xaa5550,.54],[.28,.68,0xd97448,.95],[.78,1.05,0xf09456,1.13],
   [.95,1.13,0xffbb67,1.21],[1,.84,0xffcc86,1.2],[.914,.69,0xb85136,.87],[.43,.32,0x731d36,.42]]){
   const row=[]
   for(let j=0;j<9;j++){
    const a=tau*j/9,dx=w*r*cos(a),dz=w*r*sin(a)
    row.push(b.pt(...P(dx+s*(.081+.163*v)*cos(angle),height*v+.2*dz,
     dz+s*(.12+.21*v+.087*sin(angle))),c,t*(1+.079*sin(a*4+angle))))
   }
   if(prev)b.band(prev,row)
   prev=row
  }
  for(let j=2;j<9;j++)b.idx.push(prev[0],prev[j-1],prev[j])
 }
}
function lace(b,P,s,q){
 // A fan branches in its current plane. Parent and daughter ribs share
 // actual endpoints, while the fringe follows the slope of each host.
 const point=(u,h)=>P(u*s,h*s,(.37*h+.071*sin(4*u+q)-.079)*s)
 const stem=point(0,.31)
 b.beam(point(0,-.23),stem,.066*s,0x963e4b,6,.042*s,false)
 for(let i=-3;i<=3;i++){
  let node=stem
  const bend=.162*i,h=1.18-.049*i*i+.09*sin(i+q)
  for(let j=1;j<=4;j++){
   const t=j/4,u=bend*(.36*t+.68*sin(1.61*t)),v=.31+(h-.31)*t
   const end=point(u,v)
   const hue=j<2?0xca5c53:j<4?0xed765c:0xffac79
   b.beam(node,end,(.033-.0048*j)*s,hue,4,(.03-.005*j)*s,false)
   if(j>1){
    const off=point(u+.115*sin(j*2+i+q),v+.087)
    b.beam(node,off,.014*s,hue,4,.005*s,false)
   }
   node=end
  }
 }
}
export function colonies77(garden,b){
 const hosts=substrates(garden)
 for(const [x,y,z,nx,nz,s,k] of banks){
  const aim=new T.Vector3(x,y,z),d=new T.Vector3(nx,.26,nz).normalize()
  let host,best=12
  for(const h of hosts){
   const r=h.p.distanceToSquared(aim)
   if(r<best){best=r;host=h}
  }
  if(!host)continue
  const hit=contact(host,d,s)
  if(!hit)continue
  const {p,normal:n}=hit
  const tangent=new T.Vector3(n.z,0,-n.x).normalize(),u=V().crossVectors(n,tangent)
  const P=(a,h,w)=>[p.x+tangent.x*a+u.x*h+n.x*w,p.y+u.y*h+n.y*w,p.z+tangent.z*a+u.z*h+n.z*w]
  const phase=x*.691-z*.33,col=k===1?0xab6070:k===2?0x648a8d:0x9d7655
  lip(b,P,.72*s,phase,col)
  if(k===0){
   lip(b,(x,y,z)=>P(x+.21*s,y+.19*s,z-.06*s),.52*s,phase+1.4,0x9db169)
   lip(b,(x,y,z)=>P(x-.09*s,y-.215*s,z-.087*s),.53*s,phase+3.17,0x8d8b63)
  }else if(k===1)cups(b,P,s,phase)
  else lace(b,P,s,phase)
 }
}
