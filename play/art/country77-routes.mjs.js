// Ground and small plants take the same world-space survey. The street
// geometry in the towns keeps its own right of way. Distances are in metres.
import * as T from '../vendor/three.module.min.js'
import {roads,pins} from '../routes.mjs.js'
const {max,min,sin,cos,hypot}=Math
const half=[185,264,170,236,604,284,202,265,248,0,180,161,150,151,157,154,176,210,165,202,170,0,214,298]
export const reserves=pins.flatMap(([,x,z],i)=>half[i]?[{x,z,r:half[i]}]:[])
export const sections=roads.slice(0,-1).flatMap((path,id)=>path.slice(1).map(([u,v],k)=>{
 const [x,z]=path[k],dx=u-x,dz=v-z
 return {id,x,z,dx,dz,inv:1/max(1.e-7,dx*dx+dz*dz)}
}))
export function squared(s,x,z){
 const a=x-s.x,b=z-s.z,v=max(0,min(1,(a*s.dx+b*s.dz)*s.inv))
 return (a-s.dx*v)**2+(b-s.dz*v)**2
}
export function rightOfWay(x,z){
 return {towns:reserves.filter(s=>hypot(x-s.x,z-s.z)<s.r+92),
 lanes:sections.filter(s=>squared(s,x,z)<42*42)}
}
export function bankAt(p,x,z){
 let edge=79
 for(const o of p.towns)edge=min(edge,hypot(x-o.x,z-o.z)-o.r)
 return max(0,min(1,edge/60))
}
export function trackAt(p,x,z){
 let d=1e6
 for(const s of p.lanes)d=min(d,squared(s,x,z))
 return Math.sqrt(d)
}
export function trackWidth(x,z){
 return 2.113+.382*sin(.087*x+.071*z)+.169*cos(.241*z-.109*x)
}
export function roadMap77(){
 const lanes=Array.from({length:8},()=>new T.Vector4(1e5,1e5,1,0)),towns=Array.from({length:5},()=>new T.Vector3(1e5,1e5,0))
 let x0=-1e4,z0=-1e4
 const uniforms={countryWay77:{value:lanes},countryTown77:{value:towns}}
 function aim({x,z}){
  if((x-x0)**2+(z-z0)**2<20**2)return
  x0=x;z0=z
  const order=sections.map(s=>[s,squared(s,x,z)]).filter(q=>q[1]<275**2).sort((a,b)=>a[1]-b[1])
  for(const [i,q] of lanes.entries()){
   const s=order[i]?.[0];if(s)q.set(s.x,s.z,s.dx,s.dz);else q.set(1e5,1e5,1,0)
  }
  const near=reserves.map(s=>[s,hypot(s.x-x,s.z-z)-s.r]).sort((a,b)=>a[1]-b[1])
  for(const [i,q] of towns.entries()){
   const s=near[i][0];q.set(s.x,s.z,s.r)
  }
 }
 return {uniforms,aim}
}
export const countryShade77=`
 {
  // Each segment ends at its surveyed neighbour, so route forks and
  // switchbacks meet at the same place from both sides of a tile.
  float distance77=distance(earth,cameraPosition);
  float rural77=1.-smoothstep(88.,208.,distance77);
  for(int n77=0;n77<5;n77++){
   vec3 v77=countryTown77[n77];
   rural77=min(rural77,smoothstep(0.,60.,distance(p,v77.xy)-v77.z));
  }
  float pasture77=1.-smoothstep(524.,696.,max(abs(p.x-1715.),abs(p.y-6485.)*1.27));
  float grade77=1.-abs(normalize(planeN52).y);
  float hillside77=rural77*smoothstep(1.3,6.,earth.y)*(1.-smoothstep(.10,.27,grade77))*(1.-pasture77);
  // Only show wheel cuts on slopes a cart can reasonably follow. The
  // approach is broken by talus first, then vanishes into the rock face.
  float cart77=1.-smoothstep(.018,.083,grade77);
  float sandCrest77=rural77*arid*smoothstep(8.,32.,earth.y)*(1.-cave);
  if(sandCrest77>.001){
   // Raised ribs follow the wind, bedding follows the horizontal strata.
   // Use elevation for the cliff seams so they turn the corner at ridges.
   float ledge77=earth.y+.049*p.y+.036*p.x+1.67*stain+1.91*swirl47+.32*slip47;
   float tilted77=ledge77*.716+.29*sin(.79*ledge77+.015*p.y);
   float lap77=fract(tilted77);
   float under77=smoothstep(.62,.86,lap77)*(1.-smoothstep(.89,1.,lap77));
   float stack77=sin(ledge77*1.77+.16*(d-.5))+.399*sin(ledge77*5.4+.63*slip47);
   float rake77=.64*p.x-.77*p.y+sin(.235*dune47.x+swirl47*5.1)*.227+1.3*swirl47+.047*slip47;
   float comb77=sin(rake77*16.3+.79*sin(1.939*rake77));
   float slipFace77=smoothstep(.031,.198,grade77+.09*(series-.55));
   vec3 outcrop77=mix(vec3(.301,.112,.068),vec3(.659,.351,.135),.39*swirl47+.56*series+.20*stain);
   outcrop77*=vec3(1.,.968,.94)+.121*stack77+.092*(stain-.5)+.636*(d-.46)-.297*under77;
   float wind77=(1.-smoothstep(.19,.46,grade77))*(1.-smoothstep(7.,32.,distance77));
   diffuseColor.rgb*=1.+(.09*comb77+.086*windLine+.106*(grit47-.5))*wind77*(1.-rain);
   diffuseColor.rgb=mix(diffuseColor.rgb,outcrop77,.768*sandCrest77*slipFace77);
  }
  if(hillside77>.001){
   float dd77=400.;
   for(int n77=0;n77<8;n77++){
    vec4 w77=countryWay77[n77];
    vec2 a77=p-w77.xy;
    a77-=w77.zw*clamp(dot(a77,w77.zw)/max(dot(w77.zw,w77.zw),.000001),0.,1.);
    dd77=min(dd77,dot(a77,a77));
   }
   float gap77=sqrt(dd77);
   float step77=2.113+.382*sin(.087*p.x+.071*p.y)+.169*cos(.241*p.y-.109*p.x);
   vec2 q77=vec2(.743*p.x-.669*p.y,.669*p.x+.743*p.y);
   float gust77=sin(.14*q77.x+.27*q77.y+sin(.088*q77.y)*1.56)*.47+.31*sin(p.x*.338+p.y*.191)+.24*sin(p.x*.91-p.y*.82);
   float stream77=texture2D(grain,q77*.00039).r;
   float grit77=texture2D(grain,vec2(q77.x*.104,q77.y*.062)).r;
   float field77=smoothstep(.16,.83,.5+.31*gust77+.8*(stream77-.5)+.69*(broad-.5));
   float rock77=clamp(.47+2.5*(fine-.5)+1.13*(d-.5),0.,1.);
   float scar77=gap77-step77+.23*gust77+.71*(grit77-.48)+1.52*(d-.5)+.27;
   float crest77=smoothstep(248.,344.,earth.y);
   float cold77=smoothstep(348.,440.,earth.y);
   float dry77=smoothstep(4090.,4660.,p.x)*(1.-smoothstep(1520.,1950.,p.y));
   vec3 bed77=mix(vec3(.074,.14,.036),vec3(.277,.341,.103),field77);
   bed77=mix(bed77,bed77*vec3(.52,.668,.86),crest77);
   bed77=mix(bed77,vec3(.36,.261,.138)*(.59+.92*field77),dry77);
   float pastureBand77=(1.-smoothstep(3.84,9.84,scar77))*smoothstep(-.23,1.65,scar77+grit77*.87);
   vec3 sod77=diffuseColor.rgb*mix(vec3(.94,.982,.898),vec3(1.087,1.048,.94),field77);
   // The large map has an ochre corridor several cart-widths wider than
   // a footpath. Bring the verge back in, while respecting open snow.
   sod77=mix(sod77,bed77*(.462+d+.201*rock77),pastureBand77*.92*cart77);
   sod77*=.759+.233*field77+.37*(grit77-.5);
   sod77*=mix(vec3(1.),vec3(.84,.963,.704),1.-dry77);
   sod77=mix(sod77,sod77*vec3(.673,.711,.622),.63*smoothstep(.16,.83,gust77));
   // Preserve shallow tufts in the quiet patches between taller stands.
   if(dry77<.99&&distance77<61.){
    vec4 blade77=texture2D(pasture52,vec2(q77.x*.184,q77.y*.163));
    vec4 stem77=texture2D(pasture52,p*.092+earth.yy*.027);
    float cover77=(1.-smoothstep(26.,61.,distance77))*smoothstep(.019,.115,sod77.g-sod77.r)*(1.-dry77);
    sod77*=1.+cover77*(.823*(blade77.b-.51)+.46*(stem77.b-.47)+.193*(blade77.a-.49));
   }
   float bank77=1.-smoothstep(-.58,1.47,scar77);
   float near77=1.-smoothstep(19.,74.,distance77);
   float tire77=abs(gap77-.93+.078*gust77+.12*(grit77-.5)+.14*(field77-.5));
   float wheel77=(1.-smoothstep(.119,.349,tire77))*mix(.37,1.,near77)*cart77;
   float wash77=smoothstep(.24,.79,field77+.29*(grit77-.5));
   float crown77=(1.-smoothstep(.06,.68,gap77))*(1.-wash77)*cart77;
   vec3 earth77=mix(vec3(.23,.143,.079),vec3(.492,.344,.168),.21+.55*wash77+.25*rock77);
   earth77=mix(earth77,vec3(.67,.406,.204),dry77*.64);
   earth77*=1.+.68*(d-.54)+.4*(fine-.48)+.44*(grit77-.5)-wheel77*(.347+.16*rain);
   earth77=mix(earth77,bed77*(.61+.41*rock77),.64*crown77);
   float shoulder114=smoothstep(-.92,.053,scar77);
   tread114=vec4(bank77*hillside77*cart77*(1.-cold77),wheel77,shoulder114,crown77);
   vec3 clay77=mix(sod77,earth77,bank77*.827*mix(.21,1.,cart77));
   clay77=mix(clay77,diffuseColor.rgb,(1.-cart77)*(.52+.48*dry77));
   float drift77=(.5+.5*sin(.24*q77.x+.048*p.y+.31*sin(.13*p.x)+2.9*d));
   vec3 ice77=diffuseColor.rgb*mix(vec3(.80,.864,.929),vec3(1.05,1.04,1.017),drift77);
   ice77*=1.-bank77*(.044+wheel77*.108+.14*rain);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(clay77,ice77,cold77),hillside77);
  }
 }
`
