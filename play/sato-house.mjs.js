import {farmBenches} from './art/window-bench109.mjs.js'
import {handwheel52,windowSeats52,shoji52} from './art/paddy52-joinery.mjs.js'
import {batch} from './sculpt.mjs.js'
import {createModel as sootFamily} from './assets/actors/soot-r46/model.mjs.js'
import {villageState as v} from './sato-household.mjs.js'
import {smooth} from './animal.mjs.js'
const {min,max,hypot,sin,cos,exp,PI,abs}=Math
const blue=0x3e6762,brass=0xac763b,ink=0x353739,wood=0x75412b,red=0xa53c26,paper=0xede0b8
function sootAtHome(T,parent){
 // Use just the soot body, without the bath's sugar, equipment or carrying pose.
 const g=new T.Group();g.name='舊樑上的小煤球';parent.add(g)
 let models=null
 const path=[
  [-31.6,.234,-53.37,-32.9,.258,-53.66,-35.51,.703,-54.63],
  [-31.12,.211,-53.32,-32.7,.241,-53.51,-34.994,1.461,-54.64],
  [-30.413,.253,-53.34,-29.851,.263,-53.528,-28.968,.265,-53.034],
  [-32.119,2.547,-53.428,-32.2,2.704,-54.23,-33.6,2.958,-54.45],
  [-30.152,2.699,-53.397,-29.153,2.591,-53.353,-28.91,3.096,-54.23],
  [-24.66,3.613,-57.778,-25.151,3.642,-57.886,-26.979,3.749,-57.95],
  [-24.126,3.595,-57.554,-24.577,3.624,-56.894,-25.875,4.416,-55.779],
  [-25.26,6.215,-58.828,-24.41,6.129,-59.162,-24.159,6.652,-59.72],
  [-24.41,6.215,-58.828,-25.813,6.225,-58.729,-27.37,6.471,-58.773]]
 function setup(){
  const source=sootFamily(T)
  models=path.map((p,i)=>{
   const m=source.actors[i%3].body.clone()
   m.name='探頭的小煤球 '+(i+1);g.add(m)
   const iris=m.children.filter(child=>child.name==='眼珠')
   return {p,m,iris,size:i%3===2?.153:.118,phase:0}
  })
 }
 return (t,dt,x,y,z)=>{
  g.visible=hypot(x+28,y-2,z+56)<18
  if(!g.visible)return
  if(!models)setup()
  for(let [i,n] of models.entries()){
   const {p,m,size}=n
   if(i<5?y>4.69:y<1.467){m.visible=false;continue}
   m.visible=true
   const away=i<5?v.opened:i<7?v.sprout:v.loft
   const d=hypot(x-p[0],z-p[2],y-.93-p[1])
   if(away)n.phase=min(1,n.phase+dt*(.711+.187*sin(i)))
   else n.phase=0
   const f=smooth(.083+.118*(i%3),1,n.phase)
   const c=(1-f)*(1-f),b=2*f*(1-f),a=f*f
   const px=p[0]*c+p[3]*b+p[6]*a,py=p[1]*c+p[4]*b+p[7]*a,pz=p[2]*c+p[5]*b+p[8]*a
   const bob=sin(t*3.26+i*5.517),lift=.117*abs(sin(PI*f*7))*sin(PI*f)
   m.position.set(px,py+lift+.014*bob,pz)
   const r=size*(1+.067*bob)
   m.scale.set(size,r,size)
   m.rotation.set(max(-.48,min(.51,(py-y-.795)*.347)),Math.atan2(x-px,z-pz),.213*sin(t*5.627+i))
   for(const o of n.iris)o.position.x+=.008*sin(t*1.435+i)-.008*sin((t-dt)*1.435+i)
  }
 }
}
function steam(T,group){
 const geo=new T.PlaneGeometry(1,1)
 const mist=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{},
  vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;void main(){float d=length(2.*v-1.);float a=.154*(1.-smoothstep(.11,.91,d));gl_FragColor=vec4(.929,.92,.865,a);}`})
 const object=new T.InstancedMesh(geo,mist,15),tmp=new T.Object3D()
 object.name='茶壺與木蓋下的蒸氣';object.frustumCulled=false;group.add(object)
 return(t,camera)=>{
  object.visible=v.tea>0||v.spritz>0
  if(!object.visible)return
  let j=0
  for(const [x,y,z,n,intensity] of [[-34.273,1.016,-56.826,6,min(1,v.tea*.34)],[-38.058,1.629,-61.165,9,min(1,v.spritz)]]){
   if(!intensity)continue
   for(let i=0;i<n;i++){
    const a=(i/n+t*.411)%1,k=sin(PI*a)*intensity
    const d=(n===6?.208:.349)*k*(.39+.72*a)
    tmp.position.set(x+k*.071*sin(t*1.481+a*7),y+a*(n===6?.639:.928),z+.047*cos(6*a+t))
    tmp.quaternion.copy(camera.quaternion);tmp.scale.set(d,d*1.643,1);tmp.updateMatrix()
    object.setMatrixAt(j++,tmp.matrix)
   }
  }
  object.count=j;object.instanceMatrix.needsUpdate=true
 }
}
function weatherJournal(T,g,mat){
 const cover=batch(),sheet=batch()
 cover.box(0,0,0,.45,.039,.357,0x3e5344)
 for(let i=0;i<5;i++)cover.box(0,.025+i*.005,0,.432,.004,.343,i%2?paper:0xcdb588)
 for(let i=-1;i<=1;i++){
  cover.beam([i*.132,.059,-.107],[i*.132-.057,.06,.042],.004,0x47713b,4)
  for(let s of [-1,1])cover.ell(i*.132+s*.013-.021,.057,-.066,.029,.003,.045,[0xa05234,0x7a8c28,0xc99837][i+1],7,4,-.416*s)
  for(let j=0;j<5;j++)cover.box(i*.13,.056,.054+j*.016,.084-.011*cos(j*7),.002,.004,0x695534)
 }
 const bottom=cover.attach(g,mat,'田野手帳')
 bottom.position.set(-24.791,4.463,-53.687)
 sheet.box(.223,.024,0,.442,.027,.348,0x35553e)
 sheet.box(.223,0,0,.431,.018,.332,paper)
 sheet.box(.313,.041,0,.047,.021,.354,0x966335)
 for(let i=0;i<9;i++)sheet.box(.233,-.012,i*.019-.11,.261+.034*sin(i*2.99),.004,.004,0x81563b)
 const top=sheet.attach(g,mat,'打開手帳')
 top.position.copy(bottom.position);top.position.x-=.225;top.position.y+=.061
 return ()=>{top.rotation.z=v.album*2.937}
}
function sluices(T,parent,mat){
 const sluices=[]
 for(const [i,sign] of [-1,1].entries()){
  const slide=batch(),crank=batch(),rope=batch()
  for(let j=0;j<4;j++)slide.box(0,.054+j*.12-(j===3?.003:0),0,1.66,j===3?.112:.118,.129,j%2?0x705239:0x613d25)
  for(let s of [-1,1]){
   slide.box(s*.637,.229,.079,.089,.471,.043,ink)
   for(let j=0;j<3;j++)slide.ell(s*.636,.051+j*.183,.106,.018,.016,.022,brass,6,3)
   rope.beam([.504*s,0,0],[.504*s,1,0],.023,0x886a4a)
  }
  handwheel52(crank)
  const board=slide.attach(parent,mat,'木水閘',true),handle=crank.attach(parent,mat,'動輪與搖柄',true),pull=rope.attach(parent,mat,'提繩')
  board.position.set(sign*6.399,.023,-19.42);handle.position.set(board.position.x-sign*1.32,.921,board.position.z);handle.rotation.order='YXZ';handle.rotation.y=-sign*1.571;pull.position.copy(board.position)
  sluices.push({i,board,handle,pull})
 }
 return ()=>{
  for(let {i,board,handle,pull} of sluices){
   const d=v.lift[i]
   handle.rotation.z=d*12.549;board.position.y=.021+d*.369;pull.position.y=board.position.y+.429;pull.scale.y=.923-pull.position.y
  }
 }
}
export function houseAndFarm(T,group){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.768,side:T.DoubleSide})
 const yard=new T.Group(),home=new T.Group();group.add(home,yard)
 const waterMat=new T.MeshStandardMaterial({color:0x89ac9c,roughness:.123,metalness:.07})
 const lever=batch(),cover=batch(),cot=batch()
 lever.beam([0,0,0],[-.132,.171,0],.032,ink,10)
 lever.beam([-.132,.171,0],[-.498,-.319,0],.034,ink,10)
 lever.beam([-.498,-.319,0],[-.51,-.623,0],.041,wood,9)
 lever.beam([0,0,-.147],[0,0,.151],.053,brass,10)
 cover.ell(0,0,0,.344,.054,.391,wood,14,5)
 cover.box(0,.064,0,.423,.107,.099,wood)
 cot.ell(0,0,0,.692,.107,.454,0x477571,16,9,.0,.033)
 for(let i=0;i<7;i++)cot.beam([-.431+i*.136,.085,-.243],[-.431+i*.136,.085,.246],.016,paper,6)
 const pivot=lever.attach(home,mat,'手壓井',true),lid=cover.attach(home,mat,'灶間的木鍋蓋',true),quilt=cot.attach(home,mat,'閣樓的被子',true)
 pivot.position.set(-36.5458,1.559,-50.42053);lid.position.set(-38.06,1.656,-61.16);quilt.position.set(-23.642,3.621,-57.792)
 const bucket=new T.Mesh(new T.CylinderGeometry(.295,.295,.026,18),waterMat)
 bucket.scale.set(.711,1,.835);bucket.position.set(-36.173,.246,-50.42);home.add(bucket)
 const stream=new T.Mesh(new T.CylinderGeometry(.018,.027,1,8),new T.MeshBasicMaterial({color:0xcde6e0,transparent:true,opacity:.678,depthWrite:false}))
 stream.position.set(-36.212,.749,-50.423);home.add(stream)
 const ripples=new T.InstancedMesh(new T.SphereGeometry(.014,6,4),waterMat,10)
 ripples.frustumCulled=false;home.add(ripples);const tmp=new T.Object3D()
 windowSeats52(home,mat)
 for(const step of farmBenches)step.mesh(home,mat,'里山書桌・看田踏台')
 const screens=[]
 for(let s of [-1,1]){
  const b=batch()
  b.box(0,1.457,0,.792,2.373,.03,paper)
  for(let j=-2;j<=2;j++)b.box(j*.192,1.47,.024,.026,2.55,.058,wood)
  for(let i=0;i<=10;i++)b.box(0,.169+i*.252,.024,.793,.032,.056,wood)
  b.box(0,.313,.017,.788,.386,.061,wood)
  shoji52(b,s)
  const m=b.attach(home,mat,'玄關拉門',true);m.position.set(-31+s*.93,0,-53.359)
  screens.push({m,s})
 }
 const smoke=steam(T,home),ash=sootAtHome(T,home),book=weatherJournal(T,home,mat),lift=sluices(T,yard,mat)
 return (t,dt,x,y,z,camera)=>{
  yard.visible=hypot(x,y,z+19)<113;home.visible=hypot(x+31,y,z+56)<55
  if(yard.visible)lift()
  if(!home.visible)return
  const pulse=4.3-v.water
  pivot.rotation.z=v.water>0?-.383*(1-cos(pulse*6.4)) * smooth(0,.51,pulse)*smooth(0,.682,v.water):0
  bucket.position.y=.221+.313*v.bucket;bucket.scale.x=.711*(.77+.238*v.bucket);bucket.scale.z=.835*(.77+.233*v.bucket)
  bucket.visible=v.bucket>.002
  stream.visible=ripples.visible=v.water>.184&&pulse>.184
  if(stream.visible){
   stream.position.y=(1.221+bucket.position.y)/2
   stream.scale.y=1.227-bucket.position.y;stream.scale.x=stream.scale.z=1+.16*sin(t*37)+.107*sin(t*19)
   for(let i=0;i<10;i++){
    const c=(t*3.612+i*.313)%1
    tmp.position.set(stream.position.x+.129*sin(i*2.398)*c,bucket.position.y+.077*4*c*(1-c),stream.position.z+.137*cos(i*2.398)*c)
    tmp.scale.setScalar(1.01-.765*c);tmp.updateMatrix();ripples.setMatrixAt(i,tmp.matrix)
   }
   ripples.instanceMatrix.needsUpdate=true
  }
  const steamRise=smooth(0,.613,v.spritz)*smooth(0,.6,3.4-v.spritz)
  lid.position.y=1.656+steamRise*.329;lid.position.z=-61.16+steamRise*.286;lid.rotation.x=steamRise*.605
  const lifted=v.blanket
  quilt.rotation.z=.24*lifted;quilt.position.x=-23.642+lifted*.406
  for(let {m,s} of screens)m.position.x=-31+s*(.977+.786*v.latch)
  book();smoke(t,camera);ash(t,dt,x,y,z)
 }
}
