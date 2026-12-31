// Conservatory details. All coordinates are local to the deep court.
// New growth is rooted in the existing basalt. The clear centre line,
// glass ribs, pier radii, rose aperture and navigation stay unchanged.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,PI,sin,cos,max,abs} from '../sculpt.mjs.js'
import {immersed} from '../art/reef.mjs.js'
import {daylight} from '../almanac.mjs.js'

// Sections measured on the existing Granite meshes, on the entrance
// face first, then along the inside bank. Columns are not duplicated.
// [x, elevation, z, outwards azimuth, breadth, growth form]
export const abutments52=[
 [-13.5,-51.5,-3.51,-1.58,2.46,0],[-12.8,-53.4,-3.98,-1.3,1.44,2],
 [-14.4,-55.2,-3.52,-1.63,2.87,1],[-12.8,-56.1,-3.66,-1.11,1.17,2],
 [-13.5,-60.5,-4.18,-1.47,2.71,0],[-10.61,-53.1,2.74,.07,1.47,2],
 [15.4,-51.21,-4.19,-1.37,3.08,1],[12.1,-53.6,-3.1,-1.82,1.93,0],
 [15.9,-55.7,-4.74,-1.58,1.57,2],[12.3,-56.9,-3.14,-1.63,2.05,1],
 [12.7,-58.1,-2.96,-1.84,1.48,2],[14.8,-62.4,-5.22,-1.51,2.19,0],
 [-13.89,-52.15,9.5,.19,2.03,0],[-13.63,-58.2,11.8,-.24,2.66,1],
 [12.92,-54.45,3.68,3.33,1.94,2],[13.43,-52.18,8.77,3.04,1.83,1],
 [-12.08,-57.6,17.33,.13,1.68,1],[-12.14,-54.7,22.2,-.31,1.65,2],
 [12.3,-52.6,21.3,3.01,1.62,2],[12.64,-55.7,24.8,3.18,1.82,0],
 [-14.16,-54.9,32.6,-.22,2.15,1],[13.97,-55.1,36.74,3.13,2.45,1],
 [-12.47,-56.33,40.73,.17,2.33,0],[14.38,-55.43,39.4,3.31,2.95,0]
]
function wallGarden(root){
 const r=random(445218),forms=batch(),lobe=batch()
 const sun=[0xf18e79,0xa878b8,0xdb636e,0xe29870,0xe780ad,0xb47592]
 const skel=[0xbf8578,0x8c74a1,0x927850,0x6f9995,0xa57788]
 const herb=[0x52aa7c,0x26695c,0x329175,0x619f73]
 const choose=list=>list[Math.floor(r()*list.length)]
 for(const [x,y,z,a,w,kind] of abutments52){
  const C=cos(a),S=sin(a),p=(u,v,t)=>[x+C*t-S*u,y+v,z+S*t+C*u]
  // A shallow, folded dish. Form the undercut, the living edge and
  // the cupped top from common rings, with pale new growth on the rim.
  const colour=choose(skel),H=w*(.77+.35*r())
  let lower
  for(const [d,h,tint] of [[.13,-.34,.21],[.74,-.061,.59],[.95,0,.84],[1,.061,1.51],[.97,.084,1.09],[.57,.011,.9],[.001,-.033,.58]]){
   const rim=[]
   for(let k=0;k<22;k++){
    const q=k*tau/22
    const spread=1+.094*sin(3*q+x)+.068*cos(5*q+y)+.051*sin(9*q)
    const wave=.062*sin(q*4+z)+.042*sin(6*q+y)
    const pos=p(w*d*spread*cos(q),w*(h+wave*d+.081*d*d),w*(.208+.477*d*spread*sin(q)))
    rim.push(forms.pt(...pos,d===1?0xf2c9a3:colour,tint*(.82+.24*sin(3*q+.3*y)*d+.16*d*cos(8*q))))
   }
   if(lower)forms.band(lower,rim)
   lower=rim
  }
  function fan(u,v,depth,size,A){
   const tint=choose(sun)
   const point=(s,t)=>p(u+size*s,v+size*t,depth+size*(.14*sin(s*3)+.071*cos(t*3.2)))
   function fork(s,t,angle,L,k){
    const bx=s+L*sin(angle),by=t+L*cos(angle)
    const t0=point(s,t),t1=point(bx,by)
    lobe.beam(t0,t1,size*(.0145+.008*k),tint,5,size*(.008+.009*k),false)
    if(k===0){
     if(r()>.31)lobe.beam(t1,point(bx+.014*sin(angle),by+.04),size*.0167,0xffd2a4,4,.009*size)
     return
    }
    fork(bx,by,.7*angle-.11-.49*r(),L*(.61+.16*r()),k-1)
    fork(bx,by,.81*angle+.18+.39*r(),L*(.58+.24*r()),k-1)
   }
   for(let j=0;j<5;j++)fork(0,-.08,A+(j-2)*.487,.31+.11*r(),2)
  }
  function blade(off,d,base){
   const tint=choose(herb),wave=r()*tau,scale=(.71+r()*.79)*base
   let last
   for(let i=0;i<=11;i++){
    const q=i/11,dj=scale*.095*Math.pow(max(0,sin(PI*q)),.62)
    const span=max(.001,dj)
    const u=off+scale*(.132*sin(wave+q*7)-.132*sin(wave)+q*.1)
    const v=scale*q-.11,t=d+scale*q*(.11+.08*cos(wave+q*6))
    const row=[-1,0,1].map(k=>lobe.pt(...p(u+span*k,v-.12*span*k,t+span*(k?.37*sin(q*6+wave):.52)),tint,(k?.59:.79)+.56*q))
    if(last)lobe.band(last,row,false)
    last=row
   }
  }
  if(kind!==2)fan(-.18*w,.062*w,.311*w,H,.14)
  if(kind===1)fan(.38*w,.063*w,.16*w,.61*H,-.21)
  if(kind===0)for(let k=0;k<4;k++)blade(.04*w+k*.17*w,.207*w,H)
  if(kind===2)for(let k=0;k<5;k++)blade((k-2)*.19*w,.23*w,H*1.54)
 }
 const make=(b,name,mode)=>{
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const mesh=b.attach(root,immersed(mat,mode),name)
  mesh.receiveShadow=false
  return mesh
 }
 return [make(forms,'花房・礁檐','shell'),make(lobe,'花房・珊瑚扇與海帶','frond')]
}

