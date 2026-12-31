import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,cos,sin,hypot} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
import {finishSurface} from './weathering.mjs.js'
export const kilns=Array.from({length:4},(_,j)=>[-46-5*j,-27+j*18,[0,37,42,29][j]])
export function smelter(scene){
 const r=random(82075),timber=batch(),ember=batch(),iron=0x433832,ash=0x704936
 const root=new T.Group();root.position.set(5530,0,3630);scene.add(root)
 root.name='鐵村・爐口與風箱'
 const pulse={value:0},vapour=[],tint=[],seeds=[]
 for(const [x,z,h] of kilns){
  const y=height(5530+x,3630+z)
  const u=x+6.82
  for(let i=0;i<7;i++){
   const a=-1.66+i*.546
   timber.box(u+.167,y+1.76,z+a,.176,3.83,.075,iron)
   for(let j=0;j<4;j++)timber.box(u-.033,y+.59+j*.86,z+a,.086,.09,.58,iron)
   if(i%3===0)timber.beam([u+.24,y+.02,z+a],[u+.96,y+.02,z+a],.31,ash,6)
  }
  for(let i=0;i<13;i++){
   const a=tau*i/24
   timber.box(u+.17,y+1.94+2.25*sin(a),z+2.21*cos(a),.72,.75,.71,i%2?0x814827:0x774332)
  }
  for(let s of [-1,1]){
   timber.box(u+.04,y+1.04,z+s*2.196,.93,2.16,.75,ash)
   timber.box(u-.11,y+1,z+s*2.48,.82,2.84,.44,iron)
  }
  for(let j=0;j<78;j++){
   const rad=.046+r()*.134
   ember.ell(u+.07,y+.31+r()*.59,z-1.67+r()*3.34,rad,.93*rad,rad,j%2?0xf95b09:0xfda12d,5,3)
  }
  for(let i=0;i<24;i++){
   const z0=z-1.69+r()*3.37,a0=u+.012+.056*r(),A=.66+r()*1.46
   const k=.16+.32*r(),b=r()*.34-.188,C=i%3?0xff6515:0xffb83b
   const P=(l,s)=>[a0+.029*l,y+.31+l*A,z0+s*k*(1.-l)+b*l]
   for(let l=0;l<6;l++)ember.quad(P(l/6,-1),P(l/6,1),P((l+1)/6,1),P((l+1)/6,-1),C,1.-.15*l)
  }
  if(!h)continue
  for(let i=0;i<3;i++)for(let k=0;k<16;k++){
   const P=a=>[x+(2.68-i*.16)*cos(a),y+h-.69+i*.337,z+(2.68-i*.16)*sin(a)]
   timber.beam(P(k*tau/16),P((k+1)*tau/16),.24,0x302c2e,6)
  }
  for(let i=0;i<36;i++){
   vapour.push(x,y+h-.6,z)
   const c=.27+.22*r();tint.push(c*.98,c*.868,c*.806)
   seeds.push(r()*40,(i+r()*.55)/36,.068+r()*.019)
  }
 }
 timber.attach(root,finishSurface(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'town'),'窯門與鐵欄',true)
 const heat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 heat.onBeforeCompile=s=>{
  s.uniforms.fireTime=pulse
  s.vertexShader='uniform float fireTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float flicker=.11*sin(fireTime*9.7+17.*position.z)+.081*cos(7.3*fireTime+8.*position.y-position.z);
   transformed.y+=flicker;
   transformed.z+=flicker*.47;`)
  s.fragmentShader='uniform float fireTime;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=1.16+.19*sin(fireTime*8.938)+.114*cos(fireTime*12.14);`)
 }
 ember.attach(root,heat,'餘燼')
 const g=new T.BufferGeometry()
 for(const [k,a] of Object.entries({position:vapour,color:tint,spark:seeds}))g.setAttribute(k,new T.Float32BufferAttribute(a,3))
 const smog=new T.ShaderMaterial({
  uniforms:{clock:pulse},vertexColors:true,transparent:true,depthWrite:false,
  vertexShader:`uniform float clock;attribute vec3 spark;varying vec4 shade;
   void main(){
    float t=fract(spark.y+clock*spark.z);
    vec3 p=position+vec3(27.*t*t+t*5.*sin(8.47*t+spark.x),t*(43.+6.*sin(spark.x)),14.*t*t+t*3.8*cos(7.14*t+spark.x));
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp((5.+t*18.)*702./max(2.,-v.z),1.,176.);
    shade=vec4(color,.32*(1.-t)*(1.-t)*smoothstep(.0,.08,t));
   }`,
  fragmentShader:`varying vec4 shade;
   void main(){
    vec2 v=gl_PointCoord-.5;
    float cloud=1.-smoothstep(.0,.24,dot(v,v)+.027*sin(16.*v.x)*cos(21.*v.y));
    gl_FragColor=vec4(shade.rgb,shade.a*cloud);
   }`
 })
 const wind=new T.Points(g,smog);wind.frustumCulled=false;root.add(wind)
 return (p,t)=>{root.visible=hypot(p.x-5480,p.z-3630)<586;pulse.value=t}
}
