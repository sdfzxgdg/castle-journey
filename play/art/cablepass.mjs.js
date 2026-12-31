import {ledgeFlight} from '../inhabitants/ridge-birds.mjs.js'
// An inclined railway over the real snow cut. The lower footbridge and
// the alternate switchback remain reachable when the cabin is elsewhere.
import * as T from '../vendor/three.module.min.js'
import {height,parcel,block} from '../atlas.mjs.js'
import {snowDrift52} from './pass52-spindrift.mjs.js'
import {snowVillage52} from './snow52-village.mjs.js'
import {pass,railAt,lowBridgeY} from '../ore-topology.mjs.js'
import {meltwall} from './meltwall.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {sin,cos,PI,hypot,max,min,abs,atan2,ceil}=Math
const {x:X,y:H,z:Z,platform:floor,trestle:deck,bar}=pass
const at=(x,z)=>height(X+x,Z+z)-H
const bound=(x,z,w,d,y,f)=>parcel(X+x,Z+z,w,d,H+y,H+f)
const material=name=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),name)
const timber=0x7e4730,steel=0x3d4f55,brass=0xc28951,red=0xb03929,snow=0xe6eef0,lamp=0xffbd60
const frame=u=>{
 const {x,y,z,a}=railAt(pass,u)
 return (v,h=0,t=0)=>[x-X+cos(a)*v+sin(a)*t,y-H+h,z-Z-sin(a)*v+cos(a)*t]
}
function track(b,t){
 for(let i=0;i<=86;i++){
  const a=i/86,A=frame(a),B=frame(a+1/86)
  const [x,y,z]=A(0)
  t.beam(A(-1.734,.135),A(1.734,.135),.16,timber,4)
  if(i===86)break
  // The second sleeper needs its own elevation. The beyond-stop
  // sleepers are already set out by station() on the extension.
  const mid=frame((i+.5)/86)
  t.beam(mid(-1.747,.14),mid(1.747,.14),.156,0x78513c,4)
  for(const s of [-1,1]){
   const u=1.193*s
   b.beam(A(u,.309),B(u,.309),.082,steel,8)
   b.beam(A(u,-.134),B(u,-.134),.207,0x673930,5)
   if(i%3===0)b.beam(A(u,.21),B(-u,.18),.046,brass,6)
  }
  b.beam(A(0,.178),B(0,.178),.043,0x242731,7)
  const Y=at(x,z)
  bound(x,z,3.585,1.663,min(y-.691,Y-1.1),y+3.941)
  if(i%6!==2)continue
  for(const s of [-1,1]){
   const [U,V,W]=A(s*1.718,-.047)
   const g=at(U,W)
   if(V+.056<g)continue
   b.beam([U,g-1.14,W],[U,V,W],.201,0x673735,8,.17)
   b.beam([U,g-.349,W],A(-s*.955,-.13),.088,steel,6)
   b.beam([U,g-.331,W],[U,g+.424,W],.438,0x7c7672,8,.354)
  }
 }
}
function hand(b,a,c){
 const [x,y,z]=a,[X1,Y,Z1]=c,n=ceil(hypot(X1-x,Z1-z)/1.52)
 for(let i=0;i<=n;i++){
  const u=i/n,v=x+u*(X1-x),w=z+u*(Z1-z),h=y+u*(Y-y)
  b.beam([v,h-.313,w],[v,h+1.098,w],.066,0x894334,7)
  b.beam([v,h+.84,w],[v,h+1.117,w],.073,brass,7)
  block(X+v,Z+w,.091,H+h-.211,H+h+1.096)
 }
 for(let k of [.486,.889,1.032]){
  b.beam([x,y+k,z],[X1,Y+k,Z1],k>1?.071:.027,k>1?red:steel,6)
 }
 bound((x+X1)*.5,(z+Z1)*.5,abs(X1-x)+.086,abs(Z1-z)+.086,min(y,Y)-.215,max(y,Y)+1.116)
}
// The two existing cross-cables end at bare square caps. The snow line
// needs a bearing and return wheel at cable height, not an open wire end.
function returnWheels(b,t){
 const y=at(0,0)+27
 for(const x of [-32,24]){
  const s=x<0?-1:1,base=at(x,-36)+27
  for(const d of [-1,1]){
   // The anchor seats follow the original frame and its four feet.
   for(const f of [-1,1]){
    const u=x+5*d,v=-36+5*f,g=at(u,v)
    b.box(u,g+.16,v,1.426,1.557,1.426,0x6b645b)
    b.box(u,g+.914,v,1.313,.183,1.313,steel)
   }
   b.box(x,base-.615,-36+d*5.496,10.992,.291,.132,red)
   b.box(x+d*5.496,base-.615,-36,.13,.291,10.997,red)
   for(let j=-2;j<=2;j++){
    const u=x+2.331*j
    b.beam([u,base-.03,-36+d*4.922],[u,base+.987,-36+d*4.922],.069,steel,6)
   }
   b.box(x,base+.915,-36+d*4.922,9.722,.139,.143,red)
  }
  // Parallel lines are 2 m apart. A semicircle joins them on the
  // outside of the tower. The guard clears both cable centrelines.
  const P=(i,r,h)=>[x+s*r*sin(i*PI/12),y+h,-35-r*cos(i*PI/12)]
  for(let i=0;i<12;i++)b.beam(P(i,1,0),P(i+1,1,0),.267,0x252933,6,.267,false)
  b.beam([x,y-.15,-35],[x,y+.243,-35],.823,steel,16)
  b.beam([x,y+.211,-35],[x,y+.43,-35],1.235,red,16)
  b.beam([x,y+.411,-35],[x,y+.835,-35],.449,brass,10,.302)
  // A ribbed steel edge and drift on the side away from the cables.
  for(let j=-2;j<=2;j++){
   const v=-39.492+.566*j
   t.box(x,base+.076,v,10.544,.164,.553,0x899ba0)
   const h=.187+.211*cos(j*.691)
   b.box(x,base+.148+h*.5,v,10.611,h,.57,snow)
  }
 }
}
function station(root,b,t,e,halos,end){
 const [x,Y,z]=end?pass.low:pass.top,y=Y-H,u=x-4.199
 // The leading axle still needs track on the far side of the stop.
 const P=frame(end?1:0),out=(side,i,h)=>P(side,h-(end?.57915:0)*i,(end?1:-1)*i)
 for(const side of [-1,1]){
  b.beam(out(side*1.193,0,.309),out(side*1.193,3.648,.309),.082,steel,8)
  b.beam(out(side*1.193,0,-.134),out(side*1.193,3.648,-.134),.207,0x693934,6)
  b.beam(out(side*1.193,3.467,0),out(side*1.193,3.467,1.039),.116,red,7)
 }
 for(let j=1;j<=4;j++)t.beam(out(-1.68,j*.846,.132),out(1.68,j*.846,.132),.157,timber,4)
 b.beam(out(-1.421,3.47,.933),out(1.421,3.47,.933),.097,red,5)

 const a=end?-26.532:u-2.211,h=end?-17.23:u+2.071
 // Surveyed planks sit a few millimetres proud of the snow cut. At the
 // lower station the outer approach rises into the drift; the surface
 // follows that actual slope only once it leaves the supported landing.
 t.box((a+h)/2,y-.101,z-.144,h-a,.197,4.666,0x593825)
 const boards=[0x995f3d,0x875034,0x975939,0x844930,0xa0613e]
 const board=(x0,v)=>[x0,max(y,at(x0,v))+.012,v]
 // x = 3800 is a crease in the 8 m survey. Split the low planks there
 // instead of interpolating a chord through that small peak.
 const cuts=end?[a,-25.8,-25,-24.3,-23.6,-23,-22.5,-22,-21.5,-21,-20.5,-20,-19.5,-19,-18.4,-17.8,h]:[a,h]
 for(let j=0;j<19;j++){
  const lo=z-2.477+j*4.666/19,hi=lo+4.666/19
  for(let i=1;i<cuts.length;i++){
   const l=cuts[i-1],r=cuts[i]
   t.quad(board(l,lo),board(l,hi-.017),board(r,hi-.017),board(r,lo),boards[(j*3+(j>>2))%5])
   t.quad(board(l,hi-.017),board(l,hi),board(r,hi),board(r,hi-.017),0x4e3429)
  }
 }
 if(end){
  bound((a+h)/2,z-.144,h-a,4.666,y-.914,y-.231)
  hand(b,[u-3.339,y,z-2.623],[h,y,z-2.623])
 }
 for(const side of [-1,1]){
  const v=z+side*1.975,U=u-1.731
  t.beam([U,at(U,v)-.312,v],[U,y+2.564,v],.132,timber,8)
  t.beam([U,y+1.786,v],[U+1.411,y+2.645,v],.068,0x94472c,7)
  t.beam([U-.156,y+2.565,v],[u+1.737,y+2.61,v],.124,timber,7)
  b.box(u,y+2.681,v,.896,.079,.317,steel)
  block(X+U,Z+v,.157,H+at(U,v)-1,H+y+2.772)
  e.ell(U+.129,y+1.941,v,.164,.286,.164,lamp,11,7)
  halos.push([U+.131,y+1.941,v,3.12,3.12,lamp])
  // The lantern hangs from the original post, clear of the boarding edge.
  const L=U+.129
  b.beam([L,y+1.682,v],[L,y+1.729,v],.15,steel,10)
  b.beam([L,y+2.124,v],[L,y+2.261,v],.203,red,10,.08)
  b.beam([L,y+2.261,v],[L,y+2.514,v],.029,brass,6)
  for(const d of [-1,1])b.beam([L+.095,y+1.72,v+d*.103],[L+.095,y+2.143,v+d*.103],.016,brass,5)
  // Purlin bears on each cantilever. The old roof was two open sheets
  // with daylight between both skins and a gap above each crossbeam.
  t.box(u-.032,y+2.85,v,3.563,.374,.189,0x603723)
  t.box(u-.032,y+2.741,v,3.615,.074,.223,0x412c21)
  const R=(x,d,dy=0)=>[u+x,y+3.782-.933*d+dy,z+side*2.867*d]
  for(const x of [-2.06,-1.053,-.035,.982,1.994]){
   t.beam(R(x,0,-.096),R(x,1,-.096),.137,timber,4)
  }
  b.quad(R(-2.207,0),R(-2.207,1),R(2.137,1),R(2.137,0),steel)
  t.box(u-.035,y+2.761,z+side*2.852,4.4,.192,.123,0x702d20)
  b.box(u-.035,y+2.845,z+side*2.926,4.423,.052,.067,red)
  for(const x of [-2.191,2.102])b.beam(R(x,0),R(x,1),.093,red,6)
  // Round the wind-packed snow lip down over the drip edge, leaving
  // a blue-grey face below it. The ridge is shared by both slopes.
  let prev
  for(let k=0;k<=16;k++){
   const x=-2.254+k*4.451/16
   const swell=.055*cos(2.3*x)+.026*sin(5*x+side)
   const section=[R(x,0,.201+.034*cos(2*x)),R(x,.864,.181+swell),
    R(x,1.018,.164+swell),R(x,1.042,.086+swell*.6),R(x,1.025,-.007),R(x,.98,-.01)]
   const rim=section.map(([x,y,z],j)=>b.pt(x,y,z,j<3?snow:0xb6cedb,[1,.94,1,.9,.7,.56][j]))
   if(prev)b.band(prev,rim,false)
   if(!k||k===16){
    b.quad(section[0],section[1],section[5],R(x,0,-.025),0xc2d4df)
    b.quad(section[1],section[2],section[3],section[5],0xb5ceda)
    b.idx.push(rim[3],rim[4],rim[5])
   }
   prev=rim
  }
 }
 for(const side of [-1,1]){
  t.box(u-1.731,y+1.538+side*.363,z,.187,.079,2.127,timber)
  t.box(u-1.731,y+1.538,z+side*1.005,.187,.743,.079,timber)
 }
 b.box(u-1.741,y+1.538,z,.151,.716,1.984,0x395347)
 for(let j=0;j<3;j++){
  const v=z+.342*j-.473
  b.beam([u-1.629,y+1.344,v],[u-1.629,y+1.634,v+.148],.023,0xe8dbb8,7)
  b.beam([u-1.629,y+1.634,v+.148],[u-1.629,y+1.344,v+.32],.023,0xe8dbb8,7)
 }
}
function gorge(b,t,rock){
 const y=deck-H,X0=-26.532,X1=10.74,W=X1-X0
 for(let j=0;j<44;j++){
  const p=(k,s)=>[-24.94+s*1.587,lowBridgeY(-170.15-k*15.82/44)-H,-170.15-k*15.82/44]
  t.quad(p(j,-1),p(j,.999),p(j+.992,.999),p(j+.992,-1),j%2?0x9c6b49:0x815235)
  if(j%3===0)t.beam(p(j,-1),p(j,.999),.044,0xa87148,4)
 }
 for(const s of [-1,1])hand(b,[-24.94+s*1.468,floor-H,-170.14],[-24.94+s*1.468,y,-185.99])
 for(let j=0;j<93;j++){
  const x=X0+W*(j+.5)/93
  t.box(x,y-.095,bar,W/93-.008,.19,3.557,j%4?0x98653d:0x74462d)
  if(j%5===0)for(const s of [-1,1])b.ell(x,y+.004,bar+s*1.419,.038,.018,.039,brass,8,4)
 }
 bound((X0+X1)*.5,bar,W,3.557,y-.402,y-.181)
 hand(b,[X0+.078,y,bar-1.598],[X1-.078,y,bar-1.598])
 hand(b,[X0+3.218,y,bar+1.598],[X1-.078,y,bar+1.598])
 for(const x of [X0+.078,X1-.078])hand(b,[x,y,bar-1.598],[x,y,bar+1.598])
 for(let s of [-1,1]){
  const z=bar+s*1.457
  const q=j=>[X0+j*W/24,y-.417-3.966*(1-sin(j*PI/24)),z]
  for(let k=0;k<24;k++){
   const a=q(k),d=q(k+1)
   b.beam(a,d,.173,steel,7)
   b.beam([a[0],y-.218,z],d,.064,red,7)
   b.beam([a[0],y-.205,z],[d[0],y-.205,z],.119,red,7)
  }
 }
 // Ice cap and rows of fractured hangers are below deck and above rock.
 for(let i=0;i<55;i++){
  const x=-16+.366*i,z=bar-1.652,w=.049+.069*sin(i*.986)**2
  const h=min(y-.4-at(x,z),.176+1.463*abs(cos(i*6.06)))
  if(h>.06)rock.beam([x,y-.146,z],[x,y-.223-h,z],w,0xbce4ec,7,.007)
 }
}
export function cablepass(g){
 const root=new T.Group();root.name='融雪溪砂岩埡口';root.position.y=H;g.add(root)
 const b=batch(),t=batch(),e=batch(),s=batch(),halos=[]
 track(b,t);gorge(b,t,s);returnWheels(b,t)
 const banks=snowDrift52(root,b,at),street=snowVillage52(g,pass)
 const falls=meltwall(root,s,at)
 for(const end of [false,true])station(root,b,t,e,halos,end)
 const r=random(991)
 // Sloping, contiguous rock and cornice faces live in pass52-ridges.
 // The drift remains local and follows the previous deterministic timing.
 for(let j=0;j<120;j++)r()
 const count=231,drift=new Float32Array(count*3)
 for(let i=0;i<count;i++){drift[3*i]=-52+104*r();drift[3*i+1]=-19+49*r();drift[3*i+2]=-197+198*r()}
 const ice=new T.BufferGeometry();ice.setAttribute('position',new T.BufferAttribute(drift,3))
 const flake=new T.PointsMaterial({transparent:true,size:.137,opacity:.567,depthWrite:false,color:0xedfaff})
 flake.onBeforeCompile=S=>{S.fragmentShader=S.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a*=1.-smoothstep(.145,.5,length(gl_PointCoord-.5));')}
 const squall=new T.Points(ice,flake);root.add(squall);squall.name='越過山口的風雪'
 const signal={value:.264}
 b.attach(root,material('town'),'軌枕、索輪與銅扶手',true)
 t.attach(root,material('bark'),'雪嶺、坡道和兩端月台',true)
 s.attach(root,material('rock'),'層理、冰柱和肩雪')
 e.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'靜候站燈')
 haloes(root,halos,signal)
 let prev=0
 const birds=ledgeFlight(root,[
  [7.348,deck-H+1.095,bar-1.598,PI,3.21,3.81,1,1.31,4.174],
  [4.947,deck-H+1.095,bar-1.598,PI,1.891,2.726,-1,1.082,3.117],
  [-16.432,deck-H+1.095,bar-1.598,PI,3.47,5.34,1,1.171,4.963]
 ])
 return (call,time,p)=>{
  banks(p);street(p);birds(time,p)
  const dt=max(0,min(.13,time-prev));prev=time
  falls(time)
  signal.value=.281+.328*daylight.night
  for(let j=0;j<count;j++){
   drift[j*3]=(drift[j*3]+dt*(3.841+.443*sin(time+j)*daylight.wind)+54)%108-54
   drift[j*3+1]=(drift[j*3+1]-dt*(1.093+.301*sin(j))+84)%49-35
  }
  ice.attributes.position.needsUpdate=true
 }
}
