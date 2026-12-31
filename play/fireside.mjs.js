import {sill,railHalf,worktop} from './cabin-sills109.mjs.js'
import {galleryRails} from './src/rig/loggia.mjs.js'
import {loaf52} from './cabin-breakfast.mjs.js'
import {ember} from './ember.mjs.js'
import {craft} from './cabin-craft.mjs.js'
import {door,hearth,table,galleryZ,stops52} from './cabin-plan.mjs.js'
const {sin,cos,PI}=Math
const beam=0x60351f,walnut=0x754129,brass=0xe6ac54,iron=0x38312d,green=0x346159,ivory=0xffe2ab,copper=0xcb673e
export function fireside(T,room,light,life){
 const shell=craft(T,room,{daylight:light?.salon})
 const {box:B,oval:O,rod:R,pot:P,ring:H,bake,rnd}=shell
 // Ship knees, paneled bulkhead and illuminated passage.
 for(const side of [-1,1]){
  B(1.87*side,1.5,-2.16,1.67,3,.19,green,'lime')
  for(let j=0;j<7;j++)B(side*(1.2+j*.219),.57,-2.16,.214,1.06,.24,walnut)
  B(side*1.85,1.13,-2.16,1.65,.083,.31,beam)
  B(side*1.05,1.5,-2.16,.21,3,.34,beam)
  for(const y of [.18,2.15,2.71])B(side*1.05,y,-2.16,.24,.093,.37,brass,'iron')
  B(side*.905,2.36,-2.16,.14,.64,.33,beam,'oak',0,0,side*.74)
  for(const z of [.95,-.89])B(side*2.37,2.71,z,.116,.89,.158,beam,'oak',0,0,-side*.88)
  H(side*1.81,1.85,-2.03,.295,.032,brass)
  O(side*1.81,1.85,-2.051,.29,.29,.029,0x234144,'iron')
  for(let k=0;k<8;k++)B(side*1.81,1.85,-2.012,.021,k%2?.32:.46,.014,brass,'iron',0,0,k*PI/8)
 }
 B(0,2.74,-2.16,2.23,.53,.32,beam)
 B(0,2.48,-2.16,2.26,.08,.37,brass,'iron')
 // Dark structural boards are visible in the joints, never the ground below.
 B(0,-.08,-5.47,7.287,.079,6.674,0x372118)
 for(let i=0;i<26;i++){
  const x=(i-12.5)*.28
  B(x,0,-5.47,.278,.11,6.66,[0xb37246,0x9a5b35,0x935033,0xa36441][i%4])
  B(x,3.12,-5.47,.28,.12,6.66,walnut)
 }
 for(const side of [-1,1]){
  B(side*3.714,3.12,-2.856,.418,.11,1.403,walnut)
  for(const [zc,len] of side===1?[[-6.99,3.62]]:[[-6.146,5.306]]){
   B(side*3.54,sill/2,zc,.16,sill,len,green,'lime')
   B(side*3.54,2.86,zc,.16,.53,len,0xe4be83,'lime')
   for(const y of [.177,sill,2.6])B(side*3.52,y,zc,.28,railHalf*2,len+.06,walnut)
   B(side*3.448,sill-.068,zc,.095,.042,len,beam)
   for(let j=0;j<5;j++)B(side*3.451,.38,zc+len*(j-2)/5,.043,.405,.066,walnut)
   for(const y of [1.52,2.13])B(side*3.54,y,zc,.08,.041,len,beam)
   const n=side===1?6:7
   for(let i=0;i<=n;i++)B(side*3.54,(sill+2.6)/2,zc-len/2+i*len/n,.089,2.6-sill,.046,beam)
  }
  for(const z of [-3.48,-5.21,-7.16,-8.64]){
   B(3.48*side,1.55,z,.24,3.04,.174,beam)
   B(3.22*side,2.64,z,.155,.98,.147,walnut,'oak',0,0,-side*.85)
  }
 }
 for(const z of [-2.32,-3.48,-5.21,-7.16,-8.64])B(0,2.954,z,7.18,.231,.204,beam)
 B(0,1.53,-8.75,7.28,3.08,.21,0xe1bc88,'lime')
 B(0,.41,-8.63,7.14,.84,.11,green)
 // Open gallery with a clear central threshold and curved brass rail caps.
 galleryRails(shell)
 for(const side of [-1,1]){
  // The forward return is beyond the stair post, clear of the entry step.
  B(side>0?3.762:3.57,1.53,galleryZ+side*1.29,.14,3,.88,green)
  if(side>0)B(3.657,1.53,-3.45,.212,3,.11,beam)
 }
 // A second, recessed chamfer ties the opening into the outer jambs.
 B(3.668,2.828,galleryZ,.302,.236,1.824,beam)
 B(3.75,2.693,galleryZ,.172,.067,1.81,brass,'iron')
 for(const s of [-1,1]){
  B(3.709,1.374,galleryZ+s*.823,.214,2.678,.107,walnut)
  for(const y of [.23,2.57])B(3.713,y,galleryZ+s*.819,.24,.097,.118,brass,'iron')
 }
 // Recessed firebox with individually arched lintel stones and burnt lining.
 const X=hearth.x
 B(X,1.01,-8.41,2.48,2.03,.4,0x281c19,'lime')
 B(X,.13,-8.01,2.75,.19,1.22,0x655344,'lime')
 for(let j=0;j<10;j++)for(let i=0;i<6;i++){
  const x=(i-2.5)*.328+.106*(j%2)
  B(X+x,.248+.13*j,-8.192,.32,.123,.073,j<4?0x432d26:0x663728,'lime')
 }
 for(const s of [-1,1]){
  for(let j=0;j<6;j++)B(X+1.059*s,.27+.185*j,-8.057,.37,.178,.862, j%2?0x995a3e:0x83452e,'lime')
  B(X+1.071*s,1.277,-8.036,.465,.113,.903,0xbd9066,'lime')
  B(X+1.048*s,1.621,-8.186,.373,.6,.648,0x90432d,'lime')
 }
 B(X,1.75,-8.204,2.25,.41,.49,0x83452e,'lime')
 for(let j=-8;j<=8;j++){
  const a=j*.181
  B(X+1.029*sin(a),1.298+.46*cos(a),-7.921+.0021*Math.abs(j),.189,.35,.609,j%3===0?0xbe7952:0x9f5337,'lime',0,0,-Math.atan2(.46*sin(a),1.029*cos(a)))
 }
 B(X,2.02,-8.02,2.89,.206,1.036,beam)
 B(X,1.916,-7.99,2.77,.067,.961,0xad7048)
 B(X,2.56,-8.29,2.28,.89,.63,0xc3a174,'lime')
 for(const s of [-1,1])B(X+1.07*s,2.54,-8.116,.106,.94,.382,walnut,'oak',0,0,s*.25)
 for(let i=0;i<28;i++){
  O(X+(rnd()-.5)*1.42,.235+rnd()*.05,-7.93+rnd()*.38,.07+rnd()*.062,.042,.076,i%3?0x342321:0xb0421e,'lime')
 }
 for(let j=0;j<4;j++)R([X-.55,.317+j*.043,-7.79-j%2*.146],[X+.49,.306+j*.045,-7.94+j%2*.157],.077,j%2?0x472a1a:0x261919,'oak')
 R([X-.83,1.285,-7.71],[X+.83,1.285,-7.71],.024,iron)
 for(const s of [-1,1]){
  R([X+s*.71,.23,-7.67],[X+s*.71,1.41,-7.67],.034,iron)
  O(X+s*.71,1.421,-7.67,.055,.081,.055,brass,'iron')
 }
 // Vessel profiles are hollow at the lip.
 function kettle(x,y,z,r,c){
  P(x,y,z,r,r*1.46,c,[[0,0],[.68,0],[.83,.07],[1,.41],[.97,.65],[.83,.83],[.61,.93],[.72,.95],[.72,1],[.51,1],[.4,.93]],'iron')
  O(x,y+r*1.46,z,.72*r,.208*r,.72*r,iron,'iron')
  O(x,y+r*1.73,z,.127*r,.14*r,.127*r,brass,'iron')
  H(x,y+r*1.46,z,r*.93,.018,iron)
  R([x-.74*r,y+.58*r,z],[x-1.51*r,y+1.417*r,z],r*.25,c,'iron',r*.107)
 }
 kettle(X+.532,.906,-7.949,.166,iron)
 R([X+.532,1.28,-7.71],[X+.532,1.283,-7.949],.016,iron)
 const bottle=(x,y,z,h,c)=>P(x,y,z,h*.249,h,c,[[.05,0],[.84,0],[1,.08],[1,.55],[.96,.63],[.43,.74],[.39,.92],[.53,.93],[.53,.99],[.31,1],[.3,.85]])
 function mug(x,y,z,c){
  P(x,y,z,.081,.142,c,[[.1,0],[.83,0],[1,.95],[1,1],[.87,1],[.71,.15],[0,.15]])
  H(x+.083,y+.073,z,.048,.012,c,0,0,'clay')
 }
 for(let j=0;j<3;j++){
  const x=X-.91+.249*j
  bottle(x,2.124,-7.82,.26+rnd()*.24,[0x607348,0x2f4544,0xbb7046][j])
 }
 for(let j=0;j<7;j++){
  const x=X+.37+j*.112
  B(x,2.257,-7.79,.094,.266+rnd()*.06,.176,[0x943824,0x2d5956,0x64452e][j%3],'linen',0,0,j===6?-.165:0)
  B(x,2.34,-7.694,.089,.014,.013,brass,'iron')
 }
 // Wall clock, hammer and minute ring.
 O(X,2.52,-7.909,.326,.326,.074,beam)
 H(X,2.52,-7.829,.291,.024,brass)
 O(X,2.52,-7.846,.279,.279,.031,ivory,'clay')
 for(let i=0;i<12;i++){
  const a=i*PI/6
  B(X+.218*sin(a),2.52+.218*cos(a),-7.809,.015,.054,.016,iron,'iron',0,0,-a)
 }
 const hands=[.141,.193].map((len,i)=>{
  const pivot=new T.Group();room.add(pivot);pivot.position.set(X,2.52,-7.793+i*.007)
  const hand=new T.Mesh(new T.BoxGeometry(i?.012:.021,len,.012),new T.MeshStandardMaterial({color:iron,roughness:.47}))
  hand.position.y=len*.5;pivot.add(hand);return pivot
 })
 O(X,2.52,-7.769,.029,.03,.022,brass,'iron')
 // Mortised galley cabinet. Keep the original face and aisle clearance.
 const y=worktop
 B(3.078,.099,-6.973,.651,.09,2.793,0x30231d)
 B(3.079,(.14+y-.083)/2,-6.973,.72,y-.223,2.87,green)
 B(3.019,y-.046,-6.973,.874,.092,2.991,0xb6703d)
 B(2.59,y-.066,-6.973,.027,.018,2.962,walnut)
 for(let j=0;j<5;j++){
  const z=-8.099+j*.551
  B(2.696,.358,z,.067,.412,.515,0x295448)
  B(2.659,.358,z,.023,.326,.411,0x47736a)
  for(const k of [-1,1])B(2.651,.358+.175*k,z,.024,.031,.442,0x52816d)
  R([2.65,.447,z-.119],[2.605,.447,z-.119],.016,iron)
  O(2.598,.447,z-.119,.024,.034,.034,brass,'iron')
 }
 // A bracket on each end of the rail transfers the load to the overhead
 // frames. Cast pans have a rolled return, a bowl and a dark tinned lining.
 for(const z of [-7.16,-5.21]){
  R([3.18,2.44,z],[3.18,2.87,z],.022,iron)
  B(3.18,2.85,z,.168,.04,.135,iron,'iron')
  R([3.18,2.44,z],[3.434,2.669,z],.019,iron)
 }
 R([3.18,2.44,-7.836],[3.18,2.44,-5.175],.027,iron)
 for(let j=0;j<5;j++){
  const z=-7.737+j*.519,r=[.173,.216,.181,.222,.159][j],h=1.737+.078*Math.sin(j*4.121)
  const coat=j%3===1?iron:copper
  H(3.18,2.44,z,.049,.011,brass,0,PI/2)
  R([3.18,2.401,z],[3.18,h+r*.73,z],.019,iron)
  R([3.18,2.317,z],[3.18,h+r+.061,z],.032,walnut,'oak')
  R([3.18,h+r+.08,z],[3.18,h+r+.035,z],.034,brass)
  const lathe=new T.LatheGeometry([[0,0],[.61,0],[.74,.06],[.87,.33],[.96,.8],[1,1],[.943,1],[.84,.48],[.71,.199],[.61,.17],[0,.17]].map(([a,b])=>new T.Vector2(a,b)),28)
  shell.add(lathe,3.197,h,z,r,.112,r,coat,'iron',0,0,PI/2)
  H(3.085,h,z,r*.976,.007,brass,0,PI/2)
  O(3.174,h,z,.005,r*.639,r*.639,0x48372e,'iron')
 }
 B(2.56,1.13,-8.435,1.69,2.19,.34,beam)
 for(let j=0;j<3;j++){
  const sy=.824+j*.493
  B(2.473,sy,-8.22,1.69,.068,.399,walnut)
  R([1.675,sy+.105,-8.048],[3.269,sy+.105,-8.048],.012,brass)
  for(const x of [1.675,3.269])R([x,sy+.033,-8.048],[x,sy+.108,-8.048],.013,brass)
  for(let i=0;i<6;i++)bottle(1.824+i*.237,sy+.034,-8.17,.204+rnd()*.207,[green,0xab5f33,ivory,0x546778][(i+j)%4])
 }
 kettle(3,y,-6.23,.183,copper)
 for(let i=0;i<4;i++)P(3.03,y+i*.032,-7.15,.193,.094,ivory,[[0,0],[.65,.16],[1,.74],[.98,.93],[.63,.24],[0,.18]])
 // Work table, bench, runner, crusty loaf and a pair of enamel cups.
 const {x:L,z:Z}=table
 B(L,.823,Z,1.317,.111,1.925,0xad6b37)
 for(const s of [-1,1]){
  for(const u of [-1,1]){
   B(L+s*.537,.434,Z+u*.806,.123,.809,.115,walnut)
   B(L+s*.32,.263,Z+u*1.083,.094,.451,.094,beam)
  }
  B(L,.492,Z+s*1.093,.94,.097,.424,0xb1693a)
 }
 B(L,.89005,Z,.376,.0229,1.935,0x8e3430,'linen')
 for(const s of [-1,1])B(L+.149*s,.9017,Z,.019,.0003,1.932,ivory,'linen')
 mug(L+.385,.88,Z+.55,ivory);mug(L-.401,.88,Z-.491,green)
 loaf52(T,room,light,shell)
 bottle(L-.33,.88,Z+.49,.414,0x2c5351)
 for(let j=0;j<11;j++){
  const a=j*2.39,x=L-.33+.191*sin(a),z=Z+.49+.187*cos(a),y=1.46+.137*rnd()
  R([L-.33,1.273,Z+.49],[x,y,z],.005,green)
  for(let k=0;k<5;k++)O(x+.03*sin(1.257*k),y,z+.03*cos(1.257*k),.027,.021,.03,j%3?ivory:0xe58d30,'linen')
 }
 for(const [w,d,c,y] of [[2.146,3.82,0x682722,.061],[2.054,3.72,0xde9d59,.066],[1.97,3.64,0x94483c,.071],[1.76,3.43,0x235559,.076]]){
  B(.18,y,-4.767,w,.006,d,c,'linen')
 }
 for(let j=0;j<7;j++){
  const z=-6.178+j*.47
  for(const s of [-1,1])for(const side of [-1,1]){
   B(.18+s*.132,.083,z+side*.095,.32,.005,.033,0xd6ac71,'linen',0,side*s*.633)
   B(.18+s*.702,.083,z+side*.095,.203,.005,.041,0xb35737,'linen',0,-side*s*.821)
  }
 }
 // Uncover a fifth enamel sector only after the walker has connected it.
 const Xd=door.x
 for(const side of [-1,1]){
  B(Xd+side*.826,1.278,-8.483,.174,2.53,.297,beam)
  for(const y of [.192,2.306])B(Xd+side*.826,y,-8.483,.218,.15,.342,0x9b6946)
 }
 B(Xd,2.49,-8.483,1.871,.169,.324,beam)
 for(let j=0;j<9;j++)B(Xd+(j-4)*.164,1.223,-8.534,.161,2.31,.154,j%2?0x226062:0x305858)
 for(const y of [.259,.975,2.273])B(Xd,y,-8.418,1.477,.11,.096,0x214243)
 for(const x of [-.641,.641])B(Xd+x,1.217,-8.408,.097,2.245,.091,0x294a40)
 for(const y of [.453,2.067]){
  B(Xd-.513,y,-8.334,.39,.068,.043,iron,'iron')
  for(let i=0;i<3;i++)O(Xd-.617+i*.108,y,-8.296,.019,.019,.016,brass,'iron')
 }
 B(Xd+.492,1.045,-8.339,.155,.32,.066,brass,'iron')
 O(Xd+.493,1.109,-8.254,.083,.084,.074,brass,'iron')
 H(Xd,1.667,-8.325,.38,.049,brass)
 B(Xd,2.087,-8.26,.088,.088,.068,ivory,'iron',0,0,PI/4)
 const dial=new T.Group();dial.position.set(Xd,1.667,-8.323);room.add(dial)
 const dials=[4,5].map(n=>{
  const g=new T.Group();dial.add(g);g.visible=n===4
  for(let i=0;i<n;i++){
   const color=stops52[i].color,a=2*PI/n
   const m=new T.Mesh(new T.RingGeometry(.065,.359,25,1,PI/2-a/2+i*a+.019,a-.038),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.15}))
   g.add(m)
   for(let k=0;k<=i;k++){
    const a0=PI/2+i*a+(k-.5*i)*.098
    const stud=new T.Mesh(new T.SphereGeometry(.0093,8,5),new T.MeshStandardMaterial({color:ivory,emissive:ivory,emissiveIntensity:.09}))
    stud.position.set(.285*cos(a0),.285*sin(a0),.012);g.add(stud)
   }
  }
  return g
 })
 O(Xd,1.667,-8.288,.079,.079,.07,brass,'iron')
 // Emitters are pooled by floor in cabin-light.
 const shade=new T.MeshBasicMaterial({color:0xffd897})
 for(const [x,z] of [[-2.08,-4.72],[1.42,-5.43],[1.73,.25]]){
  const y=x<0?2.056:2.373
  R([x,2.961,z],[x,y+.087,z],.012,iron)
  P(x,y,z,.263,.17,green,[[1,0],[.93,.25],[.54,.51],[.26,1],[0,1]],'iron')
  H(x,y,z,.264,.014,brass,PI/2)
  const globe=new T.Mesh(new T.SphereGeometry(.096,16,10),shade)
  globe.position.set(x,y-.045,z);room.add(globe)

 }
 for(let j=0;j<6;j++){
  const x=-2.724+.23*j,h=.123+.107*rnd()
  R([x,2.842,-3.445],[x,2.58,-3.445],.006,0xce9a51)
  for(let i=0;i<9;i++)O(x+.058*sin(2.4*i),2.54-h*rnd(),-3.447+.066*cos(i*2.4),.027,h*.71,.032,i%2?0x8d943b:0x728047,'linen',sin(i)*.37,0,cos(i)*.46)
 }
 bake()

 // Local contact under the bench, cabinetry and firebox. Keep the window view clear.
 const contact=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;void main(){vec2 q=st*st;gl_FragColor=vec4(.069,.024,.017,.48*(1.-smoothstep(.05,1.,dot(q,q))));}'})
 const patch=new T.PlaneGeometry()
 for(const [x,z,w,d] of [[L,Z,2.52,3.54],[3.15,-7.02,1.85,3.1],[2.35,-8.11,2.49,1.8],[X,-8,3.59,2.36]]){
  const o=new T.Mesh(patch,contact);o.position.set(x,.061,z);o.scale.set(w,d,1);o.rotation.x=-PI/2;room.add(o)
 }
 const keeper=ember(T,room,X)
 let angle=0,target=0
 return {turn(i,fifth=i===4){
   dials[0].visible=!fifth;dials[1].visible=fifth
   target=-i*PI*2/(fifth?5:4);life?.turn(i)
  },stoke(){keeper.feed();life?.stoke()},animate(time,dt,x,z,y){
  const h=life?.hour??11.18
  hands[0].rotation.z=-PI*h/6
  hands[1].rotation.z=-PI*2*(h%1)
  keeper.move(time,dt,x,z,y)
  angle+=Math.atan2(sin(target-angle),cos(target-angle))*(1-Math.exp(-10*dt));dial.rotation.z=angle
 },get mood(){return keeper.mood},get heat(){return keeper.heat}}
}
