// The keepers' hamlet sits on the lee of the exposed headland. Ridge
// pitches, entries and working eaves follow the two actual public lanes.
import {random,batch,shade} from '../sculpt.mjs.js'
import {terrace52,plots52,course52,keeper52,post52} from './bluffs52-plan.mjs.js'
import {windWalk52,wall52} from './bluffs52-waymarks.mjs.js'
const {sin,cos,abs,max,min,hypot,PI,ceil,floor}=Math
const tar=0x2a3432,beam=0x563829,oak=0x8b603e,iron=0x344849,sill=0xceb794,flint=0x807461,ivory=0xf6e8c9
const paint=[
 [0xd6c9a9,0x9c4734,0x3b665d],[0xeee0be,0x405359,0x984731],
 [0xb28351,0x6b4032,0x244955],[0xd9cba7,0x984d37,0x314e53],[0x975a41,0x474740,0x96a17a]
]
function local(o,x,z,a){
 const c=cos(a),s=sin(a),flat=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
 const H=(u,v)=>o.y(...flat(u,v))
 const pos=(u,v,h=0)=>[x+c*u+s*v,H(u,v)+h,z-s*u+c*v]
 return {c,s,flat,H,pos}
}
function cottage(o,b,t,n,r,[x,z,w,d,a,h,rise,idx,key]){
 const W=w*.5,D=d*.5,{c,s,flat,H}=local(o,x,z,a)
 const [lime,tile,painted]=paint[idx],hip=key==='inn'||key==='watch'||key==='shop'?D*.713:0
 const entry=key==='net'||key==='oil'?-w*.163:key==='attic'?w*.203:0
 const high=max(H(-W,D),H(W,D),H(-W,-D),H(W,-D)),low=min(H(-W,D),H(W,D),H(-W,-D),H(W,-D))
 const floorY=max(H(entry,D)+.29,high-.41),lo=low-floorY-.32
 const P=(u,y,v)=>[x+c*u+s*v,floorY+y,z-s*u+c*v]
 const box=(m,u,y,v,w,h,d,color)=>m.box(...P(u,y,v),w,h,d,color,a)
 const stick=(m,u,v,k,col,sz=5)=>m.beam(P(...u),P(...v),k,col,sz,k,false)
 const parcel=(u,v,w,d,h0,h1)=>o.lot(...flat(u,v),w,d,h0,h1,-a)
 const face=(m,u,y,v,f,w,h,col)=>m.quad(P(u-w*.5,y,v),P(u+w*.5,y,v),P(u+w*.5,y+h,v),P(u-w*.5,y+h,v),col,f)
 box(b,0,(lo+.22)*.5,0,w+.23,.22-lo,d+.23,flint)
 box(b,0,h*.5+.055,0,w,h-.11,d,lime)
 box(t,0,.246,0,w+.26,.133,d+.26,0x9e8d74)
 parcel(0,0,w+.18,d+.18,low-.48,floorY+h)
 o.mark(x,z,W+3.61,D+3.19,.88)
 for(let i=-1;i<=1;i++)o.mark(...flat(W*.89*i,D),3.19,2.47,.521)
 for(let k of [-1,1]){
  box(t,W*k,h*.51,D+.057,.181,h-.17,.14,painted)
  box(t,W*k,h*.51,-D-.057,.181,h-.17,.14,painted)
  // The gable or hipped end closes the actual roof volume.
  if(!hip)b.quad(P(W*k,h-.07,D),P(W*k,h+rise,.012),P(W*k,h+rise,-.012),P(W*k,h-.07,-D),lime)
  if(!hip){
   box(t,(W+.021)*k,h+rise*.287,0,.077,.95,1.19,tar)
   box(t,(W+.051)*k,.356,0,.154,.261,d,painted)
   for(const v of [-D+.16,D-.16])box(t,(W+.054)*k,h*.503,v,.158,h,.154,painted)
   if(key!=='oil'&&key!=='net'){
    for(const v of [-D*.466,D*.466]){
     box(t,(W+.013)*k,1.821,v,.089,1.423,1.256,tar)
     box(t,(W+.055)*k,1.103,v,.243,.122,1.391,sill)
     box(n,(W+.071)*k,1.943,v,.036,1.083,.068,painted)
     box(n,(W+.087)*k,1.864,v,.041,.087,1.197,sill)
    }
   }
   for(let i=0;i<4;i++)box(n,(W+.078)*k,h+rise*.287-.31+.21*i,0,.081,.072,1.29,painted)
  }
 }
 // A windward slate course is narrower than the sheltered tiled eave.
 const roof=h+rise+.176,peak=W-hip+.449
 for(let side of [-1,1]){
  const D0=side*(D+(side>0?.829:.514)),w0=W+.449
  const heightT=t=>roof-t*(rise+.224),widthT=t=>peak+hip*t
  const Q=(u,t,dh=0)=>P(widthT(t)*u,heightT(t)+dh,D0*t)
  b.quad(Q(-1,0),Q(-1,1),Q(1,1),Q(1,0),tile,side>0?.937:.787)
  b.quad(Q(-1,1,-.18),Q(1,1,-.18),Q(1,1),Q(-1,1),beam)
  for(const k of [-1,1]){
   b.quad(Q(k,0),Q(k,1),Q(k,1,-.22),Q(k,0,-.22),painted)
   if(hip&&side>0)b.quad(Q(k,0),Q(k,1),P(w0*k,h-.087,-side*(D+(side<0?.829:.514))),Q(k,0),tile,.915)
   stick(t,[k*peak,roof,0],[w0*k,h-.06,D0],.091,tar)
  }
  for(let i=1;i<=12;i++){
   const u=i/12
   n.quad(Q(-1,u,.021),Q(1,u,.021),Q(1,u-.021,.021),Q(-1,u-.021,.021),tile,i%4?.643:.523)
  }
  for(let i=0;i<=18;i++){
   const v=-1+2*i/18
   n.quad(Q(v,1,.023),Q(v+.0061,1,.023),Q(v+.0061,0,.023),Q(v,0,.023),tile,.731)
  }
  box(t,0,h-.27,D*side+side*.171,w+.46,.29,.419,beam)
  box(t,0,h-.122,D0,w+.967,.131,.189,iron)
  for(const u of [-W+.3,W-.3])stick(n,[u,h-.24,D*side],[u,h-.11,D0],.086,oak)
 }
 b.beam(P(-peak-.13,roof,0),P(peak+.13,roof,0),.14,tile,6)
 // A graduated obstacle under the roof keeps the lee corners flyable.
 for(let i=0;i<4;i++)parcel(0,0,w+.89-2*hip*i/4,(d+1.22)*(1-i/4),floorY+h-.21+i*rise/4,floorY+h+rise*(i+1)/4+.29)
 const chimney=-W*.621,cm=rise*.71
 if(key!=='net'&&key!=='shed'){
  box(b,chimney,h+cm+.56,-1.126,.809,rise+.81,.869,idx===2?flint:0xa4694c)
  const top=h+cm+rise*.5+1
  box(t,chimney,top,-1.126,1.053,.169,1.067,tar)
  box(n,chimney,top-.362,-1.126,.899,.078,.963,sill)
  b.beam(P(chimney,top,-1.126),P(chimney,top+.466,-1.126),.277,iron,7,.229)
  parcel(chimney,-1.126,1.033,1.011,floorY+h+rise*.4,floorY+top+.477)
 }
 if(key==='attic'||key==='inn'){
  for(const u of [-W*.42,W*.42]){
   const top=h+rise*.532
   box(b,u,top-.717,D*.554,2.147,1.61,D*.553,lime)
   box(t,u,top-.613,D*.846,1.353,1.03,.16,tar)
   box(t,u,top+.062,D*.534,2.591,.173,D*.717,iron)
   box(n,u,top-.618,D*.875,.093,1.08,.078,sill)
  }
 }
 const wide=key==='net'||key==='shop'||key==='hall'||key==='shed',door=wide?3.138:1.527
 let steps=max(1,ceil((floorY-H(entry,D+.57))/.206))
 for(let i=0;i<3;i++)steps=max(steps,ceil((floorY-H(entry,D+.317*steps+.44))/.203))
 const reach=.317*steps+.24,riser=(floorY-H(entry,D+.19+reach))/steps
 for(let i=0;i<steps;i++){
  const u=(i+.5)/steps,z0=D+.19+u*reach,h0=H(entry,z0)-floorY-.19,y=-i*riser
  if(y>h0)box(t,entry,(y+h0)*.5,z0,door+.389,y-h0,reach/steps+.035,i%3?sill:flint)
 }
 parcel(entry,D+.13+reach*.5,door+.389,reach,low-.41,floorY+.021)
 box(t,entry,1.398,D+.125,door+.21,2.791,.253,beam)
 box(t,entry,1.23,D+.269,door,2.438,.113,painted)
 box(n,entry,2.59,D+.294,door-.162,.183,.06,tar)
 box(n,entry+(wide?0:door*.312),1.141,D+.349,.078,wide?2.3:.254,.066,sill)
 for(let s of [-1,1])stick(n,[entry+.466*door*s,.18,D+.351],[entry,.847,D+.351],.063,beam)
 if(h>5.47)box(t,0,3.203,D+.082,w,.204,.174,painted)
 const window=(u,y,v,w,side)=>{
  box(t,u,y+.676,v+side*.057,w+ .179,1.59,.117,tar)
  face(n,u,y+.123,v+side*.129,1,w-.124,.481,0x203737)
  face(n,u,y+.692,v+side*.13,.803,w-.124,.59,0x709089)
  box(t,u,y-.104,v+side*.133,w+.314,.139,.293,sill)
  box(n,u,y+.695,v+side*.164,w+.041,.082,.059,ivory)
  box(n,u,y+.682,v+side*.164,.065,1.302,.062,ivory)
  if(side>0){
   for(const k of [-1,1]){
    const off=u+k*(w*.5+.317)
    box(t,off,y+.703,v+.124,.419,1.481,.146,painted)
    for(const j of [.24,1.096])box(n,off,y+j,v+.214,.411,.076,.04,beam)
   }
  }
 }
 const spacing=w/(w>13?5:4)
 for(let u=-W+.51*spacing;u<W-.13;u+=spacing){
  if(abs(u-entry)>door*.5+1.081)window(u,1.016,D,1.235,1)
  if(h>5.47)window(u,3.732,D,1.156,1)
  window(u,.98,-D,1.139,-1)
  if(h>5.47)window(u,3.731,-D,1.083,-1)
 }
 if(wide||key==='inn'){
  const span=min(3.723,W-abs(entry)-.218),L=D+2.57
  t.quad(P(entry-span,3.418,D),P(entry-span,2.813,L),P(entry+span,2.813,L),P(entry+span,3.418,D),painted)
  box(t,entry,2.753,L,span*2+.3,.259,.203,beam)
  for(const k of [-1,1]){
   const q=entry+k*(span-.176),y=H(q,L)-floorY-.193
   box(t,q,(y+2.79)*.5,L,.183,2.79-y,.227,oak)
   stick(n,[q,1.849,L],[q-.66*k,2.62,L],.081,beam)
   parcel(q,L,.196,.224,floorY+y,floorY+2.84)
  }
  parcel(entry,D+1.213,span*2,2.61,floorY+2.67,floorY+3.47)
  if(steps>3){
   for(const k of [-1,1]){
    const u=entry+k*(door*.5+.14),v=D+.229
    for(let i of [0,steps-1])stick(t,[u,-i*riser,v+reach*i/steps],[u,.926-i*riser,v+reach*i/steps],.057,painted)
    stick(t,[u,.926,v],[u,.926-(steps-1)*riser,v+reach*(steps-1)/steps],.075,beam)
   }
  }
  if(key==='net'||key==='shed'){
   // Alternating knots hold the nets under shelter, out of the lane.
   for(let k=0;k<16;k++)for(const dir of [-1,1]){
    const u=entry-span+.517+k*.106
    stick(n,[u,2.631,L-.056],[u+.37*dir,.532+.191*sin(k*.437),L-.064],.014,dir>0?0x546b58:0x9f956d,3)
   }
  }
 }
 // A working frontage. The oil house keeps banded casks off the rain;
 // the store has slatted fish crates, the post house its hanging sign.
 const stores=entry>0?-1:1
 const barrel=(u,v,k)=>{
  const y=H(u,v)-floorY
  const M=(h,r,d,c)=>n.beam(P(u,y+h*k,v),P(u,y+(h+d)*k,v),r*k,c,9,r*k,false)
  t.beam(P(u,y-.16,v),P(u,y+.884*k,v),.34*k,oak,9,.371*k)
  M(.069,.359,.071,iron);M(.426,.369,.061,iron);M(.782,.38,.068,iron)
  stick(n,[u-.259*k,y+.892*k,v],[u+.251*k,y+.892*k,v],.024,beam)
  parcel(u,v,.676*k,.676*k,y+floorY-.196,y+floorY+.894*k)
 }
 if(key==='oil'||key==='net'||key==='shop'||key==='inn'){
  barrel((W-1.121)*stores,D+.921,1.189)
  barrel((W-1.967)*stores,D+1.212,.879)
 }
 if(wide){
  const u=-stores*(W-.951),v=D+.961,m=H(u,v),y=m-floorY
  box(t,u,y+.302,v,1.41,.922,.92,oak)
  for(let j=0;j<4;j++)box(n,u,y+.174*j+.122,v+.477,1.41,.137,.07,0xa57c52)
  for(const k of [-1,1])box(n,u+k*.601,y+.361,v+.479,.124,.871,.091,0x69432a)
  parcel(u,v,1.41,.95,m-.193,m+.815)
 }
 if(key==='watch'||key==='inn'||key==='shop'){
  const u=W-1.142,h0=3.793
  stick(t,[u,h0,D-.021],[u,h0,D+1.976],.074,iron)
  stick(n,[u,h0-.671,D],[u,h0,D+1.473],.046,iron)
  for(const v of [D+.629,D+1.642])stick(n,[u,h0,v],[u,h0-.532,v],.024,tar)
  box(t,u,h0-.751,D+1.171,.152,.734,1.315,painted)
  box(n,u,h0-.751,D+1.171,.173,.541,1.146,sill)
  for(const k of [-1,1])n.beam(P(u+k*.083,h0-.751,D+1.171),P(u+k*.107,h0-.751,D+1.171),.183,painted,8)
 }
 // Stone threshold to the ochre lane. Each fragment sits on the ground.
 const target=key==='oil'&&x>130?post52:keeper52
 let len=1e5,end
 const [A,B]=flat(entry,D+.14+reach)
 for(const [a,b,c,s,l] of course52(target)){
  const k=min(l,max(0,(A-a)*c+(B-b)*s)),U=a+c*k,V=b+s*k,L=hypot(U-A,V-B)
  if(L<len){len=L;end=[U,V]}
 }
 if(len>2&&len<12){
  const cx=(end[0]-A)/len,cz=(end[1]-B)/len
  const G=(m,t)=>[A+cx*m-cz*t,o.y(A+cx*m-cz*t,B+cz*m+cx*t)+.044,B+cz*m+cx*t]
  for(let i=0;i<len-1.05;i+=.646){
   const h=.643+.179*r()
   n.quad(G(i,-h),G(i,h*.741),G(i+.603,h),G(i+.612,-h*.834),i%2?sill:flint,.64+.31*r())
  }
 }
}

