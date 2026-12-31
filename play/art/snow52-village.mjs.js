// Solid street fronts, 1:1 m. Each window has a sill, two recessed
// reveals, inner panes and exterior mullions. Snow spans complete slopes;
// roof, siding and apron share the measured floor and house orientation.
import * as T from '../vendor/three.module.min.js'
import {height} from '../atlas.mjs.js'
import {batch,random,shade} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {snowPlots52,porchBays52} from './snow52-plots.mjs.js'
import {highEaves52} from './snow52-eaves.mjs.js'
import {forecourt52} from './snow52-forecourt.mjs.js'
const {sin,cos,abs,min,max,hypot}=Math
const frame=0x412f29,iron=0x343c40,oak=0x755038,chestnut=0x81593d,light=0xe5ce9b
const slate=0x475253,ice=0xcedce3,lantern=0xeeb864
const paint=[0xbb815a,0x98543b,0xb28966,0x93402d,0x604731]
const shutters=[0x355057,0x704432,0x445654,0x305756,0x9b3925]
// The dark setback and upper reflected pane stay visible after the small
// glazing bars have culled. A lit room can be seen behind one shutter.
function window52({house:q,solid:b,glass,detail:k,roof,P,block,r},u,v,h,W,D,s,lit){
 const cap=shutters[q.variant],mullion=q.coal?0x56392c:0xe6d5b3
 const w=W*.5,d=D*.5
 const panel=(m,a,y,z,w,t,f,c)=>block(m,u+a,h+y,v+z*s,w,t,f,c)
 const c=lit?(q.coal?0xc58953:0xffc477):q.coal?0x344854:0x355066
 panel(b,0,0,.012,W+.112,D+.073,.084,0x2b2223)
 // The other five faces are fully buried in the rebate.
 const plane=v+.067*s
 glass.quad(P(u-s*w,h-d,plane),P(u+s*w,h-d,plane),P(u+s*w,h+d,plane),P(u-s*w,h+d,plane),c)
 const upper=lit?0xd68f44:0x688599
 // A cold upper reflection, denser shade at the sill.
 k.quad(P(u-w,h+.19*D,v+.073*s),P(u+w,h+.061*D,v+.073*s),P(u+w,h+d,v+.073*s),P(u-w,h+d,v+.073*s),upper)
 for(let j of [-1,1]){
  panel(b,j*(w+.097),0,.112,.172,D+.333,.281,frame)
  panel(k,j*(w+.013),0,.249,.079,D+.104,.079,mullion)
  panel(k,0,j*d,.237,W+.091,.072,.098,mullion)
 }
 panel(b,0,-d-.117,.223,W+.621,.203,.497,frame)
 panel(b,0,d+.117,.136,W+.367,.181,.364,frame)
 panel(k,0,.097,.193,W,.076,.084,mullion)
 panel(k,0,0,.207,.084,D,.089,mullion)
 if(W>1.87)for(const a of [-1,1])panel(k,.23*W*a,0,.202,.068,D,.071,mullion)
 if(s<0)return
 if(!q.coal||h>4.24&&r()<.441)for(const j of [-1,1]){
  const a=j*(w+.437),t=r()>.717?.553:.399
  panel(k,a,0,.139,t,D+.287,.159,cap)
  for(let f of [-1,1])panel(k,a,f*d*.651,.238,t+.031,.101,.079,0x322f32)
 }
 if(h>4&&!q.coal||h>4&&r()<.466)panel(roof,0,-d+.014,.294,W+.479,.082,.397,ice)
}
function facade(ctx){
 const {house:q,P,block,detail,glass,solid,ground,r,wood}=ctx
 const {w,d,eave,y,x,z,half,face,sign,coal,variant,foot}=q
 const base=foot-y-.096
 block(solid,0,.5*base,0,w+.27,-base+.259,d+.27,0x716e65)
 block(solid,0,.5*eave,0,w,eave,d,wood)
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const y0=j*(coal?3.6:3.784)
   const band=coal?0xa79072:j?0x794d37:0x684431
   const H=j?eave-y0:coal?3.61:3.79
   const layer=(u,h,z,w,d,l,c)=>block(solid,u,h,z,w,d,l,c)
   const colour=j||coal?wood:0x94705a
   // Cladding boards lap above the drip sill. Upper storey is set
   // slightly ahead of the base; lower masonry darkens towards the snow.
   for(let i=0;i<12;i++){
    const hi=y0+i*H/12,bot=face*s,top=bot+.053*s
    const col=shade(colour,.804+.229*r()+.071*sin(i*.483+z))
    solid.quad(P(-half,hi,top),P(half,hi,top),P(half,hi+H/12+.023,bot),P(-half,hi+H/12+.023,bot),col)
   }
   layer(0,y0+.12,s*(face+.036),w+.114,.249,.215,band)
   const n=coal?4:5,stride=w/n
   for(let bay=0;bay<n;bay++){
    const u=(bay+.5-n*.5)*stride
    if(!j&&bay===Math.floor(n*.5)){
     // A solid door. These are homes on the street, not a second lift.
     block(solid,u,1.437,s*(face+.09),1.835,2.877,.261,frame)
     for(const k of [-1,1]){
      block(detail,u+k*.393,1.411,s*(face+.243),.757,2.646,.079,shutters[variant])
      block(glass,u+.389*k,1.946,s*(face+.296),.546,.876,.068,0x825534)
     }
     if(!coal&&s>0){
      // Recessed glass, fitted rails, sill and hardware within the
      // existing door. It stays a closed home, with no boarding sign.
      for(const k of [-1,1]){
       const U=u+.393*k
       for(const side of [-1,1]){
        block(detail,U+.299*side,1.946,face+.324,.061,.977,.077,frame)
        block(detail,U+.292*side,.811,face+.298,.069,1.063,.061,frame)
       }
       for(const h of [1.489,2.404])block(detail,U,h,face+.333,.651,.074,.091,frame)
       for(const h of [.287,1.321])block(detail,U,h,face+.303,.607,.084,.071,frame)
       block(detail,U,1.97,face+.346,.036,.866,.036,oak)
       block(detail,U,2.036,face+.347,.557,.039,.038,oak)
       block(detail,U,.81,face+.281,.478,.914,.031,shade(shutters[variant],.71))
       block(detail,U,.216,face+.317,.702,.112,.064,iron)
      }
      block(detail,u,.048,face+.197,1.917,.119,.418,oak)
      block(detail,u,-.092,face+.196,2.029,.174,.404,0x766c63)
      block(detail,u+.151,1.162,face+.319,.114,.283,.052,iron)
      detail.beam(P(u+.151,1.211,face+.326),P(u+.151,1.211,face+.415),.044,0xc09654,8)
      detail.beam(P(u+.151,1.211,face+.415),P(u+.341,1.211,face+.415),.029,0xb79053,8)
     }else block(detail,u+.105,1.234,s*(face+.397),.129,.119,.214,0xb79053)
    }else{
     const lit=r()<(j?.441:.588)
     window52(ctx,u,s*(face+.047),y0+(coal?1.86:1.938),coal?variant===0?1.67:2.034:1.473,coal?1.418:1.629,s,lit)
    }
   }
  }
  layerEnds(s)
  for(const k of [-1,1]){
   block(solid,k*(half-.087),eave*.488,s*(face+.041),.312,eave,.311,frame)
   if(s<0)continue
   const u=k*(half+.148)
   for(const l of [-1,1]){
    const a=face*.472*l
    const h0=(k===1?.941:.721)+1.051
    for(let i=0;i<2;i++){
     const h=h0+i*3.581
     block(glass,u-.099*k,h,a,.096,1.533,1.731,i&&l===1?0x855a3a:0x3b4a50)
     block(detail,u,h,a,.073,1.683,.094,light)
     block(detail,u,h,a,.083,.102,1.781,light)
     block(detail,u,h-.791,a,.343,.132,2.057,frame)
    }
   }
  }
 }
 function layerEnds(k){
  const u=half*k
  for(let s of [-1,1]){
   solid.beam(P(u,3.576,s*face),P(u,3.576,0),.156,frame,5)
   detail.beam(P(u+.127*k,.14,s*face),P(u+.127*k,3.61,s*(face-1.894)),.121,frame,4)
  }
 }
}
// Consecutive rows sit in the valleys between logs below. Every sixth of a
// turn is a bearing point. Only the bark between contacts varies in radius.
function round52({detail:b,P,house:{face}},u,h,end,radius,seed){
 const butt=[],rim=[],sap=[],heart=[],phase=seed*6.2831853
 const bark=seed<.36?0x60402c:seed<.67?0x523426:0x452c20
 const grain=seed<.45?0xe3ba82:0xcd985e
 const Q=(dx,dy,d)=>P(u+radius*dx,h+radius*dy,d)
 const pith=b.pt(...Q(.107*sin(phase),.103*cos(phase),end+.007),0x9e603c,.87)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,c=cos(a),s=sin(a)
  const r=i%2&&i!==9?.949+.044*sin(5*a+phase):1
  const F=.892+.169*sin(4*a+phase)
  const k=.808+.044*cos(3*a+phase)
  butt.push(b.pt(...Q(c*r,s*r,face+.432),bark,.71*F))
  rim.push(b.pt(...Q(c*r,s*r,end-.009),bark,F))
  sap.push(b.pt(...Q(c*k,s*k,end),grain,1.088+.076*cos(phase+2*a)))
  heart.push(b.pt(...Q(.45*c+.061*sin(phase),.456*s+.054*cos(phase),end+.006),grain,.613+F*.135))
 }
 b.band(rim,butt);b.band(sap,rim);b.band(heart,sap)
 for(let i=0;i<12;i++)b.idx.push(pith,heart[i],heart[(i+1)%12])
 for(let i=1;i<11;i++)b.idx.push(butt[0],butt[i+1],butt[i])
 if(seed>.41){
  const c=cos(phase),s=sin(phase)
  b.idx.push(b.pt(...Q(.79*c+.035*s,.79*s-.035*c,end+.008),frame),
    b.pt(...Q(.79*c-.035*s,.79*s+.035*c,end+.008),frame),
    b.pt(...Q(.24*c,.24*s,end+.009),frame))
 }
}
function stoep(ctx){
 const {house:q,P,block,solid,roof,detail,glass,ground,r}=ctx
 const {half,face,w,y,x,z,sign}=q
 const top=3.919,edge=face+3.024
 const A=(a,t,h=0)=>P(a*(half+.248),top-t*.599+h,face+t*3.024)
 for(const s of [-1,1]){
  const g=a=>A(s,a)
  solid.beam(g(0),g(1),.137,oak,5)
 }
 solid.quad(A(-1,0),A(-1,1),A(1,1),A(1,0),iron)
 let prior
 for(let i=0;i<=26;i++){
  const t=i/13-1,cap=.166+.036*sin(i*.83)+.047*r(),drip=.033+.019*cos(i*2.317)
  const rim=[A(t,.061,cap),A(t,.835,cap+.08),A(t,1+drip,cap),A(t,1+drip,-.043)]
  const pts=rim.map((p,j)=>roof.pt(...p,j===3?0x93aebd:ice,.871+r()*.178))
  if(prior)roof.band(prior,pts,false)
  prior=pts
 }
 block(solid,0,top-.609,edge,w+.713,.292,.284,frame)
 const hand=half-.456
 for(const i of porchBays52){
  const u=i*hand*.5,v=face+2.547
  const [X,,Z]=P(u,0,v),base=ground(X,Z)-y-.281
  block(solid,u,(3.428+base)*.5,v,.278,3.428-base,.271,frame)
  block(solid,u,base+.541,v,.434,1.191,.427,0x68675f)
  for(const s of [-1,1]){
   if(abs(i+s)>2)continue
   solid.beam(P(u,2.527,v),P(u+s*.791,3.248,v),.113,oak,5)
   detail.beam(P(u,2.932,v),P(u+s*.464,3.31,v),.078,light,5)
  }
  detail.beam(P(u,2.48,v),P(u,3.674,face+.316),.107,frame,5)
  for(const d of [1,2,3])block(detail,u,3.246,.81*d+face,.229,.219,.817,oak)
 }
 // Split rounds with pale end grain stacked under cover alongside the
 // two open bays. They taper at the top, as the winter stock is used.
 for(const s of [-1,1]){
  const f=5.516*s
  const [a,,d]=P(f,0,face+.88),low=ground(a,d)-y+.036
  block(solid,f,low+.091,face+.937,3.426,.211,1.053,chestnut)
  for(let k=0;k<5;k++){
   for(let j=0;j<10-k;j++){
    const rad=.143,u=f+(2*j+k-9)*rad,h=low+.1965+rad*(1+k*Math.sqrt(3))
    const seed=r(),end=face+1.309+.133*r()
    round52(ctx,u,h,end,rad,seed)
   }
  }
 }
 // A warm hanging lantern is visible through the snow cut from the
 // first stop. It is not a map marker or a second interaction target.
 for(let u of [-1.65,1.65]){
  const v=edge-.168
  detail.beam(P(u,3.267,v),P(u,2.94,v),.043,iron,4)
  block(solid,u,2.964,v,.548,.121,.523,iron)
  block(glass,u,2.659,v,.416,.512,.432,lantern)
  block(solid,u,2.361,v,.496,.098,.483,iron)
  for(const i of [-1,1])for(const j of [-1,1])block(detail,u+.214*i,2.639,v+.219*j,.039,.61,.039,iron)
 }
 for(const s of [-1,1]){
  const u=s*(half-.148),v=face+.283
  solid.beam(P(u,-.293,v),P(u,7.214,v),.114,slate,7)
  solid.beam(P(u,7.196,v),P(u,7.411,face+1),.126,slate,7)
 }
}
export function snowVillage52(g,site){
 const mine=site.id===2,tag=mine?'礦城・':'山站・',layers=[]
 const ground=(x,z)=>height(x+site.x,z+site.z)
 const solid=batch(),roof=batch(),detail=batch(),glass=batch()
 const r=random(mine?387112:455613)
 for(const q of snowPlots52(site,ground)){
  const P=(u,h,v)=>[q.x-v*q.sign,q.y+h,q.z+u*q.sign]
  const block=(b,u,h,v,w,a,k,col)=>b.box(...P(u,h,v),k,a,w,col)
  const ctx={house:q,P,block,solid,glass,roof,detail,r,ground,wood:paint[q.variant]}
  facade(ctx);highEaves52(ctx)
  if(!q.coal)stoep(ctx)
 }
 forecourt52({ground,solid,glass,roof,detail,r,site})
 const material=()=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const layer=(b,mat,name,range,casts)=>{
  const m=b.attach(g,mat,tag+name,casts)
  m.receiveShadow=!!mat.isMeshLambertMaterial
  layers.push({m,range,casts})
 }
 layer(solid,finishSurface(material(),'town'),'老屋街牆與簷架',668,true)
 layer(roof,material(),'背風積雪與翻簷',565,true)
 layer(detail,finishSurface(material(),'town'),'木格窗與細作',147,false)
 const panes=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 layer(glass,panes,'霜窗與晚燈',419,false)
 return p=>{
  if(!p)return
  const d=hypot(p.x-site.x,p.z-site.z,p.y-site.y)
  for(const {m,range,casts} of layers){
   m.visible=d<range
   if(casts)m.castShadow=d<105
  }
  if(d<419)panes.color.setScalar(.541+.414*daylight.night+.217*daylight.dusk)
 }
}
