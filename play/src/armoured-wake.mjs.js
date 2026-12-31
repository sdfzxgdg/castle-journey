// A sampled water trail stays where the paddle struck. Rotating at rest
// cannot swing an old wake around with the hull. One streaming draw.
import {wakeLace} from './rig/wake-lace.mjs.js'
const sat=x=>Math.min(1,Math.max(0,x))
const ease=x=>x*x*(3-2*x)
const skim=depth=>ease(sat((1.71-depth)/1.49))
export function fishWake(T,scene,ground){
 const samples=43,strips=4,bands=3,total=samples*strips*bands
 const points=new Float32Array(total*3),rgba=new Float32Array(total*4),indices=[]
 const shelf=Array.from({length:samples},()=>({x:0,y:0,z:0,s:0,c:0,t:0,w:0,drift:0}))
 for(let a=0;a<strips;a++)for(let i=1;i<samples;i++){
  const k=(a*samples+i)*bands
  for(let j=0;j<bands-1;j++){
   const p=k+j
   indices.push(p-bands,p,p+1,p-bands,p+1,p+1-bands)
  }
 }
 const g=new T.BufferGeometry()
 const p=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage)
 const color=new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',p);g.setAttribute('color',color);g.setIndex(indices)
 const {material:m,stamp}=wakeLace(T,g,total)
 const mesh=new T.Mesh(g,m)
 mesh.name='甲骨魚・破水的弧線'
 mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=7
 scene.add(mesh)
 let now=0,at=-1,used=0,lastDraw=-Infinity
 function reset(){mesh.visible=false;now=used=0;at=-1;lastDraw=-Infinity}
 function step(dt,fish){
  now+=dt
  const live=fish?.phase==='sailing',pos=live&&fish.position
  const a=pos&&fish.helmData(),speed=pos?Math.abs(a.speed):0
  const depth=pos?a.water-pos.y:Infinity
  const power=sat((speed-.16)/6.16)
  const w=pos&&depth<2.41?power*(1.58-.58*power):0
  if(w>0||used){
   const tip=at>=0?shelf[at]:null
   if(!tip||now-tip.t>=.048){
    const stale=!tip||now-tip.t>.18||pos&&Math.hypot(tip.x-pos.x,tip.z-pos.z)>2.6
    if(stale)used=0
    at=(at+1)%samples
    const q=shelf[at],direction=a&&a.speed<-.16?-1:1
    if(pos&&w>0){
     q.c=Math.cos(a.yaw)*direction;q.s=Math.sin(a.yaw)*direction
     q.x=pos.x;q.y=a.water+.04;q.z=pos.z;q.drift=.39+.163*speed
     q.w=ground(pos.x,pos.z)<a.water-.02?w:0
     q.direction=direction
     if(tip?.w>0&&tip.direction!==direction)q.w=0
     q.depth=depth
     q.roll=Math.sin(a.roll||0)*direction
     q.pitch=Math.sin(a.pitch||0)
     q.load=Math.max(-1,Math.min(1,(.38*(a.turn||0)-1.81*(a.roll||0))*direction))
     q.tuck=direction>0?ease(sat((speed-.8)/5.59)):0
     q.bend=Math.min(.56,Math.abs(a.turn||0)/Math.max(1.21,speed))
     q.breach=sat((a.dy||0)/3.6)*skim(depth)
     if(q.w>0)mesh.userData.seaLevel52=Math.abs(a.water)<.16
    }else if(tip){Object.assign(q,tip);q.w=0}
    q.t=now;used=Math.min(samples,used+1)
   }
  }
  if(used<2){mesh.visible=false;return}
  // A ripple drifts centimetres per frame. Sample thrust every tick, but
  // stream the strip only at drawing cadence, never per physics substep.
  if(now-lastDraw<.03)return
  lastDraw=now
  let active=false
  for(let i=0;i<samples;i++){
   const q=shelf[(at-Math.min(i,used-1)+samples)%samples]
   const age=now-q.t,t=sat(age/1.93)
   const fade=i<used-1?q.w*(1-t)*(1-t)*sat(age*6.2):0
   for(let lane=0;lane<strips;lane++){
    const side=lane%2?1:-1,blade=lane>1
    const k=lane*samples+i,flow=q.t*9.4+age*2.9+side*1.82
    const wave=.08*Math.sin(flow)+.028*Math.sin(2.74*flow)
    // The longitudinal route indicates the outward-loaded paddle. Its
    // opposite blade tucks by speed and stays tucked inside the turn.
    const load=-side*q.load
    const tuck=q.tuck*(1-.84*Math.max(0,load))
    const lateral=blade?3.03-1.29*tuck:.95
    const root=blade?2.09+1.17*tuck:.23
    const surface=skim(q.depth-q.roll*side*lateral-root*q.pitch)
    const drift=age*q.drift*(blade?.77:.89)
    const out=load<0?drift/(1+1.28*q.bend*drift):drift*(1+.41*load)
    const offset=lateral+wave+out
    const aft=root*q.direction+.37*t
    const half=(blade?.202:.252)*(.84+2.29*t+.34*Math.cos(flow))*(1+.24*load)
    const x=q.x-q.s*aft+side*q.c*offset,z=q.z-q.c*aft-side*q.s*offset
    const wake=blade?.29-.091*tuck:.37
    const opacity=Math.min(.397,fade*wake*surface*(.73+.27*Math.cos(flow*1.7))*(1+.34*load+.22*q.breach))
    const alpha=opacity>0&&ground(x,z)<q.y-.05?opacity:0
    active ||= alpha>0
    for(let n=0;n<bands;n++){
     const h=half*(n-1),j=k*bands+n
     p.setXYZ(j,x+side*q.c*h,q.y+.017*Math.sin(flow*2.02+n),z-side*q.s*h)
     stamp.setXY(j,n-1,age)
     color.setXYZW(j,.62,.88,.91,n===1?alpha:0)
    }
   }
  }
  mesh.visible=active
  if(active){p.needsUpdate=true;color.needsUpdate=true;stamp.needsUpdate=true}
  else if(!w)reset()
 }
 return {step,reset,mesh}
}
