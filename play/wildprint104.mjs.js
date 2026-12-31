import * as T from './vendor/three.module.min.js'
import {cropLens77} from './art/negative77.mjs.js'
// Stable fieldbook subjects. Use the render root, never the location, as evidence.
const subjects=[['龍貓'],['貓巴士'],['機械守衛'],['蝠魟'],
 ['綿羊',/^(綿羊|機棚牧羊|草原羊群|機棚羊群)/],['野鹿',/^(母鹿|幼鹿|野鹿)/],['野豬',/^(野豬|幼豬|山豬|豬徑・同行)/],
 ['莫納'],['白狼'],['木靈',/探頭的木靈/],['乙事主',/^乙事主・/],['雅克鹿',/^雅克鹿・/],['山獸神',/^林心湖・(白晝的訪客|夜行)/],
 ['黑貓',/^Port \/ black$/],['港口貓',/^Port \/ (tabby|pied|white|kit)/],['老狗',/^Port \/ jeff$/],
 ['小白影',/^草間的小白影/],['藍灰精靈',/^帶著橡實的藍灰朋友/],['小煤球',/探頭的小煤球/],['鼠客',/^藏在糖罐旁的鼠客/],['收信鳥',/^收信的小鳥/],
 ['銀背鷗',/銀背鷗|望台木柱上的海鷗/],['白鷺',/白鷺|沿湖涉禽/],['岩燕',/白腹岩燕/],['石鶇',/赭胸石鶇/],['黑鴉',/海風林的烏鴉/],['翼架燕',/^翼架燕 /],
 ['麻雀',/栗羽麻雀/],['長尾鶺鴒',/白眉長尾鶺鴒/],['金胸草雀',/^金胸草雀/],['溪尾燕',/^溪尾燕/],['冠羽山雀',/^冠羽山雀/],['雪眉岩鶺鴒',/^雪眉岩鶺鴒/],
 ['白鳥',/穿過花叢的白鳥|右肩棲鳥/],['風架鳥',/風架上的小鳥/],['田蝶',/花冠上的田蝶/],
 ['長鰭鯨',/^長鰭鯨$/],['青海龜',/^青海龜$/],['盾甲魚',/^(洄游)?盾甲魚$/],['水母',/珠傘水母|遠潮水母|水母浮庭/],['銀鯖',/灣口銀鯖/],['銀魚',/潮線銀魚/],['礁魚',/船肋間的礁魚/],['妹妹魚',/妹妹魚群/],['波妞',/^波妞・魚形/],
 ['狐松鼠',/樹根間的狐松鼠/],['鳥馬',/^鳥馬・/],['王蟲',/^潮甲獸｜|verified stock adult|shared canonical adult/],['幼王蟲',/^olive juvenile/],
 ['琥珀盾翅',/^琥珀盾翅・/],['碧尾細翅',/^碧尾細翅・/],['採孢蟲',/^採孢蟲・/],['青尾獵蟲',/^青尾獵蟲・/],
 ['無臉男']
]
export const species104=subjects.map(a=>a[0])
export const safe104=a=>Array.isArray(a)?[...new Set(a.filter(n=>species104.includes(n)))]:[]
const names=new Map()
function identify(o){
 const tag=o.userData.subject104
 if(tag)return species104.indexOf(tag)+1
 if(!o.name)return 0
 if(!names.has(o.name))names.set(o.name,subjects.findIndex(([,pattern])=>pattern?.test(o.name))+1)
 return names.get(o.name)
}
// At shutter only. A small ID pass shares the optical gate, mesh poses, depth
// and camera. Opaque scenery masks subjects. Do not derive depth from a JPEG.
export function watch104(renderer){
 let seen=new Set(),epoch=0,target
 const ink=new Map(),bytes=new Uint8Array(288*192*4)
 function paint(i){
  if(!ink.has(i))ink.set(i,new T.ShaderMaterial({
   side:T.DoubleSide, uniforms:{id104:{value:i/255}},
   vertexShader:`#include <common>
    #include <skinning_pars_vertex>
    void main(){
     #include <skinbase_vertex>
     #include <begin_vertex>
     #include <skinning_vertex>
     #include <project_vertex>
    }`,fragmentShader:'uniform float id104; void main(){gl_FragColor=vec4(id104,0.,0.,1.);}'
  }))
  return ink.get(i)
 }
 function scan(scene,camera,gate,room,eye){
  if(!scene||!camera)return []
  const original=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate,auto=renderer.autoClear
  const bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),portrait=(gate?.filmHeight===36)
  const w=portrait?192:288,h=portrait?288:192
  target??=new T.WebGLRenderTarget(w,h)
  target.setSize(w,h)
  function draw(world,camera){
   const cache=[],background=world.background,override=world.overrideMaterial
   const restore=gate?cropLens77(camera,gate):null
   const visit=(o,parent)=>{
    if(!o.visible)return
    const tag=parent||identify(o)
    if(o.material&&o.layers.test(camera.layers)){
     const m=o.material
     cache.push([o,m,o.layers.mask,o.onBeforeRender,o.onAfterRender])
     if(!o.isMesh||!Array.isArray(m)&&(!m.visible||m.opacity<.12||!m.depthTest||(!tag&&(!m.depthWrite||m.transparent&&m.opacity<.75))))o.layers.mask=0
     else{
      o.material=Array.isArray(m)?m.map(()=>paint(tag)):paint(tag)
      o.onBeforeRender=o.onAfterRender=noop
     }
    }
    for(const child of o.children)visit(child,tag)
   }
   try{
    world.background=null;world.overrideMaterial=null;visit(world,0)
    renderer.render(world,camera)
   }finally{
    for(const [o,m,mask,b,a] of cache){o.material=m;o.layers.mask=mask;o.onBeforeRender=b;o.onAfterRender=a}
    world.background=background;world.overrideMaterial=override;restore?.()
   }
  }
  try{
   renderer.setRenderTarget(target);renderer.shadowMap.autoUpdate=false
   renderer.autoClear=false;renderer.setClearColor(0,1);renderer.clear()
   draw(scene,camera)
   if(room&&eye){renderer.clearDepth();draw(room,eye)}
   renderer.readRenderTargetPixels(target,0,0,w,h,bytes)
   const counts=new Uint32Array(subjects.length+1)
   for(let i=0;i<bytes.length;i+=4)counts[bytes[i]]++
   return species104.filter((_,i)=>counts[i+1]>=40).sort((a,b)=>counts[species104.indexOf(b)+1]-counts[species104.indexOf(a)+1])
  }finally{
   renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadow;renderer.setClearColor(bg,alpha)
   renderer.setRenderTarget(original)
  }
 }
 function noop(){}
 return {load(a){epoch++;seen=new Set(safe104(a))},save:()=>[...seen],get revision(){return epoch},scan,
  register(a,id){if(id!==epoch)return []
   const fresh=safe104(a).filter(n=>!seen.has(n))
   for(const name of fresh)seen.add(name)
   return fresh}}
}
