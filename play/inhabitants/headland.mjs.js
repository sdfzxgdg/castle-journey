import {birdFlight} from '../art/flight.mjs.js'
import {plantation} from '../art/canopy.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,tau,hypot} from '../sculpt.mjs.js'
import {capeY,coastRoad} from '../cape.mjs.js'

// The centre of the porch and the entire path down to the slip stay clear.
export function headland(scene){
 const flowers=[]
 const b=batch(),r=random(4672)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 function sprig(x,y,z,h,tint,detail){
  const a=tau*r(),u=x+cos(a)*h*.32,v=z+sin(a)*h*.32
  b.beam([x,y,z],[u,y+h,v],.012,0x547032,4,.006,false)
  for(let j=0;j<3;j++){
   const A=a+j*2.4,X=x+(u-x)*j*.25,Y=y+j*h*.25,Z=z+(v-z)*j*.25,L=.09+r()*.11
   const P=[X,Y,Z],Q=[X+L*cos(A),Y+.09,Z+L*sin(A)]
   b.quad(P,[X+L*.55*cos(A)-.043*sin(A),Y+.08,Z+L*.55*sin(A)+.043*cos(A)],Q,[X+L*.55*cos(A)+.043*sin(A),Y+.07,Z+L*.55*sin(A)-.043*cos(A)],j===0?0x356640:0x82a537)
  }
  if(detail)for(let k=0;k<5;k++){
   const q=k*tau/5
   b.ell(u+.046*cos(q),y+h+.021,v+.046*sin(q),.045,.028,.043,tint,5,3)
  }
  b.ell(u,y+h+.03,v,detail?.027:.059,.044,detail?.027:.056,detail?0xffd06a:tint,5,3)
 }
 for(const [x,y,z,w] of [[8258.15,41.29,4181.77,2.32],[8259,44.86,4181.81,2.1]]){
  b.box(x,y-.118,z,.33,.24,w,0x8c442a)
  for(const h of [0,-.18])b.box(x+.009,y+h,z,.37,.048,w+.04,0xd28055)
  for(let k=0;k<33;k++)sprig(x+.18*r()-.074,y,z+(r()-.5)*w,.16+r()*.28,k%4?0xe64a51:0xffeee0,true)
 }
 for(const s of [-1,1]){
  const z=4179.04+s*1.35
  // Porch pots live in the kitchen's co-ordinate system. Reserve the old
  // garden stream so this change cannot reseed the sloping beds or harbour.
  for(let j=0;j<16*7;j++)r()
  for(let i=0;i<120;i++){
   const x=8261.36+r()*4.9,Z=z+s*r()*.59,y=41.06-(x-8261.36)*.537-.27
   if(i%4===0)flowers.push(['Ivy',x,y-.15,Z,.47,.51,.46,i%3?0x3f7846:0x69953b,i])
   sprig(x,y+.09,Z,.26+r()*.47,[0xf16362,0xffb748,0xfff2ee][i%3],true)
  }
 }
 // The new hooded lamp is attached to the jamb of the house.
 const garden=b.attach(scene,mat,'黃屋門廊與扶梯花圃',true)
 const gardenBeds=new T.Group();scene.add(gardenBeds);const rustle=plantation(gardenBeds,flowers)
 const edge=batch()
 let last
 for(let i=122;i<=480;i++){
  const [x,,z]=coastRoad[i],[a,,c]=coastRoad[i-1],[u,,v]=coastRoad[i+1],l=hypot(u-a,v-c)
  const X=x-(v-c)*2.61/l,Z=z+(u-a)*2.61/l,Y=capeY(X,Z)
  if(last&&hypot(X-last[0],Z-last[2])<=3.02)continue
  edge.box(X,Y+.3,Z,.14,1.31,.14,i%5?0xf7eacf:0xd3c4ae)
  edge.box(X,Y+.08,Z,.224,.336,.233,0x777362)
  if(i%4===2)edge.box(X,Y+.713,Z,.162,.118,.163,0xcb7a33)
  edge.box(X,Y+.92,Z,.153,.064,.153,i%2?0xf2b353:0xf2efe1)
  if(last)for(const h of [.36,.73])edge.beam([last[0],last[1]+h,last[2]],[X,Y+h,Z],h>.4?.112:.042,h>.4?0xffefcf:0xb8bbb0,8)
  last=[X,Y,Z]
 }
 const rail=edge.attach(scene,mat,'迴旋坡雙層護欄',true)
 const net=batch()
 for(const [x,z] of [[8368.34,4197],[8368.67,4216],[8335.04,4206],[8369,4229]]){
  for(let n=0;n<3;n++){
   let X=x+n*.37,Z=z+n*1.1
   net.beam([X,2.31,Z],[X,2.97,Z],.4,0x6e563f,13,.48)
   for(let j=0;j<4;j++)net.beam([X,2.37+.18*j,Z],[X,2.4+.18*j,Z],.433+.023*j,0xe1ac64,13)
   for(let j=0;j<7;j++)net.ell(X+.3*cos(j*2),2.96+.16*r(),Z+.3*sin(j*2),.145,.148,.145,j%2?0xd04b26:0xeed999,7,4)
  }
 }
 const traps=net.attach(scene,mat,'港堤浮球籠',true)
 const flock=Array.from({length:7},()=>birdFlight(scene))
 return (p,t)=>{
  const D=hypot(p.x-8254,p.z-4180)
  gardenBeds.visible=D<139&&p.y>0;rustle(D)
  garden.visible=D<152&&p.y>0;rail.visible=D<986&&p.y> -6
  traps.visible=D<375&&p.y> -5
  flock.forEach(({o,pose},i)=>{
   o.visible=traps.visible;if(!o.visible)return
   const a=i*1.56+t*(.223+.027*i),angular=.223+.027*i
   const radius=18+i*2.41,base=8350+radius*cos(a)
   o.position.set(base,8+i*1.21+2*sin(a*2),4226+radius*sin(a)+i*7)
   const bank=.23+.21*cos(a)
   o.rotation.set(-Math.atan2(4*cos(a*2),radius),-a,bank,'YXZ')
   pose(t*(7.83+angular*3)+i*2.41,1,.5+.5*sin(t*.841+i*3.69),bank)
  })
 }
}
