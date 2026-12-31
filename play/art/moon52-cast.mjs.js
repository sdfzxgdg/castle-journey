// The supplied R40 mesh is consolidated per moving joint. Rivets,
// gaskets and lichen are fitted in that joint's local coordinates and
// merged once. The bone chain and all surveyed sole/finger points stay.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
const {cos,sin,PI,max,min,abs,floor}=Math
const V=(...a)=>new T.Vector3(...a)
const bronze=0x987347,verdigris=0x657359,lip=0xd5b876,pit=0x4d4033,seal=0x342f26
// Tileable independent channels. One local generation, no image requests
// or moving world-space texture on the animated shell.
let patina
export function bloomField(){
 if(patina)return patina
 const n=256,out=new Uint8Array(n*n*4),r=random(380514)
 for(let id=0;id<4;id++){
  const N=[6,17,63,181][id],a=Float32Array.from({length:N*N},r)
  const ramp=u=>u*u*(3-2*u)
  const lerp=(x,y,u)=>x+(y-x)*u
  for(let j=0;j<n;j++){
   const y=j*N/n,i=floor(y),k=i*N,t=(i+1)%N*N,b=ramp(y-i)
   for(let l=0;l<n;l++){
    const x=l*N/n,v=floor(x),w=(v+1)%N,d=ramp(x-v)
    out[4*(j*n+l)+id]=Math.round(255*lerp(lerp(a[k+v],a[k+w],d),lerp(a[t+v],a[t+w],d),b))
   }
  }
 }
 patina=new T.DataTexture(out,n,n,T.RGBAFormat)
 patina.wrapS=patina.wrapT=T.RepeatWrapping
 patina.magFilter=T.LinearFilter;patina.minFilter=T.LinearMipmapLinearFilter
 patina.generateMipmaps=true;patina.needsUpdate=true
 patina.userData.shared47=true
 return patina
}
function relief(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.184,roughness:.823})
 mat.customProgramCacheKey=()=> 'moon52.cast-shell.3'
 mat.onBeforeCompile=s=>{
  s.uniforms.forge52={value:bloomField()}
  s.vertexShader='varying vec3 alloy52,face52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n alloy52=position;face52=normal;')
  s.fragmentShader='uniform sampler2D forge52; varying vec3 alloy52,face52;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 mq52=alloy52;
    vec3 mw52=abs(normalize(face52+vec3(.000001)));mw52*=mw52;mw52*=mw52;
    mw52/=max(.0001,mw52.x+mw52.y+mw52.z);
    vec4 cast52=mw52.x*texture2D(forge52,mq52.yz*.964+vec2(.153,.234))+
          mw52.y*texture2D(forge52,mq52.zx*.964+vec2(.274,.922))+
          mw52.z*texture2D(forge52,mq52.xy*.964+vec2(.317,.243));
    vec4 cut52=texture2D(forge52,(mq52.xy+vec2(.735,-.581)*mq52.z)*3.627);
    float lode52=dot(cast52,vec4(.386,.298,.23,.086));
    float rust52=smoothstep(.56,.735,lode52+.108*(cut52.g-.42));
    float salt52=smoothstep(.51,.679,.57*cast52.g+.291*(1.-cast52.r)+.167*cut52.b+.101*(cast52.a-.5));
    float stain52=smoothstep(.412,.81,.449*cast52.r+.267*cast52.g+.189*cut52.r+.095*cast52.b);
    vec3 mbase52=diffuseColor.rgb;
    float paint52=smoothstep(.038,.149,mbase52.g)*(1.-smoothstep(.06,.149,abs(mbase52.r-mbase52.g)));
    vec3 warm52=mbase52*mix(vec3(.934,1.04,.978),vec3(1.972,1.566,1.104),stain52);
    warm52=mix(warm52,vec3(.245,.109,.041),.73*rust52);
    warm52=mix(warm52,vec3(.112,.201,.154),.572*salt52);
    float seam52=smoothstep(.702,.849,.67*cut52.b+.33*cut52.a);
    float rim52=smoothstep(.718,.808,.49*cut52.g+.27*cut52.b+.24*cast52.a);
    diffuseColor.rgb=mix(mbase52,warm52*(.831+.381*cut52.b-.271*seam52)+rim52*vec3(.093,.073,.04),paint52);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(.706+.152*cast52.r+.12*rust52-.341*rim52,.39,.97);
  `)
 }
 return mat
}
const body=o=>o.children.find(m=>m.isMesh&&m.name.includes('rigid moving mesh'))
// No extra draw for each fastener. Keep all original attribute positions
// and index ordering, including the mesh used to measure finger pressure.
function weld(mesh,b){
 if(!b.idx.length)return
 const original=mesh.geometry,add=b.geometry(),g=new T.BufferGeometry()
 for(const name of ['position','normal','color']){
  const old=original.attributes[name],src=add.attributes[name]
  const merged=new Float32Array(old.array.length+src.array.length)
  merged.set(old.array);merged.set(src.array,old.array.length)
  g.setAttribute(name,new T.BufferAttribute(merged,3))
 }
 const offset=original.attributes.position.count,indices=Array.from(original.index.array)
 for(const v of add.index.array)indices.push(v+offset)
 g.setIndex(indices);g.computeBoundingSphere()
 mesh.geometry=g;original.dispose();add.dispose()
}
function rivet(b,x,y,z,r,colour=bronze){
 b.ell(x,y,z,r,r,.811*r,colour,7,4)
}
function gasket(b,cx,y,z,rx,rz,th,col,n=42){
 const p=i=>[cx+rx*sin(i*2*PI/n),y,z+rz*cos(i*2*PI/n)]
 for(let i=0;i<n;i++)b.beam(p(i),p(i+1),th,col,5,th,false)
}
function goggles(head){
 const q=batch()
 for(let [x,y,r] of [[-.091,.086,.029],[.073,.126,.046]]){
  const z=.194-1.46*x*x+.044*y
  const c=cos(x*2.8),s=sin(x*2.8)
  const p=(a,l,h)=>[x+c*cos(a)*l+s*h,y+sin(a)*l,z-s*cos(a)*l+c*h]
  for(let i=0;i<22;i++){
   const a=2*PI*i/22,t=2*PI*(i+1)/22
   q.quad(p(a,r-.004,.004),p(t,r-.004,.004),p(t,r+.002,.011),p(a,r+.002,.011),pit)
   q.quad(p(a,r+.002,.011),p(t,r+.002,.011),p(t,r+.0065,.0091),p(a,r+.0065,.0091),lip)
   q.quad(p(a,r+.0065,.0091),p(t,r+.0065,.0091),p(t,r+.012,-.006),p(a,r+.012,-.006),bronze)
  }
  // Convex, dark vitreous lens recessed beneath the brass rim.
  q.ell(...p(0,0,.009),r*.71,r*.71,.0063,0x151b19,20,8,x*2.8)
  q.ell(...p(2.226,.374*r,.015),r*.21,r*.138,.0021,0xd8ddc7,9,4,x*2.8)
  rivet(q,...p(2.48,.16*r,.016),r*.069,0xffedc2)
 }
 for(let n=0;n<11;n++){
  const a=2*PI*n/11
  rivet(q,.151*sin(a),-.003,-.007+.149*cos(a),.006,lip)
 }
 gasket(q,0,-.012,-.009,.153,.151,.0037,bronze)
 weld(body(head),q)
}
function breast(torso){
 const b=batch()
 for(let n=0;n<23;n++){
  const a=2*PI*n/23,x=.534*sin(a),z=.02+.403*cos(a)
  for(let k of [-1,1]){
   if(z>.174&&abs(abs(x)-.266)<.097)continue
   rivet(b,x,2.682+.022*k,z,.0095,n%3?bronze:lip)
  }
 }
 gasket(b,0,1.982,0,.147,.151,.0068,seal)
 gasket(b,0,3.034,-.003,.096,.091,.0119,bronze)
 gasket(b,0,3.082,-.002,.061,.064,.0056,seal)
 for(const s of [-1,1]){
  for(const [x,y,z] of [[.255,2.781,.406],[.265,2.519,.397],[.216,2.677,.426],[.328,2.677,.378]]){
   rivet(b,x*s,y,z,.0113,0xb39861)
  }
  for(let k=-3;k<=3;k++){
   const h=1.135*k/3
   rivet(b,.226*s*cos(h),1.898,.191*sin(h)+.008,.0096,bronze)
  }
  b.beam([s*.217,1.802,.004],[s*.247,1.802,.004],.083,pit,13,.071)
  b.beam([s*.239,1.802,.004],[s*.254,1.802,.004],.055,verdigris,13,.039)
  b.beam([s*.569,2.817,.067],[s*.579,2.817,.112],.059,pit,14,.041)
  rivet(b,s*.577,2.818,.116,.027,bronze)
 }
 // Small enamel badge over the arch, burnished at the ceramic edge.
 for(let i=0;i<22;i++){
  const p=a=>[.034*cos(a),2.776+.034*sin(a),.411-.009*sin(a)]
  b.beam(p(i*PI/11),p((i+1)*PI/11),.005,bronze,6,.005,false)
 }
 b.ell(0,2.776,.417,.029,.028,.015,0xb75731,14,8)
 weld(body(torso),b)
}
function limb(mesh,quarter){
 // Cast back to the outside of the actual deformed segment. Unlike a
 // radius table this still fits at the knee and the narrowing wrist.
 const g=mesh.geometry,q=batch(),probe=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const ray=new T.Raycaster(),v=V()
 function seat(x,y,z){
  ray.set(v.set(x,y,z+.406),V(0,0,-1))
  return ray.intersectObject(probe,false)[0]?.point
 }
 for(let i=0;i<quarter;i++){
  const ym=g.attributes.position.count
  // The source's 6 x 12 section lofts use 91 samples plus two closed
  // 13-point caps per segment, consolidated before any bindings.
  const p=g.attributes.position,j=i*117
  if(j+90>=ym)break
  for(const k of [13,65]){
   let x=0,y=0,z=0
   for(let a=0;a<12;a++){
    x+=p.getX(j+k+a);y+=p.getY(j+k+a);z+=p.getZ(j+k+a)
   }
   x/=12;y/=12;z/=12
   for(const side of [-1,1]){
    const a=seat(x+side*.051,y,z)
    if(!a||abs(a.z-z)>.181)continue
    rivet(q,a.x,a.y,a.z,.0067,side>0?0xba9b66:bronze)
   }
  }
 }
 probe.material.dispose()
 weld(mesh,q)
}
export function castings(gardener){
 const mat=relief(),torso=gardener.group.getObjectByName('胸腰 / 整體配重')
 gardener.group.traverse(m=>{
  if(!m.isMesh||!m.name.includes('rigid moving mesh'))return
  m.material.dispose()
  m.material=mat
 })
 goggles(gardener.parts.head);breast(torso)
 for(const {s,upper,lower,sole} of gardener.leg){
  limb(body(upper),2);limb(body(lower),3)
  const foot=batch()
  gasket(foot,0,.028,.082,.131,.2,.0081,pit,23)
  for(let i of [-1,1]){
   foot.beam([i*.076,.183,-.029],[i*.105,.183,-.029],.053,pit,12,.041)
   foot.beam([i*.101,.183,-.029],[i*.112,.183,-.029],.034,bronze,12,.023)
  }
  weld(body(sole),foot)
  for(let i=0;i<4;i++)limb(body(torso.getObjectByName((s<0?'左':'右')+'臂曲節 '+i)),2)
 }
}
