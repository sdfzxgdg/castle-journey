import {v,sin,cos,PI,max,TAU,ease,brass,ink,cream,bark,red,sea,group,hoop,leaf,workshop,groundShade,toss} from './gifts77-kit.mjs.js'
import {bearing,echo,thread,vane,lantern} from './gifts77-tools.mjs.js'
import {bread,flight} from './gifts77-flight.mjs.js'

function ripple(f,ring,count){
 const rings=Array.from({length:count},()=>ring(f,.329,.007,0xfff4c1))
 return (s,x,z)=>{
  for(let j=0;j<count;j++){
   const o=rings[j],t=(s*.71+j/count)%1
   o.scale.setScalar(.17+.83*t)
   o.position.set(x,.024,z);o.visible=t<.91
  }
 }
}
function fish(stage,ctx,{piece,ring}){
 const {figure:f}=stage
 const info={action:'淺灘游魚',fish:2}
 function make(i){
  const g=group(f,'小魚'),c=i?0xf38d32:0xe44423
  g.scale.setScalar(.784)
  const wake=ring(f,.289,.007,0xffefc4,'入水漣漪')
  piece(g,'錦鱗',b=>{
   b.ell(0,0,0,.083,.11,.192,i?0xf5d582:cream,14,9)
   b.ell(0,.038,.09,.082,.078,.102,c,11,6)
   b.ell(.012,.033,-.067,.064,.071,.078,c)
   b.ell(0,.085,-.045,.013,.061,.074,c)
   for(const d of [-1,1]){
    b.ell(.089*d,-.019,.012,.059,.015,.034,c,7,4,d*.81)
    b.ell(d*.063,.029,.136,.018,.021,.021,ink)
    b.ell(d*.067,.036,.151,.006,.007,.008,cream)
   }
  })
  const tail=group(g,'尾鰭',0,0,-.134)
  piece(tail,'分岔尾',b=>{
   for(const d of [-1,1]){
    b.beam([0,0,0],[0,d*.063,-.106],.018,c,6,.024)
    b.quad([0,0,.012],[0,.032*d,-.11],[0,.098*d,-.128],[0,.052*d,-.03],c)
   }
  })
  return s=>{
   g.visible=!stage.cue?.bound||s>.981
   const phase=s*3.46+i*2.91,a=s*2.06+i*PI,j=.5+.5*sin(phase)
   g.position.set(.375*sin(a),-.047+.365*j*j,.303*cos(a))
   g.rotation.set(-.53*j*cos(phase),a+PI*.5,.168*sin(a-.319),'YXZ')
   tail.rotation.y=.65*sin(s*14+i)
   // The water ring stays at the last splash. It doesn't follow the fish.
   const age=((phase+TAU-3.43)%TAU)/3.46,contact=a-2.06*age
   wake.visible=age<.797&&g.visible
   wake.position.set(.375*sin(contact),.025,.303*cos(contact))
   wake.scale.setScalar(.201+.94*age)
  }
 }
 const left=make(0),right=make(1)
 const splash=toss(stage,.706,.424,.106,.024)
 const glint=piece(f,'指尖水滴',b=>b.ell(0,0,0,.021,.031,.022,0xd8ffff),'bright')
 const point=v(.164,.024,-.144),wake=ring(f,.221,.008,cream)
 return {info,message:'泡泡指給你看，兩條小魚在淺水裡跳。',frame(s,q,c){
  const u=splash(glint,s,c,point)
  glint.visible=u!=null
  wake.visible=s>1.13&&s<1.789
  wake.position.copy(point);wake.scale.setScalar(.13+ease((s-1.13)/.659))
  left(s);right(s)
 }}
}
function bubbles(stage,ctx,kit){
 if(stage.water)return fish(stage,ctx,kit)
 const {figure:f}=stage,{piece}=kit,info={action:'吹泡泡',bubbles:0}
 piece(f,'海藍釉小瓶',b=>{
  b.ell(-.242,.139,0,.128,.149,.124,sea,12,7)
  b.beam([-.242,.204,0],[-.242,.288,0],.073,sea,12,.047)
  hoop(b,-.242,.286,0,.049,.011,brass,'xz',14)
  hoop(b,-.242,.118,0,.126,.009,cream,'xz',16)
  hoop(b,-.242,.154,0,.128,.006,cream,'xz',16)
 })
 const wand=group(f,'吹泡環',-.242,.265,0)
 const handle=wand.position.clone(),dip=toss(stage,1.063,.684,.083,.078)
 piece(wand,'黃銅吹泡環',b=>{
  hoop(b,.076,.492,0,.151,.012,brass,'xy')
  b.beam([.076,.34,0],[0,.002,0],.019,sea,7,.033)
  b.ell(0,0,0,.041,.036,.041,brass)
 },'metal')
 const films=[0,1,2,3].map(i=>{
  const g=group(f,'肥皂泡')
  piece(g,'薄膜',b=>b.ell(0,0,0,.14,.14,.14,[0xaff4ff,0xffcc9c,0xbefee6,0xf4c1fb][i],16,10),'glass')
  piece(g,'光斑',b=>{
   for(const d of [-1,1]){
    b.ell(.057,.077,.102*d,.031,.018,.017,0xfffdeb)
    b.ell(.084,.048,.101*d,.01,.009,.009,0xfff7ff)
   }
   let old
   for(let i=0;i<=16;i++){
    const a=PI*(1.017+.716*i/16),p=[.137*cos(a),.137*sin(a),0]
    if(old)b.beam(old,p,.004,i<8?0xffd3d5:0x96f5ff,4)
    old=p
   }
  },'bright')
  return g
 })
 return {info,message:'泡泡吹出一串肥皂泡。跟著它們看風往哪裡走。',frame(s,q,c){
  info.bubbles=0
  const a=(c.windYaw||0)-stage.yaw(c),drift=.143+.314*(c.wind||0)
  const u=dip(wand,s,c,handle)
  if(u==null)wand.position.copy(handle)
  const live=stage.cue?.link&&!stage.near
  const scale=u==null?(live&&s<1.063?.001:1):(.228+.772*ease(u))*ease((s-.214)/.186)
  wand.scale.setScalar(max(.001,scale))
  wand.rotation.z=.124*sin(3.41*s)
  films.forEach((g,i)=>{
   const r=(s-.743)*.334-i*.25,t=r-Math.floor(r),u=ease(t)
   const k=(.84+.32*sin(7*i))*ease(t/.131)*(1-ease((t-.906)/.08))*(i?1:scale)
   g.visible=r>=0&&k>.01
   g.scale.setScalar(max(.001,k));if(g.visible)info.bubbles++
   const rot=wand.rotation.z
   g.position.set(wand.position.x+(.076*cos(rot)-.492*sin(rot))*scale+u*drift*sin(a)+.113*sin(t*9+i)*u,
    wand.position.y+(.492*cos(rot)+.076*sin(rot))*scale+1.248*t,wand.position.z+u*(drift*cos(a)+.073*sin(i*2+t*5)))
   g.rotation.y=(stage.near?PI:0)-.22*sin(i+s*.712)
  })
 }}
}
function track(stage,ctx,{piece}){
 const {figure:f,near,prints}=stage
 const info={action:near?'辨腳印':'試石留跡',steps:prints?.length||0,shown:0}
 if(near){
  piece(f,'樹皮地圖',b=>{
   b.box(0,.024,0,.81,.038,1.261,bark)
   b.box(0,.049,0,.772,.018,1.228,0xf7d99a)
   for(const d of [-1,1])b.beam([-.422,.059,.63*d],[.422,.059,.63*d],.052,bark,10)
   for(let i=0;i<7;i++)b.ell(.219+.069*sin(i*1.22),.056,-.489+.159*i,.088,.012,.119,sea)
  })
  f.rotation.x=.687
 }
 const marks=(prints||Array.from({length:5},(_,i)=>({x:i%2?.014:-.155,y:.064,z:.449-.226*i,pitch:0,bank:0}))).map((p,i)=>{
  const m=piece(f,'靴印 '+(i+1),b=>{
   const c=near?0x944822:0xffd06c
   b.ell(0,0,.041,.065,.009,.085,c,11,4)
   b.ell(0,0,-.073,.049,.009,.038,c,9,4)
   for(let j=0;j<3;j++)b.box(0,.01,.011+j*.026,.083,.004,.008,near?cream:bark)
   for(const d of [-1,1])b.beam([.041*d,.013,.133],[0,.013,.169],.009,near?ink:cream,5)
   // The actual tread remains at the sampled landing. Two folded leaves
   // carry its heading above the meadow, visible from a grazing camera.
   if(!near){
    const h=.524+.026*(i%2),tip=[0,h+.115,.119]
    for(const d of [-1,1]){
     const a=[d*.149,h,-.079],spine=[d*.064,h+.067,.008]
     b.quad(a,[d*.106,h+.082,-.033],tip,spine,0xffca49)
     b.quad(a,spine,tip,[d*.036,h+.009,-.051],0xf48028)
     b.beam(a,spine,.007,0xffed88,5,.013)
     b.beam(spine,tip,.013,0xfff7af,5,.005)
    }
    b.ell(0,h+.021,.005,.022,.027,.023,0xfff8c4,7,4)
    b.ell(.037,h-.081,.008,.012,.015,.012,0xffbd4a,6,3)
   }
  },'bright')
  m.position.set(p.x,p.y,p.z)
  m.rotation.set(p.pitch,(near?PI:0)+(i%2?-.086:.086),p.bank)
  return m
 })
 const chalk=piece(f,'琥珀粉筆',b=>{
  b.beam([0,0,-.035],[0,0,.021],.009,0xffbe44,8,.0067)
  b.beam([0,0,-.029],[0,0,-.015],.0092,0xffeabe,8,.0089)
  b.beam([0,0,-.017],[0,0,-.015],.0093,0xce692e,8,.0093,false)
  b.beam([0,0,.021],[0,0,.029],.0067,0xfff5bc,8,.003)
 },'lit')
 const axis=v(0,0,1),dir=v(),released=v(0,-1,0)
 const trace=toss(stage,.902,.322,.046,.031)
 const p0=prints?.[0],target=p0&&v(p0.x,p0.y+.011,p0.z)
 return {message:near?'炭豆攤開樹皮圖，教你認鞋底的齒紋。':'炭豆試了前面幾步。看亮起的腳印。',info,
  frame(s,q,c,fade){
   const u=trace(chalk,s,c,target)
   chalk.visible=u!=null
   if(chalk.visible)chalk.scale.setScalar(max(.001,ease((s-.246)/.149)))
   // Grip across the curled index. Retain the release axis, then turn
   // the tip towards the first print without dragging it under the tread.
   if(u===0&&stage.cue?.nib){
    stage.root.worldToLocal(released.copy(stage.cue.nib))
    released.addScaledVector(chalk.position,-f.scale.x).normalize()
   }
   if(chalk.visible){
    dir.copy(released).multiplyScalar(1-ease(u));dir.y-=ease(u)
    chalk.quaternion.setFromUnitVectors(axis,dir.normalize())
    chalk.position.y+=.018*ease(u)
   }
   info.shown=0
   marks.forEach((m,i)=>{
   const delay=!near&&stage.cue?.bound?1.138:0
   const u=ease((s-delay-i*.257)/.306),k=u*(1+.061*sin(s*3.84-i*.86))
    m.visible=k>.003
    if(m.visible)info.shown++
    m.scale.setScalar(max(.001,k)*(near?.63:1))
    if(!near){
     const p=prints[i]
     m.position.set(p.x,p.y,p.z).multiplyScalar(1/max(.001,fade))
    }
   })
  }}
}
function grow(stage,ctx,{piece}){
 const {figure:f,near}=stage
 const info={action:'護種開花',bloom:0}
 piece(f,'育種土與種殼',b=>{
  if(near){
   b.beam([0,0,0],[0,.217,0],.161,0x9d5437,16,.243)
   hoop(b,0,.204,0,.238,.028,0xdb8148)
  }
  const y=near?.213:.023
  b.ell(0,y,0,.227,.053,.214,0x714226,14,6,0,.18)
 })
 const shell=piece(f,'種殼',b=>{
  for(const d of [-1,1])b.ell(.058*d,0,0,.067,.046,.065,brass,10,5,d*.39)
 })
 const seed=toss(stage,.812,.476,.109,.034)
 const bed=v(0,near?.241:.051,0)
 const stem=group(f,'嫩芽',0,near?.254:.061,0)
 piece(stem,'莖',b=>{
  b.beam([0,0,0],[-.043,.547,0],.028,0x47703c,9,.021)
  b.beam([-.043,.547,0],[0,1.029,0],.021,0x689447,9,.014)
 })
 const leaves=[]
 for(let j=0;j<6;j++){
  const y=.162+.114*j,g=group(stem,'舒展',-.043*(1-Math.abs(y-.547)/.547),y,0)
  g.rotation.y=j*2.407+.66
  const o=piece(g,'葉脈',b=>leaf(b,.107-.006*j,.43-.023*j,j%2?0x65943c:0x46844c,0xb0cd64,.086))
  leaves.push(o)
 }
 const top=group(stem,'花苞',0,1.015,0)
 piece(top,'花芯',b=>{
  b.ell(0,.057,0,.087,.07,.087,0xf6b834,10,6)
  for(let i=0;i<11;i++){
   const a=i*TAU/11
   b.ell(.061*cos(a),.116,.061*sin(a),.018,.015,.018,0xffd05a,6,4)
  }
 })
 const petals=Array.from({length:8},(_,j)=>{
  const g=group(top,'花萼')
  g.rotation.y=j*TAU/8
  return piece(g,'花瓣',b=>leaf(b,.099,.291,j%2?0xffdaad:0xffb879,0xfff8d1,.064))
 })
 return {message:'穗穗護著那顆種子。等一等，花要開了。',info,frame(s,q,c){
  const u=seed(shell,s,c,bed,.014)
  if(u==null)shell.position.copy(bed)
  shell.scale.setScalar(u==null?(stage.cue?.link&&!near&&s<.812?.001:1):max(.001,(.318+.682*ease(u))*ease((s-.214)/.193)))
  shell.rotation.z=u==null?0:PI*2*u
  const grow=.018+.982*ease((s-1.288)/2.364)
  stem.visible=s>=1.288
  stem.scale.set(.464+.536*grow,grow,.464+.536*grow)
  stem.rotation.z=.041*sin(2.31*s);stem.rotation.x=.028*sin(2.71*s)
  leaves.forEach((o,j)=>{
   const u=ease((s-1.526-.226*j)/1.32)
   o.scale.setScalar(.026+.974*u);o.rotation.x=.24+u*(1.043+.099*cos(j+.93*s))
  })
  top.scale.setScalar(.009+.991*ease((s-2.23)/1.57))
  top.rotation.x=(near?.339:-.651)*ease((s-2.82)/1.58)+.043*sin(2*s)
  info.bloom=ease((s-3.37)/1.408)
  petals.forEach((o,j)=>{o.rotation.x=.126+ease((s-3.37-j*.077)/1.408)*(1.12+.128*cos(s*1.3+j))})
 }}
}
function boat(stage,ctx,{piece,ring}){
 const {figure:f,water,near}=stage
 const info=water?{action:'放葉船'}:{action:'問路葉',...bearing(ctx,false)}
 const boat=group(f,'小路的葉船')
 const put=toss(stage,.699,.712,.143,.084)
 piece(boat,'葉脈船殼',b=>{
  let old
  for(let i=0;i<=16;i++){
   const z=(i/16-.5)*.697,t=sin(PI*i/16),y=.08*(1-t)
   const r=[]
   for(let k=-3;k<=3;k++){
    const x=k/3
    r.push(b.pt(x*t*.153,y+x*x*t*.082,z,k===0?0xaaca59:k%2?0x43804c:0x599746))
   }
   if(old)b.band(old,r,false)
   old=r
  }
  b.beam([0,.072,-.343],[0,.145,-.397],.012,0x679e49,6,.007)
  b.beam([0,.008,0],[0,.502,0],.011,bark,7,.007)
  b.ell(0,.089,-.143,.076,.091,.077,0xb77436)
  b.ell(0,.14,-.143,.086,.044,.084,0x704723)
  b.beam([0,.178,-.143],[-.021,.216,-.133],.009,bark)
  for(const d of [-1,1])b.ell(d*.031,.088,-.212,.008,.01,.009,ink)
  // A curled sail, the sharp bow and pennant both point forward.
  for(let i=0;i<7;i++){
   const u=i/7,w=(i+1)/7
   const p=(t,k)=>[k*(1-t)*.139,.141+t*.299,.011+((1-k*k)*.067+k*.103)*(1-t)]
   for(let j=-2;j<2;j++)b.quad(p(u,j/2),p(u,(j+1)/2),p(w,(j+1)/2),p(w,j/2),i===2?red:cream)
  }
  b.quad([0,.498,0],[0,.431,0],[0,.455,.108],[0,.468,.145],red)
 })
 let wheel,wake
 if(water){
  wake=ripple(f,ring,2)
  wheel=piece(boat,'竹水輪',b=>{
   b.beam([-.213,0,0],[.213,0,0],.009,bark)
   for(const d of [-1,1]){
    hoop(b,.188*d,0,0,.086,.009,brass,'yz',12)
    for(let j=0;j<6;j++){
     const a=TAU*j/6
     b.beam([.188*d,0,0],[.188*d,.088*sin(a),.088*cos(a)],.007,bark)
     b.beam([.154*d,.088*sin(a),.088*cos(a)],[.221*d,.088*sin(a),.088*cos(a)],.015,brass,5)
    }
   }
  })
  wheel.position.set(0,.065,-.046)
 }else{
  piece(f,'竹節標座',b=>{
   b.beam([0,0,0],[0,.624,0],.031,sea,10)
   for(const y of [.082,.351,.557])hoop(b,0,y,0,.035,.012,0x8eb67a)
   b.ell(0,.598,0,.058,.035,.058,brass)
   for(const d of [-1,1])b.beam([.138*d,0,0],[0,.219,0],.019,bark)
  })
  boat.position.y=.624
 }
 return {message:water?'小路把葉船放進水裡，兩邊的小水輪都轉了。':info.target?'小路的葉船，船頭朝著'+info.target+'。':'小路把葉船架在一節青竹上。',info,
  frame(s,q,c){
   if(water){
    const a=1.244*s
    boat.position.set(.309*sin(a),.022+.015*sin(s*3.45),.251*cos(a))
    boat.rotation.set(.062*sin(s*3.03),a+PI/2,.054*sin(s*2.41),'YXZ')
    wheel.rotation.x=s*4.365
    wake(max(0,s-1.411),boat.position.x,boat.position.z)
   }else{
    boat.position.set(0,.624,0)
    Object.assign(info,bearing(c,false))
    boat.rotation.y=info.direction-stage.yaw(c)+.061*sin(4*s)*Math.exp(-.77*s)
   }
   const u=put(boat,s,c,boat.position.clone(),.003)
   if(u!=null)boat.rotation.y*=ease(u)
   boat.scale.setScalar(u==null?(stage.cue?.link&&!near&&s<.699?.001:1):max(.001,(.194+.806*ease(u))*ease((s-.214)/.203)))
  }}
}
const effects=[null,echo,thread,vane,lantern,bread,flight,bubbles,track,grow,boat]
export function makeGift(stage,ctx){
 if(!stage.near&&!stage.water)groundShade(stage,ctx)
 return effects[ctx.id](stage,ctx,workshop(stage))
}
