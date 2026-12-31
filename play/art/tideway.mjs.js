// The causeway and the western platform are both fixed structures. Flood
// water reaches the sleepers, but never covers the walk back to the tunnel.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {plantation} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {haloes} from './lamplight.mjs.js'
const {sin,cos,min,max,floor,PI,hypot,abs}=Math
const rail=0x47505a,ash=0x5f4333,oak=0x996c45,paper=0xefe1b8,iron=0x343039,vermilion=0xa43827
export const A=-24.1,B=-324.1,deck=.018,boardZ=105.84,track=109.34,porch=B-13.89
export const ramp=x=>deck-.726*max(0,min(1,(x+8.59)/10.24))
export const rise=z=>deck+.148*max(0,min(10,1+floor((95.7-z)/.345)))
const material=s=>finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),s)
export function tideway(scene){
 const land=new T.Group();land.name='舊渡口與海上鐵道';scene.add(land)
 const timber=batch(),metal=batch(),earth=batch(),lamp=batch(),paint=batch()
 const halos=[],plants=[],r=random(641),joist=[0x856349,0x936648,0x976b51,0x977658,0x856849]
 const board=()=>joist[floor(r()*joist.length)]
 const pile=(x,z,y,h,w=.102,c=ash)=>timber.beam([x,y,z],[x,h,z],w,c,8,w*.963)
 const lantern=(x,y,z,w=.19,c=0xffd07a)=>{
  lamp.ell(x,y,z,w,w*1.441,w,c,12,8)
  for(const s of [-1,1])metal.beam([x,y+s*w*1.16,z],[x,y+s*w*1.47,z],w*.669,iron,11,w*.61)
  halos.push([x,y,z,w*14,w*14,c])
 }
 const boards=(x0,x1,z,h=ramp)=>{
  let n=Math.ceil((x1-x0)*3.4),t=(x1-x0)/n
  for(let i=0;i<n;i++){
   const a=x0+t*i,b=a+t-.006
   const p=(x,s)=>[x,h(x),z+s*1.314]
   timber.quad(p(a,1),p(b,1),p(b,-1),p(a,-1),board())
   for(const s of [-1,1]){
    timber.quad(p(a,s),p(b,s),[b,h(b)-.24,z+s*1.314],[a,h(a)-.24,z+s*1.314],0x674838)
   }
  }
  n=Math.ceil((x1-x0)/2.56);t=(x1-x0)/n
  for(let i=0;i<=n;i++){
   const x=x0+i*t,y=h(x)
   for(const s of [-1,1]){
    const z0=z+1.205*s
    pile(x,z0,-3.644,y+.865,.092)
    if(i<n)for(const u of [.496,.792])timber.beam([x,y+u,z0],[x+t,h(x+t)+u,z0],.047,ash,6)
    if(i%3===1&&s===1)lantern(x,y+1.022,z0,.129)
   }
  }
 }
 boards(A+7.37,1.77,boardZ,ramp)
 function platform(X,away){
  const a=X-(away?17.33:22.78),b=X+7.42
  const z=105.285
  for(let j=0;j<20;j++){
   const q=z+(j-9.5)*.25
   timber.box((a+b)*.5,deck-.091,q,b-a,.173,.246,j>18?0xdeba61:board())
  }
  for(let k=0;k<=10;k++){
   const x=a+(b-a)*k/10
   for(const s of [-1,1]){
    const Z=z+2.27*s
    pile(x,Z,-3.877,deck-.164,.16)
    timber.beam([x,-1.66,Z],[x,deck-.132,z+s*.74],.076,ash,7)
    if(s===1||away&&x<porch+1.9&&x>porch-1.86)continue
    if(k%2===0){
     pile(x,Z,.01,3.224,.11,0x784733)
     timber.beam([x,3.212,Z],[x,3.212,z+1.9],.078,ash,6)
     timber.beam([x,1.881,Z],[x,3.212,z-.615],.076,ash,6)
     lantern(x,2.64,z+.266,.251)
     timber.beam([x,2.764,z+.266],[x,3.42,z+.266],.023,iron)
    }
   }
  }
  const roof=(i,x,u=0)=>[x,3.189+.593*Math.sin(PI*i/8)+u,102.252+i*.653]
  for(let i=0;i<8;i++){
   metal.quad(roof(i,a),roof(i,b),roof(i+1,b),roof(i+1,a),i>4?0x455054:0x333639)
   for(const x of [a,b])metal.beam(roof(i,x),roof(i+1,x),.092,0x713425,6)
  }
  for(let i=0;i<38;i++){
   const x=a+(b-a)*i/37
   for(let j=0;j<8;j++)metal.beam(roof(j,x),roof(j+1,x),.043,0x424e54,5)
  }
  for(let k=0;k<3;k++){
   const x=X+3.661-6.114*k
   timber.box(x,.496,103.817,2.781,.112,.52,oak)
   timber.box(x,.813,103.565,2.781,.594,.09,0x86442f)
   for(const u of [-1,1])timber.box(x+1.064*u,.226,103.82,.183,.508,.369,ash)
  }
  // Round station boards carry a shore emblem and opposite running arrows.
  const x=X+.024
  timber.box(x,2.699,103.389,3.171,.836,.144,0x38504a)
  const flip=away?1:-1
  for(const s of [-1,1]){
   const z=103.392+s*.102
   metal.beam([x-.279,2.701,z],[x+.296,2.701,z],.052,paper,8)
   for(const c of [-1,1])metal.beam([x+flip*.31,2.701,z],[x+flip*.046,2.701+c*.192,z],.048,paper,7)
   for(let j=0;j<4;j++)metal.ell(x+.66*s+j*.18*s,2.701,z,.053,.059,.039,j===3?0xeba945:paper,8,4)
  }
 }
 platform(A,false);platform(B,true)
 const high=deck-.9
 for(let s of [-1,1]){
  metal.box(-187,high-.034,track+s*.772,349,.078,.096,0x837868)
  metal.box(-187,high-.147,track+s*.772,349,.236,.065,rail)
 }
 for(let i=0;i<497;i++)timber.box(-12.86-i*.701,high-.296,track,.178,.158,2.391,ash)
 for(let i=0;i<18;i++){
  const x=-11.98-i*20,z=track+3.15
  metal.beam([x,-5,z],[x,5.276,z],.136,0x4d3a32,10,.108)
  metal.beam([x,4.828,z+.236],[x,4.828,track-.69],.078,iron,7)
  metal.beam([x,3.267,z],[x,4.828,track+.387],.049,iron,7)
  if(i%4===1)lantern(x,3.306,z,.123)
  if(i<17){
   metal.beam([x,4.601,track],[x-20,4.601,track],.022,iron,6)
   for(let k=0;k<6;k++){
    const q=t=>[x-20*t,5.274-.43*sin(PI*t),z]
    metal.beam(q(k/6),q((k+1)/6),.017,iron,5)
   }
  }
  for(let h of [4.64,4.739])metal.beam([x,h,track],[x,h+.09,track],.074,0x839077,7)
 }
 // The end island has a short wooden stair above the reeds. Its ten
 // actual treads share the exact edge test used by the walking controller.
 const endwalk=(start,end,n)=>{
  const d=(end-start)/n
  for(let i=0;i<n;i++){
   const z=start+(i+.5)*d
   timber.box(porch,rise(z)-.092,z,2.762,.185,d-.006,board())
  }
 }
 endwalk(95.7,102.82,24);endwalk(92.25,95.7,10);endwalk(77.7,92.25,49)
 for(const s of [-1,1]){
  let prev=null
  for(let k=0;k<=16;k++){
   const z=78+k*1.55,X=porch+s*1.259,y=rise(z)
   pile(X,z,-3.17,y+.91,.089)
   const top=[X,y+.859,z]
   if(prev)timber.beam(prev,top,.052,ash,7)
   if(k%5===2)lantern(X,y+1.139,z,.176)
   prev=top
  }
 }
 cottage(porch,rise(78),77.69,timber,metal,paint,lamp,lantern)
 for(let i=0;i<19;i++){
  const x=i===0?porch:-53-r()*397,z=i===0?73:109+(i%2?1:-1)*(43+r()*119)
  if(i&&hypot(x-porch,z-80)<48)continue
  const R=i?3+r()*16:18.3,y=i?-1.05+r()*.39:.890,W=i?1:.977
  earth.ell(x,y-2.25,z,R*1.22,2.808,R*W,0x4b603d,23,9,i,.114)
  for(let j=0;j<(i?7:24);j++){
   const a=2.4*j,v=.48*R*r()**.51,X=x+cos(a)*v,Z=z+sin(a)*v,w=1.6+r()*3.6
   if(!i&&abs(X-porch)<7.91&&Z>62.8)continue
   plants.push([j%3?'Oak1':'Fir2',X,y-.813,Z,w*.727,w*1.459,w*.732,j%3?0x435731:0x253e34,a])
  }
 }
 for(let i=0;i<17;i++){
  const z=111+(i%2?-1:1)*(92+r()*137),x=-49-r()*415,h=3+r()*13
  earth.ell(x,-4,z,17+r()*34,h,13+r()*22,i%3?0x4c5560:0x35394a,15,6,i,.13)
 }
 plantation(land,plants)(80)
 timber.attach(land,material('bark'),'月台、斜坡和末站木棧道',true)
 paint.attach(land,material('town'),'候車屋牆面',true)
 earth.attach(land,material('rock'),'海中小島與遠岬')
 metal.attach(land,material('town'),'鋼軌、架空線與雨棚',true)
 lamp.attach(land,new T.MeshBasicMaterial({vertexColors:true}),'站燈與候車室燈')
 const light={value:.31};haloes(land,halos,light)
 return (p,t)=>{land.visible=p.z>23||p.x<-5;light.value=.325+.019*sin(t*2.4)}
}
function cottage(x,y,z,timber,metal,wall,lamp,lantern){
 timber.box(x,y-.14,z-3.63,8.54,.29,8.02,oak)
 for(const s of [-1,1]){
  timber.box(x+3.779*s,y+1.573,z-4.128,.228,3.16,5.907,0x693732)
  for(const d of [0,2.451])timber.box(x+(d===0?3.77:2.63)*s,y+1.564,z-1.024,d?2.203:.164,3.227,.242,ash)
  wall.box(x+3.645*s,y+1.709,z-4.21,.14,3.188,5.844,0xbc9f74)
  lamp.box(x+2.528*s,y+1.62,z-.88,1.893,1.853,.094,0xf3ae61)
  for(let j=0;j<6;j++)timber.box(x+s*(1.66+j*.341),y+1.622,z-.794,.052,1.973,.111,ash)
  for(const d of [.69,1.49,2.58])timber.box(x+s*2.54,y+d,z-.765,2.04,.045,.133,ash)
  for(let i=0;i<10;i++){
   const a=i/10,b=(i+1)/10
   const roof=(u,zoff)=>[x+4.79*s*u,y+4.912-u*2.19+.418*u**4,z+zoff]
   metal.quad(roof(a,.518),roof(a,-8.42),roof(b,-8.42),roof(b,.518),0x344044)
   timber.beam(roof(a,.52),roof(b,.52),.122,vermilion,7)
   for(let j=0;j<10;j++)metal.beam(roof(a,.5-j*.99),roof(b,.5-j*.99),.054,0x57635f,6)
  }
  lantern(x+1.252*s,y+2.319,z-.721,.29,0xff8339)
 }
 // Two side screens frame a real opening toward the island garden. A
 // brass clock, an open timetable and a ticket stamp sit behind the sill.
 for(const s of [-1,1]){
  const X=x+2.591*s
  timber.box(X,y+1.626,z-7.037,2.26,3.251,.191,ash)
  wall.box(X,y+1.69,z-6.89,2.149,2.694,.132,paper)
  lamp.box(X,y+1.733,z-6.794,1.926,1.24,.06,0xf8b875)
  for(let j=0;j<5;j++)timber.box(X-.937+j*.469,y+1.76,z-6.736,.052,1.364,.078,vermilion)
  for(let j=0;j<4;j++)timber.box(X,y+1.087+j*.444,z-6.689,1.993,.055,.113,ash)
  timber.box(x+1.412*s,y+1.565,z-6.711,.178,3.16,.262,0x683424)
  timber.box(x+1.412*s,y+1.265,z-6.7,.199,.16,.288,0xc08947)
  lantern(x+1.72*s,y+2.361,z-6.34,.176)
  timber.box(x+2.913*s,y+.514,z-3.241,.934,.126,3.93,0x753727)
  for(let j=0;j<4;j++)timber.box(x+2.913*s,y+.244,z-1.508-j*1.123,.692,.52,.15,ash)
  const q=t=>[x+s*1.345*cos(t),y+1.617+.989*sin(t),z-6.777]
  for(let i=0;i<20;i++){
   const a=i*PI/40,d=(i+1)*PI/40
   timber.beam(q(a),q(d),.066,0x743821,6)
   metal.quad(q(a),q(d),[q(d)[0],y+3.122,z-6.777],[q(a)[0],y+3.122,z-6.777],ash)
  }
 }
 timber.box(x,y+.478,z-6.924,2.881,.974,.241,ash)
 timber.box(x,y+2.997,z-6.841,7.297,.287,.227,ash)
 timber.box(x,y+.529,z-5.663,6.08,1.054,.526,oak)
 timber.box(x,y+1.069,z-5.657,6.28,.122,.68,0xba8245)
 for(let i=0;i<21;i++)timber.box(x-3+i*.301,y+.491,z-5.37,.045,.981,.061,ash)
 for(const s of [-1,1]){
  const X=x+s*.124
  wall.box(X,y+1.158,z-5.596,.232,.056,.347,paper)
  for(let i=0;i<6;i++)timber.box(X,y+1.188,z-5.741+i*.047,.193,.004,.006,ash)
 }
 metal.ell(x+.572,y+1.171,z-5.579,.132,.031,.079,0x542628,10,5)
 timber.beam([x+.572,y+1.161,z-5.579],[x+.572,y+1.338,z-5.579],.049,0x6a311d,10,.029)
 metal.ell(x+.573,y+1.339,z-5.579,.056,.031,.053,0xe69c56,12,6)
 const cx=x-1.033,Y=y+1.649,D=z-5.966
 timber.box(cx,Y-.312,D-.031,.608,.388,.238,ash)
 metal.ell(cx,Y,D,.312,.312,.111,0xd09549,26,13)
 wall.ell(cx,Y,D+.039,.271,.271,.092,paper,31,14)
 for(let j=0;j<12;j++){
  const p=r=>[cx+sin(j*tau/12)*r,Y+cos(j*tau/12)*r,D+.106]
  metal.beam(p(.209),p(.244),.011,iron,6)
 }
 metal.beam([cx,Y,D+.134],[cx-.091,Y-.107,D+.134],.014,iron,7)
 metal.beam([cx,Y,D+.134],[cx+.198,Y+.062,D+.134],.009,vermilion,6)
 lantern(x-.579,y+1.42,z-5.711,.162)
 for(let j=0;j<13;j++){
  const X=x+sin(j*.53)*1.155,Z=z-7.831-j*.799
  earthTile(X,Z,y-.131,j)
 }
 function earthTile(X,Z,H,j){
  metal.ell(X,H,Z,.692,.137,.53,0x726f54,9,5,.54*j)
  for(const s of [-1,1]){
   const X1=X+s*(1.37+.69*cos(j))
   metal.ell(X1,H+.084,Z,.568,.409,.572,j%3?0x39542b:0x61763a,10,6,j,.192)
   if(j%4===0){
    timber.beam([X1,H-.64,Z],[X1,H+.588,Z],.089,ash,8)
    lantern(X1,H+.792,Z,.14)
   }
  }
 }
}

