// Short fescue between the three-dimensional oats and larger forbs.
// Grow three irregular strips from the same shaded root over a half metre.
// Coverage and tapers are generated once. The stalks move with the wind
// of the surrounding hero plants and keep their green bases in contact.
import * as T from '../vendor/three.module.min.js'
import {random,tau} from '../sculpt.mjs.js'
import {leaf77} from './meadow77.mjs.js'
const {abs,min,max,sin,cos,floor}=Math
function blades(){
 const n=256,h=192,r=random(26522)
 const px=new Uint8Array(n*h*4)
 // A blade is narrower in perspective as it bends. Its centre rib and a
 // cooler reflected edge remain readable without specular flecks.
 function blade(base,w,hgt,lean,arc,shade,cold,seed){
  let lx=base
  for(let i=0;i<hgt;i++){
   const t=i/hgt,u=t*t,x=base+lean*u+arc*(t-u),l=(x-lx)*.69
   lx=x
   const husk=seed&&t>.755?Math.sin((t-.755)*12.82)**2:0
   const f=w*(1-.54*t*t-.44*t**5)*(.92+.14*cos(t*4.82+base))+.34+husk*.97
   const light=max(.44,.539+t*.425+.027*sin(t*2.26))*shade
   for(let j=max(0,floor(x-f-abs(l)));j<=min(n-1,x+f+abs(l)+1);j++){
    const q=(j-x)/f
    if(abs(q)>1+abs(l/f)+.12)continue
    const v=4*(n*i+j),k=light*(1-.14*q+.097*(abs(q)<.193))
    const alpha=min(255,255*max(0,f+.8+abs(l)-abs(j-x)))
    if(alpha<px[v+3]&&alpha<171)continue
    const m=1+.26*husk
    px[v]=min(255,k*m*(155+t*21-19*cold))
    px[v+1]=min(255,k*(165+t*24-18*cold))
    px[v+2]=min(255,k*(94+t*17+7*cold))
    px[v+3]=alpha
   }
  }
 }
 for(let j=0;j<126;j++){
  // Gaps between root fans stay visible at grazing angles. Let their
  // upper leaves overlap, with a common bend per fan rather than a hedge.
  const bank=j%7,q=j%18
  const f=(bank+.09+.67*(q+r())/18)/7,base=18+(n-36)*f
  const l=.318+.683*Math.pow(Math.sin(f*Math.PI),.53)
  const long=j<26,tilt=sin(3.65*bank)*.118
  blade(base,(long?1.22:1.68)+1.51*r(),floor(h*l*(long?.63+.34*r():.26+.56*r())),
   (r()-.479+tilt)*min(73,10+min(base,n-base)*1.23),68*(r()-.47+tilt),.68+.48*r(),r(),long&&r()>.82)
 }
 for(let i=0;i<h;i++)for(let j=0;j<n;j++){
  const v=4*(n*i+j)
  if(px[v+3])continue
  const t=i/h
  px[v]=38+126*t;px[v+1]=51+146*t;px[v+2]=12+58*t
 }
 const tex=new T.DataTexture(px,n,h,T.RGBAFormat)
 tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true;tex.anisotropy=2
 return tex
}
export function bladeMat77(uniforms){
 const mat=leaf77(1,uniforms)
 mat.map=blades()
 mat.alphaTest=.481
 mat.customProgramCacheKey=()=> 'country77-fescue'
 const prepare=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  prepare(s)
  // Long-distance taper sinks the blades into the soil. Do not contract
  // the width and open a grid of bare gaps on a moving camera.
  s.vertexShader=s.vertexShader.replace('transformed*=taper77;',`
   transformed.y*=taper77;
   transformed.xz*=.58+.42*taper77;
   transformed.y-=.047*(1.-taper77);
   transformed.y+=.139*taper77*uv.y*uv.y*sin(27.*uv.x+soil77.x*.722+7.*position.z);
   transformed.y-=.18*taper77*pow(abs(uv.x-.5)*2.,1.7);
   float spray77=.36*sin(dot(soil77.xz,vec2(.91,.263)))+.15*sin(dot(soil77.xz,vec2(.48,.573)));
   transformed.x+=spray77*uv.y*uv.y*uv.y*.36*taper77;
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight*=vec3(.832,.92,.9);
   outgoingLight+=diffuseColor.rgb*(.041+.064*vMapUv.y);
   #include <opaque_fragment>
  `)
 }
 return mat
}
export function fescue77(){
 const g=new T.BufferGeometry(),v=[],n=[],uv=[],tr=[],c=[],r=random(754)
 let k=0
 const fan=(x,z,a,h,w,l)=>{
  const u=cos(a),s=sin(a)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const t=j===2?1:j*.48
   const q=(i-1)*w*(.77+.23*t),d=l*(t*t*.68+t*.32)+abs(q)*.321
   v.push(x+q*u-d*s,h*t-.17+.137*sin(a*3+i)*t,z+q*s+d*u)
   const lean=.297*cos(a-i*.47)
   n.push(lean*s,.954,-lean*u)
   uv.push(j===1?.069+.444*i:i*.5,t)
   const white=.82+.22*t+.17*r()
   c.push(white*.95,white,white*.95)
   const p=k+j*3+i
   if(i<2&&j<2)tr.push(p,p+1,p+3,p+1,p+4,p+3)
  }
  k+=9
 }
 for(let j=0;j<3;j++){
  const a=tau*j/3+.24+.373*r()
  fan(-.31*sin(a),.31*cos(a),a,1.17+.317*r(),1.04+.352*r(),.24+.25*r())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tr)
 g.computeBoundingSphere();return g
}

