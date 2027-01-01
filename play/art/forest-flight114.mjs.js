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
 const masonry=new Set(),batch=new T.Group()
 world.traverse(obj=>{
  if(!obj.isMesh)return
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
 batch.children.length=0
}
