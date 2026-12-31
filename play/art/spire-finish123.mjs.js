import * as T from '../vendor/three.module.min.js'
import {batch,tau} from '../sculpt.mjs.js'

// Local lamplight is evaluated on the real moving surfaces, in bookcase
// coordinates. No extra lights or shadow passes for the rest of the island.
export function finishTower(root){
 const toCase=new T.Matrix4().makeTranslation(-root.position.x,-root.position.y,-root.position.z)
 const installed=new Set()
 root.traverse(n=>{
  const m=n.material
  if(!m||installed.has(m)||m.isMeshBasicMaterial)return
  installed.add(m)
  m.customProgramCacheKey=()=>'folio-light123'
  m.onBeforeCompile=s=>{
   s.uniforms.case123={value:toCase}
   s.vertexShader='uniform mat4 case123;varying vec3 alcove123;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    alcove123=((case123*modelMatrix)*vec4(position,1.)).xyz;`)
   s.fragmentShader='varying vec3 alcove123;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 v123=alcove123;
    // Shaded returns and the deep rebate behind the book.
    float rebate123=smoothstep(.02,.51,v123.z)*smoothstep(1.39,1.5,v123.y);
    float cornice123=1.-smoothstep(.0,.17,abs(v123.y-2.97));
    outgoingLight*=1.-.46*rebate123-.19*cornice123;
    for(int side123=0;side123<2;side123++){
     vec3 ray123=vec3(side123==0?1.22:-1.22,2.80,-.45)-v123;
     float rr123=max(dot(ray123,ray123),.001);
     float lambert123=max(0.,dot(normal,mat3(viewMatrix)*ray123*inversesqrt(rr123)));
     float pool123=(.18+.82*lambert123)*(.92-.6*smoothstep(-.2,.14,ray123.y*-1.)) / (.18+rr123);
     outgoingLight+=diffuseColor.rgb*vec3(1.,.61,.26)*pool123*.85;
    }
    #include <opaque_fragment>`)
  }
 })
}
export function timber(){
 const m=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x231b15,shininess:18})
 return m
}
export function patina(){
 return new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x80623e,shininess:33})
}
export function handwork(parent,metal){
 const b=batch(),flame=batch(),gold=0xe1a842,bronze=0x82532f
 for(const s of [-1,1]){
  const x=1.22*s
  // Sconce arm comes down from the top rail, clear of the opening arc.
  b.beam([x,3.08,-.082],[x,3.08,-.45],.029,bronze,10)
  b.beam([x,3.08,-.45],[x,2.94,-.45],.022,gold,10)
  b.beam([x,2.91,-.45],[x,3,-.45],.127,bronze,16,.028)
  b.beam([x,2.66,-.45],[x,2.707,-.45],.075,bronze,16,.12)
  for(const y of [2.7,2.91])b.beam([x,y,-.45],[x,y+.015,-.45],.126,gold,16)
  for(let i=0;i<5;i++){
   const a=tau*i/5,dx=.095*Math.cos(a),dz=.095*Math.sin(a)
   b.beam([x+dx,2.705,-.45+dz],[x+dx,2.91,-.45+dz],.009,bronze)
  }
  flame.ell(x,2.806,-.45,.091,.129,.091,0xffde94,14,8)
  b.box(s*.69,1.464,-.115,.103,.021,.444,bronze)
  for(const y of [1.566,2.803,3.087]){
   b.ell(1.57*s,y,-.06,.046,.046,.034,gold,10,6)
  }
  if(s===1)for(const y of [1.311,1.369,2.99,3.053,3.179]){
   b.box(0,y,y>2?-.13:-.411,3.47,.014,.024,y===1.311?bronze:gold)
  }
 }
 b.attach(parent,metal,'書龕・銅條與雙燈',true)
 flame.attach(parent,new T.MeshBasicMaterial({vertexColors:true}),'書龕・琥珀燈芯')
}
