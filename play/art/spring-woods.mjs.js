// Two peninsulas visible over the inlet. Every trunk and rock is placed
// on the same 8 m terrain sampled by walkers. Keep the central channel open.
import * as T from '../vendor/three.module.min.js'
import {height,block} from '../atlas.mjs.js'
import {batch,random,tau,sin,cos} from '../sculpt.mjs.js'
import {limb} from './sylvan.mjs.js'
import {sprays,leaves,scatter} from './canopy.mjs.js'
const {max,min,hypot}=Math
export function springWoods(root,soil,plan,bark,stone,talus){
 const r=random(2873),b=batch(),twigs=batch(),tops=[],light=[],cover=[],rubble=[]
 const moss=[0x4c702c,0x738b30,0x90a43b,0x587e34,0x94a948]
 const leaf=[0x44572c,0x718c31,0x577e34,0x7f9c3d,0x296042]
 const pick=p=>p[Math.floor(r()*p.length)]
 const group=new T.Group();group.name='林心湖・雙岬';root.add(group)
 const mark=(arr,pt,w,h,col,a=0,tilt=0)=>arr.push([...pt,w,h,w*(.71+.41*r()),col,a,tilt])
 function limbTip(p,a,length,w,bright=false){
  const h=length*(.09+.44*r()),S=sin(a),C=cos(a),d=length
  const q=[p[0]+d*C,p[1]+h,p[2]+d*S]
  const mid=[p[0]+d*(.43*C-.11*S),p[1]+.25*h-.068*d,p[2]+d*(.39*S+.07*C)]
  limb(twigs,[p,mid,q],t=>w*(1-t*.97),6,6,a,0x514632)
  mark(light,q,d*.55,d*.31,pick(bright?moss:leaf),a+.17*r())
  for(const s of [-1,1]){
   const l=d*(.28+r()*.34),k=a+s*(.53+r()*.91)
   const top=[mid[0]+l*cos(k),mid[1]+l*(.22+.31*r()),mid[2]+l*sin(k)]
   twigs.beam(mid,top,w*.41,0x4d4d31,5,.014)
   mark(light,top,l*.94,l*(.53+.36*r()),pick(bright?moss:leaf),k)
  }
 }
 function giant(x,z,R,h,dx,dz,count=6){
  const y=height(x,z),phi=r()*tau,paint=pick([0x685239,0x544a39,0x443b31,0x604d3b])
  const at=(t,f)=>[x+dx*f+sin(4.84*t)*R*.23,y+h*t,z+dz*f+sin(t*9.87)*R*.13]
  const stem=[at(-.073,0),at(.11,.02),at(.31,.158),at(.47,.27),at(.64,.52),at(.864,.83),at(1,1)]
  limb(b,stem,t=>R*(.846+.61*(1-t)**5-.719*t**2.13),21,24,phi,paint)
  block(x,z,R*1.15,y-2,y+h*.45)
  for(let i=2;i<6;i++){
   const p=stem[i],u=stem[i+1]
   block(p[0],p[2],R*(1.05-i*.1),p[1]-1.41,u[1]+.6)
  }
  soil.paint(x,z,2.64*R,2.61*R,.76)
  for(let i=0;i<9;i++){
   const a=phi+i*tau/9+r()*.35,L=R*(1.81+1.03*r()),u=sin(a),v=cos(a)
   const path=[at(.185+.17*r(),.051)]
   for(let j=0;j<6;j++){
    const t=j/5,d=R*.69+(L-R*.69)*t,shift=.13*R*sin(7*t+phi)
    const X=x+d*u+shift*v,Z=z+d*v-shift*u,base=height(X,Z)
    const Y=base+R*(1.42*(1-t)**2+.17*(1-t)-.12)+max(-.42,y-base)*.5*(1-t)
    path.push([X,Y,Z])
    if(j>0&&j<4&&Y>175.94){
     block(X,Z,R*(.36-.25*t),base-.39,Y+R*(.37-.33*t))
     mark(cover,[X,Y+R*(.29-.26*t),Z],R*.384,R*.26,pick(moss),a)
    }
   }
   limb(b,path,t=>R*(.096+.433*(1-t)**.93),11,10,a,paint)
  }
  for(let i=0;i<count;i++){
   const a=phi+2.399*i,t=.33+.572*i/count,reach=h*(.133+r()*.232)
   const p=at(t,.47*t+.46*t*t),u=cos(a),v=sin(a),H=h*(.094+r()*.148)
   const top=[p[0]+u*reach,p[1]+H,p[2]+v*reach]
   const mid=[p[0]+u*.53*reach-v*R*.4,p[1]+H*.39,p[2]+v*.53*reach+u*R*.19]
   const w=.373*R*(1.19-t*.6)
   limb(b,[p,mid,top],k=>w*(1.-k*.87),8,8,a,paint)
   for(const s of [-1,1])limbTip(top,a+.77*s,reach*(.292+r()*.421),w*.25,i===0)
   limbTip(mid,a-1.23,reach*.44,w*.29,i<2)
   const rad=(.55+.33*r())*reach
   mark(tops,[top[0],top[1]-rad*.64,top[2]],rad,rad*.97,pick(leaf),a)
   plan.shade(top[0],top[2],1.34*rad)
  }
  const apex=stem.at(-1)
  mark(tops,[apex[0],apex[1]-.103*h,apex[2]],h*.19,h*.181,pick(leaf),phi)
 }
 // A staggered tree line. The younger trees reach into the opening;
 // the oldest limbs carry the roof over the narrow water.
 for(const pair of [
  [5923.61,2566.18,2.57,30.6,1.45,-3.35],[5913.8,2573.23,3.92,38,-8.3,4],
  [5907.9,2561.6,1.62,25,2.4,-6.3],[5930.1,2578,1.23,16,5.06,2.7,4],
  [5896.42,2584,2.83,34,-5.72,8.11],[5904.32,2587,1.21,18,2.11,4.1,4],
  [5950.6,2537.1,2.84,33.5,-6.4,-3],[5961.94,2540.06,3.22,30,4,1.6],
  [5950.2,2530.8,1.16,21.6,-6.13,2.45,4],[5975.8,2536.2,2.92,32,-3.4,1.36],
  [5968.64,2526.1,1.75,24,-3.7,-4.1,5],[5984.12,2541.94,1.39,18,2.29,5.1,5]
 ])giant(...pair)
 // Slumped beds and half-submerged boulders break the silhouette at
 // different heights. Above-water outcrops have a dry, traversable back.
 for(const [x,z,w,h] of [[5931,2570.7,2.7,2.16],[5933,2578.2,1.92,1.63],
  [5926.27,2563,2.1,1.54],[5930.9,2567.3,.89,.6],[5920,2561.8,2.1,1.64],
  [5947.6,2542,1.69,1.27],[5957,2545.8,3.7,2.74],[5944.92,2538,1.64,1.8],
  [5963,2546.2,2.81,2.1],[5973.82,2551.2,2.27,2.94],[5949.75,2547.1,1.25,1.08]]){
  for(let i=0;i<19;i++){
   const a=i*2.392,d=i?w*(.84+2.56*r()):0,u=x+d*cos(a),v=z+d*sin(a),y=height(u,v)
   const k=i?.11+.58*r()**1.8:1,W=w*k,H=h*k*(.81+.49*r()),top=y+.8*H
   if(top<176.015)continue
   const tint=pick([0x8c907b,0xb5b38c,0x9e967d,0x666354,0xa99376])
   rubble.push([u,y-.138*H,v,W,H,W*(.725+.34*r()),tint,.31+.67*sin(z*.42)+.36*r(),.15*r(),-.16*r()])
   if(H>.52)block(u,v,W*.89,y-H*.63,y+H*.707)
   if(y+.41*H>176.03)mark(cover,[u+.53*W*cos(a),y+.44*H,v+.45*W*sin(a)],W*.79,W*(.24+.44*r()),pick(moss),a)
  }
 }
 // Descending fork on the near bank, above the three watch stones.
 limb(b,[[5956.82,179.58,2590.2],[5957.13,179.97,2587.47],
  [5957.09,180.8,2584.7],[5957.38,182.17,2583.5],[5957.4,184.8,2580.11],
  [5956.2,187,2577.54]],t=>.28+1.02*(1.-t)**1.6,22,22,1.13,0x52432e)
 limb(b,[[5957.13,180.06,2587.11],[5957.43,178.72,2586.04],[5957.7,177.32,2585.4],[5958.04,176.42,2585.1]],
  t=>.203+.49*(1.-t)**1.1,14,15,.2,0x4a442f)
 block(5957.17,2586.39,.86,176.92,180.8)
 block(5957.31,2584.76,.74,179.53,184)
 for(const [point,a,l] of [
  [[5957.1,181.71,2583.91],-.29,1.6],[[5957.31,182.28,2583.34],-1.28,2.36],
  [[5957.43,183.47,2581.72],.37,2.46],[[5957.4,184.8,2580.11],-.46,2.84],
  [[5956.27,187.,2577.47],-.773,4.11],[[5957.23,184.94,2579.8],-2.15,3.42]
 ])limbTip(point,a,l,.09,true)
 const leafMat=leaves()
 for(const o of [
  b.attach(group,bark,'湖岬・水杉的板根',true),
  twigs.attach(group,bark,'湖岬・透光側枝',true),
  scatter(group,talus,rubble,stone,'湖岬・崩岸岩床',true),
  scatter(group,sprays('Oak0',1),tops,leafMat,'湖岬・高林'),
  scatter(group,sprays('Hedge',1),light,leafMat,'湖岬・疏影'),
  scatter(group,sprays('Ivy',1),cover,leafMat,'湖岬・地衣')
 ])o.layers.enable(7)
 return (p,q)=>{group.visible=hypot(p.x-5943,p.z-2555,p.y-189)<(q?624:437)}
}
