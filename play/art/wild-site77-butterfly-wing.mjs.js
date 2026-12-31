// 08-田蝶. Millimetres, +Z toward the head. Both membranes have a rim,
// distinct ventral colours and a convex leading edge. One draw per wing.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {soft,sweep} from './anatomy.mjs.js'
const {PI,sin,cos,min,hypot}=Math
function margin(path){
 return new T.SplineCurve(path.map(([x,z])=>new T.Vector2(x,z)))
}
export function wing77(fore){
 const leading=margin(fore?
  [[0,2],[7,11],[19.2,21.7],[36.4,31.8],[49,36.4],[57,38.6],[63.4,38.7],[67.6,37.9],[69.7,35.6],[70.8,30.2]]:
  [[0,2],[11.8,4.6],[24.6,5.5],[39,4.1],[49.4,.32],[54.4,-4.3],[55.2,-11.9]])
 const trailing=margin(fore?
  [[0,-3],[8.7,-1],[19.9,-.9],[35,-3.8],[47.5,-6.3],[53,-6.7],[59,-5.25],[63,1.29],[68.6,14],[70.78,28.66]]:
  [[0,-2],[6,-12],[14,-27.7],[24,-38.2],[34,-39.9],[46.7,-33],[54.93,-12.7]])
 const N=fore?34:20,M=fore?18:14,b=batch(),r=random(fore?157:571)
 const vanilla=new T.Color(0xfff4d2),straw=new T.Color(0xffdf98),rim=new T.Color(0xd19453)
 const umber=new T.Color(0x6d421f),pale=new T.Color(0xffecb9)
 function surface(u,v,side=0){
  const a=leading.getPoint(u),d=trailing.getPoint(u)
  const x=a.x+(d.x-a.x)*v
  const z=a.y+(d.y-a.y)*v-(fore?0:.68*sin(38*u)*v*v*sin(PI*u))
  const lift=sin(u*PI),cup=sin(PI*v)*lift
  const h=(fore?1.53:.97)*lift+.913*cup-.014*x*v+.31*v*sin(4*u*PI)
  return [x,h+side*(.061+.069*lift+.039*cup),z]
 }
 function paint(u,v,ventral){
  const c=vanilla.clone().lerp(straw,(ventral?.46:.04)+.212*v)
  c.lerp(rim,.63*soft(.26,0,u)+.53*soft(.093,0,min(v,1-v,1-u)))
  if(fore){
   const ink=soft(.489,.573,u-.295*v+.014*cos(34*v)+.042*sin(6.2*v))
   c.lerp(umber,ink*(ventral?.956:1))
  }
  return c.multiplyScalar(.992+.028*sin(u*79+v*33)+.019*r())
 }
 const sheets=[]
 for(const sign of [1,-1]){
  const rows=[]
  for(let i=0;i<=N;i++){
   const row=[]
   for(let j=0;j<=M;j++){
    const u=i/N,v=j/M
    row.push(b.pt(...surface(u,v,sign),paint(u,v,sign<0)))
   }
   if(i)b.band(...(sign>0?[rows[i-1],row]:[row,rows[i-1]]),false)
   rows.push(row)
  }
  sheets.push([...rows[0],...rows.slice(1).map(row=>row[M]),...rows[N].slice(0,M).reverse(),...rows.slice(1,-1).reverse().map(row=>row[0])])
 }
 b.band(sheets[1],sheets[0])
 // Three broken ivory markings on the outer ink patch. Their oval
 // perimeters conform to the curved wing instead of facing the lens.
 if(fore)for(const side of [1,-1])for(const [u,v,a,d]of [[.663,.099,.029,.033],[.718,.226,.039,.044],[.789,.382,.037,.038]]){
  const centre=surface(u,v,side)
  centre[1]+=.075*side
  const pivot=b.pt(...centre,pale),edge=[],base=[]
  for(let j=0;j<13;j++){
   const t=side*2*PI*j/13,k=.94+.113*sin(5*t+.3)
   const pt=surface(u+a*k*cos(t),v+d*k*sin(t),side)
   pt[1]+=.036*side
   edge.push(b.pt(...pt,0xffe2a4))
   pt[1]-=.089*side
   base.push(b.pt(...pt,0xf5d79a))
  }
  for(let i=0;i<edge.length;i++)b.idx.push(pivot,edge[i],edge[(i+1)%edge.length])
  b.band(edge,base)
  for(let j=2;j<base.length;j++)b.idx.push(base[0],base[j],base[j-1])
 }
 // The ribs cross the membrane centre and project on both sides. Branches
 // meet the same centreline. A short, tapered fringe picks up the rim light.
 function rib(path,radius){
  const path3=path.map(([u,v])=>surface(u,v))
  sweep(b,path3,[radius,.74*radius,.12],0xd49d59,5,Math.max(5,path.length*2+1),1,[0,1,0])
 }
 const spine=[[.016,.42],[.162,.37],[.271,.33],[.388,.289],[.539,.271],[.733,.226],[.921,.207]]
 rib(spine,.363)
 rib([[.013,.13],[.15,.066],[.32,.036],[.52,.028],[.724,.022],[.957,.025]],.419)
 for(const [k,end] of [[2,.24],[3,.426],[4,.631],[5,.897]]){
  const [u,v]=spine[k]
  rib([[u,v],[(u+end)/2,.158],[end,.027]],.225)
 }
 for(const [k,end]of [[0,.146],[1,.311],[2,.473],[3,.617],[4,.766],[5,.916]]){
  const [u,v]=spine[k]
  rib([[u,v],[u*.68+end*.32,.579],[u*.33+end*.67,.763],[end,.985]],.251)
 }
 for(let j=0;j<56;j++){
  const u=.113+.872*(j+r()*.38)/56
  const edge=surface(u,1),inner=surface(u,.926)
  const dx=edge[0]-inner[0],dz=edge[2]-inner[2],d=(.32+r()*.89)/hypot(dx,dz)
  b.beam(edge,[edge[0]+d*dx+.33,edge[1]-.19*r(),edge[2]+d*dz],.106,j%3?0xe3a358:0xf4c883,3,.025)
 }
 return b.geometry()
}

