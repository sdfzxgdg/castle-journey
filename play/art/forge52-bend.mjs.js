// The grade underneath the two gate roads, millpond and boat channel
// remains the shared eight-metre survey. These are exposed bedrock ribs
// and debris fans at the bank, with a second, wooded shelf behind them.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {forgeLane} from '../ore-topology.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {sprays,scatter,leaves} from './canopy.mjs.js'
const {abs,hypot,cos,sin,ceil,max,min,atan2,PI}=Math
const sat=x=>max(0,min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x))
const blend=(a,b,k)=>a+k*(b-a)
const water=87.7
// Points specify the eroded toe, height above the millpond and the
// length back into the hillside. Leave a gap between opposed spurs.
const scarps=[
 [[.11,-.99],.087,[[-103,-67,6,12],[-85,-85,18,23],[-71,-95,24,19],[-42,-106,21,29],[-33,-104,17,25],[-16,-108,9,21],[6,-116,4,13]]],
 [[.163,-.985],-.21,[[-65,-126,17,18],[-40,-125,29,24],[-32,-121,38,31],[-19,-129,42,29],[7,-132,46,37],[26,-129,43,34],[47,-126,33,36],[66,-123,32,34],[88,-111,17,19]]],
 [[.3,-.954],.137,[[-2,-118,11,17],[9,-114,19,27],[28,-121,31,33],[46,-113,29,35],[56,-110,26,32],[73,-102,24,29],[86,-98,12,28],[102,-95,8,16]]],
 [[.807,-.591],-.116,[[33,-112,6,14],[42,-106,12,16],[53,-104,12,18],[61,-99,9,16],[71,-101,5,14]]],
 [[.998,.062],.313,[[148,-56,11,18],[150,-41,19,23],[141,-34,27,34],[146,-17,37,33],[143,2,41,36],[149,13,34,39],[142,32,31,32],[129,51,29,32],[122,58,18,26],[111,74,11,24],[85,87,7,18]]],
 [[.984,.182],-.155,[[153,-37,13,28],[133,-24,12,24],[137,-7,16,26],[140,1,14,32],[133,14,9,27],[143,31,4,23]]],
 [[.681,.732],.14,[[144,17,8,19],[134,36,18,27],[119,47,24,32],[105,61,22,34],[102,80,19,36],[96,83,13,23],[77,89,7,14]]],
 [[.055,.998],.16,[[100,81,9,18],[84,85,13,24],[66,91,10,18],[54,90,9,19],[44,98,5,13],[21,106,3,14]]],
 [[-.997,.018],-.139,[[-99,-71,9,17],[-108,-51,15,31],[-108,-35,14,26],[-114,-26,12,24],[-114,-11,13,23],[-116,14,7,19],[-110,33,3,15]]],
 [[-.531,-.848],.173,[[-192,-92,9,18],[-166,-105,21,28],[-140,-124,32,34],[-115,-133,36,26],[-95,-148,32,33],[-70,-146,27,29],[-62,-151,16,23]]],
 [[.31,-.948],-.12,[[2,-188,33,34],[28,-189,54,43],[51,-195,52,53],[86,-213,61,53],[109,-204,49,51],[128,-172,47,48],[148,-166,27,43],[174,-155,14,31]]],
 // At the head of the bend the 8 m survey drops 30 m in two
 // intervals. Place the harder shelves in front of that steep face,
 // not behind it. The channel and the north gate both stay open.
 [[-.071,-.997],.263,[[-43,-111,18,18],[-24,-113,29,21],[-13,-112,37,23],[6,-114,41,28],[16,-108,36,31],[28,-111,32,28],[36,-111,17,22],[39,-114,13,21]]],
 [[.204,-.979],-.233,[[18,-111,11,15],[25,-108,32,24],[39,-107,43,33],[48,-111,45,32],[63,-105,37,26],[72,-98,28,21],[88,-94,16,17],[96,-98,11,13]]],
 [[.404,-.915],.15,[[-18,-106,5,15],[-8,-106,11,19],[3,-99,17,14],[19,-100,22,13],[25,-101,14,17],[43,-98,8,14],[59,-102,6,13]]],
 [[-.524,.851],-.065,[[-39,103,4,13],[-32,101,7,11],[-19,101,6,16],[-9,104,9,17],[1,109,6,12],[13,117,2,11]]]
]
const bevel=[[0,0],[.058,.129],[.117,.267],[.201,.33],[.169,.375],[.192,.602],[.274,.68],
 [.317,.843],[.282,.89],[.315,.938],[.372,.996],[.454,1],[.57,.974],[.734,.958],[.886,.873],[1.024,.631]]
const pigments=[0x423b32,0x685745,0x696260,0x706456,0x574940,0x88745b,0x655850,0x7c705c,0x504940,
 0x846d54,0x8b7b5d,0x717147,0x747446,0x677342,0x5b6d37,0x4d592e]
