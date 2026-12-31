// The local palette shares the packed relief atlas. Joints are laid in
// half-metre courses around the shaft, never continued across the openings.
import {charts47} from './weathering.mjs.js'
const {sin,cos,PI,min,max,hypot,abs}=Math
export function masonry77(source,part=0){
 const mat=source.clone()
 mat.customProgramCacheKey=()=>'shore77-stone'
 mat.onBeforeCompile=s=>{
  const {lime,crown}=charts47()
  if(!lime||!crown)return source.onBeforeCompile(s)
  s.uniforms.coursing77={value:part}
  s.uniforms.tufa77={value:lime};s.uniforms.bog77={value:crown}
  s.vertexShader='varying vec3 tor77;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   tor77=position-vec3(-49.,305.,12.);`)
  s.fragmentShader='varying vec3 tor77; uniform float coursing77; uniform sampler2D tufa77,bog77;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 p77=tor77;
   vec3 f77=normalize(cross(dFdx(p77),dFdy(p77)));
   float horizontal77=smoothstep(.47,.93,abs(f77.y));
   float radius77=length(p77.xz);
   float turn77=atan(p77.z,p77.x)*.159154943;
   float span77=(coursing77==2.?32.:72.);
   float side77=1.-smoothstep(.305,.69,abs(dot(f77.xz,p77.xz))/max(1.,radius77));
   float cut77=(abs(f77.x)>abs(f77.z)?p77.z:p77.x)*.829;
   float u77=mix(turn77*span77,cut77,side77);
   vec2 uv77=mix(vec2(u77,p77.y*.89),p77.xz,horizontal77);
   vec4 chip77=texture2D(tufa77,uv77*vec2(.5,.37));
   vec4 pores77=texture2D(tufa77,uv77*vec2(1.,1.31));
   vec4 age77=texture2D(bog77,vec2(u77*.25,p77.y*.077)+.018*chip77.rg);
   vec4 streak77=texture2D(bog77,(p77.xz+p77.y*.088)*vec2(.132,.19)+age77.rg*.029);
   float mark77=.64*(chip77.b-.527)+.48*(pores77.b-.521)+.55*(age77.b-.541);
   float course77=p77.y/.55+.028*(chip77.b-.5);
   float level77=floor(course77);
   float block77=u77+.5*mod(level77,2.)+.147*cos(level77*4.483)+.049*(chip77.a-.5);
   vec2 near77=.5-abs(fract(vec2(block77,course77))-.5);
   float lip77=min(near77.x*1.17,near77.y*.55);
   float limit77=1.-smoothstep(38.,154.,length(vViewPosition));
   float filter77=min(.071,.43*(fwidth(u77)+fwidth(p77.y)));
   float joint77=0.;
   if(coursing77==0.||(coursing77==2.&&radius77<6.)){
    joint77=(1.-smoothstep(.004,.021+filter77,lip77))*(1.-horizontal77)*limit77*.021/(.021+filter77);
    mark77+=.086*cos(floor(block77)*2.44+level77*6.91)*(1.-horizontal77);
   }
   float moss77=smoothstep(.385,.79,.84*streak77.a+.35*age77.a+.32*chip77.a);
   float foot77=1.-smoothstep(.081,1.67,p77.y+.49*(age77.b-.47));
   float damp77=foot77*.81+smoothstep(.43,.88,age77.a)*.39;
   if(coursing77==2.)damp77*=.37;
   float lich77=moss77*min(1.,damp77+.21);
   vec3 tint77=mix(vec3(.991,1.032,1.063),vec3(.582,.691,.543),lich77);
   tint77*=mix(vec3(1.),vec3(.612,.707,.714),min(1.,damp77*.76));
   if(coursing77==3.)tint77*=vec3(1.16,1.184,1.09);
   float value77=clamp(1.04+mark77-.429*joint77,.318,1.42);
   diffuseColor.rgb*=tint77*value77;
   vec2 b77=.443*(chip77.rg-.5)+.368*(pores77.rg-.5);
   vec3 bump77=mix(vec3(-p77.z*b77.x/max(1.,radius77),b77.y,p77.x*b77.x/max(1.,radius77)),vec3(b77.x,0.,b77.y),horizontal77);
   normal=normalize(normal+mat3(viewMatrix)*bump77);
  `)
 }
 return mat
}
// Both visible edges return into the original wall. One slightly extended
// keystone marks the crest. Upper galleries keep just their inner return.
export function arch77(b,pt,i,r,d,sign,k,main,c){
 const lead=main?.012:.006
 const key=main&&(i===5||i===6),outer=r+(key?.474:.372),inner=r-.061
 const chest=d+sign*((main?.191:.082)+(key?.079:0)),back=d-sign*.032
 const A=pt(i+lead,inner,chest),B=pt(i+1-lead,inner,chest)
 const C=pt(i+1-lead,outer,chest),D=pt(i+lead,outer,chest)
 const a=pt(i,inner,back),q=pt(i+1,inner,back)
 b.quad(A,B,C,D,c,key?1.241:1.109)
 b.quad(a,q,B,A,c,.651)
 if(k>0)return
 const e=pt(i,outer,back),f=pt(i+1,outer,back)
 b.quad(e,f,C,D,c,1.037)
 b.quad(a,A,D,e,c,.714);b.quad(q,B,C,f,c,.681)
}
export function jamb77(b,d,pt){
 const bevel=(x,y,z,a,u,h,t,col)=>b.box(x,y,z,u,t,h,col,a)
 const moss=0x788064,block=0xa19582
 for(const side of [-1,1]){
  for(const [lo,hi,depth,c] of [[-.134,.239,1.481,0x6d6b5c],[.239,.402,1.626,0x999279],[.403,.781,1.453,block],[.782,.927,1.387,moss],[4.79,4.932,1.371,block],[4.932,5.089,1.54,0xae9f83],[5.089,5.229,1.604,0xaaa089]]){
   const a=side*PI/16,p=pt(a,0,(lo+hi)/2,d+.728)
   bevel(...p,-a,depth,2.004+(depth-1.315)*.46,hi-lo,c)
   const q=pt(0,side*2.511,(lo+hi)/2,d+.606)
   bevel(...q,0,depth-.892,.461,hi-lo,c)
  }
  // Ferns and lichen take hold in the protected toe of the buttress.
  for(let j=0;j<13;j++){
   const a=side*PI/16,u=(j/12-.5)*1.614,y=.028+.053*sin(j*4.301)
   const p=pt(a,u,y,d+1.484)
   b.ell(...p,.081,.065+.032*cos(j),.168,0x636940,6,3,-a,.168)
  }
 }
}
// Follow the outside face of each existing rib, with short stems instead
// of detached flat leaf cards. No leaves extend into the main doorway.
export function bind77(b,pt,a,R,r,pick){
 const D=h=>R(8.8*(.5+Math.floor(h/8.8)))+1.406
 const xy=h=>.216*sin(h*.96+a)+.159*sin(h*2.376-a)
 let p=pt(a,xy(0),-.111,D(0))
 for(let k=1;k<=33;k++){
  const h=k*.587,x=xy(h),q=pt(a,x,h,D(h))
  b.beam(p,q,.053,0x564832,5,.046,false)
  for(let j=0;j<7;j++){
   const u=.41*x+(r()-.5)*1.419,v=h-.064+.473*r(),d=D(v)+.047+.081*r()
   const colour=pick([0x728545,0x486532,0x627836,0x37593d])
   const theta=1.038*sin(2.08*j+2.318*k+a),sz=.718+.27*sin(.674*k+1.761*j)
   const C=cos(theta)*sz,S=sin(theta)*sz
   const Q=(i,w,z,f)=>b.pt(...pt(a,u+i*C-w*S,v+w*C+i*S,d+z*sz),colour,f)
   const m=b.pt(...q,0x544f34,.816),n=Q(0,0,0,.819),l=Q(-.019,.018,0,.78)
   const c=Q(.014,-.078,.063,1),e=Q(-.152,.026,.041,.837),f=Q(-.097,-.182,.091,1.051)
   const g=Q(.018,-.296,.094,.926),i=Q(.149,-.124,.074,.943),j0=Q(.147,.023,.022,1.113)
   b.idx.push(m,n,l,n,c,e,e,c,f,c,f,g,c,g,i,c,i,j0,c,j0,n)
  }
  p=q
 }
}
// The rim stones intersect the substrate below their exposed ledges. Cap
// them with one sloping fan. The buried underside needs no second sphere.
export function schist77(b,x,y,z,w,h,d,c,n,K,a){
 const C=cos(a),S=sin(a),base=[],rim=[]
 for(let i=0;i<n;i++){
  const j=2*PI*i/n,bend=.951+.136*cos(j*3.12+x)
  const u=w*cos(j)*bend,v=d*sin(j)*bend
  const Q=(s,k,m)=>b.pt(x+s*(u*C+v*S),y+k*h,z+s*(v*C-u*S),c,m)
  base.push(Q(1,-1.12,.539));rim.push(Q(.77,.548+.29*cos(j+a),.83+.11*cos(j)))
 }
 b.band(base,rim);const center=b.pt(x-.113*w,y+h,z+.041*d,c,1.074)
 for(let i=0;i<n;i++)b.idx.push(center,rim[i],rim[(i+1)%n])
}