// Analytic reflection of the low sky, poles, window strip and station lamps.
// A single draw covers both the old dry crossing and the open western channel.
export function twilightWater(scene,progress){
 const mat=new T.ShaderMaterial({
  uniforms:{night:{value:0},clock:{value:0},car:{value:A},speed:{value:0}},
  vertexShader:`varying vec3 posT;
  void main(){
   posT=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(posT,1.);
  }`,
  fragmentShader:`varying vec3 posT;uniform float clock,night,car,speed;
  float band(float x,float a,float b,float w){
   return smoothstep(a-w,a,x)*(1.-smoothstep(b,b+w,x));
  }
  void main(){
   vec3 p=posT;
   if(p.x>-39.9&&(p.z<96.25||p.z>118.93))discard;
   vec3 view=normalize(cameraPosition-p);
   float d=length(cameraPosition-p);
   float time=clock;
   vec2 drift=vec2(.14*time,.56*time);
   vec2 q=p.xz+drift;
   float a=sin(q.x*.46+q.y*.81+time*.55)+.54*sin(q.x*1.423-q.y*.71-time);
   float b=sin(q.y*3.72+q.x*.45+a*.71)+.47*sin(q.x*4.37-q.y*7.72+time*1.18);
   float c=.34*sin(q.y*14.2+sin(q.x*3.12+b)+a*.52);
   float nearWave=1.-smoothstep(8.,113.,d);
   vec3 normal=normalize(vec3(.019*a+.019*nearWave*b,1.,.022*b+.028*nearWave*c));
   vec3 refl=reflect(-view,normal);
   vec3 az=normalize(vec3(-1.,.078,.516));
   float h=max(0.,refl.y),fres=pow(1.-clamp(dot(view,normal),0.,1.),3.55);
   float glare=max(dot(refl,az),0.);
   vec3 dusk=mix(vec3(.98,.538,.31),vec3(.512,.245,.279),night);
   vec3 sky=mix(dusk,vec3(.123,.159,.361),pow(clamp(h*1.5,0.,1.),.64));
   vec3 body=mix(vec3(.136,.334,.338),vec3(.047,.119,.182),night);
   vec3 outcol=mix(body,sky,.115+.749*fres);
   outcol+=vec3(1.39,.697,.31)*(pow(glare,108.)*.24+pow(glare,746.)*.84);
   float ring=sin(q.x*3.8+q.y*4.96+c+time*.84)*.5+.5;
   outcol+=vec3(.064,.038,.033)*ring*nearWave;
   float absZ=abs(p.z-109.34);
   if(absZ>1.353&&absZ<51.&&abs(refl.z)>.005){
    float v=(109.34+sign(p.z-109.34)*1.353-p.z)/refl.z;
    float windowX=p.x+v*refl.x-car+.19*a,windowY=p.y+v*refl.y+.18*b;
    float edge=max(abs(windowX+7.39)-14.35,0.);
    if(v>.005&&edge<.92&&windowY<3.23){
     float pane=band(windowY,.93,2.08,.27)*smoothstep(.09,.26,abs(fract(windowX*.794)-.5));
     vec3 side=mix(vec3(.138,.041,.064),vec3(.989,.497,.183),pane*.84);
     outcol=mix(outcol,side,.63*(1.-smoothstep(.0,.91,edge))*smoothstep(-.43,.61,windowY));
    }
   }
   float nearRail=1.-smoothstep(.0,.69,abs(absZ-.767));
   float wake=band(p.x-car,-23.,7.2,2.4)*speed*nearRail;
   outcol+=vec3(.72,.694,.614)*wake*(.36+.2*b);
   float mast=abs(mod(p.x+11.98+.18*b,20.)-10.);
   float post=smoothstep(9.842,9.99,mast)*exp(-.197*abs(p.z-112.49));
   outcol*=1.-.314*post;
   float lampDistance=min(abs(p.x+24.1),abs(p.x+324.1));
   float gleam=exp(-abs(p.z-105.82)*.168)*band(lampDistance,0.,19.,3.81);
   outcol+=.25*vec3(.99,.346,.103)*gleam*pow(abs(sin(.609*p.x+.213*b)),9.);
   outcol=mix(outcol,dusk,.674*smoothstep(113.,351.,d));
   gl_FragColor=vec4(outcol,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const water=new T.Mesh(new T.PlaneGeometry(1400,1250),mat)
 water.rotation.x=-PI/2;water.position.set(-638,-2.81,109.34)
 water.name='返照海・水面和車窗倒影';scene.add(water)
 return (t,position,velocity)=>{
  const u=mat.uniforms
  u.night.value=progress.value;u.clock.value=t;u.car.value=position;u.speed.value=velocity
  water.position.y=-2.817+progress.value*1.886
 }
}
