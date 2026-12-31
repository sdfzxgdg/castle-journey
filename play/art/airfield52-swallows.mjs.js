// The wing cradle stands by the left-hand workshop lane. Three swallows
// share the same geometry as the meadow flock, in airfield coordinates.
import {Group} from '../vendor/three.module.min.js'
import {parcel} from '../atlas.mjs.js'
import {swallow} from './croft.mjs.js'
import {stepAt as rise} from './folds.mjs.js'
const {PI,hypot,cos,sin,atan2,max,min}=Math
const U=-19.04,W=70.41,TAU=PI*2
export function wingCradle(aero,b,Y){
 const base=Y(U,W),top=base+1.058,m=0x5b4433
 b.box(U,top-.07,W,2.649,.14,.155,0x936639)
 b.box(U,base+.416,W,1.99,.10,.084,m)
 for(const s of [-1,1]){
  const x=U+s*.993
  b.box(x,top+.019,W,.173,.038,.161,0x473629)
  for(const a of [-1,1]){
   b.beam([x,base-.014,W+a*.354],[x,top-.069,W+a*.031],.079,0x79532f,5,.072)
   b.ell(x,top-.068,W+a*.081,.032,.032,.016,0x554e43,6,4)
  }
  b.beam([x,base+.395,W],[U+s*.44,top-.121,W],.059,m,5)
  b.box(x,base+.273,W,.078,.093,.55,0xa87b46)
 }
 // The local +u axis rotates toward world -Z. Register the frame and
 // feet separately to preserve usable clearance at each end.
 const c=cos(aero.rotation.y),s=sin(aero.rotation.y)
 const mark=(u,w,d,lo,hi)=>parcel(aero.position.x+c*u+s*W,aero.position.z-s*u+c*W,
  w,d,aero.position.y+base+lo,aero.position.y+base+hi,-aero.rotation.y)
 mark(U,2.649,.161,.382,1.077)
 for(const q of [-1,1])mark(U+.993*q,.158,.793,-.014,.96)
 const root=new Group()
 root.name='機庫翼架・燕群';root.visible=false;aero.add(root)
 const flock=[]
 let last=null
 return (u,v,y,t)=>{
  const d=hypot(u-U,v-W,y-(75+top))
  if(d>62){
   root.visible=false
   last=null;return
  }
  if(!flock.length){
   for(const [i,du] of [.695,.083,-.736].entries()){
    const anim=swallow(root,i)
    const bird=root.children[i]
    bird.name='翼架燕 '+i
    flock.push({anim,i,bird,x:U+du,a:0,wait:0,fly:false,above:0,pass:false,phase:i*2.15})
   }
  }
  root.visible=true
  // A sprinter entering the wing arc from the apron must be seen
  // before reaching the perch radius. Keep waiting beside the rack
  // distinct from waiting farther down the passage to the workshop.
  const flush=d<5.04||hypot(u-U+1.31,v-W+2.29,y-75-top)<5.73
  const dt=last===null?0:min(.15,max(0,t-last))
  for(const q of flock){
   const {anim,i,x,bird}=q
   if(last===null){q.a=0;q.fly=false;q.wait=0;q.above=0;q.pass=false}
   const rate=1.07,rx=4.826+.57*i,rz=3.718+.473*i,drift=1.57-i*.26
   // The first flush warns its neighbours. A walker who stays under
   // the cradle keeps them aloft on the next pass, without a respawn.
   if(!q.fly&&flush){q.fly=true;q.wait=i*.261+.042}
   if(q.fly){
    q.a+=max(0,dt-q.wait)*rate
    q.wait=max(0,q.wait-dt)
    if(q.a>PI&&(d<6.5||flush))q.pass=true
    if(q.a>=TAU){
     if(q.pass){q.a-=TAU;q.pass=false}
     else {q.a=0;q.fly=false}
    }
   }
   const a=q.a,f=sin(a),g=cos(a)
   const px=x+rx*(g-1)-drift*f,pz=W-rz*f
   const yaw=atan2(-rx*f-drift*g,-rz*g)
   const travel=min(a,TAU-a)
   q.above=q.pass?min(1,q.above+dt*1.05):max(0,q.above-dt*.61)
   const loft=q.above
   const airborne=max(rise(.002,.187,travel),rise(.02,.277,loft))
   const bank=airborne*(.21+.317*cos(a*2+i*.13))
   const altitude=(3.31+i*.41)*max(sin(min(1,travel/1.87)*PI*.5),loft)
   const py=top+.05*bird.scale.y+altitude+.69*(1-g)
   const phase=q.phase+=dt*(6.8+airborne*(32.93-2.61*i))
   anim(px,py,pz,yaw,phase,airborne,bank,rise(.26,.82,sin(2*a+i*.43-.9))*airborne*.89)
   // A shallower dip on final approach settles the toes on the cap.
   bird.rotation.x=(.043*sin(phase)-.446*sin(a)-.39*(a<PI?1:-1)*(1-loft)*(1-rise(.11,1.25,travel)))*airborne
  }
  last=t
 }
}