function oneBank(k,b,[dir,dip,path],id){
 const {ground,box}=k,[nx,nz]=dir
 let last,s=0
 const full=path.slice(1).reduce((v,[x,z],i)=>v+hypot(x-path[i][0],z-path[i][1]),0)
 for(let i=1;i<path.length;i++){
  const a=path[i-1],c=path[i],L=hypot(c[0]-a[0],c[1]-a[1])
  const pieces=ceil(L/(id>8&&id<11?4.86:3.074))
  for(let step=i>1?1:0;step<=pieces;step++){
   const t=step/pieces,m=s+t*L,[x,z,lift,D]=a.map((v,j)=>blend(v,c[j],t))
   const q=m+id*47.136,end=ease(min(m,full-m)/8.443)
   const n=.69*sin(.143*q+.31*cos(q*.47))+.261*sin(.58*q)+.159*cos(.83*q)
   const dipLine=.56*sin(q*.071+id)+.44*cos(q*.107-.11*x)
   const slit=(1-abs(sin(.147*q+.48*cos(.38*q))))**3
   const top=water+lift+1.59*n-2.67*slit
   const toe=ground(x,z),heel=ground(x+nx*.35*D,z+nz*.35*D)
   const land=end*ease((top-max(toe,heel)+1.11)/4.6),base=min(max(water-1.53,toe),top-1.112)
   const row=[],points=[]
   for(const [j,[dep,level]] of bevel.entries()){
    const joint=level*PI,fray=sin(q*.396+.206*joint)+.544*cos(.82*q+joint)
    const depth=D*(dep+sin(joint)*(.037*fray-.043*n+.078*slit+.014*dipLine))
    const shift=.467*sin(q*.179+j*.319)+.334*fray
    const X=x+depth*nx+shift*nz,Z=z+depth*nz-shift*nx
    const off=ground(X,Z)
    const seam=level+sin(joint)*(.059*sin(.133*q+id)+.025*dipLine+.091*dip)
    let y=blend(base,top,seam)+.28*fray+.42*n+dip*(depth-.36*D)
    if(!j)y=min(y-2.02,off-2.67)
    if(j>11)y=blend(y,off-3.7,ease((dep-.629)/.378))
    y=blend(off-2.949,y,land)
    const tint=.862+.137*n+.079*fray-.207*slit+.117*level
    row.push(b.pt(X,y,Z,pigments[j],tint));points.push([X,y,Z,off])
   }
   if(last){
    b.band(last.row,row,false)
    for(const [u,v] of [[1,5],[5,11],[11,13],[13,15]]){
     const mid=[(points[u][0]+last.points[u][0]+points[v][0]+last.points[v][0])/4,
      (points[u][2]+last.points[u][2]+points[v][2]+last.points[v][2])/4]
     let left=0,right=0,low=Infinity,high=-Infinity,raised=false
     for(let j=u;j<=v;j++)for(const [A,y,B,Y] of [points[j],last.points[j]]){
      const dx=A-mid[0],dz=B-mid[1]
      left=max(left,abs(dx*nx+dz*nz));right=max(right,abs(dx*nz-dz*nx))
      low=min(low,Y);high=max(high,y)
      if(y>Y+.109)raised=true
     }
     if(raised)box(mid[0],mid[1],2*left,2*right,low-.563,high,-atan2(nz,nx))
    }
   }
   last={row,points}
  }
  s+=L
 }
}
// Coppiced oak follows the cut rather than the steepest rock. Retain
// branch structure at distance without replicating full hero trunks.
function copses(root,k){
 const {ground,post}=k,g=new T.Group(),r=random(778812),stem=batch(),leavesWide=[],hazel=[],used=[]
 g.name='溪堤・萌芽林';root.add(g)
 function plant(x,z,h,w,tint,thick){
  if(forgeLane(x,z)<18+w||hypot(x,z)<105||hypot(x-112,z-90)<38||z>67&&z<128&&x<104&&x>-22)return
  const y=ground(x,z)
  if(y<88.98||hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1))>1.63)return
  for(const [a,b,q] of used)if((a-x)**2+(b-z)**2<(.47*(w+q))**2)return
  used.push([x,z,w])
  const a=r()*2*PI,c=cos(a),s=sin(a),u=w*.115,p=[x+h*.031*c,y+.456*h,z+h*.031*s]
  post(x,z,u*.814,y-.731,y+.59*h)
  stem.beam([x,y-.76,z],p,u,0x50402f,5,u*.68,false)
  for(let j=0;j<3;j++){
   const t=a+j*2.264,v=.457+.251*r()
   const q=[p[0]+cos(t)*w*v,y+(.633+.076*j)*h,p[2]+sin(t)*w*v]
   stem.beam(p,q,u*.587,0x564433,4,u*.18,false)
   if(j===0&&thick)hazel.push([q[0],q[1]-.091*h,q[2],w*.698,h*.214,w*.674,tint,t])
  }
  leavesWide.push([x,y-.211,z,w,h,w*(.69+.246*r()),tint,a])
 }
 // Leave a broad cleared tongue for the timber road on each side.
 for(const [x,z,w,h,n,scale] of [[-173,-54,53,86,28,1],[-237,38,63,79,23,.91],[-151,-194,91,37,33,1.19],
  [-42,-210,77,46,22,1.319],[58,-248,89,28,19,.98],[193,23,34,81,19,.93],[216,116,62,75,21,.83],
  [20,-154,89,22,14,.65],[-146,45,22,42,13,.71],[-284,-101,81,56,18,1.33]]){
  for(let i=0;i<n;i++){
   const a=i*2.3963,v=.079+.921*r()**.529,t=scale*(12+13*r())
   const tone=[0x2d4927,0x365125,0x455d2a,0x556c2d,0x3a5328,0x547037,0x696f30][i%7]
   plant(x+w*v*cos(a),z+h*v*sin(a),t,t*(.241+.171*r()),tone,i%3!==0)
  }
 }
 const foliage=scatter(g,sprays('Oak0',1),leavesWide,leaves('Oak0'),'溪堤・輪伐後的闊葉林',false)
 scatter(g,sprays('Hedge',2),hazel,leaves('Hedge'),'溪堤・藤蔓與次生木',false)
 const bark=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark')
 stem.attach(g,bark,'溪堤・林幹')
 return d=>{
  g.visible=d<828
  if(g.visible)foliage.geometry=sprays('Oak0',d<392?1:2)
 }
}
export function forgeBanks(root,k){
 const b=batch(),{ground,r,pick,green,shard}=k
 scarps.forEach((a,i)=>oneBank(k,b,a,i))
 // Interleaved gravel, sedge and broken foreshores trace the actual
 // 87.7 m waterline. Neither a water overlay nor a continuous stone ring.
 for(const [x,z,u,v,w,count] of [[-90,-47,-64,-81,6,72],[-38,-105,14,-116,8,63],
  [-33,-81,38,-75,5,47],[58,-103,86,-95,6,32],[136,-48,146,4,9,63],
  [138,17,107,76,8,81],[90,85,33,102,7,98],[19,98,-27,101,6,36],
  [-99,4,-94,43,12,51],[2,81,62,68,8,68],[68,28,84,26,4,58],[95,-8,84,-33,8,43]]){
  const L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
  for(let j=0;j<count;j++){
   const q=r(),t=(r()-.5)*w*2.5,a=x+q*(u-x)-t*dz,c=z+q*(v-z)+t*dx
   const y=ground(a,c)
   if(forgeLane(a,c)<15.87||y>91.21||y<water-1.574)continue
   const rubble=(j%4===0||y<water-.269)&&j%3
   if(rubble){
    const hit=j%5===0&&y>water-.59
    const W=(hit?.817:.233)+.825*r()
    shard(a,c,W,.721*W,W*(.338+.407*r()),atan2(-dz,dx),pick([0x666256,0x767261,0x515253,0x555952]),hit)
   }
   if(y>89.13||y<water-.732)continue
   const length=.827+.931*r(),tone=pick([0x9a8e4f,0x858346,0x819149,0x446339])
   for(let k=0;k<6;k++){
    const A=k*2.39+q,px=a+.14*cos(A),pz=c+.14*sin(A)
    const f=length*(.67+.316*r()),D=.13+.189*r()
    const v=[px+D*cos(A),y+.78*f,pz+D*sin(A)]
    green.quad([px,y-.183,pz],[px+.119*sin(A),y-.183,pz-.119*cos(A)],v,[v[0]+.08*cos(A),y+f,v[2]+.08*sin(A)],tone)
   }
  }
 }
 const stone=finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'rock')
 const wall=b.attach(root,stone,'溪堤・沖蝕層與背後河階')
 const mask=copses(root,k)
 // Recovering thickets, including the bank visible beneath the gate.
 // Keep the foreground canopies low under the approaching flight path.
 const near=[],r2=random(41755)
 for(const [x,z,w,d,c] of [[-28,115,24,11,27],[29,111,25,15,29],[-99,55,7,24,27],[-78,90,6,19,14],
  [-124,9,9,56,23],[6,-159,63,8,45],[144,-23,8,24,21],[61,113,22,21,22]]){
  for(let i=0;i<c;i++){
   const a=x+w*(2*r2()-1),b=z+d*(2*r2()-1),y=ground(a,b),v=.67+1.657*r2()
   if(y<88||forgeLane(a,b)<13+v)continue
   near.push([a,y-.343,b,1.178*v,v,1.237*v,[0x3e5429,0x4d642a,0x526631,0x6c7e33][i%4],i*2.39])
  }
 }
 const bushes=scatter(root,sprays('Hedge',1),near,leaves('Hedge'),'溪堤・低岸灌叢',false)
 return d=>{wall.visible=d<676;mask(d);bushes.visible=d<462
  if(bushes.visible)bushes.geometry=sprays('Hedge',d<165?1:2)
 }
}

