import * as T from '../vendor/three.module.min.js'
import {mine,pass,passPath,west,forge} from '../ore-topology.mjs.js'
import {charts47,finishSurface} from './weathering.mjs.js'
import {forgeApron77,bindForge77} from './highlands77-forge.mjs.js'
import {resident77} from './meadow77-stream.mjs.js'
import {strata77} from './highlands77-layers.mjs.js'
import {foundry77,drain77} from './highlands77-works.mjs.js'
const {sin,cos,abs,hypot,atan2,min,max}=Math

// Wheel centres coincide with ore52-ground at the surveyed loading road.
// The two roadways meet different rail heads. Stop before the cross streets.
function haulers(ctx,coal){
 const {fall,ridge,r}=ctx
 const road=z=>coal?3.4+.035*z+1.451*sin(z*.078):-.172*z+1.223*sin(.114*z)
 const kind=coal?'coke':'slate'
 for(const side of [-1,1]){
  const rut=z=>road(z)+side*(.897-.118*sin(road(z)*.528+z*.243))
  const first=coal?30.8:-21.98,end=coal?-.94:-2.76,k=coal?-1:1
  for(let z=first;k*(end-z)>.64;){
   const d=min(1.57+3.4*r(),k*(end-z)),z1=z+k*d
   const x=rut(z),u=rut(z1)
   if(coal||z>-16.38)ridge('track',x,z,u,z1,.107+r()*.091,.018+.016*r(),side,(r()-.5)*.083)
   fall((x+u)/2+.29*side,(z+z1)/2,d,.183,atan2(z1-z,u-x),.049,10,kind)
   z=z1+k*(.25+1.12*r())
  }
 }
}
function* yard(ctx){
 const {ridge,fall,r}=ctx
 foundry77(ctx)
 yield
 haulers(ctx,true)
 // Dark coke spill caught in the older plough berm. Split it into runs
 // where wagons have crossed to the service sheds and loading aprons.
 for(const [x,z,u,v,w,h,s] of [
  [1.85,29.36,1.5,25.1,.53,.166,1],[1.486,24.8,.413,16.33,.84,.239,1],
  [.223,16.1,-.62,8.9,.62,.139,1],[6.99,28.9,7.76,22.2,.491,.148,-1],
  [8.13,21.67,7.35,15.77,.91,.193,-1],[7.36,14.77,6.87,6.4,.66,.166,-1],
  [-3.07,24.4,-4.7,13.13,2.12,.311,1],[11.24,27.64,15.9,13.17,1.31,.327,-1],
  [-26.6,-11.12,-16.48,-11.68,1.384,.368,1],[10,-6.8,27.31,-3.89,1.21,.34,-1],
  [-27.21,-37.31,-18.74,-36.1,2.14,.441,1],[14.4,-35.87,24.32,-36.63,2.46,.66,1]
 ]){
  yield
  const az=atan2(v-z,u-x),L=hypot(u-x,v-z)
  ridge('clinker',x,z,u,v,w,h,s,w*.148)
  ridge('frost',x-.349*w*s,z+.28,u-.29*w*s,v+.35,w*.561,h*1.127,s,w*.31)
  fall((x+u)*.5,(z+v)*.5,L,w*1.37,az,w>.95?.317:.181,56,'coke')
 }
 for(const [x,z] of [[-22,-41],[19,-41],[-35.25,-49.1],[0,-44]]){
  const a=z===-41?4.4:7.58
  for(const s of [-1,1]){
   const q=x+s*a
   ridge('clinker',q,z-4,q+.41*s,z+3.92,1.72,.426,s,.24)
   fall(q,z,9,2.1,1.53,.35,48,'coke')
  }
 }
 for(let i=0;i<12;i++){
  const z=5.66+r()*23.97,x=3.4+.035*z+1.451*sin(z*.078)+(i%2?1:-1)*(1.511+.345*r())
  fall(x,z,1.55,.388,1.58,.084,13,'coke')
 }
}
function* passEdge({ridge,fall,r,broom,chip,rock}){
 // Follow the existing boot line without placing snow on the sole.
 // Soft drift shoulders become lower, stiffer and more broken as the
 // hauled snow approaches the sleepers. Their profiles are asymmetric.
 let a=[0,0]
 for(const end of passPath){
  const [x,z]=a,L=hypot(end[0]-x,end[1]-z),u=(end[0]-x)/L,v=(end[1]-z)/L
  const at=(q,k)=>[x+q*u-k*v,z+q*v+k*u]
  for(const s of [-1,1]){
   const limit=L-(end===passPath[2]?2.89:a[1]===0&&s>0?3.461:1.09)
   for(let t=a[1]===0?3.9:1.16;t<limit-.25;){
    const span=min(limit-t,1.23+r()*3.63),w=.41+.331*r()
    const k=s*(.827+.369*r()+.62*w)
    const A=at(t,k),B=at(t+span,k+.161*sin(3*t))
    ridge('frost',...A,...B,w,.074+.095*r(),s,.073)
    const C=at(t+.047,k*.53),D=at(t+span*.9,k*.577)
    ridge('frost',...C,...D,.174+.126*r(),.021+.032*r(),s,-.092*s)
    for(let j=0;j<6;j++){
     const q=t+span*r(),d=k*(.424+.12*r())
     const w=.029+.058*r()
     ridge('frost',...at(q,d),...at(q+.092+.17*r(),d+s*.071),w,w*.286,s)
    }
    t+=span+.21+.81*r()
   }
  }
  a=end
  yield
 }
 // Wind combs parallel lobes round the shoulders, leaving the crown of
 // the carrier lane and the stop by the lodge open. A low lee of willow
 // grows on the darker outcrops, never in the middle of the foot trail.
 for(const [x,z,u,v,w,h] of [
  [1.18,-5.42,5.08,-9.36,.97,.155],[.18,-7.17,4.44,-11.05,1.36,.246],
  [8.77,-4.027,13.7,-7.36,.94,.231],[8.28,-.61,12.14,-2.11,1.09,.138],
  [-16.3,3.06,-6.51,-5.07,1.729,.277],[-10.64,.628,-5.91,-3.29,.71,.152],
  [-9.072,13.2,-.43,7.83,1.37,.196],[-16.97,21.86,-5.8,15.14,1.911,.298],
  [-32.17,23.6,-13.23,14.46,2.61,.599],[-30.13,28,-20.56,25.73,1.849,.361],
  [9.22,-19.26,15.12,-24.01,1.78,.281],[-7.31,-13.79,-.15,-19.52,1.49,.157]
 ]){
  yield
  ridge('frost',x,z,u,v,w,h,1,w*.46)
  ridge('frost',x+w*.13,z-w*.774,u-.31*w,v-w*.751,.43*w,h*.57,1,w*.15)
 }
 for(const [x,z,k] of [[1.55,-8.11,.61],[10.11,-3.328,.55],[-8.224,1.46,.82],
   [-12.31,11.17,1.04],[-16.81,19.26,1.12],[-23.44,20.88,1.52],[-27.57,18.76,.97],
   [-19.78,29.36,1.75],[-24.43,31.74,1.56],[15.27,-15.7,.92],[-9.24,-18.86,.73]]){
  for(let i=0;i<5;i++){
   const u=x+k*(r()*2-1),v=z+k*(r()-.5),w=k*(.19+.411*r())
   chip(u,v,w,w*.682,w*.75,-.498,'snow',rock)
   broom(u+w*.62,v+.202,k*(.318+.47*r()),i%3===1)
  }
  fall(x,z,k*4.96,k*.982,-.52,k*.156,26,'snow')
  ridge('frost',x-2*k,z+1.53*k,x+1.73*k,z-.81*k,.684*k,.195*k,1)
 }
}
function* western(ctx){
 const {ridge,chip,fall,broom,r,rock}=ctx
 drain77(ctx)
 yield
 haulers(ctx,false)
 for(const [x,z,u,v,w,h] of [
  [5.841,-21.8,5.153,-15.11,.661,.143],[4.77,-14.89,3.17,-6.3,.91,.174],
  [1.05,-19.81,.11,-13.61,.83,.109],[-.2,-13.19,-1.882,-6.81,.711,.161],
  [10.41,-21.11,8.23,-12.91,1.438,.221],[-4.22,-18.67,-7.39,-9.69,1.57,.281],
  [-3.87,4.64,-5.344,14.6,1.57,.231],[2.54,5.1,1.372,9.74,.917,.233]
 ]){
  yield
  ridge('thaw',x,z,u,v,w,h,-1,.161*w)
  const side=x>2?1:-1
  ridge('frost',x+w*side,z,u+w*side,v+.355,.786*w,h*.875,side,-.318*w)
  fall((x+u)/2,(z+v)/2,hypot(u-x,v-z),w*1.67,atan2(v-z,u-x),w>.977?.341:.189,57)
 }
 // The talus fans point downhill from the cut. Bedding is shallow and
 // raked, with secondary flakes and colonising dry tufts in the pockets.
 for(const [x,z,k] of [[-.19,-17.9,.61],[6.671,-18.4,.543],[5.43,-12.1,.717],[-2.38,-10.62,.79],
  [-9.97,-8.08,1.81],[-13.7,-12.06,1.59],[12.86,-14,1.56],[17.17,-11.71,2.31],
  [25.1,-13.77,2.74],[39.94,-10.02,3.46],[-21.18,3.56,1.651],[-6.67,11.11,1.238]]){
  yield
  const az=x<0?.28:-.245
  for(let j=0;j<8;j++){
   const u=x+(r()+r()-1)*1.471*k,v=z+k*(r()-.5)*1.481,W=k*(.297+.574*r())
   chip(u,v,W,W*(.327+.285*r()),W*(.47+.121*r()),az+.08*r(),'slate',rock)
   if(j<4)broom(u+.673*W,v+.431*W,min(.56,k)*(.33+.74*r()),j===3)
  }
  fall(x,z,k*5.98,k*1.5,az,.394*k,48)
  if(k>.89)ridge('frost',x-k*2,z+k*.21,x+1.78*k,z-k*.24,.681*k,.316*k)
 }
}
const sites=[[mine,'礦城・爐底與煤轍',yard],[pass,'高山站・積雪與風溝',passEdge],[west,'西坡・融雪與岩屑',western],[{...forge,y:89},'鐵村・爐渣與轉運坪',forgeApron77]]
// Soot, grit and pulverised snow are loose material. Use the resident
// relief atlas without the green lichen pass for a living cliff face.
function mineral(snow){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 material.customProgramCacheKey=()=>'highlands77-'+snow
 material.onBeforeCompile=s=>{
  s.uniforms.chip77={value:charts47().soil}
  s.uniforms.flake77={value:charts47().lime}
  s.vertexShader='varying vec3 bed77;\n'+s.vertexShader.replace('#include <project_vertex>',`
   bed77=(modelMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>`)
  s.fragmentShader='varying vec3 bed77;uniform sampler2D chip77,flake77;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 uv77=bed77.xz+vec2(.27,.61)*bed77.y;
   vec4 a77=texture2D(flake77,uv77*.276);
   vec4 b77=texture2D(chip77,uv77*.594+.038*a77.rg);
   vec4 c77=texture2D(chip77,uv77*1.731);
   float value77=dot(vec3(a77.b,b77.b,c77.b)-.52,vec3(.63,.75,.42));
   diffuseColor.rgb*=clamp(1.0+value77*${snow?'0.45':'0.84'},.51,1.28);
   vec2 grain77=(b77.rg-.5)*.72+(c77.rg-.5)*.49+(a77.rg-.5)*.33;
   vec3 bump77=(viewMatrix*vec4(grain77.x,0.,grain77.y,0.)).xyz;
   normal=normalize(normal+bump77*${snow?'0.37':'0.79'});`)
 }
 return material
}
export function highlands77(scene){
 bindForge77()
 const mat=name=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),name)
 const snow=mineral(true),stone=mineral(false),iron=mat('town'),dust=mineral(false)
 dust.transparent=true;dust.depthWrite=false;dust.forceSinglePass=true
 function* stage(site,root,build){
  const ctx=strata77(site)
  yield* build(ctx)
  yield
  if(ctx.opacity){
   const base=ctx.surface.attach(root,dust,'炭塵與潮泥過渡')
   const old=base.geometry.attributes.color,rgba=new Float32Array(old.count*4)
   for(let i=0;i<old.count;i++){
    rgba.set(old.array.subarray(i*3,i*3+3),i*4)
    rgba[i*4+3]=ctx.opacity[i]
   }
   base.geometry.setAttribute('color',new T.BufferAttribute(rgba,4))
  }else ctx.surface.attach(root,snow,'風積與薄雪')
  yield
  ctx.rock.attach(root,stone,'轍唇與角礫')
  yield
  ctx.metal.attach(root,iron,site.id===18?'炭簍與短駁':'井架與槽岸',site===mine||site.id===18)
  yield
  const fines=ctx.fines.attach(root,iron,'碎屑與低矮灌叢')
  return (pos,t,quality)=>{
   const d=root.position.distanceToSquared(pos)
   fines.visible=d<(quality?3980:1300)
  }
 }
 return resident77(scene,sites.map(([site,name,build])=>({
  x:site.x,y:site.y,z:site.z,w:112,d:119,h:89,name,
  build:root=>stage(site,root,build)
 })))
}
