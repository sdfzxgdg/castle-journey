// The flooded ward and its reservoir. Local metres; one stone batch per floor.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
const {sin,cos,PI,atan2,hypot,abs,min,max}=Math, TAU=2*PI

// Periodic cellular light field. Red = wave front, green/blue = short & long grain.
function surfaceMap(){
 const N=256,n=8,r=random(8829),data=new Uint8Array(N*N*4)
 const centres=Array.from({length:n*n},()=>[.11+.78*r(),.11+.78*r()])
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const X=x*n/N+.12*cos(y*TAU*5/N), Y=y*n/N+.13*sin(3*x*TAU/N)
  let a=100,b=100
  for(let j=Math.floor(Y)-1;j<=Math.floor(Y)+1;j++)for(let i=Math.floor(X)-1;i<=Math.floor(X)+1;i++){
   const [u,v]=centres[(j+n)%n*n+(i+n)%n],d=(X-u-i)**2+(Y-v-j)**2
   if(d<a){b=a;a=d}else b=min(b,d)
  }
  const index=(x+N*y)*4
  data[index]=255/(1+155*(b-a)**2)
  data[index+1]=255*r()
  data[index+2]=min(255,a*285)
  data[index+3]=255
 }
 const tex=new T.DataTexture(data,N,N)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
