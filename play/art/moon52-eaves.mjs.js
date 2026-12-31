// The upper tier keeps the archived crown and its 19 outer lobes.
// Pull the hanging portions up around the main forks and open skylights
// between the lower lobes. No changes to roads, towers or walking space.
import * as T from '../vendor/three.module.min.js'
import {random} from '../sculpt.mjs.js'
import {leaves,sprays,scatter} from './canopy.mjs.js'
import {bloomField} from './moon52-cast.mjs.js'
const {sin,cos,min,max,hypot,atan2}=Math
const ramp=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
export function highEaves(city){
 const r=random(30491),crowns=[]
 const main=city.group.children.find(q=>parseInt(q.name)===9)
 if(!main)return
 const g=main.geometry,p=g.attributes.position
 if(p.count===19710){
  // The supplied grid is 50x16, then 19 grids of 15x8. Each duplicated
  // vertex along a seam receives the exact same displacement.
  for(let k=-1;k<19;k++){
   const start=k<0?0:800+120*k,n=k<0?800:120
   const X=p.getX(start),Z=p.getZ(start)
   for(let i=start;i<start+n;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const a=atan2(x-8,z+3),t=ramp(k<0?372:334,k<0?283:277,y)
    const cleft=.45+.23*cos(a*7.0+.13)+.18*sin(a*11.0)+.14*cos(a*4.0+.4)
    const scale=1-(k<0?.33+.35*cleft:.14+.245*cleft)*t
    const up=k<0?32+19*cleft:9+23*cleft
    p.setXYZ(i,X+(x-X)*scale,y+t*(up+2.11*sin(.17*x+.09*z)),Z+(z-Z)*scale)
   }
  }
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
  p.needsUpdate=true
 }
 // Soft mass in the distance, broken up by backlit leaf clusters in the
 // lower crown. Their contacts are sampled from actual underside triangles.
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),q=a.clone()
 const row=(x,y,z,u)=>{
  const w=u*(.53+r()*.9)
  const color=r()<.28?0x8a9d48:r()<.66?0x50713a:0x627f3b
  crowns.push([x,y+w*.12,z,w,w*(.67+r()*.68),w*.84,color,r()*6.28,2.41+.8*r(),r()-.5])
 }
 for(const m of [main,city.group.children.find(q=>parseInt(q.name)===41)]){
  if(!m)continue
  const geo=m.geometry,idx=geo.index,att=geo.attributes.position,C=geo.attributes.color
  const primary=m===main
  for(let i=0;i<idx.count;i+=3){
   const j=idx.getX(i)
   const y=att.getY(j)
   if(primary?y>337:y>277||y<255)continue
   if(C.getY(j)<C.getX(j)*1.18)continue
   a.fromBufferAttribute(att,j);b.fromBufferAttribute(att,idx.getX(i+1));c.fromBufferAttribute(att,idx.getX(i+2))
   const size=hypot(a.x-b.x,a.y-b.y,a.z-b.z)
   if(primary?size<4.4||r()>.223:size<.58||r()>.083)continue
   const u=primary?min(7.2,1.35+size*.524):min(2.27,.74+size*.53)
   q.copy(a).lerp(b,r()).lerp(c,.53*r())
   row(q.x,q.y,q.z,u)
  }
  // Mottling and torn edges on the actual surface. All samples are in
  // static tree space, including the silhouette from a moving camera.
  const mat=m.material,prior=mat.onBeforeCompile.bind(mat),k=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>k+'-eaves52'+primary
  mat.onBeforeCompile=(s,renderer)=>{
   prior(s,renderer)
   s.uniforms.eaves52={value:bloomField()}
   s.fragmentShader='uniform sampler2D eaves52;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 fern52=siteP;
     vec2 leafUV52=(fern52.xz+vec2(.421,-.583)*fern52.y)*${primary?'.008':'.051'};
     vec4 twig52=texture2D(eaves52,leafUV52);
     vec4 spray52=texture2D(eaves52,leafUV52*5.91+twig52.rg*.047);
     float density52=dot(vec4(twig52.rgb,spray52.b),vec4(.22,.32,.29,.17));
     float green52=smoothstep(.016,.053,diffuseColor.g-diffuseColor.r*.92);
     float thin52=abs(dot(normalize(vViewPosition),normal));
     if(green52>.42&&density52<.45-.197*thin52)discard;
     float shine52=smoothstep(.36,.63,density52);
     outgoingLight=mix(outgoingLight,outgoingLight*(.98+shine52*.75)+vec3(.011,.015,.002)*(.53+shine52*2.4),green52);
     #include <opaque_fragment>`)
  }
 }
 scatter(city.group,sprays('Ivy',1),crowns,leaves(),'月泉・大枝垂葉',false)
}
