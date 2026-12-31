// Real casements facing the road. +U is across the facade, +D is outdoors.
// The jambs, curved lintel, rebate, sill and inset glass have separate depths.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,sin,cos} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {stool77,stairs77} from './sill77.mjs.js'
import {capePlanters77} from './pots77.mjs.js'
const {PI,min,sqrt}=Math
const chalk=0xfff3d1,straw=0xd7aa6e,oak=0x874723,walnut=0x522b1b,brass=0xe7b550
const sea=0x397c79
function arch(b,g,x,y,l,r,w,base,top,t,timber,door=false){
 const s=l+y
 const at=(a,R,D)=>[x+cos(a)*R,s+sin(a)*R,D]
 // Compound sill and vertical stiles support the dry arch all the way through.
 for(const k of [-1,1]){
  const width=w-r
  b.box(x+k*(r+width/2),(base+top)/2,0,width,top-base,2*t,timber)
  b.box(x+k*(r+.008),y+l*.5,0,.028,l+.02,t*2+.031,straw)
 }
 b.box(x,(base+y)/2,0,2*r,y-base,2*t,timber)
 // Equal horizontal spans would make near vertical segments at the spring
 // point almost disappear. Sample in equal radians.
 const n=door?26:18
 for(let j=0;j<n;j++){
  const a=PI*j/n,c=a+PI/n
  for(const e of [-t,t]){
   const A=at(a,r,e),B=at(c,r,e)
   b.quad(A,B,[B[0],top,e],[A[0],top,e],timber)
  }
  b.quad(at(a,r,-t),at(a,r,t),at(c,r,t),at(c,r,-t),straw)
  // Frame under the arch is continuous even on the interior.
  for(const e of [-1,1]){
   const d=e*(t+.016)
   b.quad(at(a,r-.022,d),at(a,r+.064,d),at(c,r+.064,d),at(c,r-.022,d),chalk)
   b.quad(at(a,r+.064,d),at(a,r+.064,t*e),at(c,r+.064,t*e),at(c,r+.064,d),0xd8c5a1)
   b.quad(at(a,r-.022,d),at(a,r-.022,.011*e),at(c,r-.022,.011*e),at(c,r-.022,d),0xe3c497)
   b.beam(at(a,r+.052,d),at(c,r+.052,d),.010,0xfae2b9,5,.010,false)
  }
  const inner=g.pt(x,s,.001,0xa0c9c6),v=g.pt(...at(a,r,.001),0x91c0bb),u=g.pt(...at(c,r,.001),0x91c0bb)
  g.idx.push(inner,v,u)
 }
 g.quad([x-r,y,.001],[x+r,y,.001],[x+r,s,.001],[x-r,s,.001],0xc7dcce)
 for(const e of [-1,1]){
  for(const k of [-1,1]){
   b.box(x+k*(r+.021),y+l*.5,e*(t+.009),.086,l+.017,.033,0xf3ddba)
   b.box(x+k*(r+.016),y+l*.5,e*(t+.021),.048,l+.014,.019,chalk)
   b.box(x+k*(r-.006),y+l*.5,e*(t*.51),.027,l+.019,t+.012,chalk)
  }
  b.box(x,y-.03,e*(t+.009),2*r+.17,.072,.065,0xe3c097)
  b.box(x,s,e*.027,r*2,.034,.026,chalk)
 }
 b.box(x,y-.009,door?.013:.041,r*2+.16,.047,t*2+(door?.086:.182),chalk)
 const panes=door?3:2
 for(let i=1;i<panes;i++){
  const u=r*(i/panes*2-1),v=s+sqrt(r*r-u*u)
  b.box(x+u,(y+v)*.5,0,.023,v-y,.067,0xffefcf)
 }
 for(const h of (door?[.33,.66]:[.51]))b.box(x,y+l*h,0,2*r,.026,.067,0xffedc6)
 if(!door)for(const sign of [-1,1]){
  const u=x+sign*(r-.025)
  b.box(u,y-.113,.119,.078,.16,.072,straw)
  b.beam([u,y-.215,.09],[u,y-.066,.194],.038,chalk,4)
 }
}
function hinge(door,finish,glass){
 const panel=batch(),panes=batch(),gold=batch()
 const x=-.712
 arch(panel,panes,x,1.051,.856,.429,.7,.009,2.542,.055,0xaa602e,true)
 for(const e of [-1,1]){
  const z=e*.061
  for(const s of [-1,1]){
   const u=x+s*.285
   panel.box(u,.524,z,.5,.715,.028,0x83411f)
   panel.box(u,.53,e*.082,.413,.568,.024,oak)
   for(let i=0;i<4;i++){
    panel.box(u+(i-1.5)*.097,.53,.094*e,.092,.54,.023,i%2?0x9e552a:0x965027)
   }
   for(const j of [-1,1]){
    panel.box(u+.238*j,.53,.094*e,.041,.66,.046,0xbe7640)
    panel.box(u,.529+j*.321,.094*e,.472,.038,.046,j>0?0xc78849:0xaa5a24)
   }
   panel.box(x+s*.595,1.715,.057*e,.013,1.507,.011,0x804020)
  }
  panel.box(x,.099,e*.068,1.38,.074,.045,walnut)
  panel.box(x,2.471,e*.066,1.38,.089,.051,0xbd7942)
  for(const v of [.319,1.25,2.171]){
   panel.box(-.115,v,z,.189,.046,.031,walnut)
   for(const u of [-.18,-.075])gold.ell(u,v,e*.083,.012,.011,.008,brass,6,4)
  }
  const k=-1.291
  gold.box(k,.994,e*.083,.108,.218,.020,0x825020)
  for(let j of [-1,1])gold.ell(k,.997+j*.088,e*.097,.011,.011,.008,0xf2c256,8,4)
  gold.beam([k,1.03,e*.084],[k,1.03,e*.17],.05,0xa26b2e,14,.036)
  gold.ell(k,1.028,e*.178,.061,.059,.054,brass,18,9)
  gold.ell(k,.96,e*.094,.012,.02,.005,walnut,8,4)
 }
 const leaf=panel.attach(door,finish,'海風玄關・雙面榫框',true)
 const hardware=gold.attach(door,new T.MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.42,side:T.DoubleSide}),'進出門・握把與銅件',true)
 const clear=panes.attach(door,glass,'進出門・弧頂玻璃')
 for(const mesh of [leaf,clear,hardware])mesh.position.y=28.14
 return {hardware,clear,leaf}
}
function curtains(front){
 // Folded café curtains, gathered to the jambs. No plane across the sight line.
 const b=batch()
 for(const x of [-1.195,1.187]){
  b.beam([x-.368,1.927,-.168],[x+.368,1.927,-.168],.014,oak,8)
  for(const s of [-1,1]){
   b.beam([x+s*.315,1.912,-.069],[x+s*.315,1.912,-.174],.022,brass,8)
   const point=(u,v)=>{
    const fold=sin(tau*(3*u+.18*v))
    const gap=1-.446*Math.exp(-(((v-.684)/.212)**2))
    const h=v*(1.046+u*.061+fold*.014)
    return [x+s*(.326-.155*u*gap),1.916-h,-.164-.023*fold-.014*sin(3*v)-.017*cos(2*u)]
   }
   for(let j=0;j<25;j++)for(let i=0;i<16;i++){
    const u=i/16,v=j/25
    const c=j===24||j===21||j===1||i===15?0xd27446:j===16||j===17?sea:((i%4===1&&j%5===0)?0xe7cab3:0xffedd4)
    b.quad(point(u,v),point(u+.0625,v),point(u+.0625,v+.04),point(u,v+.04),c,.965+.055*cos(3*tau*u))
   }
   for(let j=0;j<4;j++){
    const A=point(j/4,0)
    b.beam(A,[A[0],1.935,-.17],.007,brass,6)
   }
  }
 }
 const mesh=b.attach(front,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x211308}),'窗下手縫小簾')
 return mesh
}
export function porch77(room,door,wood,wall,bulb){
 const front=new T.Group()
 front.name='玄關・穿透雙窗'
 front.position.set(5.295,0,-1.063);front.rotation.y=PI/2
 room.add(front)
 const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.811,side:T.DoubleSide,emissive:0x22170b})
 finishSurface(surface,'town')
 const b=batch(),clear=batch()
 arch(b,clear,1.262,.706,.948,.282,.555,-.54,2.77,.09,0xffd581)
 arch(b,clear,-1.273,.706,.948,.282,.56,-.54,2.77,.09,0xffd581)
 // Fill narrow strips at the inner jamb where the door opens.
 for(const s of [-1,1]){
  b.box(s*.739,1.31,.101,.108,2.639,.077,straw)
  b.box(s*.791,1.31,.118,.037,2.638,.066,chalk)
  b.box(s*.705,1.341,-.063,.055,2.594,.087,oak)
  for(let j=0;j<8;j++){
   const u=s*(.812+j*.14)
   b.box(u,.323,.096,.136,.58,.016,j%3?0xe6af5c:0xeeb967)
  }
  b.box(s*1.29,.078,.108,1.009,.099,.051,oak)
  b.box(s*1.29,.618,.104,1.03,.058,.048,straw)
  b.box(s*1.29,.651,.124,1.03,.02,.063,0xffdda4)
  for(let j=0;j<10;j++)b.box(s*(.824+j*.103),2.377,.094,.099,.558,.014,j%4?0xf8ca72:0xf6c367)
 }
 // Return timbers with small rain-gutter clips.
 b.box(1.767,1.25,.109,.059,2.655,.061,0x8c5734)
 for(let j=0;j<5;j++)b.box(1.765,.142+.589*j,.134,.103,.033,.105,0xbe9b62)
 for(const u of [-1.75,1.75]){
  b.box(u,2.663,.148,.146,.235,.209,0x844b2c)
  b.beam([u,2.333,.115],[u,2.631,.389],.061,oak,5)
  b.box(u,2.71,.28,.114,.098,.468,0xd18b51)
 }
 b.box(0,2.674,.194,3.892,.118,.128,oak)
 b.box(0,2.615,.19,3.814,.041,.151,straw)
 // Low, drained threshold with cross boards and seam shadows.
 for(let k=0;k<11;k++){
  const v=.147+.162*k
  b.box(0,.008,v,1.49,.024,.156,k%3?0xae7247:0xa96b45)
  for(const i of [-1,1])b.ell(i*.623,.021,v,.007,.002,.007,0x6c4730,6,4)
 }
 b.box(0,.012,1.916,1.488,.027,.098,walnut)
 for(const e of [-1,1])b.box(e*.736,.014,1.036,.041,.036,1.87,0x865032)
 // Small timber pegs, hooks and folded oilskins on the
 // left inside return. Keep both the threshold and the hinge swept area clear.
 b.box(-1.627,1.387,-.892,.087,.145,1.469,0x905434)
 for(let i=0;i<4;i++){
  const v=-1.486+i*.311
  b.beam([-1.627,1.392,v],[-1.467,1.478,v],.023,0xce8551,9,.029)
  b.ell(-1.467,1.478,v,.037,.041,.037,0xdeab61,10,6)
 }
 // Tape on the hook and three folds hang against the wall.
 for(const [z,len,col] of [[-1.47,.89,0xf3b445],[-.84,.64,0x468882]]){
  for(const k of [-1,1])b.beam([-1.527,1.286,z+.108*k],[-1.536,1.458,z],.012,oak,7)
  const pt=(u,v)=>[-1.548+.035*cos(u*13.89+v*.71)+.077*sin(v*PI),1.306-len*v+.036*cos(7.2*u)*v,z+(u-.5)*(.219+.191*v)]
  for(let j=0;j<13;j++)for(let k=0;k<22;k++){
   const q=(a,b)=>pt((k+a)/22,(j+b)/13)
   b.quad(q(0,0),q(0,1),q(1,1),q(1,0),j===12?0xf5d694:col)
  }
 }
 b.attach(front,surface,'坡頂小屋・迎風拱洞和滴水簷',true)
 const glass=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.113,metalness:.17,roughness:.21,depthWrite:false})
 glass.forceSinglePass=true
 const panes=clear.attach(front,glass,'門邊玻璃・內外通透')
 const leaf=hinge(door,surface,glass)
 const drapes=curtains(front)
 const plants=capePlanters77(room)
 const trim=batch()
 stool77(trim);stairs77(trim)
 const detail=trim.attach(room,surface,'廚房小木階與坡道石工',true)
 let warm=-1
 const bright=new T.Color(0xffe49e)
 return (d,t=0,quality=true)=>{
  front.visible=d<660;leaf.leaf.visible=d<660;detail.visible=d<128
  if(d>=660)return
  leaf.hardware.visible=d<58;panes.visible=leaf.clear.visible=d<154
  drapes.visible=d<(quality?108:47)
  const w=min(1,daylight.night+daylight.dusk*.277)
  plants(d,t,quality,w)
  if(Math.abs(warm-w)>.009||warm===-1){
   warm=w
   wood.emissive.set(0x302014).lerp(new T.Color(0xc58749),.58*w)
   wall.emissive.set(0x251607).lerp(new T.Color(0x894623),.29*w)
   bulb.material.color.set(0xffecc2).multiplyScalar(1.04+2.37*w)
   glass.emissive.copy(bright).multiplyScalar(w*1.41)
   glass.opacity=.072+.108*w
   drapes.material.emissive.set(0x211308).lerp(new T.Color(0xc5742c),w)
  }
 }
}
