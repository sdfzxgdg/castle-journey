// Field instruments. All positions here are relative to a checked patch of
// ground, except the two explicit links to the live right-hand pose.
import * as T from '../vendor/three.module.min.js'
import {v,sin,cos,PI,min,max,atan2,hypot,TAU,clamp,ease,mix,brass,ink,cream,bark,red,sea,group,hoop,toss} from './gifts77-kit.mjs.js'

const loc=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)
export function bearing(ctx,home){
 const p=home&&loc(ctx.castle)?ctx.castle:loc(ctx.landmark)?ctx.landmark:loc(ctx.castle)?ctx.castle:null
 if(!p||!loc(ctx.pos))return {direction:ctx.avatarYaw||0,metres:null,target:''}
 const x=p.x-ctx.pos.x,z=p.z-ctx.pos.z
 return {direction:atan2(x,z),metres:Math.round(hypot(x,z)),target:p===ctx.castle?'城堡':p.name||'地標'}
}
export function echo(stage,ctx,{piece,ring}){
 const {figure:f,yaw,near}=stage
 const info={action:'回聲測距',...bearing(ctx,true)}
 // Two sprung sounding horns and a copper diaphragm on a tripod.
 piece(f,'三腳聽音架',b=>{
  for(let i=0;i<3;i++){
   const a=TAU*i/3,X=.269*sin(a),Z=.269*cos(a)
   b.beam([X,0,Z],[0,.674,0],.022,bark,7,.035)
   b.beam([X,0,Z],[.91*X,.062,.91*Z],.031,brass,8,.026)
  }
  b.beam([0,.58,0],[0,.831,0],.066,sea,10)
  hoop(b,0,.649,0,.072,.015,brass)
  for(const d of [-1,1]){
   b.beam([0,.719,0],[d*.262,.737,0],.036,brass,10,.048)
   b.beam([d*.23,.735,0],[d*.401,.83,0],.035,brass,12,.104,false)
   b.beam([d*.357,.805,0],[d*.396,.829,0],.046,ink,12,.093)
  }
 },'metal')
 const dial=group(f,'銅膜',0,.845,0)
 dial.rotation.x=near?.38:-.34
 piece(dial,'分度盤',b=>{
  b.beam([0,-.045,0],[0,.017,0],.323,brass,32,.331)
  b.beam([0,.017,0],[0,.023,0],.302,sea,32)
  hoop(b,0,.023,0,.317,.015,brass,'xz',32)
  for(let i=0;i<32;i++){
   const a=i*PI/16
   b.box(sin(a)*.264,.026,.264*cos(a),i%4?.009:.021,.009,i%4?.026:.051,cream,a)
  }
  hoop(b,0,.027,0,.192,.005,brass)
  b.ell(0,.066,0,.029,.02,.029,brass)
 },'metal')
 const hand=piece(dial,'聽針',b=>{
  for(const d of [-1,1]){
   b.quad([-.041,.05,0],[0,.059,d*.26],[.041,.05,0],[0,.045,-d*.016],d>0?0xff694c:cream)
   b.beam([0,.046,0],[0,.049,d*.254],.018,d>0?red:cream,5,.002)
  }
 },'bright')
 const waves=[0,1].map(()=>ring(dial,.49,.007,0xffde8d,'回響'))
 const pulse=piece(f,'叩擊銅片',b=>{
  hoop(b,0,0,0,.043,.004,0xffce67)
  b.ell(0,0,0,.042,.006,.042,brass,12,4)
 },'metal')
 const strike=toss(stage,.596,.431,.112,.038)
 const landing=v(0,.911,0)
 return {message:info.target?'鉚釘聽見'+info.target+'的回聲，水平距離約 '+info.metres+' 公尺。':'鉚釘輕叩銅膜，聽聽這裡的回聲。',info,
  frame(s,q,c){
   Object.assign(info,bearing(c,true))
   const a=info.direction-yaw(c)
   const u=strike(pulse,s,c,landing,.006)
   pulse.visible=u!=null
   if(pulse.visible)pulse.scale.setScalar((.558+2.77*u)*ease((s-.214)/.18))
   const after=max(0,s-1.027)
   hand.rotation.y=atan2(sin(a),cos(a)/cos(dial.rotation.x))+1.304*Math.exp(-2.19*after)*sin(10*after)
   waves.forEach((o,i)=>{
    const t=(after*.57+i*.5)%1
    o.position.y=.017+t*.138;o.scale.setScalar(.651+.35*t);o.visible=after>.007&&t<.93
   })
  }}
}
export function thread(stage,ctx,{piece,line}){
 const {figure:f}=stage,info={action:'紅線留記',threadLength:0}
 const start=v(.101,.665,0)
 piece(f,'櫻桃木線軸',b=>{
  b.beam([0,0,0],[0,.61,0],.037,bark,8)
  for(const d of [-1,1]){
   const y=.669+d*.18
   b.beam([0,y-.026,0],[0,y+.026,0],.189,brass,16)
   hoop(b,0,y,0,.188,.014,bark)
  }
  b.beam([0,.512,0],[0,.824,0],.135,red,16)
  for(let i=0;i<12;i++)hoop(b,0,.53+.0254*i,0,.138,.014,i%3?0xe44133:0xff7051,'xz',16,4)
  b.beam([0,.86,0],[0,.917,0],.057,bark,9)
  b.beam([-.051,.79,0],[.237,1.264,0],.012,cream,7,.009)
  hoop(b,.248,1.279,0,.033,.008,brass,'xy',10)
  for(const d of [-1,1])b.beam([0,.271,0],[.187*d,0,0],.025,bark)
 })
 const string=line(f,'棉線',0xff4a3b,32,.011)
 const stern=group(f,'小蝴蝶結',.248,1.279,0)
 piece(stern,'線結',b=>{
  for(const d of [-1,1]){
   hoop(b,d*.076,0,0,.068,.014,0xd13642,'xy',12)
   b.beam([0,0,0],[d*.088,-.155,.012],.018,red,5,.011)
  }
  b.ell(0,0,0,.032,.031,.029,0xffd06f)
 })
 return {message:stage.near?'小滿把紅線打成一個小小的蝴蝶結。':'小滿在這兒留了線軸。走幾步，回頭看看。',info,
  frame(s,q,c,fade){
   const live=stage.cue?.link
   const tip=fade>.998&&!c.still?stage.hand(c,start,.033,0,live?'right':null):null
   const length=tip?.distanceTo(start)||0
   info.threadLength=length
   stern.rotation.z=.115*sin(s*2.7)
   if(length>.17){
    // Slight tension. Stay within the tested corridor even at full extension.
    string((p,t)=>{p.lerpVectors(start,tip,t);p.y-=.029*sin(PI*t)})
   }else{
    string((p,t)=>{
     const h=sin(PI*t)
     p.set(mix(.101,.248,t)-.366*h,.665+.614*t+.115*sin(2*PI*t),h*(.238+.087*sin(4*t+s*2)))
    })
   }
  }}
}
export function vane(stage,ctx,{piece}){
 const {figure:f,yaw}=stage
 const info={action:'觀風',wind:0,windYaw:0}
 piece(f,'風筒桅杆',b=>{
  b.beam([0,0,0],[0,1.475,0],.024,cream,9,.017)
  for(let i=0;i<3;i++){
   const a=i*TAU/3
   b.beam([0,.383,0],[.194*cos(a),0,.194*sin(a)],.016,brass,6)
  }
  for(const y of [.073,.47,1.389])b.beam([0,y,0],[0,y+.094,0],.027,red,9)
  b.ell(0,1.471,0,.056,.06,.056,brass)
 })
 const g=group(f,'風向',0,1.461,0)
 piece(g,'轉軸支架',b=>{
  for(const d of [-1,1])b.beam([0,0,0],[d*.123,0,.133],.008,ink)
  hoop(b,0,0,.133,.123,.009,brass,'xy',14)
 })
 // One connected cloth tube. Its centreline droops in calm air and carries
 // a continuous travelling bend when inflated. Keep the mouth on its hoop.
 const sock=piece(g,'紅白風向筒',b=>{
  let old
  for(let j=0;j<6;j++){
   old=null
   for(let i=0;i<=3;i++){
    const row=[]
    for(let k=0;k<14;k++)row.push(b.pt(0,0,0,j%2?cream:0xf0513d,.87+.11*cos(k*TAU/14)))
    if(old)b.band(old,row)
    old=row
   }
  }
 })
 const geo=sock.geometry,p=geo.attributes.position
 sock.frustumCulled=false
 p.setUsage(T.DynamicDrawUsage)
 const stations=new Float32Array(19*3)
 const unfurl=toss(stage,.713,.626,.153,.086)
 const bearingV=v(0,1.461,0)
 return {message:'阿禾掛上風向筒，筒尾指向風吹去的方向。',info,
  frame(s,q,c){
   const wind=clamp(c.wind||0),a=c.windYaw||0
   const u=unfurl(g,s,c,bearingV)
   const deploy=ease((s-.639)/.926)
   if(u==null)g.position.copy(bearingV)
   const w=wind*deploy
   const launch=stage.cue?.link&&!stage.near
   g.scale.setScalar(max(.001,u==null?(launch&&s<.713?.001:1):(.193+.807*ease(u))*ease((s-.214)/.219)))
   info.wind=wind;info.windYaw=a;g.rotation.y=a-yaw(c)
   let y=0,z=.133
   for(let j=0;j<=18;j++){
    const t=j/18,angle=t?((1-w)**1.6*1.42*ease(t*4)+.077*t+w*.178*t*sin(s*(5+w*4)-t*7)):0
    if(j){y-=sin(angle)*.038;z+=cos(angle)*.038}
    stations.set([y,z,angle],3*j)
   }
   for(let k=0;k<24;k++){
    const j=k-Math.floor(k/4),t=j/18,angle=stations[3*j+2],r=.123-.069*t
    for(let i=0;i<14;i++){
     const phase=i*TAU/14,d=sin(phase)*r*(1-.43*t*(1-w))
     p.setXYZ(k*14+i,cos(phase)*r+.039*w*t*t*sin(s*5-t*8),stations[3*j]+d*cos(angle),stations[3*j+1]+d*sin(angle))
    }
   }
   p.needsUpdate=true;geo.computeVertexNormals()
  }}
}
export function lantern(stage,ctx,{piece}){
 const {figure:f,near}=stage
 const info={action:'引路燈',intensity:0}
 piece(f,'彎鉤',b=>{
  b.beam([-.209,0,0],[-.209,1.39,0],.023,ink,8)
  for(const d of [-1,1])b.beam([-.209,.3,0],[-.15,0,d*.15],.018,bark)
  let last=[-.209,1.39,0]
  for(let i=1;i<=12;i++){
   const a=i*PI/12,p=[-.07-.139*cos(a),1.39+.139*sin(a),0]
   b.beam(last,p,.014,brass);last=p
  }
  hoop(b,.069,1.354,0,.043,.009,brass,'xy',14)
 },'metal')
 const lamp=group(f,'提燈',.069,1.311,0)
 piece(lamp,'和紙燈罩',b=>b.ell(0,-.338,0,.171,.244,.171,0xffdd89,16,11),'bright')
 piece(lamp,'銅骨與流蘇',b=>{
  b.beam([0,0,0],[0,-.13,0],.012,brass)
  for(const y of [-.14,-.541])b.beam([0,y-.021,0],[0,y+.021,0],.121,brass,14)
  for(let j=0;j<7;j++){
   const y=.051*(j-3)
   hoop(b,0,-.338+y,0,.169*Math.sqrt(1-(y/.244)**2),.005,0xb66a36,'xz',16,4)
  }
  b.beam([0,-.56,0],[0,-.665,0],.009,red)
  b.ell(0,-.662,0,.034,.036,.034,brass)
  b.beam([0,-.692,0],[0,-.818,0],.014,red,9,.051)
 },'metal')
 const light=new T.PointLight(0xffb85e,0,near?2.45:5.61,2)
 light.name='小宵的暖光';light.position.y=-.338;lamp.add(light)
 const moth=group(f,'追光蛾')
 const follow=toss(stage,.741,.917,.181,.093)
 piece(moth,'蛾身',b=>{
  b.ell(0,0,0,.018,.021,.053,bark)
  for(const d of [-1,1])b.beam([0,0,.041],[d*.025,.026,.079],.003,cream)
 })
 const wings=[-1,1].map(d=>piece(moth,'翅',b=>{
  b.ell(.056*d,0,.01,.062,.009,.041,0xffebbf,7,3,-d*.27)
  b.ell(.035*d,0,-.033,.039,.007,.024,0xe9b876,7,3,d*.29)
  b.ell(.073*d,.007,.02,.013,.005,.012,bark,6,3)
 },'bright'))
 return {message:'小宵替你點了盞燈，飛蛾也跟來了。',info,
  frame(s,q,c,fade){
   light.intensity=info.intensity=(near?.28:5.47)*fade*(.159+.841*ease((s-.544)/.88))*(1+.016*sin(4.91*s)+.011*sin(7.2*s))
   lamp.rotation.z=.088*sin(s*2.92);lamp.rotation.x=.072*cos(s*2.12)
   const a=2.06*s+.412*sin(s*2)
   moth.position.set(.027+.32*sin(a),1.06+.137*sin(s*3.22),.297*cos(a))
   const u=follow(moth,s,c,moth.position.clone(),.008)
   moth.scale.setScalar(u==null?(stage.cue?.link&&!near&&s<.741?.001:1):max(.001,(.324+.676*u)*ease((s-.215)/.234)))
   moth.rotation.y=a+PI/2
   wings[0].rotation.z=-(wings[1].rotation.z=.45+.639*sin(28*s))
  }}
}
