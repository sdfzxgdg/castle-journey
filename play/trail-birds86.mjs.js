import * as T from './vendor/three.module.min.js'
import {height,waterY,landscapeCollision} from './atlas.mjs.js'
import {feedingPatch} from './art/forage96.mjs.js'
import {wildPair} from './small-songbirds.mjs.js'
import {daylight} from './almanac.mjs.js'
const {min,max,sin,cos,hypot,atan2,abs,PI}=Math
const types=[
 {name:'金胸草雀',scale:1.28,back:0x92733b,ink:0x473324,cap:0x934321,breast:0xf2b23c,stripe:0xffe9a1},
 {name:'溪尾燕',scale:1.19,long:true,fork:true,back:0x274966,ink:0x162a3d,cap:0x22354b,breast:0xda6538,stripe:0xffeed9},
 {name:'冠羽山雀',scale:1.16,crest:true,back:0x536852,ink:0x20292e,cap:0x243540,breast:0xe7a258,stripe:0xfff8db},
 {name:'雪眉岩鶺鴒',scale:1.25,long:true,back:0x778188,ink:0x233138,cap:0x4a525c,breast:0xf4e9d7,stripe:0xe8eff4}
]
// Habitats follow the actual ground. Skip the floating deck, sea floor,
// enclosed hideouts, and places with their own scripted bird encounter.
const habitat=[0,0,3,0,null,1,1,2,0,null,3,null,1,null,1,3,0,1,2,1,3,null,2,null]
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
function lane(x,z,y,az){
 const dx=sin(az),dz=cos(az)
 for(let i=-3;i<=21;i++){
  const k=i*.19,a=x+dx*k,b=z+dz*k,h=height(a,b),up=max(0,k)
  const base=y+up*1.14
  if(i<4&&(abs(h-y)>.068||h<=waterY(a,b)+.06))return
  if(h>base+.08||landscapeCollision(a,max(base,h)+.03,b,.195,.42))return
 }
 return {x,z,y,dx,dz,az}
}
function choose(q){
 for(let j=0;j<22;j++){
  const a=q.id*2.4+j*2.39996,r=4.7+(j%4)*1.26
  const x=q.x+r*sin(a),z=q.z+r*cos(a),y=height(x,z)
  if(abs(y-q.y)>1.7)continue
  const v=lane(x,z,y,a)
  if(!v)continue
  const b=x+cos(a)*.84,c=z-sin(a)*.84,w=lane(b,c,height(b,c),a+.19)
  if(w&&abs(w.y-y)<.18)return [v,w]
 }
}
export function trailBirds(scene,flags){
 const patch=feedingPatch(scene).value
 const sites=flags.filter(q=>habitat[q.id]!=null&&Number.isFinite(q.y))
 const cache=new Map(),spots=new Map()
 let last=0,site,pair,observer,quiet=0,alarm=0,reply=0,who,available=false
 const sheltered=()=>daylight.rain>.56||daylight.night>.58
 const visible=(p,n)=>{
  for(let i=1;i<12;i++){
   const f=i/12,x=p.x+(n.x-p.x)*f,z=p.z+(n.z-p.z)*f,y=p.y+1+(n.y+.13-p.y-1)*f
   if(height(x,z)>y||landscapeCollision(x,y,z,.055,.084))return false
  }
  return true
 }
 function draw(eye,t,p,still){
  const dt=max(0,min(.105,t-last));last=t
  if(!eye||!site||dist(eye,site)>45){
   if(pair)for(const n of pair)n.bird.visible=false
   patch.set(0,-10000,0)
   site=pair=observer=who=null;available=false
   if(!eye)return
   const q=sites.find(q=>dist(eye,q)<36)
   if(!q)return
   if(!spots.has(q))spots.set(q,choose(q))
   const perches=spots.get(q)
   if(!perches){sites.splice(sites.indexOf(q),1);return}
   // Centre the cropped grass between the home and the two-hop landing.
   const [first,second]=perches
   patch.set((first.x+second.x)*.5-.105*(first.dx+second.dx),
    (first.y+second.y)*.5,(first.z+second.z)*.5-.105*(first.dz+second.dz))
   site=q;quiet=reply=alarm=0
   const type=types[habitat[q.id]]
   if(!cache.has(type))cache.set(type,wildPair(T,scene,type))
   pair=cache.get(type)
   pair.forEach((n,i)=>{
    const a=perches[i]
    Object.assign(n,a,{home:a,away:true,u:sheltered()||p&&dist(p,a)<1?1:0,yaw:a.az+PI,bite:0,hop:0,listen:0,callPose:0})
   })
  }
  const speed=p&&observer&&dt>0?dist(p,observer)/dt:0
  observer=p?{x:p.x,y:p.y,z:p.z}:null
  const range=p?min(...pair.map(n=>dist(p,n.home))):Infinity
  quiet=speed<.38&&range<5?quiet+dt:0
  alarm=max(0,alarm-dt);reply=max(0,reply-dt)
  if(range<.94||range<3.65&&speed>4.4)alarm=5.6
  if(range>5||speed>1.5||sheltered()||alarm)reply=0
  who=null;available=false
  for(let i=0;i<2;i++){
   const n=pair[i],a=n.home,age=t+i*2.52+site.id*7
   const leave=sheltered()||alarm>0
   const take=leave||n.u>.99&&range<2.12
   const wait=i&&alarm>5.43&&n.u===0
   const prev=n.u
   if(!wait)n.u=max(0,min(1,n.u+dt*(take?1.28:-.79)))
   n.bird.visible=n.u<1
   // Keep the actual wing span through the end of the corridor. The
   // last metre dissolves through a coverage mask, not a scale change.
   n.body.material.opacity=min(1,6*(1-n.u))
   if(!n.bird.visible){n.hop=0;continue}
   const u=n.u,watch=quiet>.56&&range<4.2&&!leave
   const attend=reply>0&&(!i||reply<3.35)
   const target=range>1.52&&attend?.42:watch&&i===0&&range>2.1?.21:0
   const was=n.hop
   n.hop+=max(-dt*.96,min(dt*.96,target-was))
   const bounce=abs(n.hop-was)>0?.094*abs(sin(n.hop*PI/.21)):0
   // Ease away from the ground and brake before toe contact, following
   // the original swept corridor. Avoid hopping and climbing at once.
   const path=u<.15?u*(u/.15)*(2-u/.15):u
   const run=3.91*path-n.hop
   n.x=a.x+a.dx*run;n.z=a.z+a.dz*run
   const lift=min(1,10*path)
   n.y=height(n.x,n.z)*(1-lift)+a.y*lift+bounce*(1-lift)+4.54*path
   n.away=u>0;n.spread=min(1,9*u);n.bank=.15*sin(6*u)
   const ease=1-Math.exp(-11*dt)
   n.listen+=((watch&&!n.away?1:0)-n.listen)*ease
   n.callPose+=((attend&&!n.away?1:0)-n.callPose)*ease
   const aim=u>0?a.az+(u>=prev?0:PI):watch?atan2(p.x-n.x,p.z-n.z):a.az+PI+.57*sin(age*1.4)
   n.yaw+=atan2(sin(aim-n.yaw),cos(aim-n.yaw))*min(1,dt*10)
   const feed=watch||n.away||bounce?0:max(0,sin(age*1.21))**2*max(0,cos(age*10.43))**2
   n.bite+=min(1,dt*18)*(feed-n.bite)
   n.animate(age,daylight.rain)
   if(!n.away){
    // Point the bill at the visitor. Turn one eye toward the sound and
    // settle before the answering bird raises its tail.
    const lean=n.listen,call=n.callPose
    n.head.rotation.x-=.36*lean
    n.head.rotation.y*=1-.77*lean
    n.head.rotation.z+=((i?-1:1)*.15*lean+.285*call)*sin(age*3.5)
    if(!still)n.tail.rotation.x+=.25*call*sin(age*17)
   }
   if(!n.away&&p&&(!who||dist(p,n)<dist(p,who)))who=n
  }
  available=!!(who&&p&&quiet>.65&&range<4.1&&!reply&&!alarm&&!sheltered()&&visible(p,who))
 }
 return {draw,
  bearing:p=>who?atan2(who.x-p.x,who.z-p.z):null,
  nearby:p=>available&&who&&dist(p,who)<4.4?types[habitat[site.id]].name:null,
  call(p){if(!available||!who||dist(p,who)>4.4)return false;reply=4.7;available=false;return true},
  shutter(p){if(pair?.some(n=>n.u<.25&&dist(p,n)<6&&visible(p,n)))alarm=5.6},
  read:()=>site&&({id:site.id,available,quiet,alarm,reply,birds:pair.map(n=>({name:n.bird.name,x:n.x,y:n.y,z:n.z,u:n.u,hop:n.hop,home:n.home}))})
 }
}
