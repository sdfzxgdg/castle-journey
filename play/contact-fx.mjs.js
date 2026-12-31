// One pool for shoe strikes, locks, bubbles and spray. No new physics bodies.
import {fishWake} from './src/armoured-wake.mjs.js'
import {miniEye} from './src/rig/mini-eye.mjs.js'
import {hullWake} from './src/rig/hull-wake.mjs.js'
export function contacts43(T,scene,ground){
 const cap=176,pool=[],stamp=new T.Object3D(),color=new T.Color(),point=new T.Vector3()
 const bits=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({transparent:true,opacity:.79,depthWrite:false}),cap)
 bits.name='Footfalls, salt spray and brass catches';bits.visible=false;bits.count=0;bits.frustumCulled=false;scene.add(bits)
 let sequence=0,prior=[],mode='',timer=0
 const seen=new WeakSet(),wake=fishWake(T,scene,ground),hull=hullWake(T,scene,ground,puff)
 scene.userData.seaWake52=[hull.mesh,wake.mesh]
 function puff(x,y,z,n,kind,power=1){
  if(!Number.isFinite(x+y+z))return
  for(let i=0;i<n&&pool.length<cap;i++){
   const u=++sequence*.61803398875%1,w=sequence*.41421356%1,a=2.39996*sequence
   const wet=kind==='sea',dust=kind==='dust',bubble=kind==='air'
   const vel=(dust?1.36:wet?2.38:.85)*(.26+w)*power
   pool.push({x,y,z,vx:vel*Math.sin(a),vz:vel*Math.cos(a),vy:(wet?5.6:dust?.95:bubble?1.45:2.9)*(.34+u*.74)*power,
    age:0,gravity:wet||!dust&&!bubble?9.81:dust?1.87:-.52,life:(wet?.91:dust?.60:bubble?1.25:.41)*(.64+.46*u),
    size:(wet?.068:dust?.11:bubble?.023:.043)*(.64+w*.78)*power,
    tint:bubble?(u>.68?0xaae0df:0x67b3c5):wet?(u>.5?0xeaffff:0x88dbe3):dust?(u>.4?0xc6aa73:0xe1c992):u>.5?0xffb34e:0xfff0b3})
  }
 }
 function step(dt,s,v,helm,fish){
  scene.userData.seaHeading52=null
  wake.step(dt,fish)
  hull.step(dt,s,fish)
  const rig=helm.miniAudioFrame?.rig
  if(rig&&(s.mini==='join'||s.mini==='split')){
   for(const p of rig.parts){
    const a=p.cells[0]
    if(s.mini==='join'){
     if(a.welded||!p.cells.every(m=>m.f>=1)||seen.has(a))continue
     const m=helm.dock.rig.model
     point.copy(a.center).applyQuaternion(m.quaternion).add(m.position)
     if(point.distanceTo(a.p)>.042||a.q.angleTo(m.quaternion)>.085)continue
     seen.add(a);helm.dock.object.localToWorld(point)
     puff(point.x,point.y,point.z,12,'spark')
    }else{
     seen.delete(a)
     if(rig.state.t>=p.impact&&rig.state.t<p.impact+dt){
      a.nodes[0].getWorldPosition(point)
      const h=ground(point.x,point.z)
      if(Math.abs(s.y-h)<4)puff(point.x,h+.14,point.z,10,'dust')
     }
    }
   }
  }
  if(fish.active){
   for(const w of fish.splashes){
    const m=w.link
    if(fish.age<m.impact||seen.has(m))continue
    seen.add(m)
    puff(m.hit.x,m.water+.04,m.hit.z,m.kind==='cell'?46:25,'sea',m.kind==='cell'?1.1:.81)
   }
   const f=fish.helmData()
   if(fish.phase==='sailing')scene.userData.seaHeading52=f.yaw
   if(fish.phase==='sailing'&&Math.abs(f.speed)>.98){
    timer-=dt
    if(timer<0){
     const p=fish.position,side=sequence%2?1:-1
     // Release at the working paddle, never directly on the camera axis.
     const tip=Math.min(2.96,1.67+.34*Math.abs(f.speed))*side
     const sx=Math.sin(f.yaw),cz=Math.cos(f.yaw)
     const x=p.x-sx*2.62+cz*tip,z=p.z-cz*2.62-sx*tip
     if(f.water-p.y>.92)puff(x,p.y-.21,z,3,'air',.68)
     else if(Math.abs(f.speed)>2.1)puff(x,f.water+.034,z,3,'sea',.31)
     timer=.116-.052*Math.min(1,Math.abs(f.speed)/6)
    }
   }
  }else if(v.stage==='closed'&&!s.mini){
   const feet=helm.pose.diag.feet,landing=mode==='arrive'&&s.mode==='land'
   if(s.mode==='land')for(let j=0;j<feet.length;j++){
    const p=feet[j]
    if(p.planted&&(landing||prior[j]===false&&Math.abs(s.v)>1.25)){
     const h=ground(p.x,p.z)
     if(Math.abs(h-s.y)<1.9)puff(p.x,h+.08,p.z,landing?18:6,'dust',landing?1.3:.86)
    }
    prior[j]=p.planted
   }
   if(mode==='arrive'&&s.mode==='swim')for(const f of [-1,1])for(const k of [-1,1])
     puff(s.x+f*2.3,s.y+.04,s.z+k*2.5,25,'sea',.9)
  }else prior.length=0
  mode=s.mode
  if(!pool.length&&!bits.count)return
  let i=0
  for(let j=pool.length-1;j>=0;j--){
   const p=pool[j];p.age+=dt
   const t=p.age
   if(t>=p.life){pool.splice(j,1);continue}
   const r=p.size*(1-(t/p.life)**2)
   stamp.position.set(p.x+t*p.vx,p.y+p.vy*t-.5*p.gravity*t*t,p.z+t*p.vz)
   stamp.scale.set(r,r*(1+.16*Math.abs(p.vy-p.gravity*t)),r)
   stamp.rotation.z=.17*p.vx;stamp.updateMatrix()
   bits.setMatrixAt(i,stamp.matrix);bits.setColorAt(i++,color.setHex(p.tint))
  }
  bits.count=i;bits.visible=i>0
  if(i){bits.instanceMatrix.needsUpdate=true;bits.instanceColor.needsUpdate=true}
 }
 return {step,clearMiniView:miniEye(T),count:()=>bits.count,reset(){scene.userData.seaHeading52=null;wake.reset();hull.reset();prior=[];timer=0;mode='';pool.length=bits.count=0;bits.visible=false}}
}
