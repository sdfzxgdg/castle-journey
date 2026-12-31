// The interior is the supplied city model with its own walkable spline
// network. These additions take measurements in that space, not world 0.
import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {skyX,skyBase,skyZ} from '../atlas.mjs.js'
import {bloomField} from './moon52-cast.mjs.js'
import {terraceStone} from './moon52-orchard.mjs.js'
import {highEaves} from './moon52-eaves.mjs.js'
const {min,max,sin,cos,hypot,abs,PI}=Math
const tau=2*PI,pale=0xe8d9b7,honey=0xbf9965,ochre=0xa2845c
const foliage=[0x5d8038,0x69963d,0x527336,0x355133,0x335232,0x7c9d48]
const flower=[0xeb9c83,0xf4c674,0xffe0a9,0xebb1b4,0xfff2d6,0xa3b9df]
const paving=[0xbdaa81,0xa49776,0xbbad8d,0xbfaf89,0x9d9476,0xcdb88b]
const warm=[pale,honey,0xdec69b,0xc8b991,0xc3a574]
function shadeMesh(m,clock,ground=false){
 if(!m)return
 const mat=m.material,former=mat.onBeforeCompile.bind(mat),k=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>k+'-orchard52-'+(ground?'loam':'pale')
 mat.onBeforeCompile=(s,renderer)=>{
  former(s,renderer)
  s.uniforms.orchardDust52={value:bloomField()};s.uniforms.sun52=clock
  s.vertexShader='varying vec3 cloud52;\n'+s.vertexShader.replace('#include <project_vertex>',`
   cloud52=(modelMatrix*vec4(transformed,1.)).xyz;
   if(modelMatrix[3].y>800.)cloud52-=vec3(${skyX.toFixed(1)},${skyBase.toFixed(1)},${skyZ.toFixed(1)});
   #include <project_vertex>
  `)
  s.fragmentShader='varying vec3 cloud52; uniform vec4 sun52; uniform sampler2D orchardDust52;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 garden52=cloud52;
   float terrace52=smoothstep(234.,240.,garden52.y);
   vec2 bough52=garden52.xz-sun52.xy*(.27+.026*(garden52.y-234.));
   vec4 broad52=texture2D(orchardDust52,bough52*.029+sun52.w*vec2(.0018,.0007));
   vec4 tip52=texture2D(orchardDust52,bough52*.107+vec2(.491,.125)+broad52.rg*.031);
   float branch52=.46*broad52.r+.265*broad52.g+.165*broad52.b+.061*tip52.g+.049*tip52.b;
   float speck52=smoothstep(.451,.577,branch52);
   float bias52=smoothstep(219.,233.,garden52.y)*(1.-smoothstep(267.,306.,garden52.y));
   float glow52=(speck52-.583)*bias52*sun52.z;
   outgoingLight*=vec3(.884,.931,.981)+vec3(.621,.473,.294)*glow52;
   ${ground?`
    vec4 silt52=texture2D(orchardDust52,garden52.xz*.159+vec2(.123,.237));
    float grain52=.174*(silt52.a-.5)+.288*(silt52.g-.5)+.25*(silt52.r-.5);
    float glen52=1.-smoothstep(.05,.29,abs(garden52.y-mix(234.,252.,terrace52)));
    float loam52=smoothstep(.018,.085,outgoingLight.g-outgoingLight.r)*glen52;
    outgoingLight*=mix(vec3(1.),vec3(.701,.781,.763)+grain52,loam52);
    outgoingLight=mix(outgoingLight,vec3(.068,.047,.021),loam52*smoothstep(.563,.773,1.-dot(silt52.rgb,vec3(.38,.45,.17)))*.633);
   ` : ''}
   #include <opaque_fragment>`)
 }
}
// Old crossed cones become individual slender stems. Use the exact
// tip and tint of each supplied four-petal spray. Do not touch paving,
// flight columns, the survey marker, or the guard rails in the same batch.
function tendLegacy(city,b,r){
 const court=city.group.children.find(m=>parseInt(m.name)===34)
 if(!court)return
 const g=court.geometry,I=g.index,p=g.attributes.position,c=g.attributes.color
 const K=city.upper.markerIndexStart
 let count=0
 for(let i=0;i+17<K;i+=3){
  const k=I.getX(i),a=I.getX(i+1),v=I.getX(i+2)
  if(abs(p.getY(k)-233.91)>.0003||abs(p.getY(a)-233.96)>.0003||
    abs(p.getX(a)-p.getX(k)-.115)>.0003)continue
  const x=p.getX(v),y=p.getY(v),z=p.getZ(v)
  const h=I.getX(i+5)
  if(abs(p.getX(h)-x)>.0001||abs(p.getZ(h)-z)>.0001||abs(p.getY(h)-y)>.0001)continue
  const q=I.getX(i+3),w=I.getX(i+4),lean=-.019+.064*r()
  p.setX(k,x-.007+lean);p.setX(a,x+.009+lean)
  p.setXYZ(q,x+lean,233.925,z-.008);p.setXYZ(w,x+lean,233.925,z+.009)
  // Ground stem with a pair of leaf sheaths and a petal back.
  const tone=foliage[count%6]
  for(let s of [-1,1]){
   const a=count*2.382+s*1.517,t=sin(a),u=cos(a),d=.048+.088*r()
   const base=[x+lean*.86,233.961,z],mid=[x+t*d*.57+lean*.524,234+(y-234)*.324,z+u*d*.57]
   const tip=[x+t*d,mid[1]+.01+.056*r(),z+u*d]
   b.quad(base,[mid[0]+.022*u,mid[1]-.018,mid[2]-.022*t],tip,mid,tone)
   b.quad(base,mid,tip,[mid[0]-.021*u,mid[1]-.018,mid[2]+.021*t],tone,.815)
  }
  for(let j=0;j<4;j++){
   const t=i+6+j*3,k=I.getX(t),l=I.getX(t+1),v=I.getX(t+2),a=j*PI*.5
   const tone=new T.Color().fromBufferAttribute(c,k)
   const u=[p.getX(l),p.getY(l),p.getZ(l)],w=[p.getX(v),p.getY(v),p.getZ(v)]
   const d=hypot(x-u[0],z-u[2])
   const h=[x+1.066*d*sin(a),y+.073+.018*r(),z+1.066*d*cos(a)]
   const mid=[x+.56*d*sin(a),y+.047,z+.56*d*cos(a)]
   b.quad(u,h,w,mid,tone,.949+r()*.156)
   b.quad([x,y,z],u,mid,w,tone,.843)
  }
  if(count%3===0)b.ell(x,y+.038,z,.024,.013,.024,0xedb13e,6,3)
  i+=15;count++
 }
 if(count){p.needsUpdate=true;g.computeVertexNormals()}
 return count
}
function vine(o,p,q,span,droop,wind){
 const {bark,green,bloom,r,pick}=o
 let last=p
 for(let j=1;j<=8;j++){
  const a=j/8,u=sin(PI*a),next=p.map((v,i)=>v+(q[i]-v)*a+[.117*u*sin(7*a+wind),-.14*droop*u,-u*.156][i])
  const size=span*(1.19-.783*a)
  bark.beam(last,next,size*.097,0x53602c,5,.061*size)
  for(let i=0;i<3;i++){
   const t=j*.947+i*2+wind,d=.534+r()*.745
   const v=[sin(t),0,cos(t)],l=[cos(t),0,-sin(t)]
   const point=(w,h,y)=>next.map((n,k)=>n+size*(v[k]*w*d+l[k]*h+(k===1?y:0)))
   const col=pick(foliage),A=point(.8,.027,-.632),B=point(.438,0,-.144)
   for(const s of [-1,1]){
    const c=point(.024,.22*s,.027),e=point(.47,.373*s,-.041)
    green.quad(next,c,e,B,col,.862)
    green.quad(e,A,B,B,col)
   }
   if(j===2&&i===1&&wind>1.71)bloom.ell(...point(.193,.033,.163),size*.147,size*.141,size*.144,pick(flower),7,3,t,.251)
  }
  last=next
 }
}
function arch(o,A,B,h){
 const {wall,green,r,pick}=o
 const [x,z]=A,[u,v]=B,dx=u-x,dz=v-z,L=hypot(dx,dz),nx=dx/L,nz=dz/L
 const rise=min(3.124,L*.328),cx=(x+u)/2,cz=(z+v)/2,y=h-rise-.383
 const point=(a,edge,t)=>[cx+nx*(L*.5-.254+edge)*cos(a)-nz*t,y+(rise+edge)*sin(a),cz+nz*(L*.5-.254+edge)*cos(a)+nx*t]
 const blocks=16
 for(let j=0;j<blocks;j++){
  const l=PI*(j+.018)/blocks,t=PI*(j+.981)/blocks
  const c=pick(warm),d=.407+.084*r(),depth=.601+.052*r()
  for(const s of [-1,1]){
   const a=point(l,0,d*s),b=point(t,0,d*s),g=point(t,depth,d*s),e=point(l,depth,d*s)
   wall.quad(a,b,g,e,c,.938+r()*.118)
   wall.quad(a,e,point(l,depth,0),point(l,0,0),ochre,.857)
   wall.quad(b,g,point(t,depth,0),point(t,0,0),honey,.774)
   if(j%3!==0&&j>1&&j<15){
    const p=point((l+t)*.5,depth,d*s)
    const v=[p[0]-.45*nz*s,max(y>250?254.702:236.718,p[1]-1.281-r()*min(1.99,y-236.42)),p[2]+.35*nx*s]
    vine(o,p,v,.209+.177*r(),.65,3.16*j)
   }
  }
  wall.quad(point(l,0,d),point(t,0,d),point(t,0,-d),point(l,0,-d),c,.75)
  wall.quad(point(l,depth,d),point(t,depth,d),point(t,depth,-d),point(l,depth,-d),c,1.087)
  if(j>1&&j<13){
   const p=point((l+t)*.5,depth,.196)
   green.ell(...p,.514,.201+r()*.202,.291,pick(foliage),7,3,j,.302)
  }
 }
 for(let k of [0,PI]){
  const p=point(k,.247,0)
  wall.beam([p[0],p[1]-.157,p[2]],[p[0],p[1]+.199,p[2]],.871,honey,12,.793)
 }
}
function flowers(o,x,y,z,d,seed,colour){
 const {green,bloom,r,pick}=o
 const point=(v,w,t,a)=>[x+d*(v*cos(a)-w*sin(a)),y+t*d,z+d*(v*sin(a)+w*cos(a))]
 for(let k=0;k<11;k++){
  const a=k*2.384+seed,w=.063+.087*r(),h=.27+.336*r(),l=.546+.486*r()
  const p=point(.01,0,-.049,a),m=point(.452,0,h,a),tip=point(l,0,h*(.25+r()*.87),a),col=pick(foliage)
  for(const s of [-1,1]){
   const g=point(.41,s*w,h-.063,a)
   green.quad(p,point(.216,s*.86*w,h*.443,a),g,m,col,.788+.186*r())
   green.quad(m,g,point(l*.77,s*.77*w,h*.773,a),tip,col)
  }
 }
 for(let j=0;j<5;j++){
  const a=seed+2.488*j,d0=.066+.495*r(),h=.68+.309*r(),len=d*(.154+.129*r())
  const v=point(d0,0,h,a)
  green.beam(point(d0*.237,0,-.047,a),v,d*.021,0x58732b,4,d*.012,false)
  const count=j%2?7:6
  for(let k=0;k<count;k++){
   const b=a+tau*k/count
   const petal=(w,t,bend)=>[v[0]+len*(t*cos(b)-w*sin(b)),v[1]+len*(bend+.153*sin(b*2)),v[2]+len*(t*sin(b)+w*cos(b))]
   for(let f of [-1,1])bloom.quad(v,petal(f*.37,.537,.326),petal(f*.23,.94,.437),petal(0,1,.28),colour,.879+.275*r())
  }
  bloom.ell(v[0],v[1]+len*.089,v[2],len*.242,len*.216,len*.252,0xebaa34,6,3)
 }
}
function paths(city,o){
 const {r,pick,wall,green,walker}=o
 const lane=city.roads.find(v=>v.id==='moon'),points=lane.path
 const cross=(j,d,y)=>{
  const [x,,z]=points[j],[u,,v]=points[max(0,j-1)],[s,,t]=points[min(points.length-1,j+1)]
  const nx=t-v,nz=u-s,l=hypot(nx,nz)
  return [x+d*nx/l,234.077+y,z+d*nz/l]
 }
 for(let j=4;j<points.length-5;j++){
  const at=(q,d,y)=>{const a=cross(j,d,y),b=cross(j+1,d,y);return a.map((v,k)=>v+q*(b[k]-v))}
  // Each ashlar has an actual bevel and recessed toe, not a second
  // offset plane. Settlement varies by course, under 1.7 cm at the lip.
  for(let k=-2;k<=2;k++){
   const u=k*.502-.234,v=u+.469,d=.009+r()*.007
   if(r()<.061||abs(k)===2&&r()<.253)continue
   const skew=(r()-.5)*.072,pickTone=pick(paving)
   const profile=(a,y)=>[at(.009+a,u+a,y),at(.022+a,v-a,y),at(.988-a,v-a+skew,y),at(.968-a,u+a+skew,y)]
   const edge=profile(.007,-.038),lip=profile(.023,d)
   wall.quad(...lip,pickTone,.982+.106*r())
   for(let i=0;i<4;i++)wall.quad(edge[i],edge[(i+1)%4],lip[(i+1)%4],lip[i],pickTone,.83)
  }
  for(let s of [-1,1]){
   const t=.139+.583*r(),[x,,z]=at(t,s*(2.074+1.514*r()),0)
   const y=walker.floor(x,z,234)
   if(!Number.isFinite(y)||abs(y-234)>.084||hypot(x-20.45,z+67.5)<2.472||hypot(x-25.901,z+58.83)<1.818)continue
   if(j%3!==0)flowers(o,x,y,z,.243+.291*r(),j,pick(flower))
   const [u,,v]=at(.653,s*1.419,0)
   const h=walker.floor(u,v,234)
   if(Number.isFinite(h)&&abs(h-234)<.11&&h<234.033)
    green.ell(u,h-.028,v,.327,.103,.353,pick(foliage),7,4,j,.311)
  }
 }
}
// Return the centre of the three original water meshes. The stone lip
// has its own elevation, so petals and leaves use only the water level.
function ponds(o){
 const {green,bloom,r,pick}=o
 for(const [x,z,radius] of [[125.2,-10.85,4.68],[126.4,7.25,2.14],[135.62,16.08,1.43]]){
  const y=252.1+.022*sin(x*.45+z*.24)+.013*cos(z*.47-x*.49)+.017*sin(x*.135+z*.22)+.121
  for(let i=0;i<11*radius;i++){
   const a=i*.14+sin(i*.54),w=radius*(.713+r()*.219)
   const u=x+w*cos(a),v=z+w*sin(a),d=.095+.168*r(),c=pick(foliage)
   const leaf=(b,h)=>[u+d*h*cos(b),y+.012+.014*h+.011*r(),v+d*h*sin(b)]
   for(let k=0;k<9;k++){
    const l=a+.648*k,t=l+.648
    green.quad(leaf(l,.14),leaf(l,1),leaf(t,1),leaf(t,.14),c,.851+.235*r())
   }
   if(i%5===0){
    for(let j=0;j<13;j++){
     const t=j*2.44,q=(b,h,bend)=>[u+.129*(h*cos(t)-b*sin(t)),y+.017+.16*bend,v+.129*(h*sin(t)+b*cos(t))]
     bloom.quad(q(0,.026,0),q(-.343,.53,.28),q(0,.7+.32*r(),.38+.523*r()),q(.344,.466,.275),j%4?0xffebe2:0xe2a9a6,.875+.177*r())
    }
    bloom.ell(u,y+.088,v,.033,.027,.033,0xefbc39,7,3)
   }
  }
 }
}
function terrace(o){
 const {walker,r,pick,green}=o
 for(const [x,z,w,n,c] of [
   [119.1,-7.14,1.971,10,0xffd6db],[129.761,-6.827,1.341,7,0xffecd3],
   [113.716,-17.226,2.136,8,0xc8d8fa],[117.394,-7.614,1.986,9,0xd98691],
   [129.73,7.564,1.49,6,0xffeaaa],[124.147,10.191,1.161,5,0xf3d0d2],
   [140.384,-7.671,1.494,7,0xefac71],[137.448,1.01,1.366,6,0xffdbe4],
   [118.762,7.214,1.1,4,0xffeccd],[110.434,3.114,1.841,8,0xf1c9cb]
 ]){
  for(let j=0;j<n;j++){
   const d=w*max(.19,r()**.592),a=2.382*j,X=x+d*cos(a),Z=z+d*sin(a),Y=walker.floor(X,Z,252.1)
   if(!Number.isFinite(Y)||abs(Y-252.1)>.096||hypot(X-125.2,Z+10.85)<5.074||hypot(X-126.4,Z-7.25)<2.52)continue
   flowers(o,X,Y,Z,.341+r()*.352,a,c)
   if(j%2)green.ell(X,Y+.077,Z,.248,.162,.356,pick(foliage),7,4,j,.293)
  }
 }
 // Measure arches from the standing drums alone. Broken shafts stay
 // broken and the intervening doors have over four metres of headroom.
 arch(o,[117.42,-11.76],[118.66,-17.07],260.04)
 arch(o,[132.5,-16.38],[141.6,-16.16],259.63)
 arch(o,[141.6,-16.16],[141.25,-9.17],261.074)
 arch(o,[132.5,-24.85],[132.5,-16.38],259.096)
 arch(o,[131.99,8.13],[137.2,12.1],258.644)
 arch(o,[112.5,12],[110.1,3.7],257.812)
}
function edge(o){
 // The three trees along the railing also bear the long hanging vines.
 // The tips below are measured from those stems, not detached shrubs.
 const {buds,bark,r,pick}=o
 const route=[[34,-64,8.1],[-1,-71,6.3],[-19.3,-71,8.88]]
 for(const [x,z,h] of route){
  const y=234+h*.68
  for(let j=0;j<7;j++){
   const a=2.39*j,d=1.538+1.783*r()
   const base=[x+.24,y-.19,z-.14],elbow=[x+d*.684*sin(a),y+.683+r(),z+d*.617*cos(a)]
   const v=[x+d*sin(a),y+1.457+.673*r(),z+d*cos(a)]
   bark.beam(base,elbow,.123,0x634731,7,.064)
   bark.beam(elbow,v,.081,0x53452e,7,.048)
   vine(o,v,[v[0]+.216,v[1]-1.19-r()*2.411,v[2]-.234],.392,.75,j)
   for(let k=0;k<6;k++){
    const u=2.382*k+a*.39,L=.688+.33*cos(u-j*2.41)
    const h=.39+r()*.451,tone=pick(foliage)
    const tip=[v[0]+L*cos(u),v[1]-.28+.383*sin(u*2),v[2]+L*sin(u)]
    bark.beam(v,tip,.031,0x6c542d,4,.009,false)
    buds.push([...tip,.793,h+.286,.782,tone,u,.363,-.39])
    buds.push([.57*tip[0]+.43*v[0],.57*tip[1]+.43*v[1],.57*tip[2]+.43*v[2],.716,.797,.737,tone,u+1.69,-.427,.172])
   }
  }
 }
}
export function moonCourt(city,walker,buds){
 const r=random(711089),clock={value:new T.Vector4()},set=[]
 const o={buds,green:batch(),bloom:batch(),wall:batch(),bark:batch(),r,pick:l=>l[Math.floor(l.length*r())],walker}
 const draw=(b,name,range,x,z,cast=true)=>{
  if(!b.idx.length)return
  const m=b.attach(city.group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),name,cast)
  if(name==='月泉・石券與踏石')terraceStone(m)
  set.push({m,range,x,z,cast});shadeMesh(m,clock)
 }
 for(const m of city.group.children)if(m.isMesh){
  const k=parseInt(m.name)
  if([7,8,32,33,34,36,37,38,39,40,41,42].includes(k))shadeMesh(m,clock,[32,37].includes(k))
 }
 highEaves(city)
 const sprays=batch();tendLegacy(city,sprays,r)
 draw(sprays,'月泉・花瓣背與葉鞘',94,15,-59,false)
 function finish(label,range,x,z){
  for(let [key,name,cast] of [['green','葉叢',true],['bloom','野花',false],['wall','石券與踏石',true],['bark','垂藤',true]]){
   draw(o[key],label+'・'+name,range,x,z,cast)
   o[key]=batch()
  }
 }
 arch(o,[29.32,-51.4],[23.5,-54.5],241.531)
 arch(o,[-10,-59],[-16,-56],243.018)
 arch(o,[-55,22],[-60,11],240.532)
 edge(o);paths(city,o)
 finish('月泉',128,4,-57)
 terrace(o);ponds(o)
 finish('水鏡',94,125,-5)
 return p=>{
  const {sun,heat,cloud}=daylight
  clock.value.set(sun.x,sun.z,(.41+.59*heat)*(1.-.683*cloud),sun.y)
  for(const q of set){
   const d=hypot(p[0]-q.x,p[2]-q.z)
   q.m.visible=d<q.range
   if(q.cast)q.m.castShadow=d<78
  }
 }
}
