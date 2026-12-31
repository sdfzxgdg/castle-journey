import {worktop,stove} from './cabin-sills109.mjs.js'
import {toolFrame89} from './cabin-hands.mjs.js'
import {landing52,planterPin,cablePin} from './src/rig/loggia.mjs.js'
import {place52,skillet52,serving52} from './cabin-breakfast.mjs.js'
import {comfort52,quiltPoint52} from './cabin-comfort.mjs.js'
import {craft} from './cabin-craft.mjs.js'
import {spyglass} from './cabin-lens.mjs.js'
import {chart} from './cabin-chart.mjs.js'
import {bed,tub,hearth,table} from './cabin-plan.mjs.js'
const {sin,cos,PI,abs,hypot,max,min,pow,sqrt}=Math
const oak=0x935534,beam=0x563327,light=0xc5824a,brass=0xe3ac57,bronze=0xb87740,iron=0x403d39,cream=0xefce9f,teal=0x38655b,sage=0x829278
const ivory=0xffefcb,blue=0x2d5963,brick=0x8b392a,paint=0x295952
function glow(T,group,x,y,z,color,r=.083){
 const mat=new T.MeshBasicMaterial({color})
 const obj=new T.Mesh(new T.SphereGeometry(r,14,9),mat)
 obj.position.set(x,y,z);group.add(obj)
 return obj
}
function groupAt(T,parent,x,y,z,name){
 const g=new T.Group();g.position.set(x,y,z);g.name=name;parent.add(g)
 return g
}
function shadow(T,root,cells){
 const g=new T.PlaneGeometry(),m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 q;void main(){q=abs(uv*2.-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 q;void main(){vec2 p=abs(q);gl_FragColor=vec4(.036,.017,.008,.51*(1.-smoothstep(.12,1.,dot(p*p,p*p))));}'})
 for(const [x,z,w,d,y=.067] of cells){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=-PI/2;o.scale.set(w,d,1);root.add(o)
 }
}
function fixture(T,g,m,x,y,z,r,color=teal){
 const {pot:P,rod:R,ring:H}=m
 P(x,y,z,.134,.078,bronze,[[0,0],[1,.01],[.92,.53],[.6,.8],[0,1]],'iron')
 R([x,y,z],[x,y+.483,z],.025,brass)
 for(const t of [.137,.302])H(x,y+t,z,.041,.014,brass,PI/2)
 P(x,y+.35,z,r,.214,color,[[1,.02],[.91,.22],[.55,.94],[.23,1],[.18,.91],[.87,.22],[.94,.04],[1,.02]],'iron')
 H(x,y+.354,z,r,.013,brass,PI/2)
 return glow(T,g,x,y+.337,z,0xffdda0,.082)
}
// Wisps are twisting columns in a local frame. Their bases stay above the
// working pan, hot tap or steam catch. No sprites facing the screen.
function vapour(T,root,x,y,z,size){
 const geo=new T.CylinderGeometry(.76,.12,1,12,15,true)
 geo.translate(0,.5,0)
 const tick={value:0},strength={value:0}
 const mat=new T.ShaderMaterial({
  uniforms:{steamT:tick,amount:strength},transparent:true,depthWrite:false,
  vertexShader:`uniform float steamT;varying vec2 st;
   void main(){vec3 p=position;st=uv;
    p.xz*=.52+.17*sin(p.y*14.-steamT*4.);
    p.x+=.34*sin(p.y*8.-steamT*1.83)*p.y;
    p.z+=.24*cos(p.y*13.-steamT*2.)*p.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float steamT,amount; varying vec2 st;
   void main(){float v=st.y;float d=.65+.23*sin(st.x*25.1327+v*16.-steamT*4.)+.11*cos(steamT*7.-v*27.);
    gl_FragColor=vec4(.81,.748,.64,d*amount*.21*(1.-smoothstep(.2,1.,v))*smoothstep(.0,.17,v));}`})
 const o=new T.Mesh(geo,mat);root.add(o)
 o.scale.set(.526*size,size,.526*size);o.position.set(x,y,z)
 o.visible=false
 return function(t,h,Y=y){
  o.visible=h>.004;o.position.y=Y;tick.value=t;strength.value=h
 }
}
function wardrobe(T,m){
 const {box:B,rod:R,oval:O,ring:H}=m
 B(1.887,1.047,-8.091,1.207,1.966,.656,beam)
 for(const y of [.183,1.998,2.094])B(1.887,y,-8.08,1.266,.105,.733,oak)
 for(const s of [-1,1]){
  const x=1.887+s*.283
  B(x,1.094,-7.742,.548,1.656,.074,oak)
  for(const y of [.735,1.531]){
   B(x,y,-7.699,.441,.659,.021,beam)
   B(x,y,-7.68,.356,.558,.025,0x9b6743)
   B(x+s*.261,y,-7.659,.12,.063,.022,iron,'iron')
  }
  H(1.887+s*.078,1.044,-7.63,.043,.009,brass)
  O(1.887+s*.078,1.098,-7.66,.024,.024,.051,brass,'iron')
 }
 // Suitcase tucked under two coathooks in the upstairs passage.
 B(2.299,.251,-4.546,.391,.364,.772,0x793d27)
 R([2.301,.421,-4.669],[2.301,.421,-4.401],.025,beam,'oak')
 for(const s of [-1,1]){
  const z=-4.546+s*.242
  B(2.287,.251,z,.404,.381,.061,beam)
  B(2.074,.31,z,.026,.049,.077,brass,'iron')
  R([2.536,1.729,z],[2.365,1.739,z],.019,brass)
  O(2.361,1.761,z,.026,.047,.036,brass,'iron')
 }
}
function linenBed(T,g,m){
 const {box:B,rod:R,oval:O,curve:C,sheet:S}=m
 const {x,z}=bed
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const a=x+.654*s,b=z+t*1.019
   R([a,.061,b],[a,t<0?1.128:.425,b],.056,beam,'oak')
   O(a,t<0?1.167:.451,b,.073,.076,.073,light)
  }
  B(x+s*.672,.312,z,.098,.225,2.128,oak)
  B(x,.337,z+s*1.013,1.34,.261,.094,beam)
 }
 for(let i=0;i<9;i++)B(x+(i-4)*.13,.774,z-1.038,.117,.687,.074,i%2?oak:light)
 C([[-.66,1.093],[-.31,1.174],[0,1.245],[.29,1.181],[.66,1.096]].map(([a,b])=>[x+a,b,z-1.033]),.058,beam,'oak')
 B(x,.466,z,1.373,.226,2.097,ivory,'linen')
 // One continuous block-printed quilt. The woven borders follow every fold.
 const drape=quiltPoint52
 S(drape,43,43,0x557468)
 for(const [u0,u1,v0,v1,c] of [[0,1,0,.132,ivory],[0,1,.103,.124,brick],[0,1,.151,.167,cream],[.108,.123,.175,.988,cream],[.892,.909,.175,.988,cream],[0,1,.755,.826,0xa3573c]]){
  S((u,v)=>{let p=drape(u0+u*(u1-u0),v0+(v1-v0)*v);p[1]+=.009;p[0]+=(u0+u*(u1-u0)-.5)*.013;return p},u1-u0>.2?43:2,v1-v0>.2?44:6,c)
 }
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){
  const [a,b,d]=drape(.185+i*.126,.223+j*.094)
  O(a,b+.002,d,.021,.008,.019,(j+i)%2?0xccb178:0x33504b,'linen')
 }
 const pillow=(u,v)=>{
  const b=sin(u*PI)*sin(v*PI)
  return [x+.028+1.021*(u-.5)+.031*sin(v*6.28),.637+.193*pow(max(0,b),.421)+.015*sin(21*v+13*u)+.039*(1-v),z-1.002+.506*v-.027*sin(2*PI*u)]
 }
 S(pillow,26,14,ivory)
 B(x,.625,z-.749,1.028,.114,.481,0xd2b388,'linen')
 C(Array.from({length:17},(_,i)=>pillow(i/16,.964)),.006,0xc48460,'linen')
 B(-2.799,.378,-7.807,.514,.618,.624,oak)
 for(const y of [.159,.489,.682])B(-2.789,y,-7.805,.552,.064,.638,light)
 for(const y of [.316,.55])O(-2.514,y,-7.806,.042,.047,.044,brass,'iron')
 fixture(T,g,m,-2.796,.724,-7.872,.158,0x8a5133)
 // A book left open next to the blanket.
 for(const s of [-1,1]){
  B(x+.284+s*.091,.708,z-.042,.182,.041,.278,0x603329,'linen',0,0,.116*s)
  B(x+.284+s*.088,.734,z-.042,.177,.019,.263,ivory,'linen',0,0,.129*s)
  for(let i=0;i<8;i++)B(x+.284+s*.094,.745,z-.128+i*.023,.117+.017*sin(i),.003,.005,0x846f55,'linen',0,0,.129*s)
 }
 shadow(T,g,[[x,z,2.018,2.718],[-2.772,-7.805,.867,.99],[1.902,-8.026,1.706,1.19]])
}
function washroom(T,g,m,life){
 const {box:B,rod:R,oval:O,ring:H,curve:C}=m
 const {x,z}=tub
 B(-2.06,.064,-3.5,2.504,.014,3.092,0x547771,'lime')
 for(let j=0;j<12;j++)for(let i=0;i<10;i++){
  B(-3.18+i*.248,.078,-4.907+j*.254,.241,.015,.248,(i+j)%2?0x8fa99a:0xd5c9aa,'clay')
 }
 for(let j=0;j<2;j++)for(let i=0;i<11;i++){
  const side=i===0||i===10
  B(-3.315,.223+j*.232,-4.839+i*.261,.035,.226,.256,side||j===1?(i%2?sage:teal):0xdfd6b7,'clay')
 }
 // Freestanding enamel tub, rolled lip and four brass feet.
 for(const a of [-1,1])for(const b of [-1,1]){
  O(x+a*.282,.179,z+b*.53,.071,.119,.066,bronze,'iron',.178*b,0,-.224*a)
  O(x+a*.293,.117,z+b*.539,.091,.046,.078,brass,'iron')
 }
 const profile=arr=>new T.LatheGeometry(arr.map(([u,v])=>new T.Vector2(u,v)),56)
 m.add(profile([[0,.196],[.66,.196],[.791,.28],[.887,.54],[.986,.688],[1,.722],[.958,.744],[.917,.701]]),x,0,z,.537,1,1.02,paint,'clay')
 m.add(profile([[.974,.711],[1.018,.742],[.987,.766],[.914,.763],[.877,.719],[.807,.55],[.69,.289],[.64,.265],[0,.265]]),x,0,z,.537,1,1.02,ivory,'clay')
 O(x,.274,z-.375,.072,.008,.072,bronze,'iron')
 for(const s of [-1,1]){
  R([x+s*.135,.085,z-1.114],[x+s*.135,.878,z-1.114],.028,bronze)
  H(x+s*.135,.905,z-1.114,.073,.011,brass,PI/2)
  for(let k=0;k<3;k++)R([x+s*.135,.904,z-1.114],[x+s*.135+.074*sin(k*2.094),.904,z-1.114+.074*cos(k*2.094)],.008,brass)
 }
 R([x-.135,.858,z-1.114],[x+.135,.858,z-1.114],.034,brass)
 C([[x,.864,z-1.114],[x,1.108,z-1.105],[x,1.158,z-.913],[x,1.081,z-.749],[x,1.031,z-.749]],.029,brass)
 const surface=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshStandardMaterial({color:0x9dccbb,transparent:true,opacity:.72,roughness:.18,metalness:.023,side:T.DoubleSide}))
 surface.rotation.x=-PI/2;g.add(surface)
 const jet=new T.Mesh(new T.CylinderGeometry(.014,.021,1,9),new T.MeshBasicMaterial({color:0xcee9d7,transparent:true,opacity:.73}))
 g.add(jet)
 const hot=vapour(T,g,x,0,z,.99)
 // Washstand, a folded towel and an aged enamel mirror frame.
 B(-1.464,.486,-2.266,.748,.813,.442,teal)
 B(-1.466,.918,-2.287,.803,.077,.524,light)
 m.pot(-1.467,.956,-2.316,.236,.137,ivory,[[0,0],[.54,.07],[1,.89],[.991,.99],[.914,.962],[.772,.568],[.31,.207],[0,.187]])
 H(-1.462,1.621,-2.027,.309,.034,brass)
 O(-1.462,1.621,-2.009,.299,.299,.029,0x9ab3a9,'iron')
 R([-1.783,.672,-2.563],[-1.131,.672,-2.563],.019,brass)
 m.sheet((u,v)=>[-1.662+.356*u,.709-v*.388,-2.574-.029*sin(21*u)-.013*sin(v*5)],23,7,ivory)
 shadow(T,g,[[x,z,1.637,2.547,.093],[-1.431,-2.304,1.16,.751,.093]])
 return t=>{
  const {water:w,filling}=life.s,Y=.268+w*.422
  const span=.67+.196*w
  surface.visible=w>.011;surface.position.set(x,Y,z)
  surface.scale.set(.537*span,1.019*span,1)
  jet.visible=filling&&w<.999;jet.scale.y=1.033-Y
  jet.position.set(x+.002*sin(t*39),Y+.5*jet.scale.y,z-.749)
  hot(t,w*.83,Y)
 }
}
function workshop(T,g,m,life){
 const {box:B,rod:R,oval:O,ring:H,curve:C,pot:P}=m
 for(const s of [-1,1])for(const v of [2.149,2.726])B(-.818+s*1.271,.314,v,.113,.518,.111,beam)
 B(-.818,.632,2.449,2.96,.119,.823,light)
 for(let i=0;i<4;i++){
  B(-1.877+i*.712,.476,2.376,.682,.202,.656,oak)
  O(-1.877+i*.712,.476,2.029,.046,.038,.047,brass,'iron')
 }
 const lamp=fixture(T,g,m,-1.868,.692,2.381,.211)
 B(-.724,.696,2.405,1.271,.013,.608,0xb08048,'linen',0,.054)
 B(-.722,.709,2.404,1.224,.016,.585,ivory,'linen',0,.054)
 const map=chart(T,g,-.725,.721,2.406,1.026,.526)
 for(const x of [-1.322,-.129])R([x,.729,2.088],[x+.025,.731,2.728],.046,0xead19c,'linen')
 P(.354,.691,2.594,.107,.158,teal,[[0,0],[.939,.024],[.97,.923],[1,.977],[.948,1],[.872,.958],[.839,.083],[0,.083]])
 for(let k=0;k<6;k++)R([.353,.748,2.594],[.352+.137*sin(2.4*k),1.031+.056*sin(k),2.578+.127*cos(2.4*k)],.012,k%2?oak:brick,'oak')
 // A ship-linked brass compass on the desk continues to point north.
 P(.264,.692,2.257,.149,.051,brass,[[0,0],[1,0],[.983,1],[0,1]],'iron')
 O(.264,.748,2.257,.139,.014,.139,0xe9d2a2,'clay')
 H(.264,.762,2.257,.141,.013,bronze,PI/2)
 for(let k=0;k<16;k++)B(.264+.114*sin(k*PI/8),.763,2.257+.114*cos(k*PI/8),.005,.004,k%4?.016:.03,beam,'iron',0,k*PI/8)
 const hand=groupAt(T,g,.264,.772,2.257,'工作桌・羅盤'),a=craft(T,hand)
 for(const s of [-1,1])a.rod([0,0,0],[0,0,.11*s],.016,s>0?blue:brick,'clay',.001)
 a.oval(0,.01,0,.02,.011,.02,brass,'iron');a.bake()
 // A tool cabinet, brass callipers, rolled plans and cloth-bound journals.
 B(-3.123,.344,.318,.32,.573,2.488,beam)
 B(-2.93,.638,.32,.693,.073,2.597,light)
 for(let i=0;i<2;i++){
  const y=.104+i*.255
  B(-2.911,y,.317,.672,.055,2.558,light)
  for(let j=0;j<17;j++){
   const z=-.795+j*.133,h=.136+.061*m.rnd()
   if((j+4*i)%11===0){
    P(-2.794,y+.0275,z,.064,h*.839,teal,[[0,0],[.91,.13],[1,.55],[.43,.698],[.417,1],[.29,1],[.16,.52]])
    continue
   }
   B(-2.766,y+h*.5+.028,z,.283,h,.119,[0x794b36,0x78542f,teal,brick,blue][(j+i*3)%5],'linen')
   for(const h1 of [.069,h-.012])B(-2.62,y+h1,z,.01,.014,.117,brass,'iron')
  }
 }
 shadow(T,g,[[-.827,2.446,3.558,1.216],[-2.938,.349,1.32,3.188]])
 return (t,dt,p,s)=>{map(s);hand.rotation.y=-s.yaw;lamp.visible=life.s.lamp}
}
export function loftGoods(T,g,m,life){
 wardrobe(T,m);linenBed(T,g,m);deskGoods(m);linens(m)
 const bath=washroom(T,g,m,life),desk=workshop(T,g,m,life)
 glow(T,g,.69,2.241,-3.584,0xffce82,.115)
 m.rod([.69,2.478,-3.584],[.69,2.296,-3.584],.023,brass)
 m.ring(.69,2.198,-3.584,.169,.013,brass,PI/2)
 return (...args)=>{bath(...args);desk(...args)}
}

