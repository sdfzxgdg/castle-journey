import {random} from '../sculpt.mjs.js'
import {leaves as localLeaves} from './canopy.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {shoreBanks} from './west52-strand.mjs.js'
import {garden52,drying52} from './west52-gardens.mjs.js'
import {highStone52,underRidge52} from './west52-crags.mjs.js'
import {westernWalk52} from './west52-lines.mjs.js'
import {waysides52} from './west52-roots.mjs.js'
const {sin,cos,PI,min,max,hypot,abs,floor,sqrt}=Math
const tau=2*PI
const coastAxes=[[.2747,.9615],[.8897,-.4568],[.3764,-.9265]]
const hillAxes=[[-.3328,-.9429],[.8648,.5021],[-.1909,.9816]]
const coastWalk=[[0,0],[-12,20],[-23,25],[-29.4,32],[-61,32]]
const returnWalk=[[-94,-13],[-94,-36.64],[-43,-36.64],[-17,-29.9],[-11,-15],[0,0]]
const lakeWalk=[[0,0],[-18,10],[-34.13,12],[-49,12]]
function side(x,z,path){
 let d=1e5
 for(let k=1;k<path.length;k++){
  const [u,v]=path[k-1],a=path[k][0]-u,b=path[k][1]-v
  const t=max(0,min(1,((x-u)*a+(z-v)*b)/(a*a+b*b)))
  d=min(d,hypot(x-u-a*t,z-v-b*t))
 }
 return d
}
export function edgeOfWalk52(x,z,tide){
 const axis=tide?coastAxes:hillAxes
 let d=1e5
 for(const [a,b] of axis){
  const t=max(0,(x*a+z*b)/(a*a+b*b))
  d=min(d,hypot(x-a*t,z-b*t))
 }
 return d
}
function unplanted(x,z,tide,radius=0){
 if(hypot(x,z)<19.51+radius||edgeOfWalk52(x,z,tide)<11.14+radius)return true
 // Eastern arrival dolly and the default over-the-shoulder view.
 if(x>12&&x<43+radius&&abs(z-(tide?6:-10))<10+radius)return true
 if(tide){
  if(side(x,z,coastWalk)<5+radius||side(x,z,returnWalk)<5.51+radius)return true
  if(x< -39+radius&&x> -121-radius&&z> -42-radius&&z<48+radius)return true
  if(x< -24+radius&&x> -40-radius&&z>19-radius&&z<39+radius)return true
  if(x<24+radius&&x> -11-radius&&abs(z+60)<12+radius)return true
  if(abs(x-49)<15+radius&&abs(z+41)<15+radius)return true
 }else{
  if(hypot(x+49,z-12)<23.27+radius||side(x,z,lakeWalk)<8.53+radius)return true
  if(abs(z-5.2)<10.71+radius&&x<3+radius&&x> -38-radius)return true
 }
 return false
}

