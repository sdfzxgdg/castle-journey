import * as T from '../vendor/three.module.min.js'
import {sin,cos,hypot,tau,batch,random} from '../sculpt.mjs.js'
import {talus} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {abs,min,max}=Math
// A shared current for the upper canopy, fan corals, glass and reef shelf.
export const flow={value:0}
export function immersed(m,mode){
 const previous=m.onBeforeCompile,cache=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>cache+'/'+mode+'47'
 m.onBeforeCompile=function(s,r){
  previous.call(this,s,r)
  s.uniforms.surge47=flow
  s.vertexShader='varying vec3 inWater47;uniform float surge47;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 wtr47=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     wtr47=instanceMatrix*wtr47;
    #endif
    inWater47=(modelMatrix*wtr47).xyz;
    ${mode==='frond'?`vec3 disp47=inWater47;
      float pulse47=sin(disp47.x*.46+disp47.y*.4+disp47.z*.16+surge47*.92);
      transformed.x+=pulse47*.147;
      transformed.z+=sin(.16*disp47.x+disp47.y*.61+surge47*.58)*.071;`:''}
    #include <project_vertex>`)
  s.fragmentShader='varying vec3 inWater47;uniform float surge47;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 posW=inWater47-vec3(8040.,0.,4690.);
    vec2 uvW=vec2(.89*posW.x+.48*posW.y,posW.z+posW.y*.47);
    vec2 caW=uvW*1.16;
    caW+=vec2(.89,.69)*sin(caW.yx*1.49+surge47*.37)+.26*cos(caW.yx*2.14+surge47*.52);
    float xW=sin(caW.x)+cos(caW.y)+.58*cos(.64*caW.x+1.19*caW.y+surge47*.51);
    float caustics=(1.-smoothstep(.008,.16,abs(xW)))*(.29+.63*smoothstep(-73.,-12.,posW.y));
    float depthTint=smoothstep(-64.,-7.,posW.y);
    float fresW=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
    float bloomW=sin(uvW.x*.58+1.76*sin(uvW.y*.75))*cos(uvW.y*.58+posW.y*.73);
    float nearW=1.-smoothstep(57.,165.,length(vViewPosition));
    diffuseColor.rgb*=mix(vec3(.67,.81,.92),vec3(1.09,1.126,1.04),depthTint);
    diffuseColor.rgb*=.91+.16*bloomW+.63*caustics;
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.165,.225,.26)*(.81+caustics*2.);
    ${mode==='shell'?`
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.19,1.27,1.42),sin(uvW.x*2.1+posW.y*.71)*.5+.5);
      totalEmissiveRadiance+=vec3(.052,.217,.206)*fresW*fresW*nearW;
      float veins47=sin(posW.x*11.+.42*posW.z+sin(posW.y*1.74));
      diffuseColor.rgb*=.976+.095*veins47;
    `:mode==='frond'?`
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.47,.34,.26)*fresW;
    `:mode==='glass'?`
      float glintW=.5+.5*sin(posW.z*.83+posW.x+posW.y*.81+3.*fresW+.23*surge47);
      diffuseColor.rgb*=mix(vec3(.66,.77,.86),vec3(1.59,1.08,.97),glintW);
      diffuseColor.a*=.51+.92*fresW;
      totalEmissiveRadiance+=vec3(.071,.32,.33)*fresW*fresW+.12*glintW*diffuseColor.rgb;
    `:mode==='metal'?`
      float tarnish47=smoothstep(.34,.74,bloomW+.29*sin(posW.z*3.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.082,.29,.221),tarnish47*.42);
      roughnessFactor=mix(.353,.85,tarnish47);
    `:''}
  `)
 }
 return m
}
export function reefs(root,rocks,shelves){
 const stone=immersed(finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'rock'),'ridge')
 const shell=immersed(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.612}),'shell')
 const A=talus(root,rocks,stone),B=talus(root,shelves,shell)
 for(const p of A.concat(B)){p.castShadow=false;p.receiveShadow=false}
 return (d,range=240)=>{
  for(const p of A)p.visible=d<range+100
  for(const p of B)p.visible=d<range
 }
}
// Populations anchor to separate fractures. Each fan forks in its own plane,
// bell sponges wrap a real cavity. The arch's open central passage is untouched.
export function livingReef(root){
 const r=random(896),pick=a=>a[Math.floor(r()*a.length)],fan=batch(),vein=batch(),kelp=batch()
 const stone=[],plates=[]
 const reds=[0xffb375,0xde5564,0xf18688,0xd96f54,0xe6729d,0xc978c3]
 const cups=[0xc38896,0x759dd2,0xc6c083,0xe68b5b,0x89c4ae]
 const herbs=[0x268d68,0x52b098,0x6aad5c,0x378491]
 function harp(x,y,z,H,a){
  const c=pick(reds),n=5+Math.floor(4*r())
  function spot(u,v){return [x+H*(u*cos(a)+.23*v),y+v*H,z+H*(u*sin(a)+.16*sin(v*2+u*4))]}
  function fork(u,v,A,L,j){
   const X=u+sin(A)*L,Y=v+cos(A)*L
   fan.beam(spot(u,v),spot(X,Y),H*(.011+.009*j),c,5,H*(.009+.009*j),false)
   if(j===0){
    if(r()<.66)vein.ell(...spot(X,Y),H*.015,H*.022,H*.015,0xffe493,5,3)
    return
   }
   fork(X,Y,A*.78+.35*r(),L*(.61+.24*r()),j-1)
   fork(X,Y,A*.69-.67*r(),L*(.54+.24*r()),j-1)
  }
  for(let i=0;i<n;i++)fork(0,-.049,(i/n-.5)*2.58,.33+r()*.174,3)
 }
 function sponge(x,y,z,H){
  const c=pick(cups),A=r()*tau
  let prev
  for(const [w,h,f] of [[.18,-.16,.5],[.13,.21,.65],[.32,.674,.94],[.273,.91,1.05],[.264,1,1.43],[.208,.98,.96],[.204,.8,.42],[.064,.417,.11]]){
   const rim=[]
   for(let j=0;j<13;j++){
    const a=tau*j/13,d=H*w*(1+.09*sin(6*a+A))
    rim.push(fan.pt(x+d*cos(a)+H*.25*h*cos(A),y+H*(h+.04*sin(4*a)),z+d*sin(a)+H*.25*h*sin(A),c,f*(.88+r()*.24)))
   }
   if(prev)fan.band(prev,rim);prev=rim
  }
 }
 function weed(x,y,z,H){
  for(let m=0;m<6;m++){
   const a=m*2.39+r(),w=H*(.058+.071*r()),c=pick(herbs)
   const tip=(q,s)=>[x+H*q*(cos(a)*.39+.143*sin(3*q+a))-w*s*sin(a)*sin(3.12*q),y+H*q*(.7+.23*sin(a*4))-.18*s*w,z+H*q*(sin(a)*.44+.12*sin(q*4.7))+w*s*cos(a)*sin(3.08*q)]
   for(let i=0;i<10;i++){
    const u=i/10,v=(i+1)/10
    for(let k=-1;k<1;k++)kelp.quad(tip(u,k),tip(u,k+1),tip(v,k+1),tip(v,k),c,(.54+.57*v)*(k?1:.72))
   }
  }
 }
 for(let side of [-1,1])for(let j=0;j<31;j++){
  const z=-167+4.14*j+1.87*r(),x=side*(16.9+9.7*r()),y=-28-j*.71+5.2*sin(.48*j+side)+3*r()
  const width=2+r()*3.92
  // Joined to the tall substrate behind it, never a free-floating shelf.
  const foot=heightAt(x,z)
  const crest=max(foot+1,min(-14,y))
  const h=crest-foot
  if(h<2.87)continue
  stone.push(['Granite'+(13+j%3),x+side*width*.43,foot+h*.38,z,width*1.41,h*.654,width*1.38,pick([0x415e68,0x3a656e,0x34595d]),j,.047,.027])
  block(8040+x+side*width*.43,4690+z,width*1.34,foot-1,crest)
  const X=x-side*width*.37,Y=crest-h*.137
  plates.push(['Plate'+j%3,X,Y,z,width*.884,width*.83,width*1.12,pick(cups),j,.11*sin(j),.19*cos(j*.74)])
  if(j%4!==0)harp(X,Y+width*.096,z,width*(.38+.71*r()),j)
  if(j%3!==2)weed(X+side*1.64,Y-.09,z-.63,width*1.33)
  for(let k=0;k<6;k++)sponge(X+side*r()*2,Y-.12,z+2*r(),.47+r()*1.23)
 }
 for(let side of [-1,1])for(let j=0;j<16;j++){
  const z=-4+4*j+1.87*r(),x=side*(13.4+2.7*r()),y=-52+5.4*cos(.6*j+side)
  const H=1.5+r()*1.6
  block(8040+x,4690+z,H*1.12,-79,y+.91)
  if(j%4===1)harp(x,y,z,H*1.53,j*.6)
  plates.push(['Plate'+j%3,x,y-.37,z,H*1.34,H*.82,H*1.056,pick(cups),.55*j,.17,.116])
  stone.push(['Granite'+(13+j%3),x,-65,z,H*1.1,17.1,H*1.85,0x3f6561,j,.033,-.016])
  if(j%4===0)weed(x+side*.44,y-.2,z,H)
  for(let k=0;k<3;k++)sponge(x+.81*k,y+.13,z+.24*k,.68+r()*1.65)
 }
 const rockVisibility=reefs(root,stone,plates)
 const m=immersed(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'frond')
 const chunks=[fan.attach(root,m,'柳珊瑚與杯海綿'),kelp.attach(root,m,'交錯海帶'),vein.attach(root,new T.MeshBasicMaterial({vertexColors:true}),'珊瑚末梢')]
 return p=>{
  const d=hypot(p.x-8040,p.z-4654)
  rockVisibility(d)
  for(const part of chunks)if(part)part.visible=d<225
 }
}
import {height,block} from '../atlas.mjs.js'
const heightAt=(x,z)=>height(8040+x,4690+z)