function surfaces(group,deep,y){
 const noise=surfaceMap(),clock={value:0}
 const channel={value:0},uniforms={clock,channel,noiseTex:{value:noise},tide:{value:y}}
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=>deep?'cistern116':'flood116'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec3 wpt;varying vec3 faceN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwpt=position;faceN=normal;')
  s.fragmentShader='varying vec3 wpt;varying vec3 faceN;uniform sampler2D noiseTex;uniform float clock,tide;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 q=wpt.xz+wpt.y*vec2(.37,.81);
   vec3 pat=texture2D(noiseTex,q*.16).rgb;
   float chip=texture2D(noiseTex,q*.037).b;
   float d=wpt.y-tide;
   float tier=(wpt.y+.014*pat.g)*2.85;
   vec2 brick=abs(fract(vec2((wpt.x+wpt.z)*1.37+floor(tier)*.5,tier))-.5);
   float edge=smoothstep(.46,.5,max(brick.x,brick.y))*(1.-abs(faceN.y));
   diffuseColor.rgb*=vec3(1.12,1.04,.98)*(.79+.38*pat.g+.32*pat.b-.27*chip-.22*edge);
   float wet=1.-smoothstep(-.14,.29,d-.18*pat.b);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.13,.64,.66)+vec3(.005,.065,.06),wet);
   float line=texture2D(noiseTex,q*.149+.019*vec2(sin(clock*.77+q.y),cos(clock+.8*q.x))).r;
   diffuseColor.rgb+=vec3(.44,.89,.63)*line*wet*exp(-abs(d+.52)*.49);
   diffuseColor.rgb*=1.-.53*smoothstep(1.,6.,-d);
  `)
 }
 const pool=new T.Mesh(new T.PlaneGeometry(112,112),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 w;
    void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec3 w;uniform sampler2D noiseTex;uniform float clock,channel;
   void main(){
    vec3 v=normalize(cameraPosition-w);
    vec2 uv=w.xz, r=texture2D(noiseTex,uv*vec2(.052,.17)+clock*.015).rb;
    vec2 q=uv*.119+.021*r-clock*.009;
    vec3 f=texture2D(noiseTex,q).rgb;
    float crest=smoothstep(.76,.99,f.r)*smoothstep(.42,.83,r.y);
    float horizon=pow(1.-abs(v.y),3.);
    ${deep?`
     vec2 delta=uv-vec2(11.,0.);
     float dist=length(delta);
     float sun=exp(-.59*dist*dist);
     float glint=length(delta-v.xz*dot(delta,v.xz)/max(.001,dot(v.xz,v.xz)));
     float sparkle=exp(-glint*(3.2-r.x*2.)-dist*.32)*step(0.,dot(delta,v.xz));
     float ripple=pow(.5+.5*sin(21.*dist-3.*clock+r.x),20.)*exp(-1.8*dist);
     vec3 c=vec3(.008,.115,.173)+vec3(.045,.11,.126)*f.b+vec3(.28,.59,.36)*sun;
     c+=vec3(1.,.89,.48)*(ripple+sparkle*(f.r+crest*3.));
     float rayX=clamp(11.-uv.x,0.,8.4*channel);
     float reach=length(vec2(delta.x+rayX,delta.y));
     float gleam=exp(-2.55*reach*reach)*smoothstep(0.,.24,channel);
     c+=vec3(.88,.76,.33)*gleam*(.24+f.r+.37*sin(rayX*3.-clock*4.));
     float alpha=.32+.21*f.b+.27*sun+.11*gleam;
    `:`
     vec3 c=mix(vec3(.008,.34,.35),vec3(.41,.75,.91),horizon);
     c+=vec3(.64,.88,.78)*(crest*.86+.22*r.y*f.r);
     float alpha=.27+horizon*.43+crest*.28;
    `}
    gl_FragColor=vec4(c,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 pool.name='流紋・池面';pool.rotation.x=-PI/2;pool.position.y=y;pool.renderOrder=1;group.add(pool)
 return {mat,clock,channel,noise}
}

export function water({level,group,nodes,edges}){
 const deep=level===3,y=deep?-.6:-1.7,r=random(252+level),stone=batch(),leaf=batch()
 const {mat,clock,channel,noise}=surfaces(group,deep,y)
 const {box,beam,quad,ell}=stone
 const light=deep?0xb7bba9:0xffebc2,rock=deep?0x7b9190:0xd4b294,gold=0xe8ab59,shade=0x284754
 const frame=(x,z,A)=>(u,h,v)=>[x+u*cos(A)+v*sin(A),h,z-u*sin(A)+v*cos(A)]
 function arch(x,h,z,A,R,w,d,N=11){
  const p=frame(x,z,A)
  for(let i=0;i<N;i++){
   const a=i*PI/N,b=(i+1)*PI/N,t=w*(i===N>>1?1.31:1)
   const q=(u,k)=>p(u*cos(k),h+u*sin(k),0)
   const rim=k=>[q(R,k),q(R+t,k)]
   const corners=[...rim(a),...rim(b).reverse()]
   const at=v=>corners.map(([X,Y,Z])=>[X+v*sin(A),Y,Z+v*cos(A)])
   const l=at(-d/2),u=at(d/2),f=.8+r()*.36
   quad(...l,light,f);quad(...u,light,f)
   for(let j=0;j<4;j++){const k=(j+1)%4;quad(l[j],l[k],u[k],u[j],rock,j===3?.57:f)}
  }
 }
 function green(x,h,z,L,D=.55){
  for(let i=0;i<5;i++){
   const X=x+D*(r()-.5),Z=z+D*(r()-.5),H=h+.05+r()*.15
   leaf.ell(X,H,Z,.23+D*.26,.21,.28, i%2?0x6e9337:0xa3b842,5,3,r()*3,.27)
   for(let j=0;j<7;j++){
    const a=j*2.4,b=H-L*j/7,X1=X+.1*cos(a),Z1=Z+.12*sin(a)
    leaf.quad([X1,b,Z1],[X1-.13,b-.08,Z1+.09],[X1+.08*cos(a),b-.31,Z1+.05],[X1+.13,b-.1,Z1-.1],j%2?0x568041:0x9ab63e)
   }
  }
 }
 function post(x,z,h,R){
  const b=(a,H,r0,r1,c)=>beam([x,a,z],[x,H,z],r0,c,10,r1)
  b(y-.05,y+.37,R*1.5,R*1.4,rock)
  b(y+.37,y+.54,R*1.4,R,light)
  b(y+.54,h-.53,R,.84*R,rock)
  b(h-.53,h-.4,.96*R,1.06*R,light)
  b(h-.4,h-.16,R,1.43*R,rock)
  box(x,h-.08,z,3*R,.16,3*R,light)
  if(r()<.49)green(x+.6*R,y+.37,z+.75*R,.43)
 }
 const updates=[]
 function routeDist(x,z){
  let best=Infinity
  for(const [a,b] of edges){
   const [X,Z]=nodes[a],[u,v]=nodes[b],dx=u-X,dz=v-Z
   const t=max(0,min(1,((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz)))
   best=min(best,hypot(x-X-dx*t,z-Z-dz*t))
  }
  return best
 }
 if(!deep){
  box(0,-7,0,105,.5,105,0x397979)
  // Outer gallery and the old recessed archways.
  for(let i=0;i<32;i++){
   const a=i*TAU/32,p=frame(0,0,a),H=12+2*sin(3*a)
   box(...p(0,4,37),7.46,20,1,rock,a)
   box(...p(0,3,36.4),5.5,10,.2,shade,a)
   box(...p(3.52,4,35.9),1.55,20,2.7,rock,a)
   arch(...p(0,7.4,35.8),a,2.77,.55,1.76)
   box(...p(0,11.6,36),7.35,1.75,2,rock,a)
   box(...p(0,12.55,36),7.36,.28,2.6,light,a)
   box(...p(0,H+1,38),7.7,4,3.2,rock,a)
   green(...p(2,12.7,34.8),1+r()*4,2.2)
   if(i%2===0)green(...p(-3.35,9,34.6),3,1.4)
  }
  function dome(x,z,R,h){
   const n=16
   for(let i=0;i<n;i++){
    const a=i*TAU/n,p=frame(x,z,a)
    box(...p(0,h-2.8,R*.89),.38*R,5.6,.21*R,rock,a)
    box(...p(0,h-1.32,R),.234*R,1.5,.08,shade,a)
    arch(...p(0,h-.74,R),a,.12*R,.05*R,.26,6)
    const v=(k,j)=>[x+R*cos(k*PI/16)*sin(j),h+R*.86*sin(k*PI/16),z+R*cos(k*PI/16)*cos(j)]
    const t=a+TAU/n
    for(let k=0;k<8;k++){
     quad(v(k,a),v(k,t),v(k+1,t),v(k+1,a),gold,.63+r()*.34)
     beam(v(k,a),v(k+1,a),.052,light,5,.054,false)
    }
   }
   const cap=h+R*.85
   beam([x,h-.14,z],[x,h+.08,z],R*1.039,light,24)
   beam([x,cap-.06,z],[x,cap+.53,z],R*.135,shade,8)
   beam([x,cap+.53,z],[x,cap+1,z],R*.21,light,8,.046)
   green(x+R,h,z,.97)
  }
  dome(-6,1,3.85,.38);dome(20,1,3.2,-.15);dome(8,-20,4.6,.31);dome(-19,18,4.7,-.46)
  // Two stone lancets share one pier. The parapet has lost its middle courses.
  const A=.8,P=frame(4.69,0,A)
  box(4.69,-2.1,0,8.86,4.4,4.68,rock,A)
  box(4.69,.23,0,9.04,.34,4.93,light,A)
  for(const u of [-3.5,0,3.5]){
   box(...P(u,4.38,0),.83,8.1,1.3,rock,A)
   for(const [h,w,d] of [[.64,1.2,.48],[1.03,1,.26],[5.98,1.12,.27],[6.22,1,.12],[8.48,.99,.22]])box(...P(u,h,0),w,d,1.64,light,A)
   for(let i=0;i<3;i++)box(...P(u+.24*(i-1),8.6+r()*.18,0),.28,.26,.96,rock,A)
   green(...P(u,1.14,.73),1.2)
  }
  for(const s of [-1,1]){
   const u=1.75*s
   arch(...P(u,6.24,0),A,1.34,.49,1.22,13)
   for(let i=-4;i<=4;i++){
    const t=i*.31,b=6.24+Math.sqrt(1.83**2-t*t)-.25,h=8.28+.19*sin(i*3+s)+s*t*.23
    box(...P(u+t,(b+h)/2,0),.317,h-b,1.03,rock,A)
   }
   box(...P(u,6.12,0),2.92,.18,.27,0x554338,A)
   const [x,,z]=P(u,0,0),brass=batch()
   for(const [a,b,R,U,c] of [[6.13,5.49,.081,.083,shade],[5.56,5.35,.21,.33,gold],[5.35,4.86,.32,.46,0x987249],[4.86,4.74,.46,.61,gold],[4.74,4.69,.61,.62,shade],[4.69,4.54,.061,.087,0x463734]])brass.beam([0,a-6.13,0],[0,b-6.13,0],R,c,15,U)
   const swinging=brass.attach(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'雙鐘・銅鐘')
   swinging.position.set(x,6.13,z)
   swinging.rotation.order='YXZ';swinging.rotation.y=A
   updates.push((t,age)=>{
    const k=age-(s===1?.28:0)
    swinging.rotation.x=k>=0&&k<8?.48*sin(k*(s===1?4.92:4.63))*Math.exp(-k*.56):0
   })
   green(...P(s*3.47,.45,2.43),1.94,1.84)
   green(...P(s*3.64,8.65,.77),1)
  }
  function roof(x,z,A,w,d,h,path=false){
   const p=frame(x,z,A),g=path?1.56:0,base=h-1.19
   box(x,base-3.07,z,w-.42,6.2,d-.46,rock,A)
   for(const s of [-1,1]){
    const v=(u,t)=>p(u,h-t*1.16,s*(g+t*(d/2-g)))
    quad(v(-w/2,0),v(-w/2,1),v(w/2,1),v(w/2,0),0xb35333)
    for(let k=0;k<6;k++){
     const t=k/6
     beam(v(-w/2,t),v(w/2,t),.046,0xd77647,5)
    }
    for(let i=0;i<w/.28;i++){
     const t=-w/2+.28*i
     beam(v(t,0),v(t,1),.071,r()<.6?0xdf8253:0xf6ab76,5)
    }
    box(...p(0,base,s*(d/2-.11)),w,.16,.25,light,A)
    for(let i=-1;i<=1;i++){
     box(...p(i*w*.26,base-1.2,s*(d/2-.19)),.68,1.36,.12,shade,A)
     box(...p(i*w*.26,base-1.92,s*(d/2-.2)),.86,.13,.28,light,A)
    }
    green(...v(w*.35,1),1.2)
   }
   if(!path){
    for(const s of [-1,1]){
     const b=s*(w/2-.21)
     quad(p(b,base,-d/2),p(b,h,0),p(b,base,d/2),p(b,base,0),rock)
    }
    box(...p(-w*.27,h-.2,.75),.55,1.81,.66,rock,A)
    box(...p(-w*.27,h+.7,.75),.72,.17,.81,light,A)
   }
  }
  for(const [a,b] of edges){
   const [x,z]=nodes[a],[u,v]=nodes[b],len=hypot(u-x,v-z),A=atan2(z-v,u-x)
   roof((u+x)/2,(v+z)/2,A,len-.92,6.26,-.17,true)
  }
  for(let i=0;i<19;i++){
   const a=i*TAU/19,d=26+r()*3,x=d*sin(a),z=d*cos(a)
   if(routeDist(x,z)>5.8)roof(x,z,a,5+r()*2,5,.5+r()*4)
  }
  roof(-9,7.2,.19,5,4,1.2);roof(3,17,.11,7,5,.46);roof(-7,-10,-.45,7,5,1.9)
  // Half-drowned stairs and pale paving remain legible below the school.
  for(let i=0;i<11;i++)box(2,-3.48-.24*i,-5+i*.48,5.81,.49,.53,rock)
  for(let i=0;i<9;i++)for(let j=0;j<6;j++)box(i*.97,-3.61,-10+j*.85,.93,.27,.81,light)
  const shoal=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial({color:0xf4f9db}),42)
  const obj=new T.Object3D()
  shoal.name='白銀魚・結群';shoal.frustumCulled=false;group.add(shoal)
  updates.push(t=>{
   for(let i=0;i<21;i++){
    const a=t*.41+i*.21+sin(2*i),x=5.9+(1.34+.55*sin(i*3))*cos(a),z=-6.72+(1.7+.82*cos(7*i))*sin(a),h=-2.25+.22*sin(i+t)
    const B=atan2(-cos(a)*1.86,-sin(a)*1.36)
    obj.position.set(x,h,z);obj.rotation.y=B;obj.scale.set(.28,.049,.068);obj.updateMatrix();shoal.setMatrixAt(2*i,obj.matrix)
    obj.position.set(x-.28*cos(B),h,z+.28*sin(B));obj.rotation.y=B+.53*sin(9*t+i);obj.scale.set(.086,.081,.019);obj.updateMatrix();shoal.setMatrixAt(2*i+1,obj.matrix)
   }
   shoal.instanceMatrix.needsUpdate=true
  })
 }else{
  const H=11.1
  // The reservoir ends in a continuous dark retaining wall.
  for(let i=0;i<32;i++){
   const a=TAU*i/32
   box(39*sin(a),5,39*cos(a),8.2,15,1.7,0x253c50,a)
  }
  const cols=new Set()
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   const x=i*5.7+2.45,z=j*5.7-2.8
   if(hypot(x,z)>37.9||routeDist(x,z)<2.6||hypot(x-11,z)<3.3||hypot(x,z)<3.6)continue
   cols.add(i+','+j);post(x,z,7.5,.56)
   if(hypot(x,z)<23)green(x+.48,1.12,z,.98,.32)
  }
  for(const pair of cols){
   const [i,j]=pair.split(',').map(Number),x=i*5.7+2.45,z=j*5.7-2.8
   for(const [a,b,A] of [[1,0,0],[0,1,PI/2]]){
    if(!cols.has((i+a)+','+(j+b)))continue
    const X=x+2.85*a,Z=z+2.85*b
    arch(X,7.5,Z,A,2.47,.45,.91,9)
    box(X,10.69,Z,5.7,.95,.83,rock,A)
   }
  }
  for(let i=0;i<48;i++){
   const v=(k,R)=>[11+R*cos(TAU*k/48),H,R*sin(TAU*k/48)]
   quad(v(i,1.48),v(i+1,1.48),v(i+1,75),v(i,75),0x273947)
   beam(v(i,1.48),v(i+1,1.48),.18,light,6)
  }
  for(const [x,z,h] of [[11,0,10.46],[11,0,1.13],[0,5,2],[-15,10,1.5]]){
   const lamp=new T.PointLight(0xffdf9c,x===11?46:14,14,1.7);lamp.position.set(x,h,z);group.add(lamp)
   if(x===11&&h<2)updates.push((t,age)=>{
    const q=age<0?0:min(1,age/3)
    channel.value=q*q*(3-2*q)
    lamp.position.x=11-8.4*channel.value
    lamp.intensity=46+13*q
   })
  }
  // Stone maintenance bench and overflow steps next to the listening spot.
  for(let i=0;i<6;i++)box(-18.34-i*.42,-.21-i*.15,10,.48,.36,2.22,light)
  for(const [a,b] of edges){
   const [x,z]=nodes[a],[u,v]=nodes[b],len=hypot(u-x,v-z),A=atan2(z-v,u-x)
   const p=frame(x,z,A)
   box(...p(len/2,-.58,0),len,.77,3.34,rock,A)
   for(let k=3;k<len-2;k+=3.2){
    const s=r()<.5?1:-1
    box(...p(k,-.27,s*1.79),.58,1.1,.46,rock,A)
    box(...p(k,.31,s*1.79),.61,.11,.51,light,A)
    if(r()<.5)green(...p(k,.15,s*1.98),.6,.24)
   }
  }
  const mouth=new T.Mesh(new T.CircleGeometry(1.52,48),new T.MeshBasicMaterial({color:0xfff5c5,side:T.DoubleSide,fog:false}))
  mouth.rotation.x=-PI/2;mouth.position.set(11,H+.05,0);group.add(mouth)
  for(let i=0;i<11;i++){
   const a=i*2.4,b=i===0?0:.25+.85*r(),R=i===0?1.33:.09+.19*r()
   const shaft=new T.Mesh(new T.CylinderGeometry(R,R*1.63,11.61,16,1,true),new T.MeshBasicMaterial({
    color:0xffefb9,transparent:true,opacity:i===0?.065:.035,blending:T.AdditiveBlending,depthWrite:false
   }))
   shaft.position.set(11+b*cos(a),5.28,b*sin(a));shaft.renderOrder=2;group.add(shaft)
  }
  const dust=new T.BufferGeometry()
  dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:154},()=>[9.55+2.9*r(),10.24*r(),2.9*r()-1.45]).flat(),3))
  const spray=new T.Points(dust,new T.PointsMaterial({size:.036,color:0xfff4bd,transparent:true,opacity:.68,depthWrite:false}))
  group.add(spray);updates.push(t=>{spray.position.y=.25*sin(t*.71)})
 }
 // The garden roots brace the vault. The street tree bends over the landing.
 const bark=batch(),wood=deep?0x564537:0x755034
 const [tx,tz]=deep?[0,0]:[16,17.4]
 for(let i=0;i<10;i++){
  const a=i*TAU/10
  let prev=[tx+cos(a)*.37,5+r()*2,tz+sin(a)*.37]
  for(let k=1;k<=6;k++){
   const h=prev[1]-1.54,R=(deep?1.15:.67)+.1*k+.29*max(0,k-3)
   let next=[tx+R*cos(a+.14*sin(k)),h,tz+R*sin(a+.14*sin(k))]
   if(routeDist(next[0],next[2])<2.53)next=[prev[0],h,prev[2]]
   bark.beam(prev,next,.57-.055*k,i%2?wood:0x544335,7,.53-.052*k)
   prev=next
  }
 }
 bark.beam([tx,y,tz],[tx,deep?11.4:4.7,tz],deep?1.51:.88,wood,12,deep?1.93:.59)
 if(!deep)for(let i=0;i<8;i++){
  const angle=i*2.4
  let prev=[tx,3.56+.15*i,tz]
  for(let k=1;k<=4;k++){
   const h=prev[1]+.38+.94*r(),u=tx+(1.34*cos(angle)+.48)*k,v=tz+(1.25*sin(angle)-.38)*k
   const next=[u,h,v]
   bark.beam(prev,next,.55-.107*k,wood,8,.47-.106*k)
   if(k>1){
    leaf.ell(u,h,v,1.92,.76,1.38,k===4?0xb6c844:0x618133,8,4,angle,.26)
    green(u+1.31*cos(i),h-.23,v+.87*sin(i),.24+r()*.69)
   }
   prev=next
  }
 }
 bark.attach(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'抱石老根')
 const shell=stone.attach(group,mat,deep?'蓄水柱廳・光井':'沉沒街區・雙鐘')
 mat.addEventListener('dispose',()=>noise.dispose())
 if(deep){
  const mirror=new T.Mesh(shell.geometry,new T.MeshBasicMaterial({vertexColors:true,color:0x486f87,side:T.DoubleSide}))
  mirror.scale.y=-1;mirror.position.y=2*y;mirror.name='柱廊倒影';group.add(mirror)
 }
 leaf.attach(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'石隙・垂藤')
 let start,initial=true
 return (dt,time,p,seen)=>{
  clock.value=time
  if(!seen.has(deep?'light116':'bell116'))start=undefined
  if(start===undefined&&seen?.has(deep?'light116':'bell116'))start=initial?time-10:time
  initial=false
  for(const fn of updates)fn(time,start===undefined?-1:time-start)
 }
}