// Use the game's procedural needle / leaf atlases on curved sprays. Each
// spray starts on the branch and bends outward; distant trees still have
// gaps between boughs instead of opaque discs stacked on a pole.
function sprays52(api,tide,detail){
 const {T,layer,motion}=api
 const clock={value:0}
 const mat=localLeaves(tide?'Oak':'Fir').clone()
 mat.alphaTest=detail?.282:.193
 mat.customProgramCacheKey=()=> 'west-crown-52'
 mat.onBeforeCompile=s=>{
  s.uniforms.westBreeze=clock
  s.vertexShader='uniform float westBreeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float beat=sin(westBreeze*1.16+position.x*.54+position.z*.39);
   transformed.xz+=uv.y*uv.y*vec2(.133,.066)*beat;
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   if(!gl_FrontFacing)normal=-normal;
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.113,.156,.087);
  `)
 }
 const target=detail?layer(mat,tide?'河口・迎風低枝與樹冠':'石灘・冷杉與楓樹',-19,tide?8:308,0,284,true):
  layer(mat,tide?'海灣的林冠':'林湖交界的針葉',0,tide?12:305,0,909,false)
 const uv=[],ns=[]
 function spray(x,y,z,L,w,a,tilt,reach,bank,c,K){
  const C=cos(a),S=sin(a),R=cos(bank),U=sin(bank)
  const m=detail?2:1
  let old
  for(let i=0;i<=m;i++){
   const t=i/m,f=t-.297,p=reach*f*L,H=y+L*(f*tilt+sin(PI*t)*.113)
   const edge=[]
   for(const s of [-1,1]){
    const k=w*s*(.91+.09*sin(PI*t))
    const X=x+p*C-k*S*R,Z=z+p*S+k*C*R
    edge.push(target.pt(X,H+k*U,Z,c,(.76+.53*t)*K))
    uv.push(.5+s*.5,t)
    const dx=.49*C*t-.32*S*s,dz=.49*S*t+.32*C*s,h=.45+.44*t
    const d=hypot(dx,h,dz)
    ns.push(dx/d,h/d,dz/d)
   }
   if(old)target.band(old,edge,false)
   old=edge
  }
 }
 function finish(){
  const o=target.finish()
  if(!o)return
  o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  o.geometry.setAttribute('normal',new T.Float32BufferAttribute(ns,3))
  if(!tide)o.layers.enable(8)
  motion.push((age,t)=>{if(o.visible)clock.value=t})
 }
 return {spray,finish}
}
function plume(b,x,y,z,w,h,a,c,k,needles,detail){
 const n=detail?9:4,rad=Math.max(.24,h/w)
 for(let j=0;j<n;j++){
  const A=a+j*2.399+sin(k*.362+j)*.249
  const h0=sin(j*23.668+k+a),s=.531+.266*sin(j*.771+a)
  const L=w*(1.641+.31*sin(j*.482+k)),W=w*(.821+.116*h0)
  const bank=(j%2?-1:1)*(.51+.471*cos(j+k))
  const tilt=needles?(j%4===0?.387:-.183+.273*h0):.26+.419*h0
  b.spray(x+s*w*cos(A),y+h*(.236+.21*h0),z+s*w*sin(A),L,W,A,
   tilt*min(1.37,rad+.316),.8,bank,c,.966+.123*h0)
 }
 if(detail||needles&&h>w*1.177)b.spray(x,y+.41*h,z,1.39*h,w*.766,a+.37,.86,.31,.192,c,1.193)
}

function grove(api,tide,r){
 const {layer,post,at,materials}=api
 const grove=layer(materials.stone,tide?'風剪丘・楊榿林帶':'高湖風口・背風林帶',0,tide?15:308,0,910,false)
 const leaves=sprays52(api,tide,true),far=sprays52(api,tide,false)
 const trunks=layer(materials.timber,'老根與偏冠枝條',-21,tide?6:303,8,234,true)
 const juniper=[0x385547,0x324f44,0x436151,0x405d49,0x435743,0x4a6558]
 const alder=tide?[0x607c3e,0x546e34,0x798143,0x6f873e,0x85913d]:[0x61733a,0x466448,0x748a42,0x85a150,0x658441]
 const centers=[]
 function tree(x,z,h,needle,detail){
  const y=at(x,z)
  if(y<(tide?1.81:279)||unplanted(x,z,tide,1+h*.063)||!tide&&underRidge52(x,z,.546))return
  for(const [a,b,k] of centers)if(hypot(x-a,z-b)<min(k,h)*.244)return
  centers.push([x,z,h])
  const wood=detail?trunks:grove,canopy=detail?leaves:far
  const yaw=r()*tau,C=cos(yaw),S=sin(yaw)
  const col=(needle?juniper:alder),base=col[floor(r()*col.length)]
  const radius=h*(needle?.021:.031),dx=h*(tide?.097:.038)+C*.047*h,dz=S*h*.063
  const bark=needle?0x54483c:0x5e513c
  const root=[x,y-radius*1.45,z],crotch=[x+dx*.28,y+h*.341,z+dz*.217]
  if(detail){
   wood.beam(root,crotch,radius,bark,7,radius*.683)
   for(let j=0;j<5;j++){
    const a=yaw+j*2.3997,u=x+cos(a)*radius*(2+r()*1.45),v=z+sin(a)*radius*2.975
    wood.beam([x,y+radius*.865,z],[u,at(u,v)-.064,v],radius*.59,bark,6,.046)
   }
  }
  wood.beam(detail?crotch:root,[x+dx,y+.824*h,z+dz],radius*(detail?.689:.77),bark,detail?7:4,radius*.132)
  post(x,z,radius*1.06,y-radius,y+.81*h)
  if(needle){
   const n=detail?9:5
   for(let i=0;i<n;i++){
    const t=i/(n-1),angle=yaw+2.143*i,v=cos(angle),s=sin(angle),u=1-t
    const w=h*(.042+.212*u)*(.85+.27*r())
    const ax=x+dx*(.4+t*.63)+w*.126*v,az=z+dz*(.4+t*.63)+w*.126*s
    const ay=y+h*(.213+.61*t+.027*sin(i*5.231+yaw))
    plume(canopy,ax,ay,az,w,h*(.138+.051*r()+.094*u),angle,base,yaw+i,true,detail)
    if(detail)for(let j=0;j<4;j++){
     const f=angle+j*1.506,w0=w*(.93+.471*r())
     const u0=ax+cos(f)*w0,v0=az+sin(f)*w0,h0=ay+w*.091*r()
     wood.beam([ax,ay+w*.232,az],[u0,h0,v0],.076,bark,4,.023)
     plume(canopy,u0,h0,v0,w*.43,h*.056,f,i%2?base:col[2],i+j,true,false)
    }
   }
  }else{
   const n=detail?9:4
   for(let i=0;i<n;i++){
    const angle=yaw+2.399*i,t=(i+.48)/n,a=h*(.073+.21*(1-t))*(.831+.38*r())
    const u=x+dx+cos(angle)*a,v=z+dz+sin(angle)*a,h0=y+h*(.411+.338*t+.127*r())
    if(detail){
     const elbow=[x+dx*.86+.503*a*cos(angle),h0-h*.128,z+dz*.69+.543*a*sin(angle)]
     wood.beam(crotch,elbow,radius*.44,bark,6,radius*.241)
     wood.beam(elbow,[u,h0,v],radius*.269,bark,5,.041)
    }
    plume(canopy,u,h0,v,h*(.207+.118*r()),h*(.173+.117*r()),angle,base,i+yaw,false,detail)
    if(detail)for(let j=0;j<5;j++){
     const a=angle+j*1.21,c=cos(a),s=sin(a),x0=u+h*.213*c,z0=v+h*.211*s
     plume(canopy,x0,h0+h*.068*sin(j+i),z0,h*(.064+.067*r()),h*.116,a,col[(i+j)%col.length],i*j,false,false)
     if(tide)for(let m=0;m<4;m++){
      const drift=.21+r()*.33,A=x0+.61*sin(m*4),B=z0+.64*cos(m*4),H=h0-(.33+r()*.103)*h*.267
      canopy.spray(A,h0+.031,B,h0-H+.226,.416,drift,-.855,.29,.619,base,.92)
     }
    }
   }
  }
 }
 // Deliberate openings between the two banks preserve a view down the
 // channel. The taller conifers enclose the cold side of the lake only.
 const clumps=tide?[
  [111,84,62,28,19],[143,-28,48,26,15],[59,-107,67,25,22],[164,-147,93,49,29],
  [241,24,74,55,28],[183,171,102,41,35],[-41,179,49,44,16],[-36,-146,65,47,21],
  [-142,-101,31,41,15],[272,-161,79,46,25],[107,-224,61,67,17]
 ]:[
  [92,-186,142,58,47],[16,-109,59,31,21],[-131,-115,82,34,31],
  [151,-54,82,59,44],[249,93,111,52,37],[-145,205,74,42,26],
  [-203,-140,85,61,41],[-176,-200,86,44,32],[-286,30,62,30,37],
  [71,156,55,63,34],[-127,32,45,18,13],[31,-243,117,32,28],[265,-254,113,59,36],
  [-307,-202,87,56,29],[-326,249,74,53,19],[-450,-173,107,34,26],
  [-521,-143,91,45,24],[-554,282,89,44,28],[-312,-105,57,24,18]
 ]
 for(const [x,z,a,b,n] of clumps)for(let j=0;j<n;j++){
  const w=sqrt(r()),k=j*2.404+sin(x),u=x+a*w*cos(k),v=z+b*w*sin(k)
  const size=tide?9.2+r()*12.8:(12.3+r()*17.9)*(v< -128?1.41:1.025)
  tree(u,v,size,!tide&&r()>.231,false)
 }
 const close=tide?[
  [-33.71,3.3,8.71],[-29.08,7.8,6.8],[-38.52,-23.67,9.4],[-124,-3,11],[-121,-9,7],[-136,-16,13],[-11,45,9.7],[-21,57,8.7],[-46,69,9.51],
  [-23,-61,9.7],[-17,-49,8.3],[11,31,8.9],[24,31,8.75],[54,11,10.89],[64,-7,13]
 ]:[
  [-35,-17,14],[-51,-23,15],[-72,-16,12],[-24,-31,16],[-10,-36,14],[13.71,-38.75,18.46],
  [27,-27,11],[44,5,13],[57,-42,17],[58,-20,21],[32,47,13],
  [-28,40,9],[-47,42,12],[-55,43,14],[-74,39,12],[-60,125,17]
 ]
 for(let [i,[x,z,h]] of close.entries())tree(x,z,h,!tide&&i%3!==1,true)
 // Low, lightly staggered rows follow the contour, with a working gap
 // beside the upper lane. At the tower the trees cluster irregularly on
 // sheltered shoulders above the new rock exposure.
 if(tide){
  for(let j=0;j<4;j++)for(let i=0;i<11;i++){
   const x=-105.3+i*6.97+j*.71+(r()-.5)*1.631
   tree(x,-53.5-j*6.418-sin(x*.127)*2.13+(r()-.5)*1.57,5.447+r()*2.415,false,false)
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const z=31.77+i*6.41+j*.873+(r()-.5)*1.789
   tree(33.61+j*7.43+.129*z+2.1*sin(z*.144),z,5.88+2.269*r(),false,false)
  }
  for(const [x,z,h] of [[-17.6,36.28,7.18],[-22.9,-10.73,8.83],[-70.85,-48.43,7.61],[-103.77,-47.83,6.34]])tree(x,z,h,false,true)
 }else{
  for(const [a,b,l,w,n] of [[42,72,19,21,14],[83,112,37,19,21],[-94,16,35,16,19],[-21,-32,23,6,8],[-17,43,18,9,7]]){
   for(let i=0;i<n;i++){
    const t=sqrt(r()),A=i*2.399
    tree(a+cos(A)*t*l,b+sin(A)*t*w,8.81+6.73*r(),r()>.27,false)
   }
  }
  for(const [x,z,h] of [[-21,-13.27,11.51],[-12.81,29.4,10.2],[-40.21,-21.62,17.62]])tree(x,z,h,true,true)
 }
 far.finish();leaves.finish()
 trunks.finish()
 // At range, share a single submission for stems and moraine faces.
 return grove
}


// A split slate bed has one common base fitted to the measured slope.
// There is no row of identical upright rocks and no collision on loose grit.
function scarps(api,tide,r,rock){
 const {layer,post,materials,at}=api
 const lips=layer(materials.stone,tide?'灘肩・貝層':'山嘴・濕石與苔面',-38,tide?3:302,12,216,true)
 const colours=tide?[0x8b7755,0x93836a,0xb09b77,0x908477]:[0x596166,0x555762,0x777368,0x6e736e,0x59615b]
 const tuft=tide?[0x7c803f,0x787a3a,0x8c8341]:[0x627240,0x4b653c,0x5c6e39]
 function slab(x,z,w,d,h,a,b,block=true){
  const y=at(x,z),small=w<1.5,n=small?6:b===rock?8:10
  const c=cos(a),s=sin(a),phase=r()*tau,col=colours[floor(r()*colours.length)]
  const moss=tuft[floor(r()*tuft.length)]
  const rows=[]
  for(let j=0;j<n;j++){
   const A=tau*j/n+phase,t=1+.138*sin(A*3+phase)+.084*r()
   const u=Math.sign(cos(A))*abs(cos(A))**.691*w*t,v=Math.sign(sin(A))*abs(sin(A))**.71*d*t
   const X=x+u*c+v*s,Z=z+v*c-u*s
   rows.push([X,Z,at(X,Z),sin(A+.9),r()-.5])
  }
  const cap=y+h
  let ring
  for(const [level,weight,tint] of small||b===rock?
   [[-.217,1.12,.51],[.583,1,.713],[.813,.837,.987],[1,.58,1.13]]:
   [[-.273,1.04,.517],[.376,1.081,.71],[.499,.95,.456],[.538,1.014,.904],[.736,.933,.78],[.85,.884,.93],[1,.726,1.011]]){
   const row=[]
   for(let j=0;j<n;j++){
    const [X,Z,v,bend,cut]=rows[j],gap=weight+.044*cos(j*4.26)
    const u=x+(X-x)*gap+.079*level*w,q=z+(Z-z)*gap
    const top=cap+h*(.271*bend+.337*cut)
    const Y=level<0?min(at(u,q)-.217,y-.147*h):min(y,v)+(top-min(y,v))*level
    row.push(b.pt(u,Y,q,level>.826&&cut>.111?moss:col,tint*(.962+.247*cut)))
   }
   if(ring)b.band(ring,row)
   ring=row
  }
  const summit=b.pt(x+.14*w*c,cap+h*.108,z-.093*d*s,phase>4.149?moss:col,1.041)
  for(let k=0;k<n;k++)b.idx.push(summit,ring[(k+1)%n],ring[k])
  if(block)post(x,z,min(w,d)*.943,min(y,...rows.map(q=>q[2]))-h*.28,y+h)
 }
 const ridges=tide?[
  [-34.2,-1.29,3.4,2.89,1.23],[-29.16,9.94,3.74,2.91,1.07],[-14.2,41.94,3.68,2.99,1.316],[28,-23,5,4,1.62],[57,-83,9,6,3.1],[27,18,4,4,2.1],[-42,-54,5,6,2.42],
  [-126,-40,7,5,4.11],[-117,-11,3,2,1.09],[-12,42,3,3,2.58],[-35,69,5,4,1.88]
 ]:[
  [-35,-14,5,5,3.71],[-51,-17,6,5,4.61],[-21,-26,4,4,1.61],[21,-17,5,4,2.73],
  [64,3,8,6,5.91],[49,-35,13,9,6.73],[-33,36,5,3,1.91],[-51,41,7,5,2.91],
  [-74,19,8,6,4],[-65,36,6,5,3.27],[-77,-7,9,6,5.61],[-103,-83,13,12,7.71]
 ]
 for(const [x,z,w,d,h] of ridges){
  if(unplanted(x,z,tide,w*.42)||!tide&&underRidge52(x,z,w*.813))continue
  const a=.251*sin(.7*x)+.481*cos(z*.47)
  slab(x,z,w,d,h,a,lips)
  for(let i=0;i<9;i++){
   const u=x+w*1.054*cos(i*2.399),v=z+1.076*d*sin(i*2.399),k=.14+.268*r()
   if(unplanted(u,v,tide,w*k*.41))continue
   if(at(u,v)<(tide?1.45:277.36))continue
   slab(u,v,k*w,k*d,h*(.132+.381*r()),a+r()*.311,lips)
  }
 }
 for(let i=0;i<(tide?76:86);i++){
  const u=(r()-.5)*(tide?436:621),v=(r()-.5)*(tide?371:497),h=at(u,v)
  if(unplanted(u,v,tide,4.6)||hypot(u,v)<69||h<(tide?2.88:277.54)||u>0&&v> -50&&(i%4!==0||hypot(u,v)<164))continue
  if(tide?u<30&&v>0:underRidge52(u,v,5.74))continue
  const w=(tide?2.9:3.71)+r()*(tide?5.4:8.94)
  slab(u,v,w,w*(.57+.417*r()),w*(.16+.321*r()),.32+sin(v*.193)*.641,rock)
 }
 if(!tide){
  // Low wet stone noses along both newly flooded arms. Restrict each
  // root to the dry shoulder so reflections meet real shore, not open water.
  for(let i=0;i<810;i++){
   const x=-31-268*r(),z=-78+247*r(),y=at(x,z)
   if(y<277.26||y>281||unplanted(x,z,false,3.7))continue
   const w=1.577+5.199*r()
   slab(x,z,w,w*(.78+.271*r()),w*(.367+.418*r()),.591+r()*.487,rock)
  }
  for(let j=0;j<85;j++){
   const a=.59+4.97*r(),k=16.67+r()*3.46,x=-49+k*cos(a),z=12+k*sin(a)
   if(abs(z-12)<4&&x> -49||underRidge52(x,z,.729))continue
   const w=.397+.929*r()
   slab(x,z,w,w*.928,w*.271,.231*cos(x),lips,false)
  }
 }
 for(const b of [rock,lips]){
  const o=b.finish()
  if(!tide)o?.layers.enable(8)
 }
}

// Short blades root to sampled terrain. One wind phase moves the tips
// together; grass and broad sedges do not translate at their bases.
function brush(api,tide,r){
 const {T,layer,at,motion}=api
 const spring=new T.Vector3()
 const leaves=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 leaves.customProgramCacheKey=()=> 'western-fronds-52'
 leaves.onBeforeCompile=s=>{
  s.uniforms.westSpring={value:spring}
  s.vertexShader='uniform vec3 westSpring;attribute float bendWest;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float tuft52=sin(dot(position.xz,vec2(.419,.236))-.976*westSpring.x);
   float sway52=.45+.714*tuft52+.35*sin(position.z*1.26-1.753*westSpring.x);
   transformed.xz+=bendWest*westSpring.yz*sway52;
  `)
 }
 motion.push((age,t)=>spring.set(t,.077*daylight.wind,.044*daylight.wind))
 const meadow=layer(leaves,tide?'停泊草坡・濱菊與海石竹':'露地・蕨葉與石縫草',-7,tide?7:305,3,tide?143:107,false)
 const sedge=layer(leaves,tide?'灘洲・水蔥與蘆穗':'山澤・沿湖莎草',-87,tide?1:277,33,386,false)
 const hill=tide?[0x74843d,0x9ba344,0x586c32,0x8fa44c,0x758032]:[0x53733d,0x72923f,0x466a3b,0x6e893e,0x8a9c4e]
 const reed=tide?[0xb29544,0x91913f,0x747437,0x5b7031]:[0x788339,0x5d763e,0x697c3f,0x547746]
 function clump(b,x,z,h,s,stem=false){
  const Y=at(x,z),angle=tau*r(),wet=b===sedge
  const n=wet?8:5,palette=wet?reed:hill
  for(let i=0;i<n;i++){
   const a=angle+i*2.399963,C=cos(a),S=sin(a),R=s*(.51+.473*r()),w=s*(.073+.066*r())*(wet?1:.641)
   const k=h*(.63+.592*r())*(wet?1:.53+.47*sin(a*1.666)**2)
   const X=x+R*.22*C,Z=z+R*.22*S,H=min(Y,at(X,Z))
   const c=palette[floor(r()*palette.length)]
   const p=(v,rise,y,light)=>b.pt(X+R*C*rise+w*S*v,H+y,Z+R*S*rise-w*C*v,c,light)
   const A=p(-1,0,-.054,.47),B=p(1,0,-.047,.511),D=p(.926,.36,k*.67,.821),E=p(-.713,.36,k*.67,1.12)
   const F=p(.074,1,k*(wet?.987:.883),1.391)
   b.idx.push(A,B,D,A,D,E,E,D,F)
  }
  if(!stem)return
  const dx=.212*h,dz=-.043*h,H=h*1.374
  const point=(v,d,w)=>[x+v*dx+w,Y+v*H,z+v*dz+d]
  b.quad(point(0,0,-.027),point(0,.011,.027),point(1,.009,.011),point(1,0,-.016),wet?0x9f934b:0x53642c)
  if(wet){
   const c=r()<.5?0xc5a557:0xc4b876
   for(let side of [-1,1]){
    const a=point(.968,.02*side,0),u=point(1.063,.088*side,.022),v=point(1.187,.107*side,.097)
    b.quad(a,u,v,point(1.13,.012*side,-.022),c)
   }
  }else{
   const c=tide?r()<.63?0xffdbbe:0xde8a70:r()<.57?0xe3dcab:0xadb9f1
   for(let j=0;j<5;j++){
    const f=angle+j*1.257,tip=(a,d,k)=>[x+dx+d*cos(a),Y+H+k,z+dz+d*sin(a)]
    b.quad(tip(f,0,0),tip(f-.53,.042,.012),tip(f,.063,.029),tip(f+.542,.046,.019),c)
   }
  }
 }
 for(let j=0;j<(tide?91:86);j++){
  const a=j*2.399,rad=3.81+sqrt(r())*27.44,u=rad*cos(a)-4,v=rad*sin(a)
  const s=.87+3.53*r()
  for(let k=0;k<12;k++){
   const x=u+cos(k*2.4)*s*sqrt(r()),z=v+sin(k*2.4)*s*sqrt(r())
   if(hypot(x,z)<5.3||edgeOfWalk52(x,z,tide)<1.64)continue
   const path=westernWalk52(x,z,tide)
   if(path<1.97||!tide&&underRidge52(x,z,.04))continue
   if(!tide&&(hypot(x+49,z-12)<17||hypot((x+24.37)/7.4,(z-5.27)/4.24)<1))continue
   const H=at(x,z)
   if(H<(tide?2.18:291.2))continue
   const v0=min(1,.43*(path-1.53))
   clump(meadow,x,z,(.21+.36*r())*v0,.22+.181*r(),k%8===0)
  }
 }
 // The drier tips of two spits divide the canoe lane visually. Keep the
 // original skiff path, edges of the stair and low road bare.
 for(let j=0;j<(tide?443:563);j++){
  const u=tide?-156+r()*141:-302+r()*271,v=tide?-12+r()*99:-98+r()*266
  const y=at(u,v)
  if(tide){
   if(y<.43||y>2.04||abs(u-v+84)<9.3||u> -107&&v<42&&u< -59||u> -66&&v<38||u< -78&&u> -111&&v<8)continue
  }else if(y<276.69||y>278.584)continue
  for(let i=0;i<8;i++){
   const d=1.58*r(),a=i*2.4,x=u+d*cos(a),z=v+d*sin(a),y=at(x,z)
   if(y<(tide?.293:276.819)||y>(tide?2.218:278.713))continue
   const outer=tide&&hypot((x+92)/83,(z-29)/48)<1
   if(outer&&y<.644)continue
   clump(sedge,x,z,(tide?.812:.467)+r()*(tide?1.284:.775),.431+.387*r(),i%2===0)
  }
 }
 waysides52(api,meadow,tide,clump,edgeOfWalk52)
 const cloth=tide?drying52(at,meadow):null
 for(const b of [meadow,sedge]){
  const o=b.finish()
  if(!o)continue
  const g=o.geometry,p=g.attributes.position,weight=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
   const h=max(0,p.getY(i)-at(p.getX(i),p.getZ(i)))
   weight[i]=b===meadow&&tide&&p.getX(i)<-84&&p.getZ(i)<-42?0:min(h,2.06)*min(1,h*3.42)
  }
  if(cloth&&b===meadow)for(const [i,v] of cloth)weight[i]=v
  g.setAttribute('bendWest',new T.BufferAttribute(weight,1))
 }
}
export function surround52(api,id){
 // Distinct local seeds keep one layer's edits from moving the others.
 const tide=id===14,seed=tide?439981:437014
 const ledges=grove(api,tide,random(seed))
 scarps(api,tide,random(seed+1),ledges)
 brush(api,tide,random(seed+2))
 shoreBanks(api,tide,random(seed+3),garden52)
 if(!tide)highStone52(api)
}

