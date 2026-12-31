// From the crown to the lower escarpment, the collision samples follow the
// same axis and taper as the sculpted wood, including on the outer rim.
import {Vector3,CatmullRomCurve3} from '../vendor/three.module.min.js'
import {skyBase} from '../atlas.mjs.js'
import {limb} from './sylvan.mjs.js'
import {random,tau,shade} from '../sculpt.mjs.js'
const {min,max,sin,cos,abs,floor,hypot,ceil}=Math
const wood=[0x564331,0x674c38,0x5a402d,0x6b543d,0x735943]
const green=[0x3b6737,0x4c772e,0x28533b,0x55793a,0x4e7338,0x456431,0x688b43,0x344e2d]
const H=(a,R,y)=>[sin(a)*R,y,cos(a)*R]
const mix=(a,b,f)=>a+f*(b-a)
// Smaller lateral boughs belong to the 14 existing load bearing limbs.
// Grow below and above the main axis at different ages. No change to the
// seeded upper crown, the base of the tree or the high swallow roost.
function whorls(mesh,arm,index,stop,rows){
 const limbLine=new CatmullRomCurve3(arm.map(k=>new Vector3(...k)),false,'centripetal')
 const rnd=random(59377+index*1379)
 const count=3+floor(3*rnd())
 for(let j=0;j<count;j++){
  const side=(j+index)%2?1:-1
  const t=.47+.41*(j+.64*rnd())/count
  const start=limbLine.getPoint(t)
  const axis=limbLine.getTangent(t)
  const right=new Vector3(axis.z,0,-axis.x).normalize().multiplyScalar(side)
  const rise=j===0?1:j===1?-1:rnd()>.44?1:-1
  const width=(.59+.6*rnd())*(9.6-6.48*(t-.52))
  const len=(.78+.48*rnd())*(105-48*(t-.55))
  function pos(u,v,h){
   const p=start.clone().addScaledVector(axis,len*u).addScaledVector(right,len*v)
   p.y+=len*h;return p.toArray()
  }
  const curve=.23+.27*rnd(),v=.19+.23*rnd()
  const k0=pos(.26,.144,-.021+rise*.127)
  const k1=pos(.44,curve,rise*.159)
  const k2=pos(.706+v*.31,curve+.106,rise*.226+.10)
  const top=pos(.84+.38*rnd(),curve+v,.288+.229*rise+.094*rnd())
  const split=pos(.67,curve+v*1.33,rise*.244-.047)
  const tail=pos(.85,curve+v*1.77,rise*.27+.144)
  const tip=pos(.537,curve+v*.58,rise*.165-.152)
  const end=pos(.64,curve+v*1.2,rise*.177-.114)
  function fit(path,w,n,spin){
   limb(mesh,path,t=>w*(.97-.85*t+.104*cos(6.72*t+spin)),n,7,.331*index+spin,wood[(j+index)%wood.length],j%3===2)
   const line=new CatmullRomCurve3(path.map(p=>new Vector3(...p)),false,'centripetal')
   for(let i=0;i<=n;i++){
    const t=i/n,c=line.getPoint(t),r=w*(1.056-.82*t)
    stop(c.x,c.z,r,c.y-r,c.y+r)
   }
  }
  fit([start.toArray(),k0,k1,k2,top],width,14,t)
  fit([k1,split,tail],width*.553,7,t+.47)
  if(j%2)fit([k1,tip,end],width*.437,6,t-.48)
  const leaf=green[floor(rnd()*green.length)]
  function crown([x,y,z],w){
   const a=rnd()*tau,depth=.71+.367*rnd()
   const h=(.445+.199*rnd())*w
   rows.push([x,y,z,w,h,w*depth,leaf,a])
   stop(x,z,w*.93,y-h*.93,y+h*.95)
   for(let r=0;r<7;r++){
    const q=a+r*2.39496,W=w*(.311+.333*rnd()),d=(.551+.414*rnd())*(r%2?1:.839)
    const u=x+cos(q)*d*w,f=z+sin(q)*d*w*depth
    const b=y+h*(.36+.58*cos(2*q)+.27*rnd())
    rows.push([u,b,f,W,W*(.52+.22*rnd()),W*(.69+.26*rnd()),shade(leaf,.67+.58*rnd()),q,.128*sin(q)])
   }
  }
  crown(top,len*(.241+rnd()*.163))
  crown(tail,len*(.133+.195*rnd()))
  if(j%2)crown(end,len*(.147+.051*rnd()))
 }
}
export function arbor(b,crowns,ivy,stop,pad,roofs,coppice=[]){
 function anchor(az,ring){
  let score=Infinity,target
  for(const [x,y,z,r,h] of roofs){
   // Keep the open fan of the east garden and the sky bridge.
   if(x>91&&z>-51&&z<44)continue
   const d=hypot(x-ring*sin(az),z-ring*cos(az))-.4*r
   if(d>=score)continue
   score=d;target=[x,skyBase+y+h-2.43,z]
  }
  return target
 }
 const seed=random(981384),pick=ar=>ar[floor(seed()*ar.length)]
 const grow=(path,w,n=24,grain=12,col=pick(wood),moss=false)=>{
  const spline=new CatmullRomCurve3(path.map(p=>new Vector3(...p)),false,'centripetal')
  const diameter=t=>{
   const q=t*(w.length-1),i=min(w.length-2,floor(q))
   return mix(w[i],w[i+1],q-i)
  }
  limb(b,path,diameter,n,grain,seed()*tau,col,moss)
  // Root flutes follow the same path and remain embedded in the trunk.
  // Select windward cords by radius. Their tips split as the fibre turns
  // toward a branch. Do not perturb the approved heights and bird perches.
  if((w[0]>=42&&w[w.length-1]<23)||(w[0]>=34&&path.length>=6)){
   const twist=.49*sin(path[1][0])+.12
   for(let j=0;j<(w[0]>=42?4:6);j++){
    const out=[],width=[]
    const side=new Vector3(0,-1,0)
    for(let i=0;i<=10;i++){
     const t=(i+.11)/10.19
     const d=spline.getTangent(t),u=spline.getPoint(t)
     if(abs(d.dot(side))>.988)side.set(0,0,1)
     side.addScaledVector(d,-side.dot(d)).normalize()
     const theta=j*(w[0]>=42?1.557:1.034)+.49*t+.35*sin(4.2*t+twist+1.1*j)
     const away=side.clone().applyAxisAngle(d,theta)
     const R=diameter(t)
     const size=R*(.051+.096*sin(Math.PI*t)**.63+.026*cos(3.6*j+4*t))
     u.addScaledVector(away,R*(.844+.083*sin(t*4.53+j)+.09*sin(Math.PI*t)))
     out.push(u.toArray());width.push(size)
    }
    const rib=f=>{
     const t=f*10,i=min(9,floor(t))
     return mix(width[i],width[i+1],t-i)
    }
    limb(b,out,rib,w[0]>=42?16:23,7,j+twist,wood[(j+1)%wood.length],false)
   }
  }
  for(let i=1;i<path.length;i++){
   const x=path[i-1],z=path[i]
   const K=ceil(hypot(x[0]-z[0],x[2]-z[2],x[1]-z[1])/max(1.3,(w[i]+w[i-1])*.55))
   for(let j=0;j<K;j++){
    const t=(i-1+j/K)/(path.length-1),o=spline.getPoint(t),r=diameter(t)
    stop(o.x,o.z,r*1.013,o.y-1.1*r,o.y+r)
   }
  }
 }
 // One massive, hollowed-out trunk. The lower forks take compression in
 // the lee, longer flatter limbs fan out over the windward ramparts.
 // The crown now grows from the actual ancient trunk in the moon garden.
 // At 1332 the visitor walks within 40 m of its heart. The old 92 m
 // stump occupied that entire garden and blotted out the landings.
 grow([[12,1352,5],[10,1389,6],[6,1455,1],[21,1488,-17],[16,1564,-6]],[25,50,60,50,22],34,35)
 for(let i=0;i<14;i++){
  const a=.244+(i+seed()*.41)*tau/14
  const p=(d,y,j=0)=>H(a+j,d,y)
  const bend=.048+.26*sin(i*2.8),f=seed()
  const wide=sin(3*a)*54+cos(7*a+1.4)*47
  const R=338+161*f+wide
  const h=1427+47*(1-f)+18*cos(5*a)
  const arm=[p(26,1400),p(59,1418,.141),p(91,h-25,bend),
    p(139,h-6,bend*.43),p(.63*R,h+14,.19*bend),p(.86*R,h+14+29*f,bend*.61),p(R,h+48,bend*.747)]
  grow(arm,[36,34,29,26.8,20.3,13.8,5.72],29,18)
  whorls(b,arm,i,stop,coppice)
  // Upper buttresses arch above the old roads, then enter the round
  // towers. Their exposed lower lengths are grown on the actual masonry.
  const p1=p(66,1427,.074),p2=p(103,1397,.063)
  const buttress=anchor(a,119)
  const trunk=[p(33,1431,.2),p1,p2,[buttress[0]*1.036,buttress[1]+32,buttress[2]*1.023],buttress]
  grow(trunk,[32,23,16,8.43,3.55],23,14)
  if(i%2===1){
   const toe=anchor(a+.196,164)
   grow([p2,H(a+.148,138,1392),[toe[0]*1.024,toe[1]+34,toe[2]*.99],toe],[9,6.1,4,1],15,9)
  }
  const bud=(q,u,w,z=0)=>{
   const [x,y,v]=q,fx=sin(u),fz=cos(u)
   const tone=pick(green)
   for(let m=0;m<5;m++){
    const alpha=u+2.4*m,vary=.64+.46*seed(),D=m===0?0:w*(.55+.34*seed())
    let W=w*(m?(.45+.38*seed()):1),h=w*(m?.309+seed()*.161:.553)
    const X=x+D*sin(alpha)+.1*w*fx,Z=v+D*cos(alpha)+.1*w*fz,Y=y+z+.31*w*sin(alpha*2)+w*.337
    const tint=shade(tone,.815+.251*vary+.11*sin(2*alpha))
    crowns.push([X,Y,Z,W*1.12,h,W,tint,u])
    stop(X,Z,W*.954,Y-h*.883,Y+h*.875)
   }
  }
  for(const j of [-1,1]){
   const A=.187*j+bend*.36+sin(a*4)*.053,L=R*(.93+.21*seed())
   const foot=arm[4],knee=p(L*.768,h+21+11*seed(),A*.859)
   const end=p(L,h+41+seed()*47,A)
   grow([foot,knee,p(L*.911,knee[1]+7,A+.038),end],[14.5,10.63,5.72,1.95],15,10)
   bud(end,a+A,54+seed()*48)
   if((j>0&&i%3)||i%4===0){
    const elbow=p(335+seed()*56,h+105+seed()*44,A*.88)
    grow([arm[3],p(221,h+57,A),p(267,h+65,A*.59),elbow],[24,19,11,3],13,10)
    bud(elbow,a,87+seed()*48)
   }
  }
  const deep=p(128+seed()*159,1563+40*seed(),bend)
  grow([arm[1],p(96,1474,.113),p(124,1515,.157),deep],[36,27,18.6,4],18,11)
  bud(deep,a,76+seed()*51)
  if(i%4===0)bud(p(54,1614+21*seed()),a,72+seed()*48)
 }
 // Two weathered roots flow to the deck and separate before reaching the
 // salt spray. No mirror pair crosses the central 120 m arrival lane.
 for(const s of [-1,1]){
  const P=(u,t,y)=>H(pad+s*u/t,t,y)
  const spine=s<0?
   [[89,636,886],[74,675,895],[70,689,881],[77,693,851],[91,713,827],
    [133,734,810],[151,772,814],[145,811,808],[139,828,798],[126,832,753],[108,808,714],[82,790,644]]:
   [[121,628,886],[125,672,893],[132,694,874],[115,698,852],[109,711,825],[101,732,814],
    [93,763,811],[107,791,803],[128,813,795],[151,842,737],[163,830,712],[176,817,668]]
  grow(spine.map(([u,t,y])=>P(u,t,y)),[18,15,12,11,9,7.4,6.1,5,4.33,2.7,1.45,.37],51,16)
  for(let j=1;j<=5;j++){
   const pickSide=j%2===0?1:-1,t0=1+floor(j*.862),Q=[]
   for(let q=t0;q<=min(spine.length-1,t0+6);q++){
    const [u,t,y]=spine[q],f=(q-t0)/6
    if(q===t0)Q.push(P(u,t,y))
    else Q.push(P(max(68,u+pickSide*(9*f+.524*j)+sin(f*6.6+j)*5.1),t+4*sin(q*3+j)+f*(j===5?-18:9),y+(.7-f)*7.1))
    if(q<7&&seed()<.75){
     const [x,y,z]=Q[Q.length-1],w=(.6+seed())*(14-q)
     ivy.push([x,y+w*.57,z,w*.864,w*.71,w*1.39,pick(green),j])
    }
   }
   const last=Q[Q.length-1];last[1]-=Q.length===7?8:17
   const widths=Q.map((_,k)=>max(.225,(6.74-j*.38)*(1-k/(Q.length-1))))
   grow(Q,widths,Q.length*4,11,pick(wood),j===3)
  }
  for(const j of [-1,1,2]){
   const [a,b,d]=spine[4],n=s<0?77:111
   const q=j<0?119:161
   grow([P(a,b,d),P(a+18*j,724,818),P(max(68,n+42*j),754,815),P(q+29*j,775,808)],[5.1,4.33,2.418,.91],17,10)
  }
 }
}
