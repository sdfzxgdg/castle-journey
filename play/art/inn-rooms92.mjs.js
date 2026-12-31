// West galleries. Coordinates are in the original hall, not offsets from its X=4 axis.
// Decoration is built once. No light sources, state in the save, or extra key handlers.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,clamp01} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {cos,sin,PI,abs,sqrt}=Math
const oak=0x98502f,cedar=0xb36b3d,dark=0x40232b,rouge=0x97382b,lacquer=0x6c2528
const bronze=0xbf8243,gold=0xefbc68,paper=0xffe3a8,celadon=0x91b8a6,ink=0x233741,jade=0x1e615d
const ease=x=>{x=clamp01(x);return x*x*(3-2*x)}
const spot=(label,verb)=>({x:-3.68,z:1.27,tx:-4.8,tz:1.27,label,verb})
// Leave the whole turn from the aisle to the lower stair landing clear.
// In particular the stair guide crosses the gallery at z = -4.89.
const salonZ=-2.17,archHalf=1.404,screenZ=-4.213,vaseZ=-3.809

// Turned ware, with a foot, an outer wall, the rolled lip and a recessed interior.
function lathe(b,x,y,z,profile,segments=16){
 let prev
 for(const [h,r,col] of profile){
  const ring=[]
  for(let j=0;j<segments;j++){
   const a=tau*j/segments
   ring.push(b.pt(x+r*cos(a),y+h,z+r*sin(a),col))
  }
  if(prev)b.band(prev,ring)
  prev=ring
 }
}
function bowl(b,x,y,z,r,col,fill){
 const profile=[[0,.5,dark],[.13,.51,col],[.22,.66,col],[.51,.89,col],[.71,.99,col],
  [.78,1,gold],[.81,.96,gold],[.76,.92,col],[.37,.68,col],[.24,.2,col],[.24,.01,col]]
 lathe(b,x,y,z,profile.map(([h,d,c])=>[h*r,d*r,c]),14)
 if(fill)b.beam([x,y+.56*r,z],[x,y+.65*r,z],.88*r,fill,14)
}
function tray(b,x,y,z,w,d){
 b.box(x,y+.011,z,w,.022,d,dark)
 for(const s of [-1,1]){
  b.box(x+s*(w/2-.01),y+.026,z,.019,.026,d,lacquer)
  b.box(x,y+.026,z+s*(d/2-.01),w-.038,.026,.019,lacquer)
 }
}
function sweets(b,x,y,z){
 b.ell(x,y+.016,z,.127,.019,.102,0xf7dba8,12,4)
 for(let j=0;j<3;j++){
  const a=tau*j/3
  b.ell(x+.05*cos(a),y+.051,z+.041*sin(a),.043,.031,.038,[0xec9c89,0x8fa463,paper][j])
 }
}
function lantern(wood,glow,lamps,x,z,h,r){
 wood.beam([x,h+.24,z],[x,2.78,z],.012,dark)
 glow.ell(x,h,z,r,.285,r,0xffba67,16,10)
 for(let j=-4;j<=4;j++){
  const y=h+j*.061,a=sqrt(1-(j*.061/.285)**2)*r+.004
  wood.beam([x,y-.005,z],[x,y+.005,z],a,j%4?oak:dark,14)
 }
 for(let s of [-1,1])wood.beam([x,h+s*.24,z],[x,h+s*.304,z],r*.55,dark,11)
 wood.ell(x,h-.31,z,.032,.044,.032,gold)
 lamps.push([x,h,z,1.56,1.82,0xffb460])
}
function valance(b,tea){
 // Deep folds at the rod, with a weighted hem. Five visible gaps between panels.
 const base=tea?jade:rouge
 for(let j=0;j<6;j++){
  const u=.603+j*.594
  const q=(a,t)=>[-4.783+.041*cos(a*.94+j*.57)+.035*t*t,
   2.522-t*(.52+.032*sin(a*.38+j)),u+a*.047]
  for(let a=-6;a<6;a++){
   b.quad(q(a,0),q(a+1,0),q(a+1,.90),q(a,.90),base,.96+.17*cos(a*.94+j*.57))
   b.quad(q(a,.90),q(a+1,.90),q(a+1,.93),q(a,.93),gold)
   b.quad(q(a,.93),q(a+1,.93),q(a+1,1),q(a,1),base)
  }
  // Follow the actual folded panel, rather than hanging a flat badge in front.
  const thread=(y,d)=>{
   const a=d/.047,k=Math.floor(a),t=(2.522-y)/(.52+.032*sin(a*.38+j))
   const left=q(k,0)[0],right=q(k+1,0)[0]
   return [left+(right-left)*(a-k)+.035*.9*t+.006,y,u+d]
  }
  if(tea){
   const tip=a=>thread(2.268+.114*sin(a),.114*cos(a))
   for(let a=3;a<22;a++)b.beam(tip(a*tau/24),tip((a+1)*tau/24),.012,paper,5,.012,false)
   b.ell(...thread(2.293,.051),.01,.02,.02,gold)
  }else{
   b.beam(thread(2.142,-.045),thread(2.37,.028),.008,gold)
   for(let a=0;a<6;a++){
    const s=a%2?1:-1,v=.012*a-.04
    b.beam(thread(2.186+.029*a,v),thread(2.23+.029*a,v+.049*s),.019,paper,6,.003)
   }
  }
 }
}

