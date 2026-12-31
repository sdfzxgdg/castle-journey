// The two spring gardens on the supplied hall plan feed new wooden tubs.
// The original river guest is a barbeller with a translucent dorsal sail.
// Pairs of mandarin ducks paddle in the western tub.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,shade} from '../sculpt.mjs.js'
import {profile,sweep,groom,soft} from '../art/anatomy.mjs.js'
import {finishSurface} from '../art/weathering.mjs.js'
import {haloes} from '../art/lamplight.mjs.js'
const {sin,cos,min,max,abs,PI,hypot,atan2}=Math
const ink=0x30262b,cream=0xffe2a6,teal=0x286469,ochre=0xf0a847,brass=0xcc9459,moss=0x496735
const eye=0x161923,plum=0x712e37
const Z=-5.822,Y=1.08
const mat=(lit=0x241711)=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:lit})
const joint=(g,name,x=0,y=0,z=0)=>{
 const o=new T.Group();o.name=name;o.position.set(x,y,z);g.add(o);return o
}
function water(root,dirty){
 const geo=new T.CircleGeometry(1.68,91)
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{age:{value:0},mud:{value:dirty?1:0},leaf92:{value:0},citrus92:{value:0},tide92:{value:0}},
  vertexShader:`varying vec2 delta;void main(){delta=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 delta;uniform float age,mud,leaf92,citrus92,tide92;
   void main(){
    float r=length(delta);
    float a=sin(delta.x*11.1+age*1.91)+cos(delta.y*18.12-age*2.135);
    float spout=distance(delta,vec2(.016,1.003));
    float rim=.61*sin(r*18.-age*2.42+a*.56)+.56*sin(spout*36.-age*6.72+a*.28)/(1.+spout*3.8);
    float wave=sin(delta.y*32.+a*1.86+age*1.75)+rim;
    vec2 surface92=delta+vec2(rim*.035+.014*a,.043*wave);
    float gleam=exp(-abs(abs(surface92.x)-.938)*11.-abs(surface92.y-.828)*2.);
    float edge92=smoothstep(1.418,1.68,r);
    vec3 warm=vec3(.89,.511,.169);
    vec3 col=mix(vec3(.071,.294,.302),vec3(.152,.073,.042),mud);
    col=mix(col,vec3(.085,.315,.129),leaf92*(1.-mud));
    col=mix(col,vec3(.532,.238,.059),citrus92*(1.-mud));
    col*=1.-.52*edge92;
    col+=vec3(.473,.207,.069)*gleam;
    col+=vec3(.072,.089,.102)*smoothstep(1.81,2.,wave+.12*a)*tide92;
    col+=.117*vec3(.352,.535,.42)*rim*(1.-.64*mud);
    col+=warm*(.156+.282*smoothstep(1.18,1.93,wave))*(.521+.459*sin(delta.x*4.31+a*.49));
    col+=vec3(.23,.286,.278)*smoothstep(.952,1.,sin((r+.004*a)*67.-age*3.22))*smoothstep(1.3,1.6,r);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const surface=new T.Mesh(geo,m)
 surface.rotation.x=-PI/2;surface.position.y=Y;root.add(surface)
 return (t,mud,state)=>{
  const u=m.uniforms
  u.age.value=t;u.mud.value=mud
  if(!dirty||!state)return
  u.leaf92.value=state.scent===1?state.blend:0
  u.citrus92.value=state.scent===2?state.blend:0
  u.tide92.value=Math.max(0,(state.temperature-31)/12)
 }
}
function tub(g,left,halos){
 const b=batch(),pipe=batch(),glow=batch(),r=random(left?462:816)
 for(let i=0;i<52;i++){
  const a=tau*i/52,v=a+tau/52-.003
  const p=(a,y,w)=>[sin(a)*w,y,cos(a)*w]
  const c=[0xb87541,0xcc8447,0xa46235,0xc98951][i%4]
  b.quad(p(a,.578,1.73),p(v,.578,1.73),p(v,1.189,1.819),p(a,1.189,1.819),c)
  b.quad(p(a,.841,1.603),p(v,.841,1.603),p(v,1.189,1.664),p(a,1.189,1.664),c,.71)
  b.quad(p(a,1.186,1.664),p(v,1.186,1.664),p(v,1.186,1.819),p(a,1.186,1.819),c,1.25)
  for(const u of [.72,1.023]){
   const w=u*.131+1.669
   pipe.beam(p(a,u,w),p(v,u,w),.05,0x64432e,6)
   if(i%4===0)pipe.ell(...p(a,u,w+.041),.045,.047,.047,brass,9,5)
  }
 }
 for(const s of [-1,1]){
  b.beam([s*1.895,.568,-1.587],[s*1.895,3.454,-1.587],.081,0x804028,8)
  const x=s*1.47
  glow.ell(x,2.649,-1.51,.254,.464,.263,0xffbb64,14,9)
  for(let k of [-1,1])pipe.beam([x,2.649+k*.39,-1.51],[x,2.649+k*.495,-1.51],.171,ink,10)
  for(let j=-4;j<=4;j++){
   const w=.265*Math.sqrt(1-(j*.161)**2)
   pipe.beam([x,2.642+j*.084,-1.51],[x,2.664+j*.084,-1.51],w,plum,12)
  }
  b.beam([x,3.11,-1.51],[x,3.582,-1.51],.031,ink,7)
  halos.push([g.position.x+x,2.649,Z-1.51,2.781,2.781,0xff9641])
 }
 b.box(0,3.583,-1.586,4.408,.164,.362,0x833221)
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.454
  b.box(x,3.019,-1.68,.443,.994,.041,left?0x27606a:0xa13428)
  for(let j=0;j<4;j++)b.ell(x+(r()-.5)*.3,2.77+r()*.523,-1.645,.032,.058,.013,cream,7,4)
 }
 const spout=joint(g,'水閘手輪',1.243,1.468,1.242),wheel=batch()
 for(let i=0;i<21;i++){
  const q=k=>[.256*cos(k*tau/21),.256*sin(k*tau/21),.056]
  wheel.beam(q(i),q(i+1),.027,brass,6)
  if(i%3===0)wheel.beam([0,0,0],q(i),.014,0x784836,7)
 }
 wheel.beam([0,0,-.094],[0,0,.168],.056,0x6b3a2a,7)
 wheel.attach(spout,mat(),'回水閥')
 pipe.beam([1.243,.576,1.242],[1.243,1.47,1.242],.072,teal,8)
 const stream=batch(),falls=joint(g,'清泉',0,1.959,-1.31)
 pipe.beam([0,.592,-1.854],[0,1.96,-1.854],.146,teal,10)
 pipe.beam([0,1.96,-1.854],[0,1.96,-1.298],.149,teal,10)
 for(let i=0;i<7;i++){
  const x=(r()-.5)*.169
  sweep(stream,[[x,0,0],[x,-.137,.17],[x,-.357,.246],[x+.048,-.948,.289]],
   [.043,.037,.027,.061],0xa7ded4,6,9)
 }
 stream.attach(falls,new T.MeshBasicMaterial({transparent:true,vertexColors:true,opacity:.438,depthWrite:false,side:T.DoubleSide}),'細瀑')
 b.attach(g,finishSurface(mat(),'bark'),'木桶、暖簾與承燈架')
 pipe.attach(g,mat(),'回水配管與箍帶')
 glow.attach(g,new T.MeshBasicMaterial({vertexColors:true}),'紙籠燈')
 const tick=water(g,!left)
 return (t,f,state)=>{
  spout.rotation.z=left?.13:f*7.293
  falls.scale.x=(.82+.12*sin(t*7.12))*(left?.912:.24+f*1.23)
  falls.scale.z=1+.03*cos(t*11.12)
  tick(t,left?0:1-f,state)
 }
}
function whistler(g,i){
 const male=i%2===0,root=joint(g,'水邊浴客・鴛鴦'),head=joint(root,'轉頭',0,.187,.194)
 const eyes=joint(head,'眼瞼',0,.083,.077),wings=[]
 const body=batch(),face=batch(),irises=batch(),feathers=groom(181+i)
 const dark=male?0x1f4143:0x695241,rose=male?0x9e4330:0x99714b
 body.ell(0,.067,-.021,.192,.143,.31,dark,23,13)
 body.ell(0,.013,.132,.189,.118,.204,0xecc588,19,13)
 profile(face,[[-.121,.055,.074,-.021],[-.038,.092,.083,-.016],[.036,.141,.152,-.031],
  [.097,.144,.137,-.022],[.162,.102,.118,-.026],[.197,.015,.035,-.034]],dark,21)
 face.ell(0,.044,.164,.09,.036,.118,male?0xdc5d32:0xb78550,16,8)
 face.ell(0,.023,.172,.084,.019,.108,0x965032,16,7)
 for(const s of [-1,1]){
  face.ell(s*.034,.075,.166,.006,.004,.016,ink,7,4)
  face.ell(.107*s,.082,.043,.038,.035,.037,cream,11,7)
  irises.ell(.125*s,.001,-.027,.019,.022,.019,eye,11,8)
  irises.ell(.131*s,.01,-.015,.005,.006,.005,0xfff6bb,7,5)
  sweep(face,[[.095*s,.092,.082],[s*.135,.12,-.021],[s*.099,.125,-.131],[s*.074,.119,-.186]],[.01,.021,.014,.001],cream,7)
  for(let j=0;j<11;j++){
   const u=j/11
   feathers.tuft([.12*s,.063-u*.044,.078-.112*u],[.166*s,.043-.112*u,-.178-.069*u],
    [s,.13,-.071],.038,.011,j%3?rose:ochre,5,.015)
  }
  const w=joint(root,'撲翼',s*.129,.119,.089),wing=batch()
  wing.ell(s*.05,.016,-.083,.057,.092,.183,rose,16,8)
  for(let j=0;j<8;j++){
   const f=j/8
   sweep(wing,[[.044*s,.103*f,-.06],[.079*s,.011+.1*f,-.184],[.099*s,.086*f,-.331+.074*f]],
    [.031,.034,.005],j%3?dark:cream,6,6)
  }
  if(male)sweep(wing,[[.049*s,.036,-.14],[.096*s,.161,-.287],[.074*s,.291,-.389]],
   [.043,.082,.008],0xdf7840,8,9,.451,[1,0,0])
  wing.attach(w,mat(),'層疊翼羽');wings.push({w,s})
 }
 body.attach(root,mat(),'浮水胸腹');face.attach(head,mat(),'額帶、耳羽與喙')
 feathers.model(head,'蓬鬆頰羽');irises.attach(eyes,mat(),'瞳孔和倒影')
 const ripple=new T.Mesh(new T.RingGeometry(.32,.33,27),new T.MeshBasicMaterial({color:0xe6edcc,transparent:true,depthWrite:false,opacity:.31,side:T.DoubleSide}))
 ripple.rotation.x=-PI/2;g.add(ripple)
 return (t,f,p)=>{
  const a=i*tau/4+t*.292+.215*sin(t*.86+i),r=.891+.12*sin(t*.746+i)
  root.position.set(r*sin(a),Y+.037+.034*sin(t*3.1+i),r*cos(a))
  const wave=soft(.02,.293,f)*soft(1.382,.816,f)
  const yaw=a+PI/2,delta=atan2(p.x-WX-root.position.x,p.z-Z-root.position.z)-yaw
  const gaze=soft(8,3,hypot(p.x-WX,p.z-Z))*(.34+.66*wave)
  root.rotation.set(.072*sin(t*2.1+i),yaw,cos(t*2.6+i)*.018)
  head.rotation.set(.062+.13*sin(i*3.25+t*2.06),.394*sin(t*1.73+i)+gaze*atan2(sin(delta),cos(delta))*.569,0)
  for(const {s,w} of wings)w.rotation.z=s*wave*(.448+.371*sin(t*15.526))
  const blink=soft(.978,.996,sin(1.39*t+i*4.113));eyes.scale.y=1-blink*.939
  ripple.position.set(root.position.x,Y+.008,root.position.z)
  ripple.scale.setScalar(1+.318*((t*.72+i*.21)%1))
 }
}
const WX=-5.487
const EX=13.487
// A slate-blue river guest turns to the spring and lifts as the silt clears.
// All patches stay attached to the fish through the same moving head space.
function barbel(g){
 const root=joint(g,'河道清淤的訪客'),head=joint(root,'抬頭',0,.155,.257),body=batch(),face=batch(),fins=[],feelers=[]
 const eggshell=0xffdda1,scale=0x4c887e,back=0x315164,coral=0xda7442
 const clear={value:0}
 const skin=()=>{
  const m=mat()
  m.customProgramCacheKey=()=> 'mud-dissolve-52'
  m.onBeforeCompile=s=>{
   s.uniforms.springClear=clear
   s.vertexShader='varying vec3 mudCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmudCoord=position;')
   s.fragmentShader='uniform float springClear;varying vec3 mudCoord;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 v=mudCoord;
    float b=.49+.17*sin(7.*v.x+3.*sin(5.*v.y+8.*v.z))+.09*sin(21.*v.y+8.*sin(v.x*9.))+.035*sin(39.*v.z-82.*v.x);
    float c=smoothstep(b-.17,b+.17,springClear+.26*v.y);
    diffuseColor.rgb=mix(vec3(.105,.049,.019)*(.52+b),diffuseColor.rgb,c);
   `)
  }
  return m
 }
 sweep(body,[[0,-.12,.56],[0,.101,.16],[0,.22,-.194],[0,.15,-.71],[0,.186,-1.105]],
 [ .19,.467,.411,.27,.056],t=>t<.6?scale:back,24,22,1.21,[0,1,0])
 profile(face,[[-.47,.035,.025,.14],[-.327,.38,.361,.14],[-.107,.505,.49,.079],[.098,.548,.492,.077],
 [.271,.459,.384,.01],[.362,.283,.34,-.054],[.424,.102,.121,-.11],[.44,.01,.01,-.1]],
 (x,y,z)=>y<-.106||z>.463?eggshell:y<.287?scale:back,38)
 for(let j=0;j<7;j++){
  const u=j/7
  sweep(body,[[0,.443-.231*u,.116-u*.979],[0,.727-.199*u,-.23-u*.82],[0,.897-.482*u,-.421-u*.82]],
   [.048,.106,.016],j%3===0?ochre:coral,8,7,.205,[1,0,0])
 }
 const eyes=joint(head,'眼皮',0,.121,.406),lenses=batch()
 for(let s of [-1,1]){
  const fin=joint(root,'前鰭',s*.364,.077,-.164),web=batch()
  for(let j=0;j<7;j++){
   const w=j/6
   sweep(web,[[0,0,0],[s*.231,.127-.149*w,.063-.36*w],[s*(.473-.199*w),.212-.223*w,.126-.712*w]],
    [.049,.09,.012],j===0?ochre:coral,8,7,.31,[1,0,0])
  }
  web.attach(fin,skin(),'橙紅扇鰭');fins.push({s,fin})
  for(let i=0;i<3;i++){
   const z=.228-i*.113
   sweep(face,[[s*.344,.238,z],[s*.469,.152,z-.015],[s*.469,-.085,z-.059],[s*.329,-.229,z-.106]],
    [.026,.058,.048,.011],i===2?back:0x96be94,7,10,.58)
  }
  face.ell(s*.417,.121,.394,.116,.118,.108,ochre,18,11)
  lenses.ell(s*.427,0,.036,.079,.093,.075,eye,17,9)
  lenses.ell(s*.43,.042,.093,.029,.027,.021,0xfff8cb,9,6)
  face.ell(s*.087,.049,.556,.017,.021,.022,ink,8,5)
  const tendon=joint(head,'鬚',s*.199,-.109,.568),v=batch()
  sweep(v,[[0,0,0],[s*.139,.061,.095],[s*.426,-.011,.078],[s*.647,-.09,-.074],[s*.764,.042,-.181]],
   [.023,.019,.016,.011,.002],cream,9,22)
  v.attach(tendon,mat(),'銀絲');feelers.push({s,tendon})
 }
 for(const y of [-.1,-.147]){
  sweep(face,[[-.241,y+.055,.471],[-.192,y,.538],[0,y-.01,.603],[.192,y,.538],[.241,y+.055,.471]],
   [.014,.037,.049,.037,.014],y===-.1?coral:0xeea85c,9,18,.8)
 }
 lenses.attach(eyes,mat(),'映燈');face.attach(head,skin(),'吻與鰓');body.attach(root,skin(),'濕鱗與背帆')
 const leaf=joint(g,'漂葉'),leaves=batch(),r=random(542)
 for(let i=0;i<17;i++){
  const a=i*tau/17,h=1.142+r()*.406
  leaves.ell(h*cos(a),.006,h*sin(a),.061+r()*.108,.015,.042+r()*.057,i%3?0x99602f:moss,9,5)
 }
 leaves.attach(leaf,mat(),'沖散的腐葉')
 return (t,f,p)=>{
  const near=soft(8,3,hypot(p.x-EX,p.z-Z))
  const y=Y-.219+.497*f+.019*sin(t*1.148)
  clear.value=f
  root.position.set(.214*sin(.711*t),y+.036*sin(t*3.38),.133*sin(.631*t))
  root.rotation.set(.126-.164*f+.054*f*cos(t*.991),.17*sin(t*.89)+near*.33*atan2(p.x-EX,p.z-Z),.033*sin(t*1.49))
  head.rotation.set(.21*(1-f)-.176*f+.051*cos(t*2.55),.22*sin(t*1.372)+near*.32*atan2(p.x-EX,p.z-Z),.056*cos(t*1.77))
  eyes.scale.y=1-.935*soft(.972,.997,sin(t*1.873))
  for(let {s,fin} of fins)fin.rotation.z=s*(.25+.225*sin(t*3.41)+f*.14)
  for(let {s,tendon} of feelers)tendon.rotation.z=s*(.127*sin(t*2.62)+.25*f-.23)
  leaf.rotation.y=t*.139+f*1.548;leaf.position.y=Y+.009-.124*soft(.782,1,f)
 }
}
function springFrog(g,side){
 const body=joint(g,'木桶邊的雨蛙'),b=batch(),v=batch(),breath=joint(body,'鳴囊',0,.067,.085),hips=[]
 b.ell(0,.083,-.044,.112,.081,.165,0x547637,20,10)
 b.ell(0,.114,.047,.138,.074,.107,0x8fa43e,21,11)
 b.ell(0,.085,.063,.134,.046,.101,0xffd681,17,8)
 v.ell(0,0,.028,.074,.047,.049,0xffdc9e,13,7)
 sweep(b,[[-.119,.097,.089],[-.072,.082,.143],[0,.08,.162],[.072,.082,.143],[.119,.097,.089]],
  [.003,.004,.005,.004,.003],ink,6,9)
 for(const s of [-1,1]){
  b.ell(.081*s,.166,.082,.041,.056,.042,moss,13,9)
  b.ell(.081*s,.177,.096,.036,.035,.037,0xd9a442,13,9)
  b.ell(.081*s,.177,.122,.032,.011,.019,eye,10,7)
  b.ell(.079*s,.183,.137,.007,.007,.007,0xffebaf,8,5)
  sweep(b,[[s*.069,.083,.058],[s*.116,.053,.02],[s*.099,.01,.105]],[.027,.021,.014],0x809345,8,6)
  for(let k=-1;k<=1;k++)sweep(b,[[s*.099,.01,.105],[s*.099+.012*k,.008,.137],[s*.088+.022*k,.013,.163]],
   [.008,.005,.007],0xd2a14e,6,4)
  const o=joint(body,'彈跳後足',s*.077,.067,-.094),h=batch()
  sweep(h,[[0,0,0],[s*.055,-.026,.076],[s*.086,-.049,-.052],[s*.094,-.056,.013]],
   [.044,.048,.021,.008],moss,8,7)
  h.attach(o,mat(),'折膝');hips.push(o)
 }
 b.attach(body,mat(),'橄欖背、金眼與趾蹼');v.attach(breath,mat(),'鳴囊')
 let u=0,last=0
 return (t,p)=>{
  const x=g.position.x,z=g.position.z
  const close=hypot(p.x-x,p.z-z)<4.323,dt=min(.082,t-last)
  last=t
  u=min(1,max(0,u+(close?1:-1)*dt*1.689))
  const jump=sin(PI*u),a=side*(.139+.843*u)
  body.position.set(sin(a)*1.735,1.192+.403*jump,cos(a)*1.735)
  body.rotation.set(-.184*jump,side*(.364+1.71*jump-.62*u),0)
  for(const o of hips)o.rotation.x=.784*jump
  breath.scale.setScalar(.763+.281*sin(3.26*t)+.17*cos(t*4.67+side))
 }
}
export function bathGuests(scene){
 const root=joint(scene,'回水大堂'),east=joint(root,'東湯',EX,0,Z),west=joint(root,'西湯',WX,0,Z)
 const halos=[],flow=tub(east,false,halos),drip=tub(west,true,halos)
 haloes(root,halos,{value:.391})
 const leaves=batch(),flowers=batch(),rng=random(2241)
 for(let i=0;i<21;i++){
  const a=i*2.4,r=1.083+rng()*.433,x=r*Math.sin(a),z=r*Math.cos(a)
  for(let j=-1;j<=1;j++){
   const d=a+.37*j
   leaves.beam([x,0,z],[x+.122*Math.cos(d),.006,z+.122*Math.sin(d)],.013,0x77984e,5,.003)
  }
  for(let j=0;j<5;j++){
   const b=j*tau/5
   flowers.ell(x+.04*cos(b),.003,z+.04*sin(b),.031,.012,.03,0xffdf9d,7,4)
  }
  flowers.ell(x,.007,z,.026,.017,.026,ochre,8,4)
 }
 const scent=[leaves.attach(east,mat(),'回流的松葉'),flowers.attach(east,mat(),'漂浮的柚花')]
 const wake=barbel(east),ducks=Array.from({length:4},(_,i)=>whistler(west,i))
 const frogs=[springFrog(east,-1),springFrog(west,-1)]
 const vapor=haloes(root,Array.from({length:28},()=>[0,1,0,1,.72,0xe9e4d2]),{value:.133},true)
 vapor.m.frustumCulled=false
 let t=0,start=Infinity,last=-Infinity,clear=0
 root.visible=false
 return {
  wash(){if(start<Infinity)return false;start=t;return true},
  greet(){last=t},
  read:()=>({clear,ducks:ducks.length,greeted:Number.isFinite(last),visible:root.visible}),
  tick(dt,p,state){
   t+=dt;clear=soft(0,4.184,t-start)
   root.visible=p.y>1.3&&p.z<24&&p.x>-14&&p.x<17
   if(!root.visible)return
   flow(t,clear,state);drip(t,1);wake(t,clear,p)
   scent.forEach((m,k)=>{
    m.visible=state?.scent===k+1&&clear>.2
    if(m.visible){m.rotation.y=t*.099;m.position.y=Y+.012-.126*(1-state.blend*clear)}
   })
   ducks.forEach((pose,i)=>pose(t,t-last-i*.249,p))
   for(const pose of frogs)pose(t,p)
   for(let i=0;i<28;i++){
    const a=i*3.38+t*.125,u=(i*.413+t*.212)%1
    const w=(.665+u*1.404)*sin(PI*u),r=1.127+.317*sin(i*5+t*.461)
    vapor.move(i,(i%2?EX:WX)+r*sin(a)+u*u*.65,Y+u*1.43,Z+r*cos(a),w*1.75,w*1.16)
   }
   vapor.m.instanceMatrix.needsUpdate=true
  }
 }
}
