// A handful of ordinary ewes graze the flag side of the low bank.
// Field coordinates share the runway and hangar survey. Neither the
// apron wheelways nor the route across the wing rack are part of the range.
import {fieldPoint} from './depot.mjs.js'
import {aerodrome,gapToRoad} from './folds.mjs.js'
import {height,waterY,collision} from '../atlas.mjs.js'
const {sin,cos,hypot,max,min,atan}=Math
const patches=[[42.2,84.7,.99,.92],[46.5,86.4,.82,4.51],[44.2,90.6,1.03,2.27],
 [50.7,91.1,.94,1.31],[48.9,95,.73,3.38]]
const [cx,cz]=fieldPoint(49,111)
const shelterBelt=[[34,115],[41,107],[54,119]]
// The mown strip ends near v=24, and the last hangar corner at u=26.5.
// The dirt path forks diagonally uphill. Preserve both arms instead
// of setting a simple circular range around the building.
function permitted(x,z){
 const [u,v]=aerodrome(x,z)
 return u>32.3&&u<74&&v>76&&v<152.5&&gapToRoad(x,z)>7.8
}
export function bankSheep52(){
 const herd=[]
 for(const [i,[u,v,size,dir]] of patches.entries()){
  const [x,z]=fieldPoint(u,v),y=height(x,z)
  if(!permitted(x,z)||y<waterY(x,z)+.5||collision(x,y,z,1,1.6))continue
  const [X,Z]=fieldPoint(u+5.3,139.2+(v-84)*.64)
  herd.push({x,z,dir,size,t:dir*1.97,angle:dir,anchorX:x,anchorZ:z,nightX:X-x,nightZ:Z-z,
    index:i,travel:0,alert:0,v:0,sign:i%2?1:-1,distance:0,warning:0,alarm:0})
 }
 let target=null
 function signal(p,s,dt,rushing=true){
  let nearest=null,range=1e6,who=null
  for(const a of herd){
   const h=height(a.x,a.z)
   const human=hypot(a.x-p.x,a.z-p.z,h-p.y)
   const hull=s&&s.y-h<10&&!s.mini?hypot(a.x-s.x,a.z-s.z):Infinity
   const risk=min(rushing?human/4.8:Infinity,hull/13.2)
   if(risk<1&&risk<range){
    nearest=a;who=hull<13.2?s:p;range=risk
   }
  }
  // A nearby animal tips off the others in order of distance. Memory of
  // the disturbance lasts long enough to finish the turn after a fly-by.
  if(who){
   if(!target)target={x:0,z:0}
   target.x=who.x;target.z=who.z
  }
  for(const a of herd){
   const distance=nearest?hypot(a.x-nearest.x,a.z-nearest.z):Infinity
   if(distance<13){
    a.warning+=dt
    if(a.warning>.043*distance)a.alarm=.92
   }else{a.warning=0;a.alarm=max(0,a.alarm-dt)}
  }
  return target
 }
 function guide(a){
  const [u,v]=aerodrome(a.x,a.z)
  // The approach line is left clear even when the player follows the
  // animals. Turn along the margin towards the unoccupied part of the bank.
  const lo=max(0,36-u),hi=max(0,u-69),verge=max(0,81-v),crest=max(0,v-148)
  const road=max(0,12-gapToRoad(a.x,a.z))
  let du=2.35*(lo-hi)-1.97*road
  const dv=2.43*(verge-crest)+1.54*road
  // The three planted trunks outside the hangar narrow the passage.
  // Begin turning several strides in advance of the measured trunks.
  for(const [U,V] of shelterBelt){
   const across=u-U,along=Math.abs(v-V)
   if(along<8)du+=(across<0?-1:1)*3.9*max(0,5.2-Math.abs(across))*(1-along/8)
  }
  a.turnX=.5*du+.8660254*dv;a.turnZ=-.8660254*du+.5*dv
 }
 function incline(o,x,z,angle){
  const s=sin(angle)*.5,c=cos(angle)*.5
  const pitch=-atan(height(x+s,z+c)-height(x-s,z-c))
  const roll=atan(height(x+c,z-s)-height(x-c,z+s))
  o.rotation.set(pitch,angle,roll,'YXZ')
 }
 return {herd,signal,guide,permitted,incline,cx,cz}
}