function pantry(w,p,tea){
 // A narrow hanging rack on the paper wall. Keep the server's full space
 // between it and the counter, including the receiving side of the tray.
 for(const z of [1.164,3.107]){
  w.box(-7.417,1.411,z,.079,1.206,.062,dark)
  for(const y of [1.142,1.628]){
   w.beam([-7.397,y-.202,z],[-7.162,y-.037,z],.023,bronze,6)
  }
 }
 for(const y of [1.142,1.628]){
  w.box(-7.304,y-.024,2.136,.298,.048,2.1,oak)
  w.box(-7.16,y-.023,2.136,.019,.024,2.1,bronze)
 }
 for(let j=0;j<5;j++){
  const z=1.411+j*.357
  if(!tea){
   for(let i=0;i<2+j%3;i++)bowl(p,-7.288,1.142+.036*i,z,.092,i%2?celadon:paper)
  }else{
   const col=j%2?ink:rouge
   lathe(p,-7.288,1.142,z,[[0,.099,dark],[.131,.099,col],[.145,.099,gold],
    [.214,.099,col],[.22,.105,dark],[.242,.102,bronze],[.243,.002,bronze]],12)
  }
 }
 for(let j=0;j<3;j++){
  const h=.257+.068*(j%2)
  lathe(p,-7.297,1.628,1.603+j*.52,[[0,.069,ink],[.055,.112,celadon],
   [h*.64,.094,celadon],[h*.81,.042,celadon],[h,.051,ink],[h+.02,.041,oak],[h+.02,.002,oak]],12)
 }
 tray(w,-4.829,.82,3.527,.433,.427)
 bowl(p,-4.926,.842,3.6,.071,celadon,tea?0x92a950:0x924222)
 bowl(p,-4.728,.842,3.6,.071,paper,tea?0xf2be73:0x7a4125)
 lathe(p,-4.829,.842,3.437,[[0,.042,dark],[.025,.068,ink],[.133,.062,jade],
  [.166,.026,bronze],[.197,.029,ink],[.204,.001,gold]],12)
}

// Service rail: front panels are recessed between stiles and the cook has
// a clear run behind the counter. The separate host owns the serving tray.
function counter(wood,cloth,glow,lamps,tea){
 const stain=tea?ink:lacquer
 wood.box(-4.845,.763,2.135,.83,.114,3.63,cedar)
 wood.box(-4.462,.721,2.135,.055,.047,3.626,gold)
 wood.box(-4.824,.401,2.135,.675,.626,3.53,stain)
 for(const y of [.085,.652])wood.box(-4.49,y,2.135,.085,.102,3.55,dark)
 for(let i=0;i<=28;i++){
  const z=.405+i*.1236
  wood.box(-4.485,.375,z,.06,.475,i%7?.027:.058,i%7?oak:bronze)
 }
 for(let s of [-1,1]){
  const z=2.136+s*1.765
  // Two short slatted screens separate staff space from visitors.
  wood.box(-6.353,.409,z,2.12,.797,.073,stain)
  wood.box(-6.353,.841,z,2.12,.075,.106,cedar)
  for(let i=0;i<=10;i++)wood.box(-7.36+.206*i,.443,z,.03,.77,.103,oak)
  for(const x of [-7.39,-4.87]){
   wood.box(x,1.403,z,.126,2.806,.126,dark)
   wood.box(x,.119,z,.165,.238,.165,bronze)
   wood.beam([x,2.169,z],[x,2.663,z-s*.491],.054,oak,7)
  }
  wood.box(-6.14,2.677,z,2.69,.158,.155,oak)
  lantern(wood,glow,lamps,-4.567,z+s*.11,2.11,.151)
 }
 wood.box(-4.874,2.66,2.136,.186,.203,3.838,stain)
 wood.beam([-4.78,2.524,.274],[-4.78,2.524,4.01],.034,bronze,9)
 valance(cloth,tea)
}

