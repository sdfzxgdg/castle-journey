// Unwrap the wood down the living centre line. The chart ends on the
// original transport frame with an integer number of repeats. The seam
// shares both position and shading normal, not texture coordinates.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
export function beginGirth(b){
 b.girth={uv:[],joins:[]}
 return b
}
export function endGirth(b,o){
 const {uv,joins}=b.girth,geo=o.geometry
 const n=geo.attributes.normal
 if(uv.length!==2*n.count)throw Error('古杉展開座標缺漏')
 const p=new T.Vector3(),q=new T.Vector3()
 for(let i=0;i<joins.length;i+=2){
  const a=joins[i],c=joins[i+1]
  p.fromBufferAttribute(n,a).add(q.fromBufferAttribute(n,c)).normalize()
  n.setXYZ(a,p.x,p.y,p.z);n.setXYZ(c,p.x,p.y,p.z)
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 b.girth=null
}
export function ancientGrain(sky=false){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> sky?'sky-bole-52':'stream-cedar-52'
 mat.onBeforeCompile=s=>{
  const {grain,crown,duff52}=charts47()
  Object.assign(s.uniforms,{rind52:{value:grain},moss52:{value:crown},burr52:{value:duff52}})
  s.vertexShader='varying vec2 skin52;varying vec3 girth52;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   skin52=uv; girth52=(modelMatrix*vec4(position,1.)).xyz;
  `)
  s.fragmentShader='varying vec2 skin52;varying vec3 girth52;uniform sampler2D rind52,moss52,burr52;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   // Two different fields: riven bark follows the root, moss faces
   // skylight and grows in pockets. Never infer slope from a flat face.
   vec3 smooth52=inverseTransformDirection(normal,viewMatrix);
   vec3 g52=girth52-vec3(6450.,184.,2915.);
   vec2 soil52=g52.xz+g52.y*vec2(-.37,.613);
   vec4 crack52=texture2D(moss52,soil52*.213);
   vec4 damp52=texture2D(burr52,soil52*.643+.087*crack52.rg);
   vec2 cut52=skin52+(.081*crack52.rg+.019*damp52.rg);
   vec4 slab52=texture2D(rind52,cut52);
   vec4 fibre52=texture2D(rind52,cut52*vec2(3.,2.49)+slab52.rg*.043);
   vec4 tuft52=texture2D(moss52,soil52*1.37+.051*damp52.rg);
   float slope52=smoothstep(-.26,.81,smooth52.y);
   float pocket52=.41*crack52.a+.31*damp52.b+.32*tuft52.a+.39*slope52+.18*slab52.a;
   float felt52=smoothstep(.645,1.01,pocket52);
   float dampness52=1.-smoothstep(.21,2.49,g52.y-.053*(6450.-girth52.x)+crack52.a*.75);
   vec3 fibrous52=diffuseColor.rgb*vec3(.94,1.05,1.07);
   fibrous52*=.315+.746*slab52.b+.427*fibre52.b+.193*crack52.b;
   vec3 green52=mix(vec3(.021,.039,.017),vec3(.174,.238,.043),smoothstep(.23,.78,.42*slab52.a+.61*crack52.b+.12*tuft52.b));
   green52*=.412+.64*tuft52.b+.52*damp52.a+.27*slope52;
   diffuseColor.rgb=mix(fibrous52,green52,.94*felt52)*(.973-.211*dampness52);
   ${sky?`   // The distant boughs are 30–70 metres thick. Resolve the long,
   // cracked flutes before transitioning to the existing close bark.
   vec2 arbourUV52=skin52*vec2(.316,.287);
   vec4 banks52=texture2D(moss52,arbourUV52*.684);
   vec2 coarseUV52=skin52*vec2(.479,.46)+.175*banks52.rg;
   float swirl52=sin(skin52.y*1.159+sin(skin52.x*1.09)*1.4);
   vec2 warp52=vec2(.255*swirl52+.118*sin(skin52.y*.811+skin52.x*.689),.113*swirl52);
   vec4 groove52=texture2D(rind52,coarseUV52+warp52);
   float twist52=skin52.x+.32*swirl52+.29*(groove52.b-.47)+.38*(banks52.a-.42);
   float furrow52=.5+.5*cos(6.283185*twist52);
   float inner52=smoothstep(.565,.94,furrow52);
   float fissure52=clamp(.24+1.64*(groove52.b-.31)+.42*(banks52.a-.39),.11,1.2);
   vec3 grainTint52=mix(vec3(.89,.937,.98),vec3(1.46,1.29,1.18),fissure52);
   vec3 highTimber52=mix(fibrous52*grainTint52,green52,.721*felt52*felt52);
   float peak52=.24+.31*smoothstep(.16,.57,groove52.b)+.38*banks52.b+.337*fissure52+.301*furrow52;
   highTimber52*=.94*peak52*(.531+.239*fissure52+.508*inner52);
   float sap52=.286*pow(max(.0,1.-abs(dot(normal,normalize(vViewPosition)))),2.)+.097*fissure52;
   diffuseColor.rgb=mix(diffuseColor.rgb,highTimber52+vec3(.124,.079,.04)*sap52,smoothstep(1026.,1335.,girth52.y));`:''}
   // Derive tangents in the actual unwrapped coordinates, including
   // slanting sides and the underside of the arch.
   vec3 dx52=dFdx(-vViewPosition),dy52=dFdy(-vViewPosition);
   vec2 u52=dFdx(skin52),v52=dFdy(skin52);
   vec3 t52=cross(dy52,normal),b52=cross(normal,dx52);
   vec3 tx52=t52*u52.x+b52*v52.x,ty52=t52*u52.y+b52*v52.y;
   vec2 ridges52=(slab52.rg-.5)*1.026+.627*(fibre52.rg-.5);
   ridges52=mix(ridges52,.715*(tuft52.rg+damp52.rg-1.),felt52);
   ${sky?'ridges52+=vec2(.329*sin(6.283185*twist52),0.)+.66*(groove52.rg-.5);':''}
   normal=normalize(normal+(tx52*ridges52.x+ty52*ridges52.y)*inversesqrt(max(1.e-17,max(dot(tx52,tx52),dot(ty52,ty52)))));
  `)
 }
 return mat
}
