// A short walk beneath the upper orchard. All positions are in the
// original garden's space. Hard limbs grow from recorded joints, not
// points scattered around a sphere. The leaf sprays share one atlas.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,shade} from '../sculpt.mjs.js'
import {sprays,leaves,scatter} from './canopy.mjs.js'
import {charts47,finishSurface} from './weathering.mjs.js'
import {bloomField} from './moon52-cast.mjs.js'
const {abs,sin,cos,hypot,min,max,sqrt}=Math
const clamp=u=>min(1,max(u,0))
const V=(a,r,h=0)=>[r*sin(a),h,r*cos(a)]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

// Keep a small, irregular, closed leaf heart around each old fork. Open
// shafts between the forks to see the finer branches from underneath.
function orchard(city,sprigs){
 const r=random(318718),wood=batch()
 const core=city.group.children.find(o=>parseInt(o.name)===34),body=core.geometry
 const P=body.attributes.position,C=body.attributes.color,mask=new Uint8Array(P.count)
 for(const {x,z,h,a,tip,rx,leaves:colour,from,to} of city.anchors52.orchard){
  const [tx,ty,tz]=tip
  mask.fill(1,from,to)
  const swing=sin(x*.79+z*.26+a*2)
  const main=add(tip,V(a+.41*swing,.39,.77))
  for(let i=from;i<to;i++){
   const X=P.getX(i)-tx,Z=P.getZ(i)-tz,Y=P.getY(i)-ty-.94
   const d=.568+.124*sin(2.46*X+1.117*Z)+.092*sin(3*Y-1.46*Z)
   P.setXYZ(i,main[0]+d*X+.146*Y,main[1]+Y*.482+.127*Z,main[2]+d*Z+.103*Y)
   const lift=.73+.22*cos(Z*2.47+Y*2.13+X*1.65)+Y*.111
   C.setXYZ(i,C.getX(i)*lift,C.getY(i)*lift,C.getZ(i)*(.42+.58*lift))
  }
  const bark=0x665335
  const start=[x+.29,234+h*.455,z-.14]
  // Grafts split out of the existing primary below the leaf heart, then
  // bend out under their own weight before turning up toward the light.
  for(let k=0;k<5;k++){
   const e=a+(k-2)*.986+(r()-.5)*.423
   const stem=k===2?tip:mix(start,tip,.63+.36*r())
   const top=k===2
   const len=rx*(top?.344:.59+.44*r()),lift=top?2.12:.025+.858*r()
   const elbow=add(stem,V(e+.32*swing,len*.518,.281+.57*lift))
   const end=add(elbow,V(e-.1,len*.483,lift*.526-.063))
   wood.beam(stem,elbow,.059,bark,5,.042,false)
   wood.beam(elbow,end,.043,0x75583b,5,.019,false)
   for(let j=-1;j<2;j++){
    const u=e+j*(.824+r()*.741)
    const base=j===0?end:mix(elbow,end,.36+.52*r())
    const shoot=add(base,V(u,.31+.39*r(),.144+.387*r()))
    wood.beam(base,shoot,.023,0x6f6137,4,.006,false)
    // Independent overlapping tips break the outline even at grazing
    // angles. Remaining buds sit below, tucked against the twig.
    const w=.664+r()*.601,glow=1.041+.52*r()+.095*lift
    const tint=shade(colour,glow)
    sprigs.push([...shoot,w,w*(.78+.29*r()),w*.94,tint,u,.23*swing,-.125])
    const bud=mix(base,shoot,.685)
    sprigs.push([...bud,w*.784,w*.737,w*.78,shade(colour,.798),u+1.43,.46*swing,.51])
    if(j===0)sprigs.push([...elbow,.946,1.08,.918,shade(colour,.78),e,-.4,-.25])
   }
  }
 }
 P.needsUpdate=C.needsUpdate=true
 body.computeVertexNormals();body.computeBoundingSphere();body.computeBoundingBox()
 branchShade(core,mask)
 const fork=wood.attach(city.group,finishSurface(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'bark'),'月泉・承葉支梢',true)
 fork.userData.upperCity='solid'
 const edge=scatter(city.group,sprays('Ivy'),sprigs,leaves(),'月泉・果樹新梢',true)
 return p=>{
  const d=hypot(p[0],p[1]-239,p[2])
  edge.visible=d<407;fork.visible=d<235
  edge.castShadow=fork.castShadow=d<150
  if(edge.visible)edge.geometry=sprays('Ivy',d<149?0:d<268?1:2)
 }
}


