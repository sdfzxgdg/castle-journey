// Motifs only, original meshes. UW send-off: https://www.ghibli.jp/info/007264/
// Coastal signal and toy boat: https://kinro.ntv.co.jp/article/detail/20190826
// https://eiga-square.jp/title/gake_no_ue_no_ponyo/character/2
import * as T from '../vendor/three.module.min.js'
import {batch,sin,cos,tau} from '../sculpt.mjs.js'
import {shore104 as S} from '../shore104.mjs.js'
const cream=0xffe6b2,red=0xba3826,ink=0x213c47,brass=0xc58b40
const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71})
function group(parent,x,y,z,name){
 const o=new T.Group();o.position.set(x,y,z);o.name=name;parent.add(o);return o
}
function glow(parent,x,y,z,r){
 const g=group(parent,x,y,z,'回信燈')
 const geo=new T.SphereGeometry(r,10,6)
 for(const k of [1,2.6]){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:k===1?0xfffce7:0xffc56b,transparent:true,depthWrite:false,opacity:k===1?1:.24,blending:T.AdditiveBlending,fog:false}))
  m.scale.setScalar(k);g.add(m)
 }
 g.visible=false;return g
}
function ferry(parent,x,y,z,size){
 const g=group(parent,x,y,z,'海上郵船'),b=batch()
 g.scale.setScalar(size)
 for(const s of [-1,1]){
  const deck=(i,l,w,h)=>[l,h,w*s]
  const cuts=[[-42,3],[-33,7],[27,7],[39,4],[48,.1]]
  for(let i=1;i<cuts.length;i++){
   const [a,c]=cuts[i-1],[d,e]=cuts[i]
   const h=i===4?9:7
   b.quad(deck(0,a,c,7),deck(0,d,e,h),deck(0,d*.93,e*.82,-2),deck(0,a*.93,c*.82,-2),ink)
   b.quad(deck(0,a,c,7),deck(0,d,e,h),[d,h,0],[a,7,0],0x976245)
  }
  b.beam([s*28,7,0],[s*28,24,0],.37,brass,6,.19)
  b.beam([s*28,24,0],[0,36,0],.08,ink,4)
  b.beam([s*8,14,0],[s*8,21,-1],2.4,red,10)
  b.beam([s*8,21,-1],[s*8,23,-1.28],2.4,ink,10)
 }
 for(let j=0;j<2;j++){
  const l=24-6*j
  b.box(0,9+j*4,0,l*2,4,12-j*2,cream)
  b.box(0,11+j*4,0,l*2+2,.65,13-j*2,0x4b696b)
  for(let i=-l+2;i<l;i+=3)b.box(i,9+j*4,0,1.7,1.52,12.18-j*2,ink)
 }
 b.beam([0,15,0],[0,39,0],.48,cream,8,.28)
 b.beam([-4,35,0],[4,35,0],.24,cream)
 b.attach(g,material,'雙煙囪郵船',true)
 const light=glow(g,0,38,0,6.2)
 const f=batch();f.box(3,0,0,6,4,.1,red);f.box(3,0,0,1.5,4.1,.12,cream)
 const flag=f.attach(g,material,'船上答旗')
 return(t,age,lift)=>{
  g.position.set(x+sin(t*.021)*8*size,y+.24*size*sin(t*1.7),z)
  g.rotation.x=.026*sin(t*.98)
  light.visible=S.pulse(age-2.35)||age>=2.46&&age<3.28
  flag.visible=lift>0;flag.position.y=17+15*lift
 }
}
function cloth(g,upper){
 const geo=new T.PlaneGeometry(1.46,1.02,12,8)
 geo.translate(.73,0,0)
 const p=geo.attributes.position,colors=[]
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){
  const border=Math.min(i,5-i,j,5-j)
  colors.push(...(upper?((i<3)===(j<3)?[204,40,35]:[255,244,215]):
   border===0?[19,61,123]:border===1?[255,244,215]:[204,40,35]),255)
 }
 const tex=new T.DataTexture(Uint8Array.from(colors),6,6,T.RGBAFormat)
 tex.colorSpace=T.SRGBColorSpace;tex.flipY=true;tex.needsUpdate=true
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}))
 m.name=upper?'U 旗':'W 旗';g.add(m)
 return(t,lift)=>{
  m.position.set(.097,(upper?2.18:.99)+lift*3.05,0)
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)
   p.setZ(i,.119*u*sin(u*6-t*4+.54*p.getY(i)))
  }
  p.needsUpdate=true
 }
}
export function flags104(o){
 const Y=o.y(-40,42.6),g=group(o.frame,-40,Y,42.6,'送船旗桿'),b=batch()
 b.beam([0,-.21,0],[0,.17,0],.29,0x64584b,10,.24)
 b.beam([0,.17,0],[0,6.1,0],.092,cream,10,.052)
 b.ell(0,6.15,0,.094,.11,.094,brass)
 for(const s of [-1,1])b.beam([s*.104,.48,0],[s*.104,6.02,0],.01,0xc59d66,5)
 for(const h of [.48,6.02])b.beam([-.12,h,0],[.12,h,0],.026,brass)
 b.beam([-.2,1.1,0],[.06,1.1,0],.04,ink)
 b.attach(g,material,'升降索')
 o.solid(-40,42.6,.097,Y-.1,Y+6)
 const u=cloth(g,true),w=cloth(g,false),boat=ferry(o.frame,91,0,843,1)
 const signal=glow(o.frame,61.4,196.23,16,.13)
 const l=batch()
 l.beam([61.4,195,16],[61.4,196.23,16],.063,ink)
 l.beam([61.4,196.23,16.12],[61.4,196.23,16],.17,brass,12)
 l.attach(o.frame,material,'南窗信號機')
 o.motions.push((a,t,p,d)=>{
  const manual=S.signal('tower104',p,t)
  const age=Math.min(manual,Math.hypot(p.x-9542,p.z-2848)<3&&S.raised?S.elapsed('uw104',t):Infinity)
  signal.visible=S.pulse(manual)
  if(!(d>160**2)){u(t,S.lift(t));w(t,S.lift(t))}
  boat(t,age,S.lift(t-2.35))
 })
}
export function kitchen104(room){
 const props=group(room,0,0,0,'山坡小屋・玩具和晚餐')
 const b=batch(),lids=[],steam=[]
 const boat=ferry(room,46,-41.14,420,.66)
 const pail=group(props,5.69,0,.32,'紅水桶'),bucket=batch()
 bucket.beam([0,0,0],[0,.387,0],.178,red,20,.234,false)
 bucket.beam([0,.36,0],[0,.383,0],.243,red,20,.243,false)
 bucket.beam([0,.298,0],[0,.313,0],.22,0x508fa0,20)
 for(let i=0;i<14;i++){
  const P=a=>[.24*cos(a),.303+.16*sin(a),.174*sin(a)]
  bucket.beam(P(i*tau/28),P((i+1)*tau/28),.009,ink,5)
 }
 bucket.attach(pail,material,'琺瑯提桶')
 const toy=group(pail,0,.318,0,'上發條'),ship=batch()
 ship.ell(.086,0,0,.046,.021,.085,red,10)
 ship.box(.086,.013,0,.077,.018,.103,cream)
 ship.box(.086,.04,.006,.049,.04,.05,0xf3b644)
 ship.beam([.086,.02,-.036],[.086,.073,-.036],.014,ink)
 ship.attach(toy,material,'木玩具')
 const vapor=new T.SphereGeometry(1,8,5)
 for(let j=0;j<2;j++){
  const x=-1.52+j*.421,z=1.554-.175*j
  for(let k=0;k<2;k++){
   b.ell(x-.046,.968+k*.012,z-.046+k*.057,.071,.012,.045,0xe28569,13,5)
   b.ell(x-.046,.975+k*.012,z-.046+k*.057,.057,.008,.037,0xfcb19a,12,5)
  }
  b.ell(x+.057,.966,z-.04,.06,.011,.043,0xfff3cf,12,5)
  b.ell(x+.057,.976,z-.04,.031,.014,.028,0xffab25,12,5)
  for(let i=0;i<7;i++)b.ell(x+.042+.038*cos(i*2),.965,z+.058+.019*sin(i*3),.012,.007,.009,i%2?0x547840:0xacc47a)
  const lid=batch()
  lid.beam([0,0,-.157],[0,.04,-.157],.161,cream,20,.12)
  lid.beam([0,.018,-.157],[0,.025,-.157],.146,red,20,.14)
  lid.beam([0,.04,-.157],[0,.067,-.157],.025,red,12,.04)
  const l=lid.attach(props,material,'湯麵蓋')
  l.position.set(x,.958,z+.157);lids.push(l)
  for(let i=0;i<4;i++){
   const s=new T.Mesh(vapor,new T.MeshBasicMaterial({color:0xfff7dc,transparent:true,opacity:0,depthWrite:false}))
   props.add(s);steam.push({s,i,x,z,j})
  }
 }
 b.beam([2.249,.889,3.23],[2.249,.966,3.23],.138,ink,12,.105)
 b.beam([2.249,.96,3.23],[2.249,1.17,3.23],.044,brass)
 b.beam([2.249,1.17,3.12],[2.249,1.17,3.37],.109,ink,16,.164)
 for(const z of [3.12,3.37])b.beam([2.249,1.17,z-.014],[2.249,1.17,z+.014],z<3.2?.11:.17,brass,16)
 b.beam([2.249,1.17,3.09],[2.249,1.17,3.115],.074,cream,14)
 b.attach(props,material,'晚餐與信號燈')
 const light=glow(props,2.249,1.17,3.08,.076)
 const clamp=x=>Math.min(1,Math.max(0,x))
 return(t,d,p)=>{
  props.visible=d<65
  const age=S.signal('seaLamp104',p,t)
  boat(t,age,0)
  if(!props.visible)return
  light.visible=S.pulse(age)
  const wind=Math.min(7,S.elapsed('seaToy104',t))/7
  toy.rotation.y=2*tau*(2*wind-wind*wind)
  toy.position.y=.318+.009*sin(6*t)*(1-wind)
  const a=S.elapsed('seaMeal104',t)
  for(let j=0;j<2;j++){
   const u=clamp((a-.23*j)*1.6)*clamp((10+.17*j-a)*1.3)
   lids[j].rotation.x=1.81*u*u*(3-2*u)
  }
  for(const {s,i,x,z,j} of steam){
   s.visible=a>.45+j*.23&&a<9.3
   if(!s.visible)continue
   const k=((a-j*.23)*.71+i*.25)%1
   s.position.set(x+.03*sin(4*k+i),1+.36*k,z+.018*cos(i+t))
   s.scale.set(.022+.023*k,.05+.029*k,.023)
   s.material.opacity=.18*sin(tau*.5*k)*clamp((a-.45)*2)*clamp(9.3-a)
  }
 }
}
