// A live edge of reeds, fans, pebbles and moss, bound to the very same
// triangle intersections as the water. No floating disks for the far LOD.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,cos,sin,shade} from '../sculpt.mjs.js'
import {bodies,creek} from './basins.mjs.js'
import {height,block,waterY} from '../atlas.mjs.js'
import {woodGap} from '../landings.mjs.js'
import {line} from '../ridge.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {sprays,leaves,scatter} from './canopy.mjs.js'
import {limb} from './sylvan.mjs.js'
import {trail} from '../landscape.mjs.js'
import {cluster,field} from './verge.mjs.js'
import {inStone77} from './ravine77-bank.mjs.js'
import {springWoods} from './spring-woods.mjs.js'
import {springBank} from './spring-bank.mjs.js'
const {PI,floor,hypot,abs,min,max,round,sqrt}=Math
// Tumbled stones have a broad worn face and a broken cap; light penetrates
// the small mats on their shoulders. The lower ring is always buried.
export function cobble(variant){
 const r=random(765+variant*11),b=batch()
 const phi=r()*tau
 let prev
 const n=11
 const bands=[[-.68,.3],[-.37,.82],[-.061,1],[.34,.93],[.66,.67],[.76,.26],[.77,.001]]
 for(const [i,[y,R]] of bands.entries()){
  const v=[]
  for(let j=0;j<n;j++){
   const a=tau*j/n,z=sin(a),x=cos(a)
   const w=R*(.91+.135*sin(3*a+phi+.17*i)+.067*cos(4*a-.12*i)+.11*r())
   const h=y+.116*x*R+.06*R*sin(a*2+phi)+.05*r()
   const growth=variant===1&&h>.44+.213*cos(2*a+phi)+.111*r()
   const col=growth?(i>=5?0xadc763:0x728e44):0xe1ded6
   v.push(b.pt(x*w+.084*(1-y),h,z*w*.906,col,.69+.31*y+.13*r()))
  }
  if(prev)b.band(prev,v);prev=v
 }
 return b.geometry()
}
// Same vertices, UV-independent relief and normals on the distant tier.
// Retain all boulders and collision bounds; this applies only to the gravel.
function gravelLOD(g){
 const small=new T.BufferGeometry(),indices=[]
 for(const [k,attr] of Object.entries(g.attributes))small.setAttribute(k,attr)
 const ring=[0,2,4,6,8,10]
 for(let i=0;i<ring.length;i++){
  const j=ring[i],k=ring[(i+1)%ring.length]
  indices.push(0,11+j,11+k)
  for(const base of [11,33]){
   indices.push(base+j,base+j+22,base+k,base+j+22,base+k+22,base+k)
  }
  indices.push(55+j,66,55+k)
 }
 small.setIndex(indices);small.computeBoundingSphere()
 return small
}
function lotus(){
 const b=batch()
 for(let i=0;i<4;i++){
  const a=i*2.39,k=i?.35+.107*i:.06,x=cos(a)*k,z=sin(a)*k,R=i?.28:.36
  let prev
  for(let j=0;j<4;j++){
   const row=[]
   for(let u=0;u<=22;u++){
    const h=a+u*(tau-.41)/22,r=R*(j===0?.01:j===1?.4:j===2?.96:1)*(.96+.045*cos(5*h))
    const v=.014*(j-1)+.019*sin(3*h)*r+.026*i
    row.push(b.pt(x+cos(h)*r,v,z+sin(h)*r,i%2?0x738c37:0x6c9745,.748+j*.104+.064*(u%2)))
   }
   if(prev)b.band(prev,row,false);prev=row
  }
 }
 for(let i=0;i<21;i++){
  const a=2.399*i,r=.17-.0042*i,h=.10+.006*i
  const p=(u,v)=>[r*(u*cos(a)-v*sin(a)),.069+u*u*h+abs(v)*.018,r*(u*sin(a)+v*cos(a))]
  b.quad(p(0,0),p(.53,.226),p(1,0),p(.53,-.227),i<14?0xfff9ee:0xffcd86)
 }
 return b.geometry()
}
function bedstraw(){
 const b=batch()
 for(let i=0;i<6;i++){
  const a=i*2.39,d=.127+.083*i,x=cos(a)*d,z=sin(a)*d,h=.474+.21*cos(4*a)
  b.beam([0,0,0],[x*.66,h,z*.66],.008,0x8aae51,4,.006)
  const petal=(ang,t,k)=>[x*.66+.113*cos(ang)*t,h+.018*k+.061*t*t+.039*sin(ang)*t,z*.66+.113*sin(ang)*t]
  for(let j=0;j<7;j++){
   const v=a+tau*j/7
   b.quad(petal(v,0,0),petal(v+.33,.71,.34),petal(v,.98,0),petal(v-.33,.71,.32),j%2?0xf8f7e2:0xf4eed7)
  }
  b.ell(x*.66,h+.011,z*.66,.032,.021,.032,0xefaf4a,6,3,0)
 }
 return b.geometry()
}
const localRock=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const freshLeaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
export function* riparian(scene,soil,plan){
 const wood=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark')
 const rock=finishSurface(localRock.clone(),'rock')
 const green=leaves()
 // Independent streams from the original survey. Editing an inlet cannot
 // move boulders or foot contacts on a different shore.
 const banks=new Map([[1380,315732],[3000,2742576575],[4620,3676011424],[5910,4179697364],
  [7250,2850122861],[6448,4128658057],[5556,1128531153]])
 const pebble=cobble(0),moss=cobble(1),petals=bedstraw(),lot=lotus()
 const chips=gravelLOD(pebble),reeds=cluster('rush'),stems=cluster('rush',true)
 const runs=[]
 const add=(parent,g,rows,mat,name,reflect=false,cast=false)=>{
  const o=scatter(parent,g,rows,mat,name,cast)
  if(o&&reflect)o.layers.enable(7)
  return o
 }
 for(const basin of bodies){
  yield
  if(basin.channel)continue // orchard banks belong to the mill
  const r=random(banks.get(basin.x)??basin.x*807)
  const sacred=basin.x===5910,stream=basin.river,forest=sacred||stream
  const root=new T.Group(),reaches=new Map(),stones=[],pads=[],pines=[],knolls=[],saplings=[],fallen=batch(),logs=batch()
  root.name='濕岸・'+basin.x;scene.add(root)
  const bucket=(x,z)=>{
   const size=forest?15:38
   const k=floor(x/size)*1024+floor(z/size)
   if(!reaches.has(k))reaches.set(k,{rocks:[],flags:[],sedge:[],buds:[]})
   return reaches.get(k)
  }
  const level=z=>stream?creek(z):basin.y
  const clear=(x,z)=>stream?abs(x-6450-trail(z-2980))<2.2||x>6427&&x<6454&&z>2908&&z<2922:
    sacred&&(abs((x-5966)*.73-(z-2587)*.667)<3.34&&hypot(x-5966,z-2587)<26||woodGap(x,z)<2.37)
  const surface=(x,z)=>height(x,z)-level(z)
  for(const [a,b] of basin.edge){
   const L=hypot(b[0]-a[0],b[2]-a[2])
   if(L<.03)continue
   const count=max(1,round(L/(forest?.64:1.85)))
   for(let i=0;i<count;i++){
    const f=(i+.88*r())/count
    const x=a[0]+f*(b[0]-a[0]),z=a[2]+f*(b[2]-a[2])
    let dx=(b[2]-a[2])/L,dz=(a[0]-b[0])/L
    if(surface(x+dx*.41,z+dz*.41)<surface(x-dx*.41,z-dz*.41)){dx=-dx;dz=-dz}
    const near=forest&&(sacred?hypot(x-5966,z-2587)<56:hypot(x-6450,z-2915)<71)
    const flicker=.47*sin(.18*x+.14*z)+.31*sin(.87*z-.352*x)+.24*cos(x*.49+.61*z)
    if(flicker<-.62&&!near)continue
    const pos=d=>[x+d*dx,z+d*dz]
    const lane=clear(x,z)
    if(!lane&&r()<(near?.48:.33)){
     const [u,v]=pos(.023+r()*.52),Y=height(u,v)
     const w=near?.14+.49*r():forest?.48+r()*1.85:.38+r()*1.22
     if(abs(Y-level(v))<1.73){
      const H=w*(.37+.339*r())
      stones.push([u,Y-H*.24,v,w,H,w*(.69+r()*.51),forest?0x88926e:0x908a78,r()*tau,.16*r(),-.12*r()])
      if(w>1.08&&forest&&H>.86&&line.near({x:u,z:v}).offset>w+4)block(u,v,w*.7,Y-.7,Y+.51*H)
      if(H>.31)soil.paint(u,v,w*1.63,w*1.46,.41)
     }
    }
    // Live reeds cluster in quiet water, never as a uniform ring.
    if(flicker>-.15&&!lane){
     for(let j=0;j<(near?4:1);j++){
      const d=r()*1.05-.39,u=x+dx*d-dz*(r()-.5),v=z+dz*d+dx*(r()-.5),Y=height(u,v)
      if(Y<level(v)-.16||Y>level(v)+.5)continue
      const k=(.35+.58*r())*(1.+flicker*.38)
      const c=(j+floor(abs(x)))%3?0x8daa43:0x63934c
      const q=bucket(u,v),yaw=r()*tau
      if(basin.x===6448&&inStone77(u,v,k,yaw,reeds,stems))continue
      q.sedge.push([u,Y-.041,v,k*.61,k,k*.59,c,yaw])
     }
    }
    if(near){
     for(let i=0;i<8;i++){
      const [u,v]=pos(r()*3.84-1.45),Y=height(u,v)
      if(Y<level(v)-.73||Y>level(v)+1.31)continue
      const k=.032+.182*r()**2
      bucket(u,v).rocks.push([u,Y-.09*k,v,k,k*(.37+.49*r()),k*(.59+.46*r()),[0x716858,0x968169,0x8f927f,0x555d4b][i%4],r()*tau])
     }
     if(flicker>.22&&!lane){
      const [u,v]=pos(.6+r()*1.72),Y=height(u,v),k=.31+.49*r()
      if(Y>level(v)+.04)bucket(u,v).buds.push([u,Y-.019,v,k,k,k,0xfff6ee,r()*6])
     }
    }
    if(!stream&&!lane&&r()<(sacred?.161:.037)&&flicker>.028){
     const [u,v]=pos(-1.78-r()*4.5)
     const k=.45+r()*.77
     if(surface(u,v)<-.46&&!clear(u,v)&&!pads.some(q=>hypot(q[0]-u,q[2]-v)<k*1.45))pads.push([u,level(v)+.025,v,k,k,k,0xf3ffdf,r()*tau])
    }
    if(!forest||lane||r()>.19||near)continue
    // Fallen branches and damp hollows interrupt the hard polygon bank.
    const [u,v]=pos(2+r()*6),y=height(u,v)
    if(y<level(v)+.3||clear(u,v)||line.near({x:u,z:v}).offset<6.8)continue
    const k=.66+r()*2.2
    knolls.push([u,y-.115,v,2.3*k,k,2.42*k,0x6f8458,r()*tau])
    soil.paint(u,v,k*3.1,k*1.8,.6)
    saplings.push([u,y+.45*k,v,k*2.1,k*1.36,k*1.56,0x54743a,r()*6])
   }
  }
  const rim52=add(root,moss,stones,rock,'洗石・'+basin.x,forest)
  if(rim52&&!forest)rim52.layers.enable(8)
  // Keep the undisturbed cove for the rooted lilies and a crossing lane.
  const wildPads=sacred?pads.filter(([x,,z])=>hypot(x-5957,z-2577)>18):pads
  add(root,lot,wildPads,freshLeaf,'睡蓮葉脈')
  add(root,moss,knolls,rock,'溪床・岸礁',true,true)
  add(root,sprays('Ivy',1),saplings,green,'水際・低木',true)
  const pieces=[]
  for(const q of reaches.values()){
   // One draw per original patch. A small hysteresis band avoids
   // vibration when the viewer stops at the transition.
   const piece=(mesh,close,far,reach)=>{
    if(mesh)pieces.push({mesh,close,far,reach})
   }
   if(q.rocks.length){
    // Pebbles below 8.6 cm radius do not need a second family of
    // concentric rings. Retain their exact colour, orientation and scale.
    piece(add(root,chips,q.rocks.filter(a=>a[3]<.086),rock,'溪砂・細礫'))
    piece(add(root,pebble,q.rocks.filter(a=>a[3]>=.086),rock,'水磨礫石'),pebble,chips,6.5)
   }
   piece(add(root,petals,q.buds,freshLeaf,'春日・溪花'))
   if(q.sedge.length)piece(field(root,q.sedge,'rush'),reeds,stems,15)
  }
  if(sacred){
   runs.push(springBank(root,soil,wildPads),springWoods(root,soil,plan,wood,rock,moss))
   // An old grove overhangs the quiet part of the water; the approach
   // and the visitor's moving outline remain clear in both directions.
   for(const [x,z,X,Z,H,w] of [[5941,2585,5951,2578,14,1.55],[5958,2592,5962,2585,12,1.1],[5994,2577,5988,2571,15,1.3],[5985.7,2583.22,5977,2581,22,1.5],[5811,2511,5813,2520,24,1.8],[5869,2445,5877,2452,23,1.7],[5957,2452,5952,2461,26,1.7]]){
    const Y=height(x,z),top=Y+H
    if(Y<175||woodGap(x,z)<w*2+1.42)continue
    limb(fallen,[[x,Y-2.1,z],[x+.34,Y+H*.37,z-.7],[(x+X)*.5,top-H*.155,(z+Z)*.5],[X,top,Z]],u=>w*(1.31-u*.97+.15*cos(8*u)),16,16,x)
    block(x,z,w*1.2,Y-1,Y+H*.53);soil.paint(x,z,4*w,3*w,.72)
    for(let k=0;k<7;k++){
     const a=k*2.391+r()*.31,h=top+r()*4-2.53,d=2.11+r()*6.34
     const u=X+cos(a)*d,v=Z+sin(a)*d
     limb(fallen,[[X,top,Z],[X+cos(a)*d*.48,top+.74,Z+sin(a)*d*.38],[u,h,v]],t=>w*(.326-.294*t),7,8,a)
     const rad=2.27+r()*3.03
     pines.push([u,h-.68*rad,v,rad,rad,rad*1.34,k%2?0x659037:0x426738,a])
     plan.shade(u,v,rad*1.74)
     if(k%2){
      const length=1.14+4.1*r()
      limb(fallen,[[u,h,v],[u-.23,h-.51*length,v+.28],[u+.03,h-length,v+.46]],t=>(.095-.073*t),6,6,a,0x55602f)
      pines.push([u,h-length,v+.37,.4,length*.76,.54,0x7b973e,a])
     }
    }
   }
   const a=fallen.attach(root,wood,'岸邊・探水老枝',true)
   if(a)a.layers.enable(7)
   add(root,sprays('Hedge'),pines,green,'低垂枝蔭',true,true)
  }
  if(forest){
   const paths=sacred?[[5977,2614,5983,2614,.62],[6008,2632,6011,2623,.59],[5954.77,2604,5952.63,2597.79,.6],[5967,2629,5974,2636,.67]]:
    [[6421,2910,6432,2906,.72],[6424,2925,6438,2927,.58],[6461,2948,6464,2933,.68]]
   for(const [x,z,u,v,R] of paths){
    const p=k=>{
     const X=x+(u-x)*k,Z=z+(v-z)*k
     return [X,height(X,Z)+R*(.4+.18*sin(k*8)),Z]
    }
    const arr=[p(0),p(.24),p(.49),p(.76),p(1)]
    limb(logs,arr,t=>R*(.77+.38*t),19,15,x,0x574433)
    for(let k=0;k<15;k++){
     const q=p(k/14)
     if(line.near({x:q[0],z:q[2]}).offset>R+2)block(q[0],q[2],R*.84,q[1]-R*1.34,q[1]+R*.81)
     soil.paint(q[0],q[2],1.53*R,1.48*R,.25)
    }
    const [X,Y,Z]=arr[2]
    limb(logs,[[X,Y,Z],[X+.42,Y+.73,Z-.4],[X+.61,Y+.87,Z-.83]],d=>.16-.116*d,6,9,x)
   }
   const m=logs.attach(root,wood,'蕨徑・倒木',true)
   if(m)m.layers.enable(7)
  }
  runs.push((p,q)=>{
   const d=hypot(p.x-basin.x,p.z-basin.z,p.y-basin.y)
   root.visible=d<(q?705:491)+max(basin.rZ,basin.rX)
   if(!root.visible)return
   for(const {mesh,close,far,reach} of pieces){
    const s=mesh.boundingSphere,r=s.center.distanceToSquared(p)
    mesh.visible=r<(s.radius+(q?56:31))**2
    if(mesh.visible&&far){
     const cut=s.radius+(q?reach:reach*.66)+(mesh.geometry===close?1.64:0)
     mesh.geometry=r<cut*cut?close:far
    }
   }
  })
 }
 return (p,q)=>{for(const show of runs)show(p,q)}
}