// Break the outlines of the retained leaf hearts, not the nearby stone,
// tiny flowers or bench. Attribute ranges belong to the archived mesh.
function branchShade(mesh,mask){
 mesh.geometry.setAttribute('scion52',new T.Uint8BufferAttribute(mask,1))
 const m=mesh.material,compile=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-scion52'
 m.onBeforeCompile=(s,r)=>{
  compile(s,r)
  s.uniforms.orchardLeaf52={value:charts47().crown||bloomField()}
  s.vertexShader='attribute float scion52; varying float bower52;\n'+s.vertexShader.replace('#include <project_vertex>',`
   bower52=scion52;
   #include <project_vertex>`)
  s.fragmentShader='uniform sampler2D orchardLeaf52; varying float bower52;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(bower52>.5){
    vec2 foot52=vec2(siteP.x*.81+siteP.z*.53,siteP.y*.814-siteP.z*.53);
    vec4 knot52=texture2D(orchardLeaf52,foot52*.105);
    vec4 fine52=texture2D(orchardLeaf52,vec2(siteP.z-.619*siteP.x,siteP.y+.32*siteP.x)*.29+.015*knot52.rg);
    float sunDot52=abs(dot(normalize(vViewPosition),normal));
    float stem52=.36*knot52.a+.259*knot52.b+.157*fine52.a+.224*fine52.b;
    if(stem52+.22*sunDot52<.549)discard;
    float point52=smoothstep(.382,.682,stem52);
    outgoingLight*=.73+.52*point52+.41*siteN.y;
    outgoingLight+=vec3(.041,.062,.004)*(.27+.73*point52)*(.33+.623*sun52.z)*smoothstep(-.7,.67,siteN.y);
   }
   #include <opaque_fragment>`)
 }
}

// The slabs were cut separately. Use their vertex colour as a stable
// stone identifier, giving every piece its own grain and bedding plane.
export function terraceStone(m){
 const mat=m.material
 mat.customProgramCacheKey=()=> 'moon-slab52'
 mat.onBeforeCompile=s=>{
  s.uniforms.paverStone52={value:charts47().lime||bloomField()}
  s.vertexShader='varying vec3 lot52;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   lot52=vec3(position.xz,dot(color.rgb,vec3(2.34,1.48,.768)));`)
  s.fragmentShader='uniform sampler2D paverStone52; varying vec3 lot52;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 face52=lot52.xy+vec2(3.81,.935)*lot52.z;
   vec4 slab52=texture2D(paverStone52,face52*.078);
   vec4 chips52=texture2D(paverStone52,face52*.57+slab52.rg*.021);
   float nodule52=.34*slab52.b+.42*chips52.b+.24*chips52.a;
   diffuseColor.rgb*=vec3(.988,.961,.916)*(.757+.521*nodule52);
   diffuseColor.rgb*=mix(vec3(.731,.782,.544),vec3(1.),smoothstep(.245,.445,nodule52+.051*slab52.a));
   vec2 relief52=(slab52.rg-.5)*.272+(chips52.rg-.5)*.41;
   normal=normalize(normal+mat3(viewMatrix)*vec3(relief52.x,0.,relief52.y));`)
 }
}

// Tread-compressed strips from the paving to the two feet. Everywhere
// else the moisture and the tree shade divide short grass from wood sorrel.
function lawnLight(city){
 const mat=city.group.children.find(o=>parseInt(o.name)===32).material
 const first=mat.onBeforeCompile.bind(mat),key=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>key+'-moon-marl52'
 mat.onBeforeCompile=(s,r)=>{
  first(s,r)
  s.uniforms.short52={value:charts47().lea52||bloomField()}
  s.uniforms.mulch52={value:charts47().duff52||bloomField()}
  // The sloped walls and the balustrade retain their original materials.
  s.fragmentShader='uniform sampler2D short52,mulch52;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 patch52=cloud52.xz;
   float rimGrass52=(1.-smoothstep(.067,.14,abs(cloud52.y-234.)))*smoothstep(.54,.91,abs(siteN.y));
   vec2 root52=patch52-vec2(20.45,-67.5);
   vec4 sprout52=texture2D(short52,patch52*.637);
   vec4 sward52=texture2D(short52,mat2(.8,-.6,.6,.8)*patch52*.179);
   vec4 detritus52=texture2D(mulch52,patch52*.346+.043*sward52.rg);
   vec4 mistBed52=texture2D(orchardDust52,patch52*.0661);
   float dap52=dot(mistBed52.rgb,vec3(.53,.32,.15));
   float heads52=.47*sprout52.b+.277*sward52.b+.253*detritus52.b;
   vec2 cropped52=root52-vec2(.532,1.416);
   float rut52=length(cropped52-vec2(.87,2.43)*clamp(dot(cropped52,vec2(.87,2.43))/6.661,0.,1.));
   float scuff52=1.-smoothstep(.12,1.04,rut52+.57*(sward52.b-.5));
   float pad52=min(length(root52-vec2( .69,.05)),length(root52-vec2(-.69,.05)));
   float well52=.53*dap52+.27*detritus52.a+.20*sward52.b;
   float wet52=1.-smoothstep(.301,.614,well52);
   float cover52=clamp(.71*scuff52*smoothstep(.365,.655,.6*sprout52.a+.4*dap52)+.93*(1.-smoothstep(.27,.71,pad52)),0.,.92);
   vec3 leaf52=mix(vec3(.097,.203,.043),vec3(.242,.346,.068),smoothstep(.24,.684,dap52));
   leaf52=mix(leaf52,vec3(.042,.143,.064),wet52);
   leaf52=mix(leaf52,vec3(.192,.122,.059)*(.41+1.12*detritus52.b),cover52);
   leaf52*=clamp(.187+1.49*heads52+.416*(sprout52.a-.5)+.38*(sward52.a-.5),.319,1.467);
   leaf52*=.709+.29*smoothstep(.103,.333,diffuseColor.g);
   diffuseColor.rgb=mix(diffuseColor.rgb,leaf52,rimGrass52);
   vec2 cut52=(sprout52.rg-.5)*.911+.412*(sward52.rg-.5);
   normal=normalize(normal+mat3(viewMatrix)*vec3(cut52.x,0.,cut52.y)*rimGrass52);
  `)
 }
}

