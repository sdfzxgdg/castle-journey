// A radial bell and four folded feeding arms. Thin trailing tentacles
// originate on its rim. The distant school keeps only the main folds.
import * as T from '../vendor/three.module.min.js'
import {batch,random,clamp01,sin,cos,tau,hypot,PI,min,max} from '../sculpt.mjs.js'
import {response} from '../echo-sea.mjs.js'
import {wakeRoom,insideCurrent} from './keel52.mjs.js'
export function umbrella(fine){
 const b=batch(),r=random(2901)
 const ribs=fine?48:22,segments=fine?16:8
 const bell=(u,a,loft=0)=>{
  const t=1.736*u,R=sin(t)*(.965+.022*cos(16*a))+loft
  return [R*cos(a),.724*cos(t)+.049*sin(8*a)*u*u-.041*max(0,u-.73),R*sin(a)]
 }
 let last
 for(let j=0;j<=segments;j++){
  const u=j/segments,ring=[]
  for(let i=0;i<ribs;i++){
   const a=i*tau/ribs
   const c=u>.96?0xffc7df:u>.86?0xee9abd:u>.72?0xd98fbe:u>.21?0x95a7e8:0xc5d9f3
   ring.push(b.pt(...bell(u,a),c,.815+.189*cos(16*a)+.093*cos(8*a)))
  }
  if(last)b.band(last,ring)
  last=ring
 }
 if(fine)for(let i=0;i<16;i++){
  const a=i*tau/16
  for(let j=1;j<=11;j++){
   const u=j/11,f=t=>bell(t,a+.05*sin(4*t),.006)
   b.beam(f((j-1)/11),f(u),.007,0xffeff7,3,.005,false)
  }
 }
 for(let i=0;i<(fine?24:12);i++){
  const a=tau*i/(fine?24:12),len=.81+1.69*r(),sway=.03+.096*r(),side=r()>.5?1:-1
  const steps=fine?15:7
  let last
  for(let k=0;k<=steps;k++){
   const u=k/steps,w=(.021-.017*u)*(fine?.73:1.05)
   const [x,y,z]=bell(1,a)
   const xx=x*(1-.21*u)+sway*u*sin(a*3+u*8)
   const zz=z*(1-.24*u)+sway*u*cos(a+u*9)
   const Q=w=>[xx+w,y-u*len,zz+w*side]
   const strip=[b.pt(...Q(-w),i%3?0xffd1ee:0xc6e6ff),b.pt(...Q(w),i%3?0xffd1ee:0xc6e6ff)]
   if(last)b.band(last,strip,false)
   last=strip
  }
 }
 for(let i=0;i<4;i++){
  const a=tau*i/4+.21,x=cos(a),z=sin(a),h=2.29+.3*sin(i*3.7),steps=fine?24:10
  let last
  for(let j=0;j<=steps;j++){
   const u=j/steps,t=a+4*u+.146*sin(16*u+a)
   const w=(.19+.055*cos(21*u+i))*(1-.59*u)
   const center=.169+.061*sin(8*u+i)
   const Q=(s,d)=>[x*center+w*cos(t)*s,.134-h*u+d*w*.44,z*center+w*sin(t)*s]
   const strip=[b.pt(...Q(-1,-1),0xea96c3),b.pt(...Q(0,1),0xfbe7ea),b.pt(...Q(1,-1),0xa483c5)]
   if(last)b.band(last,strip,false)
   last=strip
  }
 }
 if(fine)b.ell(0,.213,0,.361,.217,.361,0xf9c2da,12,7)
 const g=b.geometry();g.boundingSphere.radius+=.61
 return g
}
export function medusae(root){
 const r=random(618),pulse={value:0},count=33
 const mat=new T.MeshBasicMaterial({transparent:true,opacity:.686,vertexColors:true,side:T.DoubleSide,depthWrite:false})
 mat.onBeforeCompile=s=>{
  s.uniforms.pulse47=pulse
  s.vertexShader='uniform float pulse47;varying float mantle47;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float a=pulse47*2.47+instanceMatrix[3].z;
    float tip=smoothstep(-.14,2.27,-position.y);
    transformed.x+=tip*(.293*sin(a*.74+position.y*2.08)+.103*cos(5.*position.z+a*.53));
    transformed.z+=tip*.217*cos(a*.72+position.y*1.77);
    transformed.y+=tip*.123*sin(a+position.y*.58);
    float lip=1.-smoothstep(.07,.219,abs(position.y+.083));
    float rib=.133*cos(16.*atan(position.z+.001,position.x)+a*.088);
    mantle47=.313+.29*tip+.283*lip+rib+.099*sin(position.y*8.+a);
   `)
  s.fragmentShader='varying float mantle47;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=clamp(mantle47,.138,.883);')
 }
 const fine=new T.InstancedMesh(umbrella(true),mat,count),coarse=new T.InstancedMesh(umbrella(false),mat,count)
 const water=wakeRoom(count),drift=new Int8Array(count)
 const o=new T.Object3D(),color=new T.Color()
 fine.name='珠傘水母';coarse.name='遠潮水母'
 for(const m of [fine,coarse]){
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m)
 }
 // Keep the established shoal positions independent of the arm topology.
 for(let i=0;i<15;i++)r()
 const specs=Array.from({length:count},(_,i)=>[i%2?1:-1,3.5+6*r(),i<18?-12-8*r():-40-9*r(),i<18?-186+38*r():-44+73*r(),.49+r()*.62])
 return (t,p,quality=true)=>{
  pulse.value=t
  const steer=water.track(p,root.parent?.userData.seaHeading52)
  fine.count=coarse.count=0
  for(let i=0;i<count;i++){
   const [s,d,h,v,k]=specs[i]
   let x=s*d+.9*cos(t*.61+i),y=h+2.5*sin(.53*t+i*.83),z=v+1.31*sin(.31*t+i)
   const dx=x+8040-p.x,dy=y-p.y,dz=z+4690-p.z
   const range=hypot(dx,dy,dz)
   if(range>14.2)drift[i]=0
   if(range>(quality?109:81))continue
   const m=range<(quality?23:13)?fine:coarse
   const wave=sin(t*2.13+i),call=response(t,x,y,z)
   const part=clamp01((14-range)/10)
   const detour=part*part*(3-2*part)
   const safe=1.37*detour
   // Drift away from the actual line of travel. Drifting towards
   // the same bank regardless of the pilot pulled the bell into a
   // returning wing when the pilot used the outer channel.
   if(detour>0&&!drift[i])drift[i]=Math.abs(dx)>.59?Math.sign(dx):s
   x=insideCurrent(x+drift[i]*detour*5.18,z)
   y+=call*1.15+safe
   if(steer&&range<21)y=water.level(i,x+8040,y,z+4690,1.38*k,1.18*k,3.22*k)
   o.position.set(x,y,z);o.scale.set(k*(1+.12*wave),k*(1-.14*wave),k*(1+.12*wave))
   o.rotation.set(.17*sin(t+i),.21*t+i,.14*cos(.62*t+i)-.226*drift[i]*detour,'ZYX');o.updateMatrix()
   const index=m.count++
   m.setMatrixAt(index,o.matrix)
   m.setColorAt(index,color.setRGB(.894+call*.82,.932+call*.53,1.05+call*.54))
  }
  for(const m of [fine,coarse]){
   m.visible=m.count>0
   if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
 }
}
