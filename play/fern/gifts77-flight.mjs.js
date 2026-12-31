// Hand-built miniatures and their own motion. No look-at calls on the camera.
import {v,sin,cos,PI,max,min,atan2,TAU,ease,mix,brass,ink,cream,bark,red,sea,group,toss} from './gifts77-kit.mjs.js'
export function bread(stage,ctx,{piece}){
 const {figure:f,near}=stage
 const info={action:'麵包屑',crumbs:4}
 const picnic=group(f,'點心布',0,near?.291:.023,0)
 piece(picnic,'格紋餐巾',b=>{
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
   const x=.086*(i-4),z=.083*(j-3)
   b.quad([x,.003,z],[x,.003,z+.083],[x+.086,.003,z+.083],[x+.086,.003,z],i%2&&j%2?red:i%2||j%2?0xdf946f:cream)
  }
  for(const d of [-1,1])for(let j=0;j<12;j++){
   const z=.041*(j-5.5)
   b.beam([.343*d,0,z],[.385*d,-.005,z+.008],.005,cream,4)
  }
  b.ell(0,.072,.106,.107,.073,.125,0xd98936,13,6,.39)
  for(let j=-1;j<=1;j++)b.ell(j*.04,.14,.109-j*.033,.031,.007,.009,0xffdf9e,8,4,-.32)
 })
 const crumbs=[],throws=[]
 for(const d of [-1,1])for(let i=0;i<2;i++){
  const o=piece(picnic,'小麵包屑',b=>b.ell(0,0,0,.028,.021,.024,0xf8c16a,7,4,0,.128))
  o.position.set(d*(i?.092:.14),.018,-.064-.037*i);crumbs.push(o)
  const at=.657+.066*(throws.length%2)+.047*(d>0)
  const scatter=toss(stage,at,.486+i*.079,.116+.043*i,.022)
  const target=o.position.clone().add(picnic.position)
  throws.push((s,c)=>{
   o.position.copy(target)
   const u=scatter(o,s,c,target,.009)
   o.position.sub(picnic.position)
   if(u!=null){
    o.position.x+=.014*d*(1-u);o.position.z+=(i?-.014:.014)*(1-u)
    o.rotation.x=5.83*u
    o.scale.multiplyScalar((.517+.483*u)*ease((s-.215)/.177))
   }else if(s<at&&!c.still&&stage.cue?.link)o.scale.setScalar(.001)
  })
 }
 function sparrow(d){
  const feet=group(picnic,'樹麻雀'),body=group(feet,'胸腹',0,.144,0)
  piece(feet,'趾爪',b=>{
   for(const k of [-1,1]){
    b.beam([k*.037,.092,0],[k*.037,.014,.006],.007,bark)
    for(const x of [-1,1])b.beam([k*.037,.014,.006],[k*.037+x*.018,.006,.047],.005,bark)
   }
  })
  piece(body,'麻羽',b=>{
   b.ell(0,.003,-.02,.096,.093,.122,d<0?0x92603c:0x765547,12,7)
   b.ell(0,-.03,.033,.077,.07,.093,0xf4deae,10,7)
   for(const k of [-1,1])b.beam([k*.025,0,-.081],[k*.035,.037,-.214],.027,ink,5,.013)
  })
  const head=group(body,'啄食',0,.071,.056)
  piece(head,'栗帽與頰斑',b=>{
   b.ell(0,.01,.019,.081,.072,.073,0x8b532f,12,7)
   b.ell(0,-.026,.038,.072,.041,.053,ink,10,5)
   for(const k of [-1,1]){
    b.ell(k*.062,-.021,.024,.024,.034,.041,cream)
    b.ell(k*.078,-.024,.018,.011,.015,.018,ink)
    b.ell(k*.049,.013,.076,.015,.015,.013,ink)
    b.ell(k*.049,.018,.088,.004,.004,.004,cream)
   }
   b.beam([0,-.012,.078],[0,-.029,.14],.026,0x543628,6,.003)
  })
  const wings=[-1,1].map(k=>{
   const wing=group(body,'肩羽',k*.069,.04,.018)
   piece(wing,'初級飛羽',b=>{
    b.ell(k*.03,-.012,-.046,.034,.061,.098,0x68402c,11,6)
    for(let i=0;i<3;i++)b.beam([k*.047,.04-i*.028,-.036],[k*.071,.027-i*.03,-.107],.008,i===1?cream:brass,6,.005)
   })
   return wing
  })
  feet.rotation.y=-d*PI*.5
  return (s,n)=>{
   const t=s-n*.56,hop=ease((t-.746)/.965),out=ease((t-6.42)/1.16)
   feet.scale.setScalar(max(.001,ease((t-.549)/.356)))
   const peck1=ease((t-2.06)/.34)*(1-ease((t-2.45)/.37)),peck2=ease((t-4.27)/.326)*(1-ease((t-4.64)/.377))
   const peck=peck1+peck2,step=ease((t-3.075)/.39)
   feet.position.set(d*(.614-.343*hop-.048*step+.31*out),.007+1.006*(1-hop)+.107*sin(hop*PI)+.046*sin(step*PI)+1.1*out,-.064-.037*step)
   feet.rotation.y=-d*PI*.5+out*d*PI
   body.rotation.x=.915*peck+.037*sin(4*t)*(1-peck)+.19*sin(PI*hop)-.186*out
   head.rotation.x=.15*peck+.063*sin(7*t)*(1-peck)
   head.rotation.y=.38*sin(t*3.04)*(1-peck)
   wings[0].rotation.z=-(wings[1].rotation.z=(1-hop+out)*(.91+.84*sin(s*31)))
   const eaten=[ease((t-2.34)/.16),ease((t-4.54)/.16)]
   for(let i=0;i<2;i++)crumbs[n*2+i].scale.setScalar(max(.001,1-eaten[i]))
   return (eaten[0]===1?1:0)+(eaten[1]===1?1:0)
  }
 }
 const left=sparrow(-1),right=sparrow(1)
 return {message:'麥麥留了幾粒酥皮，兩隻麻雀正搶著吃。',info,
  frame(s,q,c){
   info.crumbs=4-left(s,0)-right(s,1)
   for(const drop of throws)drop(s,c)
  }}
}
export function flight(stage,ctx,{piece}){
 const {figure:f,near}=stage,info={action:'掌心試飛',flying:false,hand:false}
 // A palm-sized balsa glider. The berth model remains on the workbench.
 const plane=group(f,'海上滑翔機')
 piece(plane,'輕木機身',b=>{
  b.beam([0,0,-.286],[0,0,.102],.021,red,12,.073)
  b.beam([0,0,.102],[0,0,.186],.073,red,12,.067)
  b.beam([0,0,.186],[0,0,.207],.068,brass,12,.053)
  b.ell(0,.048,.046,.049,.048,.065,sea,10,6)
  b.ell(0,.08,.049,.034,.02,.047,0xafdddf)
  b.ell(0,.039,-.235,.013,.064,.046,red,11,6)
  b.ell(0,.058,-.258,.014,.016,.021,cream)
  b.ell(0,.003,-.221,.136,.011,.054,cream,15,5)
  for(const d of [-1,1]){
   // Dihedral, leading edge, roundel and a float with twin struts.
   const wing=[d*.314,.025,.059]
   b.beam([0,-.016,.046],wing,.035,red,8,.021)
   b.ell(.168*d,.011,.045,.177,.014,.075,red,16,6,-d*.056)
   b.ell(d*.242,.027,.047,.037,.005,.039,cream,11,4)
   b.ell(d*.242,.03,.047,.021,.005,.022,sea,9,4)
   for(const x of [-1,1])b.beam([d*.048,-.026,x*.047],[d*.099,-.104,x*.086],.007,brass)
   b.ell(d*.099,-.107,.019,.024,.023,.164,cream,10,6)
   b.ell(d*.099,-.109,.137,.022,.021,.049,red,9,4)
  }
 })
 const prop=piece(plane,'木槳',b=>{
  for(const d of [-1,1]){
   b.ell(d*.061,0,0,.062,.015,.008,bark)
   b.ell(d*.108,0,0,.013,.012,.008,cream)
  }
  b.ell(0,0,.004,.024,.024,.021,brass)
 })
 prop.position.z=.224
 const rest=v(),route=v(),p=v()
 let scale=1,headingAtHand=0,tilt=0,held=false
 return {message:near?'洛洛讓小海機繞一圈再滑回來。':'洛洛試放一架輕木小海機，看看它怎麼繞回來。',info,
  frame(s,q,c,fade){
   const linked=stage.cue?.bound&&!near&&!c.still
   const g=stage.cue
   const k=ease((q-(linked?.114:.09))/(linked?.185:.209))*(1-ease((q-.685)/.212))
   const a=(q-.26)*TAU*1.64
   route.set(.624*sin(a),1.417+.249*cos(a-.51),.47*cos(a))
   if(linked){
    if(k>=1)held=false
    else if(!held||k===0||q>.5){
     let grip=min(g.first?.39:.386,max(.34,g.across.length()/.198))
     // Both the clear radius and the .13 m height above the floats are
     // proportional to scale. Reserve the latter even at steep down pitch.
     if(g.first&&c.camera?.isCamera){
      const z=-c.camera.worldToLocal(g.emit.clone()).z
      const slope=c.camera.getWorldDirection(v()).y
      grip=min(grip,(z-c.camera.near-.053)/(.344-.13*slope))
     }
     const tip=g.link&&grip>.12&&s>.196&&stage.hand(c,route,.344*grip,.13*grip,'emit')
     if(tip){
      held=true
      scale=grip;rest.copy(tip)
      const right=g.across.clone().applyAxisAngle(v(0,1,0),-stage.yaw(c))
      headingAtHand=atan2(-right.z,right.x)
      tilt=atan2(right.y,Math.hypot(right.x,right.z))
     }
    }
    if(!held){rest.set(0,.77+.027*sin(2.43*s),0);scale=1;headingAtHand=tilt=0}
   }else{
    const tip=k<1&&!c.still?stage.hand(c,route,.365,.135):null
    held=!!tip
    if(tip)rest.copy(tip)
    else rest.set(0,.77+.027*sin(2.43*s),0)
   }
   info.flying=k>.05;info.hand=held&&k<.03&&(!linked||g.link)
   p.lerpVectors(rest,route,k)
   // Keep contact on the way in/out while the object itself scales down.
   plane.position.copy(p).multiplyScalar(1/max(.001,fade))
   const heading=q<.5?k*a:TAU+k*(a-TAU)
   const ready=linked?ease((s-.277)/.185):1
   plane.scale.setScalar(max(.001,ready*mix(scale,1,k)))
   const yaw=heading+mix(linked?headingAtHand:PI*.5,PI*.5,k)
   plane.rotation.set(-.24*sin(PI*ease((q-.114)/.239))+.24*sin(PI*ease((q-.687)/.21))+.165*k*sin(a-.51),yaw,tilt*(1-k)-.446*k*cos(a-.413),'YXZ')
   prop.rotation.z=s*31+84*q*q
  }}
}
