import {batch,sin,cos,tau} from '../sculpt.mjs.js'
import {limb} from './sylvan.mjs.js'
import {beginGirth,endGirth,ancientGrain} from './ancient-grain.mjs.js'
import {ashlar} from './sky-ashlar.mjs.js'

const ivy=[0x49742a,0x749331,0x93aa40,0x628839,0x335d2b]
const roses=[0xffad80,0xff8e8d,0xfadecd],butter=[0xffbd38,0xffdc72,0xffedbf],cream=[0xffefd2,0xfff4df,0xf8d4c8]
const brush=T=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const blade=(g,p,a,h,w,k,c)=>{
 // One continuous fold. The leaf tips dip while their midribs catch light.
 const [x,y,z]=p,u=cos(a),v=sin(a)
 const q=(l,d,s,b)=>g.pt(x+u*l+v*d,y+s,z+v*l-u*d,c,b)
 const A=q(0,0,0,.46),B=q(h*.51,-w,k*.64,.79),C=q(h*.46,0,k*.64+w*.49,1.2)
 const D=q(h*.58,w,k*.61,.87),E=q(h,0,k-.35*w,1.04)
 g.idx.push(A,B,C,A,C,D,C,B,E,D,C,E)
}
function blossom(g,p,w,c,a,tilt=.72){
 // A cup of petals around an ochre eye. Rotate the flower towards
 // its source of light, not a billboard tied to the player's view.
 const [x,y,z]=p,u=cos(a),v=sin(a),S=sin(tilt),C=cos(tilt)
 const local=(dx,dz,h)=>[x+w*(v*dx+u*(C*dz+S*h)),y+w*(C*h-S*dz),z+w*(-u*dx+v*(C*dz+S*h))]
 const petal=(t,d,h)=>local(cos(t)*d,sin(t)*d,h)
 const cone=g.pt(...local(0,0,.196),0xffca4c,1.14)
 const calyx=g.pt(...p,0x91a347,.84)
 for(let k=0;k<5;k++){
  const t=k*tau/5+a,t1=t-.628319,t2=t+.628319
  const root=g.pt(...petal(t1,.244,.069),0xe2a244,.79)
  const elbow=g.pt(...petal(t2,.244,.069),0xd68a32)
  const A=g.pt(...petal(t1,.518,.251),c,.91),B=g.pt(...petal(t-.291,.932,.477+.115*sin(a+k)),c,1.32)
  const C=g.pt(...petal(t+.219,.994,.375+.127*cos(a+k)),c,1.19),D=g.pt(...petal(t2,.618,.318),c,1.07)
  g.idx.push(cone,root,elbow,calyx,elbow,root,root,A,B,root,B,C,root,C,elbow,elbow,C,D)
 }
}
function drape(g,points,n,w,r,c,flowers=0){
 const at=t=>{
  const u=Math.min(points.length-1.00001,t*(points.length-1)),i=Math.floor(u)
  return points[i].map((x,j)=>x+(points[i+1][j]-x)*(u-i))
 }
 for(let j=1;j<points.length;j++)g.beam(points[j-1],points[j],w*.052,0x595d2b,3,w*.029,false)
 const offset=r()*tau
 for(let k=0;k<n;k++){
  const t=(k+.33)/n,p=at(t),a=k*2.418+offset
  const l=w*(.516+.533*r())*(1-.54*t**3)
  blade(g,p,a,l,.394*l,l*(.357-.928*t+.51*r()),c[k%c.length])
  if(flowers&&k%4===1)blossom(g,p,l*.38,flowers[k%flowers.length],a,1.15)
 }
}
export function lampGarden(T,gate,approach,r){
 const plants=batch(),crowns=batch()
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const x=side*4,z=5+i*6,initial=tau*r(),hue=[cream,butter,roses,cream][i]
   // A small rooting seam at the shoulder of the plinth. Keep the
   // original collision circle and the open square cap for the swifts.
   for(let k=0;k<5;k++){
    const a=initial+k*1.23
    if(k===3&&i%2)continue
    const P=(t,y,d)=>[x+cos(t)*d,y,z+sin(t)*d]
    const p=P(a,.177,.496),top=P(a+.06,.33+.31*r(),.519)
    const t=top[1]
    plants.beam(p,top,.012,0x69833b,4,.006,false)
    for(let j=0;j<10;j++){
     const a1=a+(r()-.5)*.626
     blade(plants,P(a1,.177,.492),a1+(r()-.5)*2.65,.127+.106*r(),.062,.046+.139*r(),ivy[j%5])
    }
    for(let j=0;j<3;j++){
     const a1=a+j*2.39,h=t-(.087+.152*r())
     blade(plants,P(a+.04,Math.max(.186,h),.512),a1,.113,.039,.043,ivy[j])
    }
    blossom(plants,top,.078+.035*r(),hue[k%3],a,.69+.43*r())
    if(k%2){
     const second=P(a-.123,t-.095,.527)
     plants.beam(p,second,.008,0x536f37,3,.004,false)
     blossom(plants,second,.079,hue[(k+1)%3],a-.88)
    }
   }
  }
  for(const face of [-1,1]){
   // Keep the chain pulleys, glazed clock and actual aperture unobscured.
   for(let k=0;k<7;k++){
    const x=side*(k<3?3.2+.276*k:5.29+.277*(k-3))
    const len=(k===2||k===5?3.64:1.65)+.82*r()
    const pts=[[x,10.62,face*1.85],[x,10.862,face*2.18],[x+.13,10.451,face*2.47]]
    for(let j=1;j<=4;j++)pts.push([x+.2*sin(.944*j+k),10.45-j*.25*len,face*(2.46+.076*cos(j+k))])
    drape(crowns,pts,24,.324+.161*r(),r,ivy,k%3===0?butter:null)
   }
  }
 }
 const mat=brush(T)
 plants.attach(approach,mat,'燈腳石縫的白花、金盞與野薔薇')
 crowns.attach(gate,mat,'升降門冠垂枝')
}

