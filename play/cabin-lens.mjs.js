import {toolFrame89} from './cabin-hands.mjs.js'
import {scopePin} from './src/rig/loggia.mjs.js'
import {craft} from './cabin-craft.mjs.js'
import {galleryZ} from './cabin-plan.mjs.js'
const {sin,cos,min,max,PI}=Math
const brass=0xe2af64,copper=0xb77740,ash=0x59402e,linen=0xecd5ad
const ease=x=>x*x*(3-2*x)
const sat=x=>min(1,max(0,x))
// The rail, draw cord and pull are fixed to the window, not the camera.
// Baking the folds twice keeps their silhouette, UVs and shadows in sync.
// Their vertex buffers only change while the cord is actually being pulled.
export function curtains(T,parent,m,life,daylight){
 const x=-.81,z=-8.497,w=3.96
 m.rod([x-w/2-.084,2.316,z],[x+w/2+.084,2.316,z],.021,brass)
 for(const side of [-1,1]){
  const u=x+side*(w/2+.054)
  m.oval(u,2.316,z,.045,.045,.045,copper,'iron')
  m.rod([u,2.313,z],[u,2.327,z-.109],.019,copper)
 }
 m.ring(1.101,2.284,-8.359,.052,.011,copper)
 m.curve([[1.053,2.259,-8.351],[1.041,2.078,-8.33],[1.055,1.185,-8.284],[1.096,1.136,-8.287],[1.139,1.197,-8.293],[1.144,2.11,-8.341],[1.149,2.264,-8.362]],.008,linen,'linen',25)
 m.ring(1.096,1.096,-8.287,.04,.012,brass)
 m.rod([1.096,1.064,-8.287],[1.096,.986,-8.287],.018,0x854e2d,'oak',.031)
 for(let j=0;j<7;j++)m.rod([1.096,.984,-8.287],[1.096+.036*cos(j*.914),.882+.009*sin(j),-8.287+.032*sin(j*.914)],.008,0xc07a45,'linen')
 function hang(closed){
  const g=new T.Group(),cloth=craft(T,g,{daylight}),left=.031
  for(const side of [-1,1]){
   const fold=(u,v,layer=0)=>{
    const centre=.617-.291*sin(PI*v),width=closed?2.019:centre
    const wave=(11*PI*u+.296*v+.119*sin(7*u))*(side>0?1:-1)
    return [x+side*(w/2-left-width*u),2.283-1.642*v+.014*sin(12*u+.67*side)*v-.016*(1-cos(12*PI*u))*(1-v),
     z+.049+.013*side+(.041+.008*v)*cos(wave)+.021*sin(PI*v)+layer]
   }
   for(let k=0;k<=6;k++){
    const p=fold(k/6,0)
    cloth.ring(p[0],2.303,z,.036,.006,copper,0,PI/2)
    cloth.rod([p[0],2.274,z],[p[0],p[1]-.018,p[2]],.011,0xa87741,'linen')
   }
   cloth.sheet((u,v)=>fold(u,v),72,17,0xf2d6a0)
   for(const [y,h,col] of [[.023,.026,0xf6dea2],[.889,.041,0x84472d],[.946,.012,0x744932],[.958,.033,0xa47445]]){
    cloth.sheet((u,v)=>fold(u,y+h*v,.007),72,2,col)
   }
   // The pattern travels with the cloth. Small leaves occupy the valleys
   // of the pleats; the brass runners slide along the top rail.
   for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const u=.083+i*.192,v=.207+j*.231+.023*sin(i)
    for(const s of [-1,1])cloth.sheet((a,b)=>fold(u+s*(a*.028+.004),v-.031*a+.015*(b-.5)*sin(PI*a),.01),6,2,0xb48d58)
   }
  }
  cloth.bake()
  return g
 }
 const base=hang(false),end=hang(true)
 base.name='臥室・麻布遮光簾';parent.add(base)
 const pairs=base.children.map((obj,i)=>{
  const g=obj.geometry,b=end.children[i].geometry
  g.boundingSphere.union(b.boundingSphere)
  const p=g.attributes.position,from=p.array.slice(),to=b.attributes.position.array
  b.dispose();end.children[i].material.dispose()
  return {g,p,from,to}
 })
 let last=0
 return function(){
  if(last===life.s.drawn)return
  last=life.s.drawn
  const k=ease(last)
  for(const {g,p,from,to} of pairs){
   for(let j=0;j<from.length;j++)p.array[j]=from[j]+(to[j]-from[j])*k
   p.needsUpdate=true;g.computeVertexNormals()
  }
 }
}

