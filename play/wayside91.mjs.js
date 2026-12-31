// Repeatable outdoor discoveries. No progress writes or new input bindings.
import * as T from './vendor/three.module.min.js'
import {visits} from './outings.mjs.js'
import {mine,ironLook} from './ore-topology.mjs.js'
import {woodWay} from './landings.mjs.js'
import {walkSupport} from './atlas.mjs.js'
import {shop} from './koriko-house.mjs.js'
import {nearGoal} from './street.mjs.js'
const {sin,cos,PI,hypot,abs,max,min}=Math
const unit=v=>max(0,min(1,v))
const soft=v=>unit(v)**2*(3-2*unit(v))
const sweep=(v,w=.16)=>soft(v/w)*soft((1-v)/w)
const flag=id=>visits.find(q=>q.id===id)
const [endX,endZ]=ironLook[ironLook.length-1],[fx,fz]=woodWay[6]
export const moments=[
 [0,'plumes',flag(0),6,'wave','牧場木籬旁，朝湖揮揮手。'],
 [1,'paper',flag(1),7,'rest','觀測席旁等一等，還有一班小小的試飛。'],
 [2,'ore',{x:mine.x+endX,z:mine.z+endZ,y:mine.rail,look:2.751},4,'rest','下了西站的礦車，再往西走幾步，靜靜看鐵軌。'],
 [3,'tracks',nearGoal({x:3640,z:4710}),5,'rain','沿老宅小徑去聽雨。下起雨時，在大樟樹站牌旁停一會兒，低頭看看路面。'],
 [4,'mail',{...nearGoal({x:5140,z:4510}),y:shop},5,'rest','麵包店櫃臺前歇會兒，看看風把信送去哪。'],
 [5,'scarlet',flag(5),9,'photo','讓綠披風帶路，在灣內訊號旗旁舉起相機，拍下海灣。'],
 [8,'keys',flag(8),7,'wave','在風車村曬穀場揮手，看看風往哪走。'],
 [22,'trail',{x:fx,z:fz,look:Math.atan2(woodWay[7][0]-fx,woodWay[7][1]-fz)},8,'rest','林心湖前，小徑彎向左時停步聽一聽。']
]
export const marginNote=id=>moments.find(q=>q[0]===id)?.[5]
function folded(red,letter){
 const verts=[],colors=[]
 function tri(a,b,c,tone){
  verts.push(...a,...b,...c)
  const k=new T.Color(tone)
  for(let j=0;j<3;j++)colors.push(k.r,k.g,k.b)
 }
 const cream=0xfff4ce,ink=0x9c3220
 for(const s of [-1,1]){
  if(letter){
   const edge=[s*.28,0,.18],heel=[s*.28,0,-.18]
   tri(edge,heel,[0,0,0],0xf6c98d);tri(edge,[0,0,.18],[0,0,0],cream)
   tri(heel,[0,0,-.18],[0,0,0],0xe6b77c)
   tri([0,.012,-.18],[s*.28,.012,-.18],[0,.024,.075],cream)
   tri([0,.028,-.041],[s*.042,.028,0],[0,.028,.041],ink)
   tri([0,.023,0],[s*.025,.02,.22],[s*.11,.08,.33],ink)
  }else{
   const tip=[0,0,.51],wing=[s*.43,.095,-.32],fold=[s*.046,0,-.38]
   tri(tip,wing,fold,red?0xff502c:cream)
   tri(tip,fold,[0,-.143,-.37],red?ink:0xc09c68)
   tri([s*.13,.045,-.037],[s*.32,.094,-.293],[s*.215,.083,-.31],red?cream:ink)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide}))
}
function stage([id,kind,q],scene){
 const g=new T.Group(),a=q.look
 const floor=(x,z)=>walkSupport(x,z,q.y)?.y
 const base=floor(q.x,q.z)??q.y
 g.position.set(q.x,base,q.z);g.rotation.y=a;g.visible=false;scene.add(g)
 const ground=(x,z)=>(floor(q.x+x*cos(a)+z*sin(a),q.z-x*sin(a)+z*cos(a))??base)-base
 if(['mail','paper','scarlet'].includes(kind)){
  const letter=kind==='mail',red=kind==='scarlet',f=folded(red,letter)
  g.add(f)
  return {g,animate(u,still){
   const r=still?.36+.2*u:u,v=letter?1:-1
   const x=v*(letter?(-2.45+6.7*r):(-4.55+12*r-5*r*r))
   const z=letter?1.58+.55*sin(PI*r):2+3*r+16*r*r
   f.position.set(x,letter?1.39+.30*sin(r*9)+.62*r:red?.87+.28*sin(r*9)+2.75*r*r:1.23+.7*sin(PI*r)+r*r*6,z)
   f.rotation.set(letter?-1.18+.28*sin(12*r):-.20,letter?.32*sin(7*r):Math.atan2(v*(12-10*r),3+32*r),(letter?.68:.42)*sin(PI*(3*r-.25)),'YXZ')
   f.scale.setScalar(sweep(u,.1)*(letter?.71:red?1.18:.94))
  }}
 }
 const ring=kind==='tracks',path=kind==='trail',ore=kind==='ore',pods=kind==='keys'
 const count=ring?24:path?28:ore?17:21
 const shape=ring?new T.RingGeometry(.85,1,32):ore?new T.OctahedronGeometry(1):new T.SphereGeometry(1,8,5)
 function batch(color,opacity,glow=false){
  const m=new T.InstancedMesh(ore&&glow?new T.SphereGeometry(1,12,8):shape,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity,depthWrite:false,blending:glow?T.AdditiveBlending:T.NormalBlending}),count)
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(m)
  return m
 }
 const core=batch(ore?0xbaffff:pods?0xf18a25:path?0xfffbd5:0xfff3ce,.95)
 const halo=batch(ore?0x36ccff:pods?0xffbe54:path?0x9fff9e:0xffecc4,ring?.43:pods?.89:.24,!pods)
 // Feather the haze towards the limb of each sphere. The small core remains solid.
 if(path||ore){
  halo.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying float rim91;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n rim91=abs((normalMatrix*normal).z);')
   shader.fragmentShader='varying float rim91;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a *= pow(rim91, 4.0);\n#include <opaque_fragment>')
  }
 }
 const obj=new T.Object3D()
 function put(mesh,i,x,y,z,l,m,n,rz=0,rx=0){
  obj.position.set(x,y,z);obj.scale.set(l,m,n);obj.rotation.set(rx,0,rz)
  obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)
 }
 const marks=Array.from({length:count},(_,i)=>{
  const j=Math.floor(i/4),toe=i%4
  const x=ring?(j%2?-.46:.46)+(toe?(toe-2)*.21:0):.71*sin(i*2.39)
  const z=ring?1.83+j*1.04+(toe?.37:0):path?1.8+20*i/count:ore?1.23+(i%5)*.53:1.8+(i%7)*.53
  return {x,z,h:ground(x,z),j,toe}
 })
 return {g,animate(u,still){
  for(let i=0;i<count;i++){
   let {x,z,h,j,toe}=marks[i],k=i*2.399
   if(ring){
    const p=(u-j*.112-(toe?.038:0))/.32
    const r=(toe?.121:.35)*sweep(p,.25)*(.57+.54*unit(p))
    put(core,i,x,h+.026,z,r,r*.83,1,0,-PI/2);put(halo,i,x,h+.026,z,.7*r,.58*r,1,0,-PI/2)
   }else{
    const p=path?(u-.58*i/count)/.39:(u-(i%6)*.049)/.754,r=unit(p),a=k+(still?.32:1)*r*(ore?4:11)
    x+=path?.25*sin(k+u*8):ore?.28*sin(a):(pods?1:-1)*(3*r-1)+.63*sin(a)
    const y=h+(path?.6+.28*sin(k+u*10):.28+.14*sin(a)+(ore?3.1*r*r:sin(r*PI)*1.13+r*1.87))
    z+=ore||path?0:r*4.1
    const b=path?.029*sweep(p,.32):sweep(p)*(.031+.019*(i%3))*(ore?1.25:1)
    if(pods||kind==='plumes'){
     const len=pods?3.6:2.4
     put(core,i,x,y,z,b,.56*b,.6*b)
     put(halo,i,x-len*b*.76*sin(a),y+len*b*.76*cos(a),z,b*.78,len*b,b*.27,a,.23*cos(a))
    }else{
     put(core,i,x,y,z,b,b*(ore?2:1),b,a)
     put(halo,i,x,y,z,b*(ore?3:5),b*(ore?3.8:7),b*(ore?3:5),a)
    }
   }
  }
  core.instanceMatrix.needsUpdate=halo.instanceMatrix.needsUpdate=true
 }}
}
export function wayside(scene){
 const cache=new Map()
 let here=null,hold=0,age=-1,lastX=0,lastZ=0,fired=false,level=0
 function reset(){
  if(here&&cache.has(here))cache.get(here).g.visible=false
  here=null;hold=0;age=-1;fired=false
 }
 function draw(dt,p,rain,still,signal=''){
  if(!p){reset();return}
  if(here&&(hypot(p.x-here[2].x,p.z-here[2].z)>here[3]+6||abs(p.y-level)>5))reset()
  if(!here){
   for(const site of moments){
    const q=site[2],r=site[3]
    if(abs(p.x-q.x)>r||hypot(p.x-q.x,p.z-q.z)>r)continue
    level=walkSupport(q.x,q.z,q.y)?.y??q.y
    if(abs(level-p.y)>2.35)continue
    here=site;lastX=p.x;lastZ=p.z;break
   }
  }
  if(!here)return
  const [,kind,q,r,when]=here
  if(!fired){
   const moving=hypot(lastX-p.x,lastZ-p.z)>max(.004,dt*.36)
   lastX=p.x;lastZ=p.z
   if(hypot(p.x-q.x,p.z-q.z)>r||abs(p.y-level)>2.35){hold=0;return}
   hold=moving?0:hold+dt
   if(when==='rain'&&!rain){hold=0;return}
   if(when==='rain'||when==='rest'){
    if(hold<1.52)return
   }else if(when!==signal)return
   fired=true;age=0
   if(!cache.has(here))cache.set(here,stage(here,scene))
  }
  if(age<0)return
  const item=cache.get(here)
  age+=dt
  const u=age/(kind==='trail'?8:kind==='tracks'?6:5.8)
  item.g.visible=u<1
  if(u<1)item.animate(u,still)
  else age=-1
 }
 return {draw,reset,read:()=>({kind:here?.[1],hold,age,fired})}
}
