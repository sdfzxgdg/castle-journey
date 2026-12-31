// An independent hillside market built onto the saved bridge abutment.
// A dry causeway remains available after the side channels flood.
import {market} from './art/market.mjs.js'
import {returnArch} from './art/return-arch.mjs.js'
import {lampInk} from './art/lamplight.mjs.js'
import {batch} from './sculpt.mjs.js'
const {cos,sin,min,max,abs}=Math
export const edge=65,entry=123
export const floorAt=z=>.202-.91*min(1,max(0,(z-96)/9))+1.48*min(1,max(0,(z-109)/14))
export function crossing(T,scene,progress){
 const b=batch(),wood=0x432933,street=market(scene,floorAt,progress)
 for(let z=65;z<131;z++){
  const a=floorAt(z),d=floorAt(z+1)
  b.quad([.1,a,z],[.1,d,z+1],[7.9,d,z+1],[7.9,a,z],z>96?0x9b8468:z%3?0x86635b:0x977567)
  for(let s of [-1,1]){
   let x=4+s*3.9,u=x+s*(z<96?9:s<0&&z<119?29:44)
   const low=z>96&&z<119
   b.quad([x,a,z],[x,d,z+1],[u,d-(low?1.7:0),z+1],[u,a-(low?1.7:0),z],low?0x71754a:z>=119?0x779647:0x644c49)
   if(z<96)for(let i=0;i<3;i++)b.box(4+s*(2.82+i*.45),a+.041,z+.5,.43,.082,.94,0x715452)
   if(z>96&&z<118&&z%3===0&&!(s<0&&z===105)){
    const X=4+s*3.2
    b.beam([X,a-.4,z],[X,a+.95,z],.13,wood)
    b.beam([X,a+.89,z],[X,a+1.017,z],.162,0x625452,9,.141)
    if(z>99&&!(s<0&&z===108))for(let k=0;k<6;k++){
     const q=u=>[X,floorAt(z-3+3*u)+.838-.14*sin(Math.PI*u),z-3+3*u]
     b.beam(q(k/6),q((k+1)/6),.031,0xdbc591,5)
    }
   }
  }
 }
 b.box(4,-4,76,22,8.32,22,0x4e3c41)
 b.attach(scene,lampInk(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),progress),'坡街與石灘')
 let dusk=0,t=0
 const gate=returnArch(scene,floorAt)
 return (z,dt,x=4)=>{
  dusk=min(1,dusk+dt*(z<97||x<1.63?.196:0))
  t+=dt;progress.value=dusk*dusk*(3-2*dusk);street(z,t,x);gate(z,x)
  scene.fog.color.setRGB(.73-.42*dusk,.47-.31*dusk,.38-.14*dusk)
 }
}
