// Board axes are in bridge-local metres. The old UVs were bark projected
// onto the vertical. Level boards now have independent end grain and seams.
import * as T from '../vendor/three.module.min.js'
import {charts47,finishSurface} from './weathering.mjs.js'
import {mine,ridgeDecks} from '../ore-topology.mjs.js'
import {batch,random} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
const {cos,sin,PI,abs}=Math
export function oreTimber128(top){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.name='雪山・舊枕木與月台松板'
 m.customProgramCacheKey=()=>'ore-boards128'
 m.onBeforeCompile=s=>{
  s.uniforms.pine128={value:charts47().grain}
  s.uniforms.datum128={value:top}
  s.uniforms.landings128={value:ridgeDecks.map(({x0,x1,y,z0})=>new T.Vector4(x0,y,z0,x1-x0))}
  s.uniforms.depths128={value:ridgeDecks.map(({z0,z1})=>z1-z0)}
  s.vertexShader='varying vec3 beam128;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbeam128=position;')
  s.fragmentShader='varying vec3 beam128;uniform sampler2D pine128;uniform float datum128;uniform vec4 landings128[2];uniform float depths128[2];\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 p128=beam128-vec3(0.,datum128,0.);
   vec3 n128=abs(normalize(cross(dFdx(p128),dFdy(p128))));
   bool deck128=abs(p128.y)<.003&&p128.z>65.364&&p128.z<69.843&&p128.x<31.55&&p128.x> -70.24;
   bool stair128=abs(p128.y)<.003&&p128.z>62.33&&p128.z<=65.364&&abs(p128.x-22.17)<1.43;
   // Branch timbers use survey coordinates. Keep the 8 mm gaps of
   // the model and align the nail heads with its measured board width.
   bool branch128=false;
   vec2 bridge128=vec2(0.);
   float step128=deck128?.469:.3037;
   float end128=deck128?4.473:2.84;
   if(beam128.x>2000.){
    for(int i128=0;i128<2;i128++){
     vec4 shelf128=landings128[i128];
     vec3 q128=beam128-shelf128.xyz;
     if((abs(q128.y)<.003||(i128==0&&q128.y>0.&&q128.y<.47&&n128.y>.9))&&q128.x>=0.&&q128.x<=shelf128.w&&q128.z>=-.001&&q128.z<=depths128[i128]+.001){
      branch128=true;
      bridge128=q128.zx;
      end128=depths128[i128];
      step128=shelf128.w/ceil(shelf128.w/.388);
     }
    }
   }
   bool walk128=deck128||stair128||branch128;
   vec2 run128=branch128?bridge128:deck128?vec2(p128.z-65.3685,p128.x+70.2385):
                stair128?vec2(p128.x-20.75,p128.z-62.336):
                n128.y>.7?vec2(p128.x,p128.z):vec2(p128.y,p128.x+p128.z);
   vec2 width128=max(fwidth(run128),vec2(.00015));
   float plank128=floor(run128.y/step128);
   float key128=fract(plank128*.618034);
   float across128=fract(run128.y/step128);
   // Ends meet over the longitudinal support, never at arbitrary offsets.
   float butt128=mod(plank128,4.)<1.?1.478:2.975;
   float along128=run128.x;
   float cut128=deck128?min(min(along128,end128-along128),abs(along128-butt128)):
      min(along128,end128-along128);
   float seed128=key128+(deck128?step(butt128,along128)*.31:0.);
   vec2 wood128=walk128?vec2(along128*.164+seed128,across128*.408+seed128*3.):run128*vec2(.113,.318);
   vec2 knot128=vec2((along128-.37-2.05*key128)*.55,(across128-.51)*step128);
   float eye128=length(knot128);
   float grit128=texture2D(pine128,wood128*.397).b;
   wood128.y+=(grit128-.48)*.043+.009*sin(wood128.x*14.)+.066*(1.-smoothstep(.02,.18,eye128));
   vec4 fibre128=texture2D(pine128,wood128);
   float tint128=.65+.51*fibre128.b+.19*grit128;
   diffuseColor.rgb*=vec3(1.12,.98,.94)*tint128;
   if(walk128){
    vec2 joint128=vec2(cut128,min(across128,1.-across128)*step128);
    vec2 aa128=width128*.61;
    vec2 lines128=1.-smoothstep(vec2(.007)-aa128,vec2(.011)+aa128,joint128);
    float sharp128=1.-smoothstep(.015,.085,max(width128.x,width128.y));
    float seam128=max(lines128.x,lines128.y);
    float bevel128=(1.-smoothstep(.009,.027,joint128.y))*step(.5,across128);
    float nails128=length(vec2(cut128-(branch128?.34:.059),abs(across128-.5)*step128-.101));
    float nail128=1.-smoothstep(.009,.017,nails128);
    float knotRing128=(.47+.39*cos(eye128*281.))*(1.-smoothstep(.021,.074,eye128));
    diffuseColor.rgb*=vec3(1.26,1.045,.905)*(.83+.27*seed128);
    if(branch128){
     // Weathered walking boards. A grey, scuffed centre, darker wet
     // fibres next to the rail and the same end grain down the risers.
     float wear130=(1.-smoothstep(.45,1.83,abs(along128-.5*end128)+.67*(grit128-.5)));
     float streak130=smoothstep(.28,.71,.66*fibre128.b+.34*grit128);
     vec3 dry130=diffuseColor.rgb*vec3(.43,.86,1.27);
     diffuseColor.rgb=mix(dry130,vec3(.146,.108,.079),.08+.19*wear130)*(.71+.49*streak130);
    }
    diffuseColor.rgb*=1.-sharp128*(.74*seam128+.53*nail128+.52*knotRing128-.29*bevel128);
    // Ambient contact at the guard rail, reflected amber under the wall lamps.
    float border128=min(abs(p128.z-65.462),abs(p128.z-69.607));
    if(branch128)border128=cut128;
    if(deck128||branch128)diffuseColor.rgb*=.62+.38*smoothstep(.0,.396,border128);
    float lampX128=mod(p128.x+53.384+2.2995,4.599)-2.2995;
    vec2 pool128=vec2(lampX128,p128.z-68.756);
    float warm128=(1.-smoothstep(-55.,-51.,p128.x))/(1.+dot(pool128,pool128)*.65);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.41,.177,.048)*warm128;
   }
  `)
 }
 return m
}
// Reuse the existing glass/iron batches and warm haloes. The downturned
// rim shields the ceiling, the brass guard follows the contour of the bulb.
export function shaftLamp128(b,glass,x,y,z){
 const black=0x332b28,rim=0xb57935
 const P=(h,r=0,a=0)=>[x+r*cos(a),y+h,z+r*sin(a)]
 const hoop=(h,k,r,d,c)=>b.beam(P(h),P(k),r,c,12,d)
 hoop(.35,.494,.078,.087,black)
 hoop(.248,.385,.198,.096,0x744124)
 hoop(.166,.256,.317,.198,0x43352e)
 hoop(.144,.169,.319,.319,rim)
 hoop(-.333,-.267,.134,.178,black)
 hoop(-.361,-.329,.071,.089,rim)
 let lower
 for(const [h,r,tone] of [[-.283,.115,0xf78627],[-.208,.176,0xffb737],[-.064,.189,0xffefad],[.11,.181,0xffc054],[.175,.148,0xf18929]]){
  const row=Array.from({length:12},(_,j)=>glass.pt(...P(h,r,j*PI/6),tone,j%2?.93:1))
  if(lower)glass.band(lower,row)
  lower=row
 }
 for(const h of [-.168,.043])b.beam(P(h),P(h+.022),.201,0x7a4221,12,.201,false)
 for(let i=0;i<4;i++){
  const a=.38+i*PI/2
  b.beam(P(-.193,.204,a),P(.157,.204,a),.014,black,5)
  b.beam(P(-.193,.204,a),P(-.298,.144,a),.014,rim,5)
 }
}
// All detail remains outside the walk lane or inside the posts' existing
// footprint. Independent RNG keeps the original snowbank and tree layout.
export function oreDetail128(root,top){
 const timber=batch(),rand=random(65093)
 for(const [z,bays] of [[65.462,[[-70.11,20.76],[23.61,31.42]]],[69.607,[[-70.11,-60.736],[-57.34,20.475],[23.861,31.42]]]]){
  for(const [lo,hi] of bays){
   const count=Math.ceil((hi-lo)/1.72)
   for(let j=0;j<=count;j++){
    const x=lo+(hi-lo)*j/count
    if(x> -49&&x<13)continue
    timber.box(x,top+.027,z,.205,.054,.184,0x413836)
    timber.box(x,top+.112,z,.146,.132,.14,0x665345)
    timber.box(x,top+.924,z,.156,.114,.165,0x5d493c)
    for(const y of [.114,.919])timber.beam([x,top+y,z-.093],[x,top+y,z+.093],.031,0xbe945b,6)
   }
  }
 }
 // A low timber curb protects the plank ends below each run of handrails.
 for(const [z,x,w] of [[65.462,-24.675,90.87],[65.462,27.515,7.81],
   [69.607,-65.423,9.374],[69.607,-18.4325,77.815],[69.607,27.6405,7.559]]){
  timber.box(x,top+.09,z,w,.148,.102,0x965a35)
 }
 // Angle braces and the steel shoe of each original timber at the adit.
 for(let i=0;i<7;i++){
  const x=-53.384-i*4.599
  timber.box(x,top+.27,64.314,.498,.47,.485,0x51413b)
  timber.box(x,top+3.159,64.314,.514,.242,.491,0x594235)
  for(const q of [-1,1]){
   timber.beam([x,top+2.525,64.42],[x+q*.75,top+3.279,64.42],.102,0x8b5035,6)
   timber.beam([x+.131*q,top+3.156,64.513],[x+.131*q,top+3.156,64.587],.05,0xc99a57,6)
  }
 }
 // Iron shoes on the straight span, inside the registered footings.
 for(const x of [-69,-51,-32,10,32.9,45.17,55.92]){
  const cap=height(mine.x+x,mine.z+72)-mine.y+3.222
  if(cap>top-2.62)continue
  for(const s of [-1,1]){
   const z=72+s*3.091
   timber.box(x,cap+.093,z,1.803,.205,1.835,0x414751)
   timber.beam([x,cap+.178,z],[x,cap+.59,z],.811,0x844632,9,.716)
   for(const q of [-1,1])for(const t of [-1,1]){
    const X=x+.744*q,Z=z+.742*t
    timber.beam([X,cap+.174,Z],[X,cap+.303,Z],.091,0x986846,6)
   }
  }
 }
 // Scatter only on the sheltered shoulders of existing raised snowbanks.
 const at=(x,z)=>height(mine.x+x,mine.z+z)-mine.y
 for(const [x,z,w,d,a] of [[-16,9,6.61,1.83,.443],[-33.45,6.41,6.78,1.721,-1.278],[-44,18,7.71,2.14,-.23],[-32,27,6.673,2.727,.613],[-26,53,6.389,3.113,-.644],[10.361,52.177,7.677,3.227,1.431],[28.431,61.703,5.297,2.364,1.418]]){
  for(let j=0;j<27;j++){
   const u=w*(rand()*1.77-.885),v=d*(.683+.37*rand())*(j%2?1:-1)
   const X=x+u*cos(a)+v*sin(a),Z=z-u*sin(a)+v*cos(a)
   const y=at(X,Z),size=.053+.17*rand()
   if(abs(y-at(X+.33,Z))>.15||abs(y-at(X,Z-.33))>.15)continue
   timber.ell(X,y+.021,Z,size*1.37,size*.95,size*.804,j%2?0x8c7a66:0x5a5352,5,3,a+1.7*rand(),.14)
   if(j%5)continue
   for(let i=-2;i<=2;i++){
    const h=.16+.281*rand(),dx=i*.091
    timber.quad([X-.037,y-.061,Z],[X+.036,y-.061,Z+.031],[X+.018+dx,y+h*.67,Z+.039],[X+dx*1.62,y+h,Z+.1*rand()],i%2?0xc49651:0x927343)
   }
  }
 }
 timber.attach(root,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town'),'礦城・月台包鐵與坡腳碎石')
}
