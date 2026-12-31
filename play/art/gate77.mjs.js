// Public-side threshold. Local origin is the first full arch spring.
// Stone and brickwork stay at the original portal and lamp stations.
import * as T from '../vendor/three.module.min.js'
import {batch,PI,sin,cos,abs,random,tau,max,min,shade} from '../sculpt.mjs.js'
import {resident77} from './meadow77-stream.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {galleryBay77} from './gate77-tunnel.mjs.js'

const bronze=0x866443,iron=0x49433c,stone=0x777266,umber=0x6a4132
const cypress=0x754632,shadow=0x423532,trim=0xb17a48,clay=0xae654a
const dark=0x363439,cap=0x425150
function ring(b,x,y,z,r,h,d,c,n=8){
 b.beam([x,y,z],[x,y+h,z],r,c,n,d)
}
// A flared stone cap with a drip edge, backing shade and a light well.
// All six feet remain centred on the original circular collision records.
export function lantern77(b,l,x,y,z){
 for(const [h,r,q,t,c] of [[-.105,.239,.219,.214,0x666559],[.106,.244,.224,.074,stone],
  [.18,.18,.12,.053,0x716858],[.233,.127,.117,.397,0x81755e],[.63,.12,.182,.092,stone],
  [.722,.21,.316,.052,0x625e51],[.774,.316,.303,.064,0x858072],[.838,.26,.227,.037,iron],
  [1.269,.284,.284,.044,bronze],[1.313,.445,.445,.039,0x39413e],
  [1.352,.445,.293,.033,cap],[1.385,.293,.15,.101,0x53615d],[1.486,.15,.08,.066,0x5f6760],
  [1.552,.083,.063,.044,bronze],[1.596,.061,.029,.089,cap]])ring(b,x,y+h,z,r,t,q,c)
 l.box(x,y+1.072,z,.321,.392,.321,0xe9b565)
 for(const i of [-1,1]){
  for(const k of [-1,1])b.box(x+i*.165,y+1.071,z+k*.165,.036,.398,.036,0x543c2d)
  for(const h of [.903,1.219,1.252]){
   b.box(x+i*.17,y+h,z,.027,.017,.344,iron)
   b.box(x,y+h,z+i*.17,.344,.017,.027,iron)
  }
  for(const k of [-1,0,1]){
   b.box(x+i*.166,y+1.083,z+k*.086,.016,.36,.012,bronze)
   b.box(x+k*.086,y+1.083,z+i*.166,.012,.36,.016,bronze)
  }
 }
}
// Three inset faces, reveal and hood. The original blind arch stays closed.
function grille(b,s){
 const x=2.58*s
 b.box(x,1.163,1.29,.789,.964,.045,0x423b30)
 for(let i=-3;i<=3;i++){
  const X=.109*i,h=.965+Math.sqrt(.381**2-X*X)
  b.box(x+X,.671+h/2,1.335,.032,h,.054,i%2?0x6a4835:0x84553a)
 }
 for(const y of [.781,1.16,1.566])b.box(x,y,1.353,.803,.045,.059,umber)
 b.box(x,.637,1.371,1.082,.079,.274,stone)
 b.box(x,.583,1.322,.946,.053,.181,0x665747)
 for(const q of [-1,1]){
  const X=x+q*.431
  b.box(X,1.144,1.343,.083,.952,.167,clay)
  b.beam([X,.439,1.285],[X,.596,1.463],.052,stone,5,.068)
  b.box(X,1.661,1.347,.124,.083,.193,0xad754f)
 }
 for(let j=0;j<11;j++){
  const P=(u,r,d)=>[x+r*cos(PI*u/11),1.64+r*sin(PI*u/11),d]
  const a=j+.019,e=j+.981,c=j===5?0xbc855a:j%3?0x976044:0xa9674b
  const h=j===5?1.456:1.407
  b.quad(P(a,.387,h),P(a,.483,h),P(e,.483,h),P(e,.387,h),c)
  b.quad(P(a,.387,1.26),P(a,.387,h),P(e,.387,h),P(e,.387,1.26),c,.61)
  b.quad(P(a,.48,1.26),P(e,.48,1.26),P(e,.48,h),P(a,.48,h),c,.84)
 }
}
// The original front impost ended a metre before the vaulted reveal.
// Return the two jambs and the whole curved soffit into the first bay.
function doorway(b){
 for(let j=0;j<23;j++){
  const a=j+.018,v=j+.982,p=j===11,da=p?1.557:1.467+.009*cos(7*j)
  const P=(i,r,z)=>[1.35*r*cos(i*PI/23),1.636+.95*r*sin(i*PI/23),z]
  const c=p?0xc99a73:[0xb4805e,0xb27654,0xc58759,0xb77d5a][j%4]
  const hi=p?1.241:1.154,lo=.947
  for(const [u,w] of [[-.075,.59],[.592,da]]){
   b.quad(P(a,lo,w),P(v,lo,w),P(v,lo,u),P(a,lo,u),c,u<0?.52:.74)
   b.quad(P(a,hi,u),P(v,hi,u),P(v,hi,w),P(a,hi,w),c,.9)
  }
  b.quad(P(a,lo,da),P(a,hi,da),P(v,hi,da),P(v,lo,da),c)
  b.quad(P(a,lo,1.323),P(a,hi,1.323),P(a,hi,da),P(a,lo,da),c,.62)
  b.quad(P(v,lo,1.323),P(v,lo,da),P(v,hi,da),P(v,hi,1.323),c,.66)
 }
 for(const s of [-1,1]){
  b.box(1.467*s,.803,.638,.326,1.695,1.526,0x4e4338)
  for(let i=0;i<6;i++){
   const h=i*.271+.134
   const c=i<2?stone:i%2?0xad7858:0xb98157
   b.box(s*1.414,h,1.18,.276,.265,.557,c)
   b.box(s*1.42,h,.39,.269,.265,1.007,shade(c,.69))
  }
  b.box(s*1.469,1.622,1.074,.407,.094,.927,0xba8560)
  b.box(s*1.505,1.533,1.214,.418,.064,.606,0x98654a)
  b.box(s*1.486,.089,1.15,.417,.176,.79,0x776c5c)
  grille(b,s)
 }
}
// Rafters under the existing curved tile roof. A lip and end disks replace
// the bare cylinders at the drip line, with a real fascia behind them.
function coping(b){
 const eave=x=>3.75+max(0,1-(x/5)**2)*.72
 for(let j=-19;j<20;j++){
  const x=.32*j,y=eave(x)
  b.beam([x,y,1.631],[x,y-.006,1.703],.161,dark,10,.16)
  b.beam([x,y-.006,1.702],[x,y-.008,1.725],.127,0x52605b,10,.106)
  b.beam([x,y-.008,1.722],[x,y-.008,1.737],.047,cap,7,.033)
  if(j<19){
   for(const [off,r,h] of [[-.238,.052,umber],[-.324,.055,0x513630]])
    b.beam([x,y+off,1.495],[x+.32,eave(x+.32)+off,1.495],r,h,6)
  }
  if(!(j%3)){
   b.box(x,y-.315,1.206,.143,.171,.809,cypress)
   b.box(x,y-.351,1.59,.131,.083,.036,trim)
   b.beam([x,y-.757,1.011],[x,y-.356,1.552],.061,umber,5,.074)
  }
 }
 for(let j=-18;j<19;j++){
  const x=j*.195
  b.beam([x,2.975,1.56],[x,3.13,1.019],.079,0x555b55,8,.086)
  b.box(x,2.907,1.374,.2,.068,.411,0x6b4a39)
 }
 b.box(0,2.847,1.403,7.283,.067,.136,cypress)
 for(const s of [-1,1]){
  for(const j of [1.72,2.95,3.483]){
   const x=j*s
   b.box(x,2.748,1.309,.127,.16,.317,cypress)
   b.beam([x,2.456,1.248],[x,2.804,1.459],.056,umber,5,.071)
  }
 }
}

