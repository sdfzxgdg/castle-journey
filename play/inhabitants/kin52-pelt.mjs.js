// V3 14–15. Independent cuts of the supplied ordinary Blender animals.
// The riding deer, giant boar, grassland sheep and originals in the shared
// specimen library must keep their own shape, colours and joint bindings.
import {forestGaze77} from './kin-gaze77.mjs.js'
import * as T from '../vendor/three.module.min.js'
const {abs,cos,sin,min,max,hypot,sqrt,PI,imul}=Math
const clip=x=>max(0,min(1,x))
const ramp=(a,b,x)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
const tones=new Map()
const pigment=n=>{
 if(!tones.has(n))tones.set(n,new T.Color(n))
 return tones.get(n)
}
const cache=new Map()
const randomStream=n=>()=>((n=imul(n,1664525)+1013904223>>>0)/4294967296)
let fibre,material
function furFinish(){
 if(material)return material
 // A small, mipmapped grain tile is shared by all five coats. Coordinates
 // are pre-combed along the shoulders, loin, cheeks and legs in bind pose.
 const N=128,pixels=new Uint8Array(N*N),rand=randomStream(267071)
 for(let i=0;i<pixels.length;i++)pixels[i]=(rand()*256)|0
 fibre=new T.DataTexture(pixels,N,N,T.RedFormat)
 fibre.wrapS=fibre.wrapT=T.RepeatWrapping
 fibre.generateMipmaps=true;fibre.minFilter=T.LinearMipmapLinearFilter
 fibre.magFilter=T.LinearFilter;fibre.needsUpdate=true
 material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.907})
 material.name='林緣・短絨與背鬃'
 material.customProgramCacheKey=()=> 'family-coats52'
 material.onBeforeCompile=shader=>{
  shader.uniforms.grain52={value:fibre}
  shader.vertexShader='attribute vec3 nap52; varying vec3 hair52;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n hair52=nap52;')
  shader.fragmentShader='varying vec3 hair52; uniform sampler2D grain52;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float end52=1.-abs(dot(normal,normalize(vViewPosition)));
    vec2 uv52=hair52.xy;
    float clump52=texture2D(grain52,uv52*vec2(.53,.36)).r-.5;
    float thread52=texture2D(grain52,uv52*vec2(1.93,1.1)+vec2(.31,.55)).r-.5;
    float coat52=max(0.,hair52.z);
    float eye52=max(0.,-hair52.z);
    diffuseColor.rgb*=1.+coat52*(clump52*.418+thread52*.286);
    roughnessFactor=mix(.91,.227,eye52);
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.117,.098,.076)+
      pow(max(0.,end52),2.32)*vec3(.49,.392,.296)*coat52+vec3(.093)*eye52);
   `)
 }
 return material
}
function flecks(rand,young){
 const spots=[]
 for(let j=0;j<4;j++){
  const row=[],count=j===3?10:j===1?8:7
  for(let i=0;i<count;i++){
   const f=i/(count-1)
   const z=-.566+.957*f+(rand()-.51)*.086
   const y=.848+j*.087+.054*cos(3.87*z-1.73)+(rand()-.5)*.056
   row.push([z,y,(young?.028:.012)*(.734+.53*rand()),rand()])
  }
  spots.push(...row)
 }
 return spots
}
function adapt(mesh,deer,young,pale){
 const src=mesh.geometry,{position:P,normal:N,skinIndex:J,skinWeight:W,color:K}=src.attributes
 const bones=mesh.skeleton.bones.map(v=>v.name)
 const rand=randomStream(deer?young?223:241:young?pale?744:791:543)
 const dapple=deer?flecks(rand,young):[]
 const body=new T.Color(),base=new T.Color(),tipColour=new T.Color(),normal=new T.Vector3()
 const tone=deer?young?0xbb7342:0x9c6542:young?pale?0xb47745:0x995830:0x5c4a3d
 const belly=deer?0xecd8b9:young?0xe0b678:0xa38568
 const dorse=deer?0x754328:young?0x5e3827:0x322b27
 // In these four source models the brush is followed by disconnected,
 // straight dorsal cones. Keep the actual tail and replace those cones
 // with combed ridge locks that follow this animal's new back profile.
 let tail=P.count
 while(tail&&bones[J.getX(tail-1)]!=='Brush')tail--
 const lid77={},ear77={}
 const baseCount=tail||P.count,limit=baseCount+560+(deer?young?2800:3962:young?4398:8533)
 const p=new Float32Array(limit*3),n=new Float32Array(limit*3),colour=new Float32Array(limit*3)
 const nap=new Float32Array(limit*3),indices=new Uint8Array(limit*4),weights=new Float32Array(limit*4)
 const extra=[]
 let count=baseCount,skin=true
 const strand=(a,b,c)=>extra.push(a,b,c)
 function point(x,y,z,v,shade,index,coat){
  const i=count++,k=i*3,j=index*3
  p[k]=x;p[k+1]=y;p[k+2]=z
  n[k]=n[j];n[k+1]=n[j+1];n[k+2]=n[j+2]
  nap[k]=nap[j]+(z-p[j])*.57;nap[k+1]=nap[j+1]+(y-p[j+1])*.78;nap[k+2]=coat
  colour[k]=v.r*shade;colour[k+1]=v.g*shade;colour[k+2]=v.b*shade
  for(let q=0;q<4;q++){indices[4*i+q]=indices[4*index+q];weights[4*i+q]=weights[4*index+q]}
  return i
 }
 const along=new T.Vector3(),width=new T.Vector3(),middle=new T.Vector3()
 function lock(i,x,y,z,tx,ty,tz,len,breadth,lift,body,amount){
  if(count+7>=limit-560)return
  // Bury both edges slightly. One raised midrib runs to a tapered guard
  // hair, with softer, shorter tufts under the throat and at the tail.
  along.set(tx,ty,tz);along.addScaledVector(normal,-normal.dot(along))
  if(along.lengthSq()<.027)return
  along.normalize();width.crossVectors(normal,along)
  const bend=(rand()-.5)*breadth,offset=count
  tipColour.copy(body).multiplyScalar(.743+.533*rand())
  for(let row=0;row<3;row++){
   const t=row===2?1:row?.538:0
   middle.set(x,y,z).addScaledVector(along,t*len)
    .addScaledVector(normal,((row===0?-.267:row===1?.682:1)*lift))
    .addScaledVector(width,t*t*bend)
   const m=row===2?0:1
   for(let j=-m;j<=m;j++){
    const w=breadth*j*(row===0?.78:1),spine=j||row===2?0:breadth*.292
    point(middle.x+width.x*w+normal.x*spine,middle.y+width.y*w+normal.y*spine,
     middle.z+width.z*w+normal.z*spine,tipColour,.756+.43*t+(j?-.093:.096),i,amount)
   }
  }
  const k=offset
  strand(k,k+3,k+1);strand(k+3,k+4,k+1);strand(k+1,k+4,k+2)
  strand(k+4,k+5,k+2);strand(k+3,k+6,k+4);strand(k+4,k+6,k+5)
 }
 for(let i=0;i<baseCount;i++){
  const k=3*i,m=4*i
  let x=P.getX(i),y=P.getY(i),z=P.getZ(i)
  const joint=bones[J.getX(i)],X=abs(x),s=x<0?-1:1
  if(joint==='EarL')skin=false
  normal.fromBufferAttribute(N,i);body.fromBufferAttribute(K,i)
  const crown=deer?1.214:1.023
  let amount=deer?.841:young?.936:1.16
  const slope=ramp(deer?1.031:.62,deer?1.346:.912,y)*ramp(.251,.701,z)
  const barrel=y+.086*sin(z*2.8-.36)+.112*x+.017*sin(13*x+8*y+5*z)
  const uv=barrel*(1-slope)+slope*(.72*x+.391*y+.369*z)
  if(skin){
   const trunk=ramp(deer?.41:.19,deer?.91:.51,y)*ramp(deer?.78:.886,.45,z)
   const face=ramp(deer?.533:.562,.852,z)
   const back=ramp(deer?.92:.691,crown+.043,y)*ramp(.71,.312,z)
   const grain=.082*sin(12.1*z+4.7*y)+.036*cos(18.7*x+19.66*y-4.63*z)+.118*(rand()-.5)
   base.copy(pigment(tone))
   if(deer){
    // A light barrel, narrower waist and high haunch. Keep the shoulder
    // sockets, toe line and the far side of each blink in the same place.
    const barrel=ramp(.607,.101,abs(z+.102))*trunk
    const brisket=ramp(.741,.989,y)*ramp(.678,.423,z)*ramp(.193,.423,z)
    x*=1-(young?.119:.059)*barrel-.045*brisket
    y+=ramp(.992,.65,y)*barrel*(young?.057:.028)
    y+=.017*ramp(.851,1.182,y)*ramp(-.184,-.518,z)
    const bib=ramp(.773,.613,y)*ramp(.46,.14,abs(z))*ramp(.423,.51,y)
    const throat=ramp(.089,.027,X)*ramp(.448,.676,z)*ramp(.931,1.27,y)*ramp(1.523,1.274,y)
    const chin=ramp(1.388,1.259,y)*ramp(.711,.92,z)
    const stifle=ramp(.269,.068,X)*ramp(-.51,-.649,z)*ramp(.789,.941,y)*ramp(1.246,1.124,y)
    const brow=ramp(.099,.019,hypot(1.499-y,.817-z))*ramp(.031,.099,X)
    const flash=ramp(.053,.011,hypot(1.449-y,.815-z))
    base.lerp(pigment(dorse),back*.371)
    base.lerp(pigment(0xbf8357),ramp(1.16,1.45,y)*.433)
    base.lerp(pigment(belly),max(.744*bib,.82*throat,.914*chin,.99*stifle,flash*.649))
    const bridge=ramp(1.316,1.411,y)*ramp(.676,.922,z)*ramp(.075,.017,X)
    base.lerp(pigment(young?0xe2ab72:0xc58a58),bridge*.42)
    base.lerp(pigment(0x533424),brow*.856)
    const socket77=ramp(.149,.016,hypot(y-1.492,(z-.784)*.79))*ramp(.027,.107,X)
    x+=s*socket77*(.013+.006*ramp(.052,.015,abs(y-1.533)))
    base.lerp(pigment(0xf3cd98),.406*ramp(.074,.018,hypot(1.561-y,.824-z)))
    const nostril=(1-ramp(.053,.082,X))*ramp(.973,1.029,z)*ramp(.062,.041,abs(y-1.343))
    base.lerp(pigment(0x392520),nostril)
    base.lerp(pigment(0x4d3626),ramp(.331,.092,y)*.853)
    if(y>.762&&y<1.262&&z<.483&&z>-.698&&X>.072){
     let spot=0
     for(const q of dapple){
      const dx=z-q[0]
      if(abs(dx)>.061)continue
      const dy=(y-q[1])*(.914+.24*q[3])
      const r=q[2]*(s<0?1:.927+.142*q[3])
      spot=max(spot,ramp(1.53*r,.318*r,sqrt(dx*dx+dy*dy)))
     }
     base.lerp(pigment(0xffe7be),spot*(young?.913:.204))
    }
   }else{
    const side=ramp(.637,.942,y)*ramp(.855,.447,z)
    // A sow carries the withers high and slopes away toward the rump.
    // The two youngsters have shorter, more rounded shoulder outlines.
    y+=back*(young?-.035:.039)*(.31+.69*ramp(-.184,.331,z))
    x*=1+(young?-.107:-.048)*trunk+.034*side
    y+=ramp(.575,.29,y)*ramp(.37,.043,abs(z))*trunk*(young?.045:.016)
    const bib=ramp(.54,.297,y)*ramp(.881,.538,z)*ramp(.17,.312,y)
    const cheek=ramp(.649,.827,z)*ramp(.995,.822,z)*ramp(.641,.482,y)
    const blade=ramp(.751,1.043,y)*ramp(.618,.219,z)
    const socket=ramp(.126,.033,hypot(y-.734,z-.815))*ramp(.079,.138,X)
    base.lerp(pigment(dorse),blade*.47)
    base.lerp(pigment(young?0xd09659:0x8d7256),.613*face)
    base.lerp(pigment(belly),.618*bib+.353*cheek)
    const stripe77=ramp(.526,.739,y)*ramp(.75,.937,z)*ramp(.121,.014,X)
    const beard77=ramp(.412,.56,y)*ramp(.795,.895,z)*ramp(1.117,.936,z)*ramp(.05,.117,X)
    base.lerp(pigment(young?0xd39b68:0xb28e68),.53*stripe77+.33*beard77)
    base.lerp(pigment(0x33231b),.827*socket)
    base.lerp(pigment(0x583b24),.27*ramp(.058,.012,abs(y-.437-.18*(1-z)))*ramp(.75,.89,z))
    base.lerp(pigment(0x3c3027),.797*ramp(.843,1.178,z))
    base.lerp(pigment(0x3c2a24),.824*ramp(.324,.12,y))
    if(young&&z<.695){
     let stripe=0
     const f=z+(pale?.182:-.103)
     for(let q=0;q<3;q++){
      const centre=.572+q*.143+.054*cos(3.69*f+q*.324)+.013*sin(13.06*z+q*2.91)
      const end=ramp(-.76,-.578+.023*q,z)*ramp(.566+.047*q,.332+.057*q,z)
      stripe=max(stripe,end*ramp(.054+.009*cos(23*z+q),.012,abs(y-centre)))
     }
     base.lerp(pigment(0xffdc94),stripe*.932)
    }
   }
   body.copy(base).multiplyScalar(.874+grain+.149*normal.y)
  }else if(joint.startsWith('Ear')){
   // Cupped ear. Each ear is ten rings of fourteen. The rim is along
   // the physical helix, independent of the previous pigment assignment.
   if(ear77[joint]===undefined)ear77[joint]=i
   const v=i-ear77[joint],u=Math.floor(v/14)/9,phase=(v%14)*PI/7
   const b=sin(phase),c=cos(phase),live=sin(PI*u)
   const shell=live**.688*(deer?.069:young?.066:.077)+.015*(1-u)+.0012
   const edge=c*shell
   x=s*((deer?.081:.118)+u*(deer?.179:.118)+.019*live-.768*edge)
   y=(deer?1.579:.83)+u*(deer?.201:young?.18:.207)+.032*live+.648*edge
   z=(deer?.715:.65)-u*(deer?.048:.004)+.027*live+shell*(.46*b-.448*max(0,b)**3+.239*c*c)
   const fundus=ramp(-.077,.81,b)*ramp(.949,.62,u)*ramp(.008,.26,u)
   body.copy(pigment(deer?0x814627:young?0x93512c:0x48281a))
   body.lerp(pigment(deer?0xf4d8af:young?0xd19d69:0xab8054),ramp(.47,.95,abs(c))*live)
   body.lerp(pigment(deer?0xc18d72:young?0xb97e5c:0x785140),fundus)
   body.lerp(pigment(dorse),.642*u*u)
   body.multiplyScalar(.81+.28*live+.085*sin(23*u+5*phase))
  }else if(joint.startsWith('Lid')){
   // Dark lashes absorb the eye socket. Preserve the original eyelid bone
   // so its pupil and the small catchlight move together as it blinks.
   lid77[joint]=i
   if(deer)x-=s*.019
   amount=-1
   if(body.r<.52)body.lerp(pigment(body.r>.017?0x603421:0x130e0d),.72)
   else body.copy(pigment(0xffedbd)).multiplyScalar(1.23)
  }else if(joint==='Poll'){
   if(deer&&X>.071&&y>1.409&&y<1.576&&z>.734&&z<.905)x-=s*.017
   if(!deer&&z>1.105&&X<.121&&abs(y-.518)<.104){
    const base77=ramp(1.091,1.145,z)
    z-=.014*base77*ramp(.073,.009,X)
    x*=1+.046*base77
    y-=.015*base77
   }
   if(!deer&&z>1.071&&body.r>.105&&body.r<.711){
    body.lerp(pigment(young?0x735047:0x594139),.817)
    amount=-.52
   }
   if(deer&&z>.972)amount=-.664
  }else if(joint==='Brush'&&deer){
   body.lerp(pigment(0xfaf0d6),.621)
  }else if(joint.endsWith('3')){
   amount=-.312
  }
  p[k]=x;p[k+1]=y;p[k+2]=z
  n[k]=normal.x;n[k+1]=normal.y;n[k+2]=normal.z
  colour[k]=body.r;colour[k+1]=body.g;colour[k+2]=body.b
  nap[k]=.59*z+.137*y+.381*x;nap[k+1]=uv*2.66;nap[k+2]=amount
  indices[m]=J.getX(i);indices[m+1]=J.getY(i);indices[m+2]=J.getZ(i);indices[m+3]=J.getW(i)
  weights[m]=W.getX(i);weights[m+1]=W.getY(i);weights[m+2]=W.getZ(i);weights[m+3]=W.getW(i)
  // Keep the upper lip and nose on the head. A short hinge below the
  // cheek moves only the lower jaw and the existing lower lip crease.
  if(joint==='Poll'&&weights[m]>.991&&X<(deer?.086:.095)){
   const jaw=deer?ramp(1.336,1.298,y)*ramp(.793,.897,z):ramp(.479,.424,y)*ramp(.781,.914,z)
   if(jaw>0){indices[m+1]=bones.length;weights[m+1]=jaw;weights[m]=1-jaw}
  }
  if(!skin||z>(deer?.832:.967)||normal.y<-.719||y<(deer?.661:.31))continue
  const ridge=ramp(deer?.961:.749,deer?1.194:1.028,y)
  const front=ramp(.411,.961,z)
  const fleck=deer?(.024+.031*front):young?(.052+.034*front):.074+.087*ridge
  if(rand()>fleck)continue
  const guard=deer?.39:young?.551:1
  const len=(.059+.065*ridge)*guard*(.728+.43*rand())*(1-.39*front)
  const lift=(.021+.024*ridge)*guard*(.671+.58*rand())
  const rake=deer?-.74+.62*ridge:-.938+.78*ridge+.274*front
  lock(i,x,y,z,.24*x+.09*(rand()-.5),rake,-.49-.57*ridge,len,
   (.011+.007*ridge)*guard,lift,body,amount)
 }
 forestGaze77({deer,young,pale,point,pigment,strand,n,source:lid77})
 if(count>limit||count>=65535)throw Error('skin buffer')
 const g=new T.BufferGeometry()
 for(const [name,array,size] of [['position',p,3],['normal',n,3],['color',colour,3],['nap52',nap,3],['skinWeight',weights,4],['skinIndex',indices,4]]){
  g.setAttribute(name,new T.BufferAttribute(array.subarray(0,count*size),size))
 }
 const list=new Uint16Array(src.index.count+extra.length)
 let next=0
 const source=src.index.array
 for(let j=0;j<source.length;j+=3){
  if(source[j]>=baseCount||source[j+1]>=baseCount||source[j+2]>=baseCount)continue
  list[next++]=source[j];list[next++]=source[j+1];list[next++]=source[j+2]
 }
 list.set(extra,next)
 g.setIndex(new T.BufferAttribute(list.subarray(0,next+extra.length),1));g.computeBoundingSphere()
 g.name=mesh.name;g.userData.familyBase=P.count;g.userData.brushEnd=baseCount
 return g
}
export function fitKin52(m){
 const {mesh,deer,index}=m
 const key=mesh.name+(index===2?'Light':'')
 if(!cache.has(key))cache.set(key,adapt(mesh,deer,index>0,index===2))
 mesh.geometry=cache.get(key);mesh.material=furFinish()
 const lower=new T.Bone(),hinge=new T.Vector3(0,deer?1.349:.514,deer?.824:.834)
 lower.name='Mandible';lower.userData.rest=hinge
 lower.position.copy(hinge).sub(m.joints.Poll.userData.rest)
 m.joints.Poll.add(lower);m.joints.Mandible=lower
 const old=mesh.skeleton
 const inverse=new T.Matrix4().makeTranslation(0,-hinge.y,-hinge.z)
 mesh.bind(new T.Skeleton([...old.bones,lower],[...old.boneInverses,inverse]),mesh.bindMatrix)
 // A small convex profile of real lip points follows the rolling jaw.
 // It is evaluated in local coordinates before scene matrix propagation.
 const shape=mesh.geometry
 if(!shape.userData.lip){
  const p=shape.attributes.position,chain=new Set()
  for(let k=0;k<=8;k++){
   const a=k*.191
   let lo=Infinity,which=0
   for(let j=0;j<p.count;j++){
    if(p.getZ(j)<(deer?.907:.964)||p.getY(j)>(deer?1.402:.624))continue
    const value=p.getY(j)*cos(a)-p.getZ(j)*sin(a)
    if(value<lo){lo=value;which=j}
   }
   chain.add(which)
  }
  const weights=shape.attributes.skinWeight,joints=shape.attributes.skinIndex
  shape.userData.lip=[...chain].map(i=>({x:p.getX(i),y:p.getY(i),z:p.getZ(i),
   w:joints.getY(i)===old.bones.length?weights.getY(i):0}))
 }
 m.lip=shape.userData.lip
}
