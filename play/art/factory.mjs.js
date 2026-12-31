// Weather is expressed in the workshop's frame. Condensation marks
// run down each zinc sheet rather than diagonally through the shed.
import {crown52,ventilate52} from './airfield52-frames.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {batch,random,cos,sin,tau,shade} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
import {eglantine} from './karst.mjs.js'
import {plantation} from './canopy.mjs.js'
import * as T from '../vendor/three.module.min.js'
export function ageHangar(mat){
 const setup=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'hangar52-age-6'
 mat.onBeforeCompile=function(s,gl){
  setup.call(this,s,gl)
  s.uniforms.dayHangar={value:daylight.sun}
  s.fragmentShader='uniform vec3 dayHangar;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 rel52=st47-vec3(1980.,75.,6400.);
   mat2 plane52=mat2(.5,.8660254,-.8660254,.5);
   vec2 shop52=plane52*rel52.xz;
   float x52=shop52.x+(shop52.x< -46.?85.:7.);
   float y52=rel52.y,z52=shop52.y;
   bool shed52=abs(x52)<34.6&&abs(z52-101.)<20.32;
   if(shed52&&y52>10.1&&nn47.y>.766){
    float facet52=abs(z52-101.);
    vec2 zinc52=vec2(facet52,x52+34.);
    float grain52=texture2D(plate47,zinc52*vec2(.088,.83)).b;
    float pit52=texture2D(rock47,zinc52*vec2(.085,.526)).b;
    float seam52=smoothstep(.413,.5,abs(fract((x52+34.)*42./34.)-.5));
    float run52=fract((x52+34.)*28./68.);
    float runoff52=smoothstep(.21,.68,facet52*.039+.296*pit52-.146*c47.a);
    float panel52a=sin(floor((x52+34.)*28./68.)*5.13+sign(z52-101.)*1.63+floor(shop52.x/78.)*.21);
    float leach52=runoff52*max(0.,panel52a)*(.61+.39*sin(run52*15.+grain52*9.));
    float patina52=smoothstep(.617,.823,grain52*.34+pit52*.51+c47.a*.196+.148*seam52+.243*leach52+.095*smoothstep(14.,19.7,facet52));
    outgoingLight*=.846+.31*grain52+.27*pit52-.215*seam52;
    outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.24,.533,.261),patina52*.938);
   }
   if(shed52&&y52<.06&&y52>-.03){
    float reach52=abs(x52);
    float inset52=min(32.57-reach52,118.7-z52);
    float opening52=shop52.x< -46.?15.04:11.68;
    float door52=max((1.-smoothstep(opening52-1.,opening52+2.,reach52)),smoothstep(84.,87.,z52));
    float tiles52=smoothstep(.448,.493,abs(fract(x52*1.526)-.5));
    float pots52=texture2D(plate47,shop52*vec2(1.72,.166)).b;
    float near52=exp(-.513*length(vec2(x52*.47,z52-101.)));
    float sheen52=smoothstep(.062,.71,pots52-.37*b47.b+.37*c47.a);
    float resin52=texture2D(rock47,shop52*vec2(.36,.318)).a;
    vec2 sun52=plane52*dayHangar.xz/max(.14,dayHangar.y);
    vec2 from52=vec2(x52,z52)+sun52*10.3;
    float doorLight52=(1.-smoothstep(opening52-1.,opening52+3.,reach52))*(1.-smoothstep(82.,95.,from52.y));
    float sky52=smoothstep(6.,17.,from52.y-78.)*(1.-smoothstep(115.,123.,from52.y));
    // Local occlusion against the wall sill, cabinets, door and wheels.
    outgoingLight*=mix(.364,1.,smoothstep(-.11,1.74,inset52))*(.58+.42*door52);
    outgoingLight*=mix(vec3(.766,.665,.546),vec3(1.12,1.19,1.21),sheen52)*(.956+.166*pots52-.147*tiles52);
    outgoingLight*=1.-.22*smoothstep(.45,.87,resin52+.19*b47.a)*near52;
    // Lamplight pools only under the two rows of pendant fittings.
    vec2 foot52=vec2(reach52-10.,mod(z52-84.02+3.385,6.77)-3.385);
    outgoingLight+=vec3(.057,.027,.008)*exp(-.065*dot(foot52,foot52));
    outgoingLight+=outgoingLight*vec3(.26,.198,.131)*doorLight52;
    float trace52=1.-smoothstep(.0,.132,abs(abs(x52)-9.64));
    outgoingLight+=vec3(.018,.012,.006)*trace52*smoothstep(.3,.79,resin52+.173)*sky52;
   }
   if(shed52&&y52>.17&&y52<16.9&&nn47.y<.35){
    float drip52=texture2D(rock47,vec2((shop52.x+z52)*1.22,y52*.112)).a;
    float grime52=.392*(1.-smoothstep(.078,1.688,y52-.53*drip52));
    float edge52=.23*smoothstep(9.67,10.87,y52+.7*drip52);
    outgoingLight*=.874+.254*drip52-grime52-edge52;
    if(z52<83.4){
     float brace52=abs(mod(x52+3.955,7.91)-3.955);
     float shade52=smoothstep(6.6,10.,y52)*(.18+.34*(1.-smoothstep(.09,.6,brace52)));
     outgoingLight*=1.-shade52;
     if(y52>8.9&&z52>82.73&&y52<10.49&&diffuseColor.b>diffuseColor.r){
      float shine52=.024+.064*smoothstep(9.18,10.18,y52+.21*drip52);
      outgoingLight+=vec3(.74,.93,1.)*shine52*max(.07,dayHangar.y);
     }
    }
   }
   #include <opaque_fragment>`)
 }
 return mat
}
const navy=0x363c43,deep=0x402d25,slate=0x4d5655,zinc=0x8b9d9e,cedar=0x815038,cream=0xdfc999
export function factory(scene,aero,h,w,n,mark,fieldPoint){
 const rand=random(778134),trees=[],buds=[]
 const glass=batch(),plaster=batch()
 // Roof vents, ribbed gables, drip chains and tie rods have volume.
 // Backing boards under the return are deliberately recessed.
 for(const X of [-7,-85]){
  for(let sign of [-1,1]){
   ventilate52(X,sign,h,w,glass,mark,rand)
   // Vertical straps, wheels, locking gear and patched skirts.
   const half=X===-7?11.68:15.04,span=(32.6-half)/3
   for(let j=0;j<3;j++){
    const x=X+sign*(half+span*(j+.5)),z=82.66+.2*j
    w.box(x,1.06,z-.172,span-.44,.118,.058,cedar)
    for(const s of [-1,1]){
     w.beam([x+s*span*.356,7.81,z-.36],[x+s*span*.356,7.81,z-.536],.219,slate,9)
     w.beam([x+s*span*.356,7.81,z-.456],[x+s*span*.356,7.81,z-.592],.073,zinc,7)
     for(let k=0;k<3;k++)n.box(x+s*span*.39,1.1+1.41*k,z-.252,span*.201,.13,.123,slate)
     w.box(x+s*.233*span,3.02,z-.231,.21,2.924,.102,shade(cream,.66+.288*rand()))
    }
   }
  }
  // Long red oxide ridge flashing.
  for(let j=0;j<15;j++){
   const x=X-34+j*68/15,y=crown52(X)
   h.beam([x,y,101],[x+68/15+.016,y,101],.217,shade(j%5?0x845337:0x926851,.947+.126*rand()),7)
  }
  for(let s of [-1,1])for(let k=0;k<2;k++){
   const u=X+s*(26.45+5.13*k),v=81.48
   plaster.beam([u,-.04,v],[u,1.058,v],.399,0x774130,11,.451)
   for(let j=0;j<3;j++)n.beam([u,.093+j*.417,v],[u,.17+j*.417,v],.456,navy,11,.47)
   n.beam([u,1.039,v],[u,1.101,v],.457,slate,11)
   mark(u,v,.958,.953,-.22,1.11)
  }
 }
 // Radio office: a projecting ground-floor porch, side light and
 // chimney flue. Five returns give the stairwell its own rhythm.
 const cx=-138,cy=height(...fieldPoint(cx,92))-75
 for(let s of [-1,1]){
  for(let k=0;k<6;k++){
   const X=cx+s*4.81,Y=cy+2.606+k*3.379
   w.box(X,Y,92,.248,2.18,1.65,deep)
   glass.box(X+s*.121,Y,92,.122,1.998,1.453,0x5c7786)
   w.box(X+s*.222,Y-.09,92,.138,.115,1.643,cream)
   w.box(X+s*.12,Y-1.067,92,.656,.162,1.917,cedar)
   for(let i of [-1,1])plaster.box(X+s*.05,Y+.263,92+i*3.91,.31,2.916,.487,shade(0xaf8461,k%2?.873:1.091))
  }
  const Z=92+4.48*s
  for(let k=0;k<5;k++)w.box(cx,cy+2.757+3.467*k,Z,9.734,.119,.378,0xb9a077)
  for(let j=0;j<10;j++)glass.box(cx-5.99+1.333*j,cy+24.883,92+5.38*s,1.182,4.151,.063,shade(0x546c79,.669+rand()*.36))
 }
 // Architrave without an apparent open exit through the tower wall.
 h.box(cx,cy+1.426,87.252,2.256,2.878,.483,deep)
 w.box(cx,cy+1.384,86.999,1.716,2.62,.165,cedar)
 w.box(cx,cy+2.052,86.905,1.371,.761,.104,0x455e61)
 h.box(cx,cy+3.233,86.732,4.89,.192,2.411,0x625545)
 h.box(cx,cy+3.331,86.732,4.926,.062,2.433,slate)
 mark(cx,87.267,2.361,1.274,cy-.1,cy+3.3)
 mark(cx,86.73,4.93,2.456,cy+3.09,cy+3.418)
 for(const s of [-1,1]){
  w.beam([cx+s*2.067,cy+2.107,87.637],[cx+s*2.067,cy+3.16,85.758],.11,deep)
  // Railings and amber service lights at the aerial beacon.
  w.beam([cx,cy+35.12,92],[cx+s*5.162,cy+28.597,92+s*4.476],.026,slate,5)
 }
 // A hedge planted at the end walls and a break with service access.
 for(const [u,v,H]of [[-157,78,7.9],[-164,88,12],[-164,106,10.8],[-171,116,15],[-146,116,5.6],
  [-123,131,10.4],[-89,129,8.4],[-57,133,11.7],[-35,128,11.83],[17,131,9.74],
  [34,115,11.48],[41,107,8],[54,119,11.53],[88,118,9.65],[105,115,6.35]]){
  const [x,z]=fieldPoint(u,v),y=height(x,z)
  trees.push([H>10?'Oak1':'Oak0',x,y-.155,z,H*.568,H,H*.522,rand()<.55?0x658239:0x829040,rand()*tau])
  mark(u,v,.86,.89,y-76,y-75+H*.61)
  mark(u,v,H*.461,H*.415,y-75+H*.46,y-75+H*.925)
 }
 for(const [u,v,a,d]of [[27.6,83.7,1.71,22],[-120,82,.96,37],[-42,83,1.32,9],[-147,82,1.32,18],[36,106,2,7],[-154,68,2,13]]){
  for(let i=0;i<d;i++){
   const U=u+(rand()-.5)*2.2,V=v+.919*i,[x,z]=fieldPoint(U,V),y=height(x,z),s=a*(.713+.674*rand())
   trees.push(['Hedge',x,y-.198,z,1.52*s,1.22*s,s*1.21,rand()<.65?0x507036:0x78953f,rand()*tau])
   if(i%4===1)buds.push([x,z,s*1.122])
   if(i<10&&i%2===0){
    const [X,Z]=fieldPoint(u-.48,v+.91*i)
    for(let j=0;j<5;j++){
     const h=.88+j*.93
     const c=rand()<.38?0xb84169:rand()<.5?0x506c2e:0x678734
     trees.push(['Ivy',X+rand()*.92,y+h,Z-.13+rand()*.4,1.958,2.216,2.172,c,rand()*tau])
    }
   }
  }
 }
 const brackets=eglantine(scene,buds),climbers=plantation(scene,trees)
 const pane=glass.attach(aero,new T.MeshStandardMaterial({vertexColors:true,roughness:.219,metalness:.283,side:T.DoubleSide}),'舊觀測窗')
 const lintel=plaster.attach(aero,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'台基・圓桶',true)
 return d=>{
  brackets.visible=d<218
  pane.visible=d<506;lintel.visible=d<405
  climbers(d)
 }
}
