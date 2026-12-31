// One metre in the spring region and the upper fields stays one metre
// under a walking camera, a panorama, or the distant terrain index.
import * as T from '../vendor/three.module.min.js'
import {threshingSoil52} from './yard52-soil.mjs.js'
import {height} from '../atlas.mjs.js'
import {bend,rill} from './mill-river.mjs.js'
import {X,Z,pilgrim,compounds,lowerMills,wheatLots} from './village-plan.mjs.js'
const {sin,cos,min,max,abs,hypot,floor,round}=Math
const size=640,rows=960,unit=1.25
const clamp=t=>min(1,max(0,t))
const ease=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const remainder=(a,n)=>abs(a-n*round(a/n))
export function windFields(){
 const ink=new Uint8Array(size*rows*4)
 for(let j=0;j<rows;j++){
  const z=-914+(j+.5)*unit,d=-z,r=bend(d),w=rill(d),a=pilgrim(d)
  const base=sin(.034*d)*7+.54*cos(.11*d)
  for(let i=0;i<size;i++){
   const x=-400+(i+.5)*unit,k=4*(j*size+i)
   const h=height(X+x,Z+z),near=abs(x-r)
   const skew=x+.09*z+5*sin(.03*z)
   const sub=z+9*sin(x*.023+z*.014)+4*cos(x*.06-z*.015)
   const h0=floor((sub+5)/34),u=skew+(h0%3)*16,v=floor(u/56)
   const seed=sin(v*1.815+h0*1.362)
   const terrace=ease(73,130,d)*ease(544,368,d)*ease(211,95,abs(x))+ease(76,137,z)*ease(273,206,z)
   const slope=abs(h-height(X+x+3,Z+z))+abs(h-height(X+x,Z+z+3))
   const grade=ease(2.49,1.14,slope)
   const green=ease(7,26,h)*ease(205,75,abs(x))*ease(649,477,d)*ease(-150,-35,d)
   const ox=3.4*sin(.139*x+.074*z)+base
   const orchard=sin(d*.061+v*1.431)+sin(x*.019-.029*d)
   const natural=.34+.49*green+.12*orchard
   const riparian=ease(w-5,w+1,near)*ease(w+23,w+5,near)*ease(39,60,d)*ease(551,525,d)
   const towpath=ease(27,56,d)*ease(557,541,d)*ease(3.19,1.83,abs(x-a))
   let road=max(towpath,ease(5.3,2.73,abs(z-55-.044*x-3*sin(x*.068)))*ease(-156,-123,x)*ease(159,115,x))
   const cart=abs(x+.325*d+3*sin(d*.047))
   road=max(road,ease(5.3,2.41,cart)*ease(-104,-75,d)*ease(86,52,d))
   road=max(road,ease(4.6,2.18,abs(z+.671*x+.31))*ease(-7,5,x)*ease(40,29,x))
   road=max(road,ease(4.4,2.79,abs(z-.73*x+1))*ease(-53,-36,x)*ease(1,-4,x))
   const c=ease(162,48,abs(x))*ease(166,99,abs(z))
   const strip=ease(.61,2.11,remainder(sub+5,34))*ease(1.84,4.11,remainder(u,56))
   const patch=ease(-1.14,-.038,seed+orchard*.18)*strip*grade*terrace*ease(w+8,w+19,near)
   const fallow=clamp(natural+riparian*.34-.16*(1-grade)-.29*c+(ox*.009))
   ink[k]=round(clamp(patch)*255)
   ink[k+1]=round((.5+.5*cos(v*3.18+h0*.841))*255)
   ink[k+2]=round(fallow*255)
   ink[k+3]=round(road*255)
  }
 }
 function assign(x,z,w,d,a,hue){
  const c=cos(a),s=sin(a),rad=hypot(w,d)+8
  for(let j=floor((914+z-rad)/unit);j<=(914+z+rad)/unit;j++)
  for(let i=floor((400+x-rad)/unit);i<=(400+x+rad)/unit;i++){
   const k=(j*size+i)*4,u=(i+.5)*unit-400-x,v=(j+.5)*unit-914-z
   const D=max(abs(c*u-s*v)-w,abs(s*u+c*v)-d)
   if(hue<0){
    if(D<6){ink[k]*=ease(1.2,5.4,D);ink[k+2]*=.42+.58*ease(0,5,D);ink[k+3]*=ease(-.6,2.9,D)}
   }else if(D<1.26){
    ink[k]=round(255*ease(1,-1.96,D));ink[k+1]=hue
   }
  }
 }
 for(const [i,[x,z,w,d]] of wheatLots.entries())assign(x,z,w*.5,d*.5,0,[181,205,122,224,103][i%5])
 for(const [x,z,w,d,a] of compounds)assign(x,z,w*.5,d*.5,a,-1)
 for(const [x,z,k] of lowerMills)assign(x,z,5.79*k,5.79*k,.1,-1)
 const image=new T.DataTexture(ink,size,rows,T.RGBAFormat)
 image.magFilter=T.LinearFilter;image.minFilter=T.LinearMipmapLinearFilter;image.generateMipmaps=true;image.needsUpdate=true
 image.name='風谷・田界與岸路'
 return image
}
// The bed of each plot is painted into the surveyed ground. No floating
// geometric plane follows the slope from one row to the next.
export const valleyGL=`
 vec2 vale52=p-vec2(5480.,1550.);
 if(abs(vale52.x)<399.&&vale52.y<285.&&vale52.y>-1329.){
  float attr52=smoothstep(0.,133.,400.-abs(vale52.x))*smoothstep(-1328.,-1054.,vale52.y)*(1.-smoothstep(151.,284.,vale52.y));
  vec2 soilUv52=(vale52+vec2(400.,914.))/vec2(800.,1200.);
  vec2 warble52=vec2(swirl47,slip47)-.5;
  vec4 f52=texture2D(terraces52,soilUv52+warble52*.0011);
  float billow52=texture2D(grain,vale52*vec2(.0021,.00091)).r;
  float seedhead52=texture2D(grain,vale52*vec2(.017,.083)).r;
  float strike52=smoothstep(.09,.38,1.-abs(norm52.y));
  float growth52=f52.b+.32*(billow52-.48)+.23*(swirl47-.5);
  vec3 down52=mix(vec3(.459,.246,.098),vec3(.184,.257,.052),smoothstep(.161,.78,growth52));
  down52=mix(down52,vec3(.052,.136,.037),smoothstep(.71,1.,growth52));
  float tassel52=sin(vale52.x*3.28+sin(vale52.y*.041)*2.4+swirl47);
  vec3 crop52=mix(vec3(.074,.183,.022),vec3(.698,.426,.083),f52.g);
  crop52*=.76+.47*seedhead52+.08*tassel52*(1.-smoothstep(32.,193.,duneRange47));
  down52=mix(down52,crop52,.952*f52.r);
  vec2 hill52=vec2(vale52.x+.53*vale52.y,earth.y+.05*vale52.y+.78*swirl47);
  float cutbank52=texture2D(grain,hill52*vec2(.00038,.0039)).r;
  vec3 clays52=mix(vec3(.228,.115,.076),vec3(.623,.376,.192),cutbank52+.21*(billow52-.5));
  clays52*=.79+.24*slip47+.16*grit47+.131*sin(hill52.y*.78+swirl47*4.11);
  down52=mix(down52,clays52,strike52*.9);
  float roadbed52=smoothstep(.12,.91,f52.a+.21*(grit47-.6));
  down52=mix(down52,vec3(.547,.352,.168),roadbed52*(.74+.35*d));
  ${threshingSoil52}
  down52=mix(vec3(.59,.395,.225),down52,smoothstep(.28,5.1,earth.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,down52*(.32+.87*d+.31*billow52+.158*grit47),attr52*.963);
 }
`
export const rapidsGL=`
 if(abs(p.x-5427.)<296.&&p.z<1510.&&p.z>650.){
  float flow52=smoothstep(651.,935.,p.z)*(1.-smoothstep(76.,273.,abs(p.x-5427.)));
  float tide52=smoothstep(948.,1032.,p.z);
  float silty52=mix(max(0.,(deep*255.-108.)*.3),bedDepth,lakePlane);
  float pale52=1.-smoothstep(.0,3.98,silty52+.77*b);
  float fresnel52=pow(clamp(1.-abs(dot(n,v)),.0,1.),3.36);
  float altitude52=smoothstep(1016.,1066.,p.z);
  vec3 reaches52=mix(vec3(.061,.329,.403),vec3(.31,.604,.538),pale52*(.78-.19*tide52));
  float foamLine52=smoothstep(.46,.93,w(p.xz*vec2(.011,.094)+vec2(.071*tm,.0))+.51*a+.412*b+.23);
  vec3 spun52=mix(reaches52,vec3(.741,.867,.933),fresnel52*.68)+vec3(.31,.329,.259)*foamLine52+.105*a+.081*b;
  c=mix(c,spun52,flow52*mix(1.,.36,altitude52));
 }
 if(lakePlane>.5&&abs(p.x-5454.)<83.&&p.z<1510.&&p.z>=1015.9){
  vec2 race52=p.xz+vec2(.53*a,tm*2.61);
  float flick52=w(race52*vec2(.0024,.0091));
  float edge52=1.-smoothstep(.08,.88,bedDepth+.17*a);
  float foam52=smoothstep(.19,.48,.58*b+.34*w(race52*vec2(.073,.038))+.49*flick52+.24*a);
  float froth52=smoothstep(.2,.72,1.-abs(cross(dFdx(p),dFdy(p)).y/max(.001,length(cross(dFdx(p),dFdy(p))))));
  c=mix(c,mix(vec3(.082,.39,.39),vec3(.446,.606,.442),edge52),.43);
  c+=vec3(.474,.484,.469)*foam52*(.47+froth52+.45*edge52)*smoothstep(1016.,1054.,p.z);
 }
`

