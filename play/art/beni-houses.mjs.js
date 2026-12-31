// Timber and lime dwellings of the dye valley. The old pair of street
// façades used one circular blocker each. A house now has a measured
// footing and a closed volume separate from the open eave.
import * as T from '../vendor/three.module.min.js'
import {X,Z,H,farmsteads} from './beni-plan.mjs.js'
import {block,parcel,height} from '../atlas.mjs.js'
import {batch,random,shade} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,min,max,floor,ceil}=Math
const beam=0x58402b,cedar=0x774c2e,groove=0x44362c,plaster=0xe4d4ad,tile=0x423831
const cut=[0x645647,0x947962,0x7a6d61,0x5f5a50,0x746559]
const g=(x,z)=>height(X+x,Z+z)-H
export function farmRow(parent){
 const root=new T.Group(),wall=batch(),stone=batch(),roofs=batch(),trim=batch(),frames=batch(),glass=batch()
 const r=random(238515),pick=a=>a[floor(a.length*r())]
 root.name='紅花・谷倉和染坊';parent.add(root)
 for(let i=0;i<farmsteads.length;i++){
  const [x,z,W,D,rise,A,tint,tall]=farmsteads[i]
  const w=W*.5,d=D*.5,c=cos(A),s=sin(A)
  const P=(u,h,v)=>[x+c*u+s*v,h,z-s*u+c*v]
  const ground=(u,v)=>{const [a,,b]=P(u,0,v);return g(a,b)}
  const store=i===5||i===4,roof=(tall?6.15:store?3.12:3.661)
  let low=Infinity,high=-Infinity
  for(let u=-5;u<=5;u++)for(let v of [-1,1]){
   const k=ground(w*u/5,v*d);high=max(high,k);low=min(low,k)
  }
  const foot=high+.197
  const Q=(u,h,v)=>P(u,h+foot,v)
  const box=(b,u,h,v,width,dy,depth,col)=>b.box(...Q(u,h,v),width,dy,depth,col,A)
  const pole=(u,v,width,y0,y1,col)=>{
   const [a,,b]=Q(u,0,v)
   box(frames,u,(y0+y1)*.5,v,width,y1-y0,width,col)
   block(X+a,Z+b,width*.684,H+foot+y0,H+foot+y1)
  }
  const h0=low-foot-.37
  box(stone,0,h0*.5,0,W+.145,-h0,D+.137,0x514942)
  // Retaining courses stop where the slope meets the house instead of
  // starting another identical base above the earth.
  for(const side of [-1,1])for(let axis of [0,1]){
   const width=axis?D:W,depth=axis?W:D
   for(let j=0;j<ceil(-h0/.313);j++){
    const y=-j*.313-.146
    for(let t=0;t<ceil(width/.895);t++){
     const span=width/ceil(width/.895),f=-.5*width+span*(t+.5),k=side*(.5*depth+.088)
     const u=axis?k:f,v=axis?f:k
     if(ground(u,v)>foot+y+.194)continue
     box(stone,u,y,v,axis?.17:span-.023,.289,axis?span-.023:.17,pick(cut))
    }
   }
  }
  box(wall,0,roof*.5,0,W,roof,D,i===3?0xb39b73:plaster)
  parcel(X+x,Z+z,W+.219,D+.203,H+low-.71,H+foot+roof+rise+.298,-A)
  box(frames,0,.132,0,W+.42,.271,D+.39,beam)
  box(frames,0,roof-.129,0,W+.59,.277,D+.57,beam)
  if(tall)box(frames,0,3.009,0,W+.22,.24,D+.26,cedar)
  for(const side of [-1,1]){
   const line=side*(d+.091),n=max(3,floor(W/2.32)),cell=W/n
   const col=side>0?0x725539:0x534232
   for(let j=0;j<=n;j++)box(frames,-w+j*cell,roof*.501,line,.153,roof,.176,col)
   for(let j=0;j<n;j++)for(let l=0;l<=tall;l++){
    const u=-w+(j+.5)*cell,v=line+.036*side,level=l*3.004
    const door=side>0&&!l&&j===floor((n-1)*.5)
    const dark=side<0&&r()<.4||i===2&&j%3===0
    const y=level+(door?.215:dark?.32:.711),h=level+(door?2.52:dark?2.72:2.31)
    const front=v+.047*side,L=cell*.984,mid=(h+y)*.5
    box(frames,u,mid,v,L,h-y,.071,groove)
    // Sliding timber doors and fixed transoms in recessed bays.
    if(dark){
     for(let k=0;k<8;k++)box(trim,u+(k-3.5)*L*.125,mid,front,L*.12,h-y-.037,.076,pick([0x6f5137,0x735338,0x70583e]))
    }else{
     for(let k of [-1,1]){
      const e=u+.238*k*L
      box(glass,e,mid,front,L*.451,h-y-.162,.039,door?0x958163:pick([0x718889,0x637675,0x78684d,0x657d7e]))
      for(let p=0;p<=4;p++)box(trim,e+(p-2)*L*.108,mid,front+.03*side,.027,h-y-.12,.033,beam)
      for(let p=1;p<=3;p++)box(trim,e,y+p*(h-y)/4,front+.035*side,.44*L,.034,.032,cedar)
      if(door)box(trim,e,.571,front+.05*side,L*.452,.653,.074,cedar)
     }
    }
    box(trim,u,y,front,L,.1,.271,col)
    box(frames,u,h,front,L,.138,.211,col)
    if(door){
     const nZ=front+.18
     const steps=ceil((foot-ground(u,nZ)+.156)/.21)
     for(let f=0;f<steps;f++){
      const y=.157-f*.201
      box(stone,u,(y+h0)*.5,nZ+f*.343,cell+.29,y-h0,.351,pick(cut))
     }
    }
    if(l===0)for(let h of [.293,.49])box(trim,u,h,front-.092*side,L,.173,.13,col)
   }
   const x0=side*(w+.099)
   for(let j=0;j<5;j++)box(frames,x0,roof*.5,d*(j*.5-1),.135,roof,.144,col)
   for(let k=0;k<3;k++)box(frames,x0,(k+.47)*.219,0,.121,.21,D+.034,col)
   box(frames,x0,roof-.432,0,.24,.194,D+.191,col)
   for(const a of [-1,1]){
    const v=a*d*.366
    box(glass,x0,1.624,v,.111,1.15,1.472,0x5d7373)
    for(let k=-3;k<=3;k++)box(trim,x0+.088*side,1.624,v+k*.232,.052,1.241,.056,col)
    for(let k of [-1,1])box(trim,x0+.096*side,1.624+k*.58,v,.193,.145,1.613,col)
   }
  }
  // Supported eaves. Hip returns rise into a vented gable; the two dye
  // stores have short ridges, whereas the family house has a deep brow.
  const hip=store?.34:i===1?2.67:1.89,run=d+1.052,W0=w+.83
  const E=(f,y,k,dy=0)=>Q(f*(W0-hip*y),roof-.144+rise*(.85*y+.15*y*y)+dy,k*(1-y)*run)
  for(const sign of [-1,1]){
   for(let j=0;j<9;j++){
    const t=j/9,p=(j+1)/9
    roofs.quad(E(-1,t,sign),E(1,t,sign),E(1,p,sign),E(-1,p,sign),shade(tint,.81+.16*r()))
    roofs.quad(E(-1,t,sign,-.162),E(-1,p,sign,-.162),E(1,p,sign,-.162),E(1,t,sign,-.162),groove)
    for(const k of [-1,1])trim.beam(E(k,t,sign,.06),E(k,p,sign,.06),.096,tile,7)
    roofs.quad(E(-1,t,sign),E(-1,t,sign,.036),E(1,t,sign,.036),E(1,t,sign),shade(tint,.71))
   }
   const n=ceil(W0*2/.273)
   for(let i=1;i<n;i++){
    const k=2*i/n-1
    for(let j=0;j<3;j++)trim.beam(E(k,j/3,sign,.013),E(k,(j+1)/3,sign,.013),.047,shade(tint,.81+.47*r()),5)
    if(i%3===1)trim.beam(E(k,0,sign,-.174),E(k,.29,sign,-.17),.091,beam,6)
   }
   frames.beam(E(-1,0,sign,-.142),E(1,0,sign,-.142),.153,groove,7)
   for(let j=0;j<9;j++){
    const f=j/9,k=(j+1)/9
    const g=(t,y)=>E(sign,y,t,-.05)
    roofs.quad(g(-1,f),g(1,f),g(1,k),g(-1,k),shade(tint,.83+.12*r()))
   }
   if(!store)for(let i=-3;i<=3;i++){
    const A=E(sign,.414,i*.147)
    trim.beam(A,E(sign,.685,.22*i),.126,groove,6)
   }
  }
  frames.beam(E(-1,1,1,.02),E(1,1,1,.02),.219,groove,10)
  for(const k of [-1,1])trim.beam(E(k,1,1,-.091),E(k*1.021,1,1,.179),.249,tile,9,.142)
  if(i===0||i===1||i===3){
   const top=tall?2.933:2.681,edge=d+1.933
   for(let k of [-1,-.5,.5,1]){
    const u=k*(w-.51)
    pole(u,edge,.153,ground(u,edge)-foot-.245,top,beam)
    trim.beam(Q(u,top-.46,edge),Q(u,top+.11,edge-.649),.079,beam,7)
   }
   for(let j=0;j<16;j++){
    const a=-w-.281+j*(W+.562)/16,b=a+(W+.562)/16
    roofs.quad(Q(a,top+.307,d),Q(b,top+.307,d),Q(b,top-.012,edge+.341),Q(a,top-.012,edge+.341),j%2?0x605748:0x645348)
    trim.beam(Q(a,top+.307,d),Q(a,top-.012,edge+.341),.045,beam,6)
   }
   box(frames,0,top-.112,edge,W+.474,.189,.17,beam)
  }
 }
 const mat=k=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),k)
 const sites=wall.attach(root,mat('town'),'紅花農莊・灰泥')
 const roof=roofs.attach(root,mat('rock'),'紅花農莊・瓦脊',true)
 const course=stone.attach(root,mat('rock'),'紅花農莊・石基',true)
 const uprights=frames.attach(root,mat('bark'),'紅花農莊・樑架',true)
 const pane=glass.attach(root,new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.253,emissive:0xf6b966}),'紅花農莊・格窗')
 const small=trim.attach(root,mat('bark'),'紅花農莊・木格與瓦當',true)
 return {origin:root,tick(d){
  root.visible=d<2300
  if(!root.visible)return
  small.visible=d<371;small.castShadow=d<74
  course.castShadow=uprights.castShadow=roof.castShadow=sites.castShadow=d<176
  pane.material.emissiveIntensity=.011+.23*daylight.dusk+.372*daylight.night
 }}
}
