import {stemBeds} from './stem119.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {separateBeds} from '../bed-bounds52.mjs.js'
import {denRock} from './den-rock.mjs.js'
import {ravine77} from './ravine77.mjs.js'
import {creekLedges77} from './ravine77-bank.mjs.js'
import {flecks} from './forest-light.mjs.js'
import {woodGap} from "../landings.mjs.js"
import {line} from '../ridge.mjs.js'
import {height,waterY,block} from '../atlas.mjs.js'
import {batch,random,tau,cos,sin} from '../sculpt.mjs.js'
import {scatter,leaves,sprays} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {field} from './verge.mjs.js'
import {bole,animalLane} from './wood.mjs.js'
const {abs,max,min,hypot,floor}=Math
// A 50 cm path atlas and a plan of the canopy at the two lakes.
// Project reflected viewing rays onto the crowns instead of painting
// identical streaks onto the water. No additional full scene pass.
export function groundPlan(){
 const w=1408,h=1216,p=new Uint8Array(w*h*2)
 function dab(x,z,r,ch,level){
  x=(x-5792)*2;z=(z-2400)*2;r*=2
  for(let i=max(0,floor(z-r));i<min(h,z+r);i++)for(let j=max(0,floor(x-r));j<min(w,x+r);j++){
   const a=2*(i*w+j)+ch,d=((i-z)**2+(j-x)**2)/(r*r)
   if(d<1)p[a]=max(p[a],level*(1-d*d))
  }
 }
 for(let k=0;k<line.end;k+=.36){
  const {x,z}=line.at(k)
  dab(x,z,1.59+.18*sin(.49*k)+.18*cos(k*.22),0,236)
 }
 const tex=new T.DataTexture(p,w,h,T.RGFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 return {tex,shade(x,z,r){dab(x,z,r,1,246)}}
}
export const tread=`
 if(p.x>5930.&&p.x<6480.&&p.y>2540.&&p.y<2960.){
   vec2 uv51=(p-vec2(5792.,2400.)+.25)/vec2(704.,608.);
   vec2 grove51=texture2D(groveMap,uv51).rg;
   float grain51=texture2D(grain,p*.079).r;
   float moss51=clamp(.55*grain51+.64*broad+.18*fine,0.,1.);
   float lane51=smoothstep(.12,.79,grove51.r+(fine-.56)*.41+(.5-grain51)*.3);
   vec3 loam51=mix(vec3(.065,.036,.022),vec3(.24,.155,.086),d*.82+fine*.22);
   vec3 cover51=mix(vec3(.022,.045,.026),vec3(.133,.191,.048),moss51);
   diffuseColor.rgb=mix(diffuseColor.rgb,cover51,grove51.g*.60);
   diffuseColor.rgb=mix(diffuseColor.rgb,loam51,lane51*.85);
 }`
export const mirror=`
 if(lakePlane>.5&&p.x>5760.&&p.x<6500.&&p.z>2400.&&p.z<2980.){
  vec3 rr51=reflect(-v,normalize(vec3(.063*a,1.,.085*b)));
  vec2 crown51=p.xz+rr51.xz*(19./max(.105,rr51.y));
  vec2 uv51=(crown51-vec2(5792.,2400.))/vec2(704.,608.);
  float mass51=texture2D(groveMap,clamp(uv51,vec2(0.),vec2(1.))).g;
  float grain51=w(crown51*.018+.016*vec2(a,b));
  vec3 gap51=mix(vec3(.31,.47,.40),vec3(.77,.88,.82),smoothstep(.10,.74,rr51.y));
  vec3 forest51=mix(gap51,vec3(.072,.142,.094)+grain51*.085,smoothstep(.13,.72,mass51+.42*grain51));
  // A single, clipped, low resolution reflection of the actual grove and
  // visitor. Ripples stretch vertically towards the reflected horizon.
  float edge52=pow(1.-clamp(dot(v,normalize(vec3(.081*a,1.,.11*b))),0.,1.),3.5);
  vec2 p52=vec2(.263*p.x+.017*tm,.229*p.z-.052*tm);
  float glint52=w(p52)+.41*w(p52.yx*2.1+.043*tm);
  float crest52=sin(dot(p.xz,vec2(.51,1.92))+tm*.72+4.1*b);
  vec3 reed52=vec3(.84,1.,.93);
  float strength52=.0;
  bool heart52=abs(p.y-176.)<.31&&distance(p.xz,vec2(5910.,2520.))<158.;
  // Two trains of short wind waves break up the reflected canopy without
  // changing the actual water edge or moving the islands.
  vec2 eddy52=mat2(.673,.739,-.739,.673)*(p.xz-vec2(5958.,2579.));
  float wake52=sin(14.*eddy52.y+.93*tm+1.25*glint52+1.76*sin(eddy52.x*1.33-tm*.78))
            +.63*sin(26.74*eddy52.y-.83*tm+eddy52.x*1.57+3.*b);
  wake52*=smoothstep(.04,1.3,bedDepth)*(1.-smoothstep(22.,77.,L));
  if(heart52)crest52+=wake52*.57;
  if(hasReflection>2.5){
   vec4 uvw52=specularView*vec4(p,1.);
   vec2 st52=uvw52.xy/max(.01,uvw52.w)*.5+.5;
   float scale52=.36+.67*smoothstep(.2,3.,bedDepth);
   st52+=scale52*(vec2(.007*a,.016*b)+vec2(.003,.019)*glint52+vec2(.0008,.0027)*crest52);
   if(heart52)st52+=vec2(.0017,.0039)*wake52;
   vec4 result52=texture2D(boats,clamp(st52,vec2(0.),vec2(1.)));
   vec2 pad52=min(st52,vec2(1.)-st52);
   strength52=smoothstep(.0,.036,min(pad52.x,pad52.y))*result52.a*(1.-smoothstep(108.,226.,L));
   strength52*=1.-smoothstep(46.,82.,cameraPosition.y-p.y);
   vec3 shade52=sRGBTransferOETF(vec4(max(vec3(0.),result52.rgb),1.)).rgb;
   forest51=mix(forest51,shade52*vec3(.91,.955,.864),strength52);
  }
  float shore52=smoothstep(.01,1.67,bedDepth);
  float reedLight52=smoothstep(-.42,.48,a+.34*b);
  vec3 depth52=mix(vec3(.31,.385,.225),vec3(.052,.233,.192),shore52);
  vec3 bottom52=mix(depth52,c,.128)+vec3(.043,.066,.059)*(reedLight52-.33);
  vec3 light52=normalize(v+lightDir);
  float sun52=pow(max(0.,dot(normalize(vec3(.27*(a+glint52),1.,.21*b+.11*crest52)),light52)),87.);
  float silk52=smoothstep(.42,.64,glint52+.18*crest52+.084*a);
  float fresnel52=.105+.68*edge52+.183*strength52;
  c=mix(bottom52,forest51,clamp(fresnel52,.18,.89))
    +vec3(1.,.83,.46)*(sun52*.83+.347*silk52)*(.25+.71*edge52)*shore52;
  if(heart52){
   float haze=1.-exp(-L*L*.00000315);
   float channel=smoothstep(.13,3.75,bedDepth);
   vec3 clear=vec3(.301,.389,.266);
   vec3 bottle=mix(clear,vec3(.047,.16,.137),pow(channel,.42));
   float break52=w(eddy52*vec2(.0018,.0041)+vec2(.001,.0015)*tm);
   float dapple=smoothstep(-.08,.39,break52+.273*grain51);
   float flicker=smoothstep(.24,.62,glint52+.27*wake52+.292*crest52);
   float skim=smoothstep(.172,.531,glint52+.129*crest52);
   float reflection52=.171+.682*edge52+.127*strength52;
   vec3 treeShade52=pow(max(forest51,vec3(.0001)),vec3(1.06,1.043,1.088));
   vec3 lens52=mix(bottle,treeShade52,clamp(reflection52,.114,.945));
   float beams52=0.;
   vec2 slope52=lightDir.xz/max(.11,lightDir.y);
   ${flecks}
   beams52=min(1.,beams52)*smoothstep(.21,.49,lightDir.y)*cycle52.x*(1.-rain*.94);
   float cast52=dapple*cycle52.x*(1.-rain*.91);
   float spark52=smoothstep(.639,1.06,.58*flicker+.31*skim+.187*wake52);
   vec3 ray52=vec3(1.,.828,.526)*(.166*skim+.758*spark52);
   c=lens52*(.774+.363*cast52)+.027*reedLight52+ray52*(.042+.767*cast52)+.76*sun52*reed52;
   float crestlight52=smoothstep(.22,.62,glint52+.22*crest52+.053*wake52);
   float streak52=smoothstep(.44,.97,wake52*.37+.28*crest52+.31*glint52);
   float gilt52=.041+dapple*.109+crestlight52*.421+streak52*1.36;
   c+=vec3(1.,.837,.459)*beams52*gilt52*(.58+.558*dapple);
   c+=vec3(.078,.181,.121)*(.49+.51*dapple)*cycle52.x*channel*(1.-edge52);
   c=mix(c,vec3(.225,.307,.279),haze);
  }else c=mix(c,vec3(.41,.56,.51),1.-exp(-L*L*.0000085));
 }`
export function* ravine(scene,soil,plan){
 const niche=denRock(scene,soil,plan)
 yield
 const gorge=ravine77(scene)
 const r=random(51476),b=batch(),wood=batch(),rows=[],shrubs=[],patches=new Map(),small=[]
 const shade=[0x445842,0x4e6240,0x304d3e,0x637839,0x37593b]
 const palette=[0x475552,0x55605c,0x676958,0x555c50]
 // Split beds run through adjacent outcrops. Rubble is pitched in the
 // same direction. Cap moss grows on lit ledges; cracks retain dark silt.
 function ledge(x,z,R,H,angle=0,solid=true,steps=H>4?7:3){
  if(z>2640&&x<6110&&woodGap(x,z)<R+12)return // keep the small castle turn and its hatch clear
  const y=height(x,z),phi=r()*5,segments=15
  if(gorge.add(x,y,z,R,H,angle,phi)){
   // Keep the forest's survey stream fixed. Each retired ring sampled
   // radius and albedo once per vertex, then five shrub heights.
   for(let i=0;i<(steps+1)*3*segments*2+5;i++)r()
   if(solid)block(x,z,.94*R,y-R*.54,y+H+.13*R)
   soil.paint(x,z,R*1.58,R*1.37,.71)
   return
  }
  const lean=.24*sin(z*.38)
  let prev
  for(let k=0;k<=steps;k++)for(let m=0;m<3;m++){
   const u=(k+(m===0?0:m===1?.11:.95))/(steps+1)
   const h=(H+R*.51)*u-R*.51,ring=[]
   const w=R*(1-.413*u*u+.064*sin(k*3.2+phi)+.038*cos(7*u+z))*(m===0?.947:1)
   const color=palette[(k+floor(phi))%4]
   for(let i=0;i<segments;i++){
    const a=tau*i/segments,ss=sin(a),cc=cos(a)
    const v=w*(.93+.115*cos(4*a+phi+u*.9)+.062*sin(8*a+u*1.6)+.04*r()+.061*cos(2*a+3*u+phi)+.047*sin(5*a+k*.46))
    const X=v*cc+R*lean*u,Z=v*ss*.88
    const xx=x+X*cos(angle)-Z*sin(angle),zz=z+X*sin(angle)+Z*cos(angle)
    const yy=y+h+.133*X+.086*Z+.051*sin(xx*3.44+zz*1.2)+.044*sin(i*4+phi)*R+.126*R*cos(2*a+k*.17)
    ring.push(b.pt(xx,yy,zz,k===steps&&m>1?0x728244:color,(m===0?.66:1.01)*(.78+.26*r()+.17*u)))
   }
   if(prev)b.band(prev,ring)
   prev=ring
  }
  const cap=b.pt(x,y+H+.08*R,z,0x66813e)
  for(let i=0;i<segments;i++)b.idx.push(prev[(i+1)%segments],prev[i],cap)
  if(solid)block(x,z,.94*R,y-R*.54,y+H+.13*R)
  soil.paint(x,z,R*1.58,R*1.37,.71)
  if(R>1.35)for(let k=0;k<5;k++){
   const a=k*2.39,X=x+cos(a)*R*.61,Z=z+sin(a)*R*.53
   const Y=y+.95*H+.13*(X-x)+.086*(Z-z),h=.56+r()
   if(Y-.18*h>waterY(X,Z)+.01)shrubs.push([X,Y,Z,R*.43,h,R*.42,shade[k],a])
  }
 }
 // Split the eastern wall around a real traversable notch.
 yield
 for(let side of [-1,1])for(let i=0;i<8;i++){
  let x=6404+sin(i*.51)*4+side*3,z=2917+side*(11+5.9*i)
  ledge(x,z,6.3+r()*1.28,7+9*r()+3*sin(.6*i),i*.23)
  if(i<5)ledge(x+5,z-1.3,3.4,3.2+r()*4,.4)
 }
 for(const [x,z,w,h] of [[6422,2904,4.7,7.8],[6426,2907,2.4,3.1],[6430,2906,1.6,1.9],...creekLedges77,[5979.03,2581.87,2.61,2.01],[5973.48,2584.94,1.46,1.32],[5933.4,2594.9,2.37,1.8],[5969,2573.4,1.36,.79],[5930.38,2580,2.79,1.81],[5926.1,2582.26,3.03,1.56],[5985.32,2591.5,4,6],[5996,2616,3.2,5],[6011,2653,3.8,5.2]])ledge(x,z,w,h,0,true,x<5950?7:undefined)
 function flank(k,off){
  const p=line.at(k),q=line.at(k+.12),d=max(.001,hypot(q.x-p.x,q.z-p.z))
  return [p.x+(q.z-p.z)*off/d,p.z-(q.x-p.x)*off/d]
 }
 yield
 const trunks=[]
 function tree(x,z,H,R,dx,dz){
  const y=height(x,z)
  if(z>2640&&x<6110&&woodGap(x,z)<R+12)return // keep the small castle turn and its hatch clear
  if(y<waterY(x,z)+.1||line.near({x,z}).offset<R*2.55+1.8||trunks.some(a=>hypot(a[0]-x,a[1]-z)<R+a[2]+2))return
  trunks.push([x,z,R])
  const joint=[x+dx*.39,y+.58*H,z+dz*.39]
  bole(wood,[],[x,y-1.4,z],[x+.2*dx,y+.29*H,z+.09*dz],joint,[x+dx,y+H,z+dz],R,0x514839,r()*6)
  block(x,z,R*1.13,y-1,y+H*.62)
  soil.paint(x,z,3*R,3.1*R,.72)
  for(let i=0;i<6;i++){
   const a=i*2.39+x,k=H*(.117+r()*.20),v=y+H*(.74+.24*r())
   const U=x+dx+k*cos(a),V=z+dz+k*sin(a),w=H*(.163+.096*r())
   const fork=[.52*joint[0]+.48*U,v-H*.105,.52*joint[2]+.48*V]
   wood.beam(joint,fork,R*.36,0x493e31,7,R*.18)
   wood.beam(fork,[U,v,V],R*.19,0x51463b,7,.071)
   plan.shade(U,V,w*1.32)
   rows.push([U,v-w*.38,V,w*1.18,w*.94,w*1.26,shade[i%5],a])
   if(i%2)for(let j=0;j<3;j++){
    let xx=fork[0]+.33*j,zz=fork[2],bottom=max(height(xx,zz)+3.3,fork[1]-1.4-r()*5.1)
    if(bottom<fork[1])wood.beam([xx,fork[1],zz],[xx+.19,bottom,zz+.16],.055,0x4b622e,5,.015)
   }
  }
 }
 for(let k=5;k<line.end-4;k+=4.7+r()*4.3){
  const pass=k<113,clearing=k>215&&k<275
  for(let s of [-1,1]){
   const [x,z]=flank(k,s*(6.7+15*r()))
   if(!pass&&hypot(x-6064,z-2680)>33&&k<line.end-92&&!clearing&&r()<.63)tree(x,z,17+r()*18,1.03+1.34*r(),s*2.2,2.7)
   if(!pass&&k<line.end-108&&hypot(x-6064,z-2680)>32&&r()<.24&&line.near({x,z}).offset>7)ledge(x,z,2+2*r(),1.2+5.2*r(),k)
  }
 }
 for(const a of [[6434,2903,30,2.1,8,4],[6441,2926,32,2.4,5,-10],[6461,2913,29,2.4,-7,1],[6424,2928,31,3.5,8,-7],[6392,2905,30,2,-5,3],[5981,2641,33,2.4,6,-2],[6009,2627,34,2,-12,6],[5978,2602,35,2.5,-9,-12],[5949.49,2602.47,37,3,-2,-8],[5950,2589,36,2.6,12,-9],[5989.63,2582.38,34,2.8,-10,-5],[5974.62,2582.31,29,1.7,-7,-5],[5943,2570,41,4,10,-4]])tree(...a)
 yield
 for(let i=0;i<215;i++){
  let k=6+r()*(line.end-8),[x,z]=flank(k,(i%2?1:-1)*(2.6+6*r())),w=.17+.8*r()**2
  if(height(x,z)<waterY(x,z)||line.near({x,z}).offset<w+2||hypot(x-6064,z-2680)<33||animalLane(x,z)||k>line.end-122)continue
  ledge(x,z,w,.67*w,k,w>.55)
 }
 yield
 for(let k=3;k<line.end-2;k+=.25){
  if(k%40===0)yield
  const idx=floor(k/40)
  if(!patches.has(idx))patches.set(idx,[])
  const part=patches.get(idx)
  for(let j=0;j<6;j++){
   let [x,z]=flank(k,(j%2?1:-1)*(1.03+6*r()**2))
   const y=height(x,z)
   if(y<waterY(x,z)+.015||animalLane(x,z)||line.near({x,z}).offset<1.05)continue
   const wind=.65+.22*cos(z*.46)+.24*sin(x*.76)+.13*sin(z*2.5+x*1.2)
   const h=(.08+wind*r()*.61)*(k>line.end-120?.44:1)
   const c=wind>.82?0x859b45:wind>.58?0x678039:0x496a3b
   part.push([x,y-.024,z,h*.66,h,h*.62,c,6*r()])
   if(j===3&&wind>.81&&r()<.29)shrubs.push([x,y-.035,z,h*1.6,h*1.32,h*1.6,0x547738,r()*6])
  }
 }
 yield
 for(const part of patches.values())if(part.length)small.push(field(scene,part))
 const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide})
 finishSurface(rock,'rock')
 const timber=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark')
 yield
 const stone=b.attach(scene,rock,'林間岩隘・片理',true),boles=wood.attach(scene,timber,'風稜・斜生林',true)
 const leaf=scatter(scene,sprays('Hedge',1),rows,leaves(),'風稜・林冠')
 const bush=scatter(scene,sprays('Ivy',1),shrubs,leaves(),'林間岩隘・苔蕨')
 for(const o of [stone,boles,leaf])o.layers.enable(7)
 separateBeds(stone,93);const updateWood=stemBeds(boles,wood,94)
 yield
 const ledges=gorge.finish()
 return (p,q)=>{
  niche(p)
  ledges(p,q)
  const d=hypot(p.x-6220,p.z-2760)
  stone.visible=boles.visible=d<975;updateWood(p)
  leaf.visible=d<898;leaf.castShadow=d<465;bush.visible=d<449
  for(const a of small){
   const g=a.boundingSphere
   a.visible=hypot(g.center.x-p.x,g.center.z-p.z)<g.radius+(q?38:26)&&p.y<270
  }
 }
}
