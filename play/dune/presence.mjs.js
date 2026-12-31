import * as T from '../vendor/three.module.min.js'
import {daylight} from '../almanac.mjs.js'
import {keeperCollision} from './keeper52-contact.mjs.js'
import {height} from '../atlas.mjs.js'
import {sin,cos,max,min} from '../sculpt.mjs.js'
import {charts47} from '../art/weathering.mjs.js'
const {floor,hypot}=Math,tau52=Math.PI*2
export function shellFinish(material,local=false){
 const key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'-ceramic47-'+local
 material.onBeforeCompile=s=>{
  s.uniforms.veins47={value:charts47().lime}
  s.vertexShader='varying vec3 shellPoint;varying float sample47;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   shellPoint=position*${local?'1.0':'vec3(4.79,4.72,11.98)'};
   sample47=0.;
   #ifdef USE_INSTANCING_COLOR
    sample47=instanceColor.r*7.13;
   #endif`)
  s.fragmentShader='varying vec3 shellPoint;varying float sample47;uniform sampler2D veins47;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec2 u47=vec2(shellPoint.z+shellPoint.x*.28,shellPoint.y+shellPoint.x*.66);
   vec4 a47=texture2D(veins47,u47*vec2(.37,.164)+sample47);
   vec4 b47=texture2D(veins47,u47*vec2(.89,.371));
   float crease47=sin(u47.x*47.+b47.b*3.+sin(u47.y*4.)*.71);
   float ridge47=smoothstep(.64,.93,crease47);
   float mottled47=.71*a47.b+.17*b47.a+.12*b47.b;
   float bruised47=smoothstep(.58,.86,mottled47);
   float scuff47=smoothstep(.62,.82,a47.a+.21*b47.b-.14);
   diffuseColor.rgb*=vec3(.72,.94,1.07)*(.54+.79*mottled47+.079*ridge47);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.96,1.28,.75),bruised47*.83);
   diffuseColor.rgb+=vec3(.058,.048,.026)*scuff47;
   normal=normalize(normal+vec3(.22*(a47.xy-.5)+.13*(b47.xy-.5),.0));
   roughnessFactor=clamp(.43+.33*a47.b-.14*ridge47,.29,.86);`)
 }
 return material
}
// Geometry is sampled on the terrain instead of tilting flat shadow discs.
// Two dark pressure bands and tread marks remain fixed as a column advances.
export function impressions(root,path){
 const stride=3,cap=180000
 const pos=new Float32Array(cap*stride),col=new Float32Array(cap*4)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage))
 g.setAttribute('color',new T.BufferAttribute(col,4).setUsage(T.DynamicDrawUsage))
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.94,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1})
 const m=new T.Mesh(g,mat);m.renderOrder=1;m.name='承重陰影、壓砂與足跡';m.frustumCulled=false;root.add(m)
 const moving=[]
 let used=0,lightX=0,lightZ=0,contrast=1
 function vertex(a){
  const [x,z,fade]=a
  const i=used++,n=i*3,c=i*4
  pos[n]=x;pos[n+1]=(a[3]??=height(x,z)+.036);pos[n+2]=z
  col[c]=.062;col[c+1]=.032;col[c+2]=.022;col[c+3]=fade*contrast
 }
 function tri(a,b,c){vertex(a);vertex(b);vertex(c)}
 return {
  begin(){
   used=0;moving.length=0
   const {sun,heat,dusk,rain,night}=daylight
   const h=.195/max(.237,sun.y)
   lightX=-sun.x*h;lightZ=-sun.z*h
   contrast=.61+.39*heat-.202*rain+.084*dusk
   // Ink values are linear, so the same standing shadow dims with the sky.
   mat.color.setRGB(1-.78*night,1-.7*night,1-.52*night)
  },
  add(row,k,j,a,d){
   const {x,z,len:L,yaw}=a
   if(d<99)moving.push({x,y:height(x,z),z,yaw,L})
   if(used>cap-1900)return
   const dx=sin(yaw),dz=cos(yaw),point=(h,w,f)=>[x+L*(dx*h+dz*w),z+L*(dz*h-dx*w),f]
   // Grounded ellipsoidal penumbra, offset by the current sun. An
   // inner row preserves contact when more than half the shadow falls
   // outside the animal. The high noon solution and low sun share a rim.
   if(d<1260){
    const n=d<240?13:d<470?8:6,u=lightX*dx+lightZ*dz,v=lightX*dz-lightZ*dx
    const centre=point(.055+u*.86,v*.86,.542)
    const ring=(i,r,f)=>{
     const a=i*tau52/n,ca=cos(a),sa=sin(a)
     const normal=max(-1,min(1,1.38*(ca*u+sa*v)))
     const reach=.74+.33*normal
     return point(.047+r*.598*ca+u*reach,.002+r*.355*sa+v*reach,f)
    }
    let last=ring(0,1,0),ink=ring(0,.58,.419)
    for(let i=1;i<=n;i++){
     const mid=ring(i,.58,.419),rim=ring(i,1,0)
     tri(centre,ink,mid);tri(ink,last,rim);tri(ink,rim,mid)
     last=rim;ink=mid
    }
   }
   // The fine foot grid ends at 179m. Keep a low, shell-centred
   // contact shadow under the sun-offset penumbra through the next
   // levels. Cross-fade between pressure marks; reuse the same draw.
   if(d>151&&d<752){
    const strength=min(1,(d-151)/28,(752-d)/176)
    const anchor=point(.045,0,.79*strength)
    // Six points around the actual heading, pressed just above the sand.
    const reach=.548,half=.197,wing=.316
    const a=point(reach,0,0),b=point(.312,wing,0),c=point(-half,wing,0)
    const e=point(-.456,0,0),f=point(-half,-wing,0),g=point(.312,-wing,0)
    tri(anchor,a,b);tri(anchor,b,c);tri(anchor,c,e)
    tri(anchor,e,f);tri(anchor,f,g);tri(anchor,g,a)
   }
   if(d<179){
    for(let i=0;i<6;i++){
     const h=i/6-.43,l=h+1/6
     const v=(t,k)=>{
      const w=Math.max(0,1-((t-.07)/.53)**2)**.46
      const mix=min(1,(179-d)/28)
      return point(t,k*w*.095,mix*(k===0?.72*w:w*(1-Math.abs(k)/3)**.71*.68))
     }
     for(let q=-3;q<3;q++){
      const A=v(h,q),B=v(l,q),C=v(l,q+1),D=v(h,q+1)
      tri(A,B,C);tri(A,C,D)
     }
    }
   }
   if(d>216)return
   const period=L*.089
   for(let q=0;q<17;q++){
    const X=(floor((x+L*.266)/period)+q)*period
    const {z:Z,yaw:A}=path(row,k,j,X)
    const u=sin(A),v=cos(A),strength=(1-q/17)*.47*min(1,(216-d)*.037)
    for(const side of [-1,1]){
     const offset=(.145+.007*sin(q+3.8*k))*L*side
     const P=(w,h)=>[X+v*(offset+w)+u*h,Z-u*(offset+w)+v*h,strength]
     const a=P(-.29,-.64),b=P(.1,-.53),c=P(.27,.36),e=P(-.09,.52)
     tri(a,b,c);tri(a,c,e)
    }
   }
  },
  finish(){
   const p=g.attributes.position,c=g.attributes.color
   p.clearUpdateRanges();p.addUpdateRange(0,used*3);c.clearUpdateRanges();c.addUpdateRange(0,used*4)
   p.needsUpdate=c.needsUpdate=true;g.setDrawRange(0,used);m.visible=used>0
  },
  moving
 }
}
let nearest=[]
export function insectBounds(pack){nearest=pack}
export function insectContact(x,y,z,r=0,h=1.77){
 if(keeperCollision(x,y,z,r,h))return true
 if(r>4.12)return false
 for(const a of nearest){
  if(y+h<a.y-.56||y>a.y+.398*a.L)continue
  const U=x-a.x,V=z-a.z,c=cos(a.yaw),s=sin(a.yaw)
  if((U*c-V*s)**2/(a.L*.231+r)**2+(U*s+V*c-.054*a.L)**2/(.444*a.L+r)**2<1)return true
 }
 return false
}
