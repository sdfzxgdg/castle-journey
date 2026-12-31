import {march117} from '../src/march-audio117.mjs.js'
import {slipstream} from './windrows.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {footsteps} from './footfall.mjs.js'
import {shellFinish,impressions,insectBounds} from './presence.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {deriveHerd} from './herd-lod.mjs.js'
import {adultFarSilhouette,adultHorizonContour,coastFinish} from './wind-coast-far-silhouette.mjs.js'
import {mountWindRescueActors} from './wind-coast-rescue-actors.mjs.js'
import {filaments,echo} from '../inhabitants/fliers.mjs.js'
import {wind} from './passage.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {step} from './basin.mjs.js'
const {sin,cos,atan2,max,min,hypot,abs,PI}=Math
import {journey,calmAt} from './reunion.mjs.js'
import {resident} from './keeper52-pace.mjs.js'

import {lanes,animal,pathAt,total,depth,advance,onSand} from './overrun.mjs.js'
export {lanes,animal,pathAt} from './overrun.mjs.js'
export function procession(scene){
 // A central core is kept for distant terrain queries. The moving
 // calibrated sections in insectContact follow the near creature.
 const pad=height(3963,1148)
 block(3963,1147,3.27,pad-.01,pad+8.46)
 const fan=filaments(scene),line=lanes(),tmp=new T.Object3D(),matrix=new T.Matrix4()
 let rig,hero,walkResident,carrier,bins,tread,feet,clouds,swirl
 const root=new T.Group();scene.add(root)
 const color=new T.Color(),view=new T.Frustum(),viewMat=new T.Matrix4(),bound=new T.Sphere()
 const shoes=[0,0,0,0]
 // Cache only immutable ground contact, never moving eyes, posture or the
 // rescue wave. Re-entering the moving part of the sequence bypasses it.
 const resting=new Array(total)
 // Keep the LOD decision per animal, independent of its current buffer.
 // Stagger by apparent size and use a dead band when hovering.
 const tiers=new Uint8Array(total).fill(255),cuts=[74,227,540]
 function band(id,d,len){
  const apparent=d/max(.62,min(1.13,len/29)),before=tiers[id]
  const tier=apparent<74?0:apparent<227?1:apparent<540?2:3
  if(before!==255&&tier!==before){
   const edge=cuts[tier>before?before:before-1]
   if(abs(apparent-edge)<.041*edge)return before
  }
  tiers[id]=tier;return tier
 }
 function make(){
  rig=deriveHerd(T)
  const red=rig.make('surface',0),far=adultFarSilhouette(T,red),horizon=adultHorizonContour(T,red)
  // The original plates and eyes are baked independently. Keep the two
  // pairs of foot batches on opposite phases instead of sliding the shell.
  bins=[rig.make('surface',2),red,far,horizon].map((stock,tier)=>stock.parts.slice(0,tier===0?2:4).map(({geo,mat},i)=>{
   const m=mat.clone()
   if(i===1){
    // Pack brightness and the response wave in two instance channels.
    m.color.setRGB(1,1,1)
    m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
       // Only the deep chamber has blue adult eyes. The response wave
       // leaves the rim warm and dims the red lens as their steps subside.
       float socket52=smoothstep(.06,.31,color.r-color.g);
       vec3 crimson52=color.rgb*mix(vec3(2.34,.44,.35),vec3(.81,.44,.31),instanceColor.g);
       vColor.rgb=mix(color.rgb,crimson52*instanceColor.r,socket52);
      #endif`)}
   }
   else {
    m.color.setRGB(1.13,1.13,1.02);m.roughness=.73
    if(!i&&m.isMeshStandardMaterial){
     if(tier<2)shellFinish(m)
     else if(geo.hasAttribute('seam97'))coastFinish(m)
    }
   }
   const mesh=new T.InstancedMesh(geo,m,total);mesh.frustumCulled=false;mesh.count=0
   mesh.userData.subject104='王蟲';mesh.castShadow=tier===0&&i===0;mesh.receiveShadow=tier<2;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);return mesh
  }))
  carrier=mountWindRescueActors(T,scene,{canonicalLayer:(q,n)=>rig.make(q,n)})
  hero=rig.model;hero.setAlert(0);hero.extraToggle.toggle(true)
  walkResident=resident(hero);scene.add(hero.group)
  swirl=slipstream(root,total)
  tread=impressions(root,pathAt)
  feet=footsteps(root,hero,pathAt)
  const skin=new Set([hero.hull.material,...hero.plates.map(p=>p.mesh.material)])
  for(const m of skin)if(m.isMeshStandardMaterial)shellFinish(m,true)
  const pts=new T.BufferGeometry()
  pts.setAttribute('puff',new T.BufferAttribute(new Float32Array(total*2),1).setUsage(T.DynamicDrawUsage))
  pts.setAttribute('position',new T.BufferAttribute(new Float32Array(total*6),3).setUsage(T.DynamicDrawUsage))
  clouds=new T.Points(pts,new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{time52:{value:0},dusk52:{value:0},light52:{value:1}},
    vertexShader:`attribute float puff;
     varying vec3 dust52;
     void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      float size=abs(puff)>.001?(puff>0.?16.9:32.4):0.;
      gl_PointSize=clamp(540.*projectionMatrix[1][1]*size/max(1.,-p.z),1.,148.);
      dust52=vec3(abs(puff)*smoothstep(1.,14.,-p.z)*(1.-smoothstep(1030.,1580.,-p.z)),sign(puff),position.z*.51);
     }`,
    fragmentShader:`varying vec3 dust52;uniform float time52,light52,dusk52;
     void main(){
      vec2 uv=2.*gl_PointCoord-1.;
      float drift=dust52.z+time52*.86;
      uv.y=uv.y*(dust52.y>0.?1.26:1.62)-.12*sin(uv.x*4.+drift);
      float n=sin(uv.x*5.5+drift)*sin(uv.y*4.6+drift*.69);
      n+=.51*sin(13.*uv.y+9.*uv.x+drift);
      float d=length(uv)+.11*n;
      float a=(1.-smoothstep(.12,.99,d))*dust52.x*max(.09,.41+.112*n);
      vec3 c=mix(vec3(.26,.32,.40),vec3(.973,.837,.671),light52);
      c=mix(c,vec3(.96,.61,.38),.43*dusk52);
      gl_FragColor=vec4(c,a);
     }`}))
  clouds.frustumCulled=false;root.add(clouds)
 }
 return (dt,t,p,cam)=>{
  march117.begin()
  const reach=hypot(p.x-3480,p.z-1120)<1840
  if(!rig&&!reach)return
  if(!rig)make()
  const near=hypot(p.x-3963,p.z-1148)
  hero.group.visible=near<300&&p.y<212
  walkResident(t,p,near,echo)
  fan(t,p,hero.group.visible,hero.rig.head)
  const inTunnel=p.y<230&&p.x>3810&&p.x<4112&&abs(p.z-1176)<108
  // The eastern approach is behind the high rim. The independent route
  // from the sea or either shoulder has its own approach clock.
  root.visible=reach&&!inTunnel&&(wind.released||p.x<3812||abs(p.z-1176)>438&&p.x<3970)
  carrier.root.visible=false
  if(!root.visible){insectBounds([]);return}
  const age=wind.released?wind.age:wind.approachAge
  const clock=advance(age,wind.call)
  // Salt wind sweeps through the low hollows. Settled feet no longer
  // kick up sand. Fine suspended grains drift for a while on a lee slope.
  const ambient=.234*step(53,21,clock.time)*clock.rate
  if(p.x<3670&&hypot(p.x-2580,p.z-1152)<1160){
   const result=carrier.update({active:true,phase:'shore',...journey(t),elapsed:t,herd:[],camera:cam})
   wind.cargo=result.cargo;wind.rods=result.rods
  }
  wind.settled=0;wind.herd=0
  shoes.fill(0);let c=0;feet.clear();tread.begin();swirl.begin(t)
  // Keep the encounter ledger and near player hit volumes independent of
  // what the camera sees. Only the visible cohorts need matrices and dust.
  const cull=cam?.isPerspectiveCamera&&hypot(cam.position.x-p.x,cam.position.z-p.z)<290
  if(cull){
   cam.updateMatrixWorld()
   view.setFromProjectionMatrix(viewMat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  }
  const fog=clouds.material.uniforms
  fog.time52.value=t;fog.dusk52.value=daylight.dusk;fog.light52.value=daylight.heat
  const puff=clouds.geometry.attributes.puff,position=clouds.geometry.attributes.position
  for(let k=0;k<line.length;k++)for(let j=0;j<depth;j++){
   const id=k*depth+j
   let fixed=clock.time>=46&&resting[id]
   const q=fixed?fixed.pose:animal(line[k],k,j,age,clock),{x,z,len,yaw,slope}=q
   if(!onSand(x,k,j))continue
   const y=fixed?fixed.y:height(x,z),d=hypot(x-p.x,z-p.z,y-p.y)
   if(!fixed&&clock.time>=46&&x-q.stop<.0001)fixed=resting[id]={pose:q,y,tilt:null,bank:null}
   if(d>1500||y<1)continue
   const calm=calmAt(x,z);wind.herd++;if(calm>.98)wind.settled++
   if(q.speed>.02&&d<725)march117.add(x,y,z,len,min(1,q.speed/8),d,p)
   if(cull&&d>106){
    bound.center.set(x,y+len*.16,z);bound.radius=len*1.03+12
    if(!view.intersectsSphere(bound))continue
   }
   const tier=band(k*depth+j,d,len),ix=shoes[tier]++
   const a=(q.stop-x)/(len*.117)*6.283+line[k].phases[j],move=slope
   const dx=sin(yaw),dz=cos(yaw)
   const tilt=fixed?.tilt??-atan2(height(x+dx*11,z+dz*11)-height(x-dx*11,z-dz*11),22)
   const bank=fixed?.bank??atan2(height(x+dz*7,z-dx*7)-height(x-dz*7,z+dx*7),14)
   if(fixed&&fixed.tilt==null){fixed.tilt=tilt;fixed.bank=bank}
   // At the front, legs take weight in staggered waves. Keep the
   // centre fixed over the planted feet once the front reaches the surf.
   const load=(1-move)*(1-.82*calm)*(.5+.5*sin(t*.89+k*.91+j*.67))
   const brace=load*load
   tmp.rotation.set(tilt-.039*brace,yaw,bank+.025*sin(a)*move+.022*brace*sin(t*1.32+k),'YXZ')
   const seed=line[k].phases[j],wave=.5+.5*sin(2*a)
   // A height fit across the breast and tail keeps the lower rim above
   // abrupt crests while allowing the segmented legs to catch the sand.
   const raise=d<212?max(-.23,(height(x-8*dx,z-8*dz)+height(x+8*dx,z+8*dz))*.5-y-.31):-.21
   tmp.position.set(x,y+min(.84,raise)+len*(.006*cos(2*a)*move+.017*brace)+.034*cos(t*1.47+seed),z)
   tmp.scale.set(len*(.487+.034*sin(seed)),len*(.421+.046*cos(seed)+.003*sin(1.44*t+seed)),len)
   tmp.updateMatrix()
   bins[tier].forEach((mesh,i)=>{
    if(i===0){
     const tone=.831+.17*cos(seed*3.1)+.053*sin(x*.031+z*.037)
     mesh.setColorAt(ix,color.setRGB(tone*(1.07+.18*sin(seed)),tone,tone*(.94-.18*sin(seed))))
    }else if(i===1){
     const iris=.84+.16*sin(t*1.85+seed+x*.011)
     mesh.setColorAt(ix,color.setRGB(iris,calm,1))
    }
    if(i<=1)mesh.setMatrixAt(ix,tmp.matrix)
    else{
     const u=(i===2?1:-1)*move
     mesh.setMatrixAt(ix,matrix.makeTranslation(0,.043*max(0,cos(a)*u),.044*sin(a)*u).premultiply(tmp.matrix))
    }
   })
   if(!tier)feet.add(line[k],k,j,q,tmp.matrix,t,calm)
   tread.add(line[k],k,j,q,d)
   // At distance secondary wakes merge. Retain individual point puffs.
   // A longer moving back rank should not coat the shoreline in
   // uniform haze. Broad wakes belong to the heaviest moving shells.
   const impulse=move*min(1,q.speed*.22)*(.32+.68*step(309,103,d))*(.61+.39*step(11,31,len))
   if(d<348||len>22||seed>5)swirl.add(q,d,impulse,seed,ambient,calm)
   const dry=1-.82*daylight.rain,air=max(.025,.5+.5*sin(t*.86+seed+x*.052))
   const creep=air*(ambient+.13*daylight.wind)*dry
   const dust=(impulse*(.65+.35*wave)+.078*air)*dry+creep*.24
   // A low bright skirt rolls off the moving feet. A thinner, downwind
   // plume lifts and breaks up instead of following every shell as a disc.
   puff.setX(c,dust*(.61+.39*step(440,115,d)))
   const X=x-dx*len*.39+2.6*sin(seed+t*.71),Z=z-dz*len*.41+3.3*sin(a*.21)
   const sand=d<698?height(X,Z):y
   position.setXYZ(c++,X,sand+.78+wave*.67,Z)
   if(dust>.08||creep>.04){
    puff.setX(c,(-dust*(.69+.35*air)-.73*creep)*(.54+.46*step(390,104,d)))
    position.setXYZ(c++,x-dx*len*.731+3.4*sin(.64*t+seed),y+2.57+5.6*air,z-dz*len*.49+4.3+10*sin(seed+t*.27))
   }
  }
  feet.finish();tread.finish();swirl.end();insectBounds(tread.moving)
  for(const a of [puff,position]){
   a.clearUpdateRanges();a.addUpdateRange(0,c*a.itemSize);a.needsUpdate=true
  }
  clouds.geometry.setDrawRange(0,c)
  bins.forEach((group,i)=>group.forEach(m=>{
   m.count=shoes[i]
   if(!m.count)return
   for(const a of [m.instanceMatrix,m.instanceColor])if(a){
    a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true
   }
  }))
 }
}
