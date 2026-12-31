// Seaward outcrops in the surveyed white bay. The old north escarpment
// ends at the fault behind the arch. The opposite tongue reaches the open
// ocean before the planted cliffs. Both are part of the real height field.
import {pier77} from './cove77-pier.mjs.js'
import {charts47} from './weathering.mjs.js'
import {sin,cos,min,max,hypot} from '../sculpt.mjs.js'
const unit=x=>max(0,min(x,1))
function terrace(o,x0,z0,x1,z1,step){
 const b=o.stone,ids=new Map(),N=(x1-x0)/step+1
 const at=(i,j)=>{
  const index=i+j*N
  if(ids.has(index))return ids.get(index)
  const x=x0+i*step,z=z0+j*step,y=o.y(x,z)
  const grade=hypot(o.y(x+1,z)-o.y(x-1,z),o.y(x,z+1)-o.y(x,z-1))*.5
  const wall=unit((grade-.21)/.99)
  const shift=sin(x*.137+z*.077)+.26*sin(z*.361-x*.262)
  const bed=y*.684+.064*x-.027*z+.344*shift
  const shelf=unit((cos(bed)-.17)*1.332)
  const warm=.76+.11*shift+.16*sin(.29*z+.06*x)+.13*wall
  // Tide line is continuous with the spray-polished rim. The dry side
  // weathers along dipping beds; only a small normal lift is needed.
  const colour=y<.49?0x837668:y<2.17?0xb49a7a:shelf>.47?0xf3ddbd:0xd1b899
  const edge=unit(min(x-x0,z-z0,x1-x,z1-z)*.125)
  const lift=.046+.054*wall+.072*shelf*wall
  const id=b.pt(x,y+lift-(1-edge)*.341,z,colour,warm+.14*shelf)
  ids.set(index,id)
  return id
 }
 // Every cell uses the same negative diagonal and 8 m grid origin as
 // atlasHeight, including where the last cell cuts the waterline.
 for(let z=z0,j=0;z<z1;z+=step,j++)for(let x=x0,i=0;x<x1;x+=step,i++){
  if(max(o.y(x,z),o.y(x+step,z),o.y(x,z+step),o.y(x+step,z+step))< -2.2)continue
  const a=at(i,j),c=at(i,j+1),d=at(i+1,j),e=at(i+1,j+1)
  b.idx.push(a,c,d,d,c,e)
 }
}
// A belt dipping across the fault is interrupted by joints, never bent
// into a smaller arch. Its roots go into the cap, above both passages.
function apron(o){
 const b=o.stone
 const sections=[
  [-14.6,.3,-252.5,38.3,4.1,1.8],[.1,9.1,-252.5,37.3,3.8,1.5],
  [9.2,17.3,-254.3,36.8,3.9,2.1],[17,23.2,-256.3,36.7,3.6,1.4],
  [23.38,35.8,-256.5,35.5,4.1,1.74],[35.61,41.85,-255.4,35.1,3.6,1.31],
  [42,48,-254,34.5,3.3,1.91],[47.7,53.27,-254.4,32.91,3.67,1.48],
  [7.4,13.2,-226.2,37.6,4.6,-1.4],[13.04,22,-229.5,36.9,4.96,-2.2],
  [22.2,29.5,-230.5,35.1,4.09,-2.24],[29.16,35.7,-229,34.9,4.82,-1.97],
  [35.23,41.8,-228.44,33.94,3.93,-1.79],[41.9,49.1,-224.37,31.96,4.02,-1.37]
 ]
 for(const [x0,x1,base,h,d,amount] of sections){
  let prev
  const side=Math.sign(amount)
  for(let j=0;j<=4;j++){
   const t=j*.25,x=x0+t*(x1-x0),seam=.53*sin(.976*x+2.39*h)
   const y=h+(t-.5)*(.62*sin(x0)-1.104)+.41*seam
   const nose=amount*(.57+sin(t*Math.PI)*.46)+seam*.23
   const lip=base-side*nose*.58
   const row=[[-6,-.79,0x876f5c],[-.72,-.61,0x9d805e],[.44,-.372,0xdfbd96],
    [.72,.139,0xd5b493],[1,.337,0xebd5b2],[.713,.788,0xf1ddb6],[-5,.86,0xc4ae8b]].map(([k,v,c])=>
     b.pt(x+seam*.26*v,y+v*d,lip-k*nose,c,.893+.142*seam+.151*v))
   if(prev)b.band(prev,row)
   if(j===0||j===4)for(let k=2;k<row.length;k++)b.idx.push(row[0],row[k-1],row[k])
   prev=row
  }
 }
}
export function shoulders77(o){
 terrace(o,-48,-306,16,-242,2)
 terrace(o,96,-418,280,-298,4)
 apron(o)
}
// Reuse the existing packed atlases. Separate projections on both cliff
// axes avoid the long smears on oblique faces and pore clusters on grass.
function chalk(source){
 const m=source.clone()
 m.name='白岩灣・灰岩與潮痕'
 m.customProgramCacheKey=()=>'cove77-pecten'
 m.onBeforeCompile=s=>{
  const {lime,crown}=charts47()
  if(!lime||!crown)return source.onBeforeCompile(s)
  s.uniforms.calcite77={value:lime}
  s.uniforms.silt77={value:crown}
  s.vertexShader='varying vec3 whiteBay77;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   whiteBay77=position;`)
  s.fragmentShader='varying vec3 whiteBay77;uniform sampler2D calcite77,silt77;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 p77=whiteBay77;
   vec3 N77=abs(inverseTransformDirection(normal,viewMatrix));
   vec3 weight77=N77*N77;weight77*=weight77;
   weight77/=max(.001,weight77.x+weight77.y+weight77.z);
   float dip77=p77.y+.089*p77.x-.043*p77.z;
   vec2 u77=vec2(p77.x,dip77);
   vec2 w77=vec2(p77.z,dip77+.083*p77.x);
   vec2 q77=p77.xz;
   vec4 wear77=texture2D(silt77,q77*.0143+p77.y*vec2(.0113,.0187));
   vec2 slip77=.054*(wear77.rg-.5);
   vec4 plates77=texture2D(calcite77,u77*vec2(.028,.043)+slip77)*weight77.z
    +texture2D(calcite77,w77*vec2(.0247,.038)-slip77)*weight77.x
    +texture2D(silt77,q77*.051+slip77)*weight77.y;
   vec4 chips77=texture2D(calcite77,u77*.219+.021*plates77.rg)*weight77.z
    +texture2D(calcite77,w77*.161-.027*plates77.rg)*weight77.x
    +texture2D(silt77,q77*.295)*weight77.y;
   float far77=smoothstep(54.,269.,length(vViewPosition));
   float tone77=.874+.897*(plates77.b-.529)+.491*(wear77.b-.565)+.384*(chips77.b-.527);
   float ochre77=smoothstep(.257,.817,.564*plates77.a+.514*wear77.a);
   float damp77=1.-smoothstep(.21,2.67,p77.y+.91*(wear77.b-.5));
   float salt77=smoothstep(.31,.71,wear77.a+.22*chips77.a);
   float clump77=smoothstep(.46,.921,.47*wear77.a+.34*plates77.a+.25*N77.y);
   vec3 glaze77=mix(vec3(.816,.896,1.045),vec3(1.14,1.056,.957),ochre77);
   glaze77*=mix(vec3(1.),vec3(.467,.628,.747),damp77);
   glaze77*=mix(vec3(1.),vec3(.666,.839,.61),clump77*.81);
   float fissure77=1.-smoothstep(.245,.497,plates77.b+.262*(wear77.b-.53));
   float talus77=smoothstep(.644,.919,N77.y);
   float joint77=fissure77*(.29+.38*wear77.a)*(1.-talus77);
   diffuseColor.rgb*=glaze77*clamp(tone77+.092*salt77-.284*joint77,.311,1.39);
   float seam85=dip77*.426+.29*wear77.a+.14*plates77.b+.026*chips77.r;
   float bed85=abs(fract(seam85)-.5);
   float stratum85=(1.-smoothstep(.002,.051+fwidth(seam85),bed85))*(1.-smoothstep(.079,.36,fwidth(seam85)));
   float runoff85=smoothstep(.35,.77,wear77.a*.6+chips77.b*.4);
   diffuseColor.rgb*=mix(vec3(.882,.843,.771),vec3(1.163,1.081,.99),runoff85);
   diffuseColor.rgb*=1.-.28*stratum85*(.25+.75*plates77.a);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.083,.072,.081);
   vec2 r77=(plates77.rg-.5)*.713+(chips77.rg-.5)*(.498-.263*far77);
   vec3 B77=vec3(r77.x,r77.y,0.)*weight77.z+vec3(0.,r77.y,r77.x)*weight77.x+vec3(r77.x,0.,r77.y)*weight77.y;
   normal=normalize(normal+mat3(viewMatrix)*B77);
  `)
 }
 return m
}
export function chalk77(o){
 // Finish once, after all cliff stations have been attached. The talus,
 // the other islands and the reflection camera retain their shared assets.
 const finish=o.finish,deck=pier77(o)
 o.finish=()=>{
  const draw=finish()
  deck?.()
  const wall=o.frame.children.find(m=>m.userData.shoreArm)
  if(wall)wall.material=chalk(wall.material)
  return draw
 }
}
