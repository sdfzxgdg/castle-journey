// All measurements in cabin metres. The bridge camera looks along +Z.
// No new input, independent world light, painted scenery or saved state.
import {craft} from './cabin-craft.mjs.js'
import {dialImage52,speedMark52,elevationMark52} from './cabin-dials.mjs.js'
import {chart} from './cabin-chart.mjs.js'
const {PI,sin,cos,max,min,abs,atan2}=Math
const TAU=2*PI,HALF=PI*.5
const brass=0xebae55,gilt=0xffdd8a,bronze=0x9c6538,teal=0x24544e,black=0x162422
const red=0xc74321,copper=0xcf7645,blue=0x324443,ivory=0xffe2a8
const cherry=0x904121,oak=0xb35f2f,walnut=0x572714
const hubY=1.201
const ease=(a,b,t)=>a+(b-a)*t
function node(T,parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}

// The portable room is lit after the external world pass. The standard
// cabin aperture shader expects vertices in room coordinates. Take the
// moving wheel, rack, handles and needles back into that frame as well.
// Reflected light on a rounded fitting changes with the eye, aperture,
// helm angle and the same sun/weather that illuminate the room.
function benchLight(T,salon){
 const p={value:new T.Vector3()},heat={value:1},identity=new T.Matrix4()
 const bind=(obj=null,glass=false)=>({bind(m){
  salon.bind(m)
  const shader=m.onBeforeCompile,metal=m.metalness>.3
  m.customProgramCacheKey=()=>glass?'salon52-faces':metal?'salon52-metal':'salon52-varnish'
  m.onBeforeCompile=s=>{
   shader(s)
   s.uniforms.instrument52={value:obj?obj.matrix:identity}
   s.uniforms.pilotEye52=p;s.uniforms.pilotDay52=heat
   s.vertexShader='uniform mat4 instrument52;\n'+s.vertexShader.replace('cabP=position;cabN=normal;',`cabP=position;cabN=normal;
    cabP=(instrument52*vec4(cabP,1.)).xyz;
    cabN=normalize(mat3(instrument52)*cabN);`)
   s.fragmentShader='uniform vec3 pilotEye52; uniform float pilotDay52;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 gaze52=normalize(pilotEye52-cabP);
    vec3 polish52=normalize(faceN);
    vec3 flash52=reflect(-gaze52,polish52);
    float spread52=smoothstep(.038,.22,flash52.z);
    vec2 pane52=cabP.xy+flash52.xy*((2.17-cabP.z)/max(.01,flash52.z));
    float rail52=1.-smoothstep(.009,.097,abs(abs(pane52.x)-1.42));
    float sky52=spread52*(1.-.96*rail52)*gap(pane52.x,-2.46,2.46)*gap(pane52.y,1.02,2.53);
    float wall52=abs(flash52.x);
    float side52=(2.62-sign(flash52.x)*cabP.x)/max(.01,wall52);
    vec2 edge52=cabP.zy+flash52.zy*side52;
    sky52+=.52*wall52*gap(edge52.x,-2.,2.)*gap(edge52.y,1.02,2.53)*crossbar(edge52.x+.95,1.9);
    float frost52=1.-clamp(dot(polish52,gaze52),0.,1.);
    vec3 sheen52=(cabLight*.62+vec3(.119,.165,.193)*pilotDay52)*sky52;
    vec3 work52=normalize(vec3(1.73,2.20,.25)-cabP);
    float oil52=pow(max(dot(flash52,work52),0.),39.);
    float ridge52=pow(max(0.,dot(flash52,cabDir)),92.)*opening(cabP);
    vec3 spot52=vec3(1.,.601,.239)*oil52+cabLight*ridge52;
    ${glass?`
     outgoingLight+=.103*sheen52+.131*spot52+.047*frost52;
    `:metal?`
     vec3 tint52=mix(vec3(.36,.294,.253),sqrt(max(vec3(.0),diffuseColor.rgb)),.827);
     outgoingLight+=(sheen52*(.47+.57*frost52)+spot52*.731)*tint52;
     outgoingLight+=diffuseColor.rgb*vec3(.191,.166,.138)*(.47+.483*pilotDay52);
    `:`
     outgoingLight+=sheen52*(.028+.073*frost52*frost52)+spot52*.043;
    `}
    #include <opaque_fragment>`)
  }
 }})
 return {bind,set(eye,day){p.value.set(eye.x,eye.y+eye.bob,eye.z);heat.value=day}}
}
function barrel(T,k,x,y,z,r,d,color,t=r,n=28,id='iron'){
 k.add(new T.CylinderGeometry(t,r,d,n),x,y,z,1,1,1,color,id,HALF)
}
function turned(T,k,a,profile,col,id='oak',dx=0){
 const shape=profile.map(([u,r])=>new T.Vector2(r,u))
 k.add(new T.LatheGeometry(shape,16),0,0,dx,1,1,1,col,id,0,0,a)
}
function gear(T,k,teeth,r,z){
 const deep=teeth>22?0x9e6836:0xc98a46
 barrel(T,k,0,0,z,r-.015,.025,deep,r-.013,teeth*2)
 barrel(T,k,0,0,z-.014,r-.032,.008,teal,r-.034,teeth*2)
 k.ring(0,0,z-.017,r-.024,.0051,brass)
 for(let i=0;i<teeth;i++){
  const a=i*TAU/teeth
  k.box(-sin(a)*r,cos(a)*r,z,.014,.034,.021,brass,'iron',0,0,a)
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3
  k.box(-sin(a)*r*.53,cos(a)*r*.53,z-.018,.016,r*.58,.014,deep,'iron',0,0,a)
 }
 barrel(T,k,0,0,z-.022,.039,.05,bronze,.037,9)
 barrel(T,k,0,0,z-.051,.023,.018,gilt,.022,6)
}
function rudder(T,w,k){
 // One continuous metal shaft all the way to the reduction pinion.
 gear(T,k,20,.1,.102)
 barrel(T,k,0,0,.115,.043,.227,bronze,.05)
 barrel(T,k,0,0,.027,.096,.079,blue,.104)
 k.ring(0,0,-.006,.096,.012,brass)
 k.ring(0,0,.033,.092,.008,bronze)
 barrel(T,k,0,0,-.025,.084,.044,brass,.097)
 barrel(T,k,0,0,-.053,.065,.025,teal,.066)
 k.ring(0,0,-.066,.062,.005,gilt)
 // Cast bronze wind rose on the maker's badge, with a square axle key.
 for(let j=0;j<8;j++){
  const a=TAU*j/8,r=j%2?.032:.054
  k.rod([0,0,-.072],[-r*sin(a),r*cos(a),-.073],.009,ivory,'iron',.0007)
  barrel(T,k,.078*sin(a),.078*cos(a),-.05,.008,.012,bronze,.009,6)
 }
 barrel(T,k,0,0,-.078,.022,.024,brass,.024,8)
 barrel(T,k,0,0,-.096,.011,.014,blue,.01,4)
 // Eight scarf-jointed oak felloes. Golden bands at the joints, a dark
 // return lip and a red wrapping on the spoke the pilot uses to centre.
 const R=.283
 for(let j=0;j<8;j++){
  const a=j*PI/4,A=cos(a),B=sin(a)
  const half=new T.TorusGeometry(R,.031,10,10,PI/4+.003)
  k.add(half,0,0,0,1,1,1,j%3?oak:0x9a4a20,'oak',0,0,a-.001)
  const saddle=new T.TorusGeometry(R,.0331,10,4,.169)
  k.add(saddle,0,0,0,1,1,1,brass,'iron',0,0,a-.0845)
  turned(T,k,a,[[.087,.022],[.111,.024],[.125,.023],[.136,.015],[.15,.012],[.187,.018],[.199,.018],
    [.224,.012],[.238,.013],[.25,.019],[.266,.02]],j%2?0xa45124:cherry)
  k.rod([-.114*B,.114*A,0],[-.136*B,.136*A,0],.025,brass,'iron',.021)
  k.rod([-.226*B,.226*A,0],[-.238*B,.238*A,0],.016,gilt,'iron',.017)
  k.rod([-.237*B,.237*A,0],[-.326*B,.326*A,0],.02,bronze,'iron',.018)
  turned(T,k,a,[[.308,.018],[.318,.024],[.324,.025],[.331,.018],[.356,.023],[.378,.027],[.388,.026],
    [.397,.019],[.401,.006],[.401,0]],j===0?0xbf2917:0x753217)
  for(const r of [.323,.38])k.rod([-r*B,r*A,0],[-(r+.0046)*B,(r+.0046)*A,0],r<.35?.026:.0276,j?bronze:gilt,'iron')
  barrel(T,k,-R*B,R*A,-.033,.0084,.0064,bronze,.0091,9)
  k.box(-R*B,R*A,-.0368,.011,.00185,.001,black,'iron',0,0,a+.47)
 }
 k.ring(0,0,-.028,.291,.0037,0xf4bb69)
 k.ring(0,0,.024,.266,.0058,walnut,0,0,'oak')
 k.bake()
 w.userData.helmPivot=hubY
}

