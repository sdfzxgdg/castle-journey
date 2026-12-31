import {asset137} from '../asset137.js'
import * as T from '../vendor/three.module.min.js'
export const coasts=[[6900,5656,704],[5420,6425,615],[6090,5259,423],[4020,6334,512],[8255,4183,346],[5140,4647,540]]
export const side=640
export const sprayMap={value:null}
export async function loadSpray(){
 const r=await asset137('assets/earth/spray.bin')
 if(!r.ok)throw Error('缺少海岸斷面')
 const a=new Uint8Array(await r.arrayBuffer())
 if(a.length!==side*side*2*coasts.length)throw Error('海岸斷面長度錯誤')
 const t=new T.DataTexture(a,side*3,side*2,T.RGFormat)
 t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 sprayMap.value=t
}
export const contact=`uniform sampler2D spray47;
vec3 edge47(vec2 p){
 vec2 a=vec2(-1.);
 vec2 o=vec2(0.);
 ${coasts.map(([x,z,d],i)=>`
 ${i?'else ':''}if(abs(p.x-${x}.)<${d*.5}&&abs(p.y-${z}.)<${d*.5}){
   a=(p-vec2(${x}.,${z}.))/${d}.+.5;
   o=vec2(${i%3}.,${Math.floor(i/3)}.);
 }`.replace(/<(\d+)&&/g,'<$1.&&').replace(/<(\d+)\)/g,'<$1.)')).join('')}
 float weight=1.-smoothstep(.437,.49,max(abs(a.x-.5),abs(a.y-.5)));
 vec2 dd=texture2D(spray47,(a+o)/vec2(3.,2.)).rg;
 return vec3(dd*vec2(15.9375,23.1818),weight);
}
`
const [slipX52,slipZ52,slipSize52]=coasts[4]
// Fine specular facets and fragile caustic lines. Breaking waves follow
// signed shelf distance and attenuate behind the actual headlands.
export const surf47=`
 float alpha47=0.,marsh47=0.;
 if(lakePlane<.5&&sub<.5&&L<850.){
  marsh47=silt97(p.xz)*(1.-smoothstep(336.,850.,L));
  if(marsh47>.001){
   float murk=smoothstep(.41,.78,.47+.76*w(.019*p.xz)+.14*a);
   // Sheltered reed channels carry silt, not a band of breaking surf.
   // Keep the sandy banks readable through a quieter green-blue surface.
   float pool97=smoothstep(.1,2.4,max(0.,(deep-.4235294)*76.5+p.y));
   float sheen=clamp(.14+.73*f+.12*a+.074*b,0.,.91);
   vec3 silt=mix(vec3(.225,.401,.355),vec3(.385,.496,.369),murk);
   silt=mix(silt,vec3(.071,.315,.314),.66*pool97);
   silt=mix(silt,vec3(.624,.763,.792),sheen);
   c=mix(c,silt+.038*a+.041*b,marsh47*.956);
   alpha47=marsh47*.32;
  }
  vec3 edge=edge47(p.xz);
  float amt=edge.z*(1.-smoothstep(271.,828.,L));
  if(amt>.001){
   vec2 drift=vec2(-.24,.18)*tm;
   float shallow=1.-smoothstep(2.4,19.75,edge.y);
   // Only the surveyed slip has a second, physically shaded sand bed.
   // Fade to the legacy bays well inside the padded atlas footprint.
   vec2 slip52=abs(p.xz-vec2(${slipX52}.,${slipZ52}.))/${slipSize52}.;
   float bay52=(1.-smoothstep(.399,.489,max(slip52.x,slip52.y)))*(1.-smoothstep(58.,171.,L));
   float cove52=bay52*smoothstep(.63,2.32,edge.y);
   float cover52=smoothstep(.03,.79,rain);
   // Offset the floor along the refracted sightline. Stop the displacement at
   // the waterline, so steep shoals do not bleed past their own wet edge.
   vec2 bend=refract(-v,n,.749).xz*edge.y*.79;
   vec2 floorPoint=p.xz+bend+edge.y*.031*vec2(a,b);
   float shelf=clamp(shallow+.18*w(.011*floorPoint)+.083*w(.043*floorPoint),0.,1.);
   float peb=w(.012*p.xz+vec2(a,-b)*.00092);
   
   vec2 u=p.xz+drift*.51;
   float rough=w(.021*u)+.42*w(.038*u.yx+.009*tm);
   vec2 r=1.79*(floorPoint+.24*vec2(a,b));
   vec2 e=r+.73*sin(.64*r.yx+tm*.64)+.51*sin(r.yx*.927-tm*.47)+.3*cos(vec2(-.43,.69)*r.yx+.4*tm);
   vec3 rays=sin(vec3(e,e.x*.7-e.y*.56)+vec3(-.3,.17,.51)*tm);
   vec3 crests=abs(rays.xyz-rays.yzx);
   float web=min(min(crests.x+.11,crests.y+.15),crests.z+.087);
   float aa=max(.055,min(.48,.32*fwidth(web)));
   float caustic=(1.-smoothstep(.104,.158+aa,web))*(.16/(.12+aa))*(1.-bay52);
   vec3 color=mix(vec3(.016,.238,.357),vec3(.015,.744,.605),shelf);
   color=mix(color,vec3(.81,.91,.673),.78*(1.-smoothstep(.0,3.13,edge.y)));
   color*=clamp(.98+.17*a+.13*b+.55*peb+.29*rough,.5,1.45);
   // Suppress the saturated film, preserving the pale wet edge, sun
   // glints and the physical depth pass. The wake has its own colour.
   vec3 inshore52=vec3(.026,.507,.511)+vec3(.018,.076,.049)*(a+b+.67*peb);
   color=mix(color,inshore52,cove52*shallow*(.50+.25*cover52));
   float window=amt*(1.-f*.83);
   c=mix(c,color,window*(.53+.34*shelf));
   // The smallest crests only survive at low distance. Their density
   // follows actual incident light, not the screen-space edge of the cove.
   float tile=max(0.,sin(e.x*1.34-.31*tm)*cos(e.y*1.26+.71*tm));
   float sunlit=clamp(lightDir.y*.89+.18,.14,1.);
   tile*=1.-bay52*(.64+.26*cover52);
   c+=vec3(.932,1.,.67)*window*sunlit*shallow*(.076*tile+.693*caustic)*(1.-smoothstep(26.,91.,L));
   float shine=clamp(dot(reflect(-v,n),lightDir),.0,1.);
   float fleck=smoothstep(.362,.606,rough+.57*b+.32*a);
   float tt=sin(1.84*tm+.271*p.z-.142*p.x+.47*a);
   float d=edge.x-(1.24+tt*.81+.94*b+.94*rough);
   float breaks=(1.-smoothstep(.0,1.54,abs(d)))+.54*(1.-smoothstep(.21,1.44,abs(d-2.78-.63*tt)));
   float lace=smoothstep(-.17,.373,rough+.67*peb+.48*b+.16*sin(5.*d-tm));
   float shoreBreak=1.-smoothstep(.0,1.38,abs(edge.y-(.87+.62*tt+.98*b)));
   float white=clamp((breaks+.62*shoreBreak*lace)*(.56+.91*lace)*(.98-.19*lee)+.48*(1.-smoothstep(.1,1.11,edge.x)),0.,1.);
   float clear47=(1.-smoothstep(36.,163.,L));
   fleck*=1.-cove52*(.508+.341*cover52);
   c+=amt*vec3(.96,.94,.71)*(fleck*(.21+.6*f+.37*shine)*(.57+.43*clear47));
   c=mix(c,vec3(.94,.993,1.),amt*.981*white);
   alpha47=amt*(1.-white)*(1.-.78*f)*(1.-smoothstep(1.,10.,edge.y));
  }
 }
`