// Enclosed crofts run across the bank. Draw each strip on an atlas
// sample every metre, so the soil follows the terraces.
function crofts(o,b,n,g,r){
 for(const [x,z,w,d,a] of plots52){
  const {flat,pos,H}=local(o,x,z,a),W=w*.5,D=d*.5
  const wall=[flat(-W,D*.68),flat(-W,-D),flat(W,-D),flat(W,D*.82)]
  wall52(o,b,n,wall,.841,.641,r,false)
  wall52(o,b,n,[flat(-W,D*.68),flat(-W,D),flat(-2.52,D)],.541,.56,r,false)
  wall52(o,b,n,[flat(2.52,D),flat(W,D),flat(W,D*.82)],.54,.56,r,false)
  const count=floor((d-1.353)/1.282)
  for(let j=0;j<count;j++){
   const v=-D+1.22+j*1.276,green=[0x527233,0x6b7345,0x748649,0x3f643b][j%4]
   for(let u=-W+.52;u<W-1.52;u+=1.078){
    const e=u+1.078
    for(const k of [-1,1])g.quad(pos(u,v+.638*k,.039),pos(e,v+.638*k,.039),pos(e,v,.129),pos(u,v,.129),j%4?0x745438:0x866947,.83+.269*r())
    if(j%4===0||r()<.137)continue
    for(let l=0;l<3;l++){
     const t=u+l*.342+.083,h=.198+.407*r()
     for(const k of [-1,1])g.quad(pos(t-.197,v,.076),pos(t+.207,v,.073),pos(t+.32,v+.428*k,h),pos(t-.063,v+.426*k,h+.093),green,.76+.329*r())
    }
   }
  }
  for(const k of [-1,1]){
   const p=flat(k*2.426,D),h=H(k*2.426,D)
   b.beam([p[0],h-.24,p[1]],[p[0],h+1.12,p[1]],.121,beam,5)
   o.solid(...p,.118,h-.24,h+1.13)
  }
 }
 for(const [x,z,c,s,L] of [keeper52,post52].flatMap(course52)){
  for(let i=.1;i<L;i+=.886){
   const v=min(L,i+.822),side=r()<.5?-1:1
   const P=(u,t)=>{const a=x+c*u-s*t,k=z+s*u+c*t;return [a,o.y(a,k)+.058,k]}
   if(i<1.2||r()>.33){
    const k=side*(2.1+r()*.473)
    n.quad(P(i,k-.314),P(i,k+.297),P(v,k+.361),P(v,k-.343),i%2.21>.91?0x9f8e74:0x827565,.91+.231*r())
   }
   if(r()>.91)n.quad(P(i,-.431),P(i,.519),P(v,.461),P(v,-.343),0x887256)
  }
 }
}

export function keeperVillage52(o){
 const mass=batch(),detail=batch(),seams=batch(),soil=batch(),r=random(311461)
 windWalk52(o,o.trim,o.near)
 for(const lot of terrace52)cottage(o,mass,detail,seams,r,lot)
 crofts(o,detail,seams,soil,r)
 const main=mass.attach(o.frame,o.mat.wall,'守燈村・斜屋與煙囪',true)
 const trim=detail.attach(o.frame,o.mat.trim,'守燈村・門廊石牆',true)
 const near=seams.attach(o.frame,o.mat.trim,'守燈村・窗格與補網',false)
 const fields=soil.attach(o.frame,o.mat.green,'守燈村・分畦菜圃',false)
 o.plans.push((d,q)=>{
  main.visible=d<(q?1347:962)**2
  trim.visible=d<(q?673:529)**2
  near.visible=d<(q?264:202)**2
  fields.visible=d<(q?586:418)**2
  main.castShadow=trim.castShadow=d<226**2
 })
}
