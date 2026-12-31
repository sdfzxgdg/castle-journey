import {leaves,sprays} from './art/canopy.mjs.js'
import {specimen} from './art/specimens.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
// Small, batched metric building blocks. Local origin follows each district.
// One instanced submission per material and level, distance gating done by district.
import {visibility} from './sight.mjs.js'
import {forestEntrance} from './forest-lod.mjs.js'
import {height,block} from './atlas.mjs.js'
const {sin,cos,abs,hypot,min,max,PI,sqrt,pow}=Math
export function dice(seed=27193){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rng=dice(545)
function grad(T,vertices,indices,normals,colors,uv){
 const g=new T.BufferGeometry()
 function add(k,a,n=3){g.setAttribute(k,new T.Float32BufferAttribute(a,n))}
 add('position',vertices);g.setIndex(indices)
 if(normals)add('normal',normals);else g.computeVertexNormals()
 if(colors)add('color',colors);if(uv)add('uv',uv,2)
 return g
}
// Paint a cut-out branch, once, entirely from veins and almond leaf pairs.
function sprayMap(T,mode){
 const n=192,rgba=new Uint8Array(n*n*4)
 function lance(x,y,dx,dy,w,l){
  let d=Math.hypot(dx,dy),a=dx/d,b=dy/d
  for(let j=max(0,Math.floor(min(y,y+dy)-w));j<=min(n-1,max(y,y+dy)+w);j++){
   for(let i=max(0,Math.floor(min(x,x+dx)-w));i<=min(n-1,max(x,x+dx)+w);i++){
    let t=((i-x)*a+(j-y)*b)/d,u=(i-x)*b-(j-y)*a
    if(t<0||t>1||abs(u)>w*(.04+sin(PI*t)**.78))continue
    let s=l*(.72+.24*t+(u>0?.035:0)),k=(j*n+i)*4
    rgba[k]=min(255,s);rgba[k+1]=min(255,s*1.02);rgba[k+2]=.91*s;rgba[k+3]=255
   }
  }
 }
 const fern=mode==='fern'
 lance(94,0,2,189,2.2,213)
 for(let sign of [-1,1])for(let i=0;i<(fern?23:9);i++){
  let f=i/(fern?23:9),x=95+f,y=3+f*163+rng()*6,span=(fern?68:62)*(.46+.65*sin(f*PI+.45))*(.84+.2*rng())
  let dx=sign*span,dy=18+rng()*14
  if(fern)lance(x,y,dx,dy,4.2,202+rng()*53)
  else{
   lance(x,y,dx,dy,1.4,143)
   for(let q=0;q<8;q++){
    let t=(q+.3)/9
    lance(x+t*dx,y+t*dy,sign*(13+14*rng()),(q%2?1:-1)*(15+12*rng()),6+4*rng(),181+rng()*74)
   }
  }
 }
 lance(96,160,1,32,7,251)
 const tex=new T.DataTexture(rgba,n,n)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
function clusters(T){
 const v=[],idx=[],n=[],col=[],uv=[]
 for(let i=0;i<95;i++){
  const a=i*2.39996,h=1-2*(i+.5)/95,w=sqrt(1-h*h),r=.7+rng()*.32
  let x=w*cos(a)*r,y=h*r,z=w*sin(a)*r,side=.25+rng()*.27
  const A=rng()*PI*2,u=cos(A),b=sin(A),t=rng()*.88+.08
  const k=v.length/3
  for(let j=0;j<4;j++){
   const l=(j===1||j===2?1:-1)*side,m=(j>1?1:-1)*side
   v.push(x+l*u-m*b*t,y+m*(1-t*.58),z+l*b+m*u*t)
   n.push(x,.65+.26*y,z);uv.push(j===1||j===2?1:0,j>1?1:0)
   const g=(.8+.38*y)*(.9+.2*rng())*(j>1?1.15:.8);col.push(g,g,g*.93)
  }
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 return grad(T,v,idx,n,col,uv)
}
function fern(T){
 const v=[],idx=[],norm=[],uv=[],col=[]
 for(let i=0;i<9;i++){
  let a=i*2.4,r=.48+.6*rng(),h=1.19-.6*r,u=sin(a),w=cos(a)
  for(let j=0;j<=5;j++){
   let t=j/5,dx=r*(.45*t+.55*t*t),dy=h*(1.55*t-.69*t*t)-.32*t**4
   for(let k of [-1,1]){
    v.push(u*dx+w*k*.22,dy,w*dx-u*k*.22);norm.push(.2*u,1,.2*w);uv.push(k>0?1:0,t)
    col.push(.24+.88*t,.32+.78*t,.25+.56*t)
   }
   let p=v.length/3-2
   if(j)idx.push(p-2,p-1,p,p,p-1,p+1)
  }
 }
 return grad(T,v,idx,norm,col,uv)
}
function patch(T,n,thin=0){
 let v=[],idx=[],col=[],ns=[]
 for(let i=0;i<n;i++){
  let x=rng()*2-1,z=rng()*2-1,a=rng()*6.28,h=.4+.6*rng(),r=(thin?.041:.077)*(.65+.55*rng()),k=v.length/3
  for(let j=0;j<5;j++){
   let t=j===4?1:j<2?0:.63,d=(j%2===1?r:-r)*(1-t*t)
   v.push(x+cos(a)*d+.22*t*t*sin(a),h*t,z+sin(a)*d-.23*t*t*cos(a))
   ns.push(.15*cos(a),.85,.15*sin(a));col.push(.28+.98*t,.3+.78*t,.2+.63*t)
  }
  idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
 }
 return grad(T,v,idx,ns,col)
}
function profile(T,g,amt,shape){
 const a=g.attributes.position,C=[]
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
  let n=sin(11*x+2*z)*cos(5*y-7*z)+.62*sin(4*y+3*x+7*z)
  let l=1+amt*n
  if(shape==='bark')l=1+.076*cos(7*Math.atan2(z,x))
  a.setXYZ(i,x*l,y*(shape==='bark'?1:l),z*l)
  let tone=(shape==='bark'?.74+y*.35:.82+y*.35)*(.92+.11*n)
  C.push(tone,tone,tone)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();return g
}
import {forestSedge77} from './art/botany77.mjs.js'
export function materials(T,tex){
 const time={value:0}
 const kit={},geom={
  block:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,12),ring:new T.TorusGeometry(1,.077,6,30),
  ball:new T.SphereGeometry(1,16,10),tip:new T.CylinderGeometry(.04,1,1,8),
  timber:profile(T,new T.CylinderGeometry(.68,1,1,11,2),.1,'bark'),
  bark:profile(T,new T.CylinderGeometry(.77,1,1,21,4),.05,'bark'),
  bush:profile(T,new T.IcosahedronGeometry(1,2),.098,'bush'),
  rock:profile(T,new T.DodecahedronGeometry(1,0),.123,'stone'),
  limb:new T.CylinderGeometry(.52,1,1,6),leaves:clusters(T),fern:fern(T),tuft:patch(T,30),rush:patch(T,22,true)
 }
 const cut=sprayMap(T,'leaves'),pinna=sprayMap(T,'fern')
 const map=new Uint8Array(64*64*4)
 for(let k=0;k<4096;k++){
  let d=hypot((k%64-31.5)/32,(Math.floor(k/64)-31.5)/32)
  map.set([255,255,255,Math.floor(180*max(0,1-d*d)**2)],k*4)
 }
 const shadow=new T.DataTexture(map,64,64);shadow.magFilter=T.LinearFilter;shadow.needsUpdate=true
 geom.shade=new T.PlaneGeometry(2,2).rotateX(-PI/2)
 for(let [name,g] of Object.entries(geom)){
  let foliage=['tuft','rush','leaves','fern'].includes(name),leaf=name==='leaves',bark=['bark','timber','limb'].includes(name)
  const mat=name==='shade'?new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-3,side:T.DoubleSide}):
   new T.MeshLambertMaterial({vertexColors:!!g.attributes.color,side:T.DoubleSide,map:leaf?cut:name==='fern'?pinna:null,alphaTest:leaf?.34:name==='fern'?.27:0})
  if(name!=='shade'){
   mat.customProgramCacheKey=()=>name
   mat.onBeforeCompile=s=>{
    s.uniforms.arcGrain={value:tex};s.uniforms.arcTime=time
    s.vertexShader='varying vec3 vp;uniform float arcTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    ${foliage?'transformed.x+=.043*sin(arcTime*1.76+vp.z*.85+vp.x*.46)*max(0.,position.y+.12);':''}`)
    s.fragmentShader='varying vec3 vp; uniform sampler2D arcGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 b=vp.xz+vec2(vp.y*.64,vp.y);
    ${bark?'b=vec2(vp.x+vp.z+.12*sin(vp.y*2.),vp.y*.17);':''}
    float speck=texture2D(arcGrain,b*.087).r*.55+texture2D(arcGrain,b*.019).r*.45;
    diffuseColor.rgb*= ${bark?'.54+speck*.96':foliage?'.78+speck*.5':'.74+.51*speck'};
    ${bark?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.166,.057),smoothstep(.63,.87,speck)*.68);':''}
    ${foliage?'diffuseColor.rgb*=1.25;':''}
    if(vp.x>5151.7&&vp.x<5164.4&&vp.z>4517.5&&vp.z<4528.4&&vp.y<21.5){
     vec2 offset=vec2(mod(vp.x-5152.5,3.)-1.5,vp.z-4521.4);
     float lamp=exp(-dot(offset,offset)*.31-.62*abs(vp.y-19.83));
     diffuseColor.rgb*=vec3(1.43,1.17,1.02)+vec3(1.82,1.11,.48)*lamp;
    }`)
   }
  }
  if(bark||name==='bush'||name==='rock'||name==='block')finishSurface(mat,bark?'bark':name==='bush'?'leaf':name==='rock'?'rock':'town')
  kit[name]={g,mat}
 }
 kit.tuft.wood=forestSedge77()
 // Very thin grass scatters light to both sides. A camera facing a
 // back-face should not get a black, stiff strip against sunlit soil.
 kit.tuft.meadow=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 kit.tuft.meadow.customProgramCacheKey=()=> 'woodBlade77'
 kit.tuft.meadow.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    normal*=faceDirection;`)
 }
 const leafCluster=level=>sprays('Hedge',level).clone().translate(0,-.48,0).scale(1.15,1.49,1.14)
 kit.bush={g:leafCluster(0),simple:leafCluster(1),mat:leaves()}
 kit.leaves={g:leafCluster(1),simple:leafCluster(2),mat:leaves()}
 // Sub-decimetre river shingle keeps the weathered material. At this
 // scale a full outcrop mesh was the largest single draw in the forest.
 kit.shingle={g:kit.rock.g,mat:kit.rock.mat}
 if(specimen('Granite15')){
  kit.rock.simple=kit.rock.g
  kit.rock.g=specimen('Granite15')
 }
 kit.bark.simple=profile(T,new T.CylinderGeometry(.77,1,1,11,2),.05,'bark')
 kit.ball.simple=new T.SphereGeometry(1,8,6)
 kit.round.simple=new T.CylinderGeometry(1,1,1,7)
 return {kit,time}
}
export function atelier(T,scene,kit,X,Z,seed,ao,channel){
 const rand=dice(seed),pick=a=>a[Math.floor(a.length*rand())],batches=new Map(),group=new T.Group()
 group.position.set(X,0,Z);scene.add(group)
 const h=(x,z)=>height(X+x,Z+z)
 const hit=(x,z,r,top,bottom=-3)=>block(x+X,z+Z,r,h(x,z)+bottom,h(x,z)+top)
 const obj=new T.Object3D(),Y=new T.Vector3(0,1,0),axis=new T.Vector3(),c=new T.Color()
 let mute=false
 const push=(name,color,dist)=>{
  const {x,y,z}=obj.position,{x:w,y:ht,z:d}=obj.scale
  if(name==='block'&&ht>3&&w>5&&d>4&&ht<50){
   ao.stamp(channel,x,z,w*.61+1.7,d*.61+1.7,.44,true)
   ao.stamp(channel,x+ht*.38,z+ht*.37,w*.66+1,d*.66+1,.29,true)
  }
  if(name==='bark'&&w>.17){
   ao.stamp(channel,x,z,Math.max(2,3.86*w),Math.max(1,4.1*w),.69)
  }
  if(name==='rock'&&w>.49)ao.stamp(channel,x,z,w*1.9,d*2,.48)
  if(name==='bush'&&w>.5){
   const q=y-h(x,z)
   ao.stamp(channel,x+q*.43,z+q*.42,w*1.76,d*1.67,q<2?.41:.22)
  }
  if(mute)return
  const k=name+'-'+dist
  if(!batches.has(k))batches.set(k,{name,dist,m:[],rgb:[]})
  const b=batches.get(k)
  obj.updateMatrix();b.m.push(...obj.matrix.elements);c.set(color);b.rgb.push(c.r,c.g,c.b)
 }
 const add=(name,x,y,z,w,l,d,color,ry=0,rx=0,rz=0,far=0)=>{
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,l,d);push(name,color,far)
 }
 const beam=(name,x,y,z,u,v,w,r,color,far=0)=>{
  axis.set(u-x,v-y,w-z);let len=axis.length()
  if(len<.001)return
  obj.position.set((x+u)/2,(y+v)/2,(z+w)/2);obj.scale.set(r,len,r)
  obj.quaternion.setFromUnitVectors(Y,axis.normalize());push(name,color,far)
 }
 const box=(x,y,z,w,l,d,color,ry=0,rx=0,rz=0,far=0)=>add('block',x,y,z,w,l,d,color,ry,rx,rz,far)
 const line=(x,y,z,u,v,w,r,col,far=0)=>beam('round',x,y,z,u,v,w,r,col,far)
 const shade=(x,z,r,d=r,color=0x272519,off=.028)=>add('shade',x,h(x,z)+off,z,r,1,d,color)
 const rock=(x,z,r,yScale=1,color=0x66665c,moss=false)=>{
  const y=h(x,z),a=rand()*3
  add('rock',x,y,z,r,r*yScale,r*.8,color,a,.11,.23)
  if(moss)add('bush',x,y+r*yScale*.49,z,r*.84,r*yScale*.53,r*.69,pick([0x597e36,0x405d32,0x7e943c]),a,.13,.19,300)
  if(r>.63)hit(x,z,r*.79,r*yScale)
 }
 const finish=()=>{
  const all=[],mask=visibility(T,X,Z),forest=channel===1&&forestEntrance(group)
  for(const {name,m,rgb,dist} of batches.values()){
   const {g,mat,wood}=kit[name],mesh=new T.InstancedMesh(forest&&wood?wood:g,forest&&wood?kit[name].meadow:mat,rgb.length/3)
   mesh.instanceMatrix.array.set(m);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(rgb),3)
   mesh.castShadow=!['shade','leaves','tuft','rush','fern'].includes(name)
   if(channel===1&&['timber','bark','bush','limb','rock','shingle'].includes(name))mesh.layers.enable(7)
   mesh.receiveShadow=name!=='shade';mesh.name=name;mesh.computeBoundingSphere();group.add(mesh)
   if(forest)forest.add(mesh,kit[name].simple,dist)
   else all.push([mesh,dist,mask.filter(mesh,dist,false)])
  }
  batches.clear()
  return (p,q,camera)=>{
   const d=hypot(p.x-X,p.z-Z)
   group.visible=d<(q?2700:1750)
   if(!group.visible)return
   if(forest)return forest.update(p,q,camera,d)
   const refresh=mask.moved(camera,q)
   for(const [m,lim,pick] of all){
    const active=!lim||d<lim*(q?1:.7)+143
    const g=kit[m.name]
    if(g.simple)m.geometry=(!q||d>275)?g.simple:g.g
    if(active&&pick&&refresh)pick(p,d<84&&camera.position.y<208)
    m.visible=active&&m.count>0
   }
  }
 }
 return {add,beam,box,line,shade,rock,pick,rand,group,hit,h,finish,set mute(flag){mute=flag}}
}