function salon(w,c,p,g,lights,tea){
 // Clear walking strip between the recessed dining bay and the atrium rail.
 const trim=tea?jade:lacquer,z0=salonZ
 for(let i=0;i<2;i++)for(let j=0;j<5;j++){
  const x=-6.753+1.389*i,z=z0+(j-2)*.788
  c.box(x,.006,z,1.384,.017,.782,(i+j)%2?0xbda76f:0xcfb984)
  for(const s of [-1,1])c.box(x,.015,z+s*.372,1.384,.007,.037,trim)
  for(let t=-11;t<=11;t++)c.box(x+t*.057,.015,z,.012,.002,.69,0xc1ab72)
 }
 // A low screen backs the reading spot, short of the stair and its landing.
 for(const z of [screenZ,-.113]){
  w.box(-6.383,.507,z,2.121,1.013,.081,dark)
  w.box(-6.383,1.027,z,2.164,.085,.108,oak)
  for(let k=-4;k<=4;k++)w.box(-6.383+k*.226,.536,z,.198,.787,.088,tea?0x855843:0xa85938)
 }
 // The moon frame is a real opening looking across the hall, never a picture.
 for(const s of [-1,1]){
  const z=z0+s*archHalf
  w.box(-4.713,1.378,z,.117,2.754,.125,trim)
  w.box(-4.713,.102,z,.162,.204,.171,bronze)
  w.box(-6.098,2.71,z,2.808,.137,.147,dark)
  if(!tea)w.beam([-4.713,2.029,z],[-4.713,2.606,z-s*.526],.067,cedar,7)
 }
 w.box(-4.714,2.719,z0,.152,.134,2*archHalf+.206,oak)
 if(tea){
  const arc=(a,r)=>[-4.713,1.513+sin(a)*r*.754,z0+cos(a)*r]
  for(const r of [archHalf,archHalf-.108])for(let j=0;j<28;j++){
   const a=j*PI/28,b=(j+1)*PI/28
   const outer=r===archHalf
   w.beam(arc(a,r),arc(b,r),outer?.046:.019,outer?trim:bronze,8,outer?.046:.019,false)
   if(outer&&!(j%2))w.beam(arc(a,archHalf-.108),arc(a,archHalf),.016,bronze,5)
  }
  // Cushioned bench facing east over the gallery.
  for(const s of [-1,1])w.box(-7.065,.197,z0+s*1.218,.492,.38,.073,oak)
  w.box(-7.067,.377,z0,.651,.072,2.75,dark)
  for(let i=-1;i<=1;i++){
   c.ell(-7.07,.482,z0+i*.852,.314,.084,.427,0x447970,13,6)
   w.box(-7.37,.711,z0+i*.852,.076,.542,.798,trim)
  }
  for(const s of [-1,1])lantern(w,g,lights,-6.867,z0+s*1.62,1.892,.176)
 }else{
  for(let i=0;i<3;i++)lantern(w,g,lights,-6.178,z0+(i-1)*1.16,2.174,.199)
 }
 // Solid joinery and inset lacquer tops. Floor seating in the dining room;
 // a taller, shallower tea table leaves the aisle open in front of the bench.
 const x=tea?-6.013:-6.051,y=tea?.637:.449,width=tea?.68:1.04,depth=tea?1.622:1.964
 for(let s of [-1,1]){
  for(let q of [-1,1])w.box(x+s*(width/2-.136),y/2-.026,z0+q*(depth/2-.15),.085,y-.05,.085,oak)
  w.box(x+s*(width/2-.136),y-.092,z0,.071,.087,depth-.159,dark)
 }
 w.box(x,y-.039,z0,width,.078,depth,oak)
 w.box(x,y-.006,z0,width-.042,.014,depth-.04,trim)
 const h=y+.001
 if(tea){
  for(const s of [-1,1]){
   const z=z0+.45*s
   tray(w,x,h,z,.41,.42);bowl(p,x,h+.022,z,.091,celadon,0xb37129)
  }
  sweets(p,x,h,z0)
 }else{
  for(const s of [-1,1])for(const q of [-1,1]){
   const z=z0+.468*q,t=x+.277*s
   c.ell(x+s*.886,.098,z,.304,.085,.343,q*s>0?0x3c6863:0x90403b,12,5)
   tray(w,t,h,z,.43,.684)
   bowl(p,t,h+.022,z-.148,.108,ink,0xc38843)
   bowl(p,t,h+.022,z+.132,.121,0xffdbad,0xffedd0)
   p.ell(t,h+.1,z+.132,.087,.043,.087,0xffe4af)
   for(let n=0;n<2;n++)p.beam([t+.028*n+s*.132,h+.041,z-.165],
    [t+.028*n+s*.132,h+.041,z+.165],.008,0xe0a65b,6,.005)
  }
 }
 // Cut sprigs bend into the light in the recessed alcove.
 const vx=-6.95,vz=vaseZ
 lathe(p,vx,.019,vz,[[0,.126,ink],[.15,.235,trim],[.328,.216,trim],[.473,.097,ink],[.526,.119,gold],[.53,.094,ink]])
 for(let i=-1;i<=1;i++){
  let start=[vx,.491,vz]
  for(let n=1;n<=4;n++){
   const end=[vx+n*(.124+i*.058),.491+n*(.266-.055*abs(i)),vz+.121*i*n*.635+.02*n]
   w.beam(start,end,.021-.002*n,oak,6,.018-.002*n)
   p.ell(end[0]-.025,end[1],end[2]+.029,.096,.023,.047,n%2?0x638357:0x5b6243,7,4,n)
   if(n>1)for(let f=0;f<5;f++){
    const a=tau*f/5
    p.ell(end[0]+.022,end[1]+.038*cos(a),end[2]+.038*sin(a),.029,.034,.034,tea?paper:0xe99974,6,4)
   }
   start=end
  }
 }
}

