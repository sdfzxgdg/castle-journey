import * as T from '../vendor/three.module.min.js'
import {grassLens96} from './grass-lens96.mjs.js'
import {feedingPatch} from './forage96.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {harvest52} from './beni-soil.mjs.js'
import {districts77} from './meadow77-survey.mjs.js'
import {specimen77} from './meadow77-plants.mjs.js'
import {bedStages77} from './meadow77-edges.mjs.js'
import {resident77} from './meadow77-stream.mjs.js'

const {min,max,abs}=Math
const key77={grass:1,reed:1,oat:1,rush:1,daisy:1,spike:1,dye:2,rock:0,chip:0}
export function leaf77(type,uniforms){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=> 'meadow77-'+type
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='attribute float reach77; uniform float gust77,clock77,cut77; uniform vec3 forage96;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 soil77=(modelMatrix*instanceMatrix[3]).xyz;
   float far77=distance(soil77,cameraPosition);
   float taper77=1.-smoothstep(reach77*.71,reach77,far77);
   transformed*=taper77;
   ${type?`
   float tip77=max(0.,position.y);
   float pass77=sin(dot(soil77.xz,vec2(.176,.039))-clock77*2.38)
     +.41*sin(dot(soil77.xz,vec2(.53,.122))-clock77*4.79);
   float gust85=sin(dot(soil77.xz,vec2(.176,.063))-clock77*1.53+.63*sin(soil77.z*.21-clock77*.43));
   float bow85=smoothstep(-.28,1.,gust85)*min(1.55,gust77);
   // A short tuft offers less leverage than a long stem. Keep one
   // wavefront across both, anchored at the soil even in the strongest gust.
   float bend77=.62+.38*smoothstep(.11,.76,instanceMatrix[1].y);
   float push77=(gust77*(.041+.057*pass77)+.19*bow85)*tip77*tip77*taper77*bend77;
   transformed.y-=tip77*min(.23,push77*push77*1.22);
   vColor.rgb*=mix(vec3(.46,.53,.47),vec3(1.21,1.14,.97),smoothstep(.0,.79,tip77));
   vColor.rgb+=vColor.rgb*vec3(.24,.18,.057)*min(1.,tip77)*bow85;
   ${type==='oat'?`
   // A low lens can pass straight through a roadside seed head. Deflect
   // the upper stalk about its collar in metres. Use the resting head
   // for clearance so the wind cannot repeatedly trigger the bend.
   if(far77<1.22 && tip77>.18){
    vec2 size92=vec2(length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    float gap92=distance(soil77+vec3(0.,size92.x*.734,0.),cameraPosition);
    float bend92=.94*(1.-smoothstep(.19,.59,gap92))*smoothstep(.18,.527,tip77);
    float c92=cos(bend92),s92=sin(bend92);
    vec2 joint92=vec2(.18,0.);
    transformed.yz=joint92+mat2(c92,s92,-s92,c92)*((transformed.yz-joint92)*size92)/size92;
    push77*=c92*c92;
   }
   `:''}
   vec2 slope77=vec2(.91,.412);
   transformed.xz+=push77*vec2(dot(normalize(instanceMatrix[0].xz),slope77),dot(normalize(instanceMatrix[2].xz),slope77));
   `:''}
   ${type===1||type==='oat'?`
   // The seed patch is clipped short at the centre and bent outward
   // around the edge. Keep the roots fixed and distant vegetation intact.
   if(far77<22. && abs(soil77.y-forage96.y)<.76 && instanceMatrix[1].y<1.2){
    vec2 wet96=soil77.xz-forage96.xz;
    float d96=dot(wet96,wet96);
    if(d96<5.29){
     // Tall seed heads lean from further away than low sedges. Leave
     // the short fringe standing to avoid a conspicuous bare circle.
     float tall96=smoothstep(.29,.67,instanceMatrix[1].y);
     float press96=(1.-smoothstep(.57+.74*tall96,2.76+2.53*tall96,d96))*(1.-smoothstep(17.,22.,far77));
     vec2 lay96=wet96*inversesqrt(.12+d96);
     float h96=max(0.,transformed.y);
     vec2 side96=vec2(dot(instanceMatrix[0].xz,lay96),dot(instanceMatrix[2].xz,lay96));
     vec2 denom96=max(vec2(.003),vec2(dot(instanceMatrix[0].xz,instanceMatrix[0].xz),dot(instanceMatrix[2].xz,instanceMatrix[2].xz)));
     transformed.xz+=.72*side96/denom96*instanceMatrix[1].y*h96*press96;
     transformed.y-=.90*h96*press96;
     vColor.rgb*=1.-.22*press96;
    }
   }
   `:''}
   ${type===1||type==='oat'?grassLens96('soil77','far77'):''}
   ${type===2?`
   float trim77=cut77*(.86+.14*sin(soil77.z*.65+soil77.x*.54));
   vColor.rgb=mix(vColor.rgb,vec3(.141,.169,.035),smoothstep(.13,.78,trim77)*smoothstep(.58,.81,position.y));
   transformed.y*=1.-.65*trim77;
   `:''}
  `)
  if(type)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal*=faceDirection;
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.085,.079,.026)*(1.-abs(normal.z));
  `)
 }
 return type?mat:finishSurface(mat,'rock')
}

