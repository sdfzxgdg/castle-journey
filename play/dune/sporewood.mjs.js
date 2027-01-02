import {separateBeds} from '../bed-bounds52.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,naturalMaterial} from '../sculpt.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {step} from './basin.mjs.js'
import {cuticle100,bracket100} from './fruiting100.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,abs,hypot,max,min,floor}=Math

// The fungi follow two damp banks, leaving the winding bed itself navigable.
// Each clump shares one buttress system but several stages of growth.
export function* sporewood(grove,noise){
 const r=random(623),body=batch(),gills=batch(),roots=batch(),fruit=batch()
 const crown=[0x23605e,0x306469,0x354974,0x255554,0x477262,0x514675,0x26666d]
 const rim=[0x88aa8b,0xc3b88d,0x558b83,0xa3b892,0x719889,0xab8c6f,0x568d7b]
 const crowns=[],motes=[]
 function fan(x,y,z,W,h,a,kind,order){
  const fin=kind===2,spire=kind===3,n=order?12:21
  const A=crown[(floor(a*3)+kind+37)%7],B=rim[(floor(a*3)+kind+37)%7]
  const fold=2+floor(3*r()),f=fin?.42:spire?.72:.87
  const profile=spire?[[.03,-.56],[.83,-.13],[1,.22],[.71,.69],[.31,1.05],[.06,1.27]]:
   kind===0?[[.17,-.6],[.77,-.19],[.99,-.15],[1,-.026],[.83,.026],[.48,.32],[.029,.47]]:
   [[.11,-.62],[.79,-.14],[1,.08],[.83,.38],[.62,.35],[.29,.19],[.02,.02]]
  const P=(k,j)=>{
   const u=tau*k/n,[R,d]=profile[j],w=W*R*(1+.145*sin(fold*u+a)+.099*cos(7*u)+.05*sin(11*u+a))
   const Y=h*(d+R*(.19*sin(u+a)+.17*cos(2*u)+.084*sin(5*u)))+w*(fin?.268:.094)*cos(u)
   const U=w*cos(u),V=w*sin(u)*f
   return [x+U*cos(a)-V*sin(a),y+Y,z+V*cos(a)+U*sin(a)]
  }
  let last
  for(let j=0;j<profile.length;j++){
   let row=[]
   for(let i=0;i<n;i++){
    const tint=j===2?B:j<2?0x64867d:A
    row.push(body.pt(...P(i,j),tint,(j===0?.41:j===1?.76:1)*(.89+.14*sin(i*3+a)+.06*r())))
   }
   if(last)body.band(last,row)
   if(j===profile.length-1){
    const centre=body.pt(x,y+h*profile[j][1],z,kind===1?0xa87447:A,.74)
    for(let i=0;i<n;i++)body.idx.push(row[i],row[(i+1)%n],centre)
   }
   last=row
  }
  if(order)return
  for(let i=0;i<n;i++){
   const a=P(i,0),b=P(i,1),c=P(i,2),w=W*.018
   gills.beam(a,b,w,i%2?0xa5c2a9:0x638878,4,w*.66)
   gills.beam(b,c,w*.66,0xb9c998,4,w*.21)
   if(i%4)continue
   const Q=P(i,3),K=W*(.048+.085*r())
   fruit.ell(Q[0],Q[1]+.38*K,Q[2],K,K*(spire?1.11:.72),K*.86,i%5?0x9fbf82:0xd99b48,8,4,a[0],.15)
   if(r()<.6){
    const lower=[b[0]+.25*K,b[1]-K*(.7+3*r()),b[2]]
    gills.beam(b,lower,K*.075,0xa6b396,4,K*.042)
    fruit.ell(...lower,K*.13,K*.34,K*.12,0xbbe7be,6,4)
   }
  }
 }
 function tower(x,z,H,a,kind){
  const y=height(x,z),W=H*(kind===1?.28:.24)
  const stem=u=>[x+W*(.37*u+.118*sin(5*u+a)),y+H*u,z+W*(.34*u*cos(a)+.16*sin(u*4+a))]
  const basal=H*.081
  let last
  for(let j=0;j<=8;j++){
   const u=(j-.61)/7.7,[X,Y,Z]=stem(u)
   const row=[]
   for(let k=0;k<11;k++){
    const t=a+tau*k/11+u*.63,w=basal*(.42+1.31*(1-u)**3+.27*u**2)*(.91+.22*sin(k*4.6))
    row.push(body.pt(X+w*cos(t),Y,Z+w*sin(t),k%2?0x4a6c65:0x778477,.64+.41*u))
   }
   if(last)body.band(last,row)
   last=row
  }
  for(let i=0;i<6;i++){
   const t=a+i*2.4,d=W*(.72+.5*r())
   const x1=x+d*cos(t),z1=z+d*sin(t)
   roots.beam(stem(.36),[x1,height(x1,z1)-.82,z1],basal*.58,0x71877c,7,basal*.12)
  }
  // Fully mature hosts have a second, lower growth tier. The juvenile
  // faces the lit side of its parent, leaving the flight lanes intact.
  if(H>34)for(let j=0;j<2;j++){
   const b=a+.76*j+1.9,t=.225+j*.126
   bracket100(body,stem(t),b,W*(1.03-j*.196),.07)
  }
  const [X,Y,Z]=stem(.95)
  fan(X,Y,Z,W,H*(kind===3?.33:.266),a,kind,0)
  for(let j=0;j<1+floor(3*r());j++){
   const A=a+2.399*j,s=.49+r()*.32,U=X+cos(A)*W*.78,V=Z+sin(A)*W*.78,Hb=Y-H*(.13+.17*j)
   body.beam(stem(max(.13,.63-.17*j)),[U,Hb,V],basal*.56,0x68776c,8,basal*.28)
   fan(U,Hb,V,W*s,H*.175,A,kind===3?2:kind,1)
  }
  block(x,z,basal*1.35,y-3,y+H*.64)
  block(X,Z,W*.91,Y-H*.21,Y+H*(kind===3?.45:.18))
  crowns.push({x,z,W})
  if(H>20)for(let i=0;i<10;i++)motes.push(X+W*(r()-.42)*1.98,Y-H*.31+H*.64*r(),Z+W*(r()-.5)*2.39)
 }
 for(let i=0;i<412;i++){
  if(!(i%16))yield
  const x=4196+r()*532,z=1176+(x-4210)*.296+18*sin(.016*x)+(i%2?1:-1)*(41+197*r()**1.2)
  if(abs(z-1180-(x-4210)*.29)<38)continue
  const y=height(x,z)
  const richness=step(4170,4310,x)*step(4740,4540,x),clump=.64+.31*sin(x*.034+z*.047)+.13*cos(z*.085)
  const H=min((16+(23+42*richness)*clump)*(.48+.66*r()),(282-y)*.67)
  if(H<10||crowns.some(q=>hypot(x-q.x,z-q.z)<(q.W+H*.255)*.95+2.1))continue
  tower(x,z,H,r()*tau,(i*19+floor(x*.092))%4)
 }
 yield
 const canopy=body.attach(grove,cuticle100(noise),'腐海・菌蓋和漏斗狀子實體',true)
 yield
 separateBeds(canopy,248,2)
 yield
 const ribs=gills.attach(grove,naturalMaterial(noise,'stone'),'褶片與氣根')
 yield
 const limbs=roots.attach(grove,naturalMaterial(noise,'stone'),'根盤與支撐根')
 yield
 const pods=fruit.attach(grove,new T.MeshLambertMaterial({vertexColors:true,emissive:0x102829}),'孢囊與墜絲')
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(motes,3))
 const dust=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{when:{value:0},haze:{value:1}},
  vertexShader:`uniform float when;varying float strength;
   void main(){
    vec3 p=position;
    float loop=fract(.014*when+position.x*.043);
    p.x+=loop*26.;p.y+=5.*sin(when*.35+p.x)+loop*11.;p.z+=3.7*cos(.47*when+p.z);
    vec4 q=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*q;
    gl_PointSize=clamp(238./max(1.,-q.z),1.,6.);
    strength=sin(loop*3.14159)*(1.-smoothstep(65.,288.,-q.z));
   }`,
  fragmentShader:`uniform float haze;varying float strength;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.89,.97,.83,.81*strength*(1.-smoothstep(.12,.5,d))*haze);
   }`}))
 dust.name='離開菌褶的孢子';grove.add(dust)
 return (p,t)=>{
  const d=hypot(p.x-4460,p.z-1240)
  canopy.visible=d<2100;ribs.visible=pods.visible=d<745;limbs.visible=d<1150;dust.visible=d<576
  dust.material.uniforms.when.value=t;dust.material.uniforms.haze.value=1-.78*daylight.rain
 }
}
