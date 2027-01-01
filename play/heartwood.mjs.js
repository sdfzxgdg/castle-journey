import {lakeBoughs} from './art/crown114.mjs.js'
import {animalLane,bole,floorLife,beechLeaf96} from './art/wood.mjs.js'
import * as T from './vendor/three.module.min.js'
import {batch,naturalMaterial,random,sin,cos,abs,max,min,hypot,PI,tau} from './sculpt.mjs.js'
import {height,waterY,block} from './atlas.mjs.js'
import {woodGap,margin} from './landings.mjs.js'
import {hollow,gap} from './paths.mjs.js'

// The forest has three scales: crowns interlock overhead, old roots frame
// the turns, ferns and fallen leaves describe the walkable ground.
export function* heartwood(scene,noise,soil,fieldView){
 const tips=[],stem=batch(),high=batch(),under=batch(),fine=batch(),stones=[],cover=[],leavesAbove=[]
 const r=random(100936)
 const family=[0x163f34,0x20583f,0x37582c,0x31623d,0x417438,0x627e31]
 const pick=a=>a[Math.floor(r()*a.length)]
 const bark=[0x4d4637,0x544431,0x3a3830,0x4a4640],rock=[0x51594f,0x59675d,0x59634b]
 const x0=5910,z0=2520
 function old(x,z,h,rad,leanX,leanZ,major=false){
  const y=height(x,z),c=pick(bark),phi=tau*r()
  if(y<175.8||gap({x,z},margin)<29)return
  const close=woodGap(x,z)
  if(close<(z>2653?7.7:2.21)+rad)return
  const a=[x,y-2,z],n=[x+leanX*.075+.54*cos(phi),y+h*.27,z+leanZ*.075+.57*sin(phi)]
  const k=[x+leanX*.38,y+h*.62,z+leanZ*.38],e=[x+leanX,y+h,z+leanZ]
  bole(stem,cover,a,n,k,e,rad,c,phi)
  block(x,z,rad*.92,y-1,n[1]);soil.paint(x,z,rad*3.7,rad*3,.81)
  for(let j=0;j<6;j++){
   const ang=phi+tau*j/6,dx=sin(ang),dz=cos(ang),R=rad*(1.75+r()*1.43)
   const u=x+R*dx,v=z+R*dz,w=height(u,v)
   if(woodGap(u,v)<(z>2650?6.6:1.9))continue
   const f=[x+dx*rad*.92,y+rad*(.26+.57*r()),z+dz*rad*.92]
   // Extra hexagonal brace geometry used to cut through the curved buttresses.
   // Keep clearance samples with the same seeded rhythm as the original trees.
   pick(family)
   if(z>2570&&x>5930&&x<6040&&woodGap(x+dx*rad,z+dz*rad)>rad*.6+1.9)block(x+dx*rad*1.03,z+dz*rad*1.03,rad*.23,min(w,y)-1,f[1]+rad*.11)
  }
  for(let j=0;j<(major?8:5);j++){
   const ang=2.4*j+phi,L=h*(.2+.18*r()),Y=y+h*(.76+.23*r())
   const U=k[0]*.51+e[0]*.49+L*sin(ang),V=k[2]*.51+e[2]*.49+L*cos(ang)
   const J=[(k[0]+U)*.53-.06*k[0],Y-.11*h,(k[2]+V)*.53-.06*k[2]]
   stem.beam(k,J,rad*.39,c,7,rad*.27);stem.beam(J,[U,Y,V],rad*.29,c,6,.15)
   const w=(major?.29:.23)*h*(.73+.41*r())
   tips.push([U,Y,V])
   high.ell(U,Y,V,w,.54*w,w*1.19,pick(family),9,5,ang,.18)
   for(let i=0;i<4;i++){
    const t=ang+i*2.39,u=U+w*.7*cos(t),v=V+w*.86*sin(t)
    leavesAbove.push([u,Y-w*(.38+.16*sin(i)),v,w*.94,w*.91,w*.93,pick(family.slice(2)),t])
    if(i%2===0)stem.beam([U,Y,V],[u,Y-.12*w,v],.17,c,5,.035)
   }
   if(major||j%2)for(let i=0;i<5;i++){
    const u=U+.4*w*cos(i+phi),v=V+.4*w*sin(i+phi),a=[u,Y-w*.1,v],e=[u-.25,Y-w*(.57+r()*.56),v+.61]
    if(e[1]<height(u,v)+4)continue
    under.beam(a,e,.13+.05*r(),0x335933,4,.035)
    if(i===1||i===4)cover.push(['Ivy',e[0],e[1]-.16,e[2],1.08,4.7,1.15,0x59813a,v])
   }
  }
 }
 yield
 for(let i=0;i<29;i++){
  const a=i*2.399,rim=1.02+.135*r(),x=x0+142*rim*cos(a),z=z0+101*rim*sin(a)
  old(x,z,38+19*r(),2.6+3*r(),-cos(a)*(22+39*r()),-sin(a)*(15+30*r()),true)
 }
 // Stagger the trunks so the shoreline opens up only beyond the last bend.
 yield
 for(let [x,z,h,w,u,v] of [[5986,2646,39,3.5,10,-5],[6010,2641,41,3.6,-11,1],[5970.2,2620,37,3.2,13,-2],[5997,2607,26,2.4,-9,8],[5958,2610,43,4.6,10,-5],[5981,2586,35,3.5,-9,-8],[5957,2590.7,31,2.7,-5,-4],[6024,2660,36,3,1,2],[6022,2695,31,2,0,2],[6050,2644,48,4,3,-7],[6066,2714,40,2,8,0],[6044,2712,41,3,-7,-4]])old(x,z,h,w,u,v)
 for(let j=0;j<5;j++){
  const u=5964-j*1.6,v=2588+j*1.14,w=.65+j*.33,y=height(u,v)
  if(j<2)continue
  stones.push(['Granite'+(13+j%3),u,y,v,w,w*.8,w*.9,pick(rock),j])
  cover.push(['Ivy',u,y+w*.51,v,w*.81,w*.55,w*.73,0x77993b,j])
  block(u,v,w*.74,y-.8,y+w*.85)
 }
 const trail=(k,off)=>{
  const a=hollow.at(k),q=hollow.at(k+.25),size=max(.001,gap(a,q))
  const x=a.x+off*(q.z-a.z)/size,z=a.z-off*(q.x-a.x)/size
  return [x,height(x,z),z]
 }
 // A broken earthen ribbon sampled on the collision surface.
 yield
 for(let i=3;i<hollow.end-1;i+=.62){
  const width=i<58?2.86+.23*cos(i):1.04+.27*cos(i*.26)
  for(let j of [-1,1]){
   let [x,y,z]=trail(i,j*(width+.58+4*r()**2))
   if(y<waterY(x,z)+.04||gap({x,z},margin)<14)continue
   const sz=.32+r()*.62
   if(animalLane(x,z))continue
   if(r()>.54){
    stones.push(['Granite'+(13+Math.floor(i)%3),x,y-.11,z,sz*.91,sz*.54,sz*.76,pick(rock),i])
    cover.push(['Ivy',x,y+sz*.19,z,sz*.88,sz*.55,sz*.7,pick(family),i])
   }else cover.push(['Ivy',x,y-.116,z,sz,sz*.86,sz*.91,pick(family),i])
   for(let n=0;n<4;n++){
    const [u,,v]=trail(i+r()*.64,width*(r()*2-1))
    beechLeaf96(fine,u,v,.032+.029*r(),.078,pick([0x997443,0x655337,0x9e5739,0x706039]),r()*PI)
   }
  }
 }
 const green=naturalMaterial(noise,'leaf')
 yield
 const far=high.attach(scene,green,'心湖・遠冠',true)
 const setEye=lakeBoughs(far,tips)
 yield
 const enrich=floorLife(scene,noise,soil,stem,stones,cover,leavesAbove,fieldView)
 const mid=[under.attach(scene,green,'心湖・垂藤苔石',true)]
 const floor=fine.attach(scene,green,'心湖・蕨徑')
 return (p,q)=>{
  const d=hypot(p.x-x0,p.z-z0,p.y-192)
  setEye(p);enrich(p,q,d);far.visible=d<(q?2300:1400)
  for(const f of mid)f.visible=d<(q?708:480)
  floor.visible=hypot(p.x-6000,p.z-2645)<(q?220:150)&&p.y<255
 }
}