// Each bronze pier tapers to the same radius as its structural core.
// The inlay now follows the taper instead of hovering beside the pier.
export function pier52(metal,light,x,y,z,k){
 const radius=v=>.53+.04333*(y-v)
 const centre=Math.sign(x)*-PI*.5
 const at=(v,a,off)=>[x+(radius(v)+off)*sin(centre+a),v,z+(radius(v)+off)*cos(centre+a)]
 for(const [h,w,d,colour] of [[-2.49,.18,.104,0xaf6b37],[-2.31,.13,.127,0xf3bb72],[-8.44,.22,.061,0xa26542],[-8.2,.11,.073,0xc48c57]]){
  const v=y+h
  metal.beam([x,v,z],[x,v+w,z],radius(v)+d,colour,12,radius(v+w)+d,false)
 }
 for(const a of [-.81,0,.81]){
  const y0=y-8.18,y1=y-2.43
  metal.beam(at(y0,a,.007),at(y1,a,.017),.057,0xbd7c45,6,.045,false)
  if(k%2===0)light.beam(at(y0+.52,a,.055),at(y1-.63,a,.057),.019,0x65b5aa,5,.013,false)
 }
 if(k%2!==0){
  const v=y-2.94
  metal.beam([x,v-.31,z],[x,v+.18,z],.89,0x87553a,9,.72,false)
  light.ell(...at(v,0,.154),.199,.295,.175,0xffbe69,8,5)
 }
}

