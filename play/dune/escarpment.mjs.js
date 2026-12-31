import * as T from '../vendor/three.module.min.js'
import {batch,naturalMaterial,random,tau} from '../sculpt.mjs.js'
import {height,block} from '../atlas.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {apron} from './apron52-way.mjs.js'
import {limestone} from './apron52-lime.mjs.js'
import {shell,step,wells,wellSpan} from './basin.mjs.js'

const {sin,cos,abs,hypot,PI,min,max,floor}=Math
const marl=[0x875b47,0x94624b,0xb77f5c,0xb98a66,0xd0aa79,0xe0c08f,0xe6ce99]

// Longitudinal sections along the canyon, interrupted by asymmetric
// weathering. The buttresses are continuous strata, not stacked boulders.
function spur(rocks,x,z,H,X,Z,seed,top=height(x,z)+H){
 const y=min(top-H,height(x,z))-5,r=random(4721+seed*713),lean=(r()-.5)*X*.65
 const sides=17,cut=[[-.04,1.08],[.11,1.04],[.17,.96],[.245,.88],[.32,.84],
  [.42,.77],[.485,.86],[.53,.81],[.576,.68],[.67,.641],[.688,.558],[.717,.651],
  [.78,.638],[.875,.53],[.93,.61],[.973,.57],[1,.449],[1.019,.08]]
 const corner=Array.from({length:sides},()=>r()-.45)
 let last
 for(let l=0;l<cut.length;l++){
  const [v,size]=cut[l],ring=[]
  const rock=clampTint(v+.081*sin(seed*.36+l*1.53))
  for(let k=0;k<sides;k++){
   const a=tau*k/sides
   const w=size*(1+corner[k]*.24+.15*sin(3*a+seed+v*.4)+.085*cos(5*a+.21*v))
   const edge=x+lean*v+X*(w*cos(a)+.068*cos(v*9+seed))
   const u=x<3833&&z>=1095&&z<=1248?min(edge,3837+.6*sin(a*4)):edge
   const b=z+Z*w*sin(a)+v*.123*Z
   const d=(2.16*sin(2.4+u*.18)+1.86*cos(b*.22+seed)+.73*corner[k])*step(.14,.66,v)
   ring.push(rocks.pt(u,y+(top-y)*v+d,b,rock,(.87+corner[k]*.17+r()*.085)*(l===5||l===10?.75:1)))
  }
  if(last)rocks.band(last,ring)
  if(l===cut.length-1){
   const cap=rocks.pt(x+lean,top+1.9,z,marl[6],1)
   for(let k=0;k<sides;k++)rocks.idx.push(ring[k],ring[(k+1)%sides],cap)
  }
  last=ring
 }
 // Two linked cylinders follow the lean. Keep conservative clearances
 // around the landing and the open throat of the chamber.
 const radius=min(X,Z)
 block(x,z,radius*.9,y,y+(top-y)*.59)
 block(x+lean*.76,z+.08*Z,radius*.64,y+(top-y)*.53,top+3)
}
function clampTint(v){return marl[max(0,min(6,floor(v*7)))]}

