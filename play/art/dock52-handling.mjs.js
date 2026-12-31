import {batch,shade,sin,cos,tau,PI,hypot,max,min} from '../sculpt.mjs.js'
import {ropes,ease} from '../quays.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {iron,ore,steel,zinc,ochre,wax,tar,oak,pale,districtParts,hawser,sheave,bundle} from './dock52-craft.mjs.js'
// Both ends of the lifting line are measured. The ship has a clear
// hatch; the old forward derrick occupied the load's path at z=66.
const mastX=-46,mastZ=43,holdX=-52,holdZ=72,deck=5.125,reach=.307
const shipZ=84,nose=0x214357,red=0xa03928
const rolling=t=>.017*sin(.85*t),rising=t=>.11*sin(1.4*t)
const track=(Y,u)=>[mastX-6*u,Y+17.85+13.46*u,mastZ+29*u]
function coastalShip(o,detail){
 const b=batch(),f=batch(),X=holdX,Z=shipZ
 const shell=(s,u,v)=>{
  // The cut reaches draft only after z=59. Shorten the bow and rake
  // the forefoot up into the stem, rather than burying it in the yard.
  const rake=ease((-u-.75)*4)
  return [s*(6.1+v*.23)*(1-.955*Math.pow(Math.abs(u),4)),v+1.64*u**4+2.1*rake*(1-ease((v+2.6)/5)),33*u+5*rake]
 }
 for(const s of [-1,1])for(let j=0;j<24;j++){
  const p=(u,v)=>shell(s,u,v),a=j/12-1,c=a+1/12
  for(const [l,h,color] of [[-2.6,.82,0x8a3826],[.82,4.14,nose],[4.14,4.43,pale],[4.43,5.12,nose]])
   b.quad(p(a,l),p(a,h),p(c,h),p(c,l),color,.94+.064*cos(j))
  b.quad(p(a,4.8),[0,p(a,4.8)[1],p(a,4.8)[2]],[0,p(c,4.8)[1],p(c,4.8)[2]],p(c,4.8),0x96674b)
  if(j>1&&j<22){
   f.beam(p(a,4.83),p(a,5.89),.054,pale,4)
   f.beam(p(a,5.89),p(c,5.89),.043,ochre,5)
   if(j%2===0){
    const [x,y,z]=p(a,3.71)
    f.beam([x-.14*s,y,z],[x+.112*s,y,z],.371,zinc,9)
    f.beam([x+.094*s,y,z],[x+.127*s,y,z],.284,iron,9)
   }
  }
 }
 // Curved flying bridge, line of ventilators, belted steel funnel.
 b.box(0,7.02,13,10.79,4.76,13.4,0xeadabd)
 b.box(0,9.4,13,11.64,.32,14.62,0x813e2e)
 b.box(0,10.97,9.5,9.82,3.08,4.8,0xdbc6a1)
 b.box(0,12.65,9.3,10.78,.33,5.58,steel)
 for(const s of [-1,1]){
  b.box(s*4.91,11.39,9.5,.14,1.53,4.15,nose)
  for(let j=0;j<7;j++){
   b.box(s*5.407,7.42,8+j*1.64,.086,1.17,1.08,iron)
   b.box(1.31*(j-3),11.41,9.5+s*2.4,1.07,1.54,.13,nose)
  }
  const u=s*4.34
  b.beam([u,9.42,16],[u,12.2,16],.46,pale,8)
  b.beam([u,12.2,16],[u,12.44,15.34],.485,pale,10,.74)
  f.beam([u,12.43,15.33],[u,12.45,15.28],.602,red,10)
  for(let j=0;j<8;j++){
   const z=6.4+j*1.87
   f.box(s*5.65,10.03,z,.071,1.02,.077,pale)
   if(j<7)f.box(s*5.65,10.51,z+.935,.064,.071,1.87,pale)
  }
  f.beam([s*3.12,9.64,18.25],[0,16.86,16.6],.043,iron,4)
  for(const u1 of [-14,11]){
   const a=shell(s,u1/33,5.15)
   f.beam(a,[a[0]+s*.15,1.2,u1],.042,tar,5)
   f.ell(a[0]+s*.16,2.62,u1,.47,1.173,.41,0x5a4437,8,5)
  }
 }
 for(const [lo,hi,r,c] of [[9.4,14.68,1.59,red],[14.67,15.84,1.54,pale],[15.84,17.36,1.5,red],[17.36,18.16,1.57,iron]]){
  const P=y=>[0,y,16+.124*(y-9.4)]
  b.beam(P(lo),P(hi),r,c,16,r-.04)
 }
 // The foremast and stays are all outside the hatch line.
 b.beam([-3.63,4.86,-17.2],[-3.63,21.41,-17.2],.273,oak,8,.141)
 b.beam([-3.63,7.05,-17.2],[-4.44,13.22,-7.87],.25,ochre,7,.17)
 b.beam([-3.63,20.9,-17.2],[-4.44,13.22,-7.87],.052,iron,5)
 for(const k of [-1,1])ropes(f,[-3.63,20.93,-17.2],[4.46*k,5.89,-21.21],.34,.037,steel)
 f.beam([-5.3,18.38,-17.2],[-2,18.38,-17.2],.089,pale,6)
 for(const u of [-3.91,0,3.91])for(const v of [-12,-8,-4,.1]){
  if(!u&&v===-12)continue
  const h=1.58+.52*cos(v*1.7+u)
  bundle(b,u,4.95,v,3.19,h,3.41,o.pick([0xab774e,0xac8c6b,0x915838]))
  if(v> -6&&u> -2)bundle(b,u,4.97+h,v,3.09,1.38,3.29,0x66796e)
 }
 b.box(0,(4.8+deck)/2,-12,3.82,deck-4.8,3.62,iron)
 for(const s of [-1,1]){
  b.box(s*1.83,deck+.105,-12,.1,.21,3.52,ochre)
  b.box(0,deck+.105,-12+s*1.73,3.64,.21,.102,ochre)
 }
 const hull=o.part(b,'南岸・沿海貨輪')
 hull.position.set(X,0,Z)
 const small=f.attach(hull,o.mat.trim,'舷側護索',false)
 o.plans.push((d,q)=>{small.visible=d<(q?288:182)**2;hull.castShadow=d<278**2})
 o.lot(X,Z+1.55,13.18,52.8,-1.6,13.2)
 o.solid(X-3.63,Z-17.2,.47,4,21.58)
 o.solid(X,Z+16,1.88,9.36,18.4)
 // The landward endpoints of the springs share the pier's actual posts.
 const berth=wharfs.find(v=>v.id===17&&v.u===-33)
 for(const [j,u] of [[8,-.36],[17,.46]]){
  const D=1+4.2*j,A=shell(1,u,5.01)
  ropes(detail,[berth.u-berth.width*.5+.28,berth.at(D)+.68,berth.v+D],[X+A[0],A[1],Z+A[2]],.62,.067,wax)
 }
 o.motions.push((a,t)=>{hull.position.y=rising(t);hull.rotation.z=rolling(t)})
}

