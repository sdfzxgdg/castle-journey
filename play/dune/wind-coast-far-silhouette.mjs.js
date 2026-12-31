// The two distant meshes sample the same ordered rails of the supplied
// shell. Spatial clustering used to merge neighbouring plates, leaving
// detached bright strips across the gaps. Keep one connected skin and
// project the measured seam coordinates onto it instead.
function coastShell(T,stock,detail){
 const {geo,mat}=stock.parts[0],p=geo.attributes.position,c=geo.attributes.color
 if(stock.armor!==13||p.count<13*56)return {geo:geo.clone(),mat}
 const positions=[],colors=[],stations=[],indices=[]
 const rows=detail?[0,1,2,3,4,5,6,7,8,9,10,11,12]:[0,1,3,6,9,12]
 const cuts=detail?[0,1,2,3,4,5,6]:[0,1,3,5,6]
 const width=cuts.length
 // Source grid is 13 plates x 7 sections x 8 samples. Keep the actual
 // shoulder and dorsal contour. The leading edge has no previous plate.
 function ring(k,lead=false){
  const first=stations.length
  for(const j of cuts){
   const b=k*56+j*8,i=b+(lead?1:3)
   const shoulder=!detail&&(j===1||j===5),inner=j===1?i+8:i-8
   positions.push(p.getX(i),shoulder?.69*p.getY(i)+.31*p.getY(inner):p.getY(i),p.getZ(i))
   // Area-weighted diffuse: the bright rim occupies only a thin stripe.
   // Never spread its full colour across a whole plate on distant meshes.
   for(const get of [c.getX,c.getY,c.getZ]){
    const at=n=>get.call(c,b+n)
    colors.push((.28*at(1)+.55*at(2)+.09*at(3)+.08*at(4))*(j===0||j===6?.67:1))
   }
   stations.push(lead?-.82:k)
  }
  if(first)for(let j=0;j<width;j++){
   const a=first-width+j,b=first-width+(j+1)%width
   indices.push(a,b,a+width,a+width,b,b+width)
  }
 }
 if(detail)ring(0,true)
 for(const k of rows)ring(k)
 // Face each end away from the body and use the crown as the fan centre.
 const last=stations.length-width,mid=(width-1)/2
 for(let j=1;j<width-1;j++){
  const a=(mid+j)%width,b=(mid+j+1)%width
  indices.push(mid,b,a,last+mid,last+a,last+b)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('seam97',new T.Float32BufferAttribute(stations,1))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 return {geo:g,mat}
}

// One varying for both distant levels. Fade toward the integrated colour
// when a plate spans less than two screen pixels. No extra pass or texture.
export function coastFinish(material){
 material.onBeforeCompile=s=>{
  s.vertexShader='attribute float seam97;varying float station97;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n station97=seam97;')
  s.fragmentShader='varying float station97;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float footprint97=clamp(fwidth(station97),.002,1.);
   float crest97=abs(fract(station97+.5)-.5);
   float rim97=1.-smoothstep(.03,.10+.45*footprint97,crest97);
   float readable97=1.-smoothstep(.28,.78,footprint97);
   diffuseColor.rgb*=vec3(1.)+vec3(1.44,.98,.52)*(rim97-.13-.45*footprint97)*readable97;`)
 }
}
// A cluster simplifier used to collapse several lens sockets into one grey
// triangle. Retain each of the 14 centres and its measured rim in both LODs.
function farEyes(T,source,detail){
 const {position:p,color:c}=source.geometry.attributes
 const stride=p.count/14,P=[],C=[],I=[]
 // The source for the distant contour is always the 4 by 7 sample eye.
 if(stride!==29)return {geo:source.geometry.clone(),mat:source.material}
 for(let k=0;k<14;k++){
  const base=k*stride,pole=base+stride-1,j=P.length/3
  const put=(i,s,f)=>{
   for(const get of [p.getX,p.getY,p.getZ])P.push(get.call(p,pole)+(get.call(p,i)-get.call(p,pole))*s)
   C.push(c.getX(pole)*f,c.getY(pole)*f,c.getZ(pole)*f)
  }
  put(pole,1,1.09)
  const n=detail?6:3
  for(let a=0;a<n;a++){
   put(base+7+a*6/n,detail?1.08:1.24,detail?.72:.93)
   I.push(j,j+a+1,j+(a+1)%n+1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere()
 return {geo,mat:source.material}
}
function reduced(T,stock,detail){
 const eyes={geometry:stock.parts[1].geo,material:stock.parts[1].mat}
 return {parts:[coastShell(T,stock,detail),farEyes(T,eyes,detail)]}
}
export function adultFarSilhouette(T,stock){return reduced(T,stock,true)}
export function adultHorizonContour(T,stock){return reduced(T,stock,false)}
