import * as T from '../vendor/three.module.min.js'
import {height,collision,waterY} from '../atlas.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {bankSheep52} from './airfield52-grazers.mjs.js'
import {fleece86,flockCoats,canPet86,gesture86} from './flock-sheep86.mjs.js'
import {herdAnimal} from './herd.mjs.js'
import {hearing77,glance77} from '../inhabitants/hearing77.mjs.js'
import {specimen} from './specimens.mjs.js'
import {sin,cos,random,tau,abs,hypot,max,min} from '../sculpt.mjs.js'
// Far shape comes from the same sculpt. Spatial clustering is done once
// for all the grazing animals; closer to the ground they share one skin.
function grazer(g,resolution=13,rigged=false){
 const P=[],C=[],I=[],N=[],at=new Map(),key=[],owners=[],{position:p,color:c,skinIndex:bind,skinWeight:weight}=g.attributes
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=((Math.round(x*resolution)*128+Math.round(y*resolution))*128+Math.round(z*resolution))*128+(rigged?bind.getX(i):0)
  if(!at.has(k)){at.set(k,N.length);P.push(0,0,0);C.push(0,0,0);N.push(0);owners.push(i)}
  const n=at.get(k),b=n*3;N[n]++;key.push(n)
  P[b]+=x;P[b+1]+=y;P[b+2]+=z
  C[b]+=c.getX(i);C[b+1]+=c.getY(i);C[b+2]+=c.getZ(i)
 }
 for(let i=0;i<P.length;i++){P[i]/=N[Math.floor(i/3)];C[i]/=N[Math.floor(i/3)]}
 const order=g.index.array
 for(let k=0;k<order.length;k+=3){
  const a=key[order[k]],b=key[order[k+1]],c=key[order[k+2]]
  if(a!==b&&a!==c&&b!==c)I.push(a,b,c)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 if(rigged)for(const [id,src] of [['skinIndex',bind],['skinWeight',weight]]){
  const v=new Float32Array(owners.length*4)
  // Indices and weights share one interleaved buffer. Read the source
  // attribute's stride, offset and normalisation through the public API.
  owners.forEach((k,i)=>{for(let j=0;j<4;j++)v[4*i+j]=src.getComponent(k,j)})
  geo.setAttribute(id,new T.BufferAttribute(v,4))
 }
 geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere();return geo
}
export function pasture(scene){
 const herd=[],r=random(5662),n=14
 for(let k=0;k<500&&herd.length<n;k++){
  const x=1517+r()*65,z=6471+r()*39,y=height(x,z)
  if(y<waterY(x,z)+.51||collision(x,y,z,3.55,2)||herd.some(p=>hypot(x-p.x,z-p.z)<6.1))continue
  let valid=true
  for(let a=0;a<tau;a+=.37){
   const X=x+3.16*cos(a),Z=z+3.16*sin(a)
   if(abs(height(X,Z)-y)>.51||height(X,Z)<waterY(X,Z)+.34)valid=false
  }
  if(!valid)continue
  herd.push({x,z,dir:r()*tau,size:(herd.length%4===2?.62:.84)+.19*r(),t:r()*11.,travel:0,alert:0,v:0,
   R:1.6+r()*.87,sign:r()<.5?-1:1})
 }
 // The original group all started north of the fence, outside the
 // approach to the castle. The flock also works the sunny bank either
 // side of the lane. Never seed on a tread, hard edge or road.
 const bank=[[1542,6526],[1523.4,6530.92],[1513.21,6533.32],[1518.23,6531.1],[1517,6517],[1524,6514],[1532,6511],[1538,6510]]
 for(let j=0;j<bank.length;j++){
  const [x,z]=bank[j],a=herd[herd.length-1-j],y=height(x,z)
  if(!a||collision(x,y,z,1.81,1.46)||y<waterY(x,z)+.54||herd.some(v=>v!==a&&hypot(x-v.x,z-v.z)<4.52))continue
  const nx=x+.655*cos(a.dir),nz=z+.655*sin(a.dir)
  if(abs(height(nx,nz)-y)>.31)continue
  a.x=x;a.z=z;a.R=.655
 }
 for(const a of herd){
  a.anchorX=a.x;a.anchorZ=a.z;a.x+=a.R*cos(a.dir);a.z+=a.R*sin(a.dir)
  a.angle=atanWalk(a);a.R=0;a.distance=0
 }
 // Both ranges share the source, reductions and far material. Only the
 // active group asks for a skeleton. Keep the original meadow stream.
 const cache={},slope=bankSheep52()
 const home=flock(scene,herd,cache),shed=flock(scene,slope.herd,cache,slope)
 const tick=(dt,t,p,s)=>{home(dt,t,p,s);shed(dt,t,p,s)}
 tick.herd=herd;tick.bank=slope.herd
 const flockMembers=[...herd,...slope.herd]
 // Update a listener only while in earshot. No movement or grazing goal
 // is interrupted, and a click cannot flush a flock towards the road.
 tick.shutter=p=>{
  for(const a of flockMembers)if(a.skin?.root.visible&&a.skin.root.parent.visible&&a.v<.9&&hypot(a.x-p.x,a.z-p.z)<10){
   a.listener??=hearing77()
   a.listener.hear(p,a.skin.root.position,a.angle,9.95,.127+.086*(1+sin(a.t)))
  }
 }
 tick.listening=()=>Math.max(0,...flockMembers.map(a=>a.listener?a.listener.ear.turn+a.listener.ear.start:0))
 function closest(p){
  let target,d=Infinity
  for(const a of flockMembers)if(a.skin?.root.visible&&a.skin.root.parent.visible){
   const range=hypot(a.x-p.x,a.z-p.z)
   if(range<d){target=a;d=range}
  }
  return target
 }
 tick.nearest=p=>{
  const a=closest(p)
  if(a)return {x:a.x,y:a.skin.root.position.y,z:a.z,size:a.size,d:hypot(a.x-p.x,a.z-p.z),angle:a.angle,alert:a.alert,state:a.state,canPet:canPet86(a,p)}
 }
 tick.pet=p=>{
  const a=closest(p)
  if(!canPet86(a,p))return false
  a.petTime=3.9;a.state='蹭手';return true
 }
 return tick
}
function flock(scene,herd,cache,bank=null){
 const ring=new T.Group(),pos=new T.Object3D()
 scene.add(ring);ring.name=bank?'木翼機棚・牧坡':'草原・放牧地';ring.visible=false
 let low,mid,detail,px,pz,visitor
 function start(){
  detail=cache.detail??=flockCoats(fleece86(specimen('Ewe')))
  mid=cache.mid??=flockCoats(grazer(detail[0],17,true))
  cache.coarse??=grazer(detail[0])
  // The two pastures share each coat. Identity is stable across culling
  // and LOD changes. Never advance the placement seed to pick a colour.
  for(const a of herd)a.coat=Math.floor(a.t*17)%detail.length
  cache.material??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  low=new T.InstancedMesh(cache.coarse,cache.material,herd.length)
  low.frustumCulled=false;low.name=bank?'機棚羊群・遠':'草原羊群・遠';ring.add(low)
 }
 const tick=(dt,t,p,castle=null)=>{
  ring.visible=bank?hypot(p.x-bank.cx,p.z-bank.cz,p.y-75)<177:hypot(p.x-1544,p.z-6491)<276&&p.y<307
  if(!ring.visible){
   if(px!==undefined){
    for(const a of herd){a.listener?.reset();a.quiet=a.petTime=0}
    px=visitor=undefined
   }
   return
  }
  if(!low)start()
  const delta=max(0,min(.075,dt)),base=1-Math.exp(-3.85*delta)
  const speed=px===undefined||!delta?0:hypot(p.x-px,p.z-pz)/delta
  px=p.x;pz=p.z
  const rush=speed>4.15,rain=daylight.rain,night=daylight.night
  const cue=bank?.signal(p,castle,delta,rush)
  // Invite only one curious sheep. Retain its identity until the visitor
  // leaves; otherwise neighbours alternate goals and crowd the same spot.
  if(!visitor||hypot(visitor.x-p.x,visitor.z-p.z)>6.6){
   visitor=null
   let best=6.15
   for(const a of herd){
    const d=hypot(a.x-p.x,a.z-p.z)
    if(d<best){visitor=a;best=d}
   }
  }
  low.count=0
  for(const a of herd){
   const x0=a.x,z0=a.z,y0=height(x0,z0)
   const d=hypot(p.x-x0,p.z-z0,p.y-y0)
   // Check neighbouring animals and the swept path of a moving foot.
   // The camera can be high over a parked castle and is not a predator.
   const shell=castle&&castle.y-y0<10&&!castle.mini?castle:null
   const center=shell&&hypot(p.x-castle.x,p.z-castle.z)<.8
   const sx=x0-(shell?.x??0),sz=z0-(shell?.z??0),range=shell?hypot(sx,sz):1e4
   const direct=range<13.2?2:!center&&(d<.86||rush&&d<4.8)?1:0
   const threat=direct||(bank&&a.alarm>0?1:0)
   const interest=direct===2?shell:direct?p:cue
   const calm=!center&&!threat&&d<6.6
   a.quiet=calm&&speed<.65?min(5,(a.quiet||0)+delta):0
   a.petTime=calm&&d<2.7?max(0,(a.petTime||0)-delta):0
   const approach=a===visitor&&a.quiet>1.1&&d>1.64&&!a.petTime&&abs(y0-p.y)<1.1
   const alert=threat||d<7.35||sin(.648*t+a.t)>.925
   const graze=max(0,min(1,(sin(.425*t+a.t)-.261)*2.7))
   // In the evening move down to the lee of the hedge in two loose groups.
   const shelter=max(night,rain*.79),west=a.anchorX<1545
   const ax=a.anchorX+(bank?a.nightX:west?-4:3)*shelter,az=a.anchorZ+(bank?a.nightZ:west?-9:6)*shelter
   const stride=.374*graze*(1-.79*shelter),away=hypot(x0-ax,z0-az)
   const rest=!alert&&night>.62&&away<3.5&&sin(.19*t+a.t)<.74
   let go=threat===2?2.51:threat?1.64:approach?min(.77,(d-1.57)*1.8):calm||rest?0:away>(shelter>.42?3.29:4.6)?.65:alert?0:stride
   a.state=threat?'避讓':a.petTime?'蹭手':approach?'靠近':calm?'觀望':rest?'打盹':shelter>.42&&away>3.5?'歸群':alert?'張望':'吃草'
   a.alert+=((rest?.81:alert?1:0)-a.alert)*base
   let dir=a.dir+.59*sin(a.t*3+t*.26)+.32*sin(a.t+t*.415)
   const offset=range<13.2?.06:1
   let vx=sin(dir)*offset,vz=cos(dir)*offset
   if(away>2.3){const pull=.31+.31*shelter;vx+=(ax-x0)*pull;vz+=(az-z0)*pull}
   if(approach){vx=(p.x-x0)*2;vz=(p.z-z0)*2}
   // Small animals keep the closest adult in sight between bites.
   if(!alert&&!rest&&night<.62&&a.size<.81){
    let ewe,near=14
    for(const b of herd)if(b.size>.85){
     const gap=hypot(x0-b.x,z0-b.z)
     if(gap<near){near=gap;ewe=b}
    }
    if(ewe&&near>4.7&&away<6){
     vx+=(ewe.x-x0)*.52;vz+=(ewe.z-z0)*.52
     go=max(go,.43);a.state='跟隨'
    }
   }
   if(threat){
    const dx=x0-interest.x,dz=z0-interest.z,l=max(.1,hypot(dx,dz))
    vx+=dx/l*6.7;vz+=dz/l*6.7
    if(shell&&threat===2){
     const heading=shell.yaw||0,k=cos(heading)*dx-sin(heading)*dz
     vx+=cos(heading)*Math.sign(k)*5;vz-=sin(heading)*Math.sign(k)*5
    }
   }
   for(const b of herd)if(b!==a){
    const ux=x0-b.x,uz=z0-b.z,l=hypot(ux,uz)
    if(l<3.25){vx+=ux*(3.25-l)/l;vz+=uz*(3.25-l)/l}
   }
   if(bank){
    if(!threat&&!calm&&away>3.63)go=max(go,.581)
    bank.guide(a);vx+=a.turnX;vz+=a.turnZ
   }
   const want=Math.atan2(vx,vz)
   const turn=Math.atan2(sin(want-a.angle),cos(want-a.angle))
   a.angle+=max(-1,min(1,turn*1.45))*delta*(threat?3.52:1.08)*min(1,go*3+a.v)
   a.v+=(go*max(.06,cos(turn))-a.v)*base
   const dist=a.v*delta,nx=x0+dist*sin(a.angle),nz=z0+dist*cos(a.angle)
   if(dist>.00002){
    const Y=height(nx,nz)
    if(Y>waterY(nx,nz)+.36&&abs(Y-y0)<dist*.34+.0003&&(!bank||bank.permitted(nx,nz))&&!collision(nx,Y,nz,.79,1.52)&&!herd.some(b=>b!==a&&hypot(b.x-nx,b.z-nz)<1.62)){
     a.x=nx;a.z=nz;a.distance+=dist
     // The stance arc in herdAnimal shortens at low pace. Count the
     // corresponding shorter steps, retaining a finite stop threshold.
     a.travel+=dist/(.843*a.size*min(1,max(.25,a.v/.25)))
    }else{a.dir+=a.sign*.73;a.v=0}
   }
   const x=a.x,z=a.z,look=Math.atan2(sin(Math.atan2(p.x-x,p.z-z)-a.angle),cos(Math.atan2(p.x-x,p.z-z)-a.angle))
   const close=d<(a.skin?.root.visible?88:83)
   if(a.listener){if(close)a.listener.update(delta);else a.listener.reset()}
   if(a.skin)a.skin.root.visible=close
   if(close){
    if(!a.skin){
     a.skin=herdAnimal(ring,false,false,a.size,a.t,true)
     if(bank)a.skin.root.name='機棚牧羊 '+a.index
     // The sheep is a moving skinned mesh. A fixed local envelope covers
     // the full neck sweep and all four legs at both detail levels.
     a.skin.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.64,.12),2.26)
     a.skin.mesh.frustumCulled=true
    }
    const {root,pose,mesh}=a.skin
    const coat=detail[a.coat]
    mesh.geometry=d<(mesh.geometry===coat?26:23)?coat:mid[a.coat]
    if(mesh.geometry===coat&&!mesh.morphTargetInfluences)mesh.updateMorphTargets()
    mesh.castShadow=d<45
    root.position.set(x,height(x,z),z);root.rotation.y=a.angle
    pose(t,a.alert,min(1,a.v/.25),a.travel,max(-.71,min(.71,look)))
    gesture86(a,delta,t,look,rest,rain)
    if(a.listener)glance77(a.skin,a.listener.ear,1.16)
   }else{
    pos.position.set(x,height(x,z),z);pos.rotation.y=a.angle;pos.scale.setScalar(a.size)
    if(bank)bank.incline(pos,x,z,a.angle)
    pos.updateMatrix();low.setMatrixAt(low.count++,pos.matrix)
   }
  }
  low.visible=!!low.count;low.instanceMatrix.needsUpdate=true
 }
 return tick
}
function atanWalk(a){return -a.dir+(a.sign>0?0:Math.PI)}
