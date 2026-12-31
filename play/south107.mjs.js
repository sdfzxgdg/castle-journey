// Optional shore work. Positions are in metres in the existing rooms of
// inhabitants/coast-rooms.mjs. No separate camera, input loop or save state.
import * as T from './vendor/three.module.min.js'
import {batch,tau} from './sculpt.mjs.js'
import {harbour} from './inlets.mjs.js'
const {sin,cos,hypot,atan2,min,max}=Math
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
const brass=0xda9741,ivory=0xffefc9,paint=0x256e79,wood=0x8b5030,red=0xb94428,tar=0x303136
const durations=[11,3.24,5.1]
const rows=[
 // harbour, interaction, feet (as coastRoom52), floor, focus above floor
 [19,'fleet107',7.58,-54.68,8.4,9.85,2.12,-55.46],
 [12,'corks107',-74.42,21.42,3.2,-73.42,2.42,16.67],
 [17,'fit107',-73.56,12.85,5.9,-77.72,3.77,4.13]
]
// A wind-up mobile sits on the SAME round table as the two teacups.
// The spindle is clipped to the far rim, clear of the teapot and pourer.
// Three suspended cutouts trace the three ports. Nothing sweeps below
// 1.61 m above the floor, even under the lowest sail.
function fleet(root,attach){
 const fixed=batch(),rotor=batch()
 fixed.box(.792,.933,0,.134,.052,.157,brass)
 fixed.box(.879,.868,0,.048,.183,.159,wood)
 fixed.box(.795,.797,0,.159,.047,.154,brass)
 fixed.beam([.811,.954,0],[.811,2.806,0],.027,wood,9)
 fixed.beam([.811,2.79,0],[0,2.79,0],.026,brass,8)
 fixed.beam([.81,2.54,0],[.51,2.79,0],.019,wood)
 fixed.beam([0,2.68,0],[0,2.817,0],.077,wood,12)
 for(const h of [1.02,2.25,2.75])fixed.beam([.81,h,0],[.81,h+.046,0],.039,brass)
 fixed.beam([.816,1.07,0],[.98,1.07,0],.017,tar)
 fixed.box(.98,1.128,0,.035,.153,.035,brass)
 fixed.beam([.966,1.192,0],[1.087,1.192,0],.026,red,8)
 attach(fixed,'黃銅發條架')
 rotor.beam([0,2.48,0],[0,2.684,0],.022,brass,8)
 rotor.ell(0,2.549,0,.101,.059,.101,red,12,6)
 rotor.ell(0,2.486,0,.056,.051,.056,brass,9,5)
 for(let i=0;i<3;i++){
  const a=i*tau/3,c=cos(a),s=sin(a),h=1.74+i*.065
  const dye=[red,paint,0xe8a03b][i]
  const pt=(u,y,v=0)=>[c*(.516+v)+s*u,h+y,s*(.516+v)-c*u]
  rotor.beam([0,2.55,0],pt(0,2.61-h),.012,brass,6)
  rotor.beam(pt(0,2.61-h),pt(0,.49),.006,wood,4)
  rotor.ell(...pt(0,2.61-h),.029,.038,.029,dye,7,4)
  rotor.beam(pt(0,-.02),pt(0,.51),.012,wood,6)
  rotor.quad(pt(-.03,.44),pt(-.235,.063),pt(-.129,.057,.039),pt(-.023,.45,.003),ivory)
  rotor.quad(pt(-.023,.45,.003),pt(-.129,.057,.039),pt(-.013,.055),pt(-.013,.448),ivory,.89)
  rotor.quad(pt(.017,.381),pt(.018,.058),pt(.198,.078),pt(.141,.19,.033),dye)
  rotor.quad(pt(0,.516),pt(.128,.491),pt(.048,.469),pt(0,.46),red)
  for(const k of [-1,1]){
   rotor.quad(pt(-.279,.049),pt(-.138,-.069,.077*k),pt(.136,-.069,.077*k),pt(.286,.041),dye)
   rotor.beam(pt(-.279,.049),pt(0,.015,.078*k),.011,ivory)
   rotor.beam(pt(0,.015,.078*k),pt(.286,.041),.011,ivory)
  }
  rotor.quad(pt(-.279,.049),pt(0,.015,-.078),pt(.286,.041),pt(0,.015,.078),wood)
 }
 const mobile=attach(rotor,'三港小帆船')
 mobile.rotation.order='ZYX'
 root.position.x+=9.85;root.position.z-=55.46
 return (v,still)=>{
  const a=tau*3*v
  mobile.rotation.y=a
  const swing=still?0:.059*sin(2*a)*sin(.5*tau*v)
  mobile.rotation.z=swing
  // Rotate about the spindle, not the foot of the table.
  mobile.position.set(2.684*sin(swing),2.684*(1-cos(swing)),0)
 }
}

