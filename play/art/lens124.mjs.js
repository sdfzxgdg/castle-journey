import * as T from '../vendor/three.module.min.js'
// Keep the source visible in darkness. The chip, shade and corolla have
// different optical responses and all use the existing scene lights.
export function runwayGlass(){
 const lamp=new T.MeshPhongMaterial({vertexColors:true,specular:0xffe9c5,shininess:46})
 lamp.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float cosine124=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   float lens124=cosine124*cosine124;
   totalEmissiveRadiance+=(.18+.87*lens124)*diffuseColor.rgb;
   diffuseColor.rgb*=.33;
  `)
 }
 return lamp
}
export function sporeGlass(){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float view124=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
   totalEmissiveRadiance+=diffuseColor.rgb*(.32+.53*view124*view124);
   diffuseColor.rgb*=.41;
  `)
 }
 return mat
}
