import {makeBell77} from './art/shore77-belfry.mjs.js'
import {bayWing77,bayScrew77,baySpray77} from './art/cove77-plane.mjs.js'
import {cabletrail} from './art/cabletrail.mjs.js'
import {westWorks} from './west52-works.mjs.js'
import {kitewind} from './art/kitewind.mjs.js'
import {streamforge} from './art/streamforge.mjs.js'
import {coalroad} from './art/coalroad.mjs.js'
import {cablepass} from './art/cablepass.mjs.js'
import {airSurface} from './art/air-surface89.mjs.js'
import {courier,airscrew} from './art/courier.mjs.js'
import {egrets} from './art/egrets.mjs.js'
import * as T from './vendor/three.module.min.js'
import {trial,demonstration77} from './floatplane.mjs.js'
import {visits,elapsed} from './outings.mjs.js'
import {pins} from './routes.mjs.js'
import {glider} from './dune/sailplane.mjs.js'
import {height} from './atlas.mjs.js'
import {batch,naturalMaterial,random,tau,PI,mix,cos,sin,hypot,clamp01,min,max,abs} from './sculpt.mjs.js'
const rust=0xb64728,cream=0xf6e2af,teal=0x19676f,iron=0x26353b,timber=0x7e4222,gold=0xdd9226,white=0xfff2d2
const smooth=t=>clamp01(t)**2*(3-2*clamp01(t))
// A fore-and-aft rig with wind in the panels, shared by the landing animation.
function rigSchooner(b){
 for(const [z,h,w,colour] of [[2.65,17,7.28,cream],[-4.58,12.3,4.58,0xd97336]]){
  b.beam([0,.1,z],[0,h,z],.187,timber,7,.1)
  b.beam([0,2.38,z],[w*.51,2.61,z-w*.87],.107,timber,6)
  for(let i=0;i<8;i++){
   const P=(s,t)=>[w*t*(1-s)*.5+1.5*sin(t*PI)*sin((1-s)*1.95),2.68+(h-3.33)*s+.36*t,z-w*t*(1-.91*s)*.87]
   for(let j=0;j<6;j++)b.quad(P(i/8,j/6),P((i+1)/8,j/6),P((i+1)/8,(j+1)/6),P(i/8,(j+1)/6),i===6?rust:colour,.86+.029*i)
  }
  for(let x of [-2.4,2.4])b.beam([0,h,z],[x,1.64,z-.53],.047,iron,4)
  b.quad([0,h,z],[2.55,h-.59,z-.98],[0,h-.95,z],[0,h-.95,z],rust)
 }
 b.quad([0,15.7,2.84],[.3,2.85,3.49],[1,3.31,8.11],[1.12,4.13,8.11],0xf0ae4a)
 b.beam([0,15.8,2.65],[0,1.5,8.36],.058,iron,4)
 for(let j=-3;j<=3;j++)b.box(0,1.57,j*1.4,5.36-.178*j*j,.23,.44,timber)
 return b
}
function tender(c){
 const b=batch()
 for(let side of [-1,1])for(let i=0;i<16;i++){
  const p=(t,k)=>[side*(2.35+.96*k)*(1-.995*(t+.5)**4),.17+1.27*k+.98*t*t,17*t]
  const a=i/16-.5,j=a+1/16
  for(const [u,v,t] of [[-.82,.21,0x662c20],[.21,.86,c],[.86,1,cream]])b.quad(p(a,u),p(j,u),p(j,v),p(a,v),t)
  b.quad(p(a,1),p(j,1),[0,1.49,j*17],[0,1.49,a*17],0x9b693f)
 }
 if(c===teal)return rigSchooner(b)
 b.box(0,2.72,-.8,4.62,2.64,7.8,cream);b.box(0,3.23,-.8,4.73,1.1,7.94,0x294653)
 b.box(0,4.18,-.8,5.08,.32,8.39,c)
 for(let i=-4;i<=3;i++)b.box(0,3.26,i-.81,4.79,1.43,.137,cream)
 b.beam([0,3,-2],[0,6.48,-2],.68,rust,11)
 b.beam([0,5.96,-2],[0,6.58,-2],.73,iron,11)
 b.beam([0,0,4.35],[0,9.86,4.35],.139,iron)
 b.quad([0,9.8,4.35],[.36,9.72,1.42],[.13,8.38,1.74],[0,8.6,4.35],rust)
 return b
}
export function encounters(scene,noise){
 const mat=naturalMaterial(noise,'town'),lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const refresh=[]
 for(const stop of visits){
  const {id,u,v,look}=stop,[,X,Z,Y]=pins[id],g=new T.Group(),r=random(132+id*337)
  g.name=stop.label;g.position.set(X,0,Z);scene.add(g)
  const y=(x,z)=>height(X+x,Z+z)
  const fixed=batch(),motion=[]
  let heat
  const part=(b,m=mat)=>b.attach(g,m,stop.label,true)
  if(id===8)motion.push(glider(g,noise))
  if(id===1||id===5){
   const sea=id===5
   const hull=sea?bayWing77(g,stop.label):part(courier(),airSurface())
   let spin
   if(sea)spin=bayScrew77(hull)
   else {
    const prop=batch()
    airscrew(prop)
    spin=prop.attach(hull,hull.material,'螺旋槳')
   }
   const mist=sea?baySpray77(hull,scene):null
   motion.push((a,t,p)=>{
    if(!sea&&hull.userData.piloted77)return
    if(sea){
     const f=trial.state||demonstration77(a)
     hull.visible=true
     if(f){
      hull.position.set(f.x-X,f.y,f.z-Z)
      hull.rotation.set(-f.pitch,f.yaw,f.bank,'YXZ')
      spin.rotation.z=f.prop
      mist.visible=f.water&&f.v>2.9
      if(mist.visible){
       mist.rotation.x=-hull.rotation.x
       mist.position.y=1.82-f.y
       mist.flow77(f)
      }
     }else{
      hull.position.set(85,1.82+.075*sin(2*t),-93)
      hull.rotation.set(.006*sin(t*.79),PI,.013*sin(1.39*t),'YXZ')
      mist.visible=false
     }
     hull.userData.trim100(f,p)
     return
    }
    const moving=a<13
    const run=moving?a*a/(1+a*.21):0
    const climb=max(0,run-6.8)
    spin.rotation.z=moving?a*56:0
    const dy=climb*5.87
    hull.rotation.order='YXZ'
    hull.position.set(15-run*4.41,y(15,-59.5)+1.84+dy,-59.5+run*7.64)
    hull.rotation.y=-PI/6
    hull.rotation.x=-.36*smooth((run-4)/5)
    hull.rotation.z=-.52*smooth((run-14)/6)
    hull.visible=a<12.72||a>=13
   })
  }
  if([12,19].includes(id)){
   const boat=part(tender(id===12?teal:0x234469))
   let south=id!==12,dir=south?1:-1
   if(!south)boat.scale.setScalar(1.24)
   const W=batch()
   for(let j=0;j<96;j++){
    let f=r(),h=f*16
    W.ell((j%2?1:-1)*(1.52+f*4.5),.06+r()*.2,4-h,.14+f*.36,.11,.9*r()+.3,0xeffff4,6,3)
   }
   const wake=W.attach(boat,lamp,'船尾水花')
   motion.push((a,t)=>{
    const advance=smooth(a/9)-smooth((a-15)/16)
    boat.position.set((id===12?-68:54)+(1-advance)*(id===12?-42:24),.1*sin(t*1.54),dir*((id===19?79:61)+(id===12?76:123)*(1-advance)))
    boat.rotation.y=(south?PI+.19:.33-.62*advance)+PI*smooth((a-12)/4)-PI*smooth((a-30)/4)
    boat.rotation.z=.047*sin(t*1.37+id)
    wake.visible=advance>.02&&advance<.99
   })
  }

  if(id===2)motion.push(coalroad(g))
  if(id===10)motion.push(cablepass(g))
  if(id===20)motion.push(cabletrail(g))
  // The East Cape's rotating optics now live on the real tower
  // (inhabitants/east-watch) and read the same elapsed(11,t) signal.
  if(id===23||id===15){
   const well=id===23
   const b=batch()
   if(well){
    for(let i=0;i<10;i++){
     let a=i*tau/10
     b.box(.71*sin(a),0,.71*cos(a),.454,1.21,.14,i%2?timber:0xb3803d,a)
    }
    b.beam([0,.47,0],[0,.5,0],.71,0x4adacf,16)
    for(let k of [-1,1])b.beam([.69*k,.53,0],[0,1.24,0],.047,iron)
    b.beam([0,1.2,0],[0,2.16,0],.084,timber)
   }else{
    makeBell77(fixed,b,Y)
   }
   const bell=part(b)
   motion.push(a=>{
    if(well){
     const d=smooth(a/4.9)-smooth((a-9)/4.9)
     bell.position.set(-32,142+.93+d*4.84,-9)
     bell.scale.y=1
    }else{
     bell.position.set(-30,Y+20,12);bell.rotation.z=.57*sin(a*4.28)*Math.exp(-a*.25)
    }
   })
  }
  const western=(id===14||id===15)&&westWorks(id,g,noise)
  if(id===0)motion.push(egrets(g,X,Z))
  if(id===13)motion.push(kitewind(g))
  const mill=id===18?streamforge(scene,g):null
  if(mill)heat=mill.fire
  part(fixed)
  if([5,12,19].includes(id))g.traverse(m=>{if(m.isMesh)m.layers.enable(6)})
  refresh.push((t,p)=>{
   g.visible=id===5&&!!trial.state||(p.x-X)**2+(p.z-Z)**2<968**2
   if(!g.visible){if(heat)heat.intensity=0;return}
   const a=elapsed(id,t)
   if(western)western(a,t,p)
   if(mill)mill.step(a,t,p)
   for(const f of motion)f(a,t,p)
  })
 }
 return (t,p)=>{for(const f of refresh)f(t,p)}
}

