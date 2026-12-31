// Original residents.bin stays immutable. Form.ball used a centred loft,
// which put both eyes, the turtle's nostrils and the whale's tubercles on
// x=0. Restore only those connected ring ranges in the old four exports.
// A new export from studio/environment/residents.py already has these
// offsets. Never translate it twice or change the shared source geometry.
import * as T from '../vendor/three.module.min.js'
import {specimen} from '../art/specimens.mjs.js'
const old={
 // [total, first eye, second-side stride, x, y, z, radius]
 Longfin:[8395,4477,1904,1.539,-.167,3.91,.103],
 Turtle:[5619,4259,680,.214,.182,1.418,.057],
 Manta:[3167,1599,1178,2.076,.313,3.24,.151],
 Mackerel:[1106,224,435,.128,.073,.454,.041]
}
// Add low-count profiles to the local copies only. Keep a single
// geometry and draw call per species. Input may still be interleaved.
function closeLoops(g,index,extra){
 for(const [key,start] of [['position',0],['normal',-1],['color',3]]){
  const A=g.attributes[key],out=new Float32Array((A.count+extra.length)*3)
  if(start>=0){
   for(let i=0;i<A.count;i++){
    out[i*3]=A.getX(i);out[i*3+1]=A.getY(i);out[i*3+2]=A.getZ(i)
   }
   extra.forEach((v,i)=>{
    const a=(A.count+i)*3
    out[a]=v[start];out[a+1]=v[start+1];out[a+2]=v[start+2]
   })
  }
  g.setAttribute(key,new T.BufferAttribute(out,3))
 }
 g.setIndex(index)
}
function bridge(index,a,b){
 for(let i=0;i<a.length;i++){
  const next=(i+1)%a.length
  index.push(a[i],a[next],b[i],a[next],b[next],b[i])
 }
}
function turtleShell(g,p){
 const index=Array.from(g.index.array),extra=[],color=g.attributes.color
 // Seat a thin dark bevel beneath each raised scute instead of
 // letting the water show through the gap at its outer rim.
 function seat(start,n){
  const outer=[],inner=[]
  for(let j=0;j<n;j++){
   const k=start+j,x=p.getX(k),z=p.getZ(k)
   outer.push(k);inner.push(p.count+extra.length)
   extra.push([x,p.getY(k)-.048,z,.143,.069,.022])
  }
  bridge(index,inner,outer)
 }
 for(let k=0;k<5;k++)seat(950+k*30,6)
 for(const base of [1100,2230]){
  for(let k=0;k<5;k++)seat(base+k*30,6)
  for(let k=0;k<13;k++)seat(base+150+k*20,4)
 }
 for(let i=0;i<950;i++)if(i%38<=19){
  const x=p.getX(i),z=p.getZ(i)
  const h=.079+.359*Math.sqrt(Math.max(.003,1-(x/.852)**2-((z-.018)/1.09)**2))
  p.setY(i,Math.max(h,p.getY(i)))
  color.setXYZ(i,.191,.077,.024)
 }
 closeLoops(g,index,extra)
 // A shell must not bend with a paddle or lift with the neck. Mask
 // the original two pairs separately, leaving the scutes rigid.
 const zones=new Uint8Array(g.attributes.position.count)
 for(const first of [1510,2640]){
  zones.fill(1,first,first+360);zones.fill(2,first+360,first+720)
 }
 zones.fill(3,3360,5619)
 g.setAttribute('flipper52',new T.BufferAttribute(zones,1))
}
// The last 14-point mouth ring in the embedded fish
// was an open tube. Keep its UV-free rings, close the narrow lower lip
// and taper the two thin lobes into a fork ahead of the fin rays.
function finishSilver(g,p){
 const top=[.041,.045,.055,.063,.084,.109,.134,.17,.189,.195,.191,.183,.164,.128,.074,.008]
 const width=[.011,.02,.028,.046,.068,.087,.104,.126,.146,.156,.157,.15,.133,.111,.082,.047]
 const idx=Array.from(g.index.array)
 for(let j=0;j<16;j++)for(let k=0;k<14;k++){
  const a=k*2*Math.PI/14,i=j*14+k,w=width[j],x=Math.cos(a),y=Math.sin(a)
  const lip=j===15?-.018*x*x:0
  p.setXYZ(i,w*x,(j<7?.003:.019)+top[j]*y+lip,p.getZ(i)+(j===15?-.012*x*x:0))
 }
 for(let j=1;j<13;j++)idx.push(210,210+j,211+j)
 // Angle the two short paired pectoral fins down. The nine existing
 // rays on either side keep the narrow, more deeply notched tail.
 for(const b of [224,659]){
  for(let j=b+264;j<b+354;j++)p.setY(j,p.getY(j)*.65)
  for(let j=b+354;j<b+435;j++){
   const h=Math.abs(p.getY(j))
   p.setY(j,p.getY(j)*.734)
   p.setZ(j,p.getZ(j)+.072*(1.-Math.min(1,h/.33)))
  }
 }
 // Widen the existing dorsal leading edge into one continuous fan.
 for(let i=1094;i<1106;i++)p.setY(i,p.getY(i)*.78)
 // Thin dorsal, pelvic and anal webs share their original armour.
 const extra=[]
 function blade(rows,w){
  let prev
  for(let k=0;k<rows.length;k++){
   const [x,y,z,breadth]=rows[k],ids=[]
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    ids.push(p.count+extra.length)
    const rgb=i===0||k===rows.length-1?[.828,.514,.057]:[.189,.231,.216]
    extra.push([x+w*Math.sin(a)*(k===rows.length-1?.22:1),y,z+breadth*Math.cos(a),...rgb])
   }
   if(prev)bridge(idx,prev,ids)
   prev=ids
  }
 }
 blade([[0,.157,-.021,.123],[0,.218,-.043,.082],[0,.281,-.072,.011]],.011)
 blade([[0,.077,-.483,.092],[0,.113,-.499,.067],[0,.179,-.554,.009]],.009)
 blade([[0,-.039,-.465,.096],[0,-.085,-.494,.071],[0,-.16,-.546,.009]],.008)
 for(const s of [-1,1])blade([[s*.055,-.147,.189,.081],[s*.092,-.19,.142,.061],[s*.147,-.293,.07,.009]],.011)
 closeLoops(g,idx,extra)
}
// The supplied bent cephalic lobes point down and toward one another.
// Reuse the old 4 x 14 rings and turn each ring normal with the bend.
function finishRay(g,p,col){
 const idx=Array.from(g.index.array)
 const rows=[[3.84,-.069,1.375,.568],[4.084,-.092,1.246,.511],[4.292,-.114,1.164,.46],
  [4.39,-.131,1.109,.387],[4.328,-.142,1.036,.341],[4.107,-.146,.921,.292],[3.72,-.128,.032,.018]]
 rows.forEach(([z,y,w,h],i)=>{
  for(let j=0;j<31;j++){
   const k=(18+i)*31+j,a=j*2*Math.PI/31,u=Math.cos(a),v=Math.sin(a)
   p.setXYZ(k,w*u,y+h*v,z-.067*u*u)
   if(i===3)col.setXYZ(k,.216,.275,.301)
   if(i>=4)col.setXYZ(k,.006,.011,.017)
  }
 })
 for(let j=1;j<30;j++)idx.push(744,744+j,745+j)
 const lobes=[[1.49,.088,3.05,.496],[1.502,-.023,4.027,.392],[1.299,-.737,4.538,.274],[.663,-1.089,4.691,.046]]
 // Keep original attachment rings and loft the bend between them.
 const linked=[],extra=[]
 const onLobe=i=>i>=1543&&i<1599||i>=2721&&i<2777
 for(let j=0;j<idx.length;j+=3)if(!onLobe(idx[j]))linked.push(idx[j],idx[j+1],idx[j+2])
 for(const s of [-1,1]){
  const b=s>0?2721:1543
  const line=new T.CatmullRomCurve3(lobes.map(([x,y,z])=>new T.Vector3(s*x,y,z)))
  let prior
  for(let i=0;i<=12;i++){
   const t=i/12,U=Math.min(2,Math.floor(t*3)),w=t*3-U,k=t*3
   const r=lobes[U][3]*(1-w)+lobes[U+1][3]*w
   const {x,y,z}=line.getPoint(t),{x:dx,y:dy,z:dz}=line.getTangent(t)
   const h=Math.hypot(dy,dz),ring=[]
   for(let j=0;j<14;j++){
    const u=r*Math.cos(j*Math.PI/7),v=r*Math.sin(j*Math.PI/7)
    const X=x+u*h,Y=y+v*dz/h-u*dx*dy/h,Z=z-v*dy/h-u*dx*dz/h
    const a=Math.min(1,t*3.48),f=.92+.08*Math.cos(j*.449)
    const rgb=[.014+.717*a*f,.038+.668*a*f,.069+.543*a*f]
    if(!(i%4)){
     const id=b+k*14+j
     p.setXYZ(id,X,Y,Z);col.setXYZ(id,...rgb);ring.push(id)
    }else{
     ring.push(p.count+extra.length);extra.push([X,Y,Z,...rgb])
    }
   }
   if(prior)bridge(linked,prior,ring)
   prior=ring
  }
  for(let i=1;i<13;i++)linked.push(prior[0],prior[i],prior[i+1])
 }
 closeLoops(g,linked,extra)
}
const cache=new WeakMap()
export function portrait(name){
 const source=specimen(name),layout=old[name]
 if(!source||!layout)return source
 if(cache.has(source))return cache.get(source)
 const [n,a,stride,X,Y,Z,r]=layout
 const v=source.attributes.position
 if(v.count!==n)return source
 for(const start of [a,a+stride]){
  const i=start+4*12
  if(Math.abs(v.getX(i)-.63*r)>.00013||Math.abs(v.getY(i)-Y)>.00013||Math.abs(v.getZ(i)-Z)>.00013)return source
 }
 const g=source.clone(),p=g.attributes.position
 const shift=(i,count,x)=>{for(let j=i;j<i+count;j++)p.setX(j,p.getX(j)+x)}
 for(const s of [-1,1]){
  const b=s>0?a+stride:a
  shift(b,108,s*X)
  shift(b+108,108,s*(X+.28*r))
  shift(b+216,48,s*(X+.74*r))
  if(name==='Longfin'){
   for(let j=0;j<16;j++)shift(b+444+35*j,35,s*(.956-.481*(j+.6)/16)*(.78+.17*Math.sin(5*j)))
  }
  if(name==='Turtle'){
   shift(b+282,48,s*.041)
   for(let j=0;j<10;j++)shift(b+330+35*j,35,s*(.153+.042*Math.sin(j*2.37)))
  }
 }
 // The plates use a higher dome. Extend the shell to their back
 // without lifting the pale belly. Taper the ray's wing camber with
 // the chord so the final edge comes to a gentle tip.
 if(name==='Turtle')turtleShell(g,p)
 if(name==='Manta')for(let i=0;i<n;i++){
  const t=(Math.abs(p.getX(i))-1.18)/9.11
  if(t<.773)continue
  const h=.088+.631*t*t
  p.setY(i,h+(p.getY(i)-h)*Math.min(1,.042+4.24*(1-t)))
 }
 if(name==='Mackerel')finishSilver(g,p)
 if(name==='Manta')finishRay(g,p,g.attributes.color)
 if(name!=='Longfin')g.computeVertexNormals()
 g.computeBoundingSphere();g.computeBoundingBox()
 g.userData.paired52=true;cache.set(source,g)
 return g
}

