import * as T from '../vendor/three.module.min.js'
import {specimen} from './specimens.mjs.js'
import {tips} from './sockets.mjs.js'
import {finishSurface} from './weathering.mjs.js'
const {min,max,cos,sin,floor,ceil,abs}=Math
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const clock={value:0},wind85={value:1}
export const breeze=(t,strength=1)=>{clock.value=t;wind85.value=strength}
const geometryCache=new Map(),materials=new Map()
// Ink each blade, central rib and twig onto a private alpha atlas. Use the
// same geometry in the depth pass, so the dappling crosses the path below.
function frond(pine,bloom){
 const n=256,pixels=new Uint8Array(n*n*4),r=rng(8714+pine*321)
 function mark(x,y,angle,w,h,light,kind=0){
  const dx=cos(angle),dy=sin(angle),a=abs(w*dx)+abs(h*dy),b=abs(w*dy)+abs(h*dx)
  const tint=kind===1?[.51,.38,.32]:kind===2?[1.,.51,.39]:kind===3?[1.,.88,.7]:[.9+.09*r(),1.,.75+.2*r()]
  for(let j=max(0,floor(y-b));j<=min(n-1,ceil(y+b));j++){
   for(let i=max(0,floor(x-a));i<=min(n-1,ceil(x+a));i++){
    const q=((i-x)*dx+(j-y)*dy)/w,v=((j-y)*dx-(i-x)*dy)/h
    if(q*q+v*v*(1+(kind?0:abs(q)))>1)continue
    const m=(j*n+i)*4,k=light*(1.+.14*v+.08*q+(abs(v)<.1?.16:0))
    for(let l=0;l<3;l++)pixels[m+l]=min(255,tint[l]*k*255)
    pixels[m+3]=255
   }
  }
 }
 const twig=(x,y,a,L,h)=>mark(x+cos(a)*L/2,y+sin(a)*L/2,a,L*.56,h,.58,1)
 for(let i=0;i<8;i++){
  const sign=i%2?1:-1,H=7+22*i,span=74+42*sin(.62*i+.16),ang=Math.PI*.5-sign*(.91+.22*r())
  twig(127,H-9,Math.PI*.5,51,3.2-i*.34)
  twig(127,H,ang,span,1.7)
  const m=pine?24:13
  for(let j=0;j<m;j++){
   const t=(j+.85)/m,x=127+cos(ang)*span*t,y=H+sin(ang)*span*t,A=ang+(j%2?1:-1)*(.53+.94*r())
   const len=pine?17+r()*22:15+20*r(),width=pine?2+3.5*r():9+6*r()
   twig(x,y,A,len,.76)
   mark(x+cos(A)*len*.75,y+sin(A)*len*.75,A,len*.71,width,.47+.23*t+.25*r()+i*.009)
   if(!pine&&j%3===2)mark(x,y,A+2.2,15,10,.46+.34*r())
  }
  if(bloom&&i>0){
   const u=127+cos(ang)*span*.8,v=H+sin(ang)*span*.8
   for(let q=0;q<15;q++)mark(u+r()*33-16,v+r()*26-11,q,7,5,.95,r()<.82?2:3)
  }
 }
 for(let q=0;q<22;q++)mark(126+42*sin(q)*r(),177+r()*63,1.46+.8*cos(q),pine?14:19,pine?4:10,.65+.32*r())
 // Retain the silhouette in lower mip levels without black fringe.
 const copy=pixels.slice()
 for(let i=n+1;i<n*n-n-1;i++)if(!copy[i*4+3])
  for(const off of [1,-1,n,-n,n+1,n-1,-n+1,-n-1]){
   let j=(i+off)*4
   if(copy[j+3]){pixels.set(copy.subarray(j,j+3),i*4);break}
  }
 const map=new T.DataTexture(pixels,n,n,T.RGBAFormat)
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=2;map.needsUpdate=true;return map
}
export function leaves(kind='Oak'){
 const k=kind==='Fir'?'Fir':kind==='Blossom'?'Blossom':'Oak'
 if(materials.has(k))return materials.get(k)
 const mat=new T.MeshLambertMaterial({map:frond(k==='Fir',k==='Blossom'),vertexColors:true,alphaTest:.32,side:T.DoubleSide})
 mat.name='葉脈・'+k
 mat.onBeforeCompile=s=>{
  s.uniforms.breeze47=clock;s.uniforms.wind85=wind85
  s.vertexShader='uniform float breeze47,wind85;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
    vec3 pivot47=instanceMatrix[3].xyz;
    vec3 twig85=(modelMatrix*vec4(pivot47,1.)).xyz;
    float gust85=.58+.61*smoothstep(-.49,.99,sin(dot(twig85.xz,vec2(.176,.063))-breeze47*1.53));
    float beat47=sin(-breeze47*1.91+twig85.x*.32+twig85.z*.106+position.y*2.7);
    transformed.x+=wind85*uv.y*uv.y*gust85*(.017*beat47+.006*sin(breeze47*2.63+position.x*7.));
    transformed.z+=wind85*uv.y*.008*beat47;
    transformed.y-=wind85*uv.y*uv.y*.005*gust85;
   #endif`)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   if(!gl_FrontFacing)normal=-normal;
   float rim85=1.-abs(dot(normal,normalize(vViewPosition)));
   totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.099,.113,.088),vec3(.325,.252,.063),rim85*rim85);`)
 }
 mat.userData.shared47=mat.map.userData.shared47=true
 materials.set(k,mat);return mat
}
function wood(){
 if(!materials.has('Stem')){
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  finishSurface(mat,'bark');mat.userData.shared47=true;materials.set('Stem',mat)
 }
 return materials.get('Stem')
}
// Curved sprays face both up and out, with bent normals shared across the
// mass of each crown. No torso-sized, opaque polyhedron inside the leaves.
export function sprays(type='Oak0',level=0){
 const key=type+level
 if(geometryCache.has(key))return geometryCache.get(key)
 const pine=type==='Fir2',low=type==='Hedge'||type==='Ivy',r=rng(3217+19*level+type.charCodeAt(0)),verts=[],ns=[],cols=[],uv=[],I=[]
 let sockets=tips[type]
 if(low){
  sockets=[]
  for(let i=0;i<(type==='Hedge'?19:8);i++){
   const a=i*2.399,h=r()*.67,rad=(1-h*.68)*(.33+r()*.49)
   sockets.push([rad*cos(a),h,rad*sin(a),a])
  }
 }
 function fan(u,v,w,A,s,l,fall,light){
  const m=verts.length/3,ds=sin(A),dc=cos(A),tilt=sin(fall),reach=cos(fall),k=2
  for(let i=0;i<=k;i++)for(let side of [-1,1]){
   const t=i/k,p=l*(t-.19),width=side*s*(.81+.19*sin(Math.PI*t))
   const x=u+dc*p*reach-ds*width,z=w+ds*p*reach+dc*width
   const y=v+(p*tilt+(sin(t*Math.PI)-.15)*l*.152)*(low?1:pine?.24:.39)
   const N=new T.Vector3(x*.61,(low?.87:.49)+(t-.3)*.37,z*.61).normalize()
   verts.push(x,y,z);ns.push(...N.toArray())
   const lum=light*(.59+.65*t)*(.84+.16*r())
   cols.push(lum*(.93+v*.21),lum*(.96+.078*v),lum*(1.13-.27*v));uv.push(side*.5+.5,t)
  }
  I.push(m,m+1,m+2,m+1,m+3,m+2,m+2,m+3,m+4,m+3,m+5,m+4)
 }
 for(let i=0;i<sockets.length;i++){
  const [x,y,z,A]=sockets[i]
  if(level===1&&i%3===1||level===2&&i%4!==3)continue
  let w=low?.53:pine?.31*max(.33,1-y*.71):.384
  w*=level===2?1.83:level===1?1.35:1
  const light=(low?.91:pine?.73+y*.70:.73+y*.88)*(.74+.43*r())
  for(let j=0;j<(level?1:low?1:2);j++){
   const o=j?-1:1
   const a=A+o*(.27+r()*.89),S=w*(.84+r()*.39),angle=pine?-.56+r()*.63:(low?.51:.02)+r()*1.12
   fan(x*.87,y-.018,z*.87,a,S,S*(low?1.57:1.9),angle,light)
  }
 }
 const g=new T.BufferGeometry()
 for(const [k,a] of [['position',verts],['normal',ns],['color',cols],['uv',uv]])g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))
 g.setIndex(I);g.computeBoundingSphere();g.userData.shared47=true
 g.userData.lowLeaves=low
 geometryCache.set(key,g);return g
}
const tmp=new T.Object3D(),color=new T.Color()
export function scatter(parent,geo,rows,mat,title,shadows=true){
 if(!geo||!rows.length)return
 const unit=new T.InstancedMesh(geo,mat,rows.length)
 for(let i=0;i<rows.length;i++){
  // Indexed rows share position, size and colour. Optional rotation
  // columns need no iterator or temporary tuple in this hot instancing loop.
  const row=rows[i]
  tmp.position.set(row[0],row[1],row[2]);tmp.scale.set(row[3],row[4],row[5])
  tmp.rotation.set(row[8]??0,row[7]??0,row[9]??0,'YXZ')
  tmp.updateMatrix();unit.setMatrixAt(i,tmp.matrix);unit.setColorAt(i,color.set(row[6]))
 }
 unit.name=title;unit.castShadow=shadows;unit.receiveShadow=true
 unit.computeBoundingSphere();parent.add(unit);return unit
}
export function plantation(parent,plants,mirrorLayer=0){
 const parts=[]
 for(const key of ['Oak0','Oak1','Fir2','Hedge','Ivy','Blossom']){
  const rows=plants.filter(a=>a[0]===key).map(a=>a.slice(1))
  if(!rows.length)continue
  const geo=specimen(key)
  const stem=geo&&scatter(parent,geo,rows.map(v=>{let a=v.slice();a[6]=0x74503b;return a}),wood(),'枝幹')
  const t=key==='Blossom'?'Ivy':key,L=key==='Fir2'?'Fir':key
  const leaf=scatter(parent,sprays(t),rows,leaves(L),'細葉・'+key)
  if(mirrorLayer){if(stem)stem.layers.enable(mirrorLayer);if(leaf)leaf.layers.enable(mirrorLayer)}
  parts.push({stem,leaf,t})
 }
 return distance=>{
  for(const {stem,leaf,t} of parts){
   if(stem)stem.visible=distance<1100
   leaf.visible=distance<(stem?1100:600)
   leaf.castShadow=distance<245
   leaf.geometry=sprays(t,distance<190?0:distance<462?1:2)
  }
 }
}
export function talus(parent,rows,mat){
 const result=[]
 for(const key of new Set(rows.map(r=>r[0]))){
  const g=specimen(key)
  if(g)result.push(scatter(parent,g,rows.filter(r=>r[0]===key).map(r=>r.slice(1)),mat,'斷岩・'+key))
 }
 return result
}
