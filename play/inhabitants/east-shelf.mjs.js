import {keeperVillage52} from '../art/bluffs52-lee.mjs.js'
import {verge52,onLot52} from '../art/bluffs52-plan.mjs.js'
import {exposed52} from '../art/bluffs52-scarp.mjs.js'
import {highWalk52} from '../art/bluffs52-walk.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {random,batch,sin,cos,PI,tau,shade,min,max,abs} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {iron,mahogany,cedar,linen} from '../quays.mjs.js'
// Above the cliff a low, continuous gust runs down the headland.
// Salt-pruned crowns bend towards the pass. Trees on the upper fold
// have deeper soil and form a low canopy rather than a second tower.
function saltPine(o,x,z,H,a,r){
 const b=o.trim,y=o.y(x,z),s=sin(a),c=cos(a)
 const P=(u,v,w=0)=>[x+H*(s*u+c*w),y+H*v,z+H*(c*u-s*w)]
 const trunk=[P(0,-.13),P(.058,.32),P(.19,.48),P(.21,.61),P(.33,.763)]
 for(let i=1;i<trunk.length;i++){
  const w=.046-.0071*i
  b.beam(trunk[i-1],trunk[i],H*w,0x573d2a,8,H*(w-.0072))
 }
 for(let k=0;k<6;k++){
  const f=k/6,t=k*2.4,h=.45+.389*f+.047*sin(2*x+t)
  const v=.16+.426*r(),w=.31*cos(t)
  const q=P(v,h,w),p=P(.14+.18*f,h-.099,w*.61)
  b.beam(trunk[k<2?1:k<4?2:3],p,H*.018,0x674533,6,H*.012)
  b.beam(p,q,H*.012,0x583c27,6,H*.007)
  const L=(.361-.11*f)*H,W=(.212+.059*r())*H
  const [X,Y,Z]=q
  o.plants.push(['Hedge',X,Y-.22,Z,W,H*(.137+.058*r()),L,k%2?0x434f24:0x476340,a,-.12,.114])
  if(k===1||k===5)o.plants.push(['Ivy',X+.42,Y-.47,Z-.67,W*.77,H*.177,L*.84,0x253f31,a,.06,.02])
 }
 o.solid(x,z,H*.07,y-.22,y+H*.541)
 o.mark(x+.32,z,4.25,3.64,.57)
}
function grass(o,r){
 const b=batch(),uv=[],patches=[[-71,19,17,10],[-48,24,8,10],[-52,40,5,4],[-25,44,9,5],
 [11,43,13,11],[29,35,10,10],[15,-33,16,7],[38,-24,13,14],[69,32,14,9],[101,29,19,8]]
 for(const [x,z,w,d] of patches){
  for(let i=0;i<29;i++){
   const a=i*2.4,u=x+w*(.23+.79*r())*sin(a),v=z+d*(.18+.81*r())*cos(a)
   if(Math.hypot(u+38,v-38)<3.5||Math.hypot(u-60,v-7)<13||abs(v-26+u*.35)<2.9)continue
   const y=o.y(u,v)
   if(y<165||y>225)continue
   const k=.51+.86*r()
   for(let j=0;j<7;j++){
    const h=k*(.57+r()*.48),x1=u+.57*cos(j*2.4),z1=v+.42*sin(j*2.4),y1=o.y(x1,z1)-.063
    const Q=(p,w)=>[x1+h*p*p*.645+w,y1+h*(p-.21*p*p),z1+.24*h*p+w*1.41]
    const c=shade(j%2?0x81934d:0xb6a057,.83+r()*.27)
    // Keep the historical draw count of the surf RNG. Reject after both
    // grass draws and before emission, including projecting over the lip.
    if(verge52(x1,z1)<1.81||exposed52(x1,z1)||onLot52(x1,z1,.8)||abs(o.y(x1+.645*h,z1+.24*h)-y1)>.39*h)continue
    b.quad(Q(0,-.049),Q(0,.049),Q(.61,.03),Q(.61,-.03),c,.81)
    b.quad(Q(.61,-.03),Q(.61,.03),Q(1,.003),Q(1,-.003),c)
    uv.push(0,0,0,0,.414,0,.414,0,.414,0,.414,0,1,0,1,0)
    if(j===1||j===4){
     b.quad(Q(.91,-.021),Q(.91,.026),Q(1.18,.022),Q(1.19,-.019),0xe2c17b)
     uv.push(.93,0,.93,0,1.08,0,1.08,0)
    }
   }
  }
 }
 // Salt grass forms connected, wind-shorn hummocks against the shelter
 // wall and breaks at each gate. Keep the surf's source sequence stable.
 const seed=random(6201573)
 for(const [x,z,u,v,w] of [[-44,6,-30,18,4.13],[-35,21,-45,31,3.1],[-29,42,-16,46,2.1],
  [10,27,38,18,1.6],[13,-6,39,1,3.6],[39,-9,53,-36,4.1],[72,8,92,3,2.27],
  [53,-56,87,-69,4.3],[116,-63,166,-70,3.36],[138,-19,133,-7,1.71],[89,22,137,25,4.1],
  [-35,10,-21,9,4.1],[-39,36,-41,42,2.32],[121,-35,164,-39,3.89],[149,-17,179,-30,3.6]]){
  const N=Math.ceil(Math.hypot(x-u,z-v)*2.78)
  for(let i=0;i<N;i++){
   const t=(i+seed())/N,a=x+(u-x)*t+w*(seed()-.5),d=z+(v-z)*t+w*(seed()-.5)
   if(verge52(a,d)<2.26||exposed52(a,d)||onLot52(a,d,1.58)||Math.hypot(a-60,d-7)<12.47)continue
   const h=.421+.625*seed(),bright=seed()>.82
   for(let j=0;j<5;j++){
    const yaw=j*2.399,a1=a+.587*cos(yaw),d1=d+.417*sin(yaw),y=o.y(a1,d1)
    const A=h*(.642+.55*seed()),W=.066+.049*seed(),col=shade(bright?0xb4ae70:j%2?0x7d8c3c:0x506731,.73+.41*seed())
    const V=(k,q)=>[a1+A*k*(.286+.337*k+cos(yaw)*.37)+W*q*sin(yaw),y-.063+A*(k-.236*k*k),d1+A*k*(.14+.484*sin(yaw))-W*q*cos(yaw)]
    b.quad(V(0,-.4),V(0,.4),V(.53,.646),V(.53,-.646),col,.731)
    b.quad(V(.53,-.646),V(.53,.646),V(1,.032),V(1,-.032),col,1.16)
    uv.push(0,0,0,0,.21,0,.21,0,.21,0,.21,0,1,0,1,0)
    if(j===0&&bright){
     b.quad(V(.973,-.391),V(.973,.391),V(1.192,.241),V(1.192,-.187),0xf4dfb8)
     uv.push(.947,0,.947,0,1.23,0,1.23,0)
    }
   }
  }
 }
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const time={value:0},speed={value:1}
 mat.onBeforeCompile=s=>{
  s.uniforms.tide52=time;s.uniforms.wind52=speed
  s.vertexShader='uniform float tide52,wind52;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float g52=sin(-tide52*2.41+.31*position.x+.19*position.z)+.41*sin(-tide52*3.1+position.z*.81);
   transformed.xz+=vec2(.131,.043)*g52*wind52*uv.x;
   transformed.y-=uv.x*max(0.,g52*.057);
  `)
 }
 // The duplicated vertices within each quad use the same root weight.
 const m=b.attach(o.frame,mat,'岬角・迎風草')
 m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 o.plans.push((d,q)=>{m.visible=d<(q?262:176)**2})
 o.motions.push((a,t)=>{time.value=t;speed.value=min(1.9,daylight.wind)})
}
function cliffs(o,r){
 const b=o.stone,tideline=[]
 // Solve the source terrain for every contact. The cliff is a narrow
 // skin over an existing 190 m drop, leaving the plateau unchanged.
 const find=(x,h)=>{
  let a=6,c=225
  for(let i=0;i<10;i++){
   const z=(a+c)*.5
   if(o.y(x,z)<h)c=z;else a=z
  }
  return (a+c)*.5
 }
 let prev
 for(let i=0;i<=126;i++){
  const x=-174+3.35*i
  const fault=sin(.087*x)+.36*sin(.24*x)+.24*cos(.48*x)
  const nose=max(.01,min(1,i/8,(126-i)/8))
  const shoulder=sin(x*.041+.71)*.73+sin(x*.117+.21)*.29
  const wave=6.28*shoulder+2.27*fault
  const rib=1.93+2.66*abs(shoulder)+1.16*cos(4.91*x)
  const cut=1.64+1.76*sin(x*.208)
  const profile=[
   [-18,2.9,0x2c3e43],[-3,7.8,0x3a514e],[3.6+fault,6.78,0x566359],[8+fault,3.12,0x575b50],
   [18.16+wave*.328,9.61+rib,0x706b5e],[34.11+wave,8.19+rib,0x88816e],[41.74+wave,6.91+rib,0x676357],
   [46.52+wave,8.71+rib,0x746e5e],[76.42+wave,8.44+rib,0x9c907c],[82.43+wave,6.94+cut,0x817361],
   [85.44+wave,9.37+rib,0xa39579],[115.64+wave,8.48+rib,0x867565],[129.27+wave,5.71+cut,0x655d51],
   [136.38+wave,8.17+cut,0x817562],[149.89+wave,7.18+cut,0xa19175],[155.78+wave,3.35,0x786b53],
   [160.2+wave,2.94,0x697035],[164.3+wave,-3.57,0x5d682b]]
  const line=[]
  for(let j=0;j<profile.length;j++){
   const [h,d,c]=profile[j]
   const v=find(x,h)+(d+1.29*fault)*nose-1.4*(1-nose)
   const tone=.887+.087*fault+r()*.074
   line.push(b.pt(x,h,v,c,tone))
   if(j===2){
    tideline.push([x,v-1.95])
    if(i%4===1){
     const k=2.17+r()*3.964
     o.crags.push(['Chalk11',x,1.16,v+1.22,k*1.49,k*1.13,k*1.39,0x837967,x,.18,.33])
     o.solid(x,v+1.22,k*1.27,-5,k*1.22)
    }
   }
   if(i%2===0&&j>0&&j<17){
    const [bottom]=profile[j-1]
    const v1=v+min(2.11,(h-bottom)*.132)
    o.lot(x,v1-6.38,6.95,14.25,bottom-.21,h+.21)
   }
   if(j===15&&i%4===2){
    const size=1.27+r()*2.63
    o.plants.push(['Hedge',x,h+.16,v+1.49,size*1.89,size*.774,size,0x687336,x,.04,.114])
   }
  }
  if(prev)b.band(prev,line,false)
  prev=line
 }
 return tideline
}

// Swash runs up the rock toes instead of a level ring around the pin.
// Independent phases leave slots of moving blue between white crests.
function surf(o,line){
 const P=[],UV=[],I=[],g=new T.BufferGeometry()
 for(let k=0;k<3;k++){
  for(let i=0;i<line.length;i++){
   const [x,z]=line[i],j=P.length/3
   for(let v=0;v<7;v++){
    const t=v/6
    P.push(x,.093,z+t*6.87+k*8.36+.97*cos(.24*x+.49*k))
    UV.push(t,k)
    if(i&&v){const q=j+v;I.push(q-8,q-7,q-1,q-1,q-7,q)}
   }
  }
 }
 g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.computeBoundingSphere();g.boundingSphere.radius+=12
 const mat=new T.ShaderMaterial({
  uniforms:{clock52:{value:0},storm52:{value:0},glow52:{value:1}},
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   uniform float clock52,storm52;
   varying vec4 roll52;
   void main(){
    float phase=clock52*.109+uv.y*.328+position.x*.0023+.05*sin(.053*position.x+uv.y);
    float age=fract(phase);
    float crest=exp(-55.*(uv.x-.302)*(uv.x-.302));
    vec3 p=position;
    float u=sin(position.x*.14+uv.y*2.)+sin(position.x*.387-uv.y);
    float rise=smoothstep(0.,.26,age)*(1.-smoothstep(.59,1.,age));
    p.z+=4.5-age*11.8+u*1.32;
    p.y+=rise*crest*(1.+.29*u+storm52*.61);
    roll52=vec4(uv.x,rise*(1.-uv.y*.214),age,position.x);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }
  `,
  fragmentShader:`
   uniform float clock52,glow52;
   varying vec4 roll52;
   void main(){
    float x=roll52.w,t=roll52.x,age=roll52.z;
    float pattern=sin(.751*x+clock52*2.+t*8.)+.61*cos(.124*x-age*12.+t*8.);
    float u=t-.067*pattern;
    float core=exp(-98.*(u-.287)*(u-.287));
    float tail=smoothstep(.01,.438,u)*(1.-smoothstep(.431,.995,u))*(.33+.25*pattern);
    float opacity=clamp(core+tail,0.,1.)*roll52.y*(1.-smoothstep(149.,208.,abs(x-37.)));
    gl_FragColor=vec4(vec3(.769,.95,.95)*glow52,opacity*.89);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 })
 const m=new T.Mesh(g,mat);m.name='東風口・白浪';m.renderOrder=7
 o.frame.add(m)
 o.plans.push(d=>{m.visible=d<902**2})
 o.motions.push((a,t,p)=>{
  if(p.y< -1.3)m.visible=false
  if(!m.visible)return
  mat.uniforms.clock52.value=t
  mat.uniforms.storm52.value=daylight.rain
  mat.uniforms.glow52.value=1-.826*daylight.night
 })
}
export function windShelf(o){
 const r=random(115288)
 for(const [x,z,h,a] of [[-71,13,8,1.63],[-64,21,7,1.82],[-59,17,11,1.54],[-73,5,11,1.73],[-62,3,14,1.43],
  [-16,-45,12,1.17],[-13,-41,9,1.48],[-10,-43,8,1.54],[24,-47,14,1.26],[28,-44,11,1.243],[37,-36,8,1.34],
  [36,30,5,1.93],[37,31,5.6,2.21],[80,29,6.6,2.52],[85,30,4.6,2.26],[92,30,5,2.43],[95,29,6.1,2.31]])saltPine(o,x,z,h,a,r)
 grass(o,r)
 surf(o,cliffs(o,r))
 highWalk52(o)
 keeperVillage52(o)
}