function tower(o,t,n,Y){
 const x=mastX,z=mastZ,H=Y+14.2,apex=H+20.9,b=o.main
 const blue=0x34616a,sienna=0x99422c
 o.mark(x,z,11.43,9.48,.59)
 // Portal shoes, journals, twin girders and open underside. The only
 // deck is behind the plumb line, including at the shore pickup point.
 for(const s of [-1,1]){
  const u=x+s*5.26
  t.box(u,Y-.75,z,1.66,2.23,14.52,0x736961)
  t.box(u,Y+.37,z,.46,.19,14.49,iron)
  o.lot(u,z,1.62,14.51,Y-2.3,Y+.51)
  for(const k of [-1,1]){
   const p=(a,dx=0,dz=0)=>[x+s*(5.26-2.56*a+dx),Y+1.58+12.11*a,z+k*(4.83-2.48*a+dz)]
   const foot=p(0),toe=foot[2]
   t.box(u,Y+1.66,toe,1.39,.67,3.38,sienna)
   t.box(u,Y+1.97,toe,1.61,.21,3.58,ochre)
   o.solid(u,toe,1.04,Y-1,Y+3.34)
   for(const m of [-1,1]){
    sheave(t,u,Y+.998,toe+m*.916,.546,.68,iron,steel)
    n.box(u+m*.528,Y+1.08,toe,.17,.51,2.81,ore)
    b.beam(p(0,.34*m),p(1,.34*m),.244,sienna,5,.204)
    t.beam(p(.18),[x+s*(3.41+m*.11),H-.22,z-k*.74],.129,steel,5)
   }
   for(let j=0;j<6;j++){
    const f=j/6,g=(j+1)/6,m=j%2?.339:-.339
    t.beam(p(f,m),p(g,-m),.119,ochre,4)
    const A=p(f)
    t.box(...A,1.09,.15,.54,iron)
    for(const d of [-1,1])n.beam([A[0]+d*.341,A[1],A[2]],[A[0]+d*.341,A[1],A[2]+k*.295],.071,zinc,6)
   }
   for(const ds of [.26,.69]){const P=p(ds);o.solid(P[0],P[2],1.35,P[1]-2.94,P[1]+3.44)}
   t.beam(p(.36),[x+s*.68,H-.68,z+k*2.89],.211,iron,6)
  }
  b.box(x+s*3,H-.72,z,1.12,1.46,9.21,ore)
  b.box(x,H-.76,z+s*3.54,9.93,1.46,.61,sienna)
  t.box(x,H-.091,z+s*3.54,10.17,.18,.94,ochre)
  t.box(x,H-.281,z+s*3.54,10.01,.08,.86,iron)
  for(let j=0;j<=7;j++)n.box(x-4.51+j*1.29,H+.679,z+s*4.226,.064,1.15,.064,pale)
  t.box(x,H+1.226,z+s*4.226,9.37,.091,.081,pale)
 }
 b.box(x,H,z,9.64,.37,8.55,iron)
 b.beam([x,H+.11,z],[x,H+.83,z],3.77,steel,20,3.41)
 t.beam([x,H+.23,z],[x,H+.39,z],3.79,ochre,20)
 o.solid(x,z,5.98,H-1.58,H+2.42)
 for(const s of [-1,1]){
  const peak=[x+s*1.24,apex,z-3.9]
  for(const k of [-1,1]){
   const pp=f=>[x+s*(3.23-1.99*f),H+.59+(apex-H-.59)*f,z+k*2.61*(1-f)-3.9*f]
   b.beam(pp(0),pp(1),.228,ochre,6,.161)
   for(let i=0;i<5;i++){
    const a=i/5,r=pp((i+1)/5)
    n.beam(pp(a),[r[0],r[1],r[2]-k*5.22*(1-(i+1)/5)],.072,steel,4)
   }
  }
  b.beam(peak,[x+s*2.48,H+3.94,z-9.41],.119,iron,6)
  t.beam(peak,[x+s*.87-6,H+19.10,z+29],.096,iron,5)
  t.beam(peak,[x+s*1.275-3,H+12.8,z+14.5],.071,iron,5)
  b.box(x+s*2.07,H+1.46,z-4.54,.56,.88,11.6,sienna)
 }
 b.beam([x+1.43,apex,z-3.9],[x-1.43,apex,z-3.9],.246,steel,7)
 t.beam([x-1.2,apex,z-3.9],[x+1.2,apex,z-3.9],.133,ochre,7)
 o.solid(x,z-3.5,2.14,H+4.1,apex+.28)
 o.lit.ell(x,apex+.31,z-3.9,.27,.31,.27,0xfd5e3a,8,4)
 // Ballast plates set low behind a smaller, human-scaled operator cab.
 for(let j=0;j<6;j++)b.box(x,H+1.95+j*.444,z-8.28,6.31-j*.064,.394,3.82,j%2?0x6f4736:ore)
 o.lot(x,z-7.25,6.32,6.54,H+.76,H+4.44)
 sheave(t,x,H+3.15,z-4.54,1.43,3.22,iron,ochre)
 for(let j=-3;j<=3;j++)n.beam([x+.37*j-.027,H+3.15,z-4.54],[x+.37*j+.027,H+3.15,z-4.54],1.161,zinc,15)
 const C=x+3.07,L=z+1.23
 b.box(C,H+2.08,L,2.843,2.06,3.523,ochre)
 b.box(C,H+3.86,L,2.786,1.52,3.468,blue)
 t.box(C,H+4.66,L,3.193,.21,3.924,steel)
 t.box(C,H+2.982,L,2.91,.1,3.61,ore)
 for(const s of [-1,1])for(let j=-1;j<=1;j++){
  t.box(C+s*1.397,H+3.8,L+1.7*j,.094,1.58,.094,pale)
  t.box(C+1.352*j,H+3.8,L+s*1.732,.094,1.58,.094,pale)
 }
 for(const u of [-.511,.511])t.box(C+u,H+3.793,L+1.756,.064,1.59,.082,steel)
 for(let i=0;i<31;i++)n.box(x+3.76,Y+2.58+i*.372,z-3.93,.88,.082,.138,zinc)
 for(const s of [-1,1])t.box(x+3.76+s*.412,Y+8.09,z-3.93,.082,11.73,.092,steel)
}


