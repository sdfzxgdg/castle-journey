// Wind survey on the dry river. The reel stays at the edge of the walking lane.
import * as T from './vendor/three.module.min.js'
import {batch,tau} from './sculpt.mjs.js'
import {height,block} from './atlas.mjs.js'
import {cutPath,cut} from './ore-topology.mjs.js'
import {westState} from './west52.mjs.js'
import {daylight} from './almanac.mjs.js'
const {min,max,sin,cos,hypot,PI}=Math
const ramp=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
const [u,v]=cutPath.at(-1),x=cut.x+u,z=cut.z+v
const brass=0xb57932,cedar=0x6c4227,ink=0x203c43,cream=0xffe5af
const metal=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function envelope(){
 const b=batch()
 const section=(a,k)=>{
  const r=2.25*sin(k*PI)*(1-.21*cos(k*PI))*(1-.028*cos(14*a))
  return [r*cos(a),1.18+k*5.38,r*sin(a)]
 }
 for(let i=0;i<14;i++){
  const a=tau*i/14
  let prev
  for(let j=0;j<=32;j++){
   const k=j/32,row=[]
   for(let l=0;l<=6;l++){
    const angle=a+l*tau/84
    const c=j<3||j>29||j===10||j===23?ink:j===9||j===24?0xe99b39:i%2?cream:0xcb482c
    row.push(b.pt(...section(angle,k),c,.88+.12*sin(PI*l/6)))
   }
   if(prev)b.band(prev,row,false)
   prev=row
   if(j>0&&j<31)b.beam(section(a,k),section(a,k+1/32),.014,0x8c693d,4)
  }
  b.beam(section(a,.17),[.42*cos(a),.59,.42*sin(a)],.019,cedar,4)
 }
 for(const h of [.1,.21,.31,.4,.52,.61])
  b.beam([0,h-.058,0],[0,h+.056,0],.397+h*.095,h===.1||h===.61?ink:brass,16)
 for(let i=-1;i<2;i+=2)for(let j=-1;j<2;j+=2){
  b.beam([.29*i,.04,.29*j],[0,-.52,0],.022,ink)
  b.beam([.29*i,.58,.29*j],[.29*i,1.37,.29*j],.031,brass)
 }
 b.beam([0,1.28,0],[0,1.56,0],.42,ink,14,.56)
 b.ell(0,6.55,0,.24,.11,.24,brass)
 return b.geometry()
}
function station(root){
 const b=batch()
 for(let i=-1;i<=1;i++){
  b.box(.31*i,.054,0,.296,.124,.93,cedar)
  for(let j of [-1,1])b.beam([.31*i,-.48,.39*j],[.31*i,.132,.39*j],.044,ink)
 }
 for(let s of [-1,1]){
  for(let j of [-1,1])b.beam([s*.362,.11,j*.32],[s*.362,.93,0],.062,cedar,8)
  b.beam([s*.30,.79,0],[s*.36,.79,0],.284,ink,20)
  b.beam([s*.47,.79,0],[s*.32,.79,0],.068,brass,10)
 }
 for(let i=0;i<20;i++)b.beam([-.3+.03*i,.79,0],[-.271+.03*i,.79,0],.202,cream,16)
 b.attach(root,metal,'河床測風站・雙腳架和導輪',true)
 const h=batch()
 h.beam([.46,0,0],[.46,.32,0],.042,brass)
 h.beam([.45,.32,0],[.675,.32,0],.051,cedar)
 const handle=h.attach(root,metal,'捲揚把手')
 handle.position.y=.79
 const {x,y,z}=root.position
 block(x,z,.59,y-.26,y+1.29)
 return handle
}
function line(root){
 const g=new T.BufferGeometry(),pts=new T.BufferAttribute(new Float32Array(17*3),3)
 g.setAttribute('position',pts)
 const rope=new T.Line(g,new T.LineBasicMaterial({color:0x574531}))
 root.add(rope);rope.frustumCulled=false
 return (a,b,c)=>{
  for(let i=0;i<=16;i++){
   const k=i/16,d=k*(1-k)
   pts.setXYZ(i,k*a+.04*b*d,.98+k*(b-.98)-.076*b*d,k*c)
  }
  pts.needsUpdate=true
 }
}
const pulse=a=>sin(PI*max(0,min(1,a)))
const blink=a=>max(pulse(a/.5),pulse((a-.76)/.5),pulse((a-1.51)/1.38))
export function north107(scene){
 const y=height(x,z),ox=x+1.37,oz=z+1.69
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
 const g=envelope(),glass=new T.SphereGeometry(.32,14,10)
 const chain=[[ox,oz,0],[7186,1337,63],[7278,1535,57],[7374,1690,70],[7487,1916,54]].map(([a,b,h],i)=>{
  const root=new T.Group()
  root.position.set(a,height(a,b),b);root.visible=false;scene.add(root)
  root.name='山脊測風站 '+i
  const bag=new T.Mesh(g,cloth),scale=i?2.25:1
  root.add(bag);bag.scale.setScalar(scale)
  const light=new T.Mesh(glass,new T.MeshStandardMaterial({color:0xffd38c,emissive:0xff7b21}))
  bag.add(light);light.position.y=.96
  const glow=new T.Mesh(glass,new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xffad4e,blending:T.AdditiveBlending}))
  light.add(glow)
  return {root,bag,light,glow,tether:line(root),handle:station(root),h,i,scale}
 })
 let raised=null,lit=null,turn=0,reply=-Infinity
 function reset(){raised=lit=null;reply=-Infinity;turn=0}
 function near(p,t){
  if(!Number.isFinite(p?.x+p?.y+p?.z+t)||Math.abs(p.y-y)>2.2||hypot(p.x-x,p.z-z)>3.65&&hypot(p.x-ox,p.z-oz)>2.4)return []
  if(lit!==null&&t<lit+17)return []
  return raised===null||lit!==null?[{id:'hoist107',name:'放線升起測風球',note:'看吊籃朝哪裡偏，循風找湖塔。'}]:
   [{id:'light107',name:'向湖塔送出燈號',note:'兩短一長，沿山脊傳信。'}]
 }
 function act(id,p,t){
  if(!id||near(p,t)[0]?.id!==id)return null
  if(id==='hoist107'){
   raised=t;lit=null
   return {look:.39,pitch:-.64,message:'繩索往湖的方向繃緊了。再按 E，向山脊送燈號。',sound:'spool'}
  }
  lit=t
  return {look:.4,pitch:-.655,message:'兩短一長，順著山脊傳向湖塔。回堡後沿橘白測風球飛。',sound:'local'}
 }
 function draw(eye,t,still){
  if(westState.turn!==turn){turn=westState.turn;reply=turn?t:-Infinity}
  const clock=still?0:t,dt=lit===null?-1:t-lit
  for(const {root,bag,light,glow,tether,handle,h,i,scale} of chain){
   root.visible=!!eye&&((eye.x-root.position.x)**2+(eye.z-root.position.z)**2+(eye.y-root.position.y)**2)<600**2
   if(!root.visible)continue
   const k=raised===null?0:ramp((t-raised)/3.8)*(1-ramp((dt-10)/7))
   handle.rotation.x=i?0:k*44
   const a=i?4+2*sin(.39*clock+i):2.4+(.6+.35*daylight.wind)*k*12+.4*sin(clock)*k
   const c=i?8+2.4*sin(.51*clock+i):4.9+k*17
   const b=i?h+1.2*cos(clock*.49+i):2+k*15+.37*k*cos(.88*clock)
   bag.position.set(a,b,c);bag.rotation.z=.03*sin(.8*clock+i)
   tether(a,b-.52*scale,c)
   const flash=max(blink(t-reply-(4-i)*1.25),dt<0?0:blink(dt-1.25*i),i&&!still?blink(((clock+12-i*1.35)%12)-.05)*.42:0)
   light.material.emissiveIntensity=.18+daylight.night*.9+flash*4
   glow.visible=flash>.02;glow.material.opacity=flash*.42;glow.scale.setScalar(1+flash*2.8)
  }
 }
 return {near,act,draw,reset}
}
