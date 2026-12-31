import {distantBoughs} from './crown114.mjs.js'
// All tiers share the same six-vertex sprays. Extra fans fold away at
// their stems before the index buffer changes, also in the shadow pass.
import * as T from '../vendor/three.module.min.js'
export function standingCrown(full,leaf,low){
 const eye={value:new T.Vector3()},scale={value:1}
 const p=full.attributes.position,roots=[],ix=[[],[],[]]
 if(p.count%6||full.index.count!==p.count*2)throw Error('Unexpected canopy topology')
 for(let i=0;i<p.count;i+=6){
  const socket=i/6,rank=socket%2===1?0:socket%10===0?2:1
  const origin=new T.Vector3().fromBufferAttribute(p,i)
   .add(new T.Vector3().fromBufferAttribute(p,i+1)).multiplyScalar(.5)
  for(let j=0;j<6;j++)roots.push(...origin.toArray(),rank)
  for(let j=0;j<=rank;j++)for(let k=0;k<12;k++)ix[j].push(full.index.array[2*i+k])
 }
 const root=new T.Float32BufferAttribute(roots,4)
 const [near,mid,far]=ix.map(indices=>{
  const g=new T.BufferGeometry()
  for(const [key,a] of Object.entries(full.attributes))g.setAttribute(key,a)
  g.setAttribute('root108',root);g.setIndex(indices)
  g.boundingSphere=full.boundingSphere.clone()
  return g
 })
 const material=leaf.material.clone(),base=leaf.material.onBeforeCompile
 function uniforms(s){
  Object.assign(s.uniforms,{eye108:eye,quality108:scale})
  s.vertexShader='uniform vec3 eye108;uniform float quality108;\n'+s.vertexShader
 }
 function flex(s){
  uniforms(s)
  s.vertexShader='attribute vec4 root108;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec3 center108=instanceMatrix[3].xyz+.68*instanceMatrix[1].xyz;
   float d108=distance(center108,eye108)/quality108;
   float gain108=root108.w<.5 ? 1.-smoothstep(66.,119.,d108):
      root108.w<1.5 ? 1.-smoothstep(119.,188.,d108) : 1.-smoothstep(252.,417.,d108);
   float spread108=1.+smoothstep(60.,152.,d108)*.21+step(1.5,root108.w)*smoothstep(124.,212.,d108)*.21;
   transformed=root108.xyz+(transformed-root108.xyz)*spread108*gain108;
   #include <project_vertex>`)
 }
 material.onBeforeCompile=s=>{base(s);flex(s)}
 material.customProgramCacheKey=()=>'grove108'
 const shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:material.map,alphaTest:material.alphaTest,side:T.DoubleSide})
 shadow.onBeforeCompile=flex;shadow.customProgramCacheKey=()=>'grove108Depth'
 leaf.geometry=mid;leaf.material=material;leaf.customDepthMaterial=shadow
 // Grow the distant core under the leaves instead of flipping geometry.
 const core=low.material.clone()
 const {geometry,map}=distantBoughs()
 low.geometry=geometry
 core.map=map;core.alphaTest=.36;core.side=T.DoubleSide
 core.flatShading=false
 core.onBeforeCompile=s=>{
  uniforms(s)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    if(!gl_FrontFacing)normal=-normal;
    totalEmissiveRadiance+=.17*diffuseColor.rgb;`)
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   float d108=distance(instanceMatrix[3].xyz,eye108)/quality108;
   transformed*=smoothstep(158.,340.,d108);
   #include <project_vertex>`)
 }
 core.customProgramCacheKey=()=>'grove108Core'
 low.material=core;low.castShadow=false
 return {near,far,set(pos,q){eye.value.copy(pos);scale.value=q?1:.71}}
}
