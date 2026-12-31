// Lower shell. Local metres. The atlas owns the promenade and collision.
import * as T from '../vendor/three.module.min.js'
import {batch,random,shade,tau} from '../sculpt.mjs.js'
const {sin,cos,PI,hypot,max,min}=Math
const V=a=>new T.Vector3(...a),polar=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const iron=0x48505a,brass=0xbd8655,copper=0x936048
function grain(r){
 const a=Uint8Array.from({length:128*128},()=>r()*256)
 const t=new T.DataTexture(a,128,128,T.RedFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true
 return t
}
// The hatch and the pool cast light independently of the exterior sun.
function finish(ctx,kind){
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:ctx.noise})
 m.customProgramCacheKey=()=>`undercroft116-${ctx.level}-${kind}`
 m.onBeforeCompile=s=>{
  s.uniforms.age116=ctx.clock
  const vary='varying vec3 pos116,dir116;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   pos116=(modelMatrix*vec4(position,1.)).xyz;
   dir116=mat3(modelMatrix)*normal;`)
  s.fragmentShader=vary+'uniform float age116;\n'+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <opaque_fragment>',`
   vec3 P=pos116;
   vec3 N=normalize(dir116)*(gl_FrontFacing?1.:-1.);
   vec3 E=normalize(cameraPosition-P);
   vec2 co=P.xz+vec2(.67,-.82)*P.y;
   float grainA=texture2D(map,co*.004).r;
   float grainB=texture2D(map,co*.032+.001*grainA).r;
   float grainC=texture2D(map,co*.32).r;
   float patina=.38*grainA+.37*grainB+.25*grainC;
   vec3 albedo=outgoingLight*(.48+patina);
   vec3 L=vec3(0.,3.6,0.)-P;
   float d=length(L);
   float edge=pow(1.-clamp(dot(E,N),0.,1.),3.);
   ${kind==='water'?`
   vec2 uv=P.xz*vec2(.013,.086);
   float flow1=texture2D(map,uv*.49+age116*vec2(.006,.011)).r;
   float flow2=texture2D(map,uv*1.21-age116*vec2(.015,.005)).r;
   vec3 R=reflect(-E,normalize(vec3(.072*(flow1-.5),1.,.11*(flow2-.5))));
   vec3 B=P+R*max(0.,-dot(P.xz,R.xz)/max(.01,dot(R.xz,R.xz)));
   float column=exp(-.73*dot(B.xz,B.xz))*smoothstep(0.,1.,B.y)*(1.-smoothstep(6.,8.,B.y));
   float pool=1./(1.+.039*dot(P.xz,P.xz));
   float ripple=flow1*.62+flow2*.38;
   float sunset=smoothstep(.25,.94,R.z)*exp(-abs(R.x)*8.)*smoothstep(4.,14.,P.z);
   outgoingLight=vec3(.006,.026,.046)+vec3(.007,.14,.20)*pool*(.47+ripple)
    +vec3(.46,.88,1.)*column*(.05+1.5*smoothstep(.4,.77,ripple))
    +vec3(1.,.41,.18)*sunset*ripple+vec3(.17,.42,.54)*edge*ripple*.45;
   `:kind==='gem'?`
   float spark=sin(P.y*2.6+P.z*3.+age116*.81+grainA*2.3);
   outgoingLight=albedo*(.79+.22*spark)+vec3(.05,.31,.42)*edge+
    vec3(.6,.9,1.)*(smoothstep(.71,.84,patina)*.72+.42*exp(-.49*abs(P.y-3.6)));
   `:ctx.level===1?`
    float fall=1./(1.+.049*d*d);
    float facing=max(0.,dot(N,normalize(L)));
    float amber=smoothstep(7.,19.,P.z)*max(0.,dot(N,normalize(vec3(.09,.33,1.))));
    vec3 tone=vec3(.13,.235,.34)*(.79+.38*N.y)
     +vec3(.49,1.42,1.88)*fall*(.16+1.8*facing)+vec3(1.7,.72,.32)*amber;
    outgoingLight=albedo*tone+vec3(.032,.25,.32)*fall*(.21+.76*edge+facing*.47)
     +vec3(.027,.045,.057)*exp(-abs(P.y+.15)*1.8)*(.26+grainB);
   `:`
    float front=max(0.,dot(N,normalize(vec3(-.34,.46,.86))));
    float windowZ=21.-P.z;
    float projected=P.x-.34*windowZ;
    float shaft=(1.-smoothstep(6.8,8.8,abs(projected)))*
     (1.-smoothstep(11.,14.,P.y+.46*windowZ+.08*projected*projected));
    float bounced=.18+.77*smoothstep(-14.,20.,P.z);
    float key=front*(1.91*shaft+.48*bounced);
    outgoingLight=albedo*(vec3(.19,.27,.39)*(.95+.37*N.y)+key*vec3(1.38,.89,.46))
      +vec3(.42,.26,.14)*key*pow(max(0.,dot(N,normalize(E+normalize(vec3(-.34,.46,.86))))),25.)
      +vec3(.06,.081,.097)*edge*bounced;
   `}
   #include <opaque_fragment>`)
 }
 return m
}
function halo(group,x,y,z,w,h,tint,opacity){
 const n=96,data=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  const r=hypot(i%n-47.5,Math.floor(i/n)-47.5)/48
  data.set([255,255,255,Math.floor(255*max(0,1-r)**2.5)],i*4)
 }
 const map=new T.DataTexture(data,n,n);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const s=new T.Sprite(new T.SpriteMaterial({map,color:tint,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 s.scale.set(w,h,1);s.position.set(x,y,z);s.name='浮光';group.add(s)
 return s
}
function lamp(g,x,y,z,c,i,d){
 const l=new T.PointLight(c,i,d,1.65);l.position.set(x,y,z);g.add(l)
 return l
}
function shell(ctx){
 const {level,rock:b,r}=ctx,hall=level===2,R=hall?23:21,H=hall?18:14
 const step=tau/24,stone=hall?0x7f7f86:0x586877,trim=hall?0xada89c:0x85908d
 for(let i=0;i<24;i++){
  const a=step*(i+.5),gap=i<2||i>=22,w=2*R*Math.tan(step/2)
  const block=(rad,y,width,h,depth,c)=>b.box(...polar(a,rad,y),width,h,depth,c,a)
  const bottom=gap?(hall?14:4.5):(hall?-18:-2)
  block(R+.85,(bottom+H)/2,w+.55,H-bottom+1,1.2,0x333c49)
  const rows=Math.ceil((H-bottom)/1.8),h=(H-bottom)/rows
  for(let j=0;j<rows;j++){
   const f=.38+r()*.24
   for(const [x,len] of [[(f-1)*w*.5,f*w],[w*f*.5,(1-f)*w]]){
    const [X,y,Z]=polar(a,R,bottom+(j+.5)*h)
    b.box(X+x*cos(a),y,Z-x*sin(a),len-.025,h-.032,1+r()*.16,shade(stone,.63+r()*.44),a)
   }
  }
  if(gap){
   if(!hall){
    block(R-1,.01,w,.96,3.75,stone)
    block(R-1,.53,w,.16,4.1,trim)
    block(R-1,4.72,w,.72,4.1,stone)
   }
   continue
  }
  for(const y of hall?[-9,-8.5,5.8,6.2,14]:[2.9,10.3])block(R-.55,y,w,.36,.94,trim)
  function pillar(t){
   b.box(...polar(t,R-1,(bottom+H)/2),1.53,H-bottom,2.4,stone,t)
   for(const y of hall?[-10,-9,5.7,6.4,13,13.6]:[.45,1,7.9,8.38]){
    b.box(...polar(t,R-1.1,y),2.21,.38,2.93,trim,t)
   }
  }
  pillar(i*step);if(i===21)pillar((i+1)*step)
  for(let j=0;j<11;j++){
   const t=(j+.5)*PI/11,u=2.58*cos(t),y=(hall?10.9:5.55)+2.58*sin(t)
   const [X,,Z]=polar(a,R-1,y)
   const end=v=>[X+u*cos(a)-v*sin(a),y,Z-u*sin(a)-v*cos(a)]
   b.beam(end(-.45),end(.57),.51,shade(trim,.53+r()*.33),8)
  }
 }
 b.beam([0,H-.12,0],[0,H+1,0],R+2,0x444752,32)
 if(hall){
  for(let j=0;j<23;j++){
   const arc=(k,t,z)=>[k*cos(t*PI/23),4+k*sin(t*PI/23),z]
   const A=(i,z)=>arc(10.2,j+i,z),B=(i,z)=>arc(11.9,j+i,z)
   const c=shade(trim,.66+r()*.31)
   b.quad(A(.01,17.55),A(.99,17.55),B(.99,17.55),B(.01,17.55),c)
   b.quad(A(.01,17.55),A(.01,22),A(.99,22),A(.99,17.55),trim)
   b.beam(A(0,17.52),A(1,17.52),.15,brass,6)
  }
  for(const s of [-1,1]){
   b.box(11.05*s,-7,19.8,1.7,22,4.5,stone)
   b.box(11.1*s,3.74,19.7,2.2,.52,4.94,trim)
   b.beam([10.18*s,-18,17.52],[10.18*s,4,17.52],.16,brass)
  }
 }
}
// Continuous fluted trunks swept along the fibre, with smaller roots splitting off.
function root(b,points,width,tip,seed){
 const spline=new T.CatmullRomCurve3(points.map(V)),count=points.length*5
 const frame=spline.computeFrenetFrames(count,false),n=width>.54?24:12
 const bark=[0x796348,0x988364,0x665448,0x82715c][seed%4]
 let prev
 for(let i=0;i<=count;i++){
  const t=i/count,p=spline.getPointAt(t),row=[],w=tip+(width-tip)*(1-t)**.71
  for(let j=0;j<n;j++){
   const a=tau*j/n,angle=a+.67*sin(t*5+seed)+2.1*t
   const flute=.17*sin(5*a+t*3)+.084*cos(8*a-2*t)+.11*cos(3*a+seed)
   const q=p.clone().addScaledVector(frame.normals[i],w*(1+flute)*cos(angle))
    .addScaledVector(frame.binormals[i],w*(1+flute)*sin(angle))
   const moss=q.y>p.y+w*.43&&sin(t*23+a*3)>.07
   row.push(b.pt(q.x,q.y,q.z,moss?0x63763c:bark,.91+1.44*flute))
  }
  if(prev)b.band(row,prev)
  prev=row
 }
}
function fern(b,r,x,y,z,f){
 for(let i=0;i<7;i++){
  const a=i*2.4,w=f*(.48+.46*r()),c=i%2?0x95b849:0x647f38
  const p=(t,q=0)=>[x+w*(t*cos(a)+q*sin(a)),y+w*(1.48*t-t*t+.28*q),z+w*(t*sin(a)-q*cos(a))]
  for(let k=0;k<6;k++){
   const t=k/6
   b.beam(p(t),p(t+.17),.009,c,3,.006,false)
   for(const s of [-1,1])b.quad(p(t),p(t+.07,s*.096),p(t+.19,s*.16*(1-t)+s*.03),p(t+.1),c)
  }
 }
}
function heart(ctx){
 const {rock:b,group:g,r}=ctx,gem=batch(),pool=batch()
 pool.beam([0,-.48,0],[0,-.35,0],21.1,0xffffff,64)
 pool.attach(g,finish(ctx,'water'),'樹影與晶光')
 for(let i=0;i<10;i++){
  const a=(i+.5)*tau/10,h=.42*sin(a*7),side=i%2?-1:1
  const p=(w,y,f=0)=>polar(a+side*f,w,y)
  // Keep a clear opening on the approach and behind the east lift.
  const avoid=i===0||i===9||i===2
  root(b,[p(1.1,15),p(2.4,10.7,.19),p(4.6,7.5+h),p(5.83,5.6,.18),p(i===3||i===2?4.31:5.43,2.4,.11),p(i===3||i===2?4.78:6.4,-.65,.23)],1.44,.45,i)
  if(!avoid)root(b,[p(4.6,7.5+h),p(9,6.9,.07),p(13,7.8+h),p(16,4.7,-.11),p(16.1,2.4),p(15.52,-.66,.18)],1.03,.54,i+3)
  for(let j=0;j<3;j++){
   const t=.2*j-.18
   if(!avoid)root(b,[p(5.8,5.6,.18),p(5.21+h,3.47,t),p(4.4+h,1.13,t+.09),p(3.2,-.6,t-.16)],.25,.046,i+j)
   if(!avoid)root(b,[p(12,7.55),p(15,5.88,t),p(16.75,3.42,t+.05),p(16.22,-.6,t+.2)],.36,.13,i+j)
  }
  if(avoid)continue
  for(let j=0;j<9;j++){
   const t=a+.32*(r()-.5),d=14.7+r()*3.2,[x,,z]=polar(t,d,0)
   if(hypot(x-17,z-1)<3||hypot(x+12,z+6)<3)continue
   const h=.08+r()**3*1.16
   b.box(x,h/2-.26,z,1.04+r(),h+.48,1.06+r(),shade(0x647477,.61+r()*.65),t+.14*r())
   b.ell(x,h-.035,z,.68,.094,.56,0x526c3e,8,3,t,.22)
   if(j%3===1)fern(b,r,x,h,z,.68+r()*.33)
  }
 }
 for(const s of [-1,1]){
  root(b,[[.56*s,12,.12],[1.05*s,8.1,.46],[2.54*s,5.91,.68],[2.17*s,3.3,1.16],[.87*s,2.4,1.32],[.12*s,1.81,.86]],.96,.031,s+3)
  root(b,[[1.21*s,8.41,.39],[2.89*s,6.01,-.32],[2.31*s,3,.21],[1.28*s,2.26,1.22]],.47,.056,s+1)
  for(let j=0;j<5;j++){
   const x=s*(5.82+r()*3.32)
   root(b,[[x,5.9,18.6],[x-.15,3.8,18.4],[x+.11,3.1,18.28],[x,1.02+r()*1.9,18.34]],.085,.004,j)
  }
  for(let j=0;j<9;j++){
   const z=6.27+r()*.92,x=s*(2.4+r()*.82)
   b.ell(x,-.25,z,.62,.28,.74,0x607267,8,4,z,.16)
   if(j%2)fern(b,r,x,-.03,z,.48+r()*.27)
  }
 }
 const top=[0,6.93,0],low=[0,.61,0],ridge=i=>polar(i*tau/7,1.37,3.85)
 for(let i=0;i<7;i++){
  const a=ridge(i),b=ridge(i+1)
  for(const [pt,tint] of [[top,0x36c3fa],[low,0x147acf]]){
   const mid=V(pt).lerp(V(a),.49).lerp(V(b),.25).toArray()
   const k=gem.pt(...pt,0xbaffff),l=gem.pt(...a,tint,.54+r()),m=gem.pt(...b,tint,.64+r()),n=gem.pt(...mid,i%2?0x99ffff:0x38c7ff)
   gem.idx.push(k,l,n,l,m,n,m,k,n)
   gem.beam(pt,a,.017,0xdbffff,5,.023)
  }
  gem.beam(a,b,.019,0xdfffff,4)
 }
 const jewel=gem.attach(g,finish(ctx,'gem'),'七稜浮晶')
 const aura=halo(g,0,3.48,0,12,15,0x5ceeff,.66)
 lamp(g,0,2.67,0,0x66eaff,59,14)
 lamp(g,0,2.45,18,0xffb568,25,9)
 return (dt,time,p,seen)=>{
  jewel.position.y=.078*sin(time*.58)
  jewel.rotation.y=.19*sin(time*.17)
  aura.material.opacity=.61+.062*sin(time*1.31)+(seen?.has('crystal116') ? .19 : 0)
 }
}
// Sectional cable drum; cheek plates, wound stock and a ratcheted outboard wheel.
function drum(ctx,x,y,z,ang){
 const {rock:b,group:g}=ctx,c=batch(),w=batch()
 for(const s of [-1,1]){
  c.box(2*s,-1.62,0,.63,3.24,1.12,iron)
  for(const t of [-1,1])c.beam([2*s,-3,t*1.61],[2*s,0,0],.22,copper,6)
  c.box(2*s,-3.1,0,1.23,.37,3.86,copper)
  for(const [u,r,d,color] of [[1.32,2.38,.16,iron],[1.48,2.47,.11,brass],[1.62,2.11,.09,copper],[1.75,.87,.17,brass],[2.31,.54,.39,brass]]){
   c.beam([s*u,0,0],[s*(u+d),0,0],r,color,32)
  }
  for(let i=0;i<24;i++){
   const t=i*tau/24,a=2.31*sin(t),d=2.31*cos(t)
   c.beam([1.58*s,a,d],[1.68*s,a,d],.076,copper,6)
  }
 }
 c.beam([-2.98,0,0],[2.98,0,0],.32,iron,18)
 c.beam([-1.33,0,0],[1.33,0,0],1.72,iron,28)
 for(let i=0;i<20;i++){
  const u=-1.28+i*.13
  c.beam([u,0,0],[u+.12,0,0],1.83,i%3?0x83736a:0x6e625c,32,1.87,false)
 }
 for(let i=0;i<32;i++){
  const p=(j,r)=>[0,r*sin(j*tau/32),r*cos(j*tau/32)]
  w.beam(p(i,2.02),p(i+1,2.02),.112,brass,8)
  w.beam(p(i,1.86),p(i+1,1.86),.07,copper,6)
  if(!(i%4))w.beam(p(i,0),p(i,2),.17,copper,6,.088)
  w.beam(p(i,2.04),p(i,2.22),.117,iron,5)
 }
 w.beam([-.14,0,0],[.22,0,0],.43,brass,12)
 const mount=c.attach(g,ctx.mat,'舊纜輪'),wheel=w.attach(mount,ctx.mat,'止逆齒盤')
 mount.position.set(x,y,z);mount.rotation.y=ang;wheel.position.x=2.88
 b.box(x,y-3.72,z,7.4,1.02,4.32,iron,ang)
 for(const s of [-1,1])b.beam([x+s*2*cos(ang),y-4,z-s*2*sin(ang)],[x+s*2*cos(ang),-17,z-s*2*sin(ang)],.51,iron,8)
 return wheel
}
function cradle(b,x,y,z,a){
 const p=(u,v,w)=>[x+u*cos(a)+w*sin(a),y+v,z-u*sin(a)+w*cos(a)]
 for(const s of [-1,1]){
  b.box(...p(0,-.3,s*1.03),8.34,.6,.18,iron,a)
  for(const h of [-.6,0])b.box(...p(0,h,s*1.03),8.39,.094,.31,brass,a)
  for(let j=0;j<14;j++)b.beam(p(-4.1+.58*j,j%2?0:-.56,s*1.16),p(-4.1+.58*(j+1),j%2?-.56:0,s*1.16),.061,copper,5)
  for(const t of [-1,1]){
   b.beam(p(3.8*s,0,t),p(4.22*s,.51,t),.105,copper)
   b.beam(p(4.22*s,.51,t),p(4.37*s,.99,t),.11,brass,6,.056)
   b.beam(p(2.6*s,0,t),p(2.6*s,1.98,0),.054,iron)
   const u=2.6*s
   b.beam(p(u,2.45,.28*t),p(u,18-y,.28*t),.046,iron)
   b.beam(p(u,2.36,.18*t),p(u,2.36,.28*t),.38,copper,12)
   b.beam(p(u,2.36,.285*t),p(u,2.36,.32*t),.21,brass,12)
   b.beam(p(u,2.36,.324*t),p(u,2.36,.39*t),.093,iron,6)
   b.beam(p(u,2.36,.14*t),p(u,1.78,0),.088,copper)
  }
 }
 for(let j=-6;j<=6;j++)b.box(...p(j*.62,-.16,0),.44,.2,2.12,iron,a)
 b.box(...p(0,17.44-y,0),9.72,.82,1.54,iron,a)
}
function hangar(ctx){
 const {rock:b,r,group:g}=ctx
 const pulley=drum(ctx,1,2.95,-18.36,-1.46)
 const brake=drum(ctx,18.8,2.9,-7.84,-2.97)
 drum(ctx,-18.24,3,-7.1,.13)
 b.beam([0,-18.35,0],[0,-17.88,0],23,0x1d242a,36)
 for(const [x,y,z,a] of [[-9,.4,1,.09],[-5,-3.65,-5,.26],[4,2,-5,-.14],[5,-2.15,4,-.16],[-3,-7.3,4,-.32],[0,9,1,.14]])cradle(b,x,y,z,a)
 // The broken lower drum has been opened by the roots above the blind pit.
 for(let i=0;i<16;i++){
  const a=tau*i/16
  b.box(...polar(a,10.6,-12),2.55,.58,17.2,iron,a)
  b.beam(polar(a,19,-17.9),polar(a,15,-12),.55,copper)
  b.beam(polar(a,14,-11.86),polar(a,7,-11.86),.23,brass)
  if(i%2===1)root(b,[polar(a,2,-9),polar(a+.23,4,-10.2),polar(a,5,-12.6),polar(a,7.2,-17.96)],.72,.21,i)
 }
 for(let i=0;i<6;i++)b.beam([0,-12.6+i*.56,0],[0,-12+i*.56,0],4.2-.42*i,i%2?copper:iron,32)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(9.43-j*.31)
   b.beam([x,6.83,-19.5],[x,6.83,17.65],.21-j*.05,copper,10)
   for(let i=-17;i<=17;i+=3)b.beam([x,6.83,i],[x,6.83,i+.13],.26-j*.05,brass,10)
  }
  for(let i=-15;i<=15;i+=5){
   b.beam([s*9.14,6.51,i],[s*9.14,18,i],.07,iron)
   b.box(s*9.14,6.54,i,1.54,.19,.33,iron)
  }
 }
 // A single nest tucked into the nearest disused outboard fork.
 const x=-12.61,z=1.33
 b.box(x,.469,z,.94,.16,1.7,copper,.09)
 for(let i=0;i<92;i++){
  const t=r()*tau,d=.32+r()*.17,y=.55+r()*.17
  b.beam([x+sin(t)*d,y,z+cos(t)*d],[x+sin(t+.81)*d,y+.034,z+cos(t+.81)*d],.017,i%2?0xc68e47:0x8f6335,4,.01)
 }
 for(let i=-1;i<=1;i++)b.ell(x+.16*i,.661,z+.061*sin(i*4),.094,.12,.095,0xffe8bf)
 const light=lamp(g,-11.4,2.32,2.41,0xffc78b,28,9)
 lamp(g,1.1,4,-14,0xffce8b,51,10)
 halo(g,1.5,5.21,17.34,25,24,0xffba65,.33)
 let resting=0,x0=0,z0=0,progress=0,release=0
 return (dt,t,p,seen)=>{
  if(hypot(x0-p[0],z0-p[2])>.005)resting=0
  else resting+=dt
  x0=p[0];z0=p[2]
  progress=min(1,progress+dt*(seen?.has('gear116')?1.4:resting>.72 ? .67 : 0))
  pulley.rotation.x=-tau/32*progress*progress*(3-2*progress)
  release=min(1,release+(seen?.has('gear116')?dt*.41:0))
  brake.rotation.x=1.55*release*release*(3-2*release)
  light.intensity=28+.76*sin(t*.75)
 }
}
export function deep({group,level}){
 const r=random(182014+level),ctx={group,level,r,rock:batch(),clock:{value:0},noise:grain(r)}
 ctx.mat=finish(ctx,'structure')
 shell(ctx)
 const update=level===1?heart(ctx):hangar(ctx)
 ctx.rock.attach(group,ctx.mat,level===1?'樹心・觀雲窗':'舊機庫・空托架')
 const motes=new T.BufferGeometry(),dust=[]
 for(let i=0;i<380;i++)dust.push((r()-.5)*22,r()*10,(r()-.5)*20)
 motes.setAttribute('position',new T.Float32BufferAttribute(dust,3))
 const air=new T.Points(motes,new T.PointsMaterial({color:level===1?0x99eeff:0xffdc99,size:.024,transparent:true,opacity:.72,depthWrite:false}))
 group.add(air)
 return (dt,time,p,seen)=>{
  ctx.clock.value=time
  air.position.set(.54*sin(time*.17),.32*sin(time*.38),.31*cos(time*.29))
  update(dt,time,p,seen)
 }
}
export {root,fern,halo,lamp}
