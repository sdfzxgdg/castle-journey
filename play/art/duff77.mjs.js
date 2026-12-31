// Two related but distinct forest floors. The drier gate has beech litter,
// the pool has low water-worn ledges. Track the *eye* rather than the ship.
import * as T from '../vendor/three.module.min.js'
import {random,tau} from '../sculpt.mjs.js'
import {height,waterY} from '../atlas.mjs.js'
import {woodGap,woodWay} from '../landings.mjs.js'
import {trail} from '../landscape.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {woodShape77} from './botany77.mjs.js'
const {sin,cos,hypot,min,max,abs}=Math
const specs77=[['曲柄蕨',20,120],['野花與酢漿草',16,105],['源頭苔石',26,88],['朽葉與落枝',12,78]]
const thicket=[[6450,2980],[6451.8,2948],[6454.74,2928],[6452.84,2915.51],[6442.09,2915.2],[6430.6,2915],[6420,2916.1],[6360,2917]]
const homes=[[6450,184,2915,181],[5976,177,2601,174]]
function patches77(bank){
 const r=random(bank?93471:388160),list=specs77.map(()=>[])
 // One local transform scratch. Each accepted root keeps a separate matrix.
 const dir=new T.Vector3(),pos=new T.Vector3(),scale=new T.Vector3()
 const align=new T.Quaternion(),heading=new T.Quaternion(),mat=new T.Matrix4()
 function plant(x,z,k,size,angle){
  const y=height(x,z)
  if(y-waterY(x,z)<(k===2?-.024:.025))return
  const d=(k===0?.15:k===3?.26:k===2?.39:.11)*size
  const a=height(x+d,z),b=height(x-d,z),c=height(x,z+d),e=height(x,z-d)
  const hi=max(y,a,b,c,e),lo=min(y,a,b,c,e)
  if(hi-lo>d*(k===3?.19:k===2?.77:1.14)||k===3&&abs((a+b+c+e)*.25-y)>.004) return
  if(k===2){
   if(bank?woodGap(x,z)<.95:abs(x-6450-trail(z-2980))<.99||abs(z-2916)<1.31)return
   if(hypot(x-6445.83,z-2915.32)<1.74||hypot(x-5966.074,z-2587.405)<1.2)return
  }
  dir.set(b-a,2*d,e-c).normalize()
  if(k<2)dir.lerp(up,.64).normalize()
  pos.set(x,k>=2?min(y,(a+b+c+e)*.25):y-.007,z)
  scale.set(size*(.89+.33*r()),size*(.68+.33*r()),size*(.76+.32*r()))
  align.setFromUnitVectors(up,dir).multiply(heading.setFromAxisAngle(up,angle))
  mat.compose(pos,align,scale)
  const shade=.64+.38*r()
  list[k].push({x,y,z,m:mat.elements.slice(),color:[shade*(bank?.96:.98),shade,shade*(bank?1.12:.9)]})
 }
 const up=new T.Vector3(0,1,0)
 function rosette(x,z,a,wet=false){
  const n=r()
  if(n>.54)plant(x,z,2,.4+.5*r(),a)
  if(n>.21)plant(x+.22*cos(a),z+.22*sin(a),0,.49+.62*r(),a)
  if(n<.69||wet)plant(x-.23*cos(a),z-.23*sin(a),1,.42+.61*r(),a+1.55)
 }
 function along(path,intensity){
  for(let i=1;i<path.length;i++){
   const [ax,az]=path[i-1],[bx,bz]=path[i],D=hypot(bx-ax,bz-az),U=(bx-ax)/D,V=(bz-az)/D
   for(let j=.2+r()*.4;j<D;j+=(.32+1.11*r())/intensity){
    const a=r()*tau,x=ax+j*U,z=az+j*V,s=r()<.5?1:-1
    const gap=bank&&z>2650?2.4:1.07
    const h=s*(gap+r()**1.7*3.55)
    if(r()<.85)rosette(x+h*V,z-h*U,a)
    let g=s*(.29+r()*gap*1.81)
    if(r()<.88)plant(x+g*V,z-g*U,3,.73+.49*r(),a)
   }
  }
 }
 along(bank?woodWay:thicket,.91)
 if(!bank)along([[6453,2916],[6453,2900],[6448,2892]],.82)
 // Unbroken sight lines through the animal glades. A few patches stray
 // towards the path but all higher plants stay away from its centreline.
 const [cx,,cz]=homes[bank]
 for(let j=0;j<338;j++){
  const a=r()*tau,rho=5+68*r(),x=cx+rho*sin(a),z=cz+rho*cos(a)
  if(bank?woodGap(x,z)<1.32:abs(z-2916)<1.55||abs(x-6450-trail(z-2980))<1.23||hypot(x-6450,z-2980)<14)continue
  rosette(x,z,a)
 }
 if(bank){
  // A scalloped resting shelf on this side of the watch stones. The low
  // patch bounds keep both the old stones and their perched residents clear.
  for(let i=0;i<54;i++){
   const x=5957.5+r()*13.8,z=2581.4+r()*7.6
   if(woodGap(x,z)<.99||hypot(x-5966,z-2587)<1.15)continue
   if(height(x,z)<176.19)plant(x,z,2,.56+.35*r(),r()*tau)
   else rosette(x,z,r()*tau,true)
  }
 }else{
  for(let i=0;i<66;i++){
   const x=6441.4+r()*13.6,z=2907.75+r()*13.6
   if(abs(z-2915.4)<1.18||abs(x-6450-trail(z-2980))<.98)continue
   rosette(x,z,tau*r())
  }
 }
 return list
}
function material77(gust,clock,clip,wind){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=>wind?'rushwood77':'deepwood77'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{gust77:gust,clock77:clock,end77:clip})
  if(wind)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   normal=normalize(normal+mat3(viewMatrix)*vec3(0.,.31,0.));
   diffuseColor.rgb*=vec3(.854,.846,1.06);`)
  s.vertexShader='uniform float gust77,clock77,end77;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 crown77=instanceMatrix[3].xyz;
    float w77=distance(crown77,cameraPosition);
    transformed*=1.-smoothstep(.689*end77,end77,w77);
    ${wind?`
    float stem77=max(0.,transformed.y);
    float push77=.66*sin(crown77.z*.65+crown77.x*.87-clock77*2.2)+.33*sin(clock77*3.77+crown77.z);
    push77+=.68*sin(dot(crown77.xz,vec2(.176,.063))-clock77*1.53);
    vColor.rgb*=mix(vec3(.51,.59,.64),vec3(1.23,1.13,.881),smoothstep(.0,.41,stem77));
    transformed.x+=.17*push77*gust77*stem77*stem77;
    transformed.z+=.043*gust77*stem77*stem77*sin(crown77.x*.51+clock77);
    `:''}
  `)
 }
 return m
}
export function duff77(scene){
 let store=[null,null],steps,centre=null,oldX=-999,oldY=0,oldZ=0,previous=null
 const gust={value:0},clock={value:0}
 function begin(){
  steps=specs77.map(([name,extent,cap],k)=>{
   const clip={value:extent},mesh=new T.InstancedMesh(woodShape77(k),material77(gust,clock,clip,k<2),cap)
   mesh.name='林床・'+name;mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.count=0
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.setColorAt(0,new T.Color(1,1,1))
   mesh.instanceColor.setUsage(T.DynamicDrawUsage)
   mesh.visible=false;scene.add(mesh)
   return {mesh,clip,cap,extent,near:[]}
  })
 }
 return (p,t,high,still)=>{
  const region=p?homes.findIndex(([x,y,z,d])=>abs(p.y-y)<65&&hypot(p.x-x,p.z-z)<d):-1
  if(region<0){
   if(centre!==null)for(let {mesh} of steps)mesh.visible=false
   centre=null;return
  }
  if(!steps)begin()
  gust.value=still?0:min(1.26,daylight.wind||0);clock.value=t
  if(centre===region&&previous===high&&hypot(p.x-oldX,p.y-oldY,p.z-oldZ)<1.67)return
  centre=region;previous=high;oldX=p.x;oldY=p.y;oldZ=p.z
  const anchors=store[region]||(store[region]=patches77(region))
  // Only upload matrices within walking range. Instances have already
  // shrunk to zero by the point where they drop out of the active set.
  for(let k=0;k<steps.length;k++){
   const {mesh,cap,clip,extent,near}=steps[k]
   clip.value=extent*(high?1:.49)
   mesh.userData.fadeEnd=clip.value
   const range=(clip.value+2.2)**2
   near.length=0
   for(const a of anchors[k]){
    const d=(a.x-p.x)**2+(a.y-p.y)**2+(a.z-p.z)**2
    if(d<range){a.r2=d;near.push(a)}
   }
   if(near.length>cap)near.sort((a,b)=>a.r2-b.r2)
   mesh.count=min(near.length,cap)
   mesh.visible=mesh.count>0
   for(let i=0;i<mesh.count;i++){
    const a=near[i]
    mesh.instanceMatrix.array.set(a.m,i*16)
    mesh.instanceColor.array.set(a.color,i*3)
   }
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
  }
 }
}
