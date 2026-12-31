// Lobby counter and the mixing valve share one visit. The existing east
// bath still owns its moving sluice, water, resident and progress.
import {batch,tau} from './sculpt.mjs.js'
import {haloes} from './art/lamplight.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
const {sin,cos,abs,hypot,atan2,min,max}=Math
const brass=0xeab258,ink=0x46292a,cedar=0x9f4a30,teal=0x176363,paper=0xffdf9c
const X=7.28,Z=6.05,B=13.487
export function inn90(T,scene,p){
 const root=new T.Group();scene.add(root);root.name='湯番處・松葉湯'
 const wood=batch(),metal=batch(),light=batch(),slide=batch(),dial=batch()
 const mat=(e=0x20120b)=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:e})
 // Front faces the central aisle. The pillars carry the hanging shop curtain.
 const slab=(x,y,z,w,h,d,c)=>wood.box(X+x,y,Z+z,w,h,d,c)
 slab(0,.49,0,1.16,.90,2.86,ink)
 for(let i=-9;i<=9;i++)slab(-.59,.49,i*.144,.051,.75,.131,i%2?0x88432b:0xa75932)
 for(const y of [.12,.87])slab(-.604,y,0,.077,.072,2.9,0x70372c)
 slab(0,.968,0,1.44,.135,3.17,0xb56839)
 slab(-.71,.958,0,.039,.026,3.12,brass)
 for(let s of [-1,1]){
  slab(.43,1.621,s*1.385,.13,3.17,.128,cedar)
  slab(.42,2.93,s*1.385,1.75,.115,.144,ink)
  wood.beam([X+.42,2.19,Z+s*1.385],[X-.28,2.91,Z+s*1.385],.069,cedar,8)
  metal.beam([X-.315,2.94,Z+s*1.385],[X-.315,2.21,Z+s*1.385],.016,ink,6)
  light.ell(X-.315,2.091,Z+s*1.385,.169,.321,.165,0xffb65b,18,10)
  for(let j=-3;j<=3;j++){
   let y=2.091+j*.086,r=.17*Math.sqrt(1-(j*.264)**2)
   metal.beam([X-.315,y-.011,Z+s*1.385],[X-.315,y+.011,Z+s*1.385],r,j%3?cedar:ink,18)
  }
 }
 slab(.415,2.95,0,.148,.17,3.51,ink)
 for(let i=-2;i<=2;i++){
  const z=Z+i*.492
  for(let j=0;j<12;j++){
   const v=(k,h)=>[X+.317+.027*sin(k*.85)+.055*h,2.906-h*(.662+.044*sin(k*.26)),z+(k-6)*.04]
   wood.quad(v(j,0),v(j+1,0),v(j+1,1),v(j,1),teal,.81+.2*cos(j*.85))
  }
  for(let j=0;j<6;j++)metal.ell(X+.299,2.537+.083*sin(j*tau/6),z+.083*cos(j*tau/6),.013,.05,.051,paper,9,5)
 }
 // Tiered cubbies carry cedar tags with cord loops, plus a towel stack.
 // Preserve a real opening to hand the token across the counter.
 for(let j=0;j<=3;j++)for(const s of [-1,1])slab(.36,1.067+j*.318,s*.94,.44,.043,.66,ink)
 slab(.36,2.072,0,.44,.082,2.58,ink)
 for(const s of [-1,1])slab(.131,1.552,s*.618,.048,.97,.03,brass)
 for(let i=-4;i<=4;i++){
  if(abs(i)>=2)slab(.36,1.535,i*.31,.43,.94,.037,cedar)
  if(i===4)break
  if(i>=-2&&i<=1)continue
  for(let j=0;j<3;j++){
   const z=(i+.5)*.31,y=1.196+j*.318
   if((i+3*j)%5===0)continue
   slab(.317,y,z,.32,.214,.229,(i+j)%2?0xc37c47:0xdfa659)
   metal.ell(X+.129,y,Z+z,.044,.029,.036,brass,9,5)
   metal.box(X+.104,y-.061,Z+z,.014,.137,.077,j===1?teal:0xaa2f24)
  }
 }
 for(let j=0;j<4;j++)slab(-.27,1.077+j*.086,-.934,.57,.084,.43,j%2?0xf4ddb1:0xbcdbca)
 slab(-.237,1.113,.82,.782,.147,.584,ink)
 slide.box(X-.259,1.217,Z+.82,.731,.074,.503,0xdb9854)
 slide.box(X-.259,1.27,Z+.82,.339,.052,.183,teal)
 slide.ell(X-.26,1.301,Z+.82,.062,.016,.06,brass,12,6)
 // Brass pressure gauge and a moving needle on the *public* side of the rail.
 const gx=B-1.046,gz=-3.48,gy=1.39
 metal.beam([gx,.04,gz-.123],[gx,gy,gz-.123],.061,teal,12)
 metal.beam([gx,gy,gz-.19],[gx,gy,gz],.311,brass,32)
 light.beam([gx,gy,gz],[gx,gy,gz+.012],.269,paper,32)
 for(let i=-4;i<=4;i++){
  const pt=r=>[gx+r*sin(i*.465),gy+r*cos(i*.465),gz+.018]
  metal.beam(pt(.178),pt(.242),.013,i<0?teal:cedar,7)
 }
 dial.beam([0,-.045,0],[0,.204,0],.018,0x9c251a,9,.006)
 dial.ell(0,0,.006,.044,.044,.029,ink,10,6)
 wood.attach(root,finishSurface(mat(),'bark'),'木櫃、摺簾與湯巾')
 metal.attach(root,mat(),'銅軌、燈架與溫度刻度')
 light.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'櫃燈與錶盤')
 const drawer=slide.attach(root,mat(),'松葉湯牌'),needle=dial.attach(root,mat(),'溫度指針')
 needle.position.set(gx,gy,gz+.041)
 haloes(root,[-1,1].map(s=>[X-.45,2.12,Z+s*1.39,2.3,2.3,0xff992b]),{value:.43})
 const haze={value:.08},steam=haloes(root,Array.from({length:18},()=>[0,0,0,1,1,0xfff3cf]),haze,true)
 steam.m.frustumCulled=false
 let t=0,ticket=false,level=0,heat=0,served=false,service=false
 const lobby=()=>p.y>1.3&&p.z>=17.3&&p.z<22.61&&abs(p.x-4)<1.828
 const front=()=>p.y>1.3&&abs(p.z-Z)<1.74&&p.x>2.84&&p.x<6.25
 const east=()=>p.y>1.3&&hypot(p.x-B,p.z+2.384)<1.98
 const frontEdge=X-1.42,rearEdge=8.695,halfDepth=1.91
 const blocked=(x,z)=>x>frontEdge&&x<rearEdge&&abs(z-Z)<halfDepth
 const bearing=(x,z,az,tilt,label)=>({facing:atan2(x-p.x,z-p.z),az:az??atan2(x-p.x,z-p.z),tilt,label})
 const deskYaw=()=>atan2(X-p.x,Z+.26-p.z)
 function guide(back){
  if(lobby()&&!back&&!service)return bearing(4,12,Math.PI,-.105,'油屋・花燈大堂')
  if(p.y<1.3||p.z>=17.3||p.z<=-2.29||p.x>15.4||p.z>15.837&&p.x>5.692)return
  // Let the gallery guide clear the pillars first. Within its inner lane
  // round the appropriate end of the desk, then cross to the central aisle.
  const collect=!ticket&&!served&&!back
  if(p.x>=frontEdge-.04&&p.x<9.021){
   const outer=p.x>=rearEdge,exitZ=Z+(collect||back?1:-1)*(halfDepth+.33)
   // Keep the desk in view while rounding it. Facing is the walk vector,
   // not the camera bearing: on the last leg they used to differ by π.
   const glance=collect?deskYaw():null
   if(outer&&abs(p.z-Z)<halfDepth+.13)return bearing(8.91,exitZ,glance,0,'櫃臺外側')
   if(!blocked(p.x,p.z)&&abs(p.z-Z)>=halfDepth&&p.z<10.04&&p.z>-.5)
    return bearing(5.05,p.z,glance,0,collect?'松葉湯櫃臺':back?'沿大堂回紅橋':'花燈大堂')
  }
  if(collect&&p.z>=Z-halfDepth-.33&&p.x<frontEdge&&p.x>2.18){
   if(hypot(p.x-5.05,p.z-Z)<.109)return null
   return bearing(5.05,Z,p.z<9.18?deskYaw():Math.PI,.027,'松葉湯櫃臺')
  }
 }
 const face=()=>front()?{yaw:deskYaw(),pitch:.104}:east()?{yaw:atan2(B-.34-p.x,-5.29-p.z),pitch:.083}:null
 function action(guest){
  if(lobby()){
   service=!service
   return service?'沿右廊下樓到鍋爐房':'直走進大堂，右手邊領湯牌'
  }
  if(front()){
   ticket=true
   return '收好松葉湯牌　·　前方是東湯，對面可搭升降機'
  }
  if(!east())return
  if(!served){
   guest.action();served=true;level=1
   return '清泉湧入東湯　·　E 調熱水，Q + W 往西湯'
  }
  guest.fromBath()
  level=level===1?2:1
  return level===2?'熱泉開大了，水面冒起白霧':'轉回溫湯，蒸汽漸散'
 }
 const state=()=>({ticket,served,level,temperature:Math.round(31+heat*6),service})
 function read(w){
  const status=state()
  if(lobby())return {...w,name:'油屋・門廊',hint:service?'Q + W 下樓到鍋爐房　·　E 改走浴場':'Q + W 進花燈大堂　·　E 改走鍋爐房',inn90:status}
  let hint=w.hint,name=w.name
  if(front()){
   name='油屋・松葉湯櫃臺'
   hint=ticket?'已領湯牌　·　Q + W 往東湯':'E 領湯牌　·　C + W 回紅橋'
  }else if(east()){
   hint=served?status.temperature+'°C　·　E '+(level===2?'加冷水':'加熱泉')+(w.hint.startsWith('Q')?'　·　Q + W 往西湯':''):'E 開清水閘　·　C + W 回紅橋'
  }else if(!ticket&&!served&&p.z>Z)hint='Q + W 往右側櫃臺　·　C + W 回紅橋'
  return {...w,name,hint,inn90:status}
 }
 function tick(dt,fire=0){
  if(p.z>22.62||p.z<17.29)service=false
  const supply=level+fire*(level===2?.333:.5)
  heat+=(supply-heat)*(1-Math.exp(-dt*(fire>.01?.71:1.36)))
  root.visible=p.y>1.3&&p.z<26.8&&p.x<18
  if(!root.visible)return
  t+=dt
  drawer.position.x+=((ticket?-.514:0)-drawer.position.x)*(1-Math.exp(-5*dt))
  needle.rotation.z=1.59-heat*1.59
  haze.value=.022+.105*heat
  for(let i=0;i<18;i++){
   const a=i*2.41,u=(i*.383+t*.246)%1,r=.62+.21*sin(a+t)+u*.47,w=sin(Math.PI*u)*(.95+u)
   steam.move(i,B+r*sin(a)+.4*u*u,1.11+u*(.61+heat*1.02),-5.82+r*cos(a),w*1.42,w)
  }
  steam.m.instanceMatrix.needsUpdate=true
 }
 return {guide,face,action,read,tick,blocked,state,counter:{x:X,z:Z+.26}}
}