function vault(rock){
 const rim=(a,x,d,l)=>{
  const side=cos(a),arch=sin(a),z=1176+side*(23.2+d+.91*cos(3*a))
  const drag=sin(5*a+.017*x)+.63*cos(11*a-.06*x)
  const y=153.4+arch*(25.9+d)+drag+.72*sin(7*a+l*.78)
  return [x+sin(4*a)*1.71,y,z]
 }
 const rows=[[4079,9.5,0x345864],[4081,5,0x325362],[4085,2.6,0x4b605e],
  [4089,0,0x514c46],[4093,1.6,0x755343],[4098,1.41,0xa06e50],
  [4102,.33,0xb98255],[4104,2.09,0xdeaf73],[4101,4.9,0xb47b4d],
  [4103,7.6,0xd6a36f],[4100,10.8,0xdeae7a],[4097,14.4,0x986749],
  [4097,17.9,0xe1ba84],[4094,20,0xeac997]]
 let prev
 for(let j=0;j<=rows.length;j++){
  const [x,d,c]=rows[min(j,rows.length-1)],row=[]
  for(let i=0;i<=48;i++){
   const a=PI*i/48,[u,v,w]=rim(a,x,d,j)
   const cap=j===rows.length
   row.push(rock.pt(cap?4094:u,cap?shell(4094,w)-.12:v,w,c,.94+.065*sin(i*.41)+.051*cos(i*1.38+j*.23)))
  }
  if(prev)rock.band(prev,row,false)
  prev=row
 }
 // The spring lines and a secondary fissure on either shoulder make the
 // arch read from the approach, not just when already inside the tunnel.
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const x=4094+4.65*i,z=1176+side*(34+4.75*i)
   spur(rock,x,z,57-7*i,13.5-i*.89,10+i*.39,12+i+7*side,207-5*i)
  }
 }
}
function vanes(cave,stone){
 const poles=batch(),sails=batch()
 for(const side of [-1,1]){
  const x=4108.4,z=1176+side*21.26,y=height(x,z)
  const D=side===1?21.8:17.9
  const base=[x,y-.5,z],cap=[x-.4,y+D,z+side*.44]
  poles.beam(base,cap,.263,0x5a4331,9,.116)
  poles.beam([x,y-.1,z+side*3.2],[x-.22,y+D*.66,z+side*.29],.18,0x96623e,7,.086)
  for(let i=0;i<4;i++){
   const v=.78+.065*i
   poles.beam([x-.4*v,y+D*v,z+side*.44*v],[x-.4*v,y+D*v+.32,z+side*.44*v],.2,0xc19654,8)
  }
  block(x,z,.42,y-.5,y+D)
  for(let k=0;k<2;k++){
   let prev
   for(let i=0;i<=20;i++){
    const u=i/20,L=(k?14.1:22.8),X=cap[0]+L*u,Y=cap[1]-.61-k*3.85-2.4*u+1.1*sin(PI*u)+u*sin(7*u)
    const Z=cap[2]+(side*1.5+.52*sin(u*9.6))*u
    const edge=u>.72?max(0,(1-u)/.28):1,w=(k?1.26:1.922)*edge
    const c=i<2||i===13?0xeabb6f:k?0xb85b30:0xc54828
    // Let each streamer roll toward the oncoming air. A flat vertical
    // ribbon used to disappear at a player's normal arrival altitude.
    const roll=side*step(.013,.31,u)*(.872+.336*sin(7*u+k))
    const r=[sails.pt(X,Y-w,Z-w*roll,c,.79),sails.pt(X,Y,Z+.263,c,1.16),sails.pt(X,Y+w,Z+w*roll,c,.98)]
    if(prev)sails.band(prev,r,false)
    prev=r
   }
  }
 }
 poles.attach(cave,stone,'岩拱旁的風向標',true)
 const sail=sails.attach(cave,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'兩面風旗')
 const pos=sail.geometry.attributes.position,rest=pos.array.slice()
 return t=>{
  for(let i=0;i<pos.count;i++){
   const j=i*3,x=rest[j],u=(x-4108)/22.8,a=1.06*x-4.1*t+.28*rest[j+1]
   pos.setY(i,rest[j+1]+u*(.75*sin(a)+.37*sin(1.17*t)))
   pos.setZ(i,rest[j+2]+u*(1.32*sin(a-.8)+.53*sin(2.28*a)))
  }
  pos.needsUpdate=true
 }
}

export function escarpment(cave,noise){
 const stone=naturalMaterial(noise,'stone'),rock=batch(),r=random(63817)
 vault(rock)
 // Group the ridges around watersheds. Leave the broad western descent
 // outside the advancing column and leave the aperture clear for the wings.
 let index=0
 for(const s of [-1,1]){
  // Keep a handful of residual teeth on the high terrace, outside the
  // widened gallery. Their feet and collision rise with the same ridge.
  for(let i=0;i<23;i++){
   const u=i/22,x=3820+283*u+8*r(),z=1176+s*(wellSpan(x,s)+18+16*r())
   const h=height(x,z)+7+8*r(),H=22+13*r(),X=10+9*r(),Z=9+7*r(),seed=index++
   if(i===3||i===4||i===12||i===18)spur(rock,x,z,H,X,Z,seed,h)
  }
  for(let i=0;i<11;i++){
   const x=4093+r()*23+i*3,z=1176+s*(60+12*sin(3*i)+i*5.26)
   if(hypot(x-4128,z-1141)<24)continue
   spur(rock,x,z,42+30*r(),10+11*r(),12+7*r(),index++,214+23*sin(i*.52+s)+12*r())
  }
 }
 rock.attach(cave,limestone(noise),'白砂峽口・侵蝕岩架',true)
 const cloth=vanes(cave,stone),spring=apron(cave,noise)
 return (p,t)=>{spring(p,t);if(hypot(p.x-4108,p.z-1176)<960)cloth(t)}
}

// The illuminated volume integrates a soft cone toward the far wall. A
// backface pass avoids a second glass cylinder when walking into the light.
export function shaftLight(cave,x,z,R,index){
 const floor=height(x,z)-8
 const m=new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{sun:{value:1},shade:{value:0}},
  vertexShader:`varying vec3 surface52;
   void main(){vec4 w=modelMatrix*vec4(position,1.);surface52=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 surface52;uniform float sun,shade;
   void main(){
    vec3 p=cameraPosition;
    vec3 ray=surface52-p;
    vec2 c=vec2(${x.toFixed(2)},${z.toFixed(2)});
    float r=${R.toFixed(2)};
    float t=clamp(dot(c-p.xz,ray.xz)/max(.001,dot(ray.xz,ray.xz)),0.,1.);
    vec3 q=p+t*ray;
    float h=clamp((q.y-${floor.toFixed(2)})/${(232-floor).toFixed(2)},0.,1.);
    float d=length(q.xz-c)/r;
    float w=1.-smoothstep(.18,1.23-.17*h,d);
    float rag=.80+.13*sin(q.x*1.7+q.z*.92)+.07*cos(q.x*3.2-q.z*.57);
    float depth=smoothstep(.0,${(R*2).toFixed(1)},length(ray));
    vec3 col=mix(vec3(.45,.7,1.),vec3(.98,.92,.71),sun);
    col=mix(col,vec3(.97,.62,.33),shade*.54);
    float glow=w*rag*(.014+.052*h)*depth*(.20+.80*sun);
    gl_FragColor=vec4(col,glow);
   }`})
 const column=new T.Mesh(new T.CylinderGeometry(R*1.02,R*1.26,232-floor,index?27:54),m)
 column.position.set(x,(232+floor)/2,z);column.name='天窗光束 '+(index+1);cave.add(column)
 return p=>{column.visible=p.y<232;m.uniforms.sun.value=daylight.heat;m.uniforms.shade.value=daylight.dusk}
}

