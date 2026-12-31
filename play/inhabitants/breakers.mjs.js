import * as T from '../vendor/three.module.min.js'
import {tide} from '../echo-sea.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {sin,cos,hypot,min,max,clamp01} from '../sculpt.mjs.js'
const ease=k=>{const a=clamp01(k);return a*a*(3-2*a)}
const bump=(v,w)=>Math.exp(-v*v/(w*w))
const deep=new T.Color(0x126376),lagoon=new T.Color(0x1eb6a7),wash=new T.Color(0x79dac9)
const white=new T.Color(0xe3fff6),iris=new T.Color(0x134557)
// The lip actually doubles back under itself. The lower tongue then
// spreads along the surface, independent of the tilting upper sheet.
const profile=[
 [-24,0,0],[-19,.51,3.8],[-14,1.48,4.23],[-8,2.04,4.76],[-3,3.61,5.3],
 [1.1,5.71,5.76],[5.76,7.52,5.35],[8.81,8.22,4.83],[11.96,7.91,4.16],
 [14.38,6.31,3.44],[14.56,4.57,2.66],[13.76,3.66,1.84],[13.13,4.69,1.71],
 [11.83,5.63,2.24],[10.21,5.12,2.83],[9.53,3.74,3.4],[10.84,1.78,4.41],
 [15.39,.926,4.67],[21.76,0,0]
]
function section(u){
 const k=min(17,Math.floor(u)),t=u-k
 const q=n=>profile[min(18,max(0,n+k))]
 return q(0).map((b,j)=>{
  const a=q(-1)[j],c=q(1)[j],d=q(2)[j]
  return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d)))
 })
}
// Each swell is one open-bottomed sheet, including its forked wake,
// folds and glints. All vertices descend back into the surrounding sea.
// There is no solid actor, steering force, trigger volume or damage.
function crest(group,index){
 const left=index===1,lo=left?54:72,hi=left?26:34
 const sections=Array.from({length:lo+1},(_,i)=>section(18*i/lo))
 const g=new T.BufferGeometry(),n=(lo+1)*(hi+1),faces=[]
 const attr=()=>new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 const P=attr(),C=attr(),salt=new T.BufferAttribute(new Float32Array(n*2),2)
 g.setAttribute('uv',salt)
 for(let i=0;i<=lo;i++)for(let j=0;j<=hi;j++)salt.setXY(i*(hi+1)+j,i*18/lo,j*2/hi-1)
 g.setAttribute('position',P);g.setAttribute('color',C)
 for(let i=0;i<lo;i++)for(let j=0;j<hi;j++){
  const a=i*(hi+1)+j,b=a+hi+1
  faces.push(a,a+1,b,b,a+1,b+1)
 }
 g.setIndex(faces)
 const clock={value:0}
 const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x426460,shininess:54,
  emissive:0x073239,emissiveIntensity:.19,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'spillingCrest52'
 m.onBeforeCompile=s=>{
  s.uniforms.spill52=clock
  s.vertexShader='varying vec2 curl52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n curl52=uv;')
  s.fragmentShader='varying vec2 curl52;uniform float spill52;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 c52=curl52;
   float wake52=sin(c52.y*7.7-spill52*.81)*.132+.12*sin(c52.y*23.+c52.x*6.-spill52*2.9);
   vec2 s52=c52+vec2(wake52,.011*sin(c52.x*9.+spill52*2.3));
   vec2 k52=s52*vec2(6.73,28.)-vec2(spill52*4.,0.);
   float seam52=sin(k52.x+.82*sin(1.37*k52.y))+.83*sin(k52.y+.57*sin(k52.x));
   float cells52=sin(2.54*k52.y-k52.x*1.98)+.71*cos(3.1*k52.x+1.43*k52.y);
   float haze52=smoothstep(.46,.99,abs(c52.y))*(1.-smoothstep(.45,.99,abs(c52.y)));
   float rim52=smoothstep(7.45,9.2,s52.x)*(1.-smoothstep(11.9,13.2,s52.x));
   float glaze52=pow(abs(sin(s52.y*12.1+1.48*sin(s52.x*.97-spill52*1.47))),11.);
   float f52=clamp(.2*glaze52+.34*rim52+.08*cells52+.077*seam52,0.,1.);
   f52+=smoothstep(.11,.42,rim52+.38*haze52)*smoothstep(.2,1.33,cells52+.52*seam52)*.54;
   f52+=smoothstep(15.,17.8,c52.x)*smoothstep(-.41,1.26,seam52)*.72;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.972,.946),clamp(f52,0.,.87));
   diffuseColor.rgb*=.962+.06*seam52+.031*cells52;`)
 }
 const body=new T.Mesh(g,m),col=new T.Color()
 body.name='橫湧・浪脊';body.frustumCulled=false;group.add(body)
 const drops=new T.BufferGeometry(),D=new T.BufferAttribute(new Float32Array(314*3),3).setUsage(T.DynamicDrawUsage)
 drops.setAttribute('position',D)
 const spume=new T.Points(drops,new T.PointsMaterial({color:0xf4fffb,size:.195,transparent:true,opacity:.81,depthWrite:false}))
 // The glass is sometimes near enough to resolve individual droplets.
 // Blur the meniscus and leave a small, off-centre highlight.
 spume.material.customProgramCacheKey=()=>'seaMist52'
 spume.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 bead52=gl_PointCoord-.5;
    bead52.x*=1.17;
    float edge52=dot(bead52,bead52);
    float drop52=(1.-smoothstep(.074,.248,edge52))*.71;
    drop52+=.28*(1.-smoothstep(.002,.034,dot(bead52+vec2(.075,.116),bead52+vec2(.075,.116))));
    diffuseColor.a*=drop52;`)
 }
 spume.frustumCulled=false;spume.name='碎浪';body.add(spume)
 function sheet(i,v,t,h,target,a,colour){
  const [X,Y,Z]=sections[i],u=i*18/lo,w=Math.abs(v)
  const wave=sin(1.62*t-.58*u+.36*v),strip=cos(1.31*t+2.13*v+u*.21)
  const fan=bump(u-1.47,.95),blade=bump(u-4.11,1.03)
  const lip=ease((u-5.21)/3)*ease((16.21-u)/3)
  const crest=ease((u-4.8)/2.3)*ease((14.7-u)/3.4)
  const beat=sin(t*2.55+u*.63-3.21*v),diving=.44+.56*cos(t*1.73+v*2.3)
  const ripple=.19*sin(17*v+u*2.3-2.3*t)+.118*sin(29*v-3.16*u+2.47*t)
  const flap=bump(w-.694,.27)
  const tip=fan*flap*(3.69+1.71*sin(t*2.14+v*1.46))
  const fin=blade*flap*(1.84+.97*strip)
  const side=w*w
  const back=(1-side)*(1-.22*side)
  const drawBack=(5.41+4.71*lip+4.21*blade+3.97*fan)*side
  const roll=1.03*beat*lip+.74*wave*crest
  const x=X+roll-drawBack+2.29*strip*fan
  const y=(Y*(.94+.122*wave)*back+tip+fin+.47*strip*back+lip*(.874*diving+.48*ripple)
         +ripple*(.21+.56*back)-.91*lip*side)*h
  const z=v*(Z+fan*6.33+blade*(4.8+1.67*beat))+.86*wave+fan*3.1*strip+crest*.87*strip
  target.setXYZ(a,x,y-.43,z)
  if(!colour)return
  // Paired eddies on the shoulders and the arc of the back momentarily
  // coincide. They disperse into the broken lip on the next surge.
  const eye=bump(u-6.71,.61)*bump(w-.574,.143)
  const core=bump(u-6.85,.248)*bump(w-.575,.083)
  const backwash=bump(u-7.6,.89)*bump(v+.068*strip,.34)
  const foam=.14*tip+.24*fin+lip*.46*ease((u-6.71)*.53)+.86*backwash
  col.copy(deep).lerp(lagoon,clamp01(.31+.46*back+.31*ripple+.136*wave))
    .lerp(wash,clamp01(.058*y+.14*lip+.23*ripple))
    .lerp(white,clamp01(foam+eye*2.4)).lerp(iris,clamp01(core*1.91))
  colour.setXYZ(a,col.r,col.g,col.b)
 }
 const draw=(t,x,z,scale,fade)=>{
  body.visible=fade>.002
  if(!body.visible)return
  clock.value=t
  body.position.set(x,0,z);body.scale.setScalar(scale)
  body.rotation.y=-.066+.095*sin(.33*t+.12*index)
  for(let i=0;i<=lo;i++)for(let j=0;j<=hi;j++)sheet(i,j*2/hi-1,t,fade,P,i*(hi+1)+j,C)
  P.needsUpdate=C.needsUpdate=true;g.computeVertexNormals()
  for(let j=0;j<D.count;j++){
   const phase=(j*.618034+t*.94)%1,k=phase*.931
   const broad=j%3!==0
   const u=(broad?7.43:10.83)+.78*cos(j*2.64),v=(broad?.54:.66)*sin(j*1.633)
   sheet(Math.round(lo*u/18),v,t,fade,D,j)
   const vx=broad?-7.21+2.77*cos(2.09*j):1.49+1.27*sin(4.7*j)
   const vy=broad?2.84+2.79*sin(2.93*j):1.62*sin(j*3.76)
   D.setXYZ(j,D.getX(j)+k*vx,D.getY(j)+k*(vy-4.91*k)*fade,D.getZ(j)+k*3.35*cos(j*2.16))
  }
  D.needsUpdate=true;spume.material.opacity=.88*fade
 }
 // Sample the actual drawn triangle, including roll, spill and local
 // attenuation. An analytical sine here puts small swimmers in the air.
 draw.sample=(point,u,v)=>{
  if(!body.visible)return false
  const a=clamp01(u/18)*lo,b=clamp01(.5+.5*v)*hi
  const i=min(lo-1,Math.floor(a)),j=min(hi-1,Math.floor(b))
  let s=a-i,h=b-j,k=i*(hi+1)+j,d=1
  if(s+h>1){s=1-s;h=1-h;k+=hi+2;d=-1}
  const q=k+d,r=k+d*(hi+1)
  point.set(P.getX(k)*(1-s-h)+P.getX(q)*h+P.getX(r)*s,
   P.getY(k)*(1-s-h)+P.getY(q)*h+P.getY(r)*s,
   P.getZ(k)*(1-s-h)+P.getZ(q)*h+P.getZ(r)*s)
  body.updateMatrix();point.applyMatrix4(body.matrix).add(group.position)
  return true
 }
 // After steering, the fish may lie a few centimetres away from the
 // sampled UV. Test only the neighbouring cells of this live sheet at
 // the final XZ. At a rolled lip, retain the highest valid intersection.
 draw.level=(q,u,v)=>{
  if(!body.visible)return 0
  const dx=q.x-group.position.x-body.position.x,dz=q.z-group.position.z-body.position.z
  const c=cos(body.rotation.y),s=sin(body.rotation.y),scale=body.scale.x
  const x=(dx*c-dz*s)/scale,z=(dx*s+dz*c)/scale
  const a=Math.floor(u*lo/18),b=Math.floor((v+1)*hi*.5)
  let y=0
  for(let i=max(0,a-2);i<=min(lo-1,a+2);i++)for(let j=max(0,b-2);j<=min(hi-1,b+2);j++){
   const k=i*(hi+1)+j
   for(let face=0;face<2;face++){
    const f=face?k+hi+2:k,d=face?-1:1,g=f+d,h=f+d*(hi+1)
    const X=P.getX(f),Z=P.getZ(f),ax=P.getX(g)-X,az=P.getZ(g)-Z
    const bx=P.getX(h)-X,bz=P.getZ(h)-Z,det=ax*bz-az*bx
    if(Math.abs(det)<1e-8)continue
    const r=((x-X)*bz-(z-Z)*bx)/det,t=(ax*(z-Z)-az*(x-X))/det
    if(r<0||t<0||r+t>1)continue
    y=max(y,scale*((1-r-t)*P.getY(f)+r*P.getY(g)+t*P.getY(h)))
   }
  }
  return y
 }
 return draw
}
export function breakers(scene){
 const group=new T.Group()
 group.name='潮頭同行';group.position.set(8040,0,4480);group.visible=false;scene.add(group)
 const rows=[crest(group,0),crest(group,1),crest(group,2)]
 let rain=false
 const advance=(t,p)=>{
  const dist=hypot(p.x-8040,p.z-4480)
  const near=dist<100&&p.y<46&&p.y> -1.07
  const storm=daylight.rain>.63
  if(near&&(tide.pending||storm&&!rain)&&t-tide.start>25){
   tide.pending=false;tide.start=t
  }
  if(near)rain=storm
  if(tide.pending&&(dist>373||p.y>78))tide.pending=false
  const age=t-tide.start
  tide.active=group.visible=age>=0&&age<23&&dist<228&&p.y> -21&&p.y<99
  if(!group.visible)return
  const cx=-82+8.2*age
  tide.x=8040+cx;tide.z=4542
  for(let i=0;i<rows.length;i++){
   const a=age+i*2.24
   const x=cx+[0,29,-28][i],z=[62,42,82][i]+3.65*sin(a*.78)+x*.05
   const gap=hypot(p.x-8040-x,p.z-4480-z)
   const fade=ease((age-.73*i)/2.55)*ease((23-age-.52*i)/3.61)*ease((gap-17)/15)
   rows[i](a,x,z,[1.34,.834,1.11][i],fade)
  }
 }
 const escort=new T.Vector3()
 const row=(i,a)=>8.49-1.86*(a-4.7)+.104*i
 const wing=(i,a)=>-0.943+(.475+.038*i)*ease((7.63-a)/1.57)
 advance.surface=(q,t,i)=>{
  const a=t-tide.start-.145*i
  return group.visible&&i<5&&a>=4.42&&a<=8.29?rows[1].level(q,row(i,a),wing(i,a)):0
 }
 advance.escort=(q,p,t,i)=>{
  if(!group.visible||i>4)return false
  const a=t-tide.start-.145*i
  if(a<.05||a>14.38)return false
  const avoid=ease((hypot(p.x-8043,p.z-4518)-10)/10)
  if(!avoid)return false
  const go=ease((a-.05)/4.41)*ease((14.38-a)/6.11)*avoid
  // Five members peel off from the existing pod, going out to meet
  // the small front wave. They swim down its back as it passes them.
  const u=row(i,a),v=wing(i,a)
  escort.set(8038.96+1.43*i+.47*sin(t+i),-1.07+.19*cos(1.71*t+i),4518.71+.54*i+.41*sin(.83*t+i))
  q.lerp(escort,go)
  if(a<4.42||a>8.29||!rows[1].sample(escort,u,v))return false
  // Reach the moving cross-section underwater before starting the
  // ascent. Otherwise a fish cuts across the air below the overhang.
  const release=ease((8.29-a)/.86)*avoid
  const follow=ease((a-4.42)/.72)*release
  const skim=ease((a-4.88)/1.08)*release
  const y=q.y
  q.lerp(escort,follow)
  q.y=y+(escort.y-.016+.023*sin(3.72*a-.57*i)-y)*skim
  return avoid>.99&&skim>.025
 }
 return advance
}
