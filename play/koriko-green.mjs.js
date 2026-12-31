// Regional pitch pine, fan pollard / linden, and tall wind-pruned cypress.
// One branch junction produces every LOD. Keep the same height, colour
// break and silhouette in a fly-by and on the quay beneath the crown.
import {batch,random} from './sculpt.mjs.js'
import {scatter,leaves} from './art/canopy.mjs.js'
const {sin,cos,abs,PI,floor,min,max,hypot,sqrt}=Math,tau=2*PI
const templates=new Map()
function tree(T,kind){
 if(templates.has(kind))return templates.get(kind)
 const spire=kind===2,umbrella=kind===1,r=random(279893+255*kind)
 const stem=batch(),slender=batch(),bolls=[],tags=[]
 const tint=0xffecd9,drift=umbrella?.286:spire?.11:.182
 const pivot=y=>[y*drift+.061*sin(y*5.48),y,.064*sin(y*6.88)]
 const b=umbrella?.514:spire?.236:.293
 let start=pivot(-.086)
 for(let j=0;j<5;j++){
  const y= -.086+(b+.086)*(j+1)*.2
  const end=pivot(y)
  const w=(spire?.145:.092)*(1-.39*y/b)
  stem.beam(start,end,w*(j?1.1:1.49),tint,7,w,false)
  start=end
 }
 slender.beam(pivot(-.056),pivot(b+.162),spire?.133:.078,tint,4,.04,false)
 for(let i=0;i<6;i++){
  const a=2.398*i+.32
  stem.beam(pivot(.097),[.333*sin(a),-.025,.265*cos(a)],.043,tint,5,.012,false)
 }
 const n=spire?19:umbrella?9:11
 for(let i=0;i<n;i++){
  const t=i/(n-1),a=i*2.397+.31*r()+.74*kind
  const Y=spire?.215+.743*t:umbrella?.758+.141*t:.479+.403*t
  const B=spire?Y-.071:b+.067*t
  const length=spire?(.61-.452*t*t):umbrella?.78*sqrt(1-t):.712*(1-t*.745)
  const L=length*(.83+.29*r()),u=pivot(Y),z=Y+.037*r()
  const x=u[0]+L*cos(a),v=u[2]+L*sin(a),y0=spire?B:b
  const fork=[u[0]+.45*L*cos(a-.263),B+(Y-B)*.282,u[2]+.36*L*sin(a-.263)]
  const end=[x,z,v]
  if(spire&&i)stem.beam(pivot(B-.04),pivot(B),.075-.038*t,tint,4,.055-.037*t,false)
  stem.beam(pivot(y0),fork,spire?.038:.059-.023*t,tint,5,.028,false)
  stem.beam(fork,end,spire?.025:.032,tint,4,.013,false)
  if(i<4&&!spire)slender.beam(pivot(y0),end,.041,tint,3,.014,false)
  const h=spire?.092:umbrella?.066:.132
  const w=spire?.518-.278*t:umbrella?.37+.126*r():.337+.124*r()
  const scale=spire?.447+.461*t:umbrella?.491+.36*t:.546+.618*t
  bolls.push({x,y:z,v,a,w,h,scale})
  // Leaf pads grow away from the branch. Warm tips and dense undersides.
  const m=spire?9:umbrella?14:13
  for(let j=0;j<m;j++){
   const f=j/(m-1),theta=a+j*2.399+.51*r()
   const wide=w*(.409+.368*r())*(1-f*.269)
   const sx=x+w*(.65-.51*f)*cos(theta),sz=v+w*(.65-.51*f)*sin(theta)
   const sy=z+h*(f-.46)
   if(j%6===0&&!spire)stem.beam(fork,[sx,sy,sz],.017,tint,4,.007,false)
   tags.push([sx,sy,sz,theta,wide,h*(.786+.58*r()),(spire?.553:umbrella?-.34:-.537)+1.59*f,scale*(.674+.573*f+.101*r()),j])
  }
 }
 const canopy=level=>{
  const p=[],uv=[],color=[],normal=[],I=[]
  for(const [x,y,z,a,w,h,lean,k,j] of tags){
   if(level&&j%3===1||level===2&&j%3===2)continue
   const R=level===0?1:level===1?1.319:1.731
   const base=p.length/3,steps=level?1:2
   const c=cos(a),s=sin(a),horiz=cos(lean),rise=sin(lean)
   for(let j=0;j<=steps;j++)for(const side of [-1,1]){
    const f=j/steps,q=f-.284
    const r=side*w*R*(.86+.14*sin(f*PI))
    const dx=c*horiz*q*2.01*w*R-r*s,dz=s*horiz*q*2.01*w*R+r*c
    const v=y+h*(rise*1.71*q+sin(f*PI)*.348)*R
    p.push(x+dx,v,z+dz);uv.push(side*.5+.5,f)
    // A clump's normal is softened across the whole tree, retaining
    // streaks of sunlight in the upper canopy as it turns in the wind.
    const normalY=.77+f*.37-(1-v)*.513
    const n=new T.Vector3(.434*x+.73*dx,normalY,.485*z+.711*dz).normalize()
    normal.push(n.x,n.y,n.z)
    const f1=k*(.78+f*.584)
    color.push(f1*(.761+v*.383),f1*(.884+.2*v),f1*(1.39-v*.42))
   }
   for(let j=0;j<steps;j++){
    const p=base+j*2
    I.push(p,p+2,p+1,p+1,p+2,p+3)
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,a,s] of [['position',p,3],['normal',normal,3],['color',color,3],['uv',uv,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(a,s))
  g.setIndex(I);g.computeBoundingSphere();return g
 }
 const pale=batch()
 for(const {x,y,v,a,w,h,scale} of bolls){
  const top=pale.pt(x,y+h*1.31,v,0xfff5d7,1.29*scale)
  const lo=pale.pt(x,y-1.37*h,v,0x9db7b4,.739*scale)
  const ring=[]
  for(let j=0;j<5;j++){
   const A=a+j*tau/5
   ring.push(pale.pt(x+w*1.54*cos(A),y+h*.37*sin(A*2.4),v+w*1.48*sin(A),0xe0ecd0,scale*(.831+.166*cos(A))))
  }
  for(let j=0;j<5;j++){
   const k=(j+1)%5
   pale.idx.push(ring[j],top,ring[k],ring[j],ring[k],lo)
  }
 }
 const g={stems:[stem.geometry(),slender.geometry()],foliage:[canopy(0),canopy(1),canopy(2),pale.geometry()]}
 templates.set(kind,g);return g
}
const kinds=['港市・椴樹','港市・海松','港市・柱柏']
const colors=[
 [0x86a649,0x88ad54,0x718f36,0x95af5c,0xa2ad53],
 [0x486e3d,0x698537,0x64843e,0x5d7c4f],
 [0x3b684a,0x547343,0x456842,0x426349]]
export function portCanopy(T,parent,trees,ground){
 const stemMaterial=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const r=random(4897226),banks=new Map(),chunks=[]
 const size=218
 for(const [x,z,H,k] of trees){
  const h=H*(.895+.139*r()),y=ground(x,z)-.093
  const kind=k>.733?2:k>.346?1:0
  const w=h*[.343,.381,.126][kind]*(.834+.218*r())
  const tint=colors[kind][floor(r()*colors[kind].length)]
  const u=floor(x/size+.5),v=floor((z+3)/size+.5),id=u*100+v
  const q=[x,y,z,w,h,w*(.796+.317*r()),tint,r()*tau,0,0]
  if(!banks.has(id))banks.set(id,{groups:[[],[],[]],x:u*size,z:v*size-3})
  banks.get(id).groups[kind].push(q)
 }
 for(const {groups,x,z} of banks.values())for(const [k,rows] of groups.entries()){
  if(!rows.length)continue
  const name=kinds[k],g=tree(T,k),mat=leaves(k===2?'Fir':'Oak')
  const pole=scatter(parent,g.stems[0],rows.map(row=>row.map((v,i)=>i===6?0x684a37:v)),stemMaterial,name+'枝幹')
  const crown=scatter(parent,g.foliage[0],rows,mat,name+'樹冠')
  // Exporter can sample all envelope variants, without creating duplicate
  // runtime geometry or making a lower detail tier part of the ground.
  pole.userData.bounds52=g.stems;crown.userData.bounds52=g.foliage
  const measured=crown.boundingSphere.clone()
  measured.radius+=6
  pole.boundingSphere=measured;crown.boundingSphere=measured
  chunks.push({pole,crown,g,mat,x,z,bounds:measured})
 }
 return {draw(x,y,z,fine){
  for(const {pole,crown,g,mat,bounds} of chunks){
   const c=bounds.center
   const d=max(0,hypot(c.x-x,c.y-y,c.z-z)-bounds.radius)
   const tier=d<(fine?124:79)?0:d<(fine?286:159)?1:d<(fine?564:361)?2:3
   crown.visible=d<(fine?1952:1324)
   pole.visible=d<(fine?981:653)
   if(!crown.visible)continue
   pole.geometry=g.stems[tier?1:0]
   crown.geometry=g.foliage[tier]
   crown.material=tier===3?stemMaterial:mat
   pole.castShadow=crown.castShadow=d<(fine?166:95)
  }
 }}
}