// One bend in each blade, a folded central ridge on creeping plants.
// The crown of every tuft stays at the actual terrace support height.
function runners(){
 const b=batch(),r=random(119347)
 for(let i=0;i<13;i++){
  const a=i*2.41+.36*r(),s=sin(a),c=cos(a),R=.17+.73*r()
  const h=(.57+.42*r())*(1.26-.49*R)
  const drift=.254+R*.537,w=.052+.019*r(),t=i%5?0xadc9ae:0xd9d8a9
  const v=(p,f,k)=>b.pt(s*(R+drift*p*p)+c*f*w,h*p,c*(R+drift*p*p)-s*f*w,t,k)
  const m=.412+.242*r()
  const base=v(-.29,-.7,.32),root=v(-.29,.7,.32),hi=v(m,.68,.96),lo=v(m,-.68,.96)
  b.idx.push(base,hi,lo,base,root,hi,lo,hi,v(1,0,1.34))
 }
 return b.geometry()
}
function trefoil(b,x,y,z,w,shade){
 for(let j=0;j<3;j++){
  const a=j*tau/3+shade,c=cos(a),s=sin(a)
  const v=(p,d,h,t)=>b.pt(x+w*(c*p+s*d),y+w*h,z+w*(s*p-c*d),j?0x78a142:0xb1be58,t)
  const l=v(0,0,-.21,.31),a0=v(.49,.31,.73,.796),b0=v(.56,-.314,.691,.63),q=v(.624,0,.681,.948),e=v(1.014,.094,1.01,1.16),f=v(.978,-.269,1.02,.897)
  b.idx.push(l,a0,q,l,q,b0,q,a0,e,q,e,f,q,f,b0)
 }
}