function bedRoots(T,g,beds,s,z,d,r){
 // The root follows the shoulder of an existing pillar, clears the
 // passage overhead and only touches down in the raised bed.
 const P=(x,y,v)=>[x*s,y,z+d*v]
 const bias=sin(z*.21+s*1.43)
 const path=[P(25.33,14.18,7.37),P(24.08+.55*bias,13.35,4.21),P(23.41,10.94,1.88+.57*bias),
  P(22.86,8.83,.67),P(21.34,6.59,-.68-1.48*bias),P(18.81,4.73,-1.21-.83*bias),P(17.57,3.17,-2.11),
  P(17.24,1.58,-3.02),P(15.61,.32,-4.22)]
 const seed=r()*tau
 const wood=s<0?0x946a47:0x8c674e
 const width=t=>.936-.48*t+.496*Math.exp(-((t-.754)**2)*79)-.31*t**9
 limb(g,path,width,32,16,seed,wood,true)
 // Buttresses rotate around the actual tangent of the trunk. Their
 // shadows and negative spaces survive when seen end on from the pier.
 const stem=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
 for(let k=0;k<4;k++){
  const a=seed+tau*k/4,ribs=[path[0]]
  const side=new T.Vector3(1,0,0)
  for(let j=1;j<16;j++){
   const t=j/16,q=a+(k%2?5.7:8.71)*t+.31*sin(12*t+a)
   const p=stem.getPoint(t),axis=stem.getTangent(t)
   side.addScaledVector(axis,-axis.dot(side)).normalize()
   const cross=new T.Vector3().crossVectors(axis,side)
   const radius=width(t)*(.994+.147*sin(9*t+a))
   ribs.push(p.addScaledVector(side,radius*cos(q)).addScaledVector(cross,radius*sin(q)).toArray())
  }
  ribs.push(path.at(-1))
  limb(g,ribs,t=>(k===0?.391:.253)*(1-.49*t)+.051*sin(t*9+a),27,7,a,k%2?0x654530:0xb0885e,k%2===0)
 }
 const branch=[path[4],P(19.57,5.91,-2.74),P(17.38,4.63,-4.79+bias),P(17.94,2.87,-5.22),
  P(18.41,1.93,-6.28),P(16.97,.42,-7.81)]
 limb(g,branch,t=>.58-.37*t+.072*cos(t*tau),21,10,seed+.27,0x7c5135,true)
 limb(g,[branch[1],P(17.054,5.06,-3.928),branch[3],P(18.99,1.25,-5.71),P(19.59,.34,-7.56)],t=>.269-.189*t,17,7,seed+.61,0xb38852,false)
 for(let j=0;j<7;j++){
  const p=(j%3===0?branch[1]:path[j%3+2]),x=p[0]-s*(.52+.29*r()),v=p[2]+(r()-.5)*1.17
  const drop=(1.27+1.75*r())*(j%3===0?.67:1)
  const pts=[p,[x,p[1]+.22,v],[x-s*.357,p[1]-.39,v+.147],[x-s*.421,p[1]-.68*drop,v-.127],
    [x-s*.29,p[1]-drop,v+.056]]
  drape(beds,pts,19,.322+.198*r(),r,ivy)
 }
 for(let k=0;k<4;k++){
  const tip=[[-.49,-6.91],[1.89,-6.37],[2.63,.31],[-1.91,.476]][k]
  const u=17.55+tip[0],v=tip[1]
  const p=[path[5],P(17.73+.36*tip[0],2.57,-2.79+v*.226),P(u,1.14,v*.78-.7),P(u,.31,v)]
  limb(g,p,t=>.357*(1-.87*t),13,7,seed+k,wood,true)
 }
}
function blossomBank(g,s,z,offset,hue,r,dense){
 const x=s*(14.83+offset),h=1.13+r()*.54
 const n=dense?14:9
 const start=[x+s*.39,.441,z+.08],joint=[x,h-.225,z]
 g.beam(start,joint,.062,0x695733,5,.027,false)
 const a=Math.atan2(-.61,-s)
 for(let j=0;j<n;j++){
  const f=j*2.3993,w=Math.sqrt((j+.4)/n)
  const p=[x+.617*w*cos(f),h+.37*(1-w)+.17*r(),z+.862*w*sin(f)]
  g.beam(joint,p,.015,0x537634,3,.009,false)
  for(let k=0;k<2;k++){
   const u=f+2.399*k
   const base=[p[0]-.086*cos(f),p[1]-.069,p[2]-.103*sin(f)]
   blade(g,base,u,.217+r()*.259,.127,r()*.257-.145,ivy[(j+k)%ivy.length])
  }
  blossom(g,p,(dense?.124:.099)+.112*r(),hue[j%hue.length],a+(r()-.5)*2.45,.45+.92*r())
 }
}
function coping(b,surface,r){
 // Stone joints return around the two ends and the corners of each bed.
 // New courses sit on the old wall, inside the same 7.326 m footprint.
 const block=(x,z,w,d)=>{
  const cap=.755+.039*r()
  const outline=(e,h)=>[[x-w+e,h,z-d+e],[x+w-e,h,z-d+e],[x+w-e,h,z+d-e],[x-w+e,h,z+d-e]]
  const A=outline(0,.638),B=outline(0,cap-.039),C=outline(.039,cap)
  const tint=r()>.31?0xe3c699:0xcab289
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   b.quad(A[i],A[j],B[j],B[i],tint,.77)
   b.quad(B[i],B[j],C[j],C[i],tint,.91)
  }
  b.quad(...C,tint,1.07)
 }
 for(const s of [-1,1])for(const [lo,hi] of [[-37.7,-14.4],[-2.18,24.86]]){
  const a=lo+.348,length=hi-lo-.696,N=Math.round(length/1.73),step=length/N
  for(let j=0;j<N;j++){
   const x=s*14.143,z=a+step*(j+.5)
   block(x,z,.295,.5*step-.013)
   if(j%3===1)continue
   const u=s*14.28
   drape(surface,[[u,.708,z],[s*14.073,.862,z+.22],[s*13.93,.862,z+.496],
    [s*13.957,.797,z+.711]],9,.137,r,ivy,j%3===2?butter:null)
  }
  for(const edge of [lo,hi])for(let j=0;j<5;j++)block(s*(14.581+1.46*j),edge+.046*(edge===lo?1:-1),.72,.29)
 }
}
function seaWall(g,bark,stone,r){
 const R=816.9,origin=Math.hypot(363,670)
 const at=(x,y,q=0)=>[(R+q)*sin(x/R),y,(R+q)*cos(x/R)-origin]
 for(let j=-4;j<=4;j++){
  const x=j*9.28,h=1.406+.11*cos(j*4*5.37)
  const Q=(u,y,d)=>at(x+u,y,d)
  // The old lamp or solid coping remains on top of a moulded pier.
  // Return the sides so the corbel still reads when walking along it.
  const pier=(a,b,c,d,hue)=>{
   const A=[Q(-a,b,-a),Q(a,b,-a),Q(a,b,a),Q(-a,b,a)]
   const B=[Q(-c,d,-c),Q(c,d,-c),Q(c,d,c),Q(-c,d,c)]
   for(let i=0;i<4;i++){
    const n=(i+1)%4
    stone.quad(A[i],A[n],B[n],B[i],hue,i?.83:1)
   }
  }
  pier(.507,h-.255,.595,h-.161,0x988164)
  pier(.595,h-.161,.595,h-.126,0xe6d9af)
  pier(.595,h-.126,.566,h-.073,0xba9465)
  pier(.567,.178,.567,.275,0x93836a)
  pier(.567,.275,.52,.323,0xd3c098)
  const face=(u,y)=>Q(u,y,-.577)
  const dial=face(.006,.856)
  g.beam(Q(0,.857,-.536),Q(0,.857,-.593),.204,0xa88251,12,.174)
  g.beam(Q(0,.857,-.597),Q(0,.857,-.614),.148,0x456756,12,.137)
  for(let k=0;k<4;k++){
   const a=k*tau/4
   const v=(l,w)=>Q(cos(a)*l+sin(a)*w,dial[1]+sin(a)*l-cos(a)*w,-.617)
   g.quad(v(.042,-.047),v(.131,0),v(.042,.047),v(0,0),0xe4c687)
  }
  // The existing rail is inset 3.1 metres from the cliff. Follow the
  // exposed shelf before descending over both lower cornices.
  if(Math.abs(j)===1||Math.abs(j)===3){
   const p=[at(x,.52,.442),at(x+.6,.192,1.28),at(x+1.2,.243,2.96),at(x+.81,-.54,3.831),
    at(x+.97,-2.34,5.55),at(x+1.19,-5.17,6.62),at(x-.237,-8.92,6.29),at(x-.15,-13.3,3.04)]
   limb(bark,p,t=>.33+.357*sin(t*3.28)-.237*t,29,11,j*.738,0x987150)
   for(let k=0;k<2;k++){
    const q=p.map(([u,y,z],i)=>[u+.46*sin(1.53*i+k*2.63),y+.04,z+.26*cos(i+k)])
    limb(bark,q,t=>.19-.13*t,19,6,j*1.7+k,0xaa8257)
   }
  }
  for(let k=-2;k<=2;k++){
   const b=x+.7*k+.113*cos(j+k),t=k===0?h+.09:1.134
   const m=k===0?.66:.286
   drape(g,[at(b,t-.104),at(b,t+.113,m),at(b-.127,t-.344,m+.108),
    at(b+.194,.278,m+.247),at(b+.477,.147,1.35)],18,.343,r,ivy,(k+j)%3?null:cream)
  }
  const side=j%2?1:-1
  for(let k=0;k<3;k++){
   const off=side*(.918+k*.49+.1*r())
   drape(g,[Q(off,1.052,0),Q(off,1.228,-.126),Q(off+.151,.97,-.289),
    Q(off+.191,.618+.242*r(),-.35)],14,.214,r,ivy)
   const hue=[roses,butter,cream][Math.abs(j)%3]
   for(let i=0;i<4;i++){
    const t=off+(r()-.5)*.37
    const p=Q(t,1.203+.271*r(),-.162+.147*r())
    g.beam(Q(t,1.082,0),p,.013,0x658339,3,.007,false)
    blossom(g,p,.103+.049*r(),hue[i%3],-1.75+.8*r(),.82+.385*r())
   }
  }
 }
}
export function garden77(T,structure,garden,parapet,r){
 const roots=beginGirth(batch()),beds=batch(),offshore=batch(),stone=batch()
 roots.girth.scale=1.71
 bedRoots(T,roots,beds,1,15,1,r)
 bedRoots(T,roots,beds,-1,0,-1,r)
 bedRoots(T,roots,beds,-1,-30,-1,r)
 bedRoots(T,roots,beds,1,-15,1,r)
 for(const s of [-1,1]){
  // Deliberate intervals of foliage between the stands. Leave both
  // corridor mouths and the entire centreline clear for the landing.
  for(const [j,z] of [-36.1,-33.8,-27.7,-24.44,-22.72,-17.96,-15.79,-.96,2.54,5.12,9.91,13.08,14.93,18.62,22.84].entries()){
   const hue=[cream,roses,roses,butter,cream,butter,roses][(j+(s+1)*2)%7]
   blossomBank(beds,s,z,.54*r(),hue,r,j%3!==0)
  }
 }
 coping(stone,beds,r)
 seaWall(offshore,roots,stone,r)
 endGirth(roots,roots.attach(structure,ancientGrain(true),'穿拱垂根與海崖古藤',true))
 const mat=brush(T)
 beds.attach(garden,mat,'花台・背陰粉薔薇與迎風金盞')
 offshore.attach(parapet,mat,'海堤・風剪垂枝')
 stone.attach(garden,ashlar('pier'),'庭牆與海欄・收邊壓石')
}