function cooker(root,w,p,mat){
 const x=-4.86,z=1.149,y=.82
 // An iron pot on a fired-clay trivet, a hinged cedar cover and paired rails.
 lathe(p,x,y,z,[[0,.216,dark],[.041,.228,rouge],[.051,.183,dark],
  [.141,.238,ink],[.255,.243,ink],[.276,.258,bronze],[.285,.242,ink],[.284,.219,dark],[.227,.214,dark]],22)
 p.ell(x,y+.223,z,.218,.063,.219,paper,18,6)
 for(let j=0;j<22;j++){
  const a=j*2.4,r=.175*sqrt(j/22),h=y+.277-.02*(j/22)
  p.ell(x+r*cos(a),h,z+r*sin(a),.026,.021,.017,j%3?0xffe5b9:0xc37e31,7,4,a)
 }
 const pivot=z-.26
 w.beam([x-.141,y+.299,pivot],[x+.141,y+.299,pivot],.019,bronze,10)
 for(const s of [-1,1])w.box(x+s*.111,y+.281,pivot+.018,.023,.057,.077,bronze)
 const lid=batch()
 lid.beam([0,0,.26],[0,.04,.26],.266,cedar,24)
 lid.beam([0,.013,.26],[0,.025,.26],.268,bronze,24,.268,false)
 for(const s of [-1,1]){
  lid.box(0,.059,.26+s*.092,.337,.038,.041,oak)
  lid.box(0,.085,.26+s*.092,.069,.028,.052,dark)
 }
 lid.box(0,.109,.26,.102,.029,.234,dark)
 const cap=lid.attach(root,mat,'栗飯・鉸蓋',true)
 cap.position.set(x,y+.298,pivot)
 const serving=batch(),zs=1.754
 for(const s of [-1,1])w.box(-4.856,.84,zs+s*.161,.746,.04,.027,bronze)
 tray(serving,0,0,0,.388,.392)
 bowl(serving,0,.022,0,.14,lacquer,paper)
 serving.ell(0,.117,0,.12,.046,.119,0xffefd4)
 for(let j=0;j<4;j++)serving.ell(.067*cos(j*1.7),.153,.061*sin(j*1.7),.029,.023,.031,0xc5852e)
 const meal=serving.attach(root,mat,'栗飯・送膳滑臺',true)
 meal.position.set(-5.004,.86,zs)
 const haze={value:0}
 const steam=haloes(root,Array.from({length:9},()=>[x,1.28,z,.3,.4,0xffefd8]),haze,true)
 return (t,clock)=>{
  const open=ease(t/1.23)*(1-ease((t-6.38)/1.26))
  const serve=ease((t-1.18)/1.14)*(1-ease((t-5.21)/1.16))
  cap.rotation.x=-1.31*open
  meal.position.x=-5.004+.323*serve
  steam.m.visible=open>.01
  if(!steam.m.visible)return
  haze.value=open*.225
  for(let i=0;i<9;i++){
   const a=i*2.4,u=(i*.618+clock*.42)%1,r=.138+.066*u,w=sin(PI*u)
   steam.move(i,x+r*cos(a)+.066*sin(u*4.4+clock),1.09+u*.784,z+sin(a)*r+.131*u,w*(.32+.33*u),w*.571)
  }
  steam.m.instanceMatrix.needsUpdate=true
 }
}

