// First flight otherwise links these programs over the entrance and lake.
// Use the actual outdoor lights and colour target. Do not draw off-screen
// geometry, move the player, or reparent a single live scene object.
import * as T from '../vendor/three.module.min.js'
export function flightPrograms(renderer,world,view){
 const targets=new Set(['月泉門楣與升降台','升降口飛石','白砂峽口・侵蝕岩架','五管・爐煙','林間石窟・垂蕨','岩隘・石縫附生葉與苔團','斷岩・Granite13','fern','tuft','bush'])
 // A reverse look from the forest sees the coast across the bay. Include
 // the distinct sail, pennant and wing programs from those render passes.
 const reverse=new Set(['Hillside / port','Meadow into faded gate / real rooted shoulder','Landmark/Belfry','迎賓簾','紅豬海岬・海蝕','港灣迴旋坡','U 旗','風蝕銅甲・錯縫承重板','port92.reef.3','路旁・grass','紙燈暈'])
 const birds=new Set(['左翼','胸脊與尾羽'])
 // The floating skyline is visible from both the forest and the port.
 // Link one representative per actual material/mesh variant before first flight.
 // This only queues programs. No offscreen geometry or texture upload.
 const skyline=new Set(['月泉門楣與升降台','升降口飛石','飛行石晶核','渾儀銅環','內環風口的券石和雙窗','內城牆上的垂根','寶銅屋面與側窗','古樹・林陰・3','千年樹・綿延的根脈','高空樹冠','七層城壁的草露臺'])
 const approach=new Set(['繞城雲帶','水霧','石渠飛泉','shade','地形水域 5910','樹根潭・連續溪床','外谷・高地紡布風場','紡布風車','水渠反光','心湖・遠冠','林間石窟・傾斜的岩棚','林間岩隘・片理','林間岩隘・片理・濕溪露頭','零葉','根瘤・苔毯','Faded patched sail 4','Inset upper joint','白崖海岬・海蝕','港繩・纜索','Port / running clock','Port / sea shutters'])
 // Looking out of the first arch links a second, clipped terrain shader.
 // Pick one mesh per lake material while we already have the scene open.
 const lake=renderer.shadowMap.enabled?new T.Group():null
 const shore=new Set(['高湖・片岩山嘴與汲水階','石灘・冷杉與楓樹','洗石・7250'])
 let ground=false
 const layers=new Set()
 const masonry=new Set(),batch=new T.Group()
 world.traverse(obj=>{
  if(!obj.isMesh)return
  const label=obj.name||obj.parent?.name||''
  const mat=obj.material
  if(lake){
   if(shore.delete(obj.name))lake.children.push(obj)
   if(!ground&&obj.geometry?.basin47){lake.children.push(obj);ground=true}
  }
  if(mat&&!Array.isArray(mat)&&(/^[0-4]\d · /.test(label)||skyline.has(label)||approach.has(label)||
    (!label&&['grove108Core','garden-rock-wall|world47|town'].includes(mat.customProgramCacheKey()))||
    ['round','timber','bark','rock','limb'].includes(label)&&mat.isMeshLambertMaterial)){
    const id=[mat.type,mat.isShaderMaterial?mat.uuid:mat.customProgramCacheKey(),!!obj.isInstancedMesh,!!obj.instanceColor,mat.side,mat.vertexColors,!!mat.map,mat.transparent,!!mat.alphaTest,!!mat.flatShading].join('/')
    if(!layers.has(id)){layers.add(id);batch.children.push(obj)}
  }
  // Town trim shares geometry but instance colours and texture flags
  // produce different programs. Warm one representative per variant.
  if((!obj.name||obj.name==='block')&&obj.geometry?.attributes?.position?.count===24&&obj.material?.isMeshLambertMaterial){
   const m=obj.material, program=m.customProgramCacheKey()
   if(program==='onBeforeCompile(){}|world47|town'||program==='block|world47|town'){
    const id=[program,!!obj.isInstancedMesh,!!obj.instanceColor,m.side,m.vertexColors,!!m.map,m.transparent,!!m.alphaTest,!!m.flatShading].join('/')
    if(!masonry.has(id)){masonry.add(id);batch.children.push(obj)}
    return
   }
  }
  if(reverse.delete(obj.name)||
     (birds.has(obj.name)&&obj.parent?.name.startsWith('繫船柱上的銀背鷗')&&birds.delete(obj.name))){
   batch.children.push(obj);return
  }
  if(!targets.has(obj.name))return
  if(obj.name==='fern'&&obj.material.customProgramCacheKey()!=='fern')return
  if(obj.name==='tuft'&&obj.material.customProgramCacheKey()!=='woodBlade77')return
  if(obj.name==='bush'&&obj.material.customProgramCacheKey()!=='forestSpray114')return
  if(obj.name.startsWith('斷岩')&&!obj.material.customProgramCacheKey().endsWith('|world47|rock'))return
  targets.delete(obj.name)
  batch.children.push(obj)
 })
 renderer.compile(batch,view,world)
 if(lake&&ground){
  // WebGLRenderer reads global planes at render entry, not at compile().
  // Use an empty pass with clearing disabled. No texture or geometry uploads.
  const empty=new T.Scene(),mirror=new T.PerspectiveCamera()
  const planes=renderer.clippingPlanes,clear=renderer.autoClear
  mirror.layers.set(8)
  try{
   renderer.autoClear=false
   renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),0)]
   renderer.render(empty,mirror)
   renderer.compile(lake,mirror,world)
  }finally{
   renderer.clippingPlanes=planes
   renderer.autoClear=clear
  }
 }
 batch.children.length=0
}
