import * as T from '../vendor/three.module.min.js'
import {batch,random,sin,cos,PI,hypot,abs} from '../sculpt.mjs.js'
import {finishSurface} from './weathering.mjs.js'
// Read the two lower corners and one upper corner of each reservoir wall.
// There is no assumption that towers are circular or share their tilt.
export function reservoirs(city,plants){
 const r=random(8632),b=batch(),branch=batch()
 const f=city.group.children.find(m=>parseInt(m.name)===7)
 if(!f)return
 const p=f.geometry.attributes.position,index=f.geometry.index
 const pt=(i)=>new T.Vector3().fromBufferAttribute(p,index.getX(i))
 for(let n=0;n<index.count;n+=3){
  const A=pt(n),B=pt(n+1),D=pt(n+2),H=D.y-A.y
  if(abs(A.y-B.y)>.006||H<23||H>74||D.y<228||A.y>215)continue
  const u=B.clone().sub(A),w=u.length()
  if(w>18||w<3.9||hypot(A.x-20,A.z+67)>114)continue
  u.normalize()
  const normal=new T.Vector3(-u.z,0,u.x)
  const yaw=Math.atan2(normal.x,normal.z)
  const q=(x,y,d=0)=>A.clone().lerp(D,y/H).addScaledVector(u,w*.5+x-.018*w*y/H).addScaledVector(normal,d).toArray()
  const stone=0xdac498,green=0x527d38
  const post=(x,a,h,R,c)=>b.beam(q(x,a,.12),q(x,h,.12),R,c,9,R*.83)
  // Gargoyle consoles carry broken projecting gutters.
  for(let i=0;i<3;i++){
   const y=H-.8-i*1.39
   b.box(...q(0,y,.34),w*.988,.39+i*.11,.72,i===1?0xd9caab:0x9c8766,yaw)
  }
  for(const end of [-1,1]){
   const x=w*.403*end
   post(x,7,H-3.72,.258,0xceaf89)
   for(const f of [.54,.76,.87])b.box(...q(x,H*f,.12),.745,.414,.81,0xaf966d,yaw)
  }
  for(let j=0;j<3;j++){
   const Y=H*(.57+.138*j)
   if(A.y+Y<231||r()<.21)continue
   const R=w*(j===2?.119:.161),level=Y-R*1.046
   const arc=(a,r,d)=>q(r*cos(a),Y+r*sin(a),d)
   b.quad(q(-R,level,.124),q(R,level,.124),q(R,Y,.124),q(-R,Y,.124),0x354540)
   for(let k=0;k<11;k++){
    const a=k*PI/11,l=(k+1)*PI/11
    b.quad(arc(a,R,.31),arc(l,R,.31),arc(l,R+.23,.31),arc(a,R+.23,.31),k%3?stone:0xa28e72)
    b.quad(arc(a,R,.31),arc(l,R,.31),arc(l,R,.105),arc(a,R,.105),0x88795f)
    b.quad(arc(a,R,.116),arc(l,R,.116),q(.003,Y,.116),q(-.003,Y,.116),0x354540)
   }
   post(-R-.11,level,Y,.153,0xb29c73);post(R+.11,level,Y,.153,0xb29c73)
   b.box(...q(0,level,.28),R*2+.91,.23,.91,0xbba77a,yaw)
   b.box(...q(.02,Y,.218),.137,R*2.13,.11,0xb39a69,yaw)
   b.box(...q(0,Y,.218),R*2,.12,.12,0x886f56,yaw)
   if(r()>.37)plants.push([...q(-R*.65,level-.2,.419),R*.8,R*.54,R*.71,green,yaw])
  }
  for(let i=0;i<4;i++){
   const x=(r()-.5)*w,span=(.12+r()*.64)*H
   let prev=q(x,H-.95,.64),a=r()*5.7
   const thick=.13+r()*.29
   for(let k=1;k<=13;k++){
    const t=k/13,y=H-.71-t*span
    const v=q(x+.51*sin(t*7.21+a)+.227*sin(t*17.3),y,.41+.12*sin(k*.57))
    branch.beam(prev,v,thick*(1.1-t),0x574836,6,thick*(1-t*.947))
    const W=(.64+r()*1.28)*(1.26-t)
    if(r()<.91)plants.push([...v,W,W*1.34,W*.86,r()>.43?0x609142:0x3e6d37,yaw])
    prev=v
   }
  }
 }
 const stone=b.attach(city.group,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'town'),'蓄水塔・窗洞、腰線、排水托架',true)
 const bark=branch.attach(city.group,finishSurface(new T.MeshLambertMaterial({vertexColors:true}),'bark'),'蓄水塔・沿牆氣根')
 return [stone,bark]
}
export function bronze(group){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74,metalness:.15})
 // Rust follows the casting in each local joint, even when a wrist rotates.
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 joint47;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n joint47=position;')
  s.fragmentShader='varying vec3 joint47;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q47=joint47*113.;
   float pore47=.5+.25*sin(q47.x+cos(q47.z*.69))*cos(q47.y)+.25*sin(q47.y*.34+q47.z*.14+sin(q47.x*.23));
   diffuseColor.rgb*=.87+.25*pore47;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.91,1.3),smoothstep(.63,.82,pore47)*.61);`)
 }
 group.traverse(m=>{if(m.isMesh&&m.geometry.attributes.color&&m.name.includes('rigid moving mesh'))m.material=mat})
}
