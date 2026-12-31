// One depth-tested billboard per nearby subject. The open centre leaves both
// the flag emblem and the traveller's face clear. No postprocessing or lights.
import * as T from './vendor/three.module.min.js'
const {abs,min,max,cos,sin,sqrt,atan2,PI}=Math
function smooth(v){
 v=min(1,max(0,v))
 return v*v*(3-2*v)
}
let shared
function makeTexture(){
 const n=128,data=new Uint8Array(n*n*4)
 const colors=[[255,148,143],[255,193,117],[255,239,149],[116,250,203],[116,216,255],[193,158,255],[255,167,224]]
 // A broken garland of four-pointed motes, with unequal rays and sizes.
 const glints=[[-.58,.38,.16],[.27,.63,.105],[.69,.05,.136],[-.61,-.23,.098],[.49,-.36,.068],[-.33,.73,.065]]
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)/n*2-1,y=(j+.5)/n*2-1
  const radius=sqrt(x*x+y*y),theta=atan2(y,x)
  const arc=theta< -PI/2?theta+2*PI:theta
  const u=smooth((arc+.60)/(PI+1.20))*6
  const k=min(5,Math.floor(u)),off=(j*n+i)*4
  const edge=abs(radius-.68-.019*cos(3*theta))
  const halo=1-smooth(edge/.295),silk=1-smooth(edge/.093)
  const shimmer=1-smooth(abs(edge-.105)/.016)
  let alpha=(.34*halo+.50*silk+.19*shimmer)*smooth((y+.48)/.74)
  let white=.32*(1-smooth(edge/.031))
  for(const [px,py,r] of glints){
   const dx=abs((x-px)/r),dy=abs((y-py)/r)
   if(dx>1.5||dy>1.5)continue
   const point=1-smooth((sqrt(dx*1.1)+sqrt(dy*.75)-.86)/.21)
   const gleam=1-smooth((dx*dx+dy*dy)/2.25)
   alpha=max(alpha,point,.53*gleam)
   white=max(white,point,.35*gleam)
  }
  for(let c=0;c<3;c++){
   const tint=colors[k][c]+(colors[k+1][c]-colors[k][c])*(u-k)
   data[off+c]=Math.round(tint+(255-tint)*white)
  }
  data[off+3]=Math.round(255*alpha)
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat)
 tex.name='初次相遇・星虹'
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true
 tex.colorSpace=T.SRGBColorSpace
 tex.needsUpdate=true
 return tex
}
export function sparkle125(parent,x,y,diameter,far){
 const light=new T.Sprite(new T.SpriteMaterial({
  map:shared??=makeTexture(),transparent:true,depthTest:true,depthWrite:false,toneMapped:false
 }))
 light.name='初次相遇・星虹'
 light.visible=false
 light.position.set(x,y,0)
 parent.add(light)
 return (distance,t,still,show,strength=1)=>{
  light.visible=!!show&&distance<far&&strength>.001
  if(!light.visible)return
  const pulse=still?0:sin(2.54*t)
  const size=diameter*(1+.045*pulse+.46*smooth(distance/far))
  light.scale.set(size,size,1)
  light.material.opacity=strength*(.91+.09*pulse)*smooth((far-distance)/(far*.52))
  light.material.rotation=still?0:.085*sin(t*1.67)
 }
}
