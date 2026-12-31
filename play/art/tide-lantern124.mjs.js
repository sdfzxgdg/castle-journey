import * as T from '../vendor/three.module.min.js'
import {immersed} from './reef.mjs.js'
import {cos,sin,tau} from '../sculpt.mjs.js'

// Porcelain lamps share the original coral batch. A translucent core is
// suggested with a low emission floor, leaving the flanks and edges lit.
export function milkGlass(){
 const m=immersed(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
  shininess:29,specular:0x87a7a5}),'pearl')
 const previous=m.onBeforeCompile
 m.onBeforeCompile=function(s,r){
  previous.call(this,s,r)
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float facing124=clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
   vec3 glaze124=diffuseColor.rgb;
   totalEmissiveRadiance+=glaze124*(.19+.46*facing124)+vec3(.118,.094,.052)*pow(facing124,6.);
   diffuseColor.rgb*=.51;
  `)
 }
 return m
}
// Cast collars carry the scalloped crown. The lamps sit between the
// ribs, inside the existing 1.37 m guard radius of the lateral pillars.
export function beacon(b,P,x,top){
 const axis=(lo,hi,r,t,color)=>b.beam(P(x,lo,2.45),P(x,hi,2.45),r,color,12,t,false)
 for(const [lo,hi,r,t,c] of [
  [-2.19,-1.94,.86,.965,0x80502e],[-1.94,-1.77,.965,.886,0xf2c878],
  [-1.77,-1.27,.886,.868,0x245458],[-1.27,-1.16,.88,.92,0xd79a51],
  [-1.16,-.64,.92,1.029,0x477e75],[-.64,-.36,1.03,1.16,0x9d6532],
  [-.36,-.22,1.16,1.135,0xedb867],[-.22,.01,1.135,.813,0x315757],
  [1.06,1.21,.565,.412,0xf3c974],[1.21,1.53,.412,.05,0x9e6639]
 ])axis(top+lo,top+hi,r,t,c)
 for(let i=0;i<6;i++){
  const a=i*tau/6
  const point=(r,h,offset=0)=>P(x+r*cos(a+offset),top+h,2.45+r*sin(a+offset))
  const L=point(.976,-.115,-.42),R=point(.976,-.115,.42),M=point(.993,.121),T=point(.867,.73)
  b.quad(L,M,R,point(1.065,-.21),0x3d746b)
  b.quad(L,T,R,M,0xba8141)
  b.beam(M,T,.057,0xffda89,4,.026,false)
  b.beam(T,point(.532,1.114),.033,0xc89457,4,.041,false)
 }
 for(let j=1;j<4;j++){
  const h=top-1.65-(top+26)*j/4,r=.87+.28*j/4
  axis(h-.27,h,r,r+.118,0x375e53)
  axis(h,h+.147,r+.118,r+.081,0xc2874a)
  axis(h+.147,h+.3,r+.081,r,0x86562d)
 }
}
