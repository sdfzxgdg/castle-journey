// The dawn/dusk lamps and all coloured pieces are owned by a single gift.
// Small static parts of a prop share a draw. Only moving assemblies separate.
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
export const {sin,cos,PI,min,max,abs,sqrt,atan2,hypot}=Math,TAU=PI*2
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const clamp=x=>max(0,min(x,1)),ease=x=>(x=clamp(x),x*x*(3-2*x))
export const mix=(a,b,t)=>a+(b-a)*t
// One checked, short hand-off. While the fingers are closed the point is
// read live. Remember the launch point across low frame rates and arm
// retraction. Destination is in the gift's local frame, independent of its
// entrance scale. Do not start a new link after a cancel or behind a wall.
export function toss(stage,release,duration,arch,radius=.037,key='emit'){
 let start=null
 return (o,s,c,target,offset=0)=>{
  const u=clamp((s-release)/duration)
  if(u===1||stage.near||!stage.cue?.bound||c.still)return null
  if(!u||!start){
   if(!stage.cue.link||s<.214)return null
   const check=target.clone()
   check.y=max(check.y,radius+.016)
   start=stage.hand(c,check,radius,offset,key,arch)
  }
  if(!start)return null
  const p=o.position.lerpVectors(start,target,u)
  p.y+=4*u*(1-u)*arch
  p.multiplyScalar(1/max(.001,stage.figure.scale.x))
  return u
 }
}
export const brass=0xe7ad56,ink=0x392b2c,cream=0xffedc7,bark=0x955134,red=0xca4836,sea=0x236760
export function group(parent,name,x=0,y=0,z=0){
 const o=new T.Group()
 o.name=name;o.position.set(x,y,z);parent.add(o);return o
}
export function hoop(b,x,y,z,R,r,c,plane='xz',n=24,k=5){
 let prev
 for(let j=0;j<=n;j++){
  const a=j*TAU/n,row=[]
  for(let i=0;i<k;i++){
   const h=i*TAU/k,p=(R+r*cos(h))*cos(a),q=(R+r*cos(h))*sin(a),u=r*sin(h)
   row.push(plane==='xz'?b.pt(x+p,y+u,z+q,c):plane==='xy'?b.pt(x+p,y+q,z+u,c):b.pt(x+u,y+p,z+q,c))
  }
  if(prev)b.band(prev,row)
  prev=row
 }
}
export function leaf(b,w,h,c,d,tip=.1){
 let prev
 for(let i=0;i<=9;i++){
  const t=i/9,a=sin(PI*t),z=tip*t-.041*a,y=h*t
  const row=[b.pt(-w*a,y,z,c,.87),b.pt(0,y,z+.027*a,d),b.pt(w*a,y,z,c)]
  if(prev)b.band(prev,row,false)
  prev=row
 }
 b.beam([0,0,.002],[0,h*.69,.69*tip-.007],.0048,d,5,.001)
}
export function workshop(stage){
 const mats=new Map()
 function material(key){
  if(mats.has(key))return mats.get(key)
  const lit=key==='lit'||key==='metal'
  const m=lit?new T.MeshStandardMaterial({roughness:key==='lit'?.81:.4,metalness:key==='lit'?0:.34,
   vertexColors:true,side:T.DoubleSide,emissive:0x190f0a}):
   new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:key==='glass',opacity:key==='glass'?.36:1,depthWrite:key!=='glass',toneMapped:false})
  if(stage.near){
   // A hand-sized keepsake lives in a thin foreground depth band. Preserve
   // depth ordering within it, even when the player's view meets a wall.
   m.customProgramCacheKey=()=> 'pocket77-'+key
   m.fog=false
   m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\n gl_Position.z = -.986*gl_Position.w + .006*gl_Position.z;')
   }
  }
  mats.set(key,m)
  return m
 }
 function piece(parent,name,build,key='lit'){
  const b=batch()
  build(b)
  const o=b.attach(parent,material(key),name)
  o.receiveShadow=false
  return o
 }
 function ring(parent,R,r,c,name='水紋',key='bright'){
  return piece(parent,name,b=>hoop(b,0,0,0,R,r,c),key)
 }
 // A real narrow strand, also visible edge-on. Refill a fixed vertex buffer
 // while the hand moves. No per-frame geometry or transparent screen decal.
 function line(parent,name,c,n=22,r=.01){
  const b=batch()
  for(let i=0;i<=n;i++){
   for(let k=0;k<4;k++)b.pt(0,0,0,c,k===0?1:.79)
   if(i)b.band([4*i-4,4*i-3,4*i-2,4*i-1],[4*i,4*i+1,4*i+2,4*i+3])
  }
  const o=b.attach(parent,material('bright'),name)
  o.frustumCulled=false;o.receiveShadow=false
  const p=o.geometry.attributes.position
  p.setUsage(T.DynamicDrawUsage)
  const axis=v(),u=v(),v2=v(),pts=Array.from({length:n+1},()=>v())
  return (f,width=r)=>{
   for(let i=0;i<=n;i++)f(pts[i],i/n)
   for(let i=0;i<=n;i++){
    axis.subVectors(pts[min(n,i+1)],pts[max(0,i-1)]).normalize()
    if(i===0)u.set(0,1,0)
    if(abs(u.dot(axis))>.97)u.set(1,0,0)
    u.addScaledVector(axis,-u.dot(axis)).normalize()
    v2.crossVectors(axis,u)
    const a=pts[i]
    for(let k=0;k<4;k++){
     const h=k<2?width:-width,t=k%2?v2:u
     p.setXYZ(4*i+k,a.x+t.x*h,a.y+t.y*h,a.z+t.z*h)
    }
   }
   p.needsUpdate=true
  }
 }
 return {piece,ring,line}
}

// Small contact shade follows the sampled support. Three rings in one mesh,
// no added shadow map or material changes to the terrain or the avatar.
export function groundShade(stage,ctx){
 const footprint=[null,[0,.373,.373],[0,.267,.164],[0,.287,.219],[-.191,.148,.239],
  [0,.562,.365],null,[-.242,.162,.147],null,[0,.323,.304],[0,.225,.15]][ctx.id]
 if(!footprint)return
 const [x0,w,d]=footprint,{root,figure}=stage,yaw=stage.yaw(ctx),sy=sin(yaw),cy=cos(yaw)
 const pts=[],cols=[],idx=[]
 function append(x,z,a){
  const u=root.position.x+cy*x+sy*z,h=root.position.z+cy*z-sy*x
  const rise=ctx.floor(u,h)-root.position.y
  pts.push(x,Number.isFinite(rise)&&abs(rise)<.165?rise+.011:.002,z)
  cols.push(.039,.022,.031,a)
 }
 append(x0,0,.415)
 for(let j=0;j<3;j++){
  const r=[.441,.75,1][j]
  for(let k=0;k<12;k++){
   const a=k*TAU/12,p=1+j*12+k,q=1+j*12+(k+1)%12
   append(x0+w*cos(a)*r,d*sin(a)*r,[.335,.189,0][j])
   if(j)idx.push(p-12,q,p,q,p-12,q-12)
   else idx.push(0,q,p)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(cols,4))
 g.setIndex(idx)
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-2})
 const o=new T.Mesh(g,m)
 o.name='接地影';figure.add(o)
}