// Rest coordinates keep pigment attached to scales, scutes and skin.
// Close detail fades before subpixel lines would sparkle underwater.
export const coat52=[
 `
   float grooves52=1.-smoothstep(.031,.21,abs(sin(atan(q47.x,-q47.y)*34.)));
   float bib52=(1.-smoothstep(-.81,-.21,q47.y))*smoothstep(-.22,1.62,q47.z)*smoothstep(.24,.86,skin47);
   float patches52=.51+.19*sin(q47.z*8.7+2.7*sin(q47.x*6.91))+.147*cos(q47.y*10.81+q47.x*7.912+sin(q47.z*5.37));
   float motley52=smoothstep(.564,.893,patches52+.137*freckle47)*skin47;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.41,1.21,1.113)+.126*motley52,(1.-bib52)*.59);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.71,.623)*(.92-.32*grooves52*close52+.057*freckle47),bib52*.77);
   roughnessFactor=.39+.23*bib52+.058*freckle47;
 `,
 `
   vec2 uvS52=q47.zx*vec2(12.7,11.98)+q47.y*vec2(-.61,3.73);
   float faceS52=smoothstep(1.02,1.289,q47.z);
   uvS52=mix(uvS52,q47.zy*vec2(14.17,13.93)+q47.x*vec2(-5.41,2.17),faceS52);
   uvS52+=.081*sin(uvS52.yx*1.64);
   uvS52.x+=.5*mod(floor(uvS52.y),2.);
   vec2 cell52=abs(fract(uvS52)-.5);
   float dShell52=max(cell52.y,dot(cell52,vec2(.866,.5)));
   float rim52=smoothstep(.346,.513,dShell52);
   float shell52=(1.-smoothstep(.79,.856,abs(q47.x)))*(1.-smoothstep(.9,1.114,abs(q47.z)))*smoothstep(-.116,.097,q47.y);
   float scale52=smoothstep(.038,.112,diffuseColor.g)*(1.-shell52);
   float plate52=.61+.31*sin((q47.z+.147*sin(q47.x*11.21))*63.)+.081*freckle47;
   vec3 limb52=vec3(.082,.109,.055)+vec3(.388,.304,.159)*rim52*close52+vec3(.067,.049,.02)*plate52;
   diffuseColor.rgb=mix(diffuseColor.rgb,limb52,scale52*.895);
   diffuseColor.rgb+=vec3(.088,.052,.012)*shell52*plate52*close52;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.213,.085,.036),shell52*(1.-smoothstep(-.056,.187,q47.y))*.77);
   roughnessFactor=.46-.133*shell52;
 `,
 `
   vec2 scales52=q47.zy*vec2(9.71,8.76)+.07*sin(q47.zz*6.1);
   scales52.x+=step(1.,mod(floor(scales52.y),2.))*.5;
   float scale52=abs(length(fract(scales52)-.5)-.417);
   float shell52=(1.-smoothstep(.031,.119,scale52))*smoothstep(.041,.366,abs(q47.x));
   diffuseColor.rgb*=1.+close52*(.127*shell52+.057*sin(q47.z*49.1-.32*q47.y));
   roughnessFactor=.481+.138*shell52;
 `,
 `
   float middle52=smoothstep(-.895,-.42,q47.z)*(1.-smoothstep(.368,.629,q47.z));
   float back52=smoothstep(.013,.11,q47.y);
   float stripes52=smoothstep(.014,.237,sin(q47.z*51.+q47.y*10.1+.58*cos(q47.y*21.+q47.z*2.81)));
   vec3 ink52=mix(vec3(.021,.155,.177),vec3(.009,.038,.051),stripes52);
   vec3 silver52=mix(vec3(.513,.67,.713),ink52,back52);
   float pattern52=middle52*(1.-smoothstep(.153,.232,abs(q47.x)))*smoothstep(.007,.059,diffuseColor.g);
   diffuseColor.rgb=mix(diffuseColor.rgb,silver52,pattern52*.937);
   float jaw52=1.-smoothstep(.003,.015,abs(q47.y-.018+.079*(.717-q47.z)));
   float nose52=smoothstep(.487,.628,q47.z)*jaw52;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.081,.073),max(.853*nose52,.54*smoothstep(.699,.733,q47.z)));
   float cheek52=smoothstep(.101,.126,abs(q47.x))*(1.-smoothstep(.111,.178,abs(q47.y-.022)));
   float flap52=q47.z-.274-1.974*pow(abs(q47.y-.026),2.);
   float split52=1.-smoothstep(.003,.017,abs(flap52));
   diffuseColor.rgb*=1.-.57*cheek52*split52*close52;
   float glints52=.5+.5*sin(172.*q47.z+4.91*sin(q47.y*73.));
   diffuseColor.rgb+=.046*close52*pattern52*glints52;
   roughnessFactor=.22+.195*back52;
 `,
 `
   float scroll52=smoothstep(1.01,1.48,abs(q47.x))*(1.-smoothstep(1.51,1.872,abs(q47.x)))*smoothstep(3.23,4.114,q47.z);
   float marks52=sin(q47.x*1.17+1.77*q47.z+3.61*sin(q47.z*1.79))*.47+.54*cos(q47.x*2.341+q47.z*3.61);
   float leather52=smoothstep(.085,.9,q47.y)*smoothstep(.05,.23,diffuseColor.b+.014);
   diffuseColor.rgb+=vec3(.025,.041,.067)*smoothstep(.31,1.14,marks52+.228*freckle47)*leather52;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.752,.688),scroll52*.941);
   roughnessFactor=.47;
 `
]