// Fixed bronze ribs hold bowed panels of coloured glass. Their joints,
// a recessed iris and the projecting lantern provide the parallax that
// a single planar star lacked, even with a straight approach.
export function rose52(metal,glass,light,arc){
 const polar=(a,r,z)=>[r*sin(a),-42+r*cos(a),z]
 const ring=(r,z,w,c,n=56)=>arc(metal,q=>polar(tau*q,r,z),n,w,c)
 ring(1.87,65.76,.255,0xd49b53,28)
 ring(3.31,66.88,.16,0xf5be79,38)
 ring(11.97,67.75,.32,0xefad56)
 ring(12.68,67.29,.19,0x944639)
 ring(13.22,67.81,.33,0xb57543)
 for(let i=0;i<16;i++){
  const a=tau*i/16,odd=i%2!==0
  const v=(q,s)=>{
   const edge=Math.pow(max(0,sin(PI*q)),.74)
   const r=1.73+(10.23-(odd?.14:1.19))*q
   return polar(a+s*(.171*edge+.006),r,65.95+1.83*q-(odd?2.13:1.55)*edge+.89*s*s*edge)
  }
  let prior
  for(let j=0;j<=12;j++){
   const q=j/12,next=[]
   for(const k of [-1,-.65,0,.65,1]){
    const tone=abs(k)<.32?(odd?0xffdc87:0xffb572):(odd?0x43a7a6:0x6cc9db)
    next.push(glass.pt(...v(q,k),tone,1.14-.27*q-.13*abs(k)))
   }
   if(prior)glass.band(prior,next,false)
   prior=next
  }
  for(const s of [-1,1])arc(metal,q=>v(q,s),12,.128,odd?0xf6d59a:0xcc8442)
  arc(light,q=>v(.031+.941*q,0),12,.048,odd?0xffb36c:0xc1e7cf)
  const cap=v(1,0)
  metal.beam(cap,polar(a,12.45,67.7),.159,0xd5ab77,7,.18)
  for(const s of [-1,1])metal.beam(polar(a,12.06,67.79),polar(a+s*.194,13.27,67.79),.129,0x8c492f,7,.091)
  metal.ell(...cap,.39,.39,.37,0xd68843,8,5)
  light.ell(...polar(a,odd?11.79:10.73,67.41),.216,.216,.166,odd?0xffdf9a:0xb0ffec,7,4)
  metal.beam(polar(a,1.83,65.71),polar(a,3.31,66.83),.14,0xb97337,6,.119,false)
  light.ell(...polar(a,2.49,66.11),.142,.142,.14,0xffb568,6,3)
 }
 metal.ell(0,-42,67.53,2.63,2.63,1.88,0x9d532b,26,11)
 light.ell(0,-42,65.97,1.71,1.71,1.31,0xffda85,21,11)
}
// Compute the shortest distance from the actual camera ray to each
// light shaft in its own frame. The section has no opaque faces.
function lightWells(root,clock,call){
 const sun={value:1}
 const shaft=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
  uniforms:{beat:call,sunPower:sun,secs:clock},
  vertexShader:`
   varying vec3 eye52;
   varying vec3 end52;
   varying float depth52;
   varying float origin52;
   void main(){
    mat4 frame52=modelViewMatrix*instanceMatrix;
    mat3 axis52=mat3(frame52);
    vec3 o52=-frame52[3].xyz;
    eye52=(o52*axis52)/vec3(dot(axis52[0],axis52[0]),dot(axis52[1],axis52[1]),dot(axis52[2],axis52[2]));
    end52=position;
    vec4 v52=frame52*vec4(position,1.);
    depth52=-v52.z;
    origin52=instanceMatrix[3].z;
    gl_Position=projectionMatrix*v52;
   }`,
  fragmentShader:`
   uniform float secs;
   uniform float beat;
   uniform float sunPower;
   varying vec3 eye52;
   varying vec3 end52;
   varying float depth52;
   varying float origin52;
   void main(){
    vec3 d52=end52-eye52;
    float k52=clamp(-dot(d52.xz,eye52.xz)/max(.00001,dot(d52.xz,d52.xz)),0.,1.);
    vec3 p52=eye52+k52*d52;
    float z52=depth52*k52;
    float h52=.5*p52.y+.5;
    float radius52=length(p52.xz);
    float length52=smoothstep(.014,.51,h52)*(1.-smoothstep(.81,1.,h52));
    float fog52=smoothstep(1.1,12.,z52)*(1.-smoothstep(53.,112.,z52));
    float f52=origin52+sin(secs*.48+origin52)*1.61;
    float band52=sin(p52.x*21.5+p52.z*7.+f52)*.19+.69+.1*sin(p52.z*42.8-p52.x*8.9+f52+.39*secs);
    float fall52=1.-smoothstep(.016,.918-h52*.19,radius52);
    float power52=(.113*sunPower+beat*.026)*fog52*length52*fall52*band52;
    gl_FragColor=vec4(.44,.857,.956,power52);
   }`
 })
 const shafts=[[10,4,4.3],[-6,6,5.3],[.8,19,2.8],[-9,21,3.21],[6,31,4.2],[-3,39,2.9],[6.7,49,4.81],[-5,56,3.38]]
 const mesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,2,12,1),shaft,shafts.length)
 const node=new T.Object3D()
 for(const [i,[x,z,w]] of shafts.entries()){
  node.position.set(x,-43.2,z)
  node.rotation.set(.108,.041*sin(z),-.336,'YXZ')
  node.scale.set(w,22,w*.76);node.updateMatrix()
  mesh.setMatrixAt(i,node.matrix)
 }
 mesh.computeBoundingSphere();mesh.name='花房・天窗光柱'
 root.add(mesh)
 return ()=>sun.value=.135+.865*daylight.heat
}
export function recesses52(root,clock,call){
 const lod=new T.LOD(),near=new T.Group()
 lod.name='花房・近岸共生'
 lod.addLevel(near,0);lod.addLevel(new T.Group(),131,.12)
 root.add(lod)
 wallGarden(near)
 return lightWells(near,clock,call)
}

