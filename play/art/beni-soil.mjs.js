// Dye fields. Ribbon coordinates, irrigation and cottage contacts share
// one small chart. Deep colour is in the plants. Close to the ground a
// visitor sees gravel and packed earth through openings in their rows.
import * as T from '../vendor/three.module.min.js'
import {plots,core,plot,paths,between,channel,farmsteads,soft} from './beni-plan.mjs.js'
import {daylight} from '../almanac.mjs.js'
const {min,max,abs,sin,cos,ceil,floor,hypot}=Math
const n=768,pitch=2,box=n/(2*pitch)
let plane
export function harvest52(){
 // Once late-summer fields are cut the bare rows persist through the night.
 return soft(.759,.906,daylight.season)
}
export function beniMap(){
 if(plane)return plane
 const a=new Uint8Array(n*n*4)
 const stamp=(x,z,w,d,r,g,b,f,force=false)=>{
  const X=n*.5+pitch*x,Z=n*.5+pitch*z,D=pitch*d+.23,W=pitch*w+.23
  const left=max(0,floor(X-W)),right=min(n,ceil(X+W))
  for(let j=max(0,floor(Z-D));j<min(n,ceil(Z+D));j++){
   const v=(j+.5-Z)/D
   let k=(left+j*n)*4
   for(let i=left;i<right;i++,k+=4){
    const u=(i+.5-X)/W,t=1-u*u-v*v
    if(t<=0)continue
    const p=min(1,t*1.94),q=p*p*(3-2*p)
    a[k]=max(a[k],r*q);a[k+1]=max(a[k+1],g*q);a[k+2]=max(a[k+2],b*q)
    if(force)a[k+3]=min(a[k+3],255-f*q)
    else a[k+3]=max(a[k+3],f*q)
   }
  }
 }
 const sample=(x,z,c=1)=>x<=-box||x>=box||z<=-box||z>=box?0:a[4*(floor(x*pitch+n*.5)+n*floor(z*pitch+n*.5))+c]/255
 const beds=[]
 for(let i=0;i<plots.length;i++){
  const q=plots[i]
  let len=0,mean=0
  for(let j=0;j<q.length;j++){
   const [x,z,u,v]=q[j]
   mean+=hypot(x-u,z-v)/q.length
   if(j)len+=(hypot(q[j-1][0]-x,q[j-1][1]-z)+hypot(q[j-1][2]-u,q[j-1][3]-v))*.5
  }
  const K=ceil(len/(i<core?1.38:1.08)),M=ceil(mean/.417)
  const tone=i%5===4?83:i%3===1?118:168
  for(let j=0;j<K;j++){
   const f=(j+.48)/K,th=91+52*cos(3*i+f*6)+.571*tone
   for(let k=0;k<=M;k++){
    const [x,z]=plot(q,f,k/M)
    stamp(x,z,.927,1.24,187+21*sin(i),0,0,0)
    stamp(x,z,.817,.422,182,0,0,th)
   }
  }
  beds.push({q,K,mean})
 }
 for(const [W,row] of paths){
  const M=row.length*65
  for(let i=0;i<=M;i++){
   const [x,z]=between(row,i/M),[a,b]=between(row,(i+.4)/M)
   const w=W*(1+.102*sin(.193*i)+.065*cos(4*x+.2*z))
   stamp(x,z,w,w,0,180,0,255,true)
   if(W>1.75){
    const len=hypot(a-x,b-z)||1
    for(const s of [-1,1])stamp(x+(b-z)/len*s*.68,z-(a-x)/len*s*.68,.51,.51,0,243,0,255,true)
   }
  }
 }
 for(let s of [-1,1])for(let j=0;j<305;j++){
  const z=-26.5+.191*j,x=channel(s,z)
  stamp(x,z,1.891,1.28,0,0,149,255,true)
 }
 for(const [x,z,w,d,rise,yaw] of [...farmsteads,[24.54,-8.97,6.7,5.51,3,0]]){
  const c=cos(yaw),s=sin(yaw)
  for(let i=-w/2;i<=w/2+.32;i+=.729)for(let j=-d/2;j<=d/2+.14;j+=.71){
   const X=x+i*c+j*s,Z=z+j*c-i*s
   stamp(X,Z,2.697,2.78,0,185,114,255,true)
   stamp(X,Z,1.174,1.37,0,194,235,255,true)
   stamp(X+rise*.53,Z+rise*.57,2.91,2.41,0,72,105,255,true)
  }
 }
 const tex=new T.DataTexture(a,n,n,T.RGBAFormat)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 plane={tex,sample,beds}
 return plane
}
export const farmSoil=`
 if(max(abs(p.x-2980.),abs(p.y-5660.))<192.){
  vec2 fieldXY=p-vec2(2980.,5660.);
  vec4 tint52=texture2D(beni52,(fieldXY+.317*(d-.46))/384.+.5);
  float soil52=texture2D(grain,fieldXY*.49).r;
  float farm52=1.-smoothstep(.58,.981,length(fieldXY*vec2(.00528,.0071)));
  float dye52=texture2D(grain,fieldXY*.022+vec2(.71,.05)).r;
  // Cool sweeps along the irrigation banks, dry straw at footpath edges.
  float sward131=texture2D(grain,fieldXY*vec2(.0028,.0046)+vec2(.19,.67)).r;
  float seed131=smoothstep(.29,.74,.63*sward131+.37*dye52);
  vec3 grass52=mix(vec3(.038,.105,.050),vec3(.167,.236,.072),seed131);
  grass52=mix(grass52,vec3(.207,.216,.074),.57*smoothstep(.02,.41,tint52.g));
  grass52*=mix(.80,1.24,d)*(1.-.26*tint52.b);
  float bankMoss52=smoothstep(.12,.61,.34*soil52+.61*d+.052*dye52);
  diffuseColor.rgb=mix(diffuseColor.rgb,grass52*(.77+.295*bankMoss52),farm52*.892);
  float fade52=smoothstep(47.,298.,length(cameraPosition-earth));
  float bloom52=smoothstep(.078,.62,tint52.a)*mix(.14,1.,fade52)*(1.-fieldCut52*.896);
  vec3 row52=mix(vec3(.157,.098,.038),vec3(.097,.166,.019),tint52.a*(1.-fieldCut52*.553));
  row52=mix(row52,mix(vec3(.41,.139,.009),vec3(.746,.224,.012),dye52),bloom52*.87);
  diffuseColor.rgb=mix(diffuseColor.rgb,row52*(.366+.67*d+.681*soil52),smoothstep(.089,.761,tint52.r)*.878);
  float track52=smoothstep(.033,.802,tint52.g+.103*(soil52-.612));
  vec3 cart52=mix(vec3(.339,.223,.099),vec3(.503,.373,.208),d+.071*soil52);
  diffuseColor.rgb=mix(diffuseColor.rgb,cart52*(.236+.884*d+.515*soil52),track52*.963);
  diffuseColor.rgb*=1.-.72*tint52.b;
  // The survey encodes ruts above 180/255 and irrigation in blue.
  tread114=vec4(track52*(1.-smoothstep(.018,.22,tint52.b)),
     smoothstep(.715,.91,tint52.g),1.-smoothstep(.27,.64,tint52.g),0.);
 }
`

