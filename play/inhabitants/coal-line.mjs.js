// The D8 service aisle is only a few steps across. Keep the existing
// actors and sockets, but give the carriers a loaded and an empty lane.
import {batch} from '../sculpt.mjs.js'
const {sin,cos,PI,min,max,hypot,atan2}=Math
const clamp=(x,l=0,h=1)=>min(h,max(l,x))
const smooth=(u,v,t)=>{const r=clamp((t-u)/(v-u));return r*r*(3-2*r)}
const full=13.89,take=.694,walk=1.27,arrive=6.713,throwAt=7.053,drop=throwAt+.4526,back=7.943,home=13.637
const front=[-2.364,5.095],tip=[-3.042,1.922]
const plate=(x,z)=>.0435*smooth(-2.486,-2.643,x)*smooth(3.442,3.27,z)
const shortest=(a,b)=>atan2(sin(b-a),cos(b-a))
function hopper(T,g){
 const b=batch()
 // Chute between the two existing rails, resting against the coal bin.
 for(let k of [-1,1]){
  const x=front[0]+k*.131
  b.beam([x,.375,5.19],[x,.54,5.494],.023,0x57382c,7)
  b.beam([x,.004,5.28],[x,.409,5.28],.014,0x343443,6)
  b.beam([x,.372,5.211],[x,.372,5.246],.031,0xbf7338,8)
 }
 const s=(k,u)=>[front[0]+k*.137,.333+.17*u,5.19+u*.291]
 b.quad(s(-1,0),s(1,0),s(1,1),s(-1,1),0x423539)
 for(let j=0;j<4;j++)b.ell(front[0]+.046*sin(j*4),.498+.037*j,5.398+.05*j,.069,.051,.055,0x322a31,8,5)
 b.attach(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'煤車下的斜槽')
}
function fuel(T,g,i){
 const geo=new T.IcosahedronGeometry(1,1),a=geo.attributes.position
 for(let k=0;k<a.count;k++){
  const x=a.getX(k),y=a.getY(k),z=a.getZ(k),r=1+.125*sin(4*x+3*z+7*y+2*i)
  a.setXYZ(k,x*r,y*(r+.062*cos(x*6.2+i)),z*r)
 }
 geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x282434,roughness:.834,metalness:.195,flatShading:true}))
 m.name='煤塊';m.scale.set(.074,.050,.060);g.add(m)
 return m
}
function makeTrack(T,points){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z))),p=new T.Vector3(),q=new T.Vector3()
 return (u,s)=>{
  curve.getPointAt(u,p);curve.getTangentAt(u,q)
  s.x=p.x;s.z=p.z;s.face=atan2(q.x,q.z)
 }
}
function route(T){
 const loaded=makeTrack(T,[front,[-2.394,4.748],[-2.433,3.441],[-2.334,2.384],[-2.594,2.036],tip])
 const empty=makeTrack(T,[tip,[-2.99,1.597],[-2.653,1.453],[-2.124,1.64],
  [-1.813,2.352],[-1.973,3.348],[-2.010,3.756],[-2.017,4.808],[-2.118,5.033],front])
 return s=>{
  const t=s.time
  if(t<walk){
   loaded(0,s)
   s.face=PI*smooth(take,walk,t)
  }else if(t<arrive)loaded((t-walk)/(arrive-walk),s)
  else if(t<back){
   loaded(1,s)
   const forward=s.face
   empty(0,s)
   s.face=forward+shortest(forward,s.face)*smooth(drop,back,t)
  }else if(t<home)empty((t-back)/(home-back),s)
  else{
   empty(1,s)
   s.face*=1-smooth(home,full,t)
  }
 }
}
export function coalLine(T,model,g,scale){
 hopper(T,g)
 const V=(...a)=>new T.Vector3(...a),follow=route(T)
 const porters=model.actors.map((a,i)=>{
  a.body.userData.subject104='小煤球'
  // Retain the original sweets on the dry side of the loading ramp.
  const gift=a.sweet;g.add(gift)
  gift.position.set(-2.861+i*.099,.032,5.208+.068*(i%2));gift.scale.setScalar(.112)
  const stone=fuel(T,g,i),eyes=a.body.children.filter(o=>o.name==='眼珠').map(o=>[o,o.position.x])
  return {a,stone,eyes,i,time:0,x:0,z:0,face:0,u:0,v:0,step:0,
   realX:0,realZ:0,haul:false,air:false,startX:0,startZ:0}
 })
 let previous=-1,elapsed=0,deliveries=0,slow=0
 function motion(s,p,dt){
  const {a,eyes,stone,time:t}=s,{g:root,body}=a
  const x=s.x+s.u,z=s.z+s.v
  const height=plate(x,z)
  const distance=previous<0?0:hypot(x-s.realX,z-s.realZ)
  const speed=dt>0?clamp(distance/dt/.615):0
  const crouch=.112*smooth(.5,.31,Math.abs(throwAt-t))+.145*slow
  s.step+=distance/.293
  s.realX=x;s.realZ=z
  const stride=s.step%1,lift=.094*speed*(1-cos(stride*4*PI)),h=.976+lift-crouch
  const carry=smooth(.003,.396,t)*smooth(throwAt+.585,throwAt+.133,t)
  const toss=smooth(throwAt-.13,throwAt+.105,t)*smooth(throwAt+.47,throwAt+.15,t)
  s.haul=t>=take&&t<throwAt
  const flight=t>=throwAt&&t<drop
  if(flight&&!s.air){s.startX=x;s.startZ=z}
  if(!flight&&s.air)deliveries++
  s.air=flight
  root.position.set(x/scale,height/scale,z/scale);root.rotation.y=s.face
  const face=atan2(p.x-x,p.z-z),near=smooth(3,.46,hypot(x-p.x,z-p.z))
  const glance=clamp(shortest(s.face,face),-1.27,1.27)*near
  body.position.set(.035*sin(2*PI*stride),h,0)
  body.rotation.set(-.12-.216*near,glance*.76,.069*sin(stride*2*PI))
  body.scale.y=1-.016*cos(stride*4*PI)+.03*toss
  const blink=1-.946*smooth(.979,.998,sin(elapsed*2.38+s.i*2.49))
  for(const [o,x0] of eyes)o.position.x=x0+.083*glance
  for(const o of body.children)if(o.name==='眼珠'||o.name==='米白橢圓眼')o.scale.y=(o.userData.open??=o.scale.y)*blink
  const head=h+1.138
  for(const {s:k,shoe,hand,a:upper,b:lower,c:thigh,e:shin} of a.extrem){
   const phase=(stride+(k>0?0:.5))%1
   const foot=(phase<=.5?1-4*phase:4*phase-3)*.487*speed
   const pop=max(0,-sin(phase*2*PI))
   const dx=k*.327,dy=.051+.25*pop*speed
   const ground=plate(x+scale*(cos(s.face)*dx+sin(s.face)*foot),z+scale*(cos(s.face)*foot-sin(s.face)*dx))
   const ankle=V(dx,dy+(ground-height)/scale,foot+.033)
   const knee=V(k*.353,h-.603+.118*pop,.164+ankle.z*.464)
   thigh(V(k*.309,h-.297,-.028),knee);shin(knee,ankle);shoe.position.copy(ankle)
   const wrist=V(k*(.741-.381*carry),h-.512+1.475*carry+.209*toss,.06*carry-.721*foot*(1-carry)+.417*toss)
   const elbow=V(k*(.847-.074*carry),h-.234+.857*carry+.175*toss,.121-.228*foot*(1-carry)+.31*toss)
   upper(V(k*.482,h+.117,.031),elbow);lower(elbow,wrist);hand.position.copy(wrist);hand.rotation.z=k*(.518-.799*carry)
  }
  stone.visible=t<drop
  if(!stone.visible)return
  const u=smooth(.018,take,t),v=clamp((t-throwAt)/(drop-throwAt))
  const releaseY=.0435+scale*(.976-.112+1.138)
  const carrierY=height+head*scale
  const y0=carrierY+smooth(throwAt-.155,throwAt,t)*(releaseY-carrierY)
  const y=(.566*(1-u)+y0*u)*(1-v)+.568*v+.5*9.81*(drop-throwAt)**2*v*(1-v)
  if(flight)stone.position.set(s.startX+v*(-3.859-s.startX),y,s.startZ+(1.951-s.startZ)*v)
  else stone.position.set(x,y,z+.313*(1-u))
  stone.rotation.set(.193+.16*s.i+.061*sin(stride*2*PI)+v*4.79,s.face,.076*sin(t*4.52))
 }
 function tick(t,p){
  const dt=previous<0?0:clamp(t-previous,0,.113)
  let risk=0
  for(const s of porters)if(previous>=0)risk=max(risk,smooth(.875,.469,hypot(p.x-s.x,p.z-s.z)))
  // Stop before the visitor reaches the load. Preserve in-flight momentum
  // until the throw reaches the grate, then the whole queue can pause.
  const moving=porters.some(s=>s.air)
  slow+=clamp(risk-slow,-dt*2.67,dt*6)
  elapsed+=dt*(moving?1:1-slow)
  for(const s of porters){
   s.time=(elapsed+2.498+s.i*full/3)%full
   follow(s)
   const d=hypot(s.x-p.x,s.z-p.z)
   const avoid=smooth(.932,.201,d)
   const target=avoid*(s.z<2.86?-.313:s.x>p.x?.095:-.143)
   const shoulder=avoid*(s.x< -2.66?.354:.208)*(s.z>4.6||s.z<p.z?-1:1)
   const ux=clamp(s.x+target,s.z<2.818?-3.092:-2.447,s.z>3.463?-1.998:-1.56)
   const vz=clamp(s.z+shoulder,1.248,5.136)
   s.u+=clamp(ux-s.x-s.u,-.864*dt,.864*dt)
   s.v+=clamp(vz-s.z-s.v,-.963*dt,.963*dt)
   motion(s,p,dt)
  }
  previous=t
 }
 function read(){
  return {delivered:deliveries,loaded:porters.filter(s=>s.haul).length,air:porters.some(s=>s.air),
   yielding:slow>.249,footsteps:porters.map(s=>[s.realX,s.realZ])}
 }
 return {tick,read,porters}
}
