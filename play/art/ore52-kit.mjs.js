// Mining villages share their building methods, not stamped terrain.
// All coordinates are relative to the district pin, with absolute Y.
import * as T from '../vendor/three.module.min.js'
import {height,parcel,block} from '../atlas.mjs.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {schist52,jointedCut52,faultRibs52} from './ore52-faults.mjs.js'
import {westSpurs130} from './snow52-relief.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {cos,sin,abs,atan2,hypot,max,min,ceil,floor,PI}=Math
export const oak=0x735239,iron=0x3c4042,ash=0x383737,tin=0x6d8182,brass=0xbc8942,tar=0x302725,clay=0xad5633
export function yard(root,site,label){
 const {x:X,z:Z}=site,r=random(142135+site.id*37),pick=a=>a[floor(a.length*r())]
 const stone=batch(),wood=batch(),works=batch(),ore=batch(),green=batch(),snowDust=batch(),trim=batch(),lit=batch()
 const ground=(x,z)=>height(X+x,Z+z)
 const box=(x,z,w,d,b,t,yaw=0)=>parcel(X+x,Z+z,w,d,b,t,-yaw)
 const post=(x,z,r,b,t)=>block(X+x,Z+z,r,b,t)
 const layers=[],faults=site.id===2||site.id===20?batch():null
 function layer(group,finish,name,range,cast=false){
  if(!group.idx.length)return
  const paint=finish==='schist'?schist52():finish==='frost'?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):finish?finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),finish):new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const mesh=group.attach(root,paint,label+'・'+name,cast)
  mesh.receiveShadow=!!finish
  layers.push([mesh,range,cast])
  return mesh
 }
 function finish(){
  if(faults)faultRibs52(faults,site,ground)
  if(site.id===20)westSpurs130(faults,ground)
  if(faults)layer(faults,'schist','沿層風化岩脊',633)
  layer(stone,'rock','斷層與坡積岩',633)
  layer(snowDust,'frost','飛霜與積雪',237)
  layer(wood,'bark','梁架與工作臺',436,true)
  layer(works,'town','作業場',476,true)
  layer(ore,'rock','爐渣與碎礫',106)
  layer(green,'leaf','岸草與灌叢',202)
  layer(trim,'town','近身工具與鉚件',131)
  const panes=layer(lit,null,'油燈與窗格',333)
  return p=>{
   const d=hypot(p.x-X,p.z-Z,p.y-(site.y??89))
   for(const [m,r,cast] of layers){m.visible=d<r;if(cast)m.castShadow=d<111}
   if(panes)panes.material.color.setScalar(.42+.58*daylight.night+.21*daylight.dusk)
  }
 }
 // Angular talus: chipped top, wider broken skirt, an embedded foot.
 // The bottom follows the actual ground under every corner.
 function shard(x,z,w,h,d,a,colour,hit=false){
  const y=ground(x,z),n=hit?8:5,draw=hit?stone:ore,c=cos(a),s=sin(a)
  const tilt=r()*.4-.2,p=r(),q=r()*.5
  const rims=[[],[],[]]
  for(let j=0;j<n;j++){
   const t=(j+.31*r())*tau/n,g=1.12-r()*.29
   const u=cos(t)*w*g,v=sin(t)*d*g,U=c*u+s*v,V=-s*u+c*v
   const H=ground(x+U,z+V)
   const top=y+h*(.71+q*.24+tilt*cos(t)+.13*r())
   rims[0].push(draw.pt(x+U*.93,min(y,H)-min(h*.5+.05,.73),z+V*.93,colour,.47))
   rims[1].push(draw.pt(x+U,y+h*(.31+.23*p+.13*sin(t)),z+V,colour,.67+.223*r()))
   rims[2].push(draw.pt(x+U*.69+tilt*w,top,z+V*.61,colour,.97+.21*r()))
  }
  const center=draw.pt(x,y+h,z,colour,1.06)
  for(let k=1;k<3;k++)draw.band(rims[k-1],rims[k])
  draw.band(rims[2],rims[2].map(()=>center))
  if(hit)box(x,z,w*1.54,d*1.54,y-.84,y+h,a)
 }
 // A sequence of contiguous broken beds cutting into the local slope.
 // a,b define the foot and n points uphill. Each rib meets the surveyed
 // terrain at the toe, the return and its two side breaks.
 function shelf(a,b,n,depth,extra,count,wet=false,snow=false){
  if(faults)return jointedCut52(faults,site,ground,box,r,a,b,n,depth,extra,count)
  const dx=b[0]-a[0],dz=b[1]-a[1],span=hypot(dx,dz),yaw=-atan2(dz,dx)
  const nx=n[0],nz=n[1],norm=hypot(nx,nz),sx=nx/norm,sz=nz/norm
  const layers=wet?[0x635443,0x9e805c,0x756545,0xa88758,0x745942,0x655645]:[0x545361,0x8e7e69,0x7b7773,0x584e49,0x958578,0x736a62]
  const c=ceil(span/(wet?7.1:6.3)),bearing=r()*tau
  const pt=(u,d)=>[a[0]+dx*u+sx*d,a[1]+dz*u+sz*d]
  const base=(u,d)=>ground(...pt(u,d))
  // Joint intervals deliberately vary in width. Neighbours overlap in
  // depth, with a dark contact face where a bed is recessed.
  let low=0
  for(let j=0;j<c;j++){
   const high=j===c-1?1:(j+1+.43*(r()-.5))/c
   const W=span*(high-low),strike=(low+high)*.5
   const dist=depth*(.78+r()*.26),foot=.31*dist*r(),lean=.14+.31*r()
   const pit=base(strike,foot),rim=base(strike,dist)
   const crown=max(pit+extra*.47,rim)+extra*(.62+r()*.52)
   const [mx,mz]=pt(strike,foot+dist*.29)
   box(mx,mz,W+.12,.61*dist,min(pit,rim)-1.47,crown,yaw)
   const flank=[]
   for(let k=0;k<=4;k++){
    const u=low+(high-low)*k*.25
    const toe=foot-.061*dist+.128*dist*sin(4.1*j+.871*k)
    const fore=base(u,toe),back=base(u,dist)
    flank.push({u,fore,back,toe,top:.67*crown+.33*max(fore+1,back+extra)})
   }
   let row
   const coat=(t,offset,mul,tone,cap=false)=>{
    const next=[]
    for(let k=0;k<flank.length;k++){
     const {u,fore,toe,top,back}=flank[k]
     const gap=t<0?.183:0
     const d=cap?dist*(1.015+(.12*r())):toe+dist*(t*lean+offset)+.032*dist*sin(k*2.17+j+4.21*t)
     const u0=u+(W/span)*(.039*sin(4.73*t+j)+.013*sin(k*4.52+t*1.76))
     const [x,z]=pt(u0,d)
     const y=cap?ground(x,z)-1.19:t<0?min(fore,ground(x,z))-1.71:fore+(top-fore)*t+.137*sin(5.761*k+3.16*t)+.338*sin(33.71*u+bearing)
     next.push([x,y-gap,z])
    }
    if(row){
     for(let k=1;k<next.length;k++)stone.quad(row[k-1],row[k],next[k],next[k-1],tone,mul*(.916+.16*r()))
     for(const k of [0,4]){
      const [xx,zz]=pt(flank[k].u,dist*1.081)
      const ankle=min(base(flank[k].u,dist),flank[k].fore)-1.472
      stone.quad(row[k],next[k],[xx,next[k][1],zz],[xx,max(ankle,row[k][1]),zz],tone,mul*.76)
     }
    }
    row=next
   }
   coat(-.08,.01,.7,layers[0])
   for(let k=0;k<count;k++){
    const t=(k+1)/count,w=.046+.043*r(),col=layers[(k+floor(bearing))%layers.length]
    coat(t-.174/count,-w,.75+.241*r(),col)
    coat(t-.077/count,-w*.86,.642,k===0&&wet?0x4e5139:layers[0])
    coat(t,.04,1.16,snow&&k+1===count?0xd0d9da:layers[(k+2)%layers.length])
   }
   coat(1.017,.28,1.127,snow?0xe2eaed:wet?0x7a773f:layers[2])
   coat(1,.56,.94,wet?0x6e7838:layers[2],true)
   low=high
  }
 }
 function pile(x,z,radius,rise,quantity,colors,rot=0){
  for(let i=0;i<quantity;i++){
   const a=r()*tau,v=radius*r()**.61,d=.083+.44*rise*r()**1.5
   shard(x+v*cos(a),z+v*sin(a),d,d*(.44+.75*r()),d*(.42+.58*r()),rot+.71*r(),pick(colors),d>.619)
  }
 }
 // Low apron stones and wheel-crushed ore share the graded face, with no
 // two-dimensional decals under the feet of the traveller.
 function crumbs(path,clear,range,palette,rate=3){
  for(let k=1;k<path.length;k++){
   const [x,z]=path[k-1],[u,v]=path[k],dx=u-x,dz=v-z,L=hypot(dx,dz)
   for(let j=0;j<L*rate;j++){
    const t=r(),w=(j%2?-1:1)*(clear+range*r()**2),D=.036+.145*r()**2
    shard(x+dx*t+w*dz/L,z+dz*t-w*dx/L,D,.64*D,D*(.5+.47*r()),r()*tau,pick(palette))
   }
  }
 }
 function lamp(x,y,z,size=.82){
  works.beam([x,y+.147*size,z],[x,y+.22*size,z],.233*size,iron,8,.061*size)
  lit.beam([x,y-.161*size,z],[x,y+.149*size,z],.151*size,0xffc26b,8)
  works.beam([x,y-.187*size,z],[x,y-.15*size,z],.174*size,ash,8)
  for(let s of [-1,1])works.box(x+s*.145*size,y,z,.021*size,.321*size,.027*size,ash)
 }
 return {X,Z,ground,r,pick,box,post,stone,wood,works,lit,ore,green,snowDust,trim,shelf,shard,pile,crumbs,lamp,finish}
}