// For a walker, separate stems and leaves need to parallax. Irregular micro
// colonies cover the same area as the distant strips, with a tapered profile.
export function clumps77(){
 const verts=[],n=[],c=[],ix=[],r=random(94123)
 const color=(v,s)=>{c.push(.51*v*s,.625*v,.193*v*(1.018-s*.143))}
 // Three leaves emerge from each collar. The upright shoot catches the
 // light between a longer arch and a low, recurved older blade.
 for(let j=0;j<46;j++){
  const node=floor(j/3),age=j%3,a=tau*node*.381966,radius=Math.sqrt((node+.38)/16)
  const b=a+age*2.39996+.48*r(),u=cos(b),v=sin(b),w=(.012+.016*r())*(1-.34*radius)
  const X=sin(a)*radius-v*.019,Z=cos(a)*radius+u*.019
  const height=(1.087-.457*radius**2)*(.802+.347*r()),drift=.115+.109*r()+.143*age+.103*radius
  const tone=.77+.41*r(),warm=.84+.362*r()
  const start=verts.length/3
  for(let k=0;k<2;k++){
   const dir=k?1:-1
   verts.push(X+dir*u*w,-.146,Z+dir*v*w);n.push(u*.35,.918,v*.35);color(tone*(.416+.107*k),warm)
  }
  if(j%3!==1){
   const twist=b+.46+.149*age,dx=cos(twist)*w,dz=sin(twist)*w
   const lift=age===2?.62:.57
   verts.push(X-v*drift*.334+.037-dx,height*lift,Z+u*drift*.334-dz);n.push(u*.37,.90,v*.37);color(tone*.826,warm)
   const m=start+2
   verts.push(X-v*drift*.334+.037+dx*.74,height*lift+.011,Z+u*drift*.334+.74*dz)
   n.push(u*.31,.93,v*.31);color(tone*.994,warm)
   verts.push(X+.121-v*drift,height*(age===2?.492:1),Z+u*drift);n.push(u*.21,.97,v*.21);color(tone*1.314,warm*(age===2?1.28:1.02))
   ix.push(start,start+1,m,start+1,m+1,m,m,m+1,m+2)
  }else{
   verts.push(X-v*drift+.117,height*.884,Z+u*drift);n.push(u*.28,.96,v*.28);color(tone*1.334,warm*1.095)
   ix.push(start,start+1,start+2)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(ix);g.computeBoundingSphere()
 return g
}
