// Sand thrown from the contact line and carried east. A wake is curved in
// 3D along its recent path, so an overhead view still shows wisps rather
// than a screen-facing circle. The low skirt remains on the actual feet.
import * as T from '../vendor/three.module.min.js'
import {random,cos,sin,min,max} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {floor}=Math
export function slipstream(parent,limit){
 const g=new T.BufferGeometry(),Nu=5,points=Nu*4,idx=[],r=random(182617),noise=new Uint8Array(256*256)
 for(let i=0;i<noise.length;i++)noise[i]=floor(255*r())
 const texture=new T.DataTexture(noise,256,256,T.RedFormat)
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.generateMipmaps=true;texture.needsUpdate=true
 const pts=new T.BufferAttribute(new Float32Array(limit*points*3),3)
 const drift=new T.BufferAttribute(new Float32Array(limit*points*4),4)
 for(let k=0;k<limit;k++)for(let j=0;j<Nu-1;j++)for(let s=0;s<3;s++){
  const a=k*points+4*j+s
  idx.push(a,a+1,a+4,a+1,a+5,a+4)
 }
 g.setIndex(idx);g.setAttribute('position',pts.setUsage(T.DynamicDrawUsage));g.setAttribute('drift',drift.setUsage(T.DynamicDrawUsage))
 const uniforms={time52:{value:0},tone52:{value:new T.Color()},sand52:{value:texture}}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,uniforms,
  vertexShader:`attribute vec4 drift;
   varying vec4 ribbon;
   varying vec3 World;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    ribbon=drift;
    ribbon.w*=smoothstep(6.,31.,-p.z)*(1.-smoothstep(850.,1430.,-p.z));
    World=position;
   }`,
  fragmentShader:`uniform sampler2D sand52;
   uniform float time52;uniform vec3 tone52;
   varying vec4 ribbon;varying vec3 World;
   float f(vec2 p){return texture2D(sand52,p).r;}
   void main(){
    vec2 uv=World.xz*.00071+World.y*vec2(.0006,.00094)+vec2(-.0022,.00048)*time52;
    float broad=f(uv);
    vec2 swirl=uv*3.21+broad*.0026+vec2(time52*.0013,ribbon.z);
    float grit=f(swirl*4.35);
    float dust=.38*broad+.35*f(swirl)+.176*grit+.094*f(uv*49.);
    float crosswind=abs(ribbon.y+.32*(broad-.5));
    float band=1.-smoothstep(.21,.83+.15*grit,crosswind);
    float a=ribbon.w*band*(1.-smoothstep(.25,1.,ribbon.x))*smoothstep(0.,.27,ribbon.x);
    a*=.081+.64*smoothstep(.196,.81,dust);
    gl_FragColor=vec4(tone52*(.79+.38*grit),a);
   }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.name='風吹沙・起伏的尾跡';mesh.renderOrder=3;parent.add(mesh)
 let n=0,time=0
 return {
  begin(t){
   n=0;time=t;uniforms.time52.value=t
   uniforms.tone52.value.setRGB(.12+.81*daylight.heat,.122+.626*daylight.heat-.12*daylight.dusk,.14+.379*daylight.heat-.064*daylight.dusk)
  },
  add(a,d,move,seed,driftage,calm){
   if(d>1400)return
   const suspended=driftage*(1-calm)*(.37+.36*cos(time*.31-seed))
   const suspendedMove=min(1.18,move*1.19+suspended)
   if(suspendedMove<.042)return
   const {x,z,len:L,yaw}=a,dx=-sin(yaw),dz=-cos(yaw)
   const plume=sin(3*seed+.66*time+.071*z)
   const speed=(.735+.33*plume)*(.92+.18*daylight.wind)
   const puff=(.81+.31*plume)*suspendedMove*(1-.81*daylight.rain)
   for(let j=0;j<Nu;j++){
    const t=j/(Nu-1),reach=L*(.27+t*1.51*speed),side=L*t*(.09+.153*cos(seed+t*2.9+.49*time))
    const u=x+dx*reach+dz*side,v=z+dz*reach-dx*side
    const H=height(u,v),radius=L*(.184+.638*t)
    for(let i=0;i<4;i++){
     const e=(i-1.5)/1.5,B=(1-e*e)*L*(.076+.32*t)
     const Y=H+B*(.821+.276*sin(seed+t*3.71+.54*time))
     pts.setXYZ(n,u+e*radius*dz,Y+.49+min(1,L*.04)*t,v-e*radius*dx)
     drift.setXYZW(n,t,e,seed,puff);n++
    }
   }
  },
  end(){
   for(const b of [pts,drift]){b.clearUpdateRanges();b.addUpdateRange(0,n*b.itemSize);b.needsUpdate=true}
   mesh.visible=n!==0;g.setDrawRange(0,n/points*18*(Nu-1))
  }
 }
}
