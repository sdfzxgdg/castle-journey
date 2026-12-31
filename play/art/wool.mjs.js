// Belt drive and pitman on a common wooden frame. A looping cord
// connects the tangent points of two unequal pulleys; it never floats.
import * as T from '../vendor/three.module.min.js'
import {batch,sin,cos,tau,min,max,hypot} from '../sculpt.mjs.js'
import {parcel} from '../atlas.mjs.js'
import {refuge} from './homestead.mjs.js'
const X=1458.143,Z=6428.36,Y=refuge.y+.024
const R=.729,r=R/8,L=.995,fly=1.197,shaft=-.223
const ash=0x9f6035,beech=0xcb985b,dark=0x563421,metal=0x4f4942,cord=0xecc581
let turnAt=-1e5
export function turnWheel(p,t){
 if(wheelAge(t)>6.1)turnAt=t
 return [Math.atan2(X-p.x,Z-p.z),.342]
}
export function wheelAge(t){return t>=turnAt?t-turnAt:1e5}
export function parkWheel(){turnAt=-1e5}
export function wheelPhase(t){
 const s=min(6.1,max(0,t))
 // Angular speed grows under a single push, then decays under load.
 const w=10*Math.PI/3.745
 const a=s<.61?.5*w*s*s/.61:s<2?w*(s-.305):w*1.695+w*((s-2)-(s-2)**2/8.2)
 const y=fly+.115*cos(a),z=shaft+.115*sin(a)
 const d=hypot(y-.18,z+.75)
 const l=.743
 const q=Math.acos(Math.max(-1,Math.min(1,(l*l+d*d-L*L)/(2*l*d))))
 const n=Math.atan2(y-.18,z+.75)-q
 return {a,b:a*R/r,y,z,h:.18+l*sin(n),v:-.75+l*cos(n),n}
}
function pulley(b,R,W,col){
 const at=(a,q,x)=>[x,R*q*cos(a),R*q*sin(a)]
 for(const v of [-W/2,W/2]){
  for(let i=0;i<40;i++){
   const a=tau*i/40,z=a+tau/40
   b.quad(at(a,.929,v),at(z,.929,v),at(z,1.027,v),at(a,1.027,v),col,.87+.15*sin(a))
   b.quad(at(a,1.027,v),at(z,1.027,v),at(z,.997,0),at(a,.997,0),col)
   b.quad(at(a,.929,v),at(z,.929,v),at(z,.929,0),at(a,.929,0),col,.62)
  }
 }
}
export function wireWheel(scene){
 const root=new T.Group()
 root.name='牧人小屋・踏板紡車';root.position.set(X,Y,Z);scene.add(root)
 const b=batch(),w=batch(),flyer=batch(),foot=batch(),rod=batch(),paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide})
 for(let s of [-1,1]){
  for(let q of [-1,1]){
   b.beam([s*.43,0,shaft+.8*q],[s*.22,fly+.044,shaft],.053,ash,9,.078)
   b.beam([s*.373,.031,.966*q],[s*.373,.16,.966*q],.096,dark,8,.071)
  }
  b.box(s*.374,.116,0,.102,.087,2.196,ash)
  b.box(0,.104,s*.974,.839,.108,.133,beech)
  b.beam([s*.15,.152,.934],[s*.153,fly+.24,.953],.05,ash,7,.034)
  b.beam([s*.235,fly,shaft],[s*.15,fly+.143,.945],.034,beech,7)
 }
 b.beam([-.449,.18,-.75],[.483,.18,-.75],.029,metal,9)
 b.beam([-.328,fly,shaft],[.367,fly,shaft],.034,dark,9)
 w.beam([-.336,0,0],[.346,0,0],.092,ash,11)
 w.beam([.337,0,0],[.343,.115,0],.034,metal,8)
 w.beam([.341,.115,0],[.465,.115,0],.02,metal,8)
 for(let i=0;i<14;i++){
  const t=tau*i/14
  const P=(k)=>[0,cos(t)*k*R,sin(t)*k*R]
  w.beam(P(.06),P(.968),.0254,i%3?ash:beech,8,.019)
  for(const q of [.17,.286,.876])w.beam(P(q),P(q+.051),.033,beech,8,.035)
 }
 pulley(w,R,.086,0x7a4526)
 const V=1.049,h=fly+.179,dy=h-fly,dz=V-shaft,D=hypot(dy,dz),q=Math.acos((R-r)/D)
 const axis=Math.atan2(dz,dy)
 const cordPoint=(a,k)=>[0,fly+dy*k+cos(a)*(k?r:R),shaft+dz*k+sin(a)*(k?r:R)]
 for(const sign of [-1,1]){
  const a=axis+q*sign
  b.beam(cordPoint(a,0),cordPoint(a,1),.0099,cord,6)
  const wall=sign*.142
  flyer.beam([wall,0,0],[wall+sign*.024,0,0],.126,dark,14)
  b.beam([.234*sign,h-.113,.942],[.234*sign,h+.014,V],.042,beech,7)
 }
 for(let k of [0,1]){
  const start=axis+q*(k?-1:1),end=axis+(k?q:tau-q)
  for(let i=0;i<32;i++)b.beam(cordPoint(start+(end-start)*i/32,k),cordPoint(start+(end-start)*(i+1)/32,k),.0097,cord,4,.0097,false)
 }
 flyer.beam([-.315,0,0],[.31,0,0],.036,metal,9)
 pulley(flyer,r,.036,beech)
 for(let j of [-1,1]){
  flyer.beam([.026*j,0,0],[.141*j,0,0],.082,j>0?0xf2e5bc:0xb88156,16,.074)
  flyer.beam([.071*j,.017,0],[.072*j,.16,0],.009,metal,5)
 }
 b.beam([.082,h+.096,V],[.043,h+.43,1.44],.0054,cord,5)
 b.beam([.049,.07,1.519],[.046,h+.507,1.442],.032,ash,8,.019)
 b.ell(.03,h+.63,1.462,.106,.197,.122,0xf4eacb,12,8,0,.34)
 foot.box(.221,0,.354,.334,.057,.729,0x8d5629)
 foot.beam([.218,.001,.743],[.46,0,.743],.022,metal,8)
 rod.beam([0,0,0],[0,1,0],.022,beech,7)
 b.attach(root,paint,'腳架與交切弦線',true)
 const wheel=w.attach(root,paint,'楓木驅動輪',true),hub=flyer.attach(root,paint,'紡錘',true)
 const crank=rod.attach(root,paint,'連桿',true),pedal=foot.attach(root,paint,'腳踏板',true)
 wheel.position.set(0,fly,shaft);hub.position.set(0,h,V);pedal.position.set(0,.18,-.75)
 parcel(X,Z+.167,.924,2.815,Y-.21,Y+2.08)
 const point=new T.Vector3(),up=new T.Vector3(0,1,0)
 return (p,t)=>{
  root.visible=hypot(p.x-X,p.z-Z)<72
  if(!root.visible)return
  const q=wheelPhase(wheelAge(t))
  wheel.rotation.x=q.a;hub.rotation.x=q.b;pedal.rotation.x=-q.n
  crank.position.set(.437,q.h,q.v)
  crank.scale.y=L
  crank.quaternion.setFromUnitVectors(up,point.set(0,q.y-q.h,q.z-q.v).normalize())
 }
}
