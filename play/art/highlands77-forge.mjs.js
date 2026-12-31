// The open hearth road doubles as the castle's landing yard. Hard tools
// live in gaps at the old stores, outside the workers' two walking lines.
// Coordinates are relative to the forge. Each mark is the real swept
// footprint of this stationary piece of equipment, in metres.
import {forge} from '../ore-topology.mjs.js'
import {parcel,height,data} from '../atlas.mjs.js'
const {sin,cos,PI,hypot,atan2,abs,min,max}=Math
export const bench77=[
 [-35.184,-.955,2.364,.84,.19,1.095],
 [-27.533,-13.938,1.416,.58,1.571,1.279],
 [-42.934,-12.41,1.76,1.38,.128,1.616],
 [-27.16,9.86,.506,.58,.14,.66]
]
const bound77=new WeakSet()
export function bindForge77(){
 if(bound77.has(data))return
 bound77.add(data)
 // Register once during world assembly, never during streaming or a
 // camera pass. Parcel yaw is the inverse of the mesh's Y rotation.
 for(const [x,z,w,d,a,h] of bench77){
  const X=forge.x+x,Z=forge.z+z,Y=height(X,Z)
  parcel(X,Z,w,d,Y-.031,Y+h,-a)
 }
}
const oak=0x936039,elm=0xad7642,tar=0x46352a,iron=0x39383a,wire=0x5c463b,rope=0xd0a869,clay=0xad5f38
function kit({metal:b,H,r},index){
 const [x,z,w,d,a]=bench77[index],y=H(x,z),C=cos(a),S=sin(a)
 const P=(u,v,k)=>[x+C*u+S*k,y+v,z-S*u+C*k]
 const brace=(A,B,t,c,n=6,e=t)=>b.beam(P(...A),P(...B),t,c,n,e)
 const slab=(u,v,k,L,h,D,c)=>b.box(...P(u,v,k),L,h,D,c,a)
 // A bent split-bamboo body, raised hoop and two handles. The returning
 // basket is hollow. Charcoal is supported by the floor of the full one.
 function basket(u,v,k,size,full,handle){
  const p=(i,h,R=.148+.064*h)=>[u+size*R*cos(i*PI/7),v+size*h,k+size*R*sin(i*PI/7)]
  brace([u,v,k],[u,v+.026*size,k],.153*size,tar,14)
  for(let j=0;j<11;j++){
   const H=.036+j*.042
   for(let i=0;i<14;i++){
    const h=(d,l)=>P(...p(i+d,H+l,.149+.076*H+.018*sin(5.9*H)+.005*((j+i+d)%2)))
    b.quad(h(0,-.022),h(0,.022),h(1,.022),h(1,-.022),[0xb98246,0xa87842,0x966434][j%3],.82+.19*r())
   }
  }
  for(let i=0;i<14;i++){
   brace(p(i,0),p(i,.211,.191),.007*size,oak,4)
   brace(p(i,.211,.191),p(i,.478,.195),.007*size,elm,4)
   for(const [h,R]of [[.051,.164],[.416,.198],[.471,.198]])brace(p(i,h,R),p(i+1,h,R),.012*size,h>.43?rope:wire,4)
  }
  if(handle){
   for(const s of [-1,1]){
    const end=i=>[u+.062*size*cos(PI*i/6),v+.467*size+.089*size*sin(PI*i/6),k+.189*size*s]
    for(let i=0;i<6;i++)brace(end(i),end(i+1),.013*size,rope,4)
   }
  }
  if(full){
   brace([u,v+.049*size,k],[u,v+.44*size,k],.134*size,0x282526,11,.177*size)
   for(let j=0;j<17;j++){
    const [U,V,K]=p(j*5.354,.447+.063*r(),.123*r()**.41)
    b.ell(...P(U,V,K),.061*size,.047*size,.059*size,j%3===0?0x47413d:0x322e2e,5,3,j,.14)
   }
  }
 }
 if(index===0){
  // A resting delivery barrow. Its iron tyres carry the axle, while the
  // downstand behind the basket keeps the handles off the wet ground.
  const hub=-.478,R=.317
  brace([hub,R,-.412],[hub,R,.412],.043,iron,7)
  for(const s of [-1,1]){
   const k=s*.347,pt=(i,d)=>[hub+d*cos(i*PI/10),R+d*sin(i*PI/10),k]
   brace([hub,R,k-.051],[hub,R,k+.051],.069,elm,10)
   for(let i=0;i<20;i++){
    brace(pt(i,.285),pt(i+1,.285),.029,oak,5)
    brace(pt(i,.309),pt(i+1,.309),.011,iron,5)
    if(i%2===0)brace(pt(i,.031),pt(i,.284),.019,elm,5,.013)
   }
   brace([-1.083,.383,.214*s],[1.136,.613,.249*s],.043,oak,7,.032)
   brace([.94,.591,.246*s],[1.147,.614,.25*s],.031,tar,7,.036)
   brace([.16,-.007,.217*s],[.092,.44,.204*s],.033,oak,5)
   brace([.16,.038,.217*s],[-.203,.433,.204*s],.026,tar,5)
   slab(hub,.374,.213*s,.168,.126,.128,wire)
   slab(-.461,.529,.255*s,1.255,.127,.042,oak)
  }
  for(let i=0;i<9;i++)slab(-1.046+i*.145,.453,0,.139,.062,.492,i%2?oak:elm)
  for(const s of [-1,1])slab(-.465+s*.609,.529,0,.044,.127,.477,elm)
  basket(-.746,.486,0,1.086,true,false)
  basket(-.193,.486,0,.951,false,true)
 }else if(index===1){
  basket(-.408,0,-.039,1.196,true,true)
  basket(.141,0,.035,1.034,false,true)
  slab(.542,.039,.017,.248,.071,.366,iron)
  brace([.51,.039,.022],[.666,1.243,-.082],.027,oak,6)
  brace([.503,.082,.02],[.542,.293,-.004],.042,iron,6,.033)
 }else if(index===2){
  for(const s of [-1,1]){
   for(const a of [-1,1])brace([.705*s,-.013,.546*a],[.631*s,.951+.148*s,.49*a],.058,oak,5)
   brace([-.811,.776,.501*s],[.811,1.158,.501*s],.064,elm,5)
   brace([-.671,.23,.529*s],[.666,1.115,.492*s],.036,wire,5)
   brace([.666,.221,.529*s],[-.652,.818,.488*s],.031,oak,5)
   for(let i=0;i<3;i++)slab(0,.103+i*.112,s*.418,1.331,.103,.054,i===1?tar:oak)
   slab(.636*s,.211,0,.055,.317,.801,elm)
  }
  slab(0,.038,0,1.334,.077,.843,tar)
  for(let i=0;i<26;i++){
   const U=-.717+i*.0566,V=.969+U*.235
   brace([U,V,-.497],[U,V,.497],.02,iron,5)
   if(i%3===1)for(let j=-1;j<=1;j++)b.ell(...P(U,V+.062,.21*j+.12*r()),.091,.064,.076,0x4e423a,5,3,i+j,.116)
  }
  for(let j=0;j<29;j++)b.ell(...P(r()*1.073-.536,.166+.074*r(),r()*.609-.305),.131,.139,.129,j%4?0x392e26:0x8c5734,5,3,j,.13)
  // The rake leans on the catch tray, with its teeth on the floor.
  brace([-.726,.04,-.595],[-.316,1.576,-.437],.026,oak,6)
  brace([-.724,.066,-.632],[-.724,.066,-.312],.029,iron,5)
  for(let i=0;i<6;i++)brace([-.791,-.006,-.63+i*.06],[-.724,.069,-.63+i*.06],.012,iron,4)
 }else basket(0,0,0,1.117,true,true)
}
// Clays from the crossing are bedded with broken furnace brick and
// cinders. The wheel line fans out into separate deliveries at the yard
// instead of following two parallel lines through the open plaza.
const road=x=>.111*x+.42*sin(x*.191)
function apron(ctx){
 const {surface:b,H,r}=ctx
 const opacity=ctx.opacity=[]
 const pal=[0x5f4e43,0x856044,0x896042,0x83543c,0x71513b,0x49413c]
 let old
 for(let i=0;i<=130;i++){
  const phase=i/130,x=22.316-59.478*phase
  const end=min(1,(1-abs(phase*2-1))*7)
  const cold=.5+.5*sin(x*.236)+.16*cos(x*.761)
  const center=road(x)+.357*sin(x*.48)+max(0,-x-12)*.122
  const spread=1.733+.418*sin(x*.341)+.629*cos(x*.237)+1.24*max(0,1-abs(x)/9)
  const row=[]
  for(let j=-15;j<=15;j++){
   const a=j/15
   const z=center+a*(2.23+spread*.922+.329*sin(x*.964))+.167*(r()-.5)
   const X=x+.183*(r()-.5)
   const w=abs(a)+.214*(r()-.51)+.069*sin(x*2.28+z*.99)
   const course=.141*x-z+.254*sin(.613*x)
   const delivery=abs(z-1.766-.265*sin(x*.247))
   const iron=max(0,1-abs(.128*x+z+1.1)*.511-.162*r())
   const k=iron+.337*cos(.237*x+.626*z)+.35*r()
   const tone=k>.79?pal[5]:w>.767?pal[0]:k>.57?pal[4]:k<.31?pal[1]:pal[2]
   const wheel=abs(abs(course+.217*cos(x*.519))-.733)
   const glaze=1-min(1,abs(delivery-.717)*2)
   const shade=(.87+.17*r()+.131*cold)*(1-.237*max(0,1-wheel*2)-.164*glaze)
   const y=.006+.004*r()-.002*glaze
   const toe=max(0,1-1.937*max(0,w-.411))
   opacity.push(.964*toe*end)
   row.push(b.pt(X,H(X,z)+y,z,tone,shade))
  }
  if(old)b.band(old,row,false)
  old=row
 }
}
// Staggered blocks, each with a worn arris and a buried skirt. Low
// enough for a laden barrow and for the two original cart approaches.
function patch(ctx,x,z,N,M,a,brick){
 const {H,r,rock:b}=ctx,C=cos(a),S=sin(a)
 const warm=[0x875338,0x976647,0x805036,0x945740,0x835035,0x936447]
 const cold=[0x675145,0x805f48,0x755947,0x826555,0x745c4c]
 const W=brick?.354:.593,D=brick?.191:.347
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
  const U=(i-(N-1)*.5+(j%2)*.5)*W,V=(j-(M-1)*.5)*D
  const edge=max(abs(U)/(N*.5*W),abs(V)/(M*.5*D))
  if(edge>.721&&r()<.171||r()<.016)continue
  const low=[],hi=[],top=[],list=brick?warm:cold,c=list[Math.floor(r()*list.length)]
  const h=.009+.009*r(),w=(.463+.023*r())*W,d=(.439+.042*r())*D
  for(const [u,v]of [[-1,-.67],[-.764,-1],[.786,-1],[1,-.71],[1,.77],[.77,1],[-.877,1],[-1,.719]]){
   const A=u*w*(.951+.067*r()),B=v*d*(.91+.086*r())
   const pt=(m,y,f)=>{
    const X=x+(U+A*m)*C+(V+B*m)*S,Z=z-(U+A*m)*S+(V+B*m)*C
    return b.pt(X,H(X,Z)+y,Z,c,f)
   }
   low.push(pt(1.012,-.012,.56));hi.push(pt(1,h-.004,.88));top.push(pt(.933,h,1.01+.113*r()))
  }
  b.band(low,hi);b.band(hi,top)
  for(let i=2;i<top.length;i++)b.idx.push(top[0],top[i],top[i-1])
 }
}
// A blackened toe on one side of the clay fill, iron-scale spalls and
// flat oak grates covering the runoff from quenching on the other.
function waterbars({metal:b,r,H},x,z,L,a){
 const C=cos(a),S=sin(a)
 const P=(u,v,k)=>{const X=x+C*u+S*k,Z=z-S*u+C*k;return [X,H(X,Z)+v,Z]}
 b.box(...P(0,-.017,0),L,.061,.713,0x342c25,a)
 const n=Math.floor(L/.214)
 for(let i=0;i<n;i++){
  const u=(i-(n-1)*.5)*L/n,V=.016+.004*r()
  b.box(...P(u,V,0),L/n-.029,.035,.628+.039*r(),i%3?0x6d503a:0x886548,a)
  if(i%2===0)for(const s of [-1,1])b.beam(P(u,.027,s*.234),P(u,.038,s*.234),.017,iron,6)
 }
 for(const s of [-1,1])b.box(...P(0,.012,s*.388),L+.086,.045,.112,0x826542,a)
}
export function* forgeApron77(ctx){
 const {ridge,r,fall,broom}=ctx
 apron(ctx)
 yield
 for(const args of [
  [12.968,.867,8,8,.172,false],[12.664,2.858,9,6,.172,true],
  [16.225,.263,5,8,.172,true],[7.966,-1.123,8,6,.154,true],
  [3.69,.973,11,7,-.177,false],[1.216,-.466,9,6,-.191,true],
  [-5.11,-2.713,16,7,-.313,true],[-8.871,-1.277,11,8,.11,false],
  [-14.23,-.551,10,6,-.139,true],[-24.845,-2.37,13,7,.413,false],
  [-29.811,.224,11,7,-.421,true],[-37.247,-8.726,12,9,.341,false]
 ]){patch(ctx,...args);yield}
 waterbars(ctx,9.716,.851,6.361,-1.273)
 waterbars(ctx,-16.883,.318,7.312,-1.291)
 for(const s of [-1,1])for(let x=19.14;x>-34;){
  const l=1.46+4.236*r(),u=x-l
  const z=road(x)+s*(2.261+.926*r()),v=road(u)+s*(2.269+.918*r())
  const dark=(s<0)===(x>0)
  const worn=x>10&&s>0
  ridge(dark?'slag':'thaw',x,z,u,v,.73+.548*r(),(.047+.039*r())*(worn?.4:1),s,.24)
  fall((x+u)/2,(z+v)/2,hypot(l,z-v),.918,atan2(z-v,l),worn?.057:.119,31,dark?'coke':'slate')
  if(x<-22||s>0&&x<8||s<0&&x>10)for(let i=0;i<4;i++){
   const X=x-.65*r(),Z=z+s*(.852+r()*.467),h=.148+.217*r()
   // Leave the crossing between the charcoal kiln and its wood store bare.
   if(x<-22&&s<0)continue
   broom(X,Z,h)
  }
  x=u-.271-r()*.973
  yield
 }
 for(let j=0;j<18;j++){
  const x=15.735-j*2.557,k=j%3===0?-1:1
  fall(x,road(x)+k*(.819+r()*.83),2.118,.544,.26,.052,17,'coke')
 }
 for(let i=0;i<bench77.length;i++){yield;kit(ctx,i)}
}
