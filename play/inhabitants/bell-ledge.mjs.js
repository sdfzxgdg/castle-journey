// Bell-gate companions. Bind proportions, cheek pads, eye spacing and colour
// blocks follow the traveller's supplied drawing 30, at half a metre high.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {groom,profile,sweep,soft} from '../art/anatomy.mjs.js'
import {finishSurface} from '../art/weathering.mjs.js'
const {sin,cos,hypot,atan2,min,max,PI}=Math
const dark=0x27232c,pupil=0x261e26,salt=0xfff5de,peach=0xf89786,pink=0xdab5b2,cream=0xffe5c0
const mat=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x2c1c23})
function joint(parent,name,x=0,y=0,z=0){
 const g=new T.Group()
 g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
function gaze(root,x,y,z,r){
 const o=joint(root,'眼簾',0,y,z),b=batch()
 for(let s of [-1,1]){
  b.ell(x*s,0,0,r*1.021,r*1.076,r*.841,pupil,13,8)
  b.ell(x*s,0,.003,r,r,r*.901,salt,17,10)
  b.ell((x-.004)*s,.001,r*.841,r*.324,r*.39,r*.313,pupil,13,7)
  b.ell((x-.007)*s,r*.186,r*1.074,r*.136,r*.12,r*.13,0xfffbff,8,5)
 }
 b.attach(o,mat(),'瞳仁、反光')
 return (t,v)=>{o.scale.y=1-.916*soft(.962,.998,sin(t*2.462+v))}
}
function mouse(root){
 const o=joint(root,'藏在糖罐旁的鼠客',24.655,.908,15.849),r=random(5207)
 const torso=joint(o,'柔毛'),arms=[],fur=groom(3021),b=batch(),shoes=[]
 const rows=[[.023,.029,.029,.015],[.031,.104,.097,.019],[.057,.172,.155,.01],[.127,.213,.193,-.01],
 [.224,.229,.215,-.016],[.307,.216,.191,-.016],[.396,.189,.167,-.005],[.476,.138,.14,.006],
 [.552,.076,.082,.008],[.569,.018,.016,.005],[.57,.001,.001,.005]]
 profile(b,rows,(x,y,z)=>z>.084&&y<.301&&Math.abs(x)<.144?cream:pink,35)
 b.ell(0,.188,.085,.161,.152,.147,cream,26,17)
 for(let i=0;i<317;i++){
  const j=1+Math.floor(r()*7),w=r(),a=tau*r(),P=rows[j],Q=rows[j+1],c=P.map((v,k)=>v+(Q[k]-v)*w)
  const [y,x,d,z]=c,n=cos(a),m=sin(a)
  if(m>.38&&Math.abs(x*n)<.17)continue
  fur.tuft([x*n,y,z+d*m],[n*(x+.012)-.006*m,max(.035,y-.027-r()*.014),z+m*(d+.012)],
   [n,.076,m],.011+r()*.014,.003,r()>.31?pink:0xe9c7bf,3,.002)
 }
 for(let i=0;i<101;i++){
  const a=PI*(.11+r()*.78),b=PI*(.32+r()*.55),x=cos(a)*sin(b),z=sin(a)*sin(b),y=cos(b)
  const u=.161*x,v=.188+.152*y,w=.085+.147*z
  fur.tuft([u,v,w],[u*1.011,max(.046,v-.021),w+.005],[x,y,z],.014,.001,cream,3,.001)
 }
 for(const s of [-1,1]){
  b.ell(.067*s,.559,.007,.036,.046,.031,pink,17,13)
  b.ell(.067*s,.558,.026,.026,.036,.013,peach,17,11)
  b.ell(.072*s,.384,.141,.086,.079,.074,pink,21,15)
  const arm=joint(torso,'前肢',.135*s,.316,.103),bits=batch(),velvet=batch()
  sweep(bits,[[0,0,0],[s*.003,-.037,.042],[-s*.021,-.065,.081]],[.039,.034,.019],pink,11,9)
  for(let i=-1;i<=1;i++){
   sweep(bits,[[-s*.021,-.061,.076],[-s*.024+i*.006,-.073,.083],[-s*.022+i*.011,-.098,.091]],[.008,.006,.002],peach,6,5)
   sweep(velvet,[[s*.104,.041,.071],[s*.102+i*.016,.016,.092],[s*.103+i*.02,.012,.129]],
    [.014,.012,.004],peach,7,6)
  }
  bits.attach(arm,mat(),'柔爪');arms.push({arm,s})
  const foot=velvet.attach(o,mat(),s<0?'後腳左':'後腳右')
  foot.geometry.computeBoundingBox()
  shoes.push({foot,base:-foot.geometry.boundingBox.min.y,station:0})
 }
 const tail=joint(o,'長尾',-.107,.092,-.122),bands=batch()
 const tailAt=t=>[-.229*t,.09*(1-t)**3-.057-.03*t,-.172*t+.097*t*t]
 sweep(bands,Array.from({length:8},(_,i)=>tailAt(i/7)),[.026,.018,.011,.005,.003],peach,9,23)
 for(let i=0;i<18;i++){
  const t=i/18
  bands.beam(tailAt(t),tailAt(t+.016),.022*(1-t)+.003,0xbb6855,9)
 }
 bands.attach(tail,mat(),'尾節')
 b.ell(0,.427,.187,.014,.009,.012,0xcf665c,11,6)
 for(const s of [-1,1])sweep(b,[[0,.421,.193],[0,.413,.198],[.015*s,.411,.199]],[.002,.002,.001],0x73463e,5,4)
 const eyes=gaze(torso,.048,.468,.15,.027)
 b.attach(torso,mat(),'腮囊、白腹與耳')
 fur.model(torso,'淡褐細絨',mat())
 // Short, alternating steps. Each foot maintains a station in the shelf's
 // frame until it lifts. Calling again in mid-stride cannot flip that stance.
 const heading=1.116,run=.307,x0=24.382,z0=15.748
 o.position.set(x0,.908,z0);o.rotation.y=heading
 let phase=0,glimpse=0,chest=-.247,waiting=0
 return (dt,t,p,e)=>{
  const h=soft(0,.295,e)*soft(1.641,.869,e),d=hypot(p.x-o.position.x,p.z-o.position.z)
  const aim=atan2(p.x-o.position.x,p.z-o.position.z)
  const watch=soft(4.94,1.724,d)
  if(e<1.52||d<2.72)waiting=min(1.574,waiting+dt)
  else waiting=max(0,waiting-dt*.951)
  const old=phase
  phase=min(7,max(0,phase+dt*(waiting>.235?5.4:-4.4)))
  const rising=phase!==old
  const k=phase%1,step=rising?sin(k*PI):0
  let station=0
  for(let i=0;i<2;i++){
   const shoe=shoes[i],s=Math.floor(phase)
   const p0=min(6,max(0,s-((s+i)&1))),p1=min(6,max(0,s+1-((s+i+1)&1)))
   shoe.station=(p0+(p1-p0)*soft(0,1,k))*run/6
   shoe.foot.position.y=shoe.base+(p0!==p1?.026*step:0)
   station+=shoe.station/2
  }
  for(const {foot,station:q} of shoes)foot.position.z=q-station
  o.position.x=x0+sin(heading)*station;o.position.z=z0+cos(heading)*station
  glimpse+=((watch*.91+.09)*(1-h)-glimpse)*(1-Math.exp(-dt*4.439))
  const focus=.796+.102*cos(t*.913)+glimpse*(max(-.124,min(1.441,aim))-.796)
  chest+=(focus-heading-chest)*(1-Math.exp(-dt*6.683))
  torso.scale.y=1+.016*sin(t*3.45)+h*.077
  torso.position.y=step*.013+h*.011
  torso.rotation.set(.025*cos(t*1.972)-h*.136,chest,.032*sin(PI*phase),'YXZ')
  tail.rotation.y=sin(t*2.81)*.089-h*.121
  for(const {arm,s} of arms)arm.rotation.x=.094*sin(t*2.267+s)+h*(1.365+.338*cos(t*11.261+s))+.224*s*sin(phase*PI)
  eyes(t,.45)
  return station
 }
}
function fledgling(root){
 const o=joint(root,'收信的小鳥',25.106,.908,15.967),b=batch(),wings=[],fur=groom(187)
 b.ell(0,.147,0,.119,.118,.113,dark,20,15)
 const r=random(3660)
 for(let i=0;i<121;i++){
  const a=r()*tau,h=r()*1.73-.77,d=Math.sqrt(1-h*h)
  const x=cos(a)*d,z=sin(a)*d
  fur.tuft([x*.114,.147+.118*h,z*.114],[x*.128,.132+.123*h,z*.126-.016],[x,h,z],.013,.004,i%4?dark:0x3a3439,3,.004)
 }
 for(let s of [-1,1]){
  const a=joint(o,'翅膀',s*.097,.209,.005),feathers=batch()
  for(let j=0;j<7;j++){
   const z=.045-j*.016,q=j/6
   sweep(feathers,[[0,0,z],[s*.043,-.049,z-.015],[s*.05,-.14-.067*q,z-.047]],
    [.016,.019,.004],j%3?dark:0x463e46,7,7)
  }
  feathers.attach(a,mat(),'玄色翼羽');wings.push({a,s})
  b.beam([s*.039,.057,0],[s*.039,.009,0],.006,0x50352d,7)
  for(let i=-1;i<=1;i++)b.beam([s*.039,.009,0],[s*.041+i*.011,.005,.029],.003,0x613a27,6)
 }
 const bill=[[-.073,.127,.089],[0,.158,.098],[.073,.127,.089],[0,.111,.104],[0,.132,.195]]
 for(let i=0;i<4;i++)b.idx.push(...[i,(i+1)%4,4].map(k=>b.pt(...bill[k],i<2?0xffba37:0xb96224)))
 b.attach(o,mat(),'煤羽、尖喙');fur.model(o,'墨羽')
 const eyes=gaze(o,.034,.184,.098,.031)
 let glance=0
 return (dt,t,p,e)=>{
  const flight=soft(.075,.993,e)*soft(2.61,1.554,e)
  const near=hypot(p.x-25.116,p.z-15.967)<3.1
  glance+=((near?1:0)-glance)*(1-Math.exp(-dt*3.223))
  const wheel=soft(.049,2.66,e)
  const arc=sin(PI*wheel)
  // A low oval on the room side of the real hanging cord, with a
  // slight forward tuck and a slow turn back to the mouse as it lands.
  o.position.set(25.157-.548*soft(.82,1.242,e)*soft(1.823,1.36,e)+.139*sin(PI*flight),
                 .906+flight*(.805+.036*cos(t*14.5)),15.895+.206*arc+.087*flight)
  const pose=.318+.115*sin(t*2.17)-.72*soft(.55,.928,sin(t*.961))+.223*glance
  o.rotation.set(.071*flight*sin(t*5.01),pose-.871*arc+.56*sin(2*PI*wheel),.18*flight*sin(t*3.811))
  for(const {a,s} of wings)a.rotation.z=s*(.169+.073*sin(t*7)+flight*(1.396+.68*cos(t*32)))
  eyes(t,.89)
 }
}
export function bellLedge(scene){
 const root=joint(scene,'銅鈴邊的訪客'),b=batch()
 b.box(24.646,.863,15.801,1.523,.09,.634,0xa5582f)
 for(let s of [-1,1]){
  const x=24.617+s*.596
  b.beam([x,.2,15.486],[x,.847,16.045],.058,0x6e3524,8)
  b.beam([x,.197,15.491],[x,.873,15.491],.061,0x653229,8)
  b.beam([x,.219,15.487],[25.08,.24,15.278],.056,0x5d3731,7)
 }
 b.beam([23.883,.852,16.117],[25.413,.852,16.117],.037,0xe2964b,7)
 b.attach(root,finishSurface(mat(),'bark'),'收信木檯')
 const rat=mouse(root),bird=fledgling(root)
 let t=0,last=-Infinity,queued=false,step=0,rest=0
 root.visible=false
 return {
  ring(){if(t-last<2.68)queued=true;else last=t},
  tick(dt,p){
   t+=dt;root.visible=p.y>.12&&p.x>14.115&&p.z>11.51
   if(root.visible&&p.x>20&&p.z<21.11&&t-last>2.78)rest+=dt
   else rest=0
   if((queued&&t-last>=2.68)||rest>10.71){last=t;queued=false;rest=0}
   if(root.visible){step=rat(dt,t,p,t-last);bird(dt,t,p,t-last)}
  },
  look:p=>({yaw:atan2(24.955-p.x,15.897-p.z),pitch:.154}),
  read:()=>({visible:root.visible,reacting:queued||t-last<2.61,step})
 }
}