export function gardenLayer(city,walker,ground,gx,gz,buds){
 lawnLight(city)
 const branch=orchard(city,buds),r=random(843921),clover=batch(),shoots=[],shadowTint=new T.Color(0x528650)
 const channel=city.roads.find(row=>row.id==='moon').path
 const distance=(x,z,a,b)=>{
  const dx=x-a[0],dz=z-a[2],u=b[0]-a[0],v=b[2]-a[2]
  const t=clamp((dx*u+dz*v)/(u*u+v*v))
  return hypot(dx-t*u,dz-t*v)
 }
 const tuft=(x,y,z,w,h,tint,a)=>{
  // Curb, paving and the lift are step targets. Do not seed the stone
  // or let high shoots extend onto the approach to the shoulder bird.
  if(hypot(x-25.9,z+58.83)<2.244+w||hypot(x-gx,z-gz)<1.27+w)return
  // Instances are stored as floats. At parapet edges rounding the
  // position can change which of two stacked walk surfaces is returned.
  const level=walker.floor(Math.fround(x),Math.fround(z),234)
  if(!Number.isFinite(level)||level<233.912||level>234.012||abs(y-level)>.01)return
  const s=clamp((hypot(x-gx,z-gz)-1.22)/1.56)
  const warm=sin(.883*x-1.334*z)*.49+.37*cos(z*1.61)+.14*sin(x*5.84)
  const leaf=shade(tint,.82+.162*warm)
  leaf.lerp(shadowTint,.373-.213*warm)
  shoots.push([x,level-.004,z,w,h*(.51+.49*s),w*(.77+.211*warm),leaf,a])
 }
 for(const [x,y,z,w,h,d,tint,a] of ground){
  tuft(x,y+.041,z,w*.671,h*.76,tint,a)
 }
 // Sow into low turf on both edges of the actual curve. A handful of
 // deeper sand joints collect pale litter and carry lower three-leaf mats.
 for(let k=7;k<channel.length-8;k++){
  const a=channel[k],b=channel[k+1],dx=b[0]-a[0],dz=b[2]-a[2]
  const step=hypot(dx,dz)
  for(const s of [-1,1]){
   const l=.56+.31*sin(k*.71+1.67*s)+.16*cos(k*.44)
   for(let j=0;j<14;j++){
    const along=r(),v=s*(1.426+r()**2*3.89)
    const x=a[0]+dx*along+v*dz/step,z=a[2]+dz*along-v*dx/step
    const y=walker.floor(x,z,234)
    if(!Number.isFinite(y)||y<233.912||y>234.012||hypot(x-25.9,z+58.83)<2.51)continue
    const gap=distance(x,z,channel[k],channel[k+1])
    const h=.109+.24*r(),w=min(.083+.22*r(),(gap-1.328)*.506)
    if(w>.047&&r()<.316+.834*l)tuft(x,y,z,w,h*(.538+.49*l),r()<.48?0x97b84e:0x7c9942,k+r()*3)
    if(r()<.593*l&&hypot(x-gx,z-gz)>1.37)trefoil(clover,x,y,z,.069+.071*r(),r()*tau)
   }
  }
 }
 // A second, softer footpath between paving and keeper. Open around the
 // heels, tighter on the two damp margins, clear where the arm lowers.
 for(let i=0;i<452;i++){
  const x=15.1+r()*12.33,z=-71+r()*10.24
  const v=sin(x*1.55-z*.517)+cos(z*1.348+x*.68)+.41*cos(x*3.17+z*2.26)
  if(v<-.45||hypot(x-gx,z-gz)<1.66||hypot(x-25.9,z+58.83)<2.753)continue
  const y=walker.floor(x,z,234)
  if(!Number.isFinite(y)||y<233.91||y>234.012)continue
  const tread=distance(x,z,[gx,0,gz],[22.4,0,-62.95])
  if(tread<.64)continue
  const w=.114+.179*r(),h=(.073+.164*r())*min(1,tread-.404)
  tuft(x,y,z,w,h,r()<.32?0xc2c368:0x8ead47,r()*tau)
  if(v>.771&&tread>1.27)trefoil(clover,x,y,z,.068+.065*r(),r()*tau)
 }
 const leafMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 leafMat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.128,.171,.086);`)
 }
 const edging=scatter(city.group,runners(),shoots,leafMat,'月泉・濕草沿石',false)
 const clump=clover.attach(city.group,leafMat,'月泉・酢漿草',false)
 return p=>{
  branch(p)
  const d=hypot(p[0]-gx,p[1]-234,p[2]-gz)
  edging.visible=d<90;clump.visible=d<69
 }
}