// A handheld brass refractor. An open, embossed ring moves in front of the
// eye and the real world camera narrows. No duplicate scene or still image.
export function spyglass(T,parent,m,life){
 const z=galleryZ-.017
 m.box(scopePin-.01,.988,z,.154,.047,.252,0x73412a)
 m.rod([scopePin,.994,z],[scopePin,1.265,z],.026,copper)
 for(const y of [1.007,1.182,1.216])m.ring(scopePin,y,z,.033,.008,brass,PI/2)
 for(const s of [-1,1]){
  m.rod([scopePin,1.17,z],[scopePin,1.268,z+s*.086],.013,copper)
  m.rod([scopePin,1.268,z+s*.086],[scopePin,1.348,z+s*.079],.016,ash,'oak')
  m.oval(scopePin,1.348,z+s*.079,.018,.027,.019,brass,'iron')
 }
 const scope=new T.Group(),barrel=craft(T,scope,{bevel:false})
 parent.add(scope);scope.name='陽台・三節望遠鏡'
 const tube=(l,r,a,b,c,id='iron')=>barrel.rod([0,0,-l],[0,0,-r],a,c,id,b)
 tube(0,.049,.039,.042,ash,'oak')
 tube(.048,.151,.034,.042,brass)
 tube(.143,.326,.055,.061,0x6a3928,'oak')
 tube(.309,.407,.059,.065,copper)
 tube(.397,.488,.064,.077,brass)
 for(const [L,r] of [[.005,.04],[.036,.04],[.082,.037],[.117,.042],[.14,.053],[.155,.052],[.31,.063],[.329,.062],[.387,.067],[.402,.068],[.487,.077]]){
  barrel.ring(0,0,-L,r,.005,brass)
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8
  barrel.box(.056*sin(a),.056*cos(a),-.184,.003,.003,i%4?.019:.038,brass,'iron',0,0,-a)
 }
 tube(.489,.491,.068,.068,0x2a5153,'clay')
 tube(0,-.002,.032,.031,0x254250,'clay')
 barrel.oval(-.008,.004,.001,.006,.012,.002,0x82b7ae,'clay')
 barrel.oval(.013,.015,-.493,.024,.01,.002,0x9bc4bd,'clay')
 barrel.bake()
 const support=toolFrame89(T,parent,'scope')
 const optic=new T.Group(),rim=craft(T,optic,{bevel:false})
 parent.add(optic);optic.name='視野・測距刻度'
 // Oversized rim just brushes the edge of the wide view. The central area
 // is clear and nothing is written across the sky or the travel notebook.
 rim.ring(0,0,0,1.241,.079,0x302420)
 rim.ring(0,0,.042,1.186,.013,brass)
 rim.ring(0,0,.037,1.211,.014,copper)
 for(let j=0;j<72;j++){
  const a=j*PI/36
  rim.box(sin(a)*1.155,cos(a)*1.155,.041,.006,j%6?.021:.052,.007,0xe3b66f,'iron',0,0,-a)
 }
 rim.bake()
 for(const part of optic.children){part.material.transparent=true;part.material.depthWrite=false}
 // Internal flocking on the eyecup suppresses side glare. Nothing covers
 // the optical opening, and HUD / motion preferences stay independent.
 const felt=new T.Mesh(new T.RingGeometry(1.24,6.4,112),new T.MeshBasicMaterial({color:0x0d0b0b,transparent:true,depthWrite:false}))
 felt.name='遮光絨圈';felt.position.z=-.006;optic.add(felt)
 const start=new T.Vector3(scopePin-.169,1.337,z),dir=new T.Quaternion().setFromEuler(new T.Euler(0,-PI/2,.08))
 const q=new T.Quaternion(),pos=new T.Vector3(),eye=new T.Vector3(),e=new T.Euler()
 return (t,p,s,camera,az,pitch)=>{
  const k=life.s.focus
  scope.visible=k<.805
  support(scope,false)
  optic.visible=k>.552
  if(k<=0){
   scope.position.copy(start);scope.quaternion.copy(dir);scope.scale.setScalar(1)
   return
  }
  q.setFromEuler(e.set(-pitch,az+PI,0,'YXZ'))
  eye.set(p.x,p.y+1.61+(life.still?0:.014*sin(p.bob)),p.z)
  if(scope.visible){
   const lift=ease(sat(k/.783)),reach=ease(sat(k/.392))
   pos.set(.125*(1-lift),-.243*(1-lift),-.285+.247*lift).applyQuaternion(q).add(eye)
   scope.position.copy(start).lerp(pos,reach)
   scope.position.y+=.09*sin(PI*reach)
   scope.quaternion.copy(dir).slerp(q,reach)
   scope.scale.setScalar(1-.59*reach)
   support(scope,k>.05&&!life.still)
  }
  if(optic.visible){
   const depth=.125
   optic.position.set(0,0,-depth).applyQuaternion(q).add(eye)
   optic.quaternion.copy(q)
   const short=min(1,camera.aspect||1)
   optic.scale.setScalar(short*depth*Math.tan((camera.fov||27)*PI/360))
   const fade=.88*ease(sat((k-.552)/.39))
   for(const part of optic.children)part.material.opacity=part===felt?fade*.971:fade
  }
 }
}
