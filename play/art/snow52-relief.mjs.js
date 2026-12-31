// Broken schist keyed to the measured grade. At each corner the lower
// course turns under its own terrain triangle. A thaw scar on the down-
// slope side and a sloping shelf collect snow at different depths.
import {random,batch} from '../sculpt.mjs.js'
import {mine,pass,west,snowLane} from '../ore-topology.mjs.js'
import {parcel,collision} from '../atlas.mjs.js'
import {schist52} from './ore52-faults.mjs.js'
const {sin,cos,hypot,atan2,abs,max,min,PI}=Math
const lips=[[.01,1.158,.448],[.17,1.027,.665],[.54,.866,.826],[.593,.801,.511],[.639,.814,.926],[.767,.707,.817],[1,.486,1.01]]
function corrie(b,H,site,x,z,w,d,h,a,col,r,ridge=false){
 const c=cos(a),s=sin(a),hit=ridge||h>.834
 const center=H(x,z),n=ridge?12:w>2.42?8:6
 const phase=r()*6.283
 const slope=H(x+.57*w*c,z-.57*w*s)-H(x-.57*w*c,z+.57*w*s)
 const shear=(slope>0?-1:1)*(.09+.066*r())
 const corner=[]
 for(let j=0;j<n;j++){
  const t=2*PI*j/n+.08*sin(j+phase)
  const f=.74+.199*r()+.11*sin(3*t+phase)
  const u=cos(t)*f,v=sin(t)*f
  const k=.861+.163*sin(t+phase)-.173*v+.176*r()
  corner.push([u,v,k])
 }
 let last,low=center,peak=center
 for(let j=0;j<lips.length;j++){
  if(!ridge&&w<2.76&&(j===2||j===3||j===5))continue
  const [t,f,k]=lips[j],row=[]
  for(const [u,v,m] of corner){
   const U=w*(u*f+t*shear+.027*sin(m*7+t)),V=d*(v*f-.046*t)
   const X=x+c*U+s*V,Z=z-s*U+c*V
   const base=H(X,Z)
   let y=j===0?base-.176-.21*h:base+h*t*m
   if(ridge)y-=j===0?1.68:0
   low=min(low,base);peak=max(peak,y)
   const carried=site.id===10&&j===6&&v<.12
   row.push(b.pt(X,y,Z,carried?0xc9dae4:j===3?0x323c43:col,k*(.81+.248*m)))
  }
  if(last)b.band(last,row)
  last=row
 }
 const X=x+w*c*shear,Z=z-w*s*shear
 const Y=H(X,Z)+h*1.017
 const cap=b.pt(X,Y,Z,site.id===10?0xd5e0e2:col,1.092)
 for(let i=0;i<n;i++)b.idx.push(last[(i+1)%n],last[i],cap)
 if(hit){
  // Two shortened beds follow the exposed rock, sunk into its parent
  // face. Only upper reaches of the mountains carry large overhangs.
  const k=min(peak,Y)
  parcel(site.x+x,site.z+z,w*1.451,d*1.317,low-.373,k-.31*h,-a)
  parcel(site.x+X,site.z+Z,w*.973,d*.791,k-.31*h,max(peak,Y),-a)
 }
}
const north=[
 [-147,-114,34,13,15],[-121,-126,28,21,20],[-93,-129,26,18,11],[-48,-149,42,16,21],
 [-22,-127,31,15,17],[16,-144,39,22,25],[57,-129,32,16,12],[96,-141,47,23,23],
 [137,-89,34,16,14],[136,-55,36,18,19],[127,18,28,12,15],[149,34,31,21,24],
 [-153,4,29,17,23],[-132,-26,29,14,17],[-156,39,42,24,21],[-155,78,21,17,12]
]
const passLips=[
 [-95,62,28,19,21],[-79,90,36,14,24],[-46,111,23,19,17],[-19,133,41,21,27],
 [5,153,33,17,19],[34,181,37,19,24],[58,196,29,18,14],
 [133,-12,25,18,22],[154,-36,28,16,22],[127,21,17,14,15],[145,54,29,17,21],
 [-122,-2,24,15,12],[-129,-28,26,17,17],[-149,31,31,13,22],
 [41,-181,21,17,16],[111,-151,26,17,12]
]
// West-facing broken spurs above the thaw creek. All offsets are
// surveyed from the west works, beyond the train and road envelopes.
// Use the same low/upper contacts and snow-bearing facets as the col.
export function westSpurs130(b,H){
 const rng=random(130052)
 for(const [x,z,w,d,h,a] of [
  [60,63,9.3,5.4,3.2,.55],[56,60,6.9,3.8,5.3,.47],
  [55,54,7.6,3.7,3.3,.66],[63,57,5.1,3.8,2.3,.56],
  [60,51,5.4,2.9,2.1,.46],[47,68,10.1,5.2,4.3,.26],
  [50,64,6.9,4.7,4.9,.79],[42,53,6.2,3.4,2.8,.63],
  [69,68,6.6,3.6,3.4,.28],[68,61,3.4,2.4,1.4,.46],
  [93,-37,7,3.84,3.65,.24],[110,-39,12.8,6.5,5,.37],
  [115,-34,6.7,3.6,2.27,.37],[99,-33,6.8,3.14,3.2,.45]
 ])corrie(b,H,west,x,z,w,d,h,a,0x77797b,rng,true)
}
export function summit52(b,H,id){
 const site=id===2?mine:pass,r=random(site.id*7516+811)
 for(const [x,z,w,d,h] of site.id===2?north:passLips){
  const angle=atan2(H(x+3,z)-H(x-3,z),H(x,z+3)-H(x,z-3))
  for(const i of [0,-1,1]){
   const c=cos(angle),s=sin(angle),v=i===0?0:d*(-.713-.311*r())
   const u=w*i*(.364+.349*r()),a=angle+.22*(r()-.5)
   corrie(b,H,site,x+u*c+v*s,z-u*s+v*c,w*(i?.41+.28*r():1),d*(i?.622:1),h*(i?.373+.361*r():1),a,i===0?0x77797b:0x615f61,r,true)
  }
 }
}
// Convert the original rockfall sample to a single bounded mesh. Suppress
// old second rocks meant to serve as snow hats. Real snow follows the face.
export function slide52(id,root,H,rock,small,scatter){
 const r=random(21918+id),m=batch(),site=id===2?mine:pass
 for(const [,x,,z,w,h,d,col,a] of [...rock,...small]){
  if(col===0xe7eaf1)continue
  if(id===10&&snowLane(x,z)<14.129+w)continue
  if(id===2&&abs(x)<69)continue
  const size=min(w*.756,d*1.076)
  if(size<.42||collision(site.x+x,H(x,z)-.141,site.z+z,1.13*max(size,d*.522),min(3,h)+1,{foot:true}))continue
  corrie(m,H,site,x,z,size,d*.522,min(h*.527,1.693),a+.077*cos(x),col,r)
 }
 const o=m.attach(root,schist52(),'風口・碎層坡積')
 rock.length=0;small.length=0
 if(id===10)delete scatter.snow
 return o
}