function steep(root,w,p,mat){
 const x=-4.816,z=1.498,y=.842
 tray(w,x,.82,1.209,.558,1.038)
 bowl(p,x,y,z,.127,celadon)
 sweets(p,x,.82,1.838)
 // The local origin is the tip of the spout. Tilt around it while pouring;
 // the cup, the end of the stream and the rising tea share one datum.
 const kettle=batch(),mz=-.31,my=-.212
 lathe(kettle,0,my,mz,[[0,.099,dark],[.042,.16,ink],[.129,.171,jade],[.196,.133,jade],
  [.203,.111,bronze],[.214,.119,ink],[.233,.074,bronze],[.239,.018,jade]],20)
 kettle.ell(0,my+.248,mz,.034,.031,.034,bronze)
 kettle.beam([0,my+.083,mz+.121],[0,-.088,-.047],.055,jade,10,.031)
 kettle.beam([0,-.088,-.047],[0,0,0],.031,jade,10,.022)
 kettle.beam([0,-.009,-.005],[0,0,0],.026,gold,11,.026,false)
 const arch=a=>[.16*cos(a),my+.154+.263*sin(a),mz]
 for(let j=0;j<16;j++)kettle.beam(arch(j*PI/16),arch((j+1)*PI/16),.013,j%2?oak:bronze,7,.013,false)
 const pot=kettle.attach(root,mat,'月見・提樑壺',true)
 // The teapot rides on the brewer’s brass rail. One line hoists the
 // handle, the shorter heel line then draws the body into its pouring angle.
 w.beam([-5.163,.82,.713],[-5.163,1.913,.713],.032,bronze,8)
 w.beam([-5.163,1.885,.713],[x,1.885,.713],.024,bronze,8)
 w.beam([-5.163,1.885,.713],[x,1.885,1.551],.016,bronze,8)
 w.beam([x,1.885,.704],[x,1.885,1.583],.021,bronze,8)
 w.ell(x,1.885,1.587,.036,.036,.036,gold)
 const strings=[]
 for(const [dy,dz] of [[.205,mz],[-.09,-.473]]){
  const line=batch()
  line.beam([0,0,0],[0,-1,0],.005,oak,6)
  const rope=line.attach(root,mat,'提樑壺・吊索')
  const block=batch()
  block.beam([0,0,-.021],[0,0,.021],.036,bronze,8)
  const slide=block.attach(root,mat,'提樑壺・滑輪')
  strings.push({dy,dz,rope,slide})
 }
 const fluid=new T.MeshLambertMaterial({color:0xcb842f,emissive:0x311308,side:T.DoubleSide})
 const jet=new T.Mesh(new T.CylinderGeometry(.006,.009,1,8),fluid)
 const tea=new T.Mesh(new T.CircleGeometry(1,22),fluid)
 tea.rotation.x=-PI/2;jet.name='月見・注茶';tea.name='月見・茶面'
 root.add(jet,tea)
 const haze={value:0}
 const steam=haloes(root,Array.from({length:6},()=>[x,1.06,z,.25,.36,0xffe6b8]),haze,true)
 return (t,clock)=>{
  const lift=ease(t/1.33)*(1-ease((t-4.38)/1.54)),tilt=ease((t-.969)/.88)*(1-ease((t-3.75)/.68))
  const pour=ease((t-1.58)/.21)*(1-ease((t-3.88)/.26))
  const fill=ease((t-1.75)/2.39)*(1-ease((t-8.5)/1.5))
  pot.position.set(x,y-my+.264*lift+.058*sin(PI*lift),z-.224*(1-lift))
  pot.rotation.x=.802*tilt
  const s=sin(pot.rotation.x),c=cos(pot.rotation.x)
  for(const {dy,dz,rope,slide} of strings){
   slide.position.set(x,1.885,pot.position.z+dy*s+dz*c)
   rope.position.copy(slide.position)
   rope.scale.y=1.885-(pot.position.y+dy*c-dz*s)
  }
  const surface=y+.043+.047*fill
  tea.position.set(x,surface,z);tea.visible=fill>.001
  tea.scale.setScalar(.088+.026*fill)
  jet.visible=pour>.001
  if(jet.visible){
   const d=(pot.position.y-surface+.003)*pour
   jet.position.set(x,t<2?pot.position.y-.5*d:surface+.5*d,z)
   jet.scale.set(1,d,1)
  }
  steam.m.visible=fill>.01
  if(!steam.m.visible)return
  haze.value=fill*.182
  for(let i=0;i<6;i++){
   const a=i*2.4,u=(i*.618+clock*.459)%1,w=sin(PI*u)
   steam.move(i,x+.071*cos(a)+.037*sin(clock+u*5),surface+.48*u,z+.08*sin(a)+.1*u*u,.246*w,.362*w)
  }
  steam.m.instanceMatrix.needsUpdate=true
 }
}

