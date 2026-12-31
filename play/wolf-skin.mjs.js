import {refit81,digits81,bib81} from './inhabitants/stride81.mjs.js'
import {muzzle81} from './inhabitants/moro81.mjs.js'
import {wolfStudy,ink} from './atelier.mjs.js'
import {collar,coatVariant} from './inhabitants/guard.mjs.js'
import {surface} from './surface.mjs.js'
const {min,max,PI,sin,cos,hypot,abs,sqrt,atan2,exp}=Math,tau=2*PI
const clamp=(v,a,b)=>min(b,max(a,v))
export function skinWolf(T,scene,ground,age=0){
 const source=coatVariant(T,wolfStudy(),age)
 const {obj,bind}=age?source:refit81(T,source),root=new T.Group()
 root.name=age?'Young wolf '+age:'Great wolf';scene.add(root)
 const V=(...a)=>new T.Vector3(...a)
 const rest=bind.map(([name,p,q])=>V(...p))
 const axes=bind.map(([name,p,q])=>V(...q).sub(V(...p)).normalize())
 // World-space IK targets drive transforms relative to the animal. The
 // individual bind inverses let the body and every lock share one pose.
 const B=bind.map(([name,p])=>{
  const b=new T.Bone();b.name=name;b.position.set(...p);root.add(b);return b
 })
 const rig=new T.Skeleton(B,rest.map(v=>new T.Matrix4().makeTranslation(-v.x,-v.y,-v.z)))
 const mat=surface(T,ink(),true),express=[]
 for(const {name,g} of obj){
  const m=new T.SkinnedMesh(g,mat)
  if(g.morphAttributes.position)express.push(m.morphTargetInfluences)
  m.bind(rig,new T.Matrix4());m.name=name;m.frustumCulled=false
  m.layers.enable(7);m.castShadow=m.receiveShadow=true;root.add(m)
 }
 if(age)collar(T,root,rig,age,mat.userData.clock).layers.enable(7)
 const face=age?null:muzzle81(T,B[2])
 if(!age){bib81(T,root,rig);digits81(T,root,rig)}
 const legs=[3,7,11,15].map((k,i)=>({k,fore:i>=2,off:i%2===0?.5:0,
  upper:rest[k].distanceTo(rest[k+1]),lower:rest[k+1].distanceTo(rest[k+2]),bearing:0,face:0,lift:0,
  anchor:V(),start:V(),end:V(),phase:-1,contact:false,settle:0,travel:0}))
 const inv=new T.Matrix4(),tmp=V(),nextPad=V(),goal=V(),a1=V(),a2=V(),a3=V(),a4=V()
 let alarm=0,scent=0,response=0,lean=0
 let previous=null,cycle=0,trot=0,brave=0,moving=0,lookAt=0,attention=0
 const shade=occlusion(T,root,ground)

 function follow(k,parent){
  B[k].position.copy(rest[k]).sub(rest[parent]).applyQuaternion(B[parent].quaternion).add(B[parent].position)
 }
 function link(k,h,t){
  B[k].position.copy(h)
  B[k].quaternion.setFromUnitVectors(axes[k],tmp.subVectors(t,h).normalize())
 }
 function pose(t,{x,z,a,look,watch,startle=0,sniff=0,answer=0},elapsed,ear=null){
  mat.userData.clock.value=t
  const dt=clamp(elapsed,.0001,.24),r=previous||{x,z,a}
  const d=hypot(x-r.x,z-r.z),turn=atan2(sin(a-r.a),cos(a-r.a))
  const reset=!previous||d>.69||abs(turn)>.97
  // Progress is measured at the hip, not from elapsed wall time. A
  // young wolf takes more steps around the same corner than the adult.
  const scale=root.scale.x,gait=reset?0:d+.87*scale*abs(turn)
  const speed=min(gait/dt,4.2),pace=speed/scale
  const stride=clamp(.625+.284*pace,.703,1.411)
  const beat=gait/(stride*scale)
  if(reset){cycle=0;trot=0;moving=0}
  cycle+=beat
  const goalTrot=clamp((pace-1.18)/1.41,0,1)
  trot+=clamp(goalTrot-trot,-beat*.73,beat*.73)
  moving+=(min(1,pace/.55)-moving)*(1-exp(-dt*13))
  brave+=(watch-brave)*(1-exp(-dt*4.8));lookAt+=(look-lookAt)*(1-exp(-dt*7))
  alarm+=(startle-alarm)*(1-exp(-dt*9))
  scent+=(sniff-scent)*(1-exp(-dt*3.6))
  response+=(answer-response)*(1-exp(-dt*6))
  lean+=(clamp(turn/dt,-2,2)-lean)*(1-exp(-dt*6))
  const drawBreath=(.5+.5*cos(1.64*t))**4
  const sniffArc=scent*drawBreath*(.74+.26*cos(12*t))
  const listen=response*(.64+.36*sin(t*3.1))
  const at=t+.28*sin(.59*t)+.31*age
  if(watch>.37&&brave<.25)attention=t
  const blinkTime=(at+1.48)%5.08
  // The old triangular pulse only reached full closure at one instant.
  // Keep the same beat and duration. A 52 ms hold spans even a 24 Hz
  // sample at the fastest point of the slightly irregular clock above.
  const lid=clamp(min((blinkTime-.005)/.077,(.243-blinkTime)/.109),0,1)
  const blink=lid*lid*(3-2*lid)
  const flutter=(side)=>Math.pow(max(0,cos((t-attention)*2.17+side*.77)),16)*(.29+.93*brave)+.38*alarm+.43*listen*(side*lookAt>0?1:.21)+.19*(.5+.5*sin(t*1.91+side))
  const rustle=ear?.start||0,raise=(ear?.turn||0)*(1-alarm)*(1-response)
  for(const weight of express){
   weight[0]=max(blink,.62*response**6,.68*(ear?.close||0))
   weight[1]=min(1,flutter(-1)+rustle*(ear?.side===-1?.86:.34))
   weight[2]=min(1,flutter(1)+rustle*(ear?.side===1?.86:.34))
  }
  if(face)face(max(blink,.54*response**6,.68*(ear?.close||0)),
   min(1,flutter(-1)+rustle*(ear?.side===-1?.86:.34)),
   min(1,flutter(1)+rustle*(ear?.side===1?.86:.34)),lookAt+.19*raise*(ear?.side||0),brave,t)
  const Y=ground(x,z),dx=sin(a),dz=cos(a)
  root.position.set(x,Y,z);root.rotation.y=a;root.updateMatrixWorld(true)
  inv.copy(root.matrixWorld).invert()
  const crawl=cycle*tau,rise=.032*sin(2*crawl)*moving+.019*sin(1.84*t)-.065*alarm-.037*sniffArc
  const span=.831*scale
  const slope=-atan2(ground(x+dx*span,z+dz*span)-ground(x-dx*span,z-dz*span),2*span)
  const spine=B[0]
  spine.position.copy(rest[0]);spine.position.z-=.092*alarm+.032*response;spine.position.y+=rise+.723*sin(slope)
  spine.position.x+=.034*lean+.051*sin(crawl+.49)*moving
  spine.rotation.set(slope+.045*alarm,.025*sin(crawl)*moving,.032*sin(crawl-.7)*moving-.043*lean,'YXZ')
  follow(1,0)
  B[1].rotation.set(-.327+.685*sniffArc-.048*response+(.125+.048*cos(crawl*2))*moving-.046*brave+.021*sin(t*1.38)+slope*.57,lookAt*.31,spine.rotation.z*.55,'YXZ')
  follow(2,1)
  B[2].rotation.set((age===1?.118:age===2?.141:.333)+(age?.485:.399)*sniffArc+.021*sin(t*15)*sniffArc+(age?.101:.056)*response-.071*alarm+.016*sin(1.65*t)+.025*explicitNod(brave,t)+brave*(age?-.071:.047)+.021*sin(2*crawl)*moving,lookAt*1.142,.026*sin(1.38*t)+brave*.065+(age?.24:.123)*listen,'YXZ')
  if(!age){
   // The eyes attend first. The slower nod follows the call and the
   // shoulders carry the weight without translating planted feet.
   B[2].rotation.x+=response*(.056*sin(2.43*t)-.082)-.056*raise
   B[2].rotation.z+=.018*lean-.018*response
  }
  if(raise){
   B[2].rotation.x-=.076*raise
   B[2].rotation.z+=ear.side*(age?.147:.094)*raise
  }
  for(let k=19;k<B.length;k++){
   const i=(k-19)%3,s=k<22?-1:1
   follow(k,i===0?0:k-1)
   B[k].rotation.set(slope*.72+.067*sin(t*1.97+.62*s-.35*i)+brave*.138-.143*alarm+.069*response+(.064+.057*cos(crawl-i*.37))*moving,
    (.116+.031*i+.085*response+.041*age)*sin((1.29+.33*age)*t+.43*s-i*.49)-alarm*.11*s+.088*sin(crawl-i*.45)*moving-s*.09*brave-.086*lean,.035*s,'YXZ')
  }
  for(const l of legs){
   const {k,fore,anchor,start,end}=l
   const step=cycle+l.off+(fore?.769-.269*trot:0),phase=step%1,base=rest[k+3]
   const stance=.63-.091*trot
   const run=gait>.000008
   // Extrapolate the next stance midpoint along actual travel, including
   // side-steps and pivoting. Coordinates stay in metres after scaling.
   // Predict from touchdown, not from the current swing frame. On a
   // steady stride the destination then remains fixed through the arc.
   const lead=phase>=stance?1.-phase:0
   const reach=run?(.489*stance+lead)*stride*scale/gait:0
   const pred=clamp(turn*reach,-.775,.775)
   const xv=base.x*cos(pred)+base.z*sin(pred),zv=base.z*cos(pred)-base.x*sin(pred)
   goal.set(xv,0,zv).applyMatrix4(root.matrixWorld)
   goal.x+=(x-r.x)*reach;goal.z+=(z-r.z)*reach
   goal.y=ground(goal.x,goal.z)
   // A phase can start part way through a swing (turning from rest),
   // or stop before its target. Limit horizontal reach over physical
   // time and land at the reachable point, not beyond the shoulder.
   const maxTravel=dt*min(11.42,4.48*scale+2.314*speed)
   const reachPad=point=>{
    const u=point.x-anchor.x,v=point.z-anchor.z
    const f=min(1,maxTravel/max(.000001,hypot(u,v)))
    anchor.x+=f*u;anchor.z+=f*v
   }
   if(reset||l.phase<0){
    anchor.set(base.x,0,base.z).applyMatrix4(root.matrixWorld)
    anchor.y=ground(anchor.x,anchor.z);end.copy(anchor);start.copy(anchor)
    l.settle=0;l.contact=true;l.face=l.bearing=l.lift=a
   }else if(phase>=stance&&run){
    if(l.contact){start.copy(anchor);l.lift=l.bearing}
    const f=(phase-stance)/(1-stance),blend=f*f*(3-2*f)
    end.copy(goal);reachPad(nextPad.lerpVectors(start,end,blend))
    l.face=a+pred
    l.bearing=l.lift+blend*atan2(sin(l.face-l.lift),cos(l.face-l.lift))
    anchor.y=ground(anchor.x,anchor.z)+scale*(.105+.078*trot)*sin(PI*f)*moving
    l.contact=false;l.settle=0
   }else if(!l.contact&&run){
    reachPad(end);anchor.y=ground(anchor.x,anchor.z);l.bearing=l.face;l.contact=true;l.settle=0
   }else if(!run&&!l.contact){
    // Finish the foot already in the air. Never drag a resting paw.
    l.settle+=dt
    const f=1-exp(-dt*16)
    reachPad(nextPad.lerpVectors(anchor,end,f));anchor.y=ground(anchor.x,anchor.z)+max(0,anchor.y-ground(anchor.x,anchor.z))*(1-f)
    l.bearing+=f*atan2(sin(l.face-l.bearing),cos(l.face-l.bearing))
    if(l.settle>.24||anchor.distanceTo(end)<.003){
     reachPad(end);anchor.y=ground(anchor.x,anchor.z);l.bearing=l.face;l.contact=true
    }
   }
   l.phase=phase
   a4.copy(anchor).applyMatrix4(inv)
   // A planted paw keeps its world bearing, including during a turn.
   const fx=sin(l.bearing)*.14*scale,fz=cos(l.bearing)*.14*scale
   const pitch=-atan2(ground(anchor.x+fx,anchor.z+fz)-ground(anchor.x-fx,anchor.z-fz),.28*scale)
   const roll=atan2(ground(anchor.x+fz,anchor.z-fx)-ground(anchor.x-fz,anchor.z+fx),.28*scale)
   const pad=B[k+3]
   pad.rotation.set(pitch,l.bearing-a,roll,'YXZ')
   a4.add(tmp.set(0,base.y,0).applyQuaternion(pad.quaternion))
   pad.position.copy(a4)
   // Hock, wrist and joint lengths come from the authored bind pose.
   a3.copy(rest[k+2]).sub(base).add(a4)
   a1.copy(rest[k]).sub(rest[0]).applyQuaternion(spine.quaternion).add(spine.position)
   a1.z+=clamp((a4.z-base.z)*(fore?.273:.218),-.157,.162)
   a1.y+=.03*cos(tau*step)*moving
   const upper=l.upper,lower=l.lower
   const foreReach=hypot(a3.x-a1.x,a3.z-a1.z)
   const riseLimit=sqrt(max(.09,(upper+lower-.005)**2-foreReach*foreReach))
   a1.y=min(a1.y,max(a1.y-.123,a3.y+riseLimit))
   const len=max(.05,a1.distanceTo(a3))
   const shoulder=(upper*upper-lower*lower+len*len)/(2*len)
   const bow=(fore?-1:1)*sqrt(max(.001,upper*upper-shoulder*shoulder))
   const dy=a1.y-a3.y,runZ=a3.z-a1.z,norm=max(.02,hypot(dy,runZ))
   a2.lerpVectors(a1,a3,shoulder/len);a2.z+=bow*dy/norm;a2.y+=bow*runZ/norm
   link(k,a1,a2);link(k+1,a2,a3);link(k+2,a3,a4)
  }
  shade(x,Y,z,dx,dz,legs,inv)
  previous={x,z,a}
 }
 return {root,pose,rig,get soles(){return legs.map(l=>l.anchor)},get contacts(){return legs.map(l=>l.contact)}}
}
function explicitNod(brave,t){return brave*sin(t*3.6)}
// Sample the actual sloping path beneath each heel. Feathered edge avoids a
// hard disc; a lifted paw contributes progressively less occlusion.
function occlusion(T,root,ground){
 const geo=new T.BufferGeometry(),index=[],tint=[],sites=[]
 for(let k=0;k<5;k++){
  const base=sites.length
  for(let j=0;j<3;j++)for(let i=0;i<12;i++){
   const t=tau*i/12,r=[.01,.54,1][j]
   sites.push([k,cos(t)*r*(k?.249:.81),sin(t)*r*(k?.334:1.784),[.48,.237,0][j]])
   tint.push(.014,.017,.007,0)
   if(j<2){
    const a=base+12*j+i,b=base+12*j+(i+1)%12
    index.push(a,a+12,b,b,b+12,a+12)
   }
  }
 }
 const points=new T.BufferAttribute(new Float32Array(sites.length*3),3),rgb=new T.Float32BufferAttribute(tint,4)
 geo.setAttribute('position',points);geo.setAttribute('color',rgb);geo.setIndex(index)
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 m.name='Terrain contact';m.frustumCulled=false;m.material.forceSinglePass=true;root.add(m)
 const w=new T.Vector3()
 return (x,Y,z,dx,dz,legs,inv)=>{
  let X,Z,k0=-1,a
  for(let i=0;i<sites.length;i++){
   const [k,u,v,f]=sites[i]
   if(k!==k0){
    k0=k;X=0;Z=0;a=.786
    if(k){const p=legs[k-1].anchor;w.copy(p).applyMatrix4(inv);X=w.x;Z=w.z+.093;a=clamp(1-5.7*(p.y-ground(p.x,p.z)),0,1)}
   }
   const U=X+u,V=Z+v
   points.setXYZ(i,U,.027+ground(x+U*dz+V*dx,z-U*dx+V*dz)-Y,V);rgb.setW(i,a*f)
  }
  points.needsUpdate=rgb.needsUpdate=true
 }
}