function range(kind,idx){
 // Interleaved draw distances avoid one hard LOD line across the hillside.
 const seed=(Math.imul(idx+5942,2654435761)>>>0)/4294967296
 if(kind==='chip')return 6.7+5.7*seed
 if(kind==='rock')return 12+17*seed
 if(kind==='dye')return 9+22*seed**2
 if(kind==='daisy'||kind==='spike')return 9+17.5*seed**2
 if(kind==='oat'||kind==='rush')return 10+19.8*seed**2
 return 6.4+14.8*seed**4
}
const xyz=new T.Vector3(),m=new T.Matrix4(),color=new T.Color()
function stream(parent,kind,rows,material){
 const g=specimen77(kind)
 const reach=new T.InstancedBufferAttribute(new Float32Array(rows.length),1)
 reach.setUsage(T.DynamicDrawUsage)
 g.setAttribute('reach77',reach)
 const mesh=new T.InstancedMesh(g,material,rows.length)
 mesh.name='物候・'+kind;mesh.receiveShadow=true
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.setColorAt(0,color);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 parent.add(mesh)
 const distances=Float32Array.from(rows,(_,index)=>range(kind,index))
 return (eye,quality)=>{
  let count=0
  for(let i=0;i<rows.length;i++){
   const row=rows[i],dx=row[0]-eye.x,dz=row[2]-eye.z,dy=row[1]-eye.y
   const far=distances[i]*(quality?1:.684)
   if(dx*dx+dy*dy+dz*dz>(far+2.4)**2)continue
   const [x,y,z,w,h,d,a,c,k]=row
   m.makeRotationY(a).scale(xyz.set(w,h,d)).setPosition(x,y,z)
   mesh.setMatrixAt(count,m)
   mesh.setColorAt(count,color.setHex(c).multiplyScalar(k))
   reach.array[count++]=far
  }
  mesh.count=count;mesh.visible=!!count
  if(!count)return
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor,reach]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize)
   attr.needsUpdate=true
  }
  mesh.computeBoundingSphere()
  mesh.boundingSphere.radius+=.41
 }
}

export function meadow77(scene){
 const uniforms={forage96:feedingPatch(scene),gust77:{value:0},clock77:{value:0},cut77:{value:0}}
 const materials=[0,1,2].map(type=>leaf77(type,uniforms))
 const ground=finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'soil')
 const eye=new T.Vector3(),last=new T.Vector3()
 function* build(d,root){
  const {soilwork,records}=yield* bedStages77(d)
  soilwork.attach(root,ground,'轍肩・表土與草根')
  const update=[]
  for(const [kind,rows] of records){
   yield
   update.push(stream(root,kind,rows,materials[key77[kind]]))
  }
  let previous
  last.set(1e6,0,0)
  return (pos,t,quality,still)=>{
   uniforms.clock77.value=still?0:t
   uniforms.gust77.value=still?0:min(1.75,max(.2,daylight.wind))
   uniforms.cut77.value=d.id===16?harvest52():0
   eye.copy(pos).sub(root.position)
   if(eye.distanceToSquared(last)<4&&quality===previous)return
   for(const paint of update)paint(eye,quality)
   last.copy(eye);previous=quality
  }
 }
 return resident77(scene,districts77.map(d=>({
  x:d.X,y:d.Y,z:d.Z,w:d.reach,d:d.reach,h:54,
  name:d.name+'・路肩與植群',build:root=>build(d,root)
 })))
}
