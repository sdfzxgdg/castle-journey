// Former harbour warehouses below the sloping sea road. Each arched
// bay terminates at a real wood or brick face. No fake open black doors.
import {bluff} from './harbour-edge.mjs.js'
import {batch,shade,random} from '../sculpt.mjs.js'
import {parcel,block} from '../atlas.mjs.js'
import {plantation} from './canopy.mjs.js'
const {abs,PI,cos,sin,min,max,hypot}=Math
const sand=0xdab38b,milk=0xf3dbb6,ink=0x383635,wood=0x74422b,oak=0x906044,stone=0xbda883
export function seaSteps(T,parent,{face,start,ground}){
 const {L,R,near:z,far}=bluff,r=random(527598132)
 const stonework=batch(),metal=batch(),garden=[],window=batch()
 const rock=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const roof=x=>ground(x,far)+.076
 const top=(x,v=z)=>[x,roof(x)-.049*(v-z)/(far-z),v]
 const groundY=x=>ground(x,z)
 const foot=(x,u=0)=>[x,groundY(x)-1.89,z-u]
 const offset=(p,d)=>[p[0],p[1]+d,p[2]]
 const solid=(x,Z,w,d,b,t,a=0)=>parcel(x+5140,Z+4510,w,d,b,t,a)
 const pier=(x,b,t,width)=>{
  stonework.box(x,(b+t)*.5,z-.18,width,t-b,.527,stone)
  const n=Math.round((t-b)*1.42)
  for(let j=1;j<n;j++){
   const y=b+(t-b)*j/n
   if(j%3===0)stonework.box(x,y,z-.259,width+.09,.247,.589,shade(0xcead8c,.91+r()*.17))
   else stonework.box(x,y,z-.446,width,.028,.014,0x8a6952)
  }
  stonework.box(x,t,z-.238,width+.194,.315,.705,milk)
  stonework.box(x,b+.247,z-.278,width+.143,1.216,.673,0x91806f)
  solid(x,z-.25,width+.167,.683,b-1,t+.243)
 }
 for(let j=L;j<R;j++){
  start(j,z)
  const u=j+1,p0=foot(j),p1=foot(u),p2=top(u),p3=top(j)
  // UV courses are shared in absolute height at the springing lines.
  face([p0,p1,p2,p3],j%9?0xaca08c:0x9b8d7c,6,1,1,0)
  face([p3,p2,top(u,far),top(j,far)],0xd6bc9c,5,1,7.9,.177)
  solid(j+.5,z-.011,1.028,.281,min(p0[1],p1[1]),max(p2[1],p3[1])+1.03)
  const c=(p2[1]+p3[1])/2
  const q=(x,v,h)=>[x,roof(x)+h,z+v]
  const rail=(h,d,n,tone)=>{
   stonework.quad(q(j,-d,h),q(u,-d,h),q(u,-d,h+n),q(j,-d,h+n),tone)
   stonework.quad(q(j,-d,h+n),q(u,-d,h+n),q(u,d,h+n),q(j,d,h+n),tone)
   stonework.quad(q(j,d,h+n),q(u,d,h+n),q(u,d,h),q(j,d,h),shade(tone,.87))
   stonework.quad(q(j,d,h),q(u,d,h),q(u,-d,h),q(j,-d,h),shade(tone,.65))
  }
  rail(-.347,.496,.297,sand);rail(-.093,.352,.385,stone)
  for(const h of [.659,1.053])metal.beam(q(j,0,h),q(u,0,h),.046,ink,6)
  metal.beam(q(j,0,.247),q(j,0,1.098),.052,ink,6,.046)
  if((j-L)%5===0){
   stonework.box(j,roof(j)+.457,z,.553,1.287,.634,stone)
   stonework.box(j,roof(j)+1.095,z,.682,.216,.732,milk)
  }
  if(abs(j+104)<32&&r()<.63){
   const k=.79+r()*.74
   garden.push(['Ivy',j,c-.611,z-.5,k,k,k,0x718138,r()*6.28])
   for(let m=0;m<3;m++){
    const size=.4+.48*r()
    garden.push([r()>.82?'Blossom':'Ivy',j-.642+1.32*r(),c-.26-r()*.893,z-.654,size,size,size,r()>.39?0x588735:0xa98b44,r()*6.28])
   }
  }
 }
 for(const x of [L,R]){
  face([foot(x),[x,groundY(x)-1.89,far],top(x,far),top(x)],0xb3a084,6,8,1,1)
  solid(x,z+4,.265,8.226,groundY(x)-1.91,roof(x)+1.11)
  for(const h of [.379,.982])metal.beam(offset(top(x),h),offset(top(x,far),h),.061,ink,7)
  for(let j=0;j<5;j++)metal.beam(top(x,z+j*2),offset(top(x,z+j*2),1.026),.068,ink,7)
 }
 // Salt vaults have fanlight grilles above a short double door.
 for(let i=0;i<10;i++){
  const x=L+(i+.5)*(R-L)/10
  const floor=groundY(x),span=roof(x)-floor
  const width=min(i===5?2.61:2.236,.296*span),cornice=min(span-1.693-width,7)
  const h=floor+max(1.749,cornice*.421+1.223),Z=z-.127
  const edge=(a,w=0,k=0)=>[x+(w+width)*cos(a),h+(w+width)*sin(a),Z-k]
  const col=[0x6b4834,0x364d42,0x844534,0x4a5241][i%4]
  if(span<3.91)continue
  pier(x-3.43,groundY(x-3.43)-.27,roof(x-3.43)-.651,.587)
  for(let s of [-1,1]){
   pier(x+s*(width+.29),min(floor-.442,groundY(x+s*width)-.293),h-.13,.543)
  }
  for(let j=0;j<17;j++){
   const a=j*PI/17,b=a+PI/17-.0024,m=j===8?.662:.525
   const depth=j===8?.407:.28
   stonework.quad(edge(a,0,depth),edge(b,0,depth),edge(b,m,depth),edge(a,m,depth),shade(j===8?milk:sand,.815+.309*r()))
   stonework.quad(edge(a,0,depth),edge(a),edge(b),edge(b,0,depth),0x69503a)
   stonework.quad(edge(a,m,depth),edge(b,m,depth),edge(b,m,-.13),edge(a,m,-.13),0xbca889)
   const mid=[x,h,Z-.019],A=offset(edge(a),0),B=offset(edge(b),0)
   window.quad(mid,A,B,[x+.09*cos(b),h+.09*sin(b),Z-.014],j%4?0x253838:0x44362b)
   if(j%2===0)metal.beam([x,h,Z-.012],edge(a,0,.042),.048,ink,5)
  }
  const bottom=min(floor,groundY(x+width),groundY(x-width))-.274
  stonework.box(x,(bottom+h)*.5,Z+.052,width*2,h-bottom,.13,0x2b2320)
  for(let j=0;j<18;j++){
   const w=width/9,U=x+(j-8.5)*w
   const mat=shade(col,.771+.359*r())
   stonework.box(U,(h+bottom)*.5,Z-.044,w-.013,h-bottom,.108,mat)
  }
  stonework.box(x,h,Z-.119,width*2+.134,.195,.201,wood)
  for(let s of [-1,1]){
   for(const k of [h-.477,h-1.861]){
    metal.box(x+width*s*.713,k,Z-.124,width*.512,.091,.088,ink)
    for(const j of [-1,1])metal.ell(x+width*s*.713+j*width*.209,k,Z-.174,.035,.037,.016,0x9b7442,6,3)
   }
   metal.box(x+s*.12,floor+1.05,Z-.118,.099,.278,.136,ink)
   metal.beam([x+s*.12,floor+1.06,Z-.145],[x+s*.12,floor+1.06,Z-.248],.048,0xb38f46,6)
  }
  if(span>10.51){
   const y=(roof(x)+h+width)*.5+.116
   for(let m=-1;m<2;m++){
    const u=x+m*1.36
    stonework.box(u,y,z-.05,1.05,1.521,.22,milk)
    window.box(u,y,z-.164,.832,1.254,.061,0x2d474a)
    metal.box(u,y,z-.223,.072,1.247,.089,ink)
    metal.box(u,y+.126,z-.224,.839,.072,.084,ink)
    stonework.box(u,y-.786,z-.189,1.317,.151,.516,sand)
   }
  }
 }
 const hedge=plantation(parent,garden)
 const a=stonework.attach(parent,rock,'燈塔坡・承重拱廊',true)
 const b=window.attach(parent,rock,'倉窖・高窗')
 const c=metal.attach(parent,rock,'倉窖・欄杆',true)
 return (x,y,z,fine)=>{
  const d=hypot(x+106,y-12,z-115)
  a.visible=d<(fine?1152:764)
  a.castShadow=c.castShadow=d<(fine?183:94)
  b.visible=d<(fine?802:627);c.visible=d<(fine?519:333)
  hedge(max(0,d-28))
 }
}