// The net is rigged at the northern eaves (the old drying net faces
// west). The bottom line is above head height even when fully extended.
// Tension comes from the two edge ropes, with belly between the floats.
function corks(root,attach){
 root.position.x+=-78;root.position.z+=23
 const fixed=batch(),cloth=batch(),line=batch()
 for(const x of [.57,8.57]){
  fixed.beam([x,3.7,-6.62],[x,3.4,-6.39],.068,wood,6)
  fixed.beam([x,3.369,-6.46],[x,3.369,-6.32],.111,brass,12)
  fixed.beam([x,3.381,-6.39],[x,3.194,-6.39],.018,tar,5)
 }
 fixed.beam([.57,3.204,-6.39],[8.57,3.204,-6.39],.055,wood,9)
 attach(fixed,'網亭滑輪')
 root.position.y+=3.204;root.position.z-=6.39
 const point=(u,v)=>[.57+8*u,-(.97+.264*sin(.5*tau*u))*v,.127*sin(3*tau*u+.43)*v]
 for(let i=0;i<24;i++){
  const u=i/24,k=(i+1)/24
  for(let j=0;j<4;j++){
   const v=j/4,l=(j+1)/4
   cloth.beam(point(u,v),point(k,l),.012,0xb4864f,4,.012,false)
   cloth.beam(point(u,l),point(k,v),.012,0xe5be81,4,.012,false)
  }
  const a=point(u,1),b=point(k,1)
  cloth.beam(a,b,.033,wood)
  if(!(i%2)){
   const [x,y,z]=point((i+1)/24,1)
   // Store the weighted float positions separately so the glass and
   // cork retain their volume while the light netting gathers above.
   line.ell(x,y,z,.131,.119,.118,i%4?red:ivory,9,5)
   line.beam([x,y-.132,z],[x,y+.132,z],.032,wood,6)
  }
 }
 const mesh=attach(cloth,'透光曬網'),floats=attach(line,'紅白浮子')
 const points=floats.geometry.attributes.position,base=points.array.slice()
 floats.geometry.boundingSphere.radius+=1
 let last=-1
 return v=>{
  if(v===last)return
  last=v;mesh.scale.y=1-.805*v
  for(let i=0;i<points.count;i++){
   const u=(2*Math.floor(i/(points.count/12))+1)/24
   points.setY(i,base[i*3+1]+.805*v*(.97+.264*sin(.5*tau*u)))
  }
  points.needsUpdate=true
 }
}