function gallery(group,level){
 const tea=level===2
 const root=new T.Group();group.add(root)
 root.position.y=tea?7.81:4.29;root.name=tea?'月見茶寮':'栗飯膳所'
 const wood=batch(),textiles=batch(),pots=batch(),lights=batch(),lamps=[]
 const color={side:T.DoubleSide,vertexColors:true}
 const glaze=new T.MeshStandardMaterial({...color,roughness:.43,metalness:.046,emissive:0x150805})
 const timber=finishSurface(new T.MeshLambertMaterial({...color,emissive:0x1f0d07}),'town')
 const lampMat=new T.MeshLambertMaterial({...color,emissive:0xff963b})
 counter(wood,textiles,lights,lamps,tea)
 pantry(wood,pots,tea)
 salon(wood,textiles,pots,lights,lamps,tea)
 const animate=tea?steep(root,wood,pots,glaze):cooker(root,wood,pots,timber)
 wood.attach(root,timber,'框架・櫃體・桌腳',true)
 textiles.attach(root,new T.MeshLambertMaterial({...color,emissive:0x180d06}),'席面・暖簾',true)
 pots.attach(root,glaze,'杯盞・花器',true)
 lights.attach(root,lampMat,'手漉紙燈')
 const halo={value:.25}
 haloes(root,lamps,halo)
 let t=12,clock=0
 animate(t,clock)
 function tick(dt,p,dusk){
  root.visible=!p||(p.z<43&&p.z>-27&&p.x<21)
  if(!root.visible){t=12;return}
  clock+=dt;t=Math.min(12,t+dt)
  const bright=ease(t/.66)*(1-ease((t-4.6)/2))
  lampMat.emissiveIntensity=.27+.42*dusk+.48*bright
  halo.value=.16+.22*dusk+.19*bright
  animate(t,clock)
 }
 function use(){
  if(t<(tea?10:7.7))return tea?'先聞茶香，再望一望欄外的燈。':'栗子飯還冒著熱氣。'
  t=0
  return tea?'提樑壺傾斜，焙茶落進青瓷盞。':'木蓋揭開，一碗栗子飯送到了面前。'
 }
 return {tick,use}
}

export function innRooms92(group){
 const dining=gallery(group,1),tea=gallery(group,2)
 // Rounded margins for an eye on foot. The kitchen is behind a fixed rail;
 // the landing and the entire east-side passage are never part of the room.
 function blocked(level,x,z){
  if((level!==1&&level!==2)||x>=-4.2||x< -7.52||z< -5.45||z>4.32)return false
  if(z>.077&&z<4.213&&x< -4.226)return true
  if(x< -5.095&&(abs(z-screenZ)<.258||abs(z+.113)<.258))return true
  if(abs(x+4.713)<.265&&abs(abs(z-salonZ)-archHalf)<.278)return true
  if((x+6.95)**2+(z-vaseZ)**2<.474**2)return true
  if(level===1)return abs(x+6.051)<.729&&abs(z-salonZ)<1.183
  return (x< -6.556&&abs(z-salonZ)<1.574)||(abs(x+6.013)<.546&&abs(z-salonZ)<1.016)
 }
 return {
  spots:{1:spot('栗飯膳所','揭開木蓋'),2:spot('月見茶寮','斟一盞焙茶')},
  tick(dt,p,dusk=0){dining.tick(dt,p,dusk);tea.tick(dt,p,dusk)},
  blocked,
  use(level){return level===1?dining.use():level===2?tea.use():''}
 }
}