// Each gauge sits in a different angled recess. Face, ink, hand, quill
// and rear steam fitting share that pivot. Rotating geometry is batched
// in its local frame, with no screen-space labels.
function meter(T,root,light,which,x,y,z,r,tilt,yaw){
 const compass=which==='rose',alt=which==='alt'
 const hull=node(T,root,'駕駛台・'+which+'・錶殼',x,y,z)
 hull.rotation.set(tilt,yaw,0,'YXZ')
 const local=craft(T,hull,{daylight:light.bind(hull),bevel:false})
 const R=r+.024
 barrel(T,local,0,0,.075,R,.112,teal,R*.92,40)
 barrel(T,local,0,0,.019,R+.006,.032,bronze,R,48)
 barrel(T,local,0,0,.009,r+.008,.013,black,r+.007,48)
 local.ring(0,0,-.001,r+.016,.0127,brass)
 local.ring(0,0,-.003,r+.002,.0037,gilt)
 local.ring(0,0,.095,R*.965,.0079,copper)
 for(let i=0;i<8;i++){
  const a=TAU*i/8+.394,U=sin(a)*(r+.016),V=cos(a)*(r+.016)
  barrel(T,local,U,V,-.015,.0067,.006,bronze,.0067,7)
  local.box(U,V,-.0184,.0093,.0016,.001,black,'iron',0,0,.61-a)
 }
 // Retaining clip at the top of the gimbal stays fixed to the line of travel.
 if(compass){
  local.rod([0,.106,-.011],[0,.073,-.013],.011,red,'iron',.001)
  barrel(T,local,0,0,-.012,.012,.015,brass,.013,10)
 }else{
  const yoke=new T.TorusGeometry(r+.03,.008,6,28,PI*.936)
  local.add(yoke,0,0,.018,1,1,1,brass,'iron',0,0,.032*PI)
  for(let i of [-1,1]){
   const u=i*(r+.026)
   local.rod([u,0,.061],[u*.716,-r*.728,.057],.015,copper)
   local.rod([u*.72,-r*.726,.057],[u*.711,-r*1.28,.052],.018,copper)
   barrel(T,local,u,0,.043,.022,.047,gilt,.022,6)
  }
 }
 local.bake()
 const face=dialImage52(T,which)
 const enamel=new T.MeshStandardMaterial({map:face,roughness:.34,metalness:.043,emissive:0xffffff,emissiveMap:face})
 light.bind(hull,true).bind(enamel)
 const plate=new T.CircleGeometry(r,64)
 plate.rotateY(PI)
 // A nearly flat dome. Optical centre stays below the boss and the
 // gasket, avoiding depth ties on the dial's perimeter.
 for(let j=0;j<plate.attributes.normal.count;j++){
  const px=plate.attributes.position.getX(j),py=plate.attributes.position.getY(j)
  const N=new T.Vector3(px*.88,py*.88,-1).normalize()
  plate.attributes.normal.setXYZ(j,N.x,N.y,N.z)
 }
 const ink=new T.Mesh(plate,enamel);ink.name='駕駛台・'+which+'・刻盤'
 hull.add(ink)
 const needle=node(T,root,'駕駛台・'+which+'・指針',x,y,z)
 if(!compass){
  const pin=craft(T,needle,{daylight:light.bind(needle),bevel:false})
  const color=alt?0xffb24c:0xb42912
  const outline=alt?ivory:0x251812
  // Offset shadow and a real counterweight, never a bar turning about its centre.
  pin.rod([.001,-.045,-.004],[.003,r*.858,-.004],.005,0x473328,'iron',.0019)
  pin.rod([0,-.037,-.011],[0,r*.836,-.011],.0058,outline,'clay',.002)
  pin.rod([0,-.022,-.014],[0,r*.838,-.014],.0049,color,'clay',.00138)
  barrel(T,pin,0,-.03,-.011,.009,.009,bronze,.009,10)
  barrel(T,pin,0,0,-.012,.017,.019,black,.014,18)
  barrel(T,pin,0,0,-.026,.0082,.014,gilt,.011,8)
  pin.bake()
 }
 const ref=hull.quaternion.clone(),axis=new T.Vector3(0,0,1),bend=new T.Quaternion()
 function set(value,day){
  if(compass)ink.rotation.z=value
  else needle.quaternion.copy(ref).multiply(bend.setFromAxisAngle(axis,value))
  enamel.emissiveIntensity=(alt?.32:.148)+(1-day)*(alt?.43:.196)
 }
 return set
}
function fittings(T,k){
 // Bent conduit and opposing yoke standards. The chart tray is its
 // original size and stays on the starboard shelf.
 k.box(0,.627,1.9,2.44,.861,.347,teal,'iron')
 k.box(0,.241,1.839,2.53,.116,.476,walnut)
 for(const s of [-1,1]){
  k.box(s*.756,1.052,1.879,1.098,.089,.528,0x89502b)
  k.box(s*.756,1.014,1.603,1.092,.033,.039,brass,'iron')
  k.box(s*.756,1.085,1.609,1.089,.022,.04,walnut)
 }
 k.box(0,.647,1.726,.873,.774,.199,0x21433e,'iron')
 k.box(0,.67,1.66,.803,.656,.071,black,'iron')
 k.box(0,1.177,1.793,.394,.339,.278,teal,'iron')
 k.box(0,1.345,1.788,.424,.046,.294,brass,'iron')
 barrel(T,k,0,hubY,1.669,.121,.064,bronze,.128,38)
 k.ring(0,hubY,1.634,.111,.01,gilt)
 for(const s of [-1,1]){
  const x=s*.72
  // Supporting castings for the gauges and vertical glass tube valves.
  k.box(x,1.117,1.789,.445,.054,.305,blue,'iron')
  k.box(x,1.152,1.775,.352,.031,.214,brass,'iron')
  k.box(x,.636,1.684,.47,.586,.104,walnut)
  k.box(x,.642,1.614,.429,.519,.044,black,'iron')
  for(let j=0;j<8;j++)k.box(x,.434+j*.057,1.587,.391,.031,.061,j%2?0x8b532c:0x74452e,'oak',-.411)
  k.box(x,.919,1.601,.472,.026,.058,brass,'iron')
  for(const q of [-1,1]){
   const v=x+.223*q
   k.box(v,.656,1.585,.028,.56,.057,bronze,'iron')
   for(let j=0;j<3;j++)barrel(T,k,v,.416+.234*j,1.553,.013,.013,gilt,.014,6)
  }
  k.curve([[s*.72,1.205,1.837],[s*.561,1.201,1.791],[s*.445,1.127,1.718],[s*.421,.946,1.566],
    [s*.421,.527,1.56],[s*.358,.346,1.601],[s*.244,.286,1.71]],.026,copper,'iron',18)
  k.curve([[s*.493,1.04,1.841],[s*.348,1.085,1.758],[s*.333,.892,1.589],[s*.331,.647,1.553],
    [s*.27,.561,1.551],[s*.097,.541,1.616]],.0139,brass)
  k.rod([s*1.117,.342,1.596],[s*1.117,.997,1.596],.031,copper)
  k.rod([s*1.023,.342,1.623],[s*1.023,.998,1.623],.017,bronze)
  for(const H of [.417,.822,.96]){
   const x=s*1.117
   k.rod([x,H,1.596],[x,H+.031,1.596],.042,brass)
   k.box(x-s*.049,H+.015,1.61,.183,.029,.04,black,'iron')
  }
  for(const H of [.498,.912]){
   k.rod([s*.421,H,1.56],[s*.421,H+.042,1.56],.039,brass)
   k.rod([s*.331,H+.114,1.588],[s*.331,H+.153,1.588],.026,bronze)
  }
  // The glazed sash still runs from 1.02 to 2.54. The small catches,
  // brass rebates and window lift fittings are over existing jambs.
  for(const x of [1.42*s,2.53*s]){
   for(const t of [-1,1])k.box(x+.057*t,1.813,2.046,.018,1.488,.035,0xa75f2d)
   k.box(x,1.232,2.035,.108,.274,.045,0x9d682e,'iron')
   k.box(x,2.419,2.036,.108,.177,.041,bronze,'iron')
   for(const y of [1.15,1.327,2.382,2.46])barrel(T,k,x,y,2.009,.012,.019,brass,.011,6)
   k.rod([x,1.44,2.014],[x,2.21,2.014],.009,brass)
   k.curve([[x,1.362,2.04],[x,1.388,1.994],[x,1.463,1.988],[x,1.472,2.043]],.012,copper)
  }
  k.box(s*1.783,1.066,1.899,1.461,.082,.437,0x925431)
  k.box(s*1.917,1.036,1.687,1.271,.034,.038,brass,'iron')
  k.box(s*1.762,.941,1.963,1.242,.027,.113,0x522c1d)
  k.box(s*.718,2.624,2.031,1.377,.023,.067,gilt,'iron')
  for(let j=0;j<5;j++)barrel(T,k,s*(.118+.272*j),2.577,2.017,.012,.037,bronze,.011,6)
  for(let j=0;j<7;j++){
   const x=s*(1.361+j*.15)
   k.box(x,.53,2.066,.139,.868,.05,j%3?0x603924:0x724632)
  }
 }
 // Shallow tray protects the live relief map. Leave a gap for the moving vane.
 k.box(-1.49,1.139,1.86,.731,.077,.411,walnut)
 for(const x of [-1.847,-1.133])k.box(x,1.174,1.86,.022,.054,.397,brass,'iron')
 for(const z of [1.665,2.052])k.box(-1.49,1.165,z,.703,.038,.017,bronze,'iron')
 // Lever quadrant. The rear and front stops correspond to zero and
 // full ahead. The handle follows the vessel; it is not a new control.
 k.box(-1.051,1.134,1.801,.216,.083,.337,blue,'iron')
 k.box(-1.051,1.178,1.805,.148,.024,.306,bronze,'iron')
 k.box(-1.051,1.19,1.805,.054,.016,.289,black,'iron')
 for(let j=0;j<8;j++)k.box(-1.104,1.196,1.688+j*.032,j%3?.024:.047,.006,.006,ivory,'clay')
 k.box(1.074,1.127,1.811,.257,.085,.248,blue,'iron')
 k.box(1.074,1.184,1.818,.199,.076,.175,bronze,'iron')
}

