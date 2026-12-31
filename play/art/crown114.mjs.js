// Fixed lobes in each tree's own frame, including a top fan for overhead flight.
import * as T from '../vendor/three.module.min.js'
function clusters(){
 const pixels=new Uint8Array(128*128*4)
 let seed=778
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function dab(x,y,r,light){
  for(let j=Math.max(0,Math.floor(y-r));j<Math.min(128,y+r);j++)
   for(let i=Math.max(0,Math.floor(x-r));i<Math.min(128,x+r);i++){
    const u=(i-x)/r,v=(j-y)/r,h=1-u*u-v*v
    if(h<0)continue
    const k=(i+j*128)*4,g=light*(.76+.18*Math.sqrt(h)+.16*v-.05*u+next()*.12)
    pixels[k]=Math.min(255,g*(.86+y*.0016))
    pixels[k+1]=Math.min(255,g)
    pixels[k+2]=Math.min(255,g*(1.14-y*.0024))
    pixels[k+3]=255
   }
 }
 for(let j=0;j<37;j++){
  const a=j*2.399,r=Math.sqrt((36-j)/36)*45,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r
  const glow=133+y*.54+next()*49+(45-r)*.6
  dab(x,y,10+next()*5,glow*.83)
  for(let k=0;k<29;k++){
   const b=k*2.399,d=12*Math.sqrt(next())
   dab(x+Math.cos(b)*d,y+Math.sin(b)*d,1+next()*5,glow*(.91+next()*.25))
  }
 }
 // Bleed olive into transparent texels so distant mipmaps have no black fringe.
 for(let k=0;k<pixels.length;k+=4)if(!pixels[k+3]){
  pixels[k]=171;pixels[k+1]=180;pixels[k+2]=154
 }
 const patch=new T.DataTexture(pixels,128,128)
 patch.magFilter=T.LinearFilter;patch.minFilter=T.LinearMipmapLinearFilter
 patch.generateMipmaps=true;patch.needsUpdate=true
 return patch
}
export function distantBoughs(){
 const p=[],n=[],uv=[],indices=[]
 for(let i=0;i<4;i++){
  const a=i*2.094,c=Math.cos(a),s=Math.sin(a),end=i===3
  const offset=end?0:.32,tilt=end?1:.66+i*.065,h=end?.46:i%2?.07:-.12
  for(const y of [-1,1])for(const x of [-1,1]){
   const z=offset-y*tilt
   p.push(c*z-s*x*.99,h+y*(end?.18:1.02),s*z+c*x*.99)
   n.push(c*.44-s*x*.55,.84+y*.55,s*.44+c*x*.55)
   uv.push((1+x)*.5,(1+y)*.5)
  }
  const j=i*4
  indices.push(j,j+2,j+1,j+2,j+3,j+1)
 }
 const g=new T.BufferGeometry()
 for(const [key,values,size] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(values,size))
 g.setIndex(indices);g.computeBoundingSphere()
 return {geometry:g,map:clusters()}
}
// Each old tree cap shrinks around its own branch before the leaf fans take over.
export function lakeBoughs(mesh,tips){
 const positions=mesh.geometry.attributes.position,base=[]
 if(positions.count!==tips.length*54)throw Error('lake cap topology')
 for(const p of tips)for(let k=0;k<54;k++)base.push(...p)
 mesh.geometry.setAttribute('tip114',new T.Float32BufferAttribute(base,3))
 const before=mesh.material.onBeforeCompile,mat=mesh.material=mesh.material.clone(),eye={value:new T.Vector3()}
 mat.onBeforeCompile=function(s,r){
  before.call(this,s,r)
  s.uniforms.lakeEye114=eye
  s.vertexShader='attribute vec3 tip114;uniform vec3 lakeEye114;\n'+s.vertexShader.replace('#include <project_vertex>',`
    transformed=mix(tip114,transformed,smoothstep(234.,475.,distance(tip114,lakeEye114)));
    #include <project_vertex>`)
 }
 mat.customProgramCacheKey=()=>'lakeBoughs114'
 mesh.castShadow=false
 return p=>eye.value.copy(p)
}

// A hedge keeps its original sockets, wind and branch directions across levels.
// Thin only once the discarded sprays have folded to zero, including shadows.
const sprays114=new WeakMap()
export function forestSprays(mesh,eye){
 const g=mesh.geometry
 if(!sprays114.has(g)){
  const p=g.attributes.position,root=[],index=[]
  if(p.count%6||g.index.count!==p.count*2)throw Error('forest spray topology')
  for(let i=0;i<p.count;i+=6){
   const keep=(i/6)%3===0
   const v=new T.Vector3().fromBufferAttribute(p,i).lerp(new T.Vector3().fromBufferAttribute(p,i+1),.5)
   for(let k=0;k<6;k++)root.push(v.x,v.y,v.z,keep?1:0)
   if(keep)for(let k=0;k<12;k++)index.push(g.index.array[i*2+k])
  }
  const pair=[0,1].map(sparse=>{
   const geo=new T.BufferGeometry()
   for(const [name,a] of Object.entries(g.attributes))geo.setAttribute(name,a)
   geo.setAttribute('stem114',new T.Float32BufferAttribute(root,4))
   geo.setIndex(sparse?index:g.index)
   geo.computeBoundingSphere();geo.boundingSphere.radius+=.86
   return geo
  })
  sprays114.set(g,pair)
 }
 const [dense,sparse]=sprays114.get(g)
 mesh.geometry=dense
 const before=mesh.material.onBeforeCompile,mat=mesh.material=mesh.material.clone()
 function fold(s){
  s.uniforms.eye114=eye
  s.vertexShader='uniform vec3 eye114; attribute vec4 stem114;\n'+s.vertexShader.replace('#include <project_vertex>',`
   float a114=smoothstep(72.,154.,distance((modelMatrix*instanceMatrix[3]).xyz,eye114));
   transformed=stem114.xyz+(transformed-stem114.xyz)*(1.+a114*mix(-1.,.41,stem114.w));
   #include <project_vertex>`)
 }
 mat.onBeforeCompile=function(s,r){before.call(this,s,r);fold(s)}
 mat.customProgramCacheKey=()=>'forestSpray114'
 const depth=mesh.customDepthMaterial=new T.MeshDepthMaterial({map:mat.map,alphaTest:mat.alphaTest,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
 depth.onBeforeCompile=fold;depth.customProgramCacheKey=()=>'forestSprayDepth114'
 return sparse
}
