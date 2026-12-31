// Reuse the local wing kinematics for both coastal gulls and a pair of
// ordinary woodland crows. Their skins, beaks, flight and nests are separate.
import {birdFlight} from './art/flight.mjs.js'
import {reed77} from './art/reed77.mjs.js'
import {height} from './atlas.mjs.js'
import {songbirds} from './small-songbirds.mjs.js'
import {batch} from './sculpt.mjs.js'
import {X,Z} from './koriko-house.mjs.js'
import {smooth,easeTo} from './animal.mjs.js'
const {sin,cos,hypot,min,max,atan2,PI}=Math
export function birdsOfPort(T,scene){
 const flock=new T.Group();flock.position.set(X,0,Z);flock.visible=false;scene.add(flock)
 const street=songbirds(T,flock)
 const gulls=Array.from({length:11},(_,i)=>i<5?reed77(flock,false):birdFlight(flock))
 const berths=[[-9,137.626,2.237],[0,137.626,2.237],[9,137.626,2.237],[-12,137,2.901],[12,137,2.901]]
 const coastal=berths.map(([x,z,y],i)=>{
  const side=i%2?1:-1,h=i<3?1:.818,span=13.6+i*1.7
  const f=gulls[i]
  f.o.scale.setScalar(h);f.o.name='繫船柱上的銀背鷗 '+(1+i)
  if(i>=3){
   // Articulate the toes around the nine-sided brass cap in town.quay.
   // Only these two individuals curl their feet. The common wing and
   // leg meshes, other regions, and all flat bollard contacts stay intact.
   for(const leg of [f.legs,f.mate]){
    leg.geometry=leg.geometry.clone()
    const a=leg.geometry.attributes.position
    for(let k=0;k<a.count;k++){
     const dy=a.getY(k)
     if(dy>=-.094)continue
     const dx=side*h*(.032+a.getZ(k)),dz=-side*h*a.getX(k),half=PI/9
     const f=(atan2(dz,dx)+2*PI)%(2*half)-half
     const r=hypot(dx,dz)*cos(f)/cos(half)
     const top=r<.08935?2.913-.359*r:2.88092-1.52*(r-.08935)
     a.setY(k,dy+(top-y)/h*smooth(.094,.171,-dy))
    }
    leg.geometry.computeVertexNormals()
   }
  }
  // Folded legs are set back 7.7 cm from the root. The feet sit on
  // the post cap, at the real, modelled height of the iron or brass.
  return {...f,x:x+side*.077*h,z,y:y+.261*h,side,h,span,
   phase:0,delay:.057+i*.079,flight:false,duration:14.8+i*1.436}
 })
 function reset(){
  guard=0;cool=0;call=null;ttl=0;turn=0;street.reset()
  for(const b of coastal){b.phase=0;b.flight=false}
 }
 const sticks=batch(),tint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Nest is on the western edge of the upland grove, well away from homes.
 const tx=X-462.13425,tz=Z-260.54542,base=height(tx,tz)
 const nest=new T.Group();nest.position.set(tx,base,tz);nest.visible=false;scene.add(nest)
 sticks.beam([0,2.268,0],[1.517,3.516,.384],.204,0x685241,7,.112)
 sticks.beam([1.517,3.516,.384],[3.826,3.956,.763],.141,0x574334,7,.034)
 sticks.beam([1.517,3.516,.384],[2.946,3.94,1.699],.077,0x72614d,6,.021)
 for(let i=0;i<28;i++){
  const a=i*2.396,r=.389+.105*sin(5.714*i),y=3.802+i*.007
  sticks.beam([2.71+r*cos(a),y,.876+r*sin(a)],[2.71+r*cos(a+1.976),y+.038,.876+r*sin(a+1.976)],.016,i%3?0x56331f:0x907354,5,.008)
 }
 sticks.attach(nest,tint,'Port / outer woodland nest',true)
 const plumage=new Map()
 function crow(){
  const {o,pose}=birdFlight(nest)
  o.name='海風林的烏鴉';o.scale.set(.82,.97,1.124)
  o.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry
   if(!plumage.has(g)){
    const clone=g.clone(),col=clone.attributes.color,p=clone.attributes.position
    for(let i=0;i<col.count;i++){
     const a=col.getX(i)*.012+.008+.004*sin(i*2.41)
     if(col.getY(i)<.512&&col.getX(i)>.41&&p.getZ(i)>.129){
      p.setZ(i,p.getZ(i)*.863)
      p.setY(i,p.getY(i)*1.178-.017*smooth(.143,.204,p.getZ(i)))
     }
     col.setXYZ(i,a,a*1.124,a*1.408)
    }
    p.needsUpdate=col.needsUpdate=true;clone.computeVertexNormals()
    plumage.set(g,clone)
   }
   m.geometry=plumage.get(g);m.material=tint
  })
  return {o,pose}
 }
 const crows=[crow(),crow()]
 let guard=0,cool=0,call=null,ttl=0,turn=0
 // Consume on the existing local sound bus. Positions are in world metres,
 // not listener space. A stale call must not follow the visitor into town.
 function takeBirdCall(){
  const event=call;call=null
  return event
 }
 function tick(dt,p,flag=-1){
  street.tick(dt,p)
  if(hypot(p.x-X,p.z-Z-142)<209)for(const b of coastal){
   const near=hypot(p.x-X-b.x,p.z-Z-b.z,p.y-b.y)<3.79
   if(!b.flight&&(near||flag>b.delay&&flag<1.16)){
    b.flight=true;b.phase=0
   }
   if(!b.flight)continue
   b.phase+=dt/b.duration
   if(b.phase>=1){b.phase=0;b.flight=false}
  }
  const d=hypot(p.x-tx,p.z-tz,p.y-base)
  nest.visible=d<79
  if(nest.visible)guard=easeTo(guard,d<8?1:0,2.63,dt)
  else guard=0
  ttl-=dt;cool=max(0,cool-dt)
  if(ttl<=0||d>9.5)call=null
  if(!cool&&guard>.281&&d<8){
   const variant=turn++%2,o=crows[variant].o.position
   const source=o.y>1?o:{x:2.98,y:4.254,z:.863}
   call={kind:'crow',x:tx+source.x,y:base+source.y,z:tz+source.z,
    gain:.32+.54*(1-smooth(1,8,d)),variant}
   ttl=.271;cool=variant?6.818:4.236
  }
 }
 function draw(t,scare,p){
  if(nest.visible)for(const [i,{o,pose}] of crows.entries()){
   const t0=t*.973+PI*i,f=guard*(i?.327:1)
   o.position.set(2.98+f*(3.36*cos(t0)-1.9),4.254+i*.111+f*(1.874+.696*sin(t0*2.26)),.863+i*.43+f*3.93*sin(t0))
   o.rotation.y=atan2(-3.36*sin(t0),3.93*cos(t0))
   o.rotation.z=.257*f*cos(t0)
   pose(t*13+i,f,.22+.191*sin(t0),sin(t0))
  }
  street.draw()
  flock.visible=hypot(p.x-X,p.z-Z-145)<181
  if(!flock.visible)return
  // The gull remains at its real mooring until someone approaches or a
  // pennant goes up. Each flight is a complete loop which returns to its
  // own perch, even when the visitor turns away during takeoff.
  for(const [i,b] of coastal.entries()){
   const {o,pose,side,phase:u,span:r}=b
   const a=2*PI*u,k=1-cos(a)
   const fly=smooth(0,.036,min(u,1-u)),lift=(1-Math.exp(-8*u))*(1-Math.exp(-8*(1-u)))
   const dx=side*r*sin(a)+3.65*k,dz=(r+1.3)*k
   const head=atan2(side*r*cos(a)+3.65*sin(a),(r+1.3)*sin(a))
   o.position.set(b.x+dx,b.y+lift*(8.93+1.52*i+.75*sin(a*2.33+i)),b.z+dz)
   o.rotation.set(-.177*fly*cos(a),head,-.241*side*fly,'YXZ')
   pose(t*(10.3+i*.913)+i,fly,.82*smooth(.082,.32,min(u,1-u)),.472*sin(t*1.44+i))
  }
  for(let i=5;i<gulls.length;i++){
   const {o,pose}=gulls[i],phase=t*(.243+.016*i)+i*2.419
   o.position.set(8*sin(i*2.14)+(19+i*.784)*cos(phase),7.812+sin(phase*1.696+i)*1.891+i*.479,158.019+15.96*sin(phase))
   o.rotation.set(.063*cos(phase),atan2(-24*sin(phase),16*cos(phase)),.21*cos(phase),'YXZ')
   pose(t*(8.3+.42*cos(1.28*i))+i,1,.5+.49*cos(phase*2.31),cos(phase))
  }
 }
 return {tick,draw,reset,takeBirdCall}
}
