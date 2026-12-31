// The garden above and machine below share the same stepped retaining wall.
// Work in azimuthal coordinates so a projecting arcade has real returns.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {sweep} from './anatomy.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {sin,cos,PI,max}=Math
const ash=0x96917c,verdigris=0x507368,cream=0xdccd9d
const pos=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
export function longGallery(wall,metal,stop,a,r,y,w,top,variant,backlight){
 const floor=8,front=5.67+1.21*cos(a*7+r)+.93*sin(variant*7)
 const lintel=top-.92*w-(variant%3)*1.124
 const pt=(x,h,d=0)=>pos(a+x/r,r+.54+d,y+h)
 const line=variant%7===3||variant%7===4
 const ch=variant%5===1?0x977758:0xb2a07b
 // An open loggia is visible beyond the parapet. Two orders of
 // windows recede under the arch, with light only at the back of the
 // alcoves. Keeping the reveals deep gives independent parallax.
 const stride=variant%6,library=variant%11===0||variant%11===1
 const open=library||stride===0||stride===2||stride===5
 const gap=open?0x292f2d:0x444a40
 const vault=open?0x222824:0x363a36
 const apse=(v0,v1,n,wallSide,alt=0)=>{
  const stride=1.95*w/n,sx=stride*.366,h=Math.min(v1-v0,14.16),archY=v0+h-.856*sx
  const back=1.17+.21*alt,k=wallSide
  for(let i=0;i<n;i++){
   const u=(i-(n-1)*.5)*stride
   const A=(angle,s,D)=>pt(u+(sx+s)*cos(angle),archY+.82*(sx+s)*sin(angle),D)
   for(let j=0;j<7;j++){
    const m=PI*j/7,p=PI*(j+1)/7
    wall.quad(A(m,0,back),A(p,0,back),A(p,0,k),A(m,0,k),0x493c2b)
    wall.quad(A(m,0,k),A(p,0,k),A(p,.71,k),A(m,.71,k),j%3?0xb8a078:0x897852)
   }
   for(let side of [-1,1]){
    const r=u+side*sx,D=pt(r,v0,k),E=pt(r,archY,k)
    wall.quad(pt(r,v0,back),pt(r,archY,back),E,D,side<0?0x786143:0x8e7d62)
    wall.beam(D,E,.42,0xbaa678,6,.31)
    wall.box(...E,1.29,.881,1.11,0xc1ae8b,a)
   }
   const mid=(v0+archY)*.5
   if((i+alt+variant)%3!==1&&backlight){
    backlight.box(...pt(u,mid+1.27,back+.099),.861*sx,(archY-v0)*.567,.232,library?0xffd297:0xffdc88,a)
    metal.box(...pt(u,mid+1.27,back+.361),.236,(archY-v0)*.586,.26,0x605540,a)
   }
   wall.box(...pt(u,v0,k*.537),stride,.77,k*1.061,0x908068,a)
  }
 }
 // Deep jambs, a sill and two recessed rows of voussoirs. The dark areas
 // are cast into the bays rather than sitting level with the outside wall.
 wall.quad(pt(-w,floor),pt(w,floor),pt(w,lintel*.66),pt(-w,lintel*.66),gap)
 wall.quad(pt(-w,lintel*.66),pt(w,lintel*.66),pt(w,lintel),pt(-w,lintel),vault)
 wall.quad(pt(-w,floor),pt(-w,floor,front),pt(w,floor,front),pt(w,floor),ash)
 const arc=(q,off,d)=>pt((w+off)*cos(q),lintel+(w+off)*.92*sin(q),d)
 for(let j=0;j<10;j++){
  const q=j*PI/10,l=q+PI/10,h=w*(j===4||j===5?.268:.197)
  const col=j%2?0xd2bd93:0xb6a784
  wall.quad(arc(q,0,0),arc(l,0,0),pt(0,lintel),pt(0,lintel),vault)
  wall.quad(arc(q,0,0),arc(l,0,0),arc(l,0,front),arc(q,0,front),0x736b54)
  wall.quad(arc(q,0,front),arc(l,0,front),arc(l,h,front),arc(q,h,front),col)
  wall.quad(arc(q,h,front),arc(l,h,front),arc(l,h,0),arc(q,h,0),0xc0b58d)
 }
 const height=lintel-floor
 for(const s of [-1,1]){
  wall.quad(pt(s*w,floor),pt(s*w,lintel),pt(s*w,lintel,front),pt(s*w,floor,front),0x8b8466)
  const base=pt(s*(w+1.52),floor,front),crown=pt(s*(w+1.52),lintel,front)
  wall.beam(base,crown,2.22,ch,8,1.72)
  wall.box(...crown,5.97,2.93,4.78,cream,a)
  wall.box(...base,6.34,4.26,5.76,ash,a)
  const foot=pt(s*(w+1.52),0,front)
  stop(foot[0],foot[2],2.37,y+5.8,y+lintel+1.52)
 }
 // Tall load-bearing bronze tracery alternates with split levels overlooking
 // the surrounding cloud deck. No balcony projects across the landing.
 const split=floor+height*(line?.438:.253)
 const mask=variant%5
 const pilaster=t=>{
  metal.beam(pt(t,floor,.61),pt(t,lintel+2,.61),.77,mask===1?0x8d986c:0x86734a,6,.56)
 }
 if(open){
  const row=floor+height*(library?.42:.278)
  apse(floor+.63,Math.min(row-.61,floor+14.76),library?4:3,front*.845)
  wall.box(...pt(0,row,front*.63),w*2.12,1.812,front*1.486,0xa38c68,a)
  if(library)apse(row+.89,lintel-.84,3,front*.71,1)
  else for(const s of [-1,1]){
   const x=w*.65*s
   wall.beam(pt(x,row+.73,front*.68),pt(x,lintel+2.42,front*.68),1.015,0x83714f,7,.691)
   wall.box(...pt(x,lintel+2.42,front*.68),2.991,1.342,2.581,0xbba17b,a)
  }
  if(stride!==0){
   const Y=row+4.63
   for(let j=-6;j<=6;j++)metal.box(...pt(j*w*.148,Y-1.991,front*1.312),.552,3.821,.621,0x665541,a)
   metal.box(...pt(0,Y,front*1.316),w*2.04,.81,.772,0xb0a080,a)
  }
  return
 }
 if(line||mask===3){
  wall.box(...pt(0,split,front*.625),w*2.18,2.37,front*1.88,0xa89772,a)
  for(const s of [-1,1]){
   pilaster(s*w*.347)
   metal.beam(pt(s*w*.76,split-7,1.6),pt(s*w*.69,split-.94,front*1.43),1.35,verdigris,6,.714)
  }
  for(let j=-3;j<=3;j++)metal.box(...pt(j*w*.304,split+2.57,front*1.487),.64,3.72,.65,0x99835e,a)
  metal.box(...pt(0,split+4.46,front*1.49),w*2.08,.87,1.01,0xcbaf72,a)
 }else{
  pilaster(0)
  for(const s of [-1,1]){
   metal.beam(pt(0,split,.73),pt(s*w,split+7.632,.73),.636,0x998859,6,.74)
   metal.beam(pt(0,lintel-8.47,.73),pt(s*w,lintel,.73),.751,0x95865b,6,.66)
  }
  if(mask===2)metal.beam(pt(0,split+9,.714),pt(0,split+9,2.19),2.57,verdigris,8,1.84)
 }
}
export function windward(root,tiers,trees,leaves,ivy,stop,pad,noise){
 const rng=random(86632),salt=batch()
 const bark=[0x66573b,0x4f4633,0x776046,0x654632,0x76634c]
 const moss=[0x496734,0x34512f,0x707e3e,0x526f3d,0x7c963f]
 // A few heavy roots have escaped through the outer cornice. Their taper
 // breaks the disk silhouette, with smaller hanging tendrils at the ends.
 for(let i=0;i<17;i++){
  const a=(i+.62*rng())*tau/17
  if(cos(a-pad)>.962)continue
  const h=53+125*rng(),curl=.084*(rng()-.5),W=4.9+9.42*rng()
  for(let j=0;j<4;j++){
   const A=a+j*.012,w=W*(j?(.38+.17*rng()):1),k=j?.43+.57*rng():1
   const path=[pos(A,785,807),pos(A+.01,807,815),pos(A-.001,818,810),
    pos(A+.009,826,784),pos(A+.011+curl*.44,829+j*1.98,776-.27*h*k),
    pos(A-.013+curl,825+j*2.07,769-.64*h*k),pos(A+curl*.81,818+cos(j*2.02)*9,760-h*k)]
   sweep(trees,path,[w,w*1.01,.86*w,.72*w,.57*w,.31*w,.14],bark[(j+i)%5],8,22,1,[cos(A),0,-sin(A)],.16)
   for(let t=1;t<path.length;t++){
    const p=path[t],q=path[t-1],r=w*(1.16-.145*t)
    if(!j)for(let n=0;n<4;n++){
     const x=q[0]+(p[0]-q[0])*n/4,y=q[1]+(p[1]-q[1])*n/4,z=q[2]+(p[2]-q[2])*n/4
     stop(x,z,r,y-r,y+r)
    }
    if(t<=3||t===4&&rng()>.4)ivy.push([p[0],p[1]+2.4,p[2],w*1.64+8,w*.86+5,w*1.77+9,moss[(i*3+j+t)%5],A])
    if(t<3||t>5||j>1)continue
    const v=pos(A+curl*t*.17-.027,829,Math.max(603,p[1]-18.8)),tip=pos(A+curl*t*.17-.033,812,p[1]-42)
    sweep(trees,[p,v,tip],[max(.56,r*.52),1.27,.081],0x70543c,6,7)
    leaves.ell(...v,4.61,7.38,4.28,moss[(i+t)%5],7,4,A,.38)
   }
  }
 }
 // A shallow arcade along the outer edge carries the viewing terrace,
 // with separate voussoirs, a worn drip course and supports beneath.
 const R=tiers[0][0],count=97,span=tau/count
 for(let i=0;i<count;i++){
  const a=i*span,shelf=3.15+sin(a*14)*1.42
  const p=(x,h,d)=>pos(a+x/R,R-.04+d,784+h)
  const portal=(t,b,d)=>p((17+b)*cos(t),3+(13+b)*sin(t),d)
  const hue=[0xaa9a73,0x918164,0xd2bb90,0x988f71][i%4]
  for(let j=0;j<7;j++){
   const q=j*PI/7,v=q+PI/7
   salt.quad(portal(q,0,.53),portal(v,0,.53),p(0,3,.53),p(0,3,.53),0x566155)
   salt.quad(portal(q,0,.53),portal(v,0,.53),portal(v,0,shelf),portal(q,0,shelf),0x715e49)
   salt.quad(portal(q,0,shelf),portal(v,0,shelf),portal(v,3,shelf),portal(q,3,shelf),j%3?hue:cream)
  }
  for(const side of [-1,1]){
   salt.beam(p(side*18,-3,.5),p(side*18,3,shelf),2.16,hue,7,2.93)
   salt.beam(p(side*19,-25,-39),p(side*18,-2,.5),3.31,ash,6,4.02)
  }
 }
 const patina=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const lip=salt.attach(root,patina,'飛石庭下・承重拱與石樑')
 const cloud=windClouds(root,noise,pad,rng)
 return (t,d)=>{lip.visible=d<4320;cloud(t,d)}
}

