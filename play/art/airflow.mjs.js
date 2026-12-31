import * as T from '../vendor/three.module.min.js'
import {daylight} from '../almanac.mjs.js'
import {batch,sin,cos,tau,PI,abs,hypot} from '../sculpt.mjs.js'
// Graduated hoops give wind direction from either side of the runway.
// Flow lines, crop tips, fabric and cloud drift all follow the westerly.
export function weatherVane(scene){
 const pieces=[]
 function add(x,y,z,red){
  const k=pieces.length,gear=batch()
  gear.beam([0,.29,0],[0,-.81,0],.165,0x524434,8)
  gear.beam([0,-.54,0],[.97,-.54,0],.106,0x553627,7)
  const field=Math.abs(x-1980)<156&&Math.abs(z-6400)<186
  if(field){
   gear.beam([0,.308,0],[0,.456,0],.201,0xd8ac53,8,.071)
   for(let j=0;j<5;j++){
    const a=j*tau/5
    gear.beam([.341,-.54,0],[.98,-.54+.671*cos(a),.671*sin(a)],.024,0x655340,5)
   }
  }
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const base=gear.attach(scene,m,'風標・轉軸',true);base.position.set(x,y,z)
  const b=batch(),hoop=(u,a)=>[.98+.778*u,-.54+(.671-u*.057)*cos(a),(.671-u*.057)*sin(a)]
  for(let i=0;i<7;i++)for(let j=0;j<15;j++){
   const a=j*tau/15,e=a+tau/15
   b.quad(hoop(i,a),hoop(i,e),hoop(i+1,e),hoop(i+1,a),i%2?0xffefce:red,.83+.17*cos(a))
   if(field&&i===6)b.beam(hoop(7,a),hoop(7,e),.023,0xf5d08e,4)
   if(field&&j%5===0)b.beam(hoop(i,a),hoop(i+1,a),.013,i%2?0xcfbd97:0xb63624,4)
   if(i===0)b.beam(hoop(i,a),hoop(i,e),.034,0x5c5645,5)
  }
  const cloth=b.attach(base,m,'風向袋・條紋帆布')
  const pos=cloth.geometry.attributes.position,rest=pos.array.slice()
  pos.setUsage(T.DynamicDrawUsage)
  pieces.push({base,x,z,k,pos,rest,field})
 }
 return {add,update(t,p,q){
  for(const {base,x,z,k,pos,rest,field} of pieces){
   if(hypot(p-x,q-z)>426)continue
   const T=t*1.18+.0012*x+.0021*z,wind=Math.min(1.4,Math.max(.48,daylight.wind))
   base.rotation.y=-.29+.117*sin(T*.46)+.053*sin(T*1.69+k)
   for(let i=0;i<pos.count;i++){
    const u=rest[3*i],L=(u-.98)/5.45
    const y=(field?2.28-1.326*wind:1.55-.83*wind)+.25*cos(T)+.29*wind*sin(4.13*T-u)
    pos.setXYZ(i,u-.113*y*y*L*L*L,rest[3*i+1]-L*L*y,rest[3*i+2]+L*wind*(.18*sin(4.4*T-u)+.069*sin(7.1*T-u*3)))
   }
   pos.needsUpdate=true
  }
 }}
}
// All runway pigment now goes through airfield52Ground at the end of
// alpineSurface, after the road and meadow passes. Keep the world import.
export const strip47=''
