import * as T from '../vendor/three.module.min.js'
// Use the same scene lighting, shadows and fog as the party. The custom
// shaders supply only pigment, weave and seams. Keep their animation uniforms
// by reference, including the ones shared with the first-person view.
function dressLight(mat){
 const lib=T.ShaderLib.lambert
 const rigged=!!mat.uniforms.joints
 const transform=rigged?(mat.uniforms.kind?'bone*vec4(position,1.)':'skinned(bone)'):'vec4(position,1.)'
 const localNormal=rigged?'mat3(bone)*normal':'normal'
 const vertex=mat.vertexShader
 mat.lights=true;mat.fog=true
 Object.assign(mat.uniforms,T.UniformsUtils.clone(lib.uniforms))
 mat.vertexShader=`
  #include <common>
  #include <shadowmap_pars_vertex>
  #include <fog_pars_vertex>
  varying vec3 vViewPosition, vNormal;
 `+vertex.replace(/}\s*$/,`
  vec4 worldPosition=modelMatrix*${transform};
  vec3 transformedNormal=normalMatrix*(${localNormal});
  vec4 mvPosition=modelViewMatrix*${transform};
  vNormal=normalize(transformedNormal);
  vViewPosition=-mvPosition.xyz;
  #include <shadowmap_vertex>
  #include <fog_vertex>
 }`)
 const pigment=mat.fragmentShader.replace('void main()','void garmentPaint(out vec4 painted)')
  .replace('gl_FragColor','painted').replace('#include <colorspace_fragment>','')
 // The small embroidered and metal accents keep a restrained highlight,
 // oriented by the same directional source instead of the viewing angle.
 const accents=`
  vec3 keyDirection134(){
   #if NUM_DIR_LIGHTS > 0
    return directionalLights[0].direction;
   #else
    return vec3(0.);
   #endif
  }
 `
 mat.fragmentShader=lib.fragmentShader.replace('void main() {',accents+pigment+'\nvoid main() {')
  .replace('#include <color_fragment>', 'garmentPaint(diffuseColor);')
}
export function fieldLight(skin,base,rig){
 const changed=new Set()
 const blockers=[]
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 depth.onBeforeCompile=s=>{
  s.uniforms.travelPalette={value:rig.palette}
  s.vertexShader='attribute vec4 ids;attribute vec4 mix4; uniform mat4 travelPalette[32];\n'+s.vertexShader.replace('#include <begin_vertex>',
   'mat4 J=travelPalette[int(ids.x)]*mix4.x+travelPalette[int(ids.y)]*mix4.y+travelPalette[int(ids.z)]*mix4.z+travelPalette[int(ids.w)]*mix4.w;vec3 transformed=(J*vec4(position,1.)).xyz;')
 }
 skin.traverse(o=>{
  if(!o.isMesh)return
  if(/^(Olive hood|Fulled wool|Sunseed satchel|Lantern sleeve|Shearling|crown|08 .*Hide|10 )/.test(o.name)){
   if(o.geometry.attributes.ids)o.customDepthMaterial=depth
   blockers.push(o)
  }
  const mat=o.material
  if(!mat||mat.side===T.BackSide)return
  o.receiveShadow=true
  if(!mat.isShaderMaterial||changed.has(mat)||!mat.fragmentShader.includes('#include <colorspace_fragment>'))return
  changed.add(mat)
  dressLight(mat)
 })
 const footprint=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  uniforms:{amount:{value:.32}},
  vertexShader:'varying vec2 x;void main(){x=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 x;uniform float amount;void main(){float h=1.-smoothstep(.0,1.,dot(x,x));gl_FragColor=vec4(.077,.054,.038,h*h*amount);}'
 }))
 footprint.name='step shade';footprint.visible=false;base.add(footprint)
 const shade=base.children.filter(o=>o.name==='step shade'&&o!==footprint)
 return ({inside,quality},near,crossing,ride,z)=>{
  const cast=!!quality&&!near&&!inside&&!ride
  for(const o of blockers)o.castShadow=cast
  footprint.visible=!near&&!crossing&&!ride&&shade.length===2&&z.air<.82
  if(footprint.visible){
   const a=shade[0],b=shade[1]
   const lift=Math.min(a.position.y,b.position.y)
   footprint.position.set(.012*z.shift,lift+.002,.015)
   footprint.scale.set(.965+.12*z.weight,1,.791+.12*z.weight)
   footprint.rotation.set((a.rotation.x+b.rotation.x)*.5,0,Math.max(-.39,Math.min(.39,Math.atan2(b.position.y-a.position.y,.158))))
   footprint.material.uniforms.amount.value=(inside?.26:cast?.24:.34)*(1-z.air)
  }
 }
}


