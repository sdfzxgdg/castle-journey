// Local geology for the well. Metres in world space, sharing the terrain
// diagonal with atlasHeight. No portal, separate physics or screen overlay.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {block,height} from '../atlas.mjs.js'
import {bracket100} from './fruiting100.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {wells,ceiling,spring,step,streamReach,riverZ} from './basin.mjs.js'
const {hypot,sin,cos,abs,min,max}=Math
const wave=new T.Vector3(0,0,-50)
export function byWater(p){
 if(!streamReach(p.x,p.z)||abs(p.y-spring)>1.1)return false
 for(const dz of [0,1.8,-1.8,3,-3])if(height(p.x,p.z+dz)<spring-.03)return true
 return false
}
export function touchWater(p,t){
 const z=riverZ(p.x)
 let best=p.z
 for(let i=-3;i<=3;i+=.3)
  if(height(p.x,p.z+i)<spring-.03&&abs(p.z+i-z)<abs(best-z))best=p.z+i
 wave.set(p.x,best,t)
}
function brook(group,noise){
 const bed=batch(),depths=[]
 // Water level meets the triangle plane exactly, including channel islands.
 for(let x=3832;x<=3992;x+=8)for(let z=1184;z<=1248;z+=8){
  const heights=[height(x,z),height(x,z+8),height(x+8,z),height(x+8,z+8)]
  if(min(...heights)>=spring)continue
  const p=heights.map((y,i)=>bed.pt(x+(i>>1)*8,spring,z+(i%2)*8,0xffffff))
  for(let i=0;i<4;i++)depths.push(spring-heights[i])
  bed.idx.push(p[0],p[1],p[2],p[1],p[3],p[2])
 }
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  uniforms:{pulse:{value:wave},tm:{value:0},sun:{value:1},grain:{value:noise}},
  vertexShader:`attribute float depth88;varying float depth;varying vec3 w;
   void main(){w=position;depth=depth88;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying float depth;varying vec3 w; uniform vec3 pulse;uniform float tm,sun;uniform sampler2D grain;
   void main(){
    if(depth<.001)discard;
    vec3 eye=normalize(cameraPosition-w);
    vec2 p=w.xz-vec2(3900.,1207.);
    vec2 v=vec2(p.x,p.y-6.*sin((p.x-25.)*.077)-4.*cos((p.x-68.)*.095));
    float n=texture2D(grain,v*.021+vec2(tm*.011,0.)).r;
    float f=texture2D(grain,v*vec2(.023,.19)+vec2(tm*.026,.007)).r;
    float t=max(.0,tm-pulse.z),d=length(w.xz-pulse.xy);
    float ring=sin(d*13.-t*19.)*(1.-smoothstep(.0,1.6,abs(d-1.48*t)))*(1.-smoothstep(1.,4.8,t));
    float ripple=sin(v.x*1.46+v.y*6.2+n*5.+tm*2.6)+.52*sin(v.y*11.-tm*2.2+f*7.)+ring*3.;
    vec3 norm=normalize(vec3(.043*ripple,1.,.063*ripple+.1*(f-.5)));
    float fres=pow(1.-clamp(dot(eye,norm),.0,1.),3.);
    vec3 dir=reflect(-eye,norm);
    float rise=clamp((121.-w.y)/max(.12,dir.y),.0,92.);
    float opening=1.-smoothstep(28.,55.,length(w.xz+dir.xz*rise-vec2(3900.,1176.)));
    vec3 water=mix(vec3(.21,.65,.62),vec3(.012,.23,.31),smoothstep(.04,1.63,depth));
    vec3 sky=mix(vec3(.055,.175,.23),vec3(.78,.98,1.),opening);
    vec3 c=mix(water,sky,.2+.71*fres)+(.17+.68*opening)*smoothstep(1.24,1.55,ripple)*(.43+.57*f);
    c+=vec3(.49,.92,.83)*(.37*smoothstep(.71,.92,f)*exp(-depth*4.)+.27*max(.0,ring));
    gl_FragColor=vec4(c*(.28+.72*sun),smoothstep(.0,.105,depth)*(.42+.28*fres+.17*min(1.,depth)));
   }`})
 const water=bed.attach(group,mat,'透光地下河與灘岸')
 water.geometry.setAttribute('depth88',new T.Float32BufferAttribute(depths,1))
 water.renderOrder=1
 return t=>{mat.uniforms.tm.value=t;mat.uniforms.sun.value=daylight.heat}
}
export function hollow(cave,noise){
 const group=new T.Group();cave.add(group)
 const r=random(681982),wood=batch(),stone=batch(),crust=batch()
 // Fluted columns taper away from both the ancient crown and the
 // buttressed foot. Sweep each root in its own normal plane.
 function tendril(points,radii,c,n=10){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),m=(points.length-1)*3
  const F=path.computeFrenetFrames(m,false)
  let last
  for(let j=0;j<=m;j++){
   const p=path.getPointAt(j/m),u=j/3,i=Math.floor(u),a=u-i,R=radii[i]*(1-a)+(radii[i+1]||0)*a,row=[]
   for(let k=0;k<n;k++){
    const theta=tau*k/n,rho=R*(1+.125*sin(3*theta+j*.13)+.073*cos(5*theta))
    const v=p.clone().addScaledVector(F.normals[j],rho*cos(theta)).addScaledVector(F.binormals[j],rho*sin(theta))
    row.push(wood.pt(v.x,v.y,v.z,c,.64+.36*sin(theta*3+j*.15)**2))
   }
   if(last)wood.band(row,last)
   last=row
  }
 }
 for(const [x,z,w] of [[4059,1207,5],[4030,1140,6],[3993,1219,6.7],[4001,1119,9],[3979,1238,7],[3943,1121,7.9],[3924,1239,6.4],[3887,1115,8.5],[3860,1229,7],[3850,1143,6],[3971,1120,4],[4049,1113,5.8]]){
  const y=height(x,z),H=ceiling(x,z)-y,phase=tau*r(),c=r()<.54?0x517278:0x688982
  const pt=(a,h,d)=>[x+cos(a)*d,y+h*H,z+sin(a)*d]
  tendril([[x,y-5,z],pt(phase,.09,w*.1),pt(phase,.32,w*.45),pt(phase+1,.68,w*.7),pt(phase+2,.91,w*.61),[x,y+H+5,z]],[w*1.53,w,w*.69,w*.72,w,w*1.68],c,23)
  // Holdfasts come out of the fluted column, not from the wall behind it.
  // Sunward edges bleach before the fan becomes a mineral shelf.
  for(let k=0;k<6;k++){
   const a=(z>1176?-1.51:1.56)+1.04*sin(phase+k*.91)
   const t=.054+.048*k+.018*sin(k*1.02),R=w*(1.36+.58*cos(phase+k*.74))
   const p=pt(phase+k*.096,t,w*(.11+t))
   if(R>1.5&&hypot(p[0]-3900,p[2]-1176)-R>46)bracket100(wood,p,a,R,.42+.12*k)
  }
  block(x,z,w*1.05,y-3,y+H)
  for(let k=0;k<8;k++){
   const a=phase+tau*k/8,dist=w*(1.6+r()*1.04),X=x+cos(a)*dist,Z=z+sin(a)*dist
   const toe=[X,height(X,Z)-1.5,Z]
   if(abs(Z-1176)>16&&hypot(X-3959,Z-1151)>22&&Z<1248&&Z>1105&&X>3842){
    tendril([pt(a,.27,w*.41),pt(a+.19,.092,w),pt(a,.034,w*1.52),toe],[w*.34,w*.41,w*.23,.46],0x78968d)
    block((x+X)*.5,(z+Z)*.5,w*.37,y-4,y+H*.16)
   }
   if(wells.some(([u,v,R])=>hypot(u-X,v-Z)<R+4))continue
   tendril([pt(phase+1,.67,w*.56),pt(a+.12,.83,w*1.3),pt(a,.93,dist*.91),[X,ceiling(X,Z)+3,Z]],[w*.4,w*.31,w*.28,w*.65],c)
   const tip=pt(a,.93,dist*.91)
   tendril([tip,[X-2,tip[1]-8,Z],[X+.7,tip[1]-13-12*r(),Z-1.1]],[.44,.21,.017],0x94b6a5,6)
  }
 }
 // A fault behind the main opening. The suspended root stays entirely
 // west of the 49 m flight tube. Close the rib ends inside the rock.
 for(let i=0;i<26;i++){
  const z=1110+5.12*i,x=3843+sin(z*.15)*1.5,y=height(x,z),w=2.2+r()*3.8
  const h=15+64*r(),c=i%3?0x43646a:0x597777
  tendril([[3834,191,z+1],[3841,159,z-2],[x,119,z],[3837,110-h*.36,z+6]],[w*1.5,w,w*.76,w*.41],c,14)
  const cap=3841+r()*3
  stone.ell(cap,y+h*.36,z,w,h*.67,w*1.34,c,12,11,.34,.26)
  if(i%3===0)for(let j=0;j<4;j++){
   // Hold the front edge west of the open 49-m ascent, even at the rim.
   const reach=min(3850-cap,w*(1.37+.45*sin(i+j)))
   if(reach>w)bracket100(wood,[cap,y+h*(.21+j*.096),z],.59*sin(i+j),reach,.84)
  }
  block(cap,z,w*.91,y-4,y+h)
 }
 tendril([[3837,73,1148],[3848,88,1153],[3846,102,1174],[3843,114,1191],[3834,151,1200]],[7,5,3,5,8],0x88a895,17)
 for(let j=0;j<46;j++){
  const z=1154+j*.72,x=3845+sin(j*.4),h=91+(z-1154)*.6
  tendril([[x,h+1,z],[x+1,h-1.1,z],[x+.8,h-2-9*r(),z]],[.23,.12,.022],0xaffaeb,5)
 }
 // The fallen pieces are bleached along their fractured, sunlit edge.
 for(let i=0;i<565;i++){
  const x=3849+r()*134,z=riverZ(x)+(i%2?-1:1)*(6+13*r()),y=height(x,z),w=.07+1.26*r()**4
  if(y<spring-.6||z<1191)continue
  stone.ell(x,y-.12*w,z,w,w*.42,w*.62,i%3?0x89a8a1:0xcfd7bb,7,4,tau*r(),.19)
  if(i%6===0)for(let k=0;k<6;k++){
   const a=tau*r(),u=x+w*cos(a),v=z+w*sin(a),h=height(u,v)
   crust.beam([u,h-.08,v],[u+.15*cos(a),h+.09+.43*r(),v+.16*sin(a)],.074,0x97e8d8,5,.028)
  }
 }
 const bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 bark.onBeforeCompile=s=>{
  s.uniforms.ore={value:noise}
  s.vertexShader='varying vec3 fossil;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfossil=position;')
  s.fragmentShader='uniform sampler2D ore; varying vec3 fossil;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 cut=vec2(dot(fossil.xz,vec2(.77,.61)),fossil.y);
   float h=texture2D(ore,cut*vec2(.006,.0017)).r;
   float fiber=texture2D(ore,cut*vec2(.092,.003)+h*.043).r;
   float grain=texture2D(ore,cut*vec2(.016,.028)+.049*h).r;
   float taper=1.-smoothstep(.12,.66,fwidth(cut.x));
   float band=sin(cut.y*1.18+4.1*h+fiber*.47+1.16*grain);
   float fault=1.-smoothstep(.015,.093,abs(grain*.54+.46*fiber-.39));
   diffuseColor.rgb*=.86+.36*grain-.23*taper*fault;
   diffuseColor.rgb*=.54+.59*fiber+.31*h+.13*band;
   diffuseColor.rgb+=vec3(.145,.151,.103)*smoothstep(.86,1.,band)*smoothstep(.39,.76,h);
  `)
 }
 wood.attach(group,bark,'石化巨木・根拱與導管',true)
 stone.attach(group,bark,'潤石、石筍與溪灘碎屑')
 crust.attach(group,new T.MeshLambertMaterial({vertexColors:true,emissive:0x164444}),'結晶')
 const flow=brook(group,noise)
 return (p,t)=>{
  group.visible=hypot(p.x-3960,p.z-1176)<490&&p.y<400
  if(group.visible)flow(t)
 }
}