function rotor(T,g,x,y,z,r,teeth){
 const group=groupAt(T,g,x,y,z,'正時輪・'+teeth)
 const m=craft(T,group,{bevel:false})
 const w=r*.089
 m.ring(0,0,0,r-w,w,bronze)
 m.ring(0,0,.045,r-w,.009,brass)
 m.rod([0,0,-.17],[0,0,.106],r*.154,iron)
 m.rod([0,0,.109],[0,0,.124],r*.112,brass)
 for(let i=0;i<teeth;i++){
  const a=i*PI*2/teeth
  m.box((r+.002)*sin(a),(r+.002)*cos(a),0,.054,.047,.077,0xc9894b,'iron',0,0,-a)
  if(i%4===0)m.rod([0,0,0],[r*.927*sin(a),r*.927*cos(a),0],r*.057,0xb67c48,'iron',r*.032)
 }
 if(teeth===24)m.rod([0,.277,0],[0,.277,.166],.052,brass)
 m.bake()
 return group
}
export function millGoods(T,g,m,life){
 const {box:B,rod:R,oval:O,ring:H,curve:C,pot:P}=m
 P(0,.068,-1.286,.815,2.274,0x396256,[[0,0],[.857,0],[.898,.027],[.891,.058],[.936,.134],[.952,.802],[.894,.876],[.781,.923],[.593,.968],[.251,1],[0,1]],'iron')
 for(const y of [.151,.391,1.353,1.972])H(0,y,-1.286,.767,.036,bronze,PI/2)
 for(let j=0;j<3;j++)for(let k=-8;k<=8;k++){
  const a=k*PI/17
  O(.77*sin(a),[.39,1.35,1.96][j],-1.286+.771*cos(a),.018,.018,.02,brass,'iron')
 }
 O(0,.821,-.497,.453,.451,.111,iron,'iron')
 H(0,.824,-.391,.384,.038,bronze)
 const furnace=glow(T,g,0,.823,-.37,0xfc7733,.325);furnace.scale.z=.147
 for(let i=-3;i<=3;i++)B(i*.085,.815,-.317,.028,.697-.026*i*i,.038,iron,'iron')
 H(0,1.728,-.456,.244,.034,brass)
 O(0,1.728,-.47,.235,.235,.063,ivory,'clay')
 for(let k=-6;k<=6;k++)B(.19*sin(k*.339),1.728+.19*cos(k*.339),-.401,.012,.034,.019,k>3?brick:beam,'iron',0,0,-k*.339)
 const needle=groupAt(T,g,0,1.728,-.381,'爐壓')
 const gauge=craft(T,needle)
 gauge.rod([0,0,0],[0,.179,.016],.023,brick,'clay',.004);gauge.bake()
 const valve=groupAt(T,g,.643,1.181,-.237,'機房・回汽閥')
 R([.643,1.181,-.792],[.643,1.181,-.11],.061,bronze)
 const disc=craft(T,valve)
 disc.ring(0,0,0,.163,.021,brick,0,0,'clay')
 for(let i=0;i<5;i++)disc.rod([0,0,0],[.164*sin(i*1.2566),.164*cos(i*1.2566),0],.014,bronze)
 disc.rod([0,.163,0],[0,.163,.077],.017,brass);disc.bake()
 const pair=[]
 for(const s of [-1,1]){
  for(let i=0;i<2;i++){
   const b=1.08+i*.201
   C([[.29*s,2.151-i*.254,-1.27],[.48*s,2.47-i*.231,-1.35],[b*s,2.473-i*.242,-1.45],[(1.744+i*.262)*s,2.34-i*.149,-1.36],[(1.86+i*.264)*s,1.48,-1.17],[(1.91+i*.262)*s,.31,-1.067]],.087-i*.017,i?bronze:0x815336,'iron',27)
  }
  B(s*1.626,.433,-.94,.921,.754,.638,0x36554d,'iron')
  B(s*1.612,1.37,-.853,.221,1.74,.264,beam,'iron')
  P(s*1.622,.056,-.244,.142,.152,iron,[[0,0],[1,0],[1,1],[.6,1],[.564,.131],[0,.13]],'iron')
  H(s*1.622,.203,-.244,.117,.026,brass,PI/2)
  for(let i=0;i<4;i++){
   const y=.37+i*.32
   R([s*2.329,y,-1.711],[s*2.329,y,1.277],.074,i%2?bronze:0x5d6156)
   for(const z of [-1.54,.072,1.106])H(s*2.329,y,z,.08,.014,brass)
  }
  // Guard rails leave headroom and a clear route back to the lower landing.
  for(const z of [.077,.723,1.459])R([1.913*s,.081,z],[1.913*s,1.063,z],.04,iron)
  for(const y of [.541,1.064])R([1.913*s,y,.018],[1.913*s,y,1.491],.034,brass)
  const wheel=rotor(T,g,s*1.622,1.28,-.423,.55,24)
  const gear=rotor(T,g,s*1.622,2.135,-.423,.275,12)
  const rod=groupAt(T,g,s*1.622,1,-.245,'偏心連桿')
  const arm=craft(T,rod);arm.box(0,-.351,0,.07,.702,.044,bronze,'iron')
  for(const y of [0,-.702])arm.ring(0,y,0,.058,.019,brass)
  arm.bake()
  const piston=groupAt(T,g,s*1.622,0,-.244,'柱塞')
  const p=craft(T,piston);p.oval(0,0,0,.081,.082,.08,iron,'iron');p.bake()
  const sleeve=new T.Mesh(new T.CylinderGeometry(.059,.059,1,12),new T.MeshStandardMaterial({color:brass,roughness:.35,metalness:.53}))
  g.add(sleeve);sleeve.position.set(s*1.622,0,-.244)
  pair.push({wheel,gear,piston,rod,s,sleeve})
 }
 const steam=vapour(T,g,.896,1.881,-.485,.633)
 C([[.577,1.448,-.74],[.848,1.546,-.552],[.903,1.86,-.485]],.035,brass)
 for(const s of [-1,1])glow(T,g,2.29*s,2.137,1.763,0xffcb82,.109)
 shadow(T,g,[[0,-1.157,2.61,2.664],[-1.677,-.611,1.39,1.78],[1.677,-.611,1.39,1.78]])
 let rotation=0
 return (t,dt,p,s)=>{
  const k=life.s.lever,rate=min(4,abs(s.v)*.147)+.70
  rotation=(rotation+dt*rate*(1-.082*k))%(2*PI)
  for(const {wheel,gear,piston,rod,s,sleeve} of pair){
   const a=rotation*s
   wheel.rotation.z=a;gear.rotation.z=-2*a+PI/12
   const dx=-.277*sin(a),pinY=1.28+.277*cos(a)
   rod.position.set(wheel.position.x+dx,pinY,-.245)
   rod.rotation.z=-Math.asin(dx/.702)
   piston.position.y=pinY-sqrt(.702**2-dx*dx)
   sleeve.scale.y=piston.position.y-.133;sleeve.position.y=.133+sleeve.scale.y*.5
  }
  valve.rotation.z=k*3.69;needle.rotation.z=.29-rate*.36+k*.96+.047*sin(t*3)
  furnace.material.color.setRGB(1.21-.18*k,.219+.036*sin(t*8.6),.016)
  steam(t,life.s.relief+.17*k)
 }
}
function cooking(T,g,m,life){
 const {box:B,rod:R,oval:O,ring:H,curve:C,pot:P}=m
 const {x,z,top:y}=stove
 B(x,worktop+.026,z,.576,.052,.613,iron,'iron')
 for(const k of [.149,.198,.228])H(x,worktop+.072,z,k,.020,bronze,PI/2)
 const flame=glow(T,g,x,y-.011,z,0xfe6f17,.226);flame.scale.y=.071
 P(x,y,z,.254,.057,0x272524,[[0,0],[.77,0],[.92,.31],[1,.918],[.996,1],[.964,1],[.85,.337],[0,.26]],'iron')
 H(x,y+.055,z,.25,.004,bronze,PI/2)
 R([x-.221,y+.028,z-.073],[x-.393,y+.092,z-.136],.026,iron)
 R([x-.36,y+.081,z-.124],[x-.525,y+.131,z-.182],.035,beam,'oak')
 H(x-.55,y+.131,z-.19,.032,.007,iron,PI/2)
 const plate=groupAt(T,g,x,y+.016,z,'早餐・煎蛋與番茄')
 const servings=[skillet52(T,plate,-1),skillet52(T,plate,1)]
 const tray=groupAt(T,g,0,0,0,'手托的搪瓷碟')
 const dish=craft(T,tray)
 dish.pot(0,-.039,0,.247,.048,ivory,[[0,0],[.63,0],[.98,.703],[1,1],[.892,.937],[.703,.33],[0,.259]])
 dish.ring(0,.011,0,.24,.009,blue,PI/2,0,'clay')
 dish.bake()
 // The selected traveller positions the real plate after the cabin has
 // resolved its final camera. Leave the pan and the table in room space.
 const order=g.userData.breakfast77={tray,plate,scale:place52.scale,foot:place52.base,carry:false,reach:0}
 const feed=toolFrame89(T,g,'fire')
 const hand=groupAt(T,g,0,0,0,'添柴')
 const fire=craft(T,hand,{bevel:false})
 fire.rod([.225,-.043,.209],[-.067,-.012,-.302],.038,0x5a311c,'oak',.033)
 fire.rod([.054,-.028,-.087],[-.078,.017,-.11],.021,oak,'oak',.014)
 fire.bake()
 const steam=vapour(T,g,x,y+.10,z,.64)
 const warm=vapour(T,g,place52.x,.991,place52.z,.491)
 // Only the brief firewood action uses a view-space prop.
 const view=new T.Quaternion(),local=new T.Vector3()
 function held(o,d,a,r,b){
  local.set(a,r,-d).multiplyScalar(.351).applyQuaternion(view)
  o.position.copy(local).add(b)
  o.quaternion.copy(view)
 }
 return function(t,dt,p,s,camera,az,pitch){
  const q=life.s
  const carry=q.meal==='carry',served=q.meal==='served'||(q.dish&&q.seat==='table'&&q.meal==='idle'),simmer=q.meal==='simmer',ready=q.meal==='ready'
  plate.visible=simmer||ready||carry||served
  if(plate.visible)for(let i=0;i<2;i++)serving52(servings[i],i?1:-1,q)
  order.carry=carry;order.reach=q.reach
  tray.visible=served
  if(carry)plate.visible=false
  flame.visible=simmer;hand.visible=q.flash>0&&!life.still&&!carry&&p.level===0&&cos(az-Math.atan2(hearth.x-p.x,hearth.z-p.z))>.26
  steam(t,simmer?.91*q.cook:ready?.314:0)
  warm(t,served?.52*(q.dish?q.eat:1):0)
  feed(hand,false)
  if(hand.visible){
   view.setFromEuler(new T.Euler(-pitch,az+PI,0,'YXZ'))
   local.set(p.x,p.y+1.61+(life.still?0:.014*sin(p.bob)),p.z)
   const anchor=local.clone()
   const u=sin(PI*q.flash)
   held(hand,.72+.38*u,.22-.09*u,-.46+.17*u,anchor)
   hand.scale.setScalar(.34);hand.rotateX(-.166)
   feed(hand,true)
   g.userData.fire89.prop=hand
  }
  if(served){
   tray.position.set(place52.x,place52.y+q.reach*.019,place52.z)
   tray.rotation.set(0,0,0);tray.scale.setScalar(place52.scale)
   plate.position.copy(tray.position);plate.quaternion.copy(tray.quaternion);plate.scale.copy(tray.scale)
   plate.translateY(place52.base*plate.scale.y)
  }else if(!carry){
   plate.position.set(x,y+.016+.00065*sin(21*t)*(simmer?1:0),z)
   plate.rotation.set(0,0,0);plate.scale.set(1,simmer?.37+.63*q.cook:1,1)
  }
 }
}
export function household(T,g,life,daylight){
 const comfort=comfort52(T,g)
 const m=craft(T,g,{daylight}),glass=spyglass(T,g,m,life),cook=cooking(T,g,m,life),chime=deckPlants(T,g,m)
 stairMarks(m)
 // A knife, chopping board, spice jars, hanging kitchen cloth and breakfast pan.
 const y=worktop
 m.box(2.916,y+.0205,-5.751,.491,.041,.325,light)
 m.box(2.935,y+.052,-5.745,.241,.022,.053,0xc2b49f,'iron',0,.27)
 m.rod([2.828,y+.059,-5.721],[2.702,y+.059,-5.689],.018,beam,'oak')
 m.rod([2.58,.499,-6.587],[2.58,.499,-6.072],.016,brass)
 for(const z of [-6.587,-6.072])m.rod([2.58,.499,z],[2.679,.499,z],.013,brass)
 const fold=(u,v)=>[2.556-.017*sin(18*u)-.016*v,.517-v*.369,-6.54+.419*u]
 m.sheet(fold,22,12,0xd8caa3)
 m.sheet((u,v)=>[2.58+.025*cos(PI*v),.498+.021*sin(PI*v),-6.54+.419*u],22,8,0xd8caa3)
 for(const j of [0,1])m.sheet((u,v)=>{const p=fold(u,.812+j*.057+.022*v);p[0]-=.003;return p},22,1,brick)
 for(const s of [-1,1]){
  const X=table.x,Z=table.z+s*.958
  m.sheet((u,v)=>[X+.376*(u-.5),.891-.37*v+.02*sin(7*u)*v,Z+s*(.028+.012*sin(29*u)+.019*v)],29,6,0x8e3430)
  for(let j=0;j<15;j++)m.rod([X-.164+j*.024,.527,Z+s*.042],[X-.176+j*.024,.483,Z+s*.069],.005,0xc7966d,'linen')
 }
 m.bake()
 return (t,dt,p,s,...args)=>{cook(t,dt,p,s,...args);chime(t,s.v);glass(t,p,s,...args);comfort(p,life.s,life.still)}
}

