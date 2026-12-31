import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
import {charts47} from './weathering.mjs.js'
import {prints} from './tea-prints123.mjs.js'
const {sin,cos,PI}=Math
const brass=0xe8b760,walnut=0x81422c,inlay=0xab7242,ebony=0x34181d,bronze=0x965328
// A local lamp contribution uses the moving lid's actual world normal.
// No shared light lists change when the fallboard is opened or closed.
function polish(power,source){
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:31,specular:0x282122})
 m.customProgramCacheKey=()=>'tea123'
 m.onBeforeCompile=s=>{
  s.uniforms.power123=power;s.uniforms.bulb123={value:source}
  s.vertexShader='varying vec3 toBulb123,board123;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    board123=position;toBulb123=(modelMatrix*vec4(position,1.)).xyz;`)
  s.fragmentShader='varying vec3 toBulb123,board123; uniform vec3 bulb123; uniform float power123;\n'+s.fragmentShader
  if(charts47().grain){
   s.uniforms.grain123={value:charts47().grain}
   s.fragmentShader='uniform sampler2D grain123;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 boardUV123=vec2(board123.x+.8*board123.z,board123.y+.25*board123.z);
    float grainAmt123=texture2D(grain123,boardUV123*vec2(.64,2.1)).b;
    diffuseColor.rgb*=1.+(grainAmt123-.5)*.69*step(1.95*diffuseColor.g,diffuseColor.r);`)
  }
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 d123=bulb123-toBulb123;
   float r123=length(d123);
   float cone123=smoothstep(.16,.71,d123.y/max(.001,r123));
   float hit123=max(0.,dot(normal,(mat3(viewMatrix)*d123)/max(.001,r123)));
   float glow123=power123*cone123*(1.-smoothstep(.16,1.24,r123))*(.41+.83*hit123);
   outgoingLight+=diffuseColor.rgb*vec3(1.,.59,.20)*glow123*2.15;
   #include <opaque_fragment>`)
 }
 return m
}
function shade(parent,x,y,z,w,d){
 const b=batch()
 // Graduated contact with the actual counter or maple floor.
 for(let i=0;i<4;i++){
  const a=w/2+.018*i,c=d/2+.018*i
  b.quad([x-a,y,z-c],[x-a,y,z+c],[x+a,y,z+c],[x+a,y,z-c],0x2b1016)
 }
 b.attach(parent,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.18,depthWrite:false}),'底座接影')
}
function photograph123(root,mat){
 const b=batch(),frame=batch()
 shade(root,0,1.211,0,.41,1.22)
 for(const [y,w,h,d,c] of [[1.219,.45,.018,1.25,ebony],[1.236,.43,.016,1.227,bronze],[1.257,.38,.029,1.18,walnut],[1.278,.35,.014,1.17,inlay]]){
  b.box(0,y,0,w,h,d,c)
 }
 for(const s of [-1,1]){
  const z=.561*s
  b.beam([0,1.275,z],[0,1.757,z],.032,bronze,12,.021)
  b.beam([0,1.755,.486*s],[0,1.755,.603*s],.017,brass,10)
  for(const [h,r] of [[1.31,.069],[1.354,.044],[1.709,.035],[1.755,.047],[1.806,.019]])
   b.ell(0,h,z,r,r*.77,r,brass,12,6)
  for(const sign of [-1,1])b.beam([.109*sign,1.28,z-.055*s],[0,1.453,z],.014,inlay,7)
 }
 b.attach(root,mat,'櫃檯・相架',true)
 frame.box(0,0,0,.056,.695,1.028,walnut)
 for(const s of [-1,1]){
  frame.box(.03*s,0,0,.008,.627,.962,0xffdfaa)
  for(const q of [-1,1]){
   for(const [x,h,w,r,c] of [[.033,.331,.497,.037,ebony],[.048,.324,.488,.011,brass],[.039,.309,.473,.012,inlay]]){
    frame.box(s*x,q*h,0,.019,r,w*2+r,c)
    frame.box(s*x,0,q*w,.019,h*2-r,r,c)
   }
   for(const sign of [-1,1])frame.ell(.059*s,.323*q,.488*sign,.008,.017,.017,brass,8,4)
  }
 }
 const photo=frame.attach(root,mat,'櫃檯・雙面舊照片',true);photo.position.y=1.755
 prints(photo,'銀鹽肖像與水上郵機',0,[[0,.035,0,0,.89,.531,1],[1,-.035,0,0,.89,.531,-1,-1]])
 return photo
}
function readingLamp(p,b){
 const green=0x16624f
 for(const [y,r,h,c,r2] of [[1.554,.122,.023,bronze,.11],[1.577,.091,.024,brass,.055],[1.601,.039,.204,bronze,.023],[1.799,.044,.037,brass,.037]])
  p.beam([0,y,-.09],[0,y+h,-.09],r,c,12,r2)
 for(const s of [-1,1]){
  const x=.298*s
  p.beam([0,1.81,-.09],[x,1.81,-.09],.013,brass,9)
  p.beam([x,1.81,-.09],[x,1.832,.229],.014,brass,9)
  p.beam([x,1.832,.229],[x*1.08,1.832,.229],.029,bronze,12)
  p.ell(x*1.08,1.832,.229,.023,.033,.033,brass,10,6)
 }
 const pt=(x,i)=>[x,1.766+.145*sin(i*PI/14),.227+.111*cos(i*PI/14)]
 for(let i=0;i<14;i++){
  p.quad(pt(-.283,i),pt(.283,i),pt(.283,i+1),pt(-.283,i+1),green,.68+.66*sin((i+.5)*PI/14))
  for(const x of [-.282,.282]){
   p.beam(pt(x,i),pt(x,i+1),.008,brass,7)
   p.quad(pt(x,i),pt(x,i+1),[x,1.766,.227],[x,1.766,.227],green)
  }
 }
 for(const z of [.116,.338])p.beam([-.288,1.766,z],[.288,1.766,z],.009,brass,8)
 p.beam([.205,1.78,.281],[.205,1.62,.281],.003,brass,6)
 p.ell(.205,1.62,.281,.013,.021,.013,bronze)
 b.beam([-.252,1.777,.232],[.252,1.777,.232],.042,0xffdf98,12)
}
export function teaCabinet123(roots){
 const room=roots[2];room.rotation.y=-PI/2
 const level={value:0},source=room.localToWorld(new T.Vector3(0,1.737,.27))
 const mat=polish(level,source),photograph=photograph123(roots[1],mat)
 const piano=batch(),lid=batch(),lamp=batch()
 shade(room,0,-.008,0,2.012,.867)
 piano.box(0,.742,-.187,2.03,1.504,.53,ebony)
 for(const [y,w,h,d,c] of [[.036,2.05,.09,.57,walnut],[.11,2.04,.057,.56,bronze],[1.424,2.054,.056,.576,walnut],[1.461,2.078,.017,.603,inlay],[1.482,2.096,.023,.625,ebony],[1.524,2.119,.061,.66,walnut]])
  piano.box(0,y,-.16,w,h,d,c)
 // Fielded panels and turned supports leave clearance beneath the keys.
 for(const s of [-1,1]){
  const x=s*.948
  piano.box(x,.78,.147,.135,1.37,.173,walnut)
  piano.box(x,.805,.328,.14,.227,.35,walnut)
  piano.box(x,.077,.208,.17,.17,.607,ebony)
  piano.box(x,.156,.208,.17,.023,.59,inlay)
  for(const [h,u,r,q,c] of [[.16,.214,.078,.062,bronze],[.214,.303,.061,.045,walnut],[.303,.592,.045,.065,walnut],[.592,.644,.072,.052,inlay],[.644,.718,.057,.085,bronze]])
   piano.beam([x,h,.412],[x,u,.412],r,c,12,q)
  for(const y of [.225,.287,.597,.654])piano.beam([x,y,.412],[x,y+.011,.412],.068,brass,12)
  piano.box(x,1.164,.241,.016,.428,.014,inlay)
  piano.box(x,.937,.323,.143,.049,.37,ebony)
  for(const h of [1.387,.976])piano.box(x,h,.149,.154,.032,.201,bronze)
  for(const [y,w,h] of [[.42,.76,.48],[1.168,.76,.396]]){
   piano.box(.45*s,y,.084,w,h,.031,walnut)
   piano.box(.45*s,y,.106,w-.067,h-.062,.014,bronze)
   piano.box(.45*s,y,.117,w-.112,h-.108,.013,walnut)
   for(const t of [-1,1])piano.box(.45*s,y+(h*.5-.051)*t,.124,w-.103,.009,.008,inlay)
  }
  for(let i=0;i<7;i++)piano.box(.45*s+.072*(i-3),.42,.126,.025,.29-.012*(i-3)**2,.007,ebony)
 }
 piano.box(0,.759,.272,1.874,.127,.451,ebony)
 piano.box(0,.787,.489,1.86,.044,.028,walnut)
 piano.box(0,.808,.499,1.86,.009,.018,brass)
 piano.box(0,.87,.155,1.715,.031,.054,0x9d221a)
 for(let i=0;i<35;i++){
  const x=(i-17)*.0486
  piano.box(x,.842,.308,.046,.04,.319,i%4===1?0xf2d89f:0xffebc7)
  piano.box(x,.856,.469,.046,.014,.01,0xfff4d7)
  if(i%7!==2&&i%7!==6)piano.box(x+.0243,.878,.239,.029,.033,.182,0x1b161b)
 }
 for(let i=-1;i<=1;i++){
  piano.beam([i*.122,.08,.083],[i*.128,.096,.32],.018,bronze)
  piano.ell(i*.128,.098,.331,.042,.017,.081,brass,11,6)
 }
 lid.box(0,0,.194,1.736,.056,.387,walnut)
 for(const s of [-1,1]){
  for(const z of [.033,.357])lid.box(0,.031*s,z,1.626,.009,.008,brass)
  for(const x of [-.815,.815])lid.box(x,.031*s,.195,.009,.009,.33,inlay)
  for(let i=0;i<9;i++){
   const a=i*PI*2/9
   lid.ell(.108*cos(a),s*.033,.195+.087*sin(a),.032,.003,.012,brass,7,4)
  }
  lid.ell(0,s*.035,.195,.055,.006,.056,brass,12,6)
  lid.box(s*.726,-.03,.354,.12,.019,.036,bronze)
 }
 piano.beam([-.87,.953,.145],[.87,.953,.145],.016,brass,10)
 const cover=lid.attach(room,mat,'茶室・鍵盤蓋',true);cover.position.set(0,.953,.145)
 readingLamp(piano,lamp)
 piano.beam([-.637,1.581,.096],[-.28,1.561,-.062],.009,0x365533,7)
 for(let i=0;i<13;i++){
  const a=i*2.4,r=.071-i*.0052
  piano.ell(-.656+r*cos(a),1.589+.004*i,.074+r*sin(a),.043,.033,.033,i%2?0xca4031:0x9e211f,8,5)
 }
 for(const s of [-1,1])piano.ell(-.508,1.57,.047+s*.043,.068,.012,.046,0x526e36)
 piano.attach(room,mat,'海上旅館・晚場鋼琴',true)
 const bulb=lamp.attach(room,new T.MeshBasicMaterial({vertexColors:true}),'晚場琴燈')
 return {photograph,cover,bulb,level}
}
