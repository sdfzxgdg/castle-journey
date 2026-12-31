// Two optional stops in the existing lake tower. The folio is cantilevered
// from the window piers beyond the stair rail. The scale sits on the coping.
// Both leave the original traversable floor, saved positions and vane intact.
import * as T from './vendor/three.module.min.js'
import {bind123} from './art/folio123.mjs.js'
import {finishTower,handwork,timber,patina} from './art/spire-finish123.mjs.js'
import {batch,tau,shade} from './sculpt.mjs.js'
import {keep,gallery,stairAt,towerFloor} from './west52-ground.mjs.js'

const {sin,cos,atan2,hypot,abs,PI,min,max}=Math
const cedar=0x73412a,edge=0xa05a32,iron=0x26363b,gold=0xe0a649,bronze=0x947345
const cream=0xffe7af,teal=0x267071,leather=0x863127
const index=gallery.turn*1.25,mid=keep.y+(index+1)*gallery.rise,top=keep.y+gallery.h
const axis=PI+PI/8,ux=cos(axis),uz=sin(axis)
const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
function place(scene,name,r,y,x,z){
 const g=new T.Group()
 g.name=name;g.position.set(keep.x+x*r,y,keep.z+z*r)
 g.rotation.y=atan2(x,z);g.visible=false;scene.add(g)
 return g
}
function shelf(root,mat){
 const b=batch()
 // A narrow reading bay bridges the two sides of an existing window.
 for(const s of [-1,1]){
  const x=1.57*s
  b.box(x,1.27,1.55,.17,.23,3.87,cedar)
  b.beam([x,1.19,-.21],[x,-1.1,3.265],.081,iron,8)
  b.box(x,.32,3.265,.29,3.36,.27,cedar)
  for(const y of [-1.07,1.23])b.box(x,y,3.23,.37,.28,.4,bronze)
  b.box(x,2.21,.28,.125,1.86,.53,edge)
  b.box(x,2.16,.004,.088,1.71,.061,cedar)
  for(const y of [1.5,2.83,3.07])b.box(x,y,.26,.18,.084,.63,gold)
  b.box(1.002*s,2.21,.28,.078,1.74,.53,cedar)
  b.box(s*1.28,2.16,.28,.58,.083,.55,edge)
  for(let k=0;k<2;k++)for(let i=0;i<5;i++){
   const w=1.093+.09*i,h=.43+.21*(.5+.5*sin(i*5.3+k+s))
   const bottom=k?2.203:1.461,c=[teal,cedar,leather,iron,bronze][(i+k*2+s+1)%5]
   const z=.082+.017*sin(i*9+s+k)
   b.box(w*s,bottom+h/2,z+.19,.082,h,.38,c)
   b.beam([w*s,bottom,z],[w*s,bottom+h,z],.041,c,10)
   b.box(w*s,bottom+h+.001,z+.188,.068,.009,.32,0xe1c288)
   b.box(w*s,bottom+h*.66,z-.04,.061,.099,.016,cream)
   for(const f of [.11,.91])b.box(w*s,bottom+h*f,z-.036,.086,.023,.025,gold)
  }
 }
 b.box(0,1.398,.09,3.43,.125,.978,edge)
 b.box(0,1.366,-.406,3.39,.056,.038,bronze)
 for(let j=0;j<17;j++)b.box((j-8)*.188,2.225,.523,.186,1.68,.076,shade(0x483129,.87+.092*sin(19*j)))
 for(const y of [1.297,1.341,2.959,3.226])b.box(0,y,y<2?.105:.28,3.39,.052,y<2?1.048:.831,y<2?cedar:0x552c19)
 for(const y of [3.036,3.157])b.box(0,y,.27,3.52,.125,.792,y>3.1?cedar:edge)
 // The scalloped brass hood follows the spring of the arch.
 for(let i=0;i<20;i++){
  const a=i*PI/20,c=a+PI/20
  const p=(u,r,z)=>[r*1.62*cos(u),3.19+r*.65*sin(u),z]
  b.quad(p(a,1,.42),p(c,1,.42),p(c,.06,.42),p(a,.06,.42),teal)
  b.quad(p(a,1,.46),p(c,1,.46),p(c,1,-.17),p(a,1,-.17),iron)
  b.beam(p(a,1,-.17),p(c,1,-.17),.054,gold)
  if(i%2)b.beam(p(a,.91,.4),p(a,.24,.4),.016,gold)
 }
 b.ell(0,3.31,.24,.18,.18,.18,gold,12,7)
 for(const x of [-.69,.69]){
  b.beam([x,1.46,.053],[x,2.705,.115],.054,cedar,6)
  b.box(x,1.472,-.328,.112,.036,.036,bronze)
 }
 b.attach(root,mat,'旋梯書龕・挑樑與舊藏',true)
}
// Flat bearing surfaces, chipped octagonal shoulders and different tip cuts.
function piece(b,x,y,z,w,h,d,c,seed){
 const ring=(k,r)=>Array.from({length:8},(_,i)=>{
  const a=(i+.5)*tau/8,f=r*(1+.097*sin(i*3.71+seed))
  return [x+f*w*cos(a),y+k*h,z+f*d*sin(a)]
 })
 const rings=[ring(0,.78),ring(.13,.958),ring(.27,1),ring(.61,.995),ring(.66,.994),ring(.82,.962),ring(1,.772)]
 for(let j=0;j<8;j++){
  const k=(j+1)%8
  for(let i=0;i<rings.length-1;i++){
   const a=rings[i],d=rings[i+1]
   b.quad(a[j],d[j],d[k],a[k],c,[.28,.61,.87,1.21,.94,1.22][i]+.072*sin(seed+j*3))
  }
 }
 for(const a of [rings[0],rings.at(-1)])for(let j=1;j<=5;j+=2)b.quad(a[0],a[j],a[j+1],a[j+2],c)
}
function scale(root,mat,metal){
 const b=batch(),arm=batch(),stone=batch(),trim=batch(),axis=batch()
 const base=new T.Group()
 base.position.y=.168;root.add(base)
 // Shoe plates straddle the low parapet. The wind vane retains its own post.
 for(const s of [-1,1]){
  const x=s*1.029
  b.box(x,.289,-.18,.39,.141,.462,bronze)
  for(const d of [-1,1]){
   trim.beam([x+d*.147,.347,-.32],[x+d*.147,.384,-.32],.028,gold,8)
   trim.beam([x+d*.069,.363,-.319],[x+d*.069,.816,-.319],.019,bronze,8)
  }
  b.box(x,.575,-.18,.214,.50,.26,iron)
  b.box(x,.855,-.18,.286,.095,.35,gold)
  b.beam([x,.574,-.19],[x*.508,.85,-.19],.055,bronze,6)
 }
 b.box(0,.926,-.062,3.082,.141,.679,cedar)
 b.box(0,.94,-.407,2.833,.039,.034,gold)
 for(const s of [-1,1])for(const j of [-1,1])
  b.beam([s*.334,1,.238*j],[0,1.413,.238*j],.047,iron,8)
 b.beam([0,1.413,-.33],[0,1.413,.317],.075,gold,14)
 b.box(1.327,1.023,-.075,.46,.059,.463,bronze)
 trim.box(0,.839,-.065,3.04,.04,.662,iron)
 for(const s of [-1,1]){
  for(let k=0;k<6;k++)trim.ell(s*(.24+k*.205),.94,-.429,.016,.016,.013,bronze,8,4)
  trim.box(1.327+s*.216,1.063,-.075,.026,.047,.471,gold)
 }
 // Graduated weight indicator fixed behind the rocking beam.
 for(const side of [-1,1]){
  trim.beam([0,1.413,.273],[side*.207,1.892,.273],.019,bronze,8)
  trim.ell(side*.207,1.892,.273,.033,.033,.033,gold,8,5)
 }
 for(let i=-12;i<=12;i++){
  const a=i*.038,p=(t,r)=>[r*sin(t),1.413+r*cos(t),.273]
  if(i<12)trim.beam(p(a,.524),p(a+.038,.524),.024,bronze)
  trim.beam(p(a,.51),p(a,i%4?.474:.434),.009,gold)
 }
 for(const [z,r,c] of [[-.331,.137,iron],[-.361,.111,bronze],[-.39,.083,gold],[-.42,.047,teal]])trim.beam([0,1.413,z],[0,1.413,z-.035],r,c,20)
 trim.attach(base,metal,'石秤・銅軸與刻度',true)
 b.attach(base,mat,'湖塔・石秤座',true)
 arm.box(0,0,0,2.069,.125,.29,teal)
 arm.box(0,0,-.149,2.038,.036,.013,gold)
 arm.beam([0,0,0],[0,.465,0],.043,bronze,7,.016)
 arm.ell(0,.465,0,.059,.088,.059,gold)
 const shades=[0xb25837,0x526b6a,0xedc78e,0x97a893,0x635254,0xf2dcc1]
 for(const s of [-1,1]){
  const x=s*.692
  axis.box(x,.091,0,.793,.066,.506,bronze)
  for(let i=0;i<24;i++){
   const p=a=>[x+.393*cos(a),.13,.252*sin(a)]
   axis.beam(p(i*tau/24),p((i+1)*tau/24),.016,gold)
  }
  for(const j of [-1,1])axis.beam([x+j*.317,.055,-.19],[x,.002,-.18],.024,gold)
  for(let j=0;j<6;j++){
   const w=.359-.024*j+(s===-1?.011:0)
   piece(arm,x+.027*sin(j*4+s),.124+j*.139,0,w,.139,.237-.011*j,shades[(j+s+1)%6],j+s)
  }
 }
 const rocker=arm.attach(base,mat,'湖塔・十二石衡桿',true)
 axis.attach(rocker,metal,'銅托・護邊',true)
 rocker.position.y=1.413
 piece(stone,0,0,0,.172,.172,.147,0xe98139,4)
 stone.ell(0,.178,0,.073,.023,.071,gold)
 const cap=stone.attach(base,mat,'湖塔・第十三石',true)
 return k=>{
  // Lift from the tray before crossing the pan. Let the beam settle
  // only after contact. Both movements reverse along the same path.
  const lean=.132*(1-smooth((k-.742)/.258)),u=smooth((k-.218)/.432)
  rocker.rotation.z=lean
  const x=.692*cos(lean)-.958*sin(lean),y=1.413+.692*sin(lean)+.958*cos(lean)
  cap.position.set(1.327+(x-1.327)*u,1.053+1.729*smooth(k/.447)-(2.782-y)*smooth((k-.59)/.152),-.075*(1-u))
  cap.rotation.z=lean*u
 }
}
// The terrain map has no intermediate storeys. Sweep the lens against treads.
export function spireLens109(p){
 if(abs(p.x-keep.x)>16||abs(p.z-keep.z)>16||p.y<keep.y-.2||p.y>=top-.01)return null
 return (x,y,z)=>{
  const u=x-keep.x,w=z-keep.z,r=hypot(u,w)
  if(r<gallery.inner-.1||r>gallery.outer+.1)return false
  const f=stairAt(u,w,p.y)
  if(f<0||f>=gallery.count)return false
  const tread=keep.y+gallery.rise*(1+Math.floor(f))
  return abs(tread-p.y)<3.2&&y<tread+.23
 }
}
export function spire109(scene){
 const mat=timber(),metal=patina()
 const book=place(scene,'湖塔・旋梯藏書',10.538,mid,0,1)
 const roof=place(scene,'湖塔・十三石',14.526,top,ux,uz)
 shelf(book,mat)
 handwork(book,metal)
 const {leaf:page,prepare}=bind123(book,mat,metal),balance=scale(roof,timber(),patina())
 finishTower(book)
 const items=[
  {root:book,id:'folio109',duration:1.16,pose:k=>page.rotation.z=-PI*k,
   labels:['翻開塔主的舊書','闔上塔主的舊書'],note:'封皮上有枚放光的星。',
   messages:['合起書，往上是望台，往下是湖畔。','隕石落進湖裡，塔才蓋了起來。右頁畫的是塔頂那座石秤。']},
  {root:roof,id:'balance109',duration:1.86,pose:balance,
   labels:['放上第十三顆石頭','取回第十三顆石頭'],note:'石秤的一端高了些，紅石還留在托盤。',
   messages:['石秤又斜了。風向盤旁的旋梯通回湖邊。','十三顆石頭剛好平衡。要留下它，還是把它拿回來？']}
 ]
 function reset(){for(const q of items){q.on=false;q.since=-Infinity;q.pose(0)}}
 reset()
 function target(p,t){
  if(!p||!Number.isFinite(p.x+p.y+p.z+t)||abs(p.x-keep.x)>16||abs(p.z-keep.z)>16)return null
  const x=p.x-keep.x,z=p.z-keep.z
  if(abs(p.y-top)<.27&&hypot(x-ux*11.86,z-uz*11.86)<2.29)return items[1]
  if(abs(p.y-mid)<1.22){
   const r=hypot(x,z)
   if(r>gallery.inner&&r<gallery.outer&&abs(stairAt(x,z,p.y)-index)<6.6&&abs(towerFloor(x,z,p.y)-p.y)<.25)return items[0]
  }
  return null
 }
 function near(p,t){
  const q=target(p,t)
  if(!q||t-q.since<q.duration)return []
  return [{id:q.id,name:q.labels[+q.on],note:q.on?'沿旋梯回到湖畔。':q.note}]
 }
 function act(id,p,t){
  const q=target(p,t)
  if(!q||id!==q.id||t-q.since<q.duration)return null
  q.on=!q.on;q.since=t
  const a=q.root.position,dist=hypot(a.x-p.x,a.z-p.z)
  return {inspect109:q.root===book?-.19:-.078,look:atan2(a.x-p.x,a.z-p.z),pitch:atan2(p.y+1.09-a.y-(q.root===book?2.13:1.91),dist),
   message:q.messages[+q.on],sound:q.root===book?'local':'spool'}
 }
 function draw(eye,t,still){
  for(const q of items){
   const g=q.root
   g.visible=!!eye&&g.position.distanceToSquared(eye)<108**2
   if(!g.visible)continue
   if(g===book)prepare()
   const k=still?1:smooth((t-q.since)/q.duration)
   q.pose(q.on?k:1-k)
  }
 }
 return {near,act,draw,reset}
}