// Household fittings deliberately leave the walking envelope empty. Nothing
// projects farther than the posts already present beside the passage.
function stairMarks(m){
 const {box:B,rod:R,ring:H,oval:O}=m
 for(const s of [-1,1]){
  const x=s*1.874,y=1.643,z=-2.286
  B(x,y,z,1.236,.565,.061,beam)
  B(x,y,z-.037,1.143,.478,.025,0x223f3f)
  for(const v of [-1,1])for(const k of [-1,1])O(x+.518*v,y+.195*k,z-.059,.015,.015,.006,brass,'iron')
  // A hand-cut bed or gear, then the actual direction and slope.
  const X=x-s*.234,Z=z-.067
  if(s>0){
   B(X,y-.062,Z,.392,.073,.029,cream)
   B(X-.19,y-.038,Z,.032,.213,.029,brass,'iron')
   B(X+.188,y-.089,Z,.028,.111,.029,brass,'iron')
   O(X-.11,y+.001,Z,.071,.032,.016,ivory,'linen')
   O(X+.063,y+.013,Z,.109,.043,.017,0xe9a85f,'linen')
   O(X+.119,y+.136,Z,.061,.061,.016,cream,'clay')
   O(X+.091,y+.155,Z-.018,.062,.062,.016,0x223f3f,'clay')
  }else{
   H(X,y,Z,.113,.029,brass)
   for(let i=0;i<8;i++)B(X+.151*sin(i*PI/4),y+.151*cos(i*PI/4),Z,.047,.068,.034,brass,'iron',0,0,-i*PI/4)
   for(let i=0;i<3;i++)B(X,y,Z,.029,.199,.019,brass,'iron',0,0,i*PI/3)
  }
  const mark=(a,b,c,d)=>R([x+s*a,y+s*b,Z],[x+s*c,y+s*d,Z],.017,cream,'clay')
  mark(.061,-.127,.434,.131);mark(.434,.131,.417,.014);mark(.434,.131,.307,.152)
 }
}
function deskGoods(m){
 const {box:B,rod:R,pot:P,oval:O,curve:C,ring:H}=m
 // A hand-thrown pot and coriander growing towards the side window.
 P(-2.876,.675,.988,.184,.281,0xbe6542,[[0,0],[.69,0],[.951,.79],[1,.82],[1,.979],[.868,1],[.847,.78],[0,.77]])
 O(-2.876,.921,.988,.154,.027,.158,0x583623,'lime')
 for(let j=0;j<18;j++){
  const a=j*2.398,len=.219+m.rnd()*.241,r=.112+m.rnd()*.121
  const p=[-2.876+sin(a)*r,.915+len,.986+cos(a)*r]
  C([[-2.876,.911,.986],[-2.876+sin(a)*.066,.912+len*.58,.986+cos(a)*.061],p],.005,sage,'linen',7)
  for(const s of [-1,1])O(p[0]+.042*s,p[1],p[2]+.024,.068,.015,.043,j%2?0x65914c:0x426d41,'linen',-.17,.61*sin(a),s*.456)
 }
 for(let i=0;i<3;i++){
  const x=-2.867,z=.102-i*.31
  B(x,.718+i*.0285,z,.477,.086+i*.057,.271,[brick,paint,0x68462d][i],'linen',0,.091*(i-1))
  B(x+.228,.72+i*.0285,z,.013,.052+i*.057,.226,ivory,'linen',0,.091*(i-1))
 }
 for(const y of [.73])for(let i=0;i<2;i++){
  const z=-.765+.126*i
  R([-3.076,y,z],[-2.609,y,z],.055,cream,'linen')
  H(-2.788,y,z,.057,.008,brick,0,PI/2,'linen')
 }
 // Calipers and a lidded copper inkwell rest beside the real moving chart.
 for(const s of [-1,1])R([-1.61,.701,2.161],[-1.683+.062*s,.701,2.404],.009,brass)
 O(-1.611,.71,2.161,.029,.009,.029,iron,'iron')
 P(-1.617,.692,2.649,.071,.097,blue,[[0,0],[1,0],[.937,.58],[.732,.76],[.593,.887],[.643,1],[0,1]])
 H(-1.617,.777,2.649,.045,.009,brass,PI/2)
 R([-1.618,.771,2.641],[-1.471,1.195,2.731],.005,cream,'linen')
 for(let i=0;i<11;i++){
  const t=i/10
  O(-1.567+.089*t,.939+.218*t,2.678+.048*t,.054*sin(.15+PI*t*.88),.026,.008,0xe8d6a7,'linen',.14,0,.046+t*.387)
 }
}
function linens(m){
 const {box:B,rod:R,oval:O,ring:H,sheet:S,pot:P,curve:C}=m
 // One botanical study in a pegged frame on the blank wall beside the pillow.
 const X=-3.331,Y=1.716,Z=-6.785
 B(X,Y,Z,.072,.961,.776,beam)
 B(X+.041,Y,Z,.026,.873,.682,light)
 B(X+.059,Y,Z,.015,.829,.635,0xecd7ab,'linen')
 for(let j=0;j<3;j++){
  const u=j-1
  const p=t=>[X+.071,Y-.283+.555*t*(1-.19*abs(u)),Z+.021+u*.183*t+.025*sin(4*t)]
  C([p(0),p(.4),p(1)],.004,0x554b2a,'linen',9)
  for(let k=0;k<7;k++){
   const [x,y,z]=p(.19+.119*k),s=k%2?-1:1
   O(x+.007,y+.03,z+.031*s,.005,.058,.021,[0x476549,0x617c4e,0x9d703b][j],'linen',s*.73,0,0)
  }
 }
 for(let k=0;k<3;k++)B(X+.073,Y-.347+.023*k,Z-.116,.008,.004,.154-.023*k,0x755133,'linen')
 // Frayed rug, runners and towel hooks away from the footpath.
 for(const [w,d,h,c] of [[1.301,2.03,.067,0x533125],[1.23,1.97,.073,0xeeae74],[1.131,1.872,.079,0x913f32]])B(.302,h,-6.92,w,.006,d,c,'linen')
 for(const s of [-1,1]){
  for(let k=0;k<25;k++)R([-.244+k*.046,.073,-6.92+s*1.012],[-.248+k*.046,.065,-6.92+s*(1.066+.031*m.rnd())],.005,cream,'linen')
  for(let k=0;k<6;k++)B(.302+s*.356,.083,-7.633+.283*k,.052,.004,.132,0xe4b066,'linen',0,.731*s)
 }
 for(let k=0;k<6;k++)B(.304,.084,-7.634+.283*k,.128,.005,.128,k%2?0xb58354:0xd7a57a,'linen',0,PI*.25)
 R([-2.143,1.622,-4.952],[-1.124,1.622,-4.952],.024,brass)
 for(const x of [-2.143,-1.124])R([x,1.622,-4.952],[x,1.622,-5.082],.024,brass)
 for(let i=0;i<2;i++){
  const drape=(u,v)=>[-2.061+i*.424+.387*u,1.661-.756*v+.049*i-.024*sin(PI*u),-4.902+.025*sin(18*u+v*.826)+.024*sin(5*v)]
  S(drape,21,12,i===0?0x87a698:ivory)
  for(let j=0;j<2;j++)S((u,v)=>{const p=drape(u,.83+.07*j+.023*v);p[2]+=.004;return p},21,1,i===0?ivory:0x9e5338)
 }
 B(-3.179,1.266,-3.276,.323,.06,1.638,oak)
 for(const z of [-3.939,-2.636])B(-3.183,1.139,z,.065,.282,.042,brass,'iron',0,0,-.777)
 for(let k=0;k<4;k++){
  const z=-3.813+k*.281,r=.069+.029*m.rnd()
  P(-3.169,1.301,z,r,r*(2.106+m.rnd()),[teal,ivory,blue,brick][k],[[0,0],[.862,.02],[1,.416],[.897,.719],[.498,.831],[.447,.928],[.509,1],[0,1]])
  H(-3.169,1.372,z,r,.009,brass,PI/2)
 }
 O(-3.203,1.327,-2.688,.105,.037,.142,ivory,'clay')
 O(-3.204,1.38,-2.687,.066,.029,.094,sage,'clay')
}
function deckPlants(T,g,m){
 const {box:B,rod:R,ring:H,curve:C,pot:P,oval:O}=m
 for(let i=0;i<2;i++){
  const s=i?1:-1,x=planterPin,z=landing52.z+s*1.002
  P(x,.588,z,.18,.273,0xad6243,[[0,0],[.72,0],[.981,.79],[1,.836],[.99,.97],[.886,1],[.838,.784],[0,.773]])
  H(x,.783,z,.179,.024,iron,PI/2)
  for(const k of [-1,1]){
   C([[x,.787,z+.144*k],[x-.113,1.001,z+.134*k],[x-.225,.994,z+.134*k],[x-.228,.81,z+.134*k]],.014,iron)
  }
  O(x,.834,z,.145,.032,.155,0x442719,'lime')
  for(let k=0;k<14;k++){
   const a=k*2.4,r=.227*m.rnd(),p=[x+r*cos(a),.889+.241*m.rnd(),z+r*sin(a)]
   R([x,.836,z],p,.006,sage,'linen')
   O(p[0],p[1]-.043,p[2],.063,.022,.036,0x4b7d3e,'linen',cos(a),0,sin(a))
   if(k%3===0)for(let j=0;j<5;j++)O(p[0]+.022*cos(j*1.257),p[1],p[2]+.022*sin(j*1.257),.018,.009,.016,i?ivory:0xc45833,'linen')
  }
 }
 const hook=3.65+(cablePin-3.65)*(2.49-1.905)/(2.49-.167)
 const chime=groupAt(T,g,hook+.27,1.978,-5.944,'陽台・風鈴')
 // Ring suspended from a cable stay rather than the sky.
 R([hook,1.905,-5.934],[hook+.27,1.978,-5.944],.019,bronze)
 const f=craft(T,chime)
 f.rod([0,0,0],[0,-.206,0],.007,brass)
 f.pot(0,-.327,0,.077,.12,0x427c79,[[1,0],[.987,.427],[.692,.828],[.226,1],[0,1]])
 f.ring(0,-.326,0,.077,.007,brass,PI/2)
 f.oval(0,-.333,0,.016,.022,.016,brass,'iron')
 f.rod([0,-.331,0],[0,-.394,0],.003,cream,'linen')
 f.sheet((u,v)=>[(u-.5)*.066,-.39-.181*v,.012*sin(v*5)],3,7,brick)
 f.bake()
 return (t,v)=>{const strength=.058+min(.509,abs(v)*.033);chime.rotation.x=.26*strength*sin(t*3.61)+strength;chime.rotation.z=.41*strength*sin(t*4.24)}
}