// Each flow begins on a measured lip. Narrow streams bend with depth and
// accrete into low fans on the ground clear of the driving line.
export function sandfall(cave,noise,beds){
 const b=batch(),r=random(6352),uv=[],phase=[]
 for(const [i,[x,z,R]] of wells.entries()){
  for(let j=0;j<(i?3:7);j++){
   const a=i?j*2.24+i*.61:j<4?.55+j*.61:3.83+(j-4)*.86
   if(abs(sin(a))<.32||!i&&abs(sin(a))<.38)continue
   const X=x+R*cos(a),Z=z+R*sin(a)
   const width=i?.88+1.51*r():1.55+2.16*r()
   const run=i?.87:2.23,cx=X-cos(a)*run,cz=Z-sin(a)*run
   const base=height(cx,cz)-2.4
   const seed=(i*.321+j*.479)%1
   let last
   for(let k=0;k<=18;k++){
    const u=k/18,flight=Math.sqrt(u)
    // Match the scalloped mouth of each shaft. The tight stream fans
    // out and bends under the crosswind, landing on its original scree.
    const w=width*(.56+flight*.68+.94*u*u)
    const drift=run*flight+sin(PI*u)*(.26+.33*sin(5*u+a))
    const gust=sin(PI*u)*width*(.26*cos(6*seed)+.19*sin(u*9+a))
    const row=[]
    for(let n=-2;n<=2;n++){
     const edge=n*.5,angle=a+width*.56*edge/R,offset=R*.007*sin(10*angle)
     const lipX=x+(R+offset)*cos(angle),lipZ=z+(R+offset)*sin(angle)
     const h=shell(lipX,lipZ)*(1-u)+base*u
     const dx=(w-width*.56)*edge+gust
     const dz=drift+width*flight*(.19*edge*edge+.14*edge*sin(4.6*u+a))
     const id=b.pt(lipX-cos(a)*dz-sin(a)*dx,h,lipZ-sin(a)*dz+cos(a)*dx,0xffffff)
     row.push(id)
     uv.push(n*.25+.5,u);phase.push(seed)
    }
    if(last)b.band(last,row,false)
    last=row
   }
   if(abs(cz-1176)>15)beds.push([cx,cz,width*1.74,.89,width*1.42,a,0xead7a3])
  }
 }
 const g=b.geometry()
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('origin114',new T.Float32BufferAttribute(phase,1))
 const m=new T.ShaderMaterial({uniforms:{noise:{value:noise},elapsed:{value:0},strength:{value:1}},
  transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  vertexShader:`varying vec3 f52;attribute float origin114;void main(){f52=vec3(uv,origin114);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 f52;uniform sampler2D noise;uniform float elapsed,strength;
    void main(){
     float drop=f52.y;
     float travel=sqrt(drop+.012)*.149-.024*elapsed;
     float wind=texture2D(noise,vec2(.043*drop-.004*elapsed,f52.z)).r-.5;
     float across=f52.x-.5+.14*wind*smoothstep(0.,.21,drop);
     float flow=texture2D(noise,vec2(across*.042+f52.z,travel*.42)).r;
     float grain=texture2D(noise,vec2(across*.196+f52.z,travel)).r;
     float stream=1.-smoothstep(.04,.36-.18*drop,abs(across));
     float mist=(1.-smoothstep(.12,.48,abs(across)))*smoothstep(.12,.91,drop);
     float clump=smoothstep(.24,.74,flow*.62+grain*.38);
     float a=(stream*(.10+.79*clump)+mist*(.05+.22*flow))*(1.-smoothstep(.95,1.,drop));
     vec3 color=mix(vec3(.32,.46,.55),vec3(1.,.82,.57),strength*(1.-.51*drop));
     gl_FragColor=vec4(color*(.88+.29*grain),a);
    }`})
 const mesh=new T.Mesh(g,m);mesh.name='風口落砂與扇形積砂';cave.add(mesh)
 return (p,t)=>{mesh.visible=hypot(p.x-3960,p.z-1176)<515&&p.y<292
  m.uniforms.elapsed.value=t;m.uniforms.strength.value=.18+.82*daylight.heat}
}
