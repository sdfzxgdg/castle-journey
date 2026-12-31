import {skinWolf} from './wolf-skin.mjs.js'
import {wolfStudy} from './atelier.mjs.js'
import {tissue,decode,smooth} from './animal.mjs.js'
import {headData} from './assets/actors/wolf-head.mjs.js'
const {PI,min,max,abs,hypot,sin,cos,sqrt,atan2}=Math,tau=PI*2
// V5 was a bust. Build the rib cage, ruff, two tails and joint chains in metres.
// Foreleg: shoulder, elbow, carpus. Rear: hip, stifle, hock. Ground contacts
// stay fixed in world coordinates throughout stance, including turns.
function head(T,r){
 const palette=[0x201d1c,0x3b2621,0xa58b82,0xf7f4e6,0xab712e,0x201e19,0xf4edcd,0x52312a,0x4c4141].map(v=>new T.Color(v))
 for(const [j,data] of headData.entries()){
  const [p,n,idx,c]=data,g=new T.BufferGeometry(),pos=decode(p,Int16Array,8192),col=[]
  for(let i of decode(c,Uint8Array)){let q=palette[i];col.push(q.r,q.g,q.b)}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(decode(n,Int8Array,127),3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(decode(idx,Uint16Array),1))
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:j?.21:.91,side:T.DoubleSide})
  const m=new T.Mesh(g,mat);m.rotation.y=PI;m.position.z=.99;m.castShadow=m.receiveShadow=true;r.add(m)
 }
}
export function greatWolf(T,scene,ground,age=0){
 if(wolfStudy())return skinWolf(T,scene,ground,age)
 const root=new T.Group();scene.add(root)
 const {group,oval,cone,link,loft}=tissue(T,root)
 const torso=group(),neck=group(0,1.73,.82,torso),face=group(0,.27,.685,neck)
 const ivory=0xf6f3df,silver=0xe9e8d7,ash=0xd8d7cd
 const verts=[[-1.39,1.52,.02,.08],[-1.25,1.48,.308,.34],[-.965,1.46,.435,.482],[-.52,1.535,.366,.372],[-.24,1.496,.365,.436],[.2,1.49,.438,.51],[.707,1.48,.52,.628],[1.04,1.595,.415,.627],[1.34,1.68,.09,.31],[1.45,1.69,.014,.008]]
 loft(verts,ivory,torso,42,.033)
 const mantle=loft([[-.79,-.008,.14,.23],[-.49,.013,.473,.48],[-.12,.014,.564,.58],[.35,.072,.56,.606],[.68,.215,.43,.46],[.94,.26,.042,.035]],ivory,neck,48,.058)
 mantle.rotation.x=-.12
 head(T,face)
 for(let s of [-1,1]){
  const brow=oval(.185*s,.21,.426,.106,.025,.046,silver,face)
  brow.rotation.z=.23*s;brow.rotation.y=-s*.53
  oval(.145*s,.165,.446,.009,.011,.009,0xfffdec,face)
  // Directional fringe on the jowl and the nape; the jaw stays free.
  for(let j=0;j<12;j++){
   let k=j/11
   const o=cone(s*(.293+.047*sin(k*PI)),.049-k*.25,.08-k*.26,.104,.33+.21*k,j%3?silver:ivory,face)
   o.rotation.set(-1.99,0,-s*.57)
  }
 }
 for(let j=0;j<63;j++){
  let q=.29+j*2.39996,l=.35*sin(j*7.52),d=.49+.029*sin(j)
  const f=cone(cos(q)*d,sin(q)*d+.054,l,.113,.25+.25*(.5+.5*sin(2.3*j)),j%3===2?silver:ivory,neck)
  f.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(cos(q)*.73,sin(q)*.79-.35,-1.25).normalize())
 }
 const tails=[-1,1].map(s=>{
  const tail=group(.115*s,1.622,-1.09,torso)
  loft([[-1.74,-.77,.003,.013,.33*s],[-1.45,-.82,.14,.154,.33*s],[-1.12,-.651,.206,.216,.312*s],[-.776,-.39,.2,.22,.267*s],[-.427,-.156,.176,.187,.17*s],[-.176,-.04,.145,.155,.071*s],[.07,0,.11,.091,0]],silver,tail,27,.125)
  return tail
 })
 const legs=[]
 for(let front of [false,true])for(let s of [-1,1]){
  const A=group(),B=group(),C=group(),D=group(),F=group()
  const upper=link(.207,.143,ivory),lower=link(.13,.085,silver),pastern=link(.082,.066,ash)
  const muscle=oval(0,0,0,.211,.389,front?.301:.364,ivory)
  oval(0,0,0,.137,.172,.144,silver,B);oval(0,0,0,.087,.106,.084,ash,C)
  oval(0,.118,.043,.132,.126,.187,silver,F)
  for(let t of [-1,0,1]){
   oval(.082*t,.071,.156-abs(t)*.031,.064,.071,.109,ivory,F)
   oval(.082*t,.035,.247-abs(t)*.031,.016,.023,.045,0x605247,F)
  }
  legs.push({front,s,off:(s<0?.5:0)+(front?.23:0),A,B,C,D,F,upper,lower,pastern,muscle})
 }
 const target=new T.Vector3(),base=new T.Vector3(),inverse=new T.Matrix4()
 let previous,walk=0,balance=0
 function pose(t,{x,z,a,look,watch},dt){
  if(!previous)previous={x,z,a}
  const d=hypot(x-previous.x,z-previous.z),turn=Math.atan2(sin(a-previous.a),cos(a-previous.a))
  let gait=d+.86*abs(turn)
  walk+=gait/1.28
  balance+=(min(1,gait/max(.001,dt)/.6)-balance)*(1-Math.exp(-dt*12))
  let Y=ground(x,z)
  root.position.set(x,Y,z);root.rotation.y=a;root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert()
  torso.position.y=.038*sin(walk*4*PI)*balance+.015*sin(1.94*t)
  torso.rotation.z=.032*sin(tau*walk)*balance
  torso.rotation.x=-.52*Math.atan((ground(x+sin(a),z+cos(a))-ground(x-sin(a),z-cos(a)))*.5)
  torso.scale.x=1+.016*sin(1.94*t)
  face.rotation.y=look*.75;neck.rotation.y=look*.25;face.rotation.x=.077+.023*sin(1.3*t)-watch*.108
  neck.rotation.x=.075+.035*cos(tau*walk*2)*balance
  tails.forEach((q,i)=>{q.rotation.y=.16*sin(1.61*t+i*.42)+.081*cos(walk*tau);q.rotation.x=.081*sin(1.97*t+i*.71)-.13*watch})
  for(let l of legs){
   const {front,s,off,A,B,C,D,F,upper,lower,pastern,muscle}=l
   const px=s*(front?.278:.25),pz=front?.766:-.844,step=walk+off,phase=step%1
   const v=front?.842:-.957
   A.position.set(px,1.516+torso.position.y-torso.rotation.x*pz,pz+.04*sin(step*tau)*balance)
   muscle.position.copy(A.position);muscle.position.y-=.066
   const advance=min(.394,gait/max(.00001,dt)*.33)
   target.set(px,0,v+advance).applyMatrix4(root.matrixWorld)
   target.y=ground(target.x,target.z)
   if(!l.anchor||d>.56){
    l.anchor=target.clone()
    l.anchor.z-=advance*cos(a);l.anchor.x-=advance*sin(a);l.anchor.y=ground(l.anchor.x,l.anchor.z)
    l.phase=phase;l.orig=l.anchor.clone()
   }
   if(phase<l.phase||phase>.59&&l.phase<=.59)l.orig=l.anchor.clone()
   if(phase>.59){
    l.anchor.lerpVectors(l.orig,target,smooth(.59,1,phase))
    l.anchor.y=ground(l.anchor.x,l.anchor.z)+.183*sin(PI*(phase-.59)/.41)*balance
   }else if(l.phase>.59)l.anchor.copy(l.orig).setY(ground(l.orig.x,l.orig.z))
   if(d<.0001&&abs(turn)<.0001&&balance<.9){
    // Complete a suspended step as the animal settles.
    l.anchor.lerp(target,1-Math.exp(-dt*8));l.anchor.y=ground(l.anchor.x,l.anchor.z)
   }
   l.phase=phase
   F.position.copy(l.anchor).applyMatrix4(inverse)
   if(hypot(F.position.x-px,F.position.z-v)>.81){
    F.position.set(px,0,v-.3);l.anchor.copy(F.position).applyMatrix4(root.matrixWorld)
    l.anchor.y=ground(l.anchor.x,l.anchor.z);F.position.copy(l.anchor).applyMatrix4(inverse)
   }
   D.position.copy(F.position);D.position.y+=.151
   C.position.copy(D.position);C.position.y+=front?.259:.378;C.position.z-=front?.062:.174
   const dy=A.position.y-C.position.y,dz=C.position.z-A.position.z,L=max(.02,hypot(dy,dz))
   const bend=(front?-1:1)*sqrt(max(.008,(front?.611:.605)**2-L*L*.25))
   B.position.lerpVectors(A.position,C.position,.5);B.position.z+=bend*dy/L;B.position.y+=bend*dz/L
   muscle.rotation.x=atan2(A.position.z-B.position.z,A.position.y-B.position.y)*.6
   upper(A,B);lower(B,C);pastern(C,D)
  }
  previous={x,z,a}
 }
 return {root,pose,get soles(){return legs.map(l=>l.anchor)}}
}
