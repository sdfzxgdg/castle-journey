import {finishSurface} from './art/weathering.mjs.js'
// Small deterministic meshes. Everything is in world metres. One batch per
// district and surface class, with no scene nodes for individual fragments.
import * as T from './vendor/three.module.min.js'
import {height,block,waterY} from './atlas.mjs.js'
import {pins} from './routes.mjs.js'
export const {sin,cos,max,min,abs,PI,hypot,pow,atan2}=Math,tau=2*PI
export const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
export const mix=(a,b,t)=>a+(b-a)*t
export const shade=(hex,f)=>new T.Color(hex).multiplyScalar(f)
export const clamp01=t=>max(0,min(1,t))
const colors=new Map()
function color(c){
 if(c?.isColor)return c
 if(!colors.has(c))colors.set(c,new T.Color(c))
 return colors.get(c)
}
export function batch(){
 const p=[],rgb=[],idx=[]
 function pt(x,y,z,c,f=1){
  const t=color(c)
  rgb.push(f*t.r,f*t.g,f*t.b)
  p.push(x,y,z);return p.length/3-1
 }
 function band(a,b,wrap=true){
  for(let i=wrap?0:1;i<a.length;i++){
   const j=i?i-1:a.length-1
   idx.push(a[j],b[j],a[i],b[j],b[i],a[i])
  }
 }
 function quad(a,b,c,d,t,f=1){
  const i=pt(...a,t,f)
  pt(...b,t,f);pt(...c,t,f);pt(...d,t,f)
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function box(x,y,z,w,h,d,co,a=0){
  const C=cos(a),S=sin(a)
  const q=(i,j,k)=>[x+.5*(w*i*C+d*k*S),y+.5*j*h,z+.5*(-w*i*S+d*k*C)]
  let u=[q(-1,-1,-1),q(-1,-1,1),q(1,-1,1),q(1,-1,-1)]
  let v=[q(-1,1,-1),q(-1,1,1),q(1,1,1),q(1,1,-1)]
  for(let j=0;j<4;j++){
   let k=(j+1)%4
   quad(u[j],u[k],v[k],v[j],co,.94)
  }
  quad(...v,co,1.09);quad(...u.reverse(),co,.67)
 }
 function beam(a,b,r,t,n=6,top=r,cap=true){
  let axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const right=new T.Vector3().crossVectors(axis,abs(axis.y)>.96?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const up=new T.Vector3().crossVectors(axis,right)
  let s=[],e=[]
  for(let i=0;i<n;i++){
   const u=right.clone().multiplyScalar(cos(tau*i/n)).addScaledVector(up,sin(tau*i/n))
   s.push(pt(a[0]+r*u.x,a[1]+r*u.y,a[2]+r*u.z,t,.83))
   e.push(pt(b[0]+top*u.x,b[1]+top*u.y,b[2]+top*u.z,t))
  }
  band(e,s)
  if(cap)for(let i=2;i<n;i++)idx.push(e[0],e[i-1],e[i],s[0],s[i],s[i-1])
 }
 function ell(x,y,z,w,h,d,c,n=9,K=5,rot=0,rag=0){
  let lower=null
  const C=cos(rot),S=sin(rot)
  for(let k=0;k<=K;k++){
   const a=PI*(k/K-.5),r=cos(a),b=sin(a),row=[]
   for(let j=0;j<n;j++){
    const q=(j+(k%2)*.32)*tau/n,F=1+rag*sin(3*q+k*.8+x)*cos(5*q+z)
    const dx=r*w*F*cos(q),dz=r*d*F*sin(q)
    row.push(pt(x+C*dx+S*dz,y+b*h*(1+rag*.28*sin(x+q)),z-S*dx+C*dz,c,.86+.25*b+rag*.29*cos(q*3-k)))
   }
   if(lower)band(lower,row)
   lower=row
  }
 }
 function geometry(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
  return geo
 }
 function attach(parent,mat,name,cast=false){
  if(!p.length)return null
  const mesh=new T.Mesh(geometry(),mat);parent.add(mesh);mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true
  return mesh
 }
 return {pt,idx,band,quad,box,beam,ell,geometry,attach}
}
export function penumbra(){
 const N=2800,H=1950,p=new Uint8Array(N*H).fill(255)
 const tex=new T.DataTexture(p,N,H,T.RedFormat)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 function paint(x,z,w,d,strength=.7){
  x=x*.25-.5;z=z*.25-.5;w=w*.25+.52;d=d*.25+.52
  for(let j=max(0,Math.floor(z-d));j<=min(z+d,H-1);j++){
   let m=1-((j-z)/d)**2
   for(let i=max(0,Math.floor(x-w));i<=min(x+w,N-1);i++){
    const f=m-((i-x)/w)**2
    if(f>0){let q=i+j*N;p[q]=max(65,p[q]*(1-strength*f*f))}
   }
  }
 }
 return {paint,tex}
}
export function naturalMaterial(noise,style){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>('country-v1-'+style)
 m.onBeforeCompile=s=>{
  s.uniforms.mountains={value:noise}
  s.vertexShader='varying vec3 mass;varying vec3 planes;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 obj=vec4(position,1.);
   #ifdef USE_INSTANCING
   obj=instanceMatrix*obj;
   #endif
   mass=(modelMatrix*obj).xyz;
   planes=normalize(objectNormal);
  `)
  s.fragmentShader='uniform sampler2D mountains;varying vec3 mass;varying vec3 planes;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 cliff=mass.xz+mass.y*vec2(.64,.89);
    float boulder=texture2D(mountains,cliff*.00063).r;
    float fleck=texture2D(mountains,cliff*.0097).r;
    float grit2=texture2D(mountains,cliff*.0382).r;
    float mottle=boulder*.5+fleck*.34+grit2*.16;
    ${style==='stone'?`
     float bluff=mass.y+.094*mass.x-.036*mass.z+1.2*boulder+.34*fleck;
     float stripe=texture2D(mountains,vec2(dot(cliff,vec2(.08,.06)),bluff*1.7)/256.).r;
     float shelf=1.-smoothstep(.017,.081,abs(fract(bluff*.189)-.42));
     float split=smoothstep(.74,.91,texture2D(mountains,vec2(mass.z+mass.x*.7+fleck*.2,bluff*.086)/256.).r);
     float weather=clamp(abs(planes.y),0.,1.);
     diffuseColor.rgb*=max(.28,.45+.41*stripe+.83*mottle+.18*grit2-(1.-weather)*(.23*shelf+.29*split));
     diffuseColor.rgb*=mix(vec3(.72,.85,1.),vec3(1.18,1.06,.89),boulder);
    `:style==='leaf'?`
     float leaf=texture2D(mountains,cliff*.028).r;
     float floret=texture2D(mountains,cliff*.087+vec2(.004*leaf)).r;
     float sunlit=smoothstep(.44,.75,.68*leaf+.32*floret+.17*planes.y);
     diffuseColor.rgb*=.31+.84*mottle+.55*smoothstep(.26,.76,leaf);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.64,1.39,.88)+vec3(.033,.038,.004),sunlit);
     diffuseColor.rgb*=mix(vec3(.68,.85,.92),vec3(1.31,1.11,.68),fleck);
    `:`
     float grainAcross=texture2D(mountains,cliff*vec2(.006,.115)).r;
     float mottled=.78*mottle+.22*grainAcross;
     diffuseColor.rgb*=.46+1.02*mottled;
     diffuseColor.rgb*=mix(vec3(.76,.88,.98),vec3(1.15,1.07,.97),smoothstep(.21,.76,fleck));
     float blocks=clamp(1.-abs(planes.y)*1.05,0.,1.);
     float tier=mass.y*.86;
     vec2 brick=vec2((mass.x+mass.z)*.47+floor(tier)*.5,tier);
     vec2 edge=abs(fract(brick)-.5);
     float chip=smoothstep(.467,.498,max(edge.x,edge.y));
     diffuseColor.rgb*=1.-.22*chip*blocks*(1.-smoothstep(36.,165.,distance(cameraPosition,mass)));
    `}
  `)
 }
 return finishSurface(m,style==='stone'?'rock':style==='leaf'?'leaf':'town')
}
export function district(id,soil,salt=0){
 const [,X,Z]=pins[id],rng=random(14471+id*833+salt)
 const ground=(x,z)=>height(X+x,Z+z)
 const wet=(x,z)=>waterY(X+x,Z+z)
 const mark=(x,z,w,d,t)=>soil.paint(X+x,Z+z,w,d,t)
 const solid=(x,z,r,b,t)=>block(X+x,Z+z,r,b,t)
 const draw=batch()
 return {X,Z,id,rng,ground,wet,mark,solid,draw}
}