// A cart runs on the underside of the inclined truss. The cargo may be
// recalled during the manoeuvre. Repeated E requests wait for the same
// slings to settle, so a second load never teleports back to the quay.
export const hoistCycle=21.46
export function shipping(o){
 const [t,n,closed]=districtParts(o,'船塢・吊裝鋼索')
 const b=o.main,Y=o.y(mastX,mastZ)
 coastalShip(o,t);tower(o,t,n,Y)
 const girder=(u,s,k)=>{
  const [x,y,z]=track(Y,u)
  return [x+s*(1.68-.81*u),y+.36+k*(2.49-.86*u),z]
 }
 for(const s of [-1,1]){
  for(const k of [0,1])b.beam(girder(0,s,k),girder(1,s,k),.164,ochre,6,.121)
  for(let i=0;i<15;i++){
   const a=i/15,k=i%2,c=(i+1)/15
   t.beam(girder(a,s,k),girder(c,s,1-k),.124,0xe5a04c,5)
   t.beam(girder(a,s,0),girder(a,s,1),.083,ore,5)
   n.beam(girder(a,s,1),girder(c,-s,1),.067,steel,4)
   if(i%3===0){
    t.beam(girder(a,s,0),girder(a,-s,0),.102,iron,5)
    const [X,B,Z]=girder(a,0,0)
    o.solid(X,Z,3.38,B-1.06,girder(a,0,1)[1]+4.24)
   }
  }
 }
 for(const u of [0,1])t.beam(girder(u,-1,1),girder(u,1,1),.216,iron,6)
 const [U,,V]=track(Y,reach)
 const floor=Math.max(o.y(U-2,V-2),o.y(U+2,V-2))+.318
 b.box(U,floor-1.853,V,5.08,3.28,4.79,0x7a7064)
 t.box(U,floor-.166,V,5.19,.29,4.92,ore)
 for(let i=-5;i<=5;i++)t.box(U,floor-.071,V+i*.428,5.084,.142,.401,i%2?oak:0xaa7a4c)
 o.lot(U,V,5.1,4.81,-3.42,floor+.07)
 // Moving tackle and rigid timber load, in the same frame as both cradles.
 const line=batch(),boxcar=batch(),drum=batch(),yoke=3.83
 for(const k of [-1,1]){
  line.beam([k*.537,0,0],[k*.537,-1,0],.053,iron,5)
  sheave(drum,k*.551,-.32,0,.322,.319,iron,ochre)
  for(const s of [-1,1]){
   boxcar.beam([k*1.495,.072,s*.956],[k*1.495,1.903,s*.956],.066,steel,5)
   boxcar.beam([k*1.495,1.903,s*.956],[k*.536,yoke,s*.022],.053,iron,5)
  }
  boxcar.box(0,.08,.956*k,3.12,.16,.21,steel)
 }
 boxcar.box(0,yoke,0,1.429,.236,.26,ochre)
 drum.box(0,.018,0,2.327,.369,1.12,ore)
 bundle(boxcar,0,.174,0,2.911,1.866,2.624,0xc48544)
 const rope=o.part(line,'吊索'),cargo=o.part(boxcar,'吊掛貨箱'),cart=o.part(drum,'走行台車')
 let first=-1e5,requested=-1e6,next=false,prev=0
 const animate=(a,t)=>{
  if(a>=1e5||t<prev){first=-1e5;requested=-1e6;next=false}
  prev=t
  if(a<1e5&&Math.abs(t-a-requested)>.01){
   requested=t-a
   if(requested<first+hoistCycle)next=true
   else{first=requested;next=false}
  }
  if(next&&t>=first+hoistCycle){first+=hoistCycle;next=false}
  const phase=t-first
  const sec=phase>=hoistCycle?0:min(phase,hoistCycle-phase,10.12)
  const rise=ease(sec/2.48),cross=ease((sec-2.54)/4.83),down=ease((sec-7.41)/2.61)
  const [x,y,z]=track(Y,reach+(1-reach)*cross)
  const R=rolling(t),seat=deck*cos(R)+rising(t)
  const by=floor+(15.61-floor)*rise+(seat-15.61)*down
  cargo.position.set(x-deck*sin(R)*down,by,z)
  cargo.rotation.z=R*down
  cart.position.set(x,y,z)
  const delta=cargo.position.x-yoke*sin(cargo.rotation.z)-x
  const drop=y-by-yoke*cos(cargo.rotation.z)
  rope.position.copy(cart.position);rope.rotation.z=Math.atan2(delta,drop)
  rope.scale.y=hypot(delta,drop)
 }
 animate(1e5,0)
 o.motions.push(animate)
 o.plans.push((d,q)=>{
  const visible=d<(q?726:464)**2
  rope.visible=cargo.visible=cart.visible=visible
 })
 closed()
}