// Rebuild the open starboard strips in hullRoom with its actual stations
// (4..18 of 21) and sheer line. Lower OUTSIDE the gunwale first, then
// seat into the rebates. The original keel, ribs and upper hook remain.
function fit(root,attach){
 root.position.x-=80.813;root.position.z+=3.338
 const panel=batch(),gantry=batch(),lines=batch()
 const seam=(i,j)=>{
  const q=i/21,u=j/8
  const beam=(2.97+.47*cos(Math.PI*q))*sin(Math.PI*q)**.72+.052
  return [beam*(.152+.85*sin(1.63*u))+.045,1.25+2.89*u+.71*(2*q-1)**4,19.14*(q-.5)+u**3*(q-.5)*1.41]
 }
 for(let j=5;j<=7;j++)for(let i=4;i<19;i++){
  const a=seam(i,j),b=seam(i+1,j),c=seam(i+1,j+1),d=seam(i,j+1)
  const inside=([x,y,z])=>[x-.061,y,z]
  panel.quad(a,d,c,b,j===7?ivory:j===6?paint:0xb37341,.96+.04*sin(i*1.4))
  panel.quad(inside(a),inside(b),inside(c),inside(d),wood)
  if(j===7)panel.quad(d,inside(d),inside(c),c,ivory)
  if(j===5)panel.quad(a,inside(a),inside(b),b,wood)
  if(i===4)panel.quad(a,inside(a),inside(d),d,wood)
  if(i===18)panel.quad(b,c,inside(c),inside(b),wood)
  panel.beam(a,b,.017,wood,5)
  if(!(i%2))panel.ell(a[0]+.035,a[1]+.126,a[2],.029,.052,.052,brass,7,4)
 }
 // The auxiliary rail runs under two existing transverse roof beams.
 const top=11.97
 gantry.box(3.22,12.445,.162,.304,.363,11.68,tar)
 for(const i of [7,15]){
  const [x,y,z]=seam(i,8)
  panel.box(x+.093,y-.062,z,.191,.307,.209,brass)
  panel.beam([x+.093,y,z],[x+.093,y+.233,z],.065,tar)
  gantry.box(3.22,12.074,z,1.71,.412,.514,paint)
  gantry.beam([2.52,11.956,z],[3.972,11.956,z],.077,brass)
  lines.beam([x+.093,y+.22,z],[x+.093,top,z],.029,tar)
 }
 const hull=attach(panel,'補合船身的三道外板')
 attach(gantry,'修船副軌')
 const leads=attach(lines,'起吊鋼纜')
 const pts=leads.geometry.attributes.position,base=pts.array.slice()
 leads.geometry.boundingSphere.radius+=1
 let last=-1
 return v=>{
  if(v===last)return
  last=v
  const slide=.86*ease((1-v)/.24),lift=2.77*(1-ease((v-.24)/.76))
  hull.position.set(slide,lift,0)
  for(let i=0;i<pts.count;i++){
   pts.setX(i,base[3*i]+slide)
   if(base[3*i+1]<top-1)pts.setY(i,base[3*i+1]+lift)
  }
  pts.needsUpdate=true
 }
}
export function south107(scene){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75})
 const sites=rows.map(([id,key,x,z,y,u,h,v],i)=>{
  const port=harbour(id)
  return {key,x:port.x+x,y,z:port.z+z,tx:port.x+u,ty:y+h,tz:port.z+v,i}
 })
 const reset=()=>{for(const s of sites){s.start=-Infinity;s.on=false}}
 reset()
 const elapsed=(s,t)=>max(0,t-s.start)
 const duration=s=>durations[s.i]
 const close=(p,t)=>!Number.isFinite(p?.x+p?.z+p?.y+t)||p.z<5160||p.z>6550?null:
  sites.find(s=>Math.abs(p.y-s.y)<1.12&&hypot(p.x-s.x,p.z-s.z)<2.75)
 function near(p,t){
  const s=close(p,t)
  if(!s)return []
  const working=elapsed(s,t)<duration(s)
  const name=working?['看帆船轉過三座港口','看曬網收放','看外板合縫'][s.i]:
   ['轉動桌邊的小帆船',s.on?'放下曬網':'拉起曬網',s.on?'吊回船板':'試裝船殼外板'][s.i]
  return [{id:s.key,name,note:['茶室・三港帆船','織網亭・北簷','船塢・修船台'][s.i]}]
 }
 function act(id,p,t){
  const s=close(p,t)
  if(!s||s.key!==id)return null
  const busy=elapsed(s,t)<duration(s)
  if(!busy){s.start=t;s.on=!s.on}
  const message=busy?'還在動，先看看。':
   ['三艘船在茶壺上繞圈。去南島看看真帆船吧。',s.on?'紅白浮子升上屋簷。從這裡能望見礁口。':'讓海風吹乾繩結。藍白船板來自南岸船塢。',
    s.on?'對準肋骨，合上三道外板。是茶室裡小帆船的顏色。':'吊起外板，留給船匠修整。'][s.i]
  return {look:atan2(s.tx-p.x,s.tz-p.z),pitch:atan2(p.y+1.24-s.ty,hypot(s.tx-p.x,s.tz-p.z)),message,sound:s.i===0?'local':'spool'}
 }
 function draw(eye,t,still){
  if(!eye){for(const s of sites)if(s.root)s.root.visible=false;return}
  for(const s of sites){
   const near=Math.abs(eye.x-s.x)<66&&Math.abs(eye.z-s.z)<66&&Math.abs(eye.y-s.y)<47
   if(!near){if(s.root)s.root.visible=false;continue}
   if(!s.root){
    const o=harbour(rows[s.i][0]),group=s.root=new T.Group()
    group.position.set(o.x,s.y,o.z);scene.add(group)
    s.animate=[fleet,corks,fit][s.i](group,(b,name)=>b.attach(group,mat,name,true))
   }
   s.root.visible=true
   const fraction=ease(elapsed(s,t)/duration(s))
   s.animate(s.i===0||s.on?fraction:1-fraction,still)
  }
 }
 return {near,act,draw,reset}
}
