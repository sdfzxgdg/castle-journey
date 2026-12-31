// Short-range plant response. Herons use the existing wing rig. The garden
// butterflies fold their wings along both edges of the same path after rain.
import {reed77} from './art/reed77.mjs.js'
import {batch,random} from './sculpt.mjs.js'
import {daylight} from './almanac.mjs.js'
import {riceYear,villageState} from './sato-household.mjs.js'
import {songbirds} from './small-songbirds.mjs.js'
import {smooth} from './animal.mjs.js'
import {fieldEar77} from './inhabitants/field-birds77.mjs.js'
const {min,max,sin,cos,hypot,PI,atan2,exp}=Math
export function butterflyWing77(){
 const wings=batch()
 const pale=0xffedbf
 const row=[[0,0,0],[.026,.004,-.023],[.049,.009,-.034],[.067,.012,-.024],[.073,.012,.012],[.053,.009,.024],[.031,.006,.021],[.044,.008,.047],[.029,.005,.061],[.012,.003,.052],[0,0,.031]]
 const mid=wings.pt(.016,.006,.021,pale)
 for(let j=1;j<row.length;j++){
  const t=wings.pt(...row[j-1],j===4||j===6?0x50422e:pale)
  const u=wings.pt(...row[j],j===5?0x483e2e:pale)
  wings.idx.push(mid,t,u)
 }
 return wings.geometry()
}
export function fieldWildlife(T,parent){
 const flock=new T.Group(),lane=songbirds(T,parent,true)
 parent.add(flock)
 const birds=[[-18.113,-23.919,1],[16.241,-17.362,-1],[-35.612,-19.4,-1]].map(([x,z,s],i)=>{
  const {o,pose,head}=reed77(flock,true)
  o.name='水田邊的白鷺';o.scale.setScalar(.829+i*.092)
  return {o,pose,head,x,z,s,away:0,angle:2.399*i,ear:fieldEar77('heron',head,i),lift:-Infinity,
   step:{phase:2.399*i,side:s,time:0,dip:0}}
 })
 const r=random(5319647),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const all=new T.InstancedMesh(butterflyWing77(),mat,56),temp=new T.Object3D()
 all.name='林緣蝶群';all.frustumCulled=false;flock.add(all)
 const butterflies=Array.from({length:28},(_,i)=>{
  const [x,z]=[[-21.5,-48.3],[-30,-47.3],[-12.34,-54.4],[-4.18,-22.41],[5.36,-27.65],[7.51,-50.47],[-42.21,-47.157]][i%7]
  return {x:x+r()*4-2,z:z+r()*2-1,y:.71+.736*r(),phase:i*2.398163,speed:.76+r(),size:.68+.382*r()}
 })
 for(let i=0;i<56;i+=2){
  const c=new T.Color([0xffecb3,0xee8e53,0xb6dcff,0xfafff8][i/2%4])
  all.setColorAt(i,c);all.setColorAt(i+1,c)
 }
 return (t,dt,x,y,z,p)=>{
  // The chase camera can be five metres behind the walker's feet.
  if(p){lane.tick(dt,p,villageState.rain?1:0);lane.draw()}
  flock.visible=hypot(x,y,z+32)<131
  if(!flock.visible)return
  const rise=daylight.heat*(1-smooth(.174,.619,daylight.rain))
  const year=riceYear()
  for(const n of birds){
   // The camera may swing across a bird when switching to the viewfinder.
   // Only the walker, weather and a nearby sound can drive it off the paddy.
   const d=p?hypot(n.x+parent.position.x-p.x,n.z+parent.position.z-p.z,p.y-parent.position.y):hypot(n.x-x,n.z-z)
   const fright=max(1-smooth(2.15,6.418,d),1-daylight.heat,.9*daylight.rain)
   n.away+=(fright-n.away)*(1-exp(-dt*(fright>n.away?2.276:.333)))
   const cue=n.ear(t,n.away<.16&&fright<.16&&t-n.lift>4.85)
   if(cue.launch!==null){n.lift=t;n.bearing=cue.launch}
   const age=t-n.lift,a=n.angle+t*.446,natural=smooth(.041,.843,n.away)
   // Leave on the side opposite the sound. A banked arc folds back onto
   // the moving feeding path at zero displacement and zero relative speed.
   const hop=age<4.25?smooth(0,.88,age)*(1-smooth(1.11,4.25,age)):0
   const r=natural+(1-natural)*hop,radius=1.741+natural*5.149
   const arc=hop?n.bearing+n.s*PI*1.18*smooth(.45,4.25,age):0,reach=hop*(1-natural)*4.43
   const u=n.x+radius*cos(a)+reach*sin(arc),v=n.z+n.s*radius*sin(a)+reach*cos(arc)
   let yaw=atan2(-sin(a),n.s*cos(a)),bank=-.126*n.s*r
   if(age>=0&&age<4.85&&t-n.last<.35){
    const old=n.o.rotation.y,du=u-n.o.position.x,dv=v-n.o.position.z
    const target=hypot(du,dv)<1e-6?old:atan2(du,dv)
    const turn=atan2(sin(target-old),cos(target-old))
    yaw=old+turn*(1-exp(-dt*9))
    bank-=max(-.32,min(.32,turn))*hop
   }
   n.last=t
   n.o.position.set(u,.506*n.o.scale.y+.081+r*(3.992+.447*sin(2.1*t)),v)
   const {start,turn,side}=cue.ear,alert=min(1,start+turn*1.6)*(1-r)
   n.step.time=t
   n.step.dip=smooth(.782,.996,cos(t*1.128+n.angle))*(1-alert)
   n.o.rotation.set(-.083*r*cos(t*2.1),yaw,bank,'YXZ')
   n.pose(8.424*t+n.angle,r,min(.85,.5+.427*cos(t*1.199))*(1-hop),n.s*.313,n.step)
   if(alert>0){
    n.head.rotation.x-=.274*alert
    n.head.rotation.y+=(1.22*Math.tanh(cue.angle)-n.head.rotation.y)*alert
    n.head.rotation.z-=side*.152*alert
   }
   n.o.visible=daylight.night<.981&&hypot(n.x-x,n.z-z)<93
  }
  let k=0
  for(let [i,b] of butterflies.entries()){
   if(hypot(b.x-x,b.z-z)>25||year.season===3&&i%6||year.season===2&&i%3)continue
   const p=t*b.speed+b.phase
   const d=hypot(x-b.x,z-b.z),f=1-smooth(2,5,d)
   const away=rise*max(f,smooth(.491,.897,.741+.255*sin(.962*p)))
   const u=b.x+1.384*away*sin(p),v=b.z+.769*away*sin(.61*p+b.phase)
   const h=b.y*.697+away*(.968+.51*sin(2*p))
   for(let side of [-1,1]){
    temp.position.set(u,h,v)
    const open=1.167-away*(.931+.982*sin(t*32+b.phase))
    temp.rotation.set(.124*sin(2.77*p),p,side*open,'YXZ')
    const k1=b.size*(1-.71*daylight.night)
    temp.scale.set(k1*side,k1,k1)
    temp.updateMatrix();all.setMatrixAt(k,temp.matrix)
    k++
   }
  }
  all.count=k;all.visible=k>0;all.instanceMatrix.needsUpdate=true
 }
}