// The earthen cut sits higher than the curved tiles. Dress that exposed
// ledge, leaving a gutter and the eaves clear rather than extending a wall.
function crest(b,foliage){
 const r=random(15286)
 for(let j=0;j<48;j++){
  const x=(j-23.5)*.232,sy=3.75+max(0,1-(x/5)**2)*.72+.241
  const top=max(4.98,5.32+sin(x*.25)*.67+.44*sin(x*.4))
  const h=max(.116,(top-sy)*.53),z=.05+r()*.18
  b.ell(x,sy+.76*h,z,.289+r()*.274,h*1.26,.31+r()*.173,0x615846,7,4,x,.24)
  const y=sy+1.493*h
  foliage.ell(x,y+.083,z+.155,.37+r()*.3,.153+r()*.209,.41,0x52672c,7,4,x,.267)
  for(let i=0;i<4;i++){
   const a=tau*r(),v=.26+.23*r(),rad=.29
   const p=[x,y,z+.374],q=[x+rad*cos(a),y+v,z+.374+rad*sin(a)]
   const t=[x+.36*cos(a),y+v*.53,z+.374+.36*sin(a)]
   foliage.quad(p,[t[0]-.107*sin(a),t[1],t[2]+.107*cos(a)],q,t,0x678437,r()*.42+.76)
  }
 }
 for(const s of [-1,1])for(const x of [3.51,4.67,5.19]){
  let a=[s*x,4.028,1.536]
  for(let i=0;i<9;i++){
   const b=[s*x+.194*sin(x+i*.74),3.9-.159*i,1.64-.118*i]
   foliage.beam(a,b,.012,0x475126,5,.009)
   const [u,h,z]=b
   for(const k of [-1,1]){
    const w=k*(.11+r()*.073)
    const m=[u+w*.75,h-.051,z+.082],t=[u+1.294*w,h-.124,z+.043]
    foliage.quad(b,[u+w*.48,h+.016,z+.039],[u+w*1.029,h-.016,z+.051],m,0x587435,.69+r()*.47)
    foliage.quad(b,m,t,[u+w*.264,h-.097,z+.049],k>0?0x4d6a2b:0x6b813d,.74+r()*.39)
    foliage.quad(m,[u+w*1.029,h-.016,z+.051],t,[u+w*.91,h-.084,z+.053],0x4a622d,.9+r()*.27)
   }
   a=b
  }
 }
}
const basis=kind=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),kind)
let portal,leaves,inner,glow
function masonry(){
 const material=basis('town'),pre=material.onBeforeCompile
 // Local bounce on damp stone. The wick and its spill use the same
 // eight-metre spacing and a smooth taper towards both portals.
 material.customProgramCacheKey=()=> 'tunnel-masonry77'
 material.onBeforeCompile=function(shader,renderer){
  pre.call(this,shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float side77=abs(st47.x-2980.);
    float slot77=mod(5624.-st47.z+4.,8.)-4.;
    float below77=st47.y-95.+clamp((5609.-st47.z)*.0119,0.,.59);
    vec3 reach77=vec3(1.53-side77,1.48-below77,slot77);
    float shade77=(1.-smoothstep(5622.,5627.,st47.z))*smoothstep(5558.,5564.,st47.z);
    float pool77=1./(1.+dot(reach77,reach77)*2.79);
    float rim77=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    float wet77=smoothstep(1.09,1.285,side77)*(1.-smoothstep(.12,.348,below77));
    vec3 clay77=diffuseColor.rgb;
    // Cross-cut grit smaller than a brick. Lime scale collects below
    // the spring line and near the gutter, never over an entire wall.
    vec4 grit77=texture2D(rock47,uv47*vec2(.941,.873));
    vec4 pores77=texture2D(rock47,uv47*vec2(1.91,2.39)+grit77.rg*.051);
    float grain77=clamp(1.+(grit77.b-.53)*.26+(pores77.b-.51)*.34,.83,1.17);
    float salts77=smoothstep(.51,.776,grit77.a*.58+pores77.a*.42);
    float stain77=1.-smoothstep(.07,.761,below77+.266*(grit77.a-.5));
    outgoingLight=mix(outgoingLight,outgoingLight*vec3(.61,.636,.681)+clay77*vec3(.092,.095,.154),shade77);
    outgoingLight*=grain77*(1.-.39*wet77);
    outgoingLight+=vec3(.058,.064,.046)*salts77*stain77*smoothstep(1.28,1.5,side77);
    outgoingLight+=vec3(1.,.446,.158)*pool77*(.082+clay77*2.47);
    outgoingLight+=vec3(.177,.219,.263)*rim77*(.096+.65*wet77)*(.274+.593*pool77);
    #include <opaque_fragment>`)
 }
 return material
}
function* surface(root){
 root.position.z=5625
 portal??=basis('town');leaves??=basis('leaf')
 inner??=masonry();glow??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const b=batch(),leaf=batch()
 doorway(b);yield
 coping(b);yield
 crest(b,leaf)
 b.attach(root,portal,'石燈門・窗楣與承重拱腳',true)
 leaf.attach(root,leaves,'石燈門・瓦背蔓藤')
 const threshold=root.children.slice()
 yield
 const bays=[],wicks=batch()
 for(let j=0;j<9;j++){
  const piece=galleryBay77(root,j,inner,wicks)
  bays.push(piece)
  yield
 }
 const lamps=wicks.attach(root,glow,'隧道・格柵壁燈')
 return (p)=>{
  const outer=p.z>5594&&abs(p.x-2980)<47
  for(const mesh of threshold)mesh.visible=outer
  lamps.visible=abs(p.x-2980)<12
  for(let j=0;j<bays.length;j++){
   const visible=p.z>5623?j===0||abs(p.x-2980)<9&&p.z<5661:
    p.z<5559?j>5||abs(p.x-2980)<8:abs(p.x-2980)<8
   bays[j].visible=visible
  }
 }
}
export const gateWalk77=scene=>resident77(scene,[{
 x:2980,z:5598,y:95,w:36,d:64,h:17,name:'林間石燈門・步行近景',build:surface
}])
