// Directional transmission through the actual seeded island crown. Sweep
// from the sky down so an outer leaf casts shade into the *other* forks,
// including the D8 garden canopy. Only used in the vertex stage.
import * as T from '../vendor/three.module.min.js'
import {daylight} from '../almanac.mjs.js'
import {skyBase} from '../atlas.mjs.js'
const {max,min,ceil,floor,exp}=Math
const side=96,high=36,step=16,bottom=1296,row=side*side
const at=(x,z,h)=>x+side*z+h*row
export function crownLight(primary){
 const density=new Float32Array(row*high),rgba=new Uint8Array(4*row*high)
 function volume(x,y,z,w,h,d,mass){
  const u=x/step+side*.5-.5,v=z/step+side*.5-.5,l=(y-bottom)/step-.5
  w/=step;h/=step;d/=step
  for(let k=max(0,ceil(l-h));k<=min(high-1,l+h);k++){
   const j=(k-l)*(k-l)/(h*h)
   for(let b=max(0,ceil(v-d));b<=min(side-1,v+d);b++){
    const q=j+(b-v)*(b-v)/(d*d)
    if(q>=1)continue
    for(let a=max(0,ceil(u-w));a<=min(side-1,u+w);a++){
     const left=1-q-(a-u)*(a-u)/(w*w)
     if(left>0)density[at(a,b,k)]+=mass*left
    }
   }
  }
 }
 for(const [x,y,z,w,h,d] of primary)volume(x,y,z,w*.935,h*.95,d*.935,.47)
 // Below the mid-level forks sits the smaller, much older crown. In the
 // original walk its trunk is at x=8, z=-3, y=349 in high-city coordinates.
 volume(8*1.095,skyBase+349,-3*1.095,201*1.095,74,184*1.095,.69)
 for(let k=high-1;k>=0;k--)for(let b=0;b<side;b++)for(let a=0;a<side;a++){
  const cell=at(a,b,k),p=4*cell
  const mass=min(.783,density[cell]),glow=exp(-mass)
  if(k===high-1||!a||a===side-1||b===side-1){
   rgba[p]=rgba[p+1]=rgba[p+2]=rgba[p+3]=255;continue
  }
  const up=p+4*row
  // Project along the summer solar arch. Add a soft dome term rather
  // than letting overlapping sacks of leaves turn uniformly black.
  const right=rgba[up+4]*.881+rgba[up+4+4*side]*.119
  const head=rgba[up+1]*.72+rgba[up+1+4*side]*.28
  const left=rgba[up+2-4]*.881+rgba[up+2-4+4*side]*.119
  rgba[p]=Math.round(glow*right)
  rgba[p+1]=Math.round(glow*head)
  rgba[p+2]=Math.round(glow*left)
  rgba[p+3]=Math.round((.52*(left+right+head)/3+.48*rgba[up+3])*exp(-mass*.579))
 }
 const map=new T.Data3DTexture(rgba,side,side,high)
 map.minFilter=map.magFilter=T.LinearFilter;map.format=T.RGBAFormat
 map.generateMipmaps=false;map.unpackAlignment=1;map.needsUpdate=true
 return map
}
export function filterSun(s,volume,site){
 s.uniforms.skyColumn52={value:volume}
 s.uniforms.currentSun52={value:daylight.sun}
 s.vertexShader=`
 precision highp sampler3D;
 uniform sampler3D skyColumn52;
 uniform vec3 currentSun52;
 varying vec2 transmission52;
 void meetSun52(vec3 centre){
  vec3 q=vec3(centre.xz/${(side*step).toFixed(1)}+.5,(centre.y-${bottom.toFixed(1)})/${(high*step).toFixed(1)});
  vec4 light=texture(skyColumn52,q+vec3(0.,0.,.013));
  float solar=mix(light.g,mix(light.b,light.r,step(0.,currentSun52.x)),min(1.,abs(currentSun52.x)*1.22));
  transmission52=vec2(solar,light.a);
 }
 `+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n meetSun52('+site+');')
 s.fragmentShader='varying vec2 transmission52;\n'+s.fragmentShader
}
