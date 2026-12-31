import * as T from '../vendor/three.module.min.js'
import {animateSpecimen} from './specimens.mjs.js'
import {dressRunner81} from './runner81.mjs.js'
import {dressElder81} from './elder81.mjs.js'
import {dressRunner} from './runner77.mjs.js'
import {height} from '../atlas.mjs.js'
const {sin,cos,min,max,hypot,atan2,acos,PI}=Math
const clamp=x=>max(0,min(1,x))
const sat=x=>max(-1,min(1,x))
const smooth=t=>t*t*(3-2*t)
const paints=new Map()
let shadeMap
export function restingShadow(root,deer){
 if(!shadeMap){
  const a=new Uint8Array(64*64*4)
  for(let i=0;i<64*64;i++){
   const d=((i%64-31.5)**2+(Math.floor(i/64)-31.5)**2)/1024
   a.set([255,255,255,Math.round(168*max(0,1-d)**2)],i*4)
  }
  shadeMap=new T.DataTexture(a,64,64);shadeMap.magFilter=T.LinearFilter;shadeMap.needsUpdate=true
 }
 const geo=new T.PlaneGeometry(deer?.88:1.19,2.04,5,10).rotateX(-PI/2)
 const mat=new T.MeshBasicMaterial({color:0x132114,transparent:true,depthWrite:false,map:shadeMap,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const mesh=new T.Mesh(geo,mat),p=geo.attributes.position
 mesh.renderOrder=1;root.add(mesh)
 return ground=>{
  for(let i=0;i<p.count;i++)p.setY(i,.012+ground(p.getX(i),p.getZ(i)))
  p.needsUpdate=true
 }
}
export function coat(kind){
 if(paints.has(kind))return paints.get(kind)
 const m=new T.MeshStandardMaterial({roughness:.87,metalness:0,vertexColors:true,side:T.DoubleSide})
 const old=kind==='IvoryChief',mount=kind==='RedRunner'
 const close=['IvoryChief','RedRunner','Omen','Planter','Doe','Fawn','Boar','Shoat','Ewe'].includes(kind)
 m.customProgramCacheKey=()=>kind+(close?'-fur52':'-fur47')
 m.onBeforeCompile=s=>{
  if(close){
   // Fur comes from the bind position. No screen-space movement when
   // approaching an eye, and no coarse stripes across the nose or tack.
   s.vertexShader='varying vec3 pelt52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pelt52=position;')
   s.fragmentShader=`varying vec3 pelt52;
    float fibre52(vec3 p){
     vec3 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
     vec4 d=dot(i,vec3(1.,157.,91.))+vec4(0.,1.,157.,158.);
     vec4 n=mix(fract(sin(d)*15431.7),fract(sin(d+91.)*15431.7),q.z);
     return mix(mix(n.x,n.y,q.x),mix(n.z,n.w,q.x),q.y)-.5;
    }
   `+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 p=pelt52;
    float brush=fibre52(p*18.);
    p.y+=p.z*(.23+.11*sin(p.x*8.))+.02*brush;
    float width52=length(fwidth(p));
    float h52=(fibre52(p*vec3(286.,392.,34.))+.48*fibre52(p*vec3(614.,770.,122.)))*(1.-smoothstep(.001,.012,width52));
    float needle52=.072*brush+.23*h52;
    float iris=1.-smoothstep(.016,.052,diffuseColor.g);
    float sheen=1.-abs(dot(normal,normalize(vViewPosition)));
    diffuseColor.rgb*=1.+needle52*(1.-iris);
    roughnessFactor=mix(.91,.39,iris*${kind==='Planter'?'smoothstep(.918,.957,pelt52.z)*smoothstep(1.54,1.601,pelt52.y)':kind==='Omen'?'smoothstep(.84,1.003,pelt52.z)':'1.'});
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.079,.068,.057)+pow(sheen,3.)*vec3(.24,.22,.21));
   `)
   if(kind==='Ewe'){
    // Wool follows the bound skin instead of sliding as the animal grazes.
    s.fragmentShader=s.fragmentShader.replace('float needle52=.072*brush+.23*h52;',`
     float fleece77=smoothstep(.336,.496,pelt52.y)*(1.-smoothstep(.602,.742,pelt52.z));
     fleece77=max(fleece77,smoothstep(.984,1.071,pelt52.y));
     vec3 staple77=pelt52*54.;
     staple77.yz+=vec2(.92*sin(staple77.z*.738+brush),.94*cos(staple77.y*.71));
     float q77=fibre52(staple77+.448*brush);
     float frizz77=fibre52(staple77*3.47+1.76*q77);
     float wisp77=sin(dot(staple77,vec3(.71,2.78,.37))+11.54*q77+1.11*frizz77);
     float fine77=1.-smoothstep(.003,.035,width52);
     float needle52=mix(.079*brush+.114*h52,.287*q77+fine77*(.168*frizz77+.139*h52+.112*wisp77),fleece77);
     diffuseColor.rgb*=1.-.066*fleece77*(.52-q77);
    `)
   }
   if(old||mount){
    // Flow along the scapula and the underside of the jaw in rest
    // coordinates, instead of diagonal bands drifting over the whole skin.
    const flow=old?`
     float ruff=smoothstep(.36,.91,p.z)*(1.-smoothstep(.69,.88,p.y));
     float longHair=smoothstep(.485,1.11,p.y)*(1.-smoothstep(.37,.923,p.z));
     float hair52=(1.-smoothstep(.922,1.062,p.z))*(1.-iris);
     vec2 along=normalize(vec2(-.36-.77*longHair,-.98+.95*longHair-.39*ruff+.146*sin(13.*p.z+4.*p.x)));
     float hue52=1.0;
     float sole=smoothstep(.994,1.05,p.z)*smoothstep(.112,.191,abs(p.x));
    `:`
     float longHair=smoothstep(1.21,1.47,p.y);
     vec2 along=normalize(vec2(-.58-.32*smoothstep(.64,.95,p.y),-.48+.26*longHair-.75*(1.-smoothstep(.37,.789,p.y))));
     float hair52=(1.-iris)*(1.-smoothstep(.941,1.06,p.z));
     hair52*=1.-smoothstep(.78,.89,p.y)*(1.-smoothstep(.851,.97,p.y))*smoothstep(.255,.282,abs(p.x));
     float hue52=.78;
     float sole=smoothstep(.954,1.024,p.z);
    `
    s.fragmentShader=s.fragmentShader.replace('float brush=fibre52(p*18.);','float brush=fibre52(p*20.);')
     .replace('p.y+=p.z*(.23+.11*sin(p.x*8.))+.02*brush;','')
     .replace('float h52=(fibre52(p*vec3(286.,392.,34.))+.48*fibre52(p*vec3(614.,770.,122.)))*(1.-smoothstep(.001,.012,width52));','')
     .replace('float needle52=.072*brush+.23*h52;','')
     .replace('diffuseColor.rgb*=1.+needle52*(1.-iris);',flow+`
      vec2 wisp=vec2(p.z,p.y)+.005*vec2(brush,.58*brush);
      // The reference direction depends on y and z. Project only a
      // short perturbation on that vector. Long contours stay continuous.
      vec3 fibreCoord=vec3(p.x*124.,wisp*148.);
      float fleck=fibre52(fibreCoord);
      float fibre= (fleck+fibre52(fibreCoord+vec3(0.,along*1.6))+fibre52(fibreCoord-vec3(0.,along*1.6)))*.34;
      float faint=1.-smoothstep(.005,.016,width52);
      float h52=.43*fibre*faint+fibre52(p*vec3(447.,266.,336.))*.14*(1.-smoothstep(.002,.008,width52));
      float band=.076*brush+.028*sin(p.z*67.+p.y*54.+13.*p.x+8.*brush);
      diffuseColor.rgb*=1.+(band+h52)*hair52*hue52;
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.991,.921)+.027*sin(418.*p.x+14.*p.y+3.*brush),sole);
      normal=normalize(normal+.094*hair52*faint*vec3(brush,h52,brush));
     `)
     .replace('totalEmissiveRadiance+=diffuseColor.rgb*','roughnessFactor=mix(roughnessFactor,.456,sole); totalEmissiveRadiance+=diffuseColor.rgb*')
   }
   return
  }
  s.vertexShader='varying vec3 pelt47;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pelt47=position;')
  s.fragmentShader='varying vec3 pelt47;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float axis47=pelt47.y+pelt47.x*.42+.14*sin(2.5*pelt47.z)+.018*sin(17.*pelt47.x+9.*pelt47.z);
   float bands47=sin(184.*axis47+13.*pelt47.z+.62*sin(21.*pelt47.x))+sin(614.*axis47+21.*pelt47.z);
   float light47=1.-abs(dot(normal,normalize(vViewPosition)));
   float filament47=.057*bands47*(1.-smoothstep(.0017,.021,fwidth(axis47)));
   diffuseColor.rgb*=(1.+filament47);
   float varnish47=1.-smoothstep(.011,.035,diffuseColor.g);
   roughnessFactor=mix(roughnessFactor,.29,varnish47);
   totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.153,.135,.129)+pow(light47,2.4)*vec3(.57,.46,.35));
  `)
 }
 paints.set(kind,m);return m
}
// Keep the contact target fixed in world space during stance. Fold the
// carpus/hock on the return stroke. A shorter stride for the litter keeps
// a piglet's toes from slewing when it follows the adult.
function makeLeg(j,key,front,offset){
 const [hip,knee,hock,foot]=[0,1,2,3].map(i=>j[key+i])
 const [a,b,c,d]=[hip,knee,hock,foot].map(q=>q.userData.rest)
 const AB=a.distanceTo(b),BC=b.distanceTo(c),CD=c.distanceTo(d)
 const angle=(p,q)=>atan2(q.z-p.z,p.y-q.y)
 const rest=[angle(a,b),angle(b,c),angle(c,d)]
 return {hip,knee,hock,foot,a,b,c,d,AB,BC,CD,rest,front,offset}
}
function footfall(leg,stance,travel,pace,stride,raise,shift,ground){
 const {a,d,AB,BC,CD,rest,front,offset,hip,knee,hock,foot}=leg
 const t=(travel+offset)%1,flight=t>stance
 const step=flight?(t-stance)/(1-stance):t/stance
 const u=flight?smooth(step):1-step
 const lift=flight?sin(PI*step)**1.4*pace:0
 const z=d.z+stride*stance*(u-.5)*pace
 const y=d.y+ground(d.x,z)+lift*raise
 const theta3=rest[2]+(z-d.z)*.89+(front?-.57:.53)*lift
 const reachY=a.y+shift-y-CD*cos(theta3),reachZ=z-a.z-CD*sin(theta3)
 const reach=hypot(reachY,reachZ),slack=max(.87,min(1.24,reach/(AB+BC-.0007)))
 const A=AB*max(1,slack),B=BC*max(1,slack)
 const bend=acos(sat((A*A+reach**2-B*B)/(2*A*max(.0001,reach))))
 const phi=atan2(reachZ,reachY)+(front?-bend:bend)
 const theta2=atan2(reachZ-A*sin(phi),reachY-A*cos(phi))
 hip.rotation.x=rest[0]-phi
 knee.rotation.x=rest[1]-theta2-hip.rotation.x
 hock.rotation.x=rest[2]-theta3-hip.rotation.x-knee.rotation.x
 foot.rotation.x=theta3-rest[2]+lift*.44
 knee.position.copy(knee.userData.rest).sub(hip.userData.rest).multiplyScalar(max(1,slack))
 hock.position.copy(hock.userData.rest).sub(knee.userData.rest).multiplyScalar(max(1,slack))
}
function headgear(head,deer,elder){
 for(const s of [-1,1]){
  const path=deer?[[.076,.079,.009],[.135,.253,-.12],[.22,.504,-.32],[.29,.683,-.51],[.294,.757,-.61]]:
    [[.103,-.246,.314],[.194,-.194,.431],[.253,-.088,.487],[.299,.078,.441],[.318,.158,.351]]
  const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(x*s,y,z)))
  const g=new T.TubeGeometry(curve,24,1,10,false),a=g.attributes.position
  for(let i=0;i<=24;i++){
   const t=i/24,c=curve.getPointAt(t),r=(deer?.052:elder?.068:.042)*(1-.982*t**1.4)*(deer?1+.08*Math.sin(i*2.5):1)
   for(let j=i*11;j<i*11+11;j++){
    const q=new T.Vector3().fromBufferAttribute(a,j).sub(c).multiplyScalar(r).add(c)
    a.setXYZ(j,q.x,q.y,q.z)
   }
  }
  g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:deer?0x54392b:0xedd4a1,roughness:.53}))
  m.castShadow=true;head.add(m)
 }
}
// Keep the fleece on the fall line of the two meadows. Only the skin
// tilts. The root and its separate conforming shadow keep their world axes.
function pasturePlane(mesh,j,ground){
 const up=new T.Vector3(0,1,0),normal=new T.Vector3(),p=new T.Vector3()
 const tip=(x,z)=>{
  p.set(x,0,z).applyQuaternion(mesh.quaternion)
  return (ground(p.x,p.z)-p.y)*normal.y
 }
 const hoof=(x,z)=>{
  // The load-bearing pad runs from 26 mm behind to 84 mm ahead of
  // the ankle. Sample each side of a terrain crease under the two toes.
  const c=j.Chest.rotation.y,s=sin(c),u=cos(c),X=x*j.Chest.scale.x*u+z*s,Z=z*u-x*j.Chest.scale.x*s
  const mid=tip(X,Z+.029)
  if(Math.abs(mid)<.00025&&Math.abs(normal.z)<.008&&Math.abs(normal.x)<.008)return mid
  return max(mid,tip(X-.037,Z+.073),tip(X+.037,Z+.073),tip(X-.037,Z-.018),tip(X+.037,Z-.018))
 }
 function align(){
  const dx=(ground(.231,0)-ground(-.231,0))/.462
  const dz=(ground(0,.504)-ground(0,-.504))/1.008
  normal.set(-max(-.43,min(.43,dx)),1,-max(-.43,min(.43,dz))).normalize()
  mesh.quaternion.setFromUnitVectors(up,normal)
 }
 // The two lower lip points and the front of the nose share the Poll
 // weight. Prevent a deep bite from turning into a dip through the hill.
 const {Chest,Neck,Poll}=j,rest=Poll.userData.rest
 function clearance(x,y,z){
  p.set(x,y,z).sub(rest).applyMatrix4(Poll.matrix).applyMatrix4(Neck.matrix).applyMatrix4(Chest.matrix)
  return p.y-tip(p.x,p.z)
 }
 function browse(){
  Chest.updateMatrix();Neck.updateMatrix();Poll.updateMatrix()
  const gap=min(clearance(-.012,.6897,.9363),clearance(.012,.6897,.9363),clearance(-.027,.717,.9535),clearance(.027,.717,.9535),clearance(0,.7664,.964))
  // A soft constraint for the last two centimetres keeps the breathing
  // rhythm at the bite, even where two terrain triangles meet.
  const low=.012-gap
  if(low>-.02)Neck.position.y+=low<.02?(low+.02)**2/.08:low
 }
 return {align,tip,hoof,browse}
}
export function herdAnimal(scene,deer,young,size,seed,ewe=false,forest=false,variant=null){
 const chief=forest&&!young&&!deer&&size>2,runner=forest&&!young&&deer
 const kind=variant||(chief?'IvoryChief':runner?'RedRunner':ewe?'Ewe':deer?young?'Fawn':'Doe':young?'Shoat':'Boar')
 const {mesh,joints:j}=animateSpecimen(kind,coat(kind))
 const runnerDetail=kind==='RedRunner'?dressRunner(mesh,j):null
 const root=new T.Group();root.name=(ewe?'綿羊':deer?'野鹿':'山豬')+(young?'・幼獸':'・成獸')
 root.add(mesh);root.scale.setScalar(size)
 scene.add(root)
 const refine81=kind==='RedRunner'?dressRunner81(T,mesh,j,root):kind==='IvoryChief'?dressElder81(T,mesh,j,root):null
 const {Chest,Neck,Poll,Brush}=j,base=Neck.position.clone()
 const legs=['FL','FR','HL','HR'].map((key,i)=>makeLeg(j,key,i<2,[.01,.51,.68,.18][i]))
 const groundShade=restingShadow(root,deer)
 if(forest&&!young&&!chief&&!runner){
  const elder=!deer&&size>2
  headgear(Poll,deer,elder)
  const key=elder?'elder':deer?'rust':'bristle'
  if(!paints.has(key)){
   const m=coat(kind).clone()
   m.customProgramCacheKey=()=>key
   m.onBeforeCompile=s=>{
    coat(kind).onBeforeCompile(s)
    s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb*=(1.+filament47);',
     'diffuseColor.rgb*=(1.+filament47);'+(elder?
     'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.51,.397)*(.92+filament47),smoothstep(.026,.099,diffuseColor.r)*smoothstep(.06,.79,pelt47.y));':
     deer?'diffuseColor.rgb*=vec3(1.48,.74,.51);':'diffuseColor.rgb*=vec3(.65,.68,.72);'))
   }
   paints.set(key,m)
  }
  mesh.material=paints.get(key)
 }
 const stride=chief?.72:runner?1.21:deer?1.15:.843
 let S=0,C=1
 const floor=(x,z)=>(height(root.position.x+size*(z*S+x*C),root.position.z+size*(z*C-x*S))-root.position.y)/size
 const hillside=ewe?pasturePlane(mesh,j,floor):null
 function pose(t,a,pace,travel,look,worldFeet=false){
  const f=t+seed*2.43
  S=sin(root.rotation.y);C=cos(root.rotation.y)
  groundShade(floor)
  hillside?.align()
  const q=clamp(1-max(a,pace)),breath=sin(f*(young?3.5:2.6)),eating=.5+.5*sin(f*(deer?.88:1.21))
  const feed=q*(chief?.16:runner?.029:.77+.22*eating),alert=max(a,pace*.58)
  const gait=sin(4*PI*travel)*pace
  const y=.007*breath+(chief?.036:.024)*gait-.048*feed-.017*pace
  Chest.position.y=Chest.userData.rest.y+y
  Chest.rotation.y=.031*pace*sin(2*PI*travel)
  Chest.scale.x=1+.018*breath
  const groundPush=clamp(.5+(ewe?hillside.tip(0,.847):floor(0,deer?.93:1.04))*3)-.5
  const raise=(ewe?1.497:deer?1.964:.492)*feed-.128*alert+(deer?.027:.054)*gait
  const scent=chief?(.5+.5*sin(f*1.37))**4:0
  const glance=chief?.12*sin(.97*f)+.223*look:runner?(.133*sin(1.64*f)+look*(.68+.39*alert)):.13*q*sin(f*1.58)+alert*look
  Neck.position.copy(base);Neck.position.z+=feed*(ewe?.087:deer?.156:.066)
  Neck.position.y-=feed*(ewe?.096:deer?.055:.023)
  Neck.rotation.set(raise-groundPush*.38-.144*scent,glance*.46,.024*sin(f*2.96),'YXZ')
  Poll.rotation.set((ewe?-.592:deer?-.84:.011)*feed+.034*sin(f*4.3)-.035*alert-.09*scent,glance*.59,.061*sin(f*1.538),'YXZ')
  Brush.rotation.set((deer?-.46:.05)*alert+.084*sin(6*f),.21*sin(f*2.9)+.38*sin(f*6.3)*max(0,sin(.87*f))**9,0)
  for(const s of [-1,1]){
   const side=s>0?'R':'L',ear=j['Ear'+side]
   const flick=max(0,sin(f*(runner?2.51:1.16)+s*1.65))**26
   ear.rotation.set(-.16*alert+.41*flick,.39*glance+.23*s*sin(1.78*f+s),s*(.241*alert-.095*q+.28*flick))
   j['Lid'+side].scale.y=1-.92*max(0,sin(f*1.8))**176
  }
  if(ewe&&feed>.46)hillside.browse()
  runnerDetail?.(f,alert,glance,pace,travel)
  if(!worldFeet)for(const leg of legs)footfall(leg,deer?.56:.615,travel,pace,stride,deer?.146:.095,y,hillside?.hoof||floor)
  refine81?.(t,alert,glance,pace,travel,look,legs)
 }
 return {root,pose,stride,legs,mesh,joints:j}
}
