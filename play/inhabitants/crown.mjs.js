import {dayMantle} from './day81.mjs.js'
// Day form. Ratios and markings from the owner's v3 day plate.
// Measurements use the original animated body's bind space in metres.
import * as T from '../vendor/three.module.min.js'
import {batch,shade,random,tau,sin,cos} from '../sculpt.mjs.js'
import {animatePart,sweep,profile,soft,finishForm} from '../art/anatomy.mjs.js'
const {abs,min,max,PI,sqrt,exp}=Math
const ink=0x391810
const mix=(a,b,t)=>a+(b-a)*t
const bell=(x,y=0)=>exp(-x*x-y*y)
function antlers(b){
 const r=random(972)
 for(const s of [-1,1]){
  // Branches share points with the bearer. Keep an elliptical growing tip
  // and a broad, sheltered root instead of a spike at either end.
  function tine(nodes,w,tip,light=1){
   const points=nodes.map(([x,y,z])=>{
    const span=soft(4.52,6.11,y)
    return [s*(x+.019*sin(9*y+s)),y+.036*sin(5*x+s)*span,z+.104*s*span]
   })
   const radius=t=>{
    const cap=max(0,(t-.914)/.086)
    return mix(w,tip,soft(.03,.985,t))*sqrt(max(.0007,1-cap*cap))
   }
   const pigment=t=>shade(s>0?0x79783e:0x74753b,light*(.606+.409*t+.044*r()))
   const steps=nodes.length*5+2
   sweep(b,points,radius,pigment,11,steps,.95,[0,0,1],.036)
   // Moss down the shaded face of the fork. Keep its small ledges rooted
   // inside the velvet, so no points float away from a curved tip.
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   for(let j=0;j<4;j++){
    const t=.156+.401*r(),d=.046+.041*r(),theta=.48+2.19*r()
    const at=u=>{
     const t0=t+d*u,a=curve.getPoint(t0),n=curve.getTangent(t0)
     const v=new T.Vector3(cos(theta),-.523,sin(theta)).projectOnPlane(n).normalize()
     return a.addScaledVector(v,.932*radius(t0)).toArray()
    }
    const size=.186*radius(t)
    sweep(b,[at(0),at(.47),at(1)],[.001,size,.001],j%2?0x838449:0x606633,5,4)
   }
  }
  tine([[.082,4.47,1.109],[.116,4.89,.816],[.049,5.28,.468],[.108,5.605,.104],[.078,5.892,-.013],[.136,6.136,-.159]],.133,.061)
  tine([[.124,4.567,.957],[.221,4.96,.734],[.342,5.302,.493],[.308,5.671,.195],[.514,5.931,.111],[.569,6.14,.052]],.146,.066,1.08)
  tine([[.179,4.58,.982],[.486,4.969,.441],[.654,5.289,.187],[.746,5.632,-.096],[1.015,5.873,-.303],[1.069,6.042,-.447]],.172,.067)
  tine([[.486,4.969,.441],[.741,5.231,-.078],[.968,5.481,-.43],[1.216,5.56,-.805],[1.392,5.762,-1.014]],.151,.064,1.054)
  tine([[.179,4.58,.982],[.392,4.808,.512],[.747,4.981,-.062],[1.042,5.017,-.681],[1.183,5.065,-1.021],[1.316,5.212,-1.253]],.182,.066,.974)
  tine([[.747,4.981,-.062],[.916,5.163,-.661],[.954,5.446,-1.052],[1.124,5.539,-1.321]],.099,.048,.932)
  tine([[.221,4.96,.734],[.434,5.291,.12],[.476,5.61,-.265],[.651,5.788,-.536]],.116,.048)
 }
}
// Position both lids on the actual orbit. Closing the eye slides the
// aperture around the skull, keeping the canthi and cheek line in place.
function insetEye(head,s,skin){
 const b=batch(),lid=[],uv=[]
 const n=36,h=14
 for(let i=0;i<=n;i++){
  const u=i/n,x=.048+.308*u,center=4.104+.103*u+.004*sin(PI*u)
  const arch=max(.0001,sin(PI*u))**.787
  const shut=center-.017*arch
  const row=[]
  for(let j=0;j<=h;j++){
   const v=j/h,y=center+(.143*v-.06)*arch
   const depth=.006+(.032-.027*(2*v-1)**2)*arch
   row.push(b.pt(x*s,y,skin(x,y)+depth,0xffffff))
   lid.push(x*s,shut+.006*(2*v-1)*arch,skin(x,shut)+.009+.004*arch)
   uv.push(u,v)
  }
  if(i)for(let j=0;j<h;j++){
   const a=row[j],z=a-h-1
   if(s>0)b.idx.push(z,a,a+1,z,a+1,z+1)
   else b.idx.push(z,a+1,a,z,z+1,a+1)
  }
 }
 const o=finishForm(b,head,'湖岸・瞳',.487)
 o.geometry.setAttribute('aperture',new T.Float32BufferAttribute(uv,2))
 o.geometry.morphAttributes.position=[new T.Float32BufferAttribute(lid,3)];o.updateMorphTargets()
 const closed={value:0},focus={value:new T.Vector2()}
 const material=o.material
 material.customProgramCacheKey=()=>s>0?'day-eye-left77':'day-eye-right77'
 material.onBeforeCompile=g=>{
  g.uniforms.closedDay=closed;g.uniforms.focus81=focus
  g.vertexShader='attribute vec2 aperture;varying vec2 gazeDay;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gazeDay=aperture;')
  g.fragmentShader='varying vec2 gazeDay;uniform float closedDay;uniform vec2 focus81;\n'+g.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 q=gazeDay;
   float mask=smoothstep(.076,.137,q.y)*(1.-smoothstep(.729,.829,q.y))*smoothstep(.043,.116,min(q.x,1.-q.x));
   vec2 at=vec2((q.x-.464)*2.16,(q.y-.466)+.72*(q.x-.464));
   at-=focus81;
   float d=length(at)*.982;
   vec3 brown=vec3(.025,.009,.007);
   vec3 clay=mix(vec3(.629,.525,.388),vec3(.214,.136,.104),smoothstep(.254,.842,q.y));
   vec3 ember=mix(vec3(.695,.072,.028),vec3(.202,.012,.006),smoothstep(.071,.721,q.y));
   ember*=.864+.119*sin(17.*atan(at.y,at.x)+7.*d);
   vec3 lens=mix(ember,brown,smoothstep(.301,.355,d));
   lens=mix(vec3(.013,.005,.004),lens,smoothstep(.135,.167,d));
   vec3 iris=mix(lens,clay,smoothstep(.364,.399,d));
   vec2 spark=at-vec2(${s>0?'-.125':'.125'},.099);
   float glint=1.-smoothstep(.043,.083,length(spark+.31*focus81));
   glint+=.39*(1.-smoothstep(.009,.04,length(spark+vec2(.097,.113))));
   iris=mix(iris,vec3(.96,.89,.721),min(1.,glint));
   diffuseColor.rgb=mix(brown,iris,mask*(1.-smoothstep(.47,.96,closedDay)));
   totalEmissiveRadiance+=diffuseColor.rgb*(.148+.33*glint);
  `)
 }
 return (t,x,y)=>{closed.value=t;o.morphTargetInfluences[0]=t;focus.value.set(s*x,y)}
}
function visage(head){
 const cluster=new T.Group();head.add(cluster)
 cluster.position.set(0,-.059,.244);cluster.scale.set(1.071,1.017,1);head=cluster
 const b=batch(),c=batch(),iris=[],ears=[]
 // Interpolate along height so the nasal blaze, lips and enamel sit on the
 // same surface as the moving lids. The muzzle extends past the chin in profile.
 const rows=[[3.401,.009,.014,1.702],[3.431,.079,.09,1.676],[3.492,.128,.161,1.673],[3.558,.163,.226,1.646],[3.649,.206,.281,1.612],[3.71,.251,.303,1.59],[3.85,.335,.36,1.465],[4.027,.404,.416,1.294],[4.153,.438,.452,1.203],[4.247,.447,.456,1.183],[4.378,.417,.431,1.155],[4.527,.313,.358,1.117],[4.628,.167,.216,1.097],[4.661,.009,.013,1.092]]
 const meridian=y=>{
  const k=max(1,rows.findIndex(q=>q[0]>=y)),lo=rows[k-1],hi=rows[k],t=min(1,max(0,(y-lo[0])/(hi[0]-lo[0])))
  const field=h=>{
   const prev=rows[max(0,k-2)],next=rows[min(rows.length-1,k+1)]
   const a=(hi[h]-prev[h])*(hi[0]-lo[0])/(hi[0]-prev[0])
   const b=(next[h]-lo[h])*(hi[0]-lo[0])/(next[0]-lo[0])
   return mix(lo[h],hi[h],t*t*(3-2*t))+t*(1-t)*(a*(1-t)-b*t)
  }
  return [field(1),field(2),field(3)]
 }
 const relief=(x,y)=>{
  const a=abs(x),orbit=y-4.149-.304*(a-.189)
  return .031*bell(x/.079,(y-3.984)/.294)-.062*bell((a-.196)/.154,orbit/.103)
   +.025*bell((a-.223)/.144,(y-3.98)/.101)+.029*bell((a-.197)/.184,(orbit-.116)/.087)
   +.021*bell((a-.081)/.081,(y-3.612)/.058)-.019*bell(x/.135,(y-3.543)/.029)
 }
 const skin=(x,y)=>{
  const [w,d,z]=meridian(y)
  return z+d*sqrt(max(0,1-(x/w)**2))+relief(x,y)
 }
 let previous
 for(let j=0;j<=59;j++){
  const y=mix(rows[0][0],rows.at(-1)[0],j/59),[w,d,z]=meridian(y),ring=[]
  for(let k=0;k<92;k++){
   const t=tau*k/92,x=w*sin(t),face=cos(t),a=abs(x)
   const q=face>0?skin(x,y):z+d*face
   const orbit=bell((a-.199)/.189,(y-4.156-.291*(a-.199))/.124)
   const jaw=bell(x/.18,(y-3.515)/.056)
   const light=.666+.392*soft(-.25,.942,face)+.076*soft(3.744,4.393,y)-.473*orbit-.146*jaw+.069*bell((a-.237)/.112,(y-3.886)/.112)
   ring.push(b.pt(x,y,q,shade(0xb6583f,light)))
  }
  if(previous)b.band(ring,previous)
  previous=ring
 }
 const point=(x,y,d=.008)=>[x,y,skin(x,y)+d]
 const line=(ps,t,w,n=10,asp=.66)=>sweep(b,ps.map(a=>point(...a)),w,t,n,ps.length*3,asp)
 // A thin convex inset with a rolled edge, sampled in face coordinates.
 function inlay(sample,paint,steps,width=7){
  let last
  for(let j=0;j<=steps;j++){
   const row=[],t=j/steps
   for(let k=0;k<=width;k++){
    const u=2*k/width-1,[x,y,d]=sample(t,u)
    row.push(b.pt(...point(x,y,d),paint,.731+.255*(1-u*u)+.06*t))
   }
   if(last)b.band(last,row,false)
   last=row
  }
 }
 antlers(c)
 inlay((t,u)=>{
  const y=3.694+.852*t,a=.019+.032*soft(0,.639,t)+.028*bell((t-.794)/.097)
  return [u*a*(1-.928*soft(.82,1,t)),y,.004+.009*(1-u*u)]
 },0xffe8cd,41)
 const snout=skin(0,3.703)
 profile(b,[[3.646,.007,.006,snout+.004],[3.664,.026,.023,snout+.014],[3.695,.057,.029,snout+.012],[3.711,.066,.016,snout+.003],[3.719,.038,.016,snout],[3.724,.005,.004,snout]],0x33211e,23)
 line([[0,3.664,.024],[0,3.631],[0,3.593],[0,3.567]],ink,[.009,.006,.006,.005])
 for(const s of [-1,1]){
  line([[0,3.566],[.056*s,3.564],[.112*s,3.582],[.148*s,3.615],[.177*s,3.656]],0x401b18,[.009,.008,.0065,.005,.0015],8,.72)
  line([[.009*s,3.549],[.069*s,3.553],[.123*s,3.583]],0xc07656,[.003,.012,.002],8,.31)
  iris.push(insetEye(head,s,skin))
  line([[.044*s,4.097],[.114*s,4.188],[.208*s,4.24],[.286*s,4.253],[.359*s,4.212]],0x5f241b,[.002,.012,.018,.011,.001],9,.57)
  line([[.067*s,4.106],[.147*s,4.077],[.229*s,4.099],[.331*s,4.166]],0x8c3c2a,[.002,.009,.009,.002],8,.54)
  for(let k=0;k<3;k++){
   const y=4.051-k*.104
   inlay((t,u)=>{
    const v=sin(PI*t)**.483
    const x=mix(.105+.009*k,.377-.036*k,t)
    const h=y-.036*sin(PI*t)+(.094-.018*k)*t*t
    return [s*x,h+u*(.031-.002*k)*v,.005+.012*v*(1-u*u)]
   },[0x668881,0x698c81,0x6c8a7c][k],22)
  }
  const ear=new T.Group(),shell=batch()
  head.add(ear);ears.push(ear);ear.position.set(.362*s,4.354,1.157)
  const path=[[0,0,0],[.301*s,-.037,-.102],[.619*s,.002,-.203],[.902*s,.084,-.334],[1.079*s,.154,-.401]]
  sweep(shell,path,[.099,.185,.151,.077,.001],0xab5730,16,15,.43,[0,0,1])
  sweep(shell,path.map(([x,y,z])=>[x*.97,y-.012,z+.036]),[.082,.134,.117,.047,.002],0x7c3925,16,12,.451,[0,0,1])
  finishForm(shell,ear,'耳廓')
 }
 const red=finishForm(b,head,'額心與三重頰紋')
 const horn=finishForm(c,head,'青苔覆角',.879)
 // The high ridge and the light-facing velvet carry the same grain when
 // viewed in the planar reflection; all texture coordinates are local.
 for(const [j,o] of [red,horn].entries()){
  const mat=o.material
  mat.customProgramCacheKey=()=>j?'tine77':'ochre77'
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 growth52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n growth52=position;')
   s.fragmentShader='varying vec3 growth52;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 knot52=growth52;
    float rim52=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
    float tint52=sin(11.*knot52.x+knot52.z*8.+sin(7.3*knot52.y))*cos(knot52.y*6.2-5.*knot52.z);
    float sand52=sin(56.*knot52.x+4.*tint52)*sin(76.*knot52.y-64.*knot52.z+3.*tint52);
    float soft52=1.-smoothstep(.008,.029,length(fwidth(knot52)));
    ${j?`
    diffuseColor.rgb*=.857+.119*tint52+.081*soft52*sand52+.148*smoothstep(4.68,6.23,knot52.y);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.152,.157,.106)*(1.+rim52*rim52*1.16);
    `:`
    diffuseColor.rgb*=1.+.021*tint52+.046*soft52*sand52;
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.113,.088,.069)+.073*rim52);
    `}
   `)
  }
 }
 return (time,x,y,attention,call)=>{
  const shut=max(.66*call**5,max(0,cos((time-4.51)*1.03+.11*sin(.81*time)))**148)
  for(const [i,eye] of iris.entries()){
   const side=i?1:-1
   eye(shut,x+.007*sin(time*1.42),y+.004*cos(1.87*time))
   ears[i].rotation.x=.061*sin(.845*time+i*2)+.132*max(0,sin(time*1.82+i*3.7))**13
   ears[i].rotation.y=-side*.084*attention+.27*x
   ears[i].rotation.z=side*(.027*sin(2*time+i)+.042*shut+.048*attention+.16*call)
  }
 }
}
export function* dayCrown(water,g,rest,rig){
 const head=animatePart(T,water,'林心・額冠'),clock={value:0},update=visage(head.group)
 yield
 const body=yield* dayMantle(T,water,head.group,rig,clock)
 const local=new T.Vector3(),invQ=new T.Quaternion(),inv=new T.Matrix4()
 let x=0,y=0,attention=0
 return (time,dt,observer,call=0)=>{
  clock.value=time;head.move(rig.headMatrix);body(rig.coatMatrices)
  let dx=0,dy=0,interest=0
  // The head moves with the solved walk. Track the observer in eye space
  // first; let the slower neck follow, and relax when they pass behind.
  if(observer&&Number.isFinite(observer.x+observer.z)){
   local.set(observer.x-water.position.x,1.61,observer.z-water.position.z)
    .applyQuaternion(invQ.copy(water.quaternion).invert())
    .applyMatrix4(inv.copy(rig.headMatrix).invert())
   local.y-=4.37;local.z-=2.56
   const dist=local.length()
   interest=(1-soft(8,31,dist))*soft(-.38,.52,local.z/max(.01,dist))
   dx=.166*interest*Math.tanh(2.27*local.x/max(1,local.z))
   dy=.081*interest*Math.tanh(2*local.y/max(1,local.z))
  }
  const ease=1-exp(-dt*10)
  x+=(dx-x)*ease;y+=(dy-y)*ease;attention+=(interest-attention)*(1-exp(-dt*4))
  update(time,x,y-.03*call,attention,call)
 }
}