export function pilothouse52(T,room,salon){
 const root=node(T,room,'駕駛台・傳動台'),light=benchLight(T,salon)
 const bench=craft(T,root,{daylight:light.bind()})
 fittings(T,bench)
 const wheel=node(T,root,'駕駛台・舵輪',0,hubY,1.48)
 const mount=o=>craft(T,o,{daylight:light.bind(o),bevel:false})
 rudder(T,wheel,mount(wheel))
 const y0=hubY-.23,z0=1.582,L=.263,pin=.079
 const cog=node(T,root,'駕駛台・從動齒輪',0,y0,z0)
 const teeth=mount(cog)
 gear(T,teeth,26,.13,0)
 barrel(T,teeth,0,-pin,-.029,.017,.053,brass,.018,14)
 teeth.bake()
 const arm=node(T,root,'駕駛台・連桿'),slide=node(T,root,'駕駛台・舵機滑塊')
 const k=mount(arm),p=mount(slide)
 k.rod([0,0,0],[0,L,0],.016,copper,'iron',.012)
 k.rod([0,.043,-.005],[0,L-.044,-.005],.01,gilt)
 for(const y of [0,L]){
  barrel(T,k,0,y,0,.021,.023,bronze,.02,16)
  barrel(T,k,0,y,-.016,.011,.012,gilt,.009,6)
 }
 k.bake()
 p.rod([0,-.257,.042],[0,0,.042],.029,brass)
 p.box(0,-.008,.027,.133,.064,.054,teal,'iron')
 for(const s of [-1,1]){
  p.box(.071*s,-.008,.046,.028,.054,.069,bronze,'iron')
  bench.rod([s*.069,.39,z0],[s*.069,.84,z0],.013,brass)
 }
 p.bake()
 const column=.007+z0
 bench.rod([0,.29,column],[0,.524,column],.062,teal)
 for(const h of [.296,.488,.516])bench.rod([0,h,column],[0,h+.018,column],.073,brass)
 bench.curve([[0,.337,column],[.118,.338,column],[.168,.396,column],[.177,.71,column],
  [.198,.778,column],[.318,.816,column]],.021,copper)
 bench.curve([[0,.338,column],[-.174,.346,column],[-.241,.464,column],[-.246,.842,column],
  [-.139,1.067,1.764]],.021,copper)
 bench.bake()
 const quadrant=node(T,root,'駕駛台・進退桿',-1.051,1.178,1.801)
 const lever=mount(quadrant)
 lever.rod([0,0,0],[0,.211,0],.013,brass,'iron',.018)
 lever.rod([0,.143,0],[0,.166,0],.021,black)
 lever.oval(0,.206,0,.044,.053,.044,red,'clay')
 lever.ring(0,.192,0,.043,.005,gilt,HALF)
 lever.bake()
 const velocity=meter(T,root,light,'speed',.695,1.286,1.656,.151,.217,.334)
 const elevation=meter(T,root,light,'alt',-.695,1.286,1.656,.151,.217,-.334)
 const compass=meter(T,root,light,'rose',1.073,1.293,1.734,.103,.31,.44)
 const paper=new T.Mesh(new T.PlaneGeometry(.68,.36),new T.MeshStandardMaterial({color:0xffdaa2,side:T.DoubleSide,roughness:.91}))
 paper.position.set(-1.49,1.182,1.86);paper.rotation.set(-HALF,0,0);root.add(paper)
 const pinChart=chart(T,root,-1.49,1.185,1.86,.602,.324)
 let heading,rolling=0,mark,alt,notch
 const response=(old,v,k)=>old==null?v:ease(old,v,k)
 return {
  reset(){heading=mark=alt=notch=undefined;rolling=0},
  update(s,dt,eye,day,still){
   // The helm is a follower of the real drive. A camera pan cannot
   // move the wheel or spin the compass. Preserve the original .94 travel.
   root.visible=eye.y>-.61&&eye.y<3.055
   if(!root.visible){heading=s.yaw;rolling=0;mark=alt=notch=undefined;return}
   const h=max(0,min(.5,dt||0)),v=Number.isFinite(s.v)?s.v:0
   const turn=heading==null?0:atan2(sin(s.yaw-heading),cos(s.yaw-heading))
   heading=s.yaw
   rolling=ease(rolling,max(-1,min(1,turn/max(h,.01))),1-Math.exp(-7*h))
   wheel.rotation.z=-.94*rolling
   const a=cog.rotation.z=PI/26-wheel.rotation.z*20/26
   // Pinned slider–crank: fixed rod length, straight slide, no stretching.
   const dx=pin*sin(a),dy=y0-pin*cos(a)-Math.sqrt(L*L-dx*dx)
   arm.position.set(0,dy,z0-.042);arm.rotation.z=-Math.asin(dx/L)
   slide.position.set(0,dy,z0-.042)
   mark=response(mark,speedMark52(v),still?1:1-Math.exp(-11*h))
   alt=response(alt,elevationMark52(s.y),still?1:1-Math.exp(-13*h))
   notch=response(notch,max(-1,min(1,v/(v<0?7.54:52.4))),still?1:1-Math.exp(-7*h))
   quadrant.rotation.x=-.369+.74*notch
   velocity(mark,day);elevation(alt,day);compass(s.yaw-PI,day)
   pinChart(s)
   light.set(eye,day)
  }
 }
}
