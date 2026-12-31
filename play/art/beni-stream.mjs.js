// Ambient and specular components for a hand-width-deep stream.
// UV.x follows the wall-to-wall span even through the two broad bends.
import * as T from '../vendor/three.module.min.js'
import {X,Z,H,channel,overWater} from './beni-plan.mjs.js'
import {charts47} from './weathering.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {scatter} from './canopy.mjs.js'
import {bentSedge} from './hayfield.mjs.js'
import {height} from '../atlas.mjs.js'
import {random,tau} from '../sculpt.mjs.js'
const {abs,hypot,cos,sin,floor}=Math
export function clearRun(root,water){
 const stream=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false})
 stream.forceSinglePass=true
 const pulse={value:0},sky={value:1}
 stream.customProgramCacheKey=()=> 'beni-stream-1'
 const w=water.attach(root,stream,'雙側灌渠')
 const count=w.geometry.attributes.position.count,edge=new Float32Array(count)
 const p=w.geometry.attributes.position
 for(let i=0;i<count;i++){
  const x=p.getX(i),z=p.getZ(i),s=x<0?-1:1
  edge[i]=(x-channel(s,z))*s/.716
 }
 w.geometry.setAttribute('bedSide',new T.BufferAttribute(edge,1))
 stream.onBeforeCompile=s=>{
  const charts=charts47()
  Object.assign(s.uniforms,{streamTime:pulse,celestial:sky,waterLight:{value:daylight.sun},wrinkles:{value:charts.lime}})
  s.vertexShader='attribute float bedSide;varying vec3 streamAt;varying float bank;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   streamAt=(modelMatrix*vec4(position,1.)).xyz;bank=bedSide;
  `)
  s.fragmentShader='varying vec3 streamAt;varying float bank;uniform float streamTime,celestial;uniform sampler2D wrinkles;uniform vec3 waterLight;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec3 eye52=normalize(cameraPosition-streamAt);
   vec2 uv=vec2(.62*bank,streamAt.z-5660.);
   vec3 a=texture2D(wrinkles,uv*vec2(.51,.31)+vec2(.024,-.21)*streamTime).rgb-.5;
   vec3 b=texture2D(wrinkles,(uv.yx+a.rg*.092)*vec2(.931,1.9)+vec2(-.36,-.046)*streamTime).rgb-.5;
   vec2 whorl52=.78*a.rg+.74*b.gr;
   float sink=1.-smoothstep(.36,1.,abs(bank));
   vec3 N52=normalize(vec3(.24*whorl52.x,1.,.16*whorl52.y));
   vec3 rr=reflect(-eye52,N52);
   float f=pow(clamp(1.-dot(eye52,N52),0.,1.),2.32);
   float line52=smoothstep(.039,.34,rr.y+.061*whorl52.x+.064*whorl52.y-.073*abs(bank));
   vec3 reflection=mix(vec3(.048,.097,.044),vec3(.513,.727,.882),line52);
   vec3 base=mix(vec3(.035,.097,.054),vec3(.038,.207,.186),sink);
   float sun=pow(max(dot(rr,normalize(waterLight)),0.),123.);
   float glint=pow(max(dot(rr,normalize(waterLight)),0.),29.);
   vec3 surface=mix(base,reflection,.171+.627*f);
   float bridge=min(abs(uv.y),min(abs(uv.y+17.84),min(abs(uv.y-16.51),abs(uv.y-26.1))));
   float shade=.49+.51*smoothstep(1.23,2.16,bridge);
   diffuseColor.rgb=celestial*shade*(surface*(.919+.32*a.b+.474*b.b)+vec3(1.,.914,.721)*(sun*.812+.19*glint));
   diffuseColor.a=clamp(.406+.366*f+.189*(1.-sink)+.166*sun,.34,.921);
  `)
 }
 return (t,d)=>{
  pulse.value=t
  sky.value=.112+.871*daylight.heat-.204*daylight.dusk
  w.visible=d<268
 }
}
// A thin margin of sedges and roadside plants, never through the wooden
// bridges or under the sorting table. Close blades respond to the wind.
export function verges(root,sample){
 const r=random(1820304),plants=[],clock={value:0},gust={value:.64}
 const near=bentSedge(6,true),far=bentSedge(6,false)
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'beni-sedge-2'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{clockBeni:clock,gustBeni:gust})
  s.vertexShader='uniform float clockBeni,gustBeni;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 base=instanceMatrix[3].xyz;
   float motion=sin(clockBeni*2.51+.593*base.x+.791*base.z)+.56*sin(.794*base.x-clockBeni*3.421);
   float extent=clamp(position.y,0.,1.);
   transformed.xz+=vec2(.175,.163)*motion*extent*extent*gustBeni;
  `)
 }
 const list=[0x6c9438,0x9fb14e,0x668035,0x94a548,0xa6af45,0x5c8636]
 const plant=(x,z,f)=>{
  if(x>20.67&&x<28.71&&z> -14&&z< -4.74)return
  const h=height(X+x,Z+z)-H
  if(z> -26.5&&z<31.85){
   const dx=abs(x-channel(x<0?-1:1,z))
   if(dx<1.014||dx<2.5&&overWater(1,z)!==null)return
  }
  const way=sample(x,z),bloom=sample(x,z,0)
  if(way>.464||bloom>.568||sample(x,z,2)>.501||hypot(x,z)<5.7||abs(x)<2.11&&z<-14)return
  const w=.15+.177*r(),t=f*(.61+.47*r())*(1-.67*way)
  plants.push([x,h,z,w,t,w,list[floor(r()*list.length)],r()*tau])
 }
 for(let j=0;j<2470;j++){
  const x=(r()-.5)*121,z=(r()-.5)*79
  const h=.111+r()**2.71*.284
  for(let m=0;m<4;m++){
   const a=m*2.399+r(),R=.34+r()*1.721
   plant(x+cos(a)*R,z+sin(a)*R,h)
  }
 }
 for(const s of [-1,1])for(let j=0;j<460;j++){
  const z=-26.46+.126*j,x=channel(s,z)
  for(let e of [-1,1])plant(x+e*(.916+.79*r()),z,.181+r()*.253)
 }
 const o=scatter(root,far,plants,m,'埂邊稗草與引水菖蒲',false)
 return (time,d,p)=>{
  clock.value=time;gust.value=.34+daylight.wind*.46
  o.visible=d<105&&(!Number.isFinite(p?.y)||p.y<151)
  if(o.visible)o.geometry=d<66?near:far
 }
}