// Three belts of wind-sheared water vapour surround the machine. They
// dissolve before reaching the camera and leave the landing direction open.
function windClouds(root,noise,pad,rng){
 const centre=[],particles=[],uv=[],idx=[]
 let n=0
 for(let i=0;i<18;i++){
  const a=(i+rng()*.65)*tau/18,d=923+235*rng(),b=591+151*rng()+102*sin(5*a)
  if(cos(a-pad)>.88)continue
  for(let k=0;k<6;k++){
   const u=a+(rng()-.5)*.468,p=pos(u,d+159*(rng()-.5),b+82*(rng()-.5))
   const w=130+235*rng(),h=33+47*rng()
   for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    centre.push(...p);uv.push(x,y)
    particles.push(w,h,sin(i*3.14+k),k*.215+i*.482)
   }
   idx.push(n,n+1,n+2,n,n+2,n+3);n+=4
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(centre,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('puff',new T.Float32BufferAttribute(particles,4))
 geo.setIndex(idx);geo.computeBoundingSphere();geo.boundingSphere.radius+=469
 const mat=new T.ShaderMaterial({
  uniforms:{fibre:{value:noise},sunlight:{value:new T.Color()},age:{value:0}},
  transparent:true,depthWrite:false,
  vertexShader:`
   uniform float age;attribute vec4 puff;
   varying vec3 sampleCloud;varying float fade;
   void main(){
    vec3 p=position+vec3(63.0*sin(puff.w+age*.016),8.*cos(age*.065+puff.z),11.*sin(puff.z+age*.041));
    vec4 pos=modelViewMatrix*vec4(p,1.0);
    float r=length(pos.xyz);fade=smoothstep(242.,572.,r)*(1.0-smoothstep(3360.,5160.,r));
    pos.xy+=uv*puff.xy;
    gl_Position=projectionMatrix*pos;
    sampleCloud=vec3(uv,puff.w);
   }`,
  fragmentShader:`
   uniform float age;uniform sampler2D fibre;uniform vec3 sunlight;
   varying vec3 sampleCloud;varying float fade;
   void main(){
    vec2 p=sampleCloud.xy;float shape=1.0-dot(p,p);if(shape<=.0||fade<.01)discard;
    vec2 w=p*vec2(.033,.014)+sampleCloud.z*vec2(.731,.372);w.x-=age*.00038;
    float b=.54*texture2D(fibre,w).r+.31*texture2D(fibre,w*2.21).r+.15*texture2D(fibre,.77*w.yx+4.27*w).r;
    float a=smoothstep(.33,.83,shape*.54+.95*b)*smoothstep(0.,.51,shape);
    float lum=.84+.11*p.y+.21*b;
    gl_FragColor=vec4(sunlight*lum,a*.43*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const vapour=new T.Mesh(geo,mat);root.add(vapour);vapour.name='繞城雲帶'
 const night=new T.Color(0x536981),twilight=new T.Color(0xffc199)
 return (t,d)=>{
  vapour.visible=d<5500
  if(!vapour.visible)return
  mat.uniforms.age.value=t
  mat.uniforms.sunlight.value.setHex(0xe9f4fa).lerp(twilight,daylight.dusk*.81).lerp(night,daylight.night)
 }
}