// A common scene-light response for the traveller's painted head and every
// companion. A broad sky/ground bounce reads through the fringe. It is
// proportional to the actual local irradiance, never a constant emissive term.
// Narrow highlights roll off without whitening the eyes or tinting black ink.
// The carved lids and nose have steep normals. Blend only the front of the
// cheek with the broader head curvature. No change to geometry or expression.
export function softFace134(source){
 return source.replace('#include <beginnormal_vertex>',`
  #include <beginnormal_vertex>
  float pad134=smoothstep(48.,104.,position.z)*(1.-smoothstep(65.,102.,abs(position.y+31.)));
  vec3 oval134=normalize(vec3(position.x*.0108,(position.y+17.)*.008,1.));
  objectNormal=normalize(mix(objectNormal,oval134,.54*pad134));
 `)
}
export function litPortrait103(source){
 // Feather the facial terminator. A 20 cm face spans only a few shadow
 // texels on the world map. Preserve cast occlusion without a one-texel
 // black stripe across the cheeks. Retain the real light's colour/direction.
 const wrap=T.ShaderChunk.lights_lambert_pars_fragment.replace(
  'saturate( dot( geometryNormal, directLight.direction ) )',
  'smoothstep(-.49,1.,dot(geometryNormal,directLight.direction))')
 const shadow=T.ShaderChunk.lights_fragment_begin.replace(
  'directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius,',
  'directionalLightShadow.shadowIntensity*.43, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius*2.15,')
 return source.replace('#include <lights_lambert_pars_fragment>',wrap)
  .replace('#include <lights_fragment_begin>',shadow).replace('#include <lights_fragment_end>',`
   #include <lights_fragment_end>
   float sky103=max(0.,dot(irradiance,vec3(.2126,.7152,.0722)))*RECIPROCAL_PI;
   float bounce103=.98/(1.+1.75*sky103);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce103*
     mix(irradiance*RECIPROCAL_PI,vec3(sky103),.23)*vec3(1.05,.98,.95);
   reflectedLight.directDiffuse*=.55;
   // Local contact shade on the face surface, independent of camera rotation.
   // The brow recedes under the hood. The underside of the jaw contacts the
   // collar even in diffuse skylight. Keep the eye catchlights clear.
   float front135=smoothstep(18.,65.,faceDepth);
   float brow135=1.-smoothstep(212.,281.,pt.y-.12*abs(pt.x));
   float jaw135=smoothstep(335.,373.,pt.y+.003*pt.x*pt.x);
   float cavity135=front135*(.11+.18*shadeHood)*brow135;
   vec3 contact135=1.-vec3(.87,.95,1.)*(front135*.26*jaw135+cavity135);
   reflectedLight.indirectDiffuse*=contact135;
   reflectedLight.directDiffuse*=contact135;
 `).replace('#include <opaque_fragment>',`
   // Ease the sunlit highlights into display range, without dividing by
   // dark or zero pigment values around ink and the edge of the chin.
   // Leave headroom for the warm film stock and bloom in art/finish.
   // One gain on all three channels preserves the cheek and lip colours.
   float max135=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
   float peak135=max(0.,max135-.43);
   float shoulder135=.43+peak135/(1.+peak135/.275);
   outgoingLight*=min(1.,shoulder135/max(max135,.43));
   #include <opaque_fragment>
 `)
}

// Keep each hand-painted fibre pattern in the albedo pass. The scene then
// supplies its real lamps, sky, directional shadows and fog, as for the coat.
export function hairLight104(key,uniforms,inputs,vertex,paint){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 mat.customProgramCacheKey=()=>key+'-hair104'
 mat.onBeforeCompile=h=>{
  Object.assign(h.uniforms,uniforms)
  h.vertexShader=inputs+'\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex)
  h.fragmentShader=paint+'\n'+h.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   diffuseColor.rgb*=max(hairDye104(),vec3(0.));
  `)
 }
 return mat
}
