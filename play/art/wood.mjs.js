import {recordStem,stemBeds} from './stem119.mjs.js'
import {forestSprays} from './crown114.mjs.js'
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau,sin,cos,hypot} from '../sculpt.mjs.js'
import {waterY,height} from '../atlas.mjs.js'
import {woodGap} from '../landings.mjs.js'
import {scatter,leaves,sprays,plantation,talus} from './canopy.mjs.js'
import {finishSurface} from './weathering.mjs.js'
import {field} from './verge.mjs.js'
const {min,max,abs}=Math
export const animalLane=(x,z)=>hypot(max(0,x-5970.77,5962.7-x),max(0,z-2605.6,2603.5-z))<1.28||hypot(max(0,x-5993.7,5984.8-x),max(0,z-2634.7,2632.7-z))<1.16
// A single twisted taper across the breast and root flare. The lower ribs
// extend tangentially into the moss instead of meeting the soil as a cylinder.
export function bole(b,stone,a,n,k,e,R,paint,shift){
 const mix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f)
 const lod=recordStem(b,a[0],a[2])
 const seed=a[0]*.08+a[2]*.39
 let last
 const path=[[a,1.21],[mix(a,n,.16),1.117],[mix(a,n,.37),.95],[mix(a,n,.66),.865],[n,.827],[mix(n,k,.19),.773],[mix(n,k,.46),.768],[mix(n,k,.84),.675],[k,.63],[mix(k,e,.69),.333],[e,.042]]
 for(let i=0;i<path.length;i++){
  const [[x,y,z],size]=path[i],ring=[]
  for(let j=0;j<38;j++){
   const l=tau*j/38,u=l+shift+.029*i
   const rib=.5+.5*cos(7*l+seed+.38*sin(3*l)+.048*i)
   const vein=.5+.5*sin(17*l-seed)
   const w=R*size*(.894+.086*sin(l*3-1.2)+.123*rib+.038*vein+.34*max(0,1-i/3)*rib**3)
   ring.push(b.pt(x+w*cos(u),y+.16*sin(j+seed),z+w*sin(u),paint,(.68+.41*rib+.22*vein)*(.71+min(1,i*.36)*.32)))
  }
  if(last)b.band(last,ring)
  lod(ring,i===0)
  last=ring
 }
 for(let i=0;i<8;i++){
  const ang=shift+i*2.39,S=sin(ang),C=cos(ang)
  const y0=a[1]+2
  const H=.91+.34*cos(i*3.613)
  let prev
  for(let j=0;j<=8;j++){
   const t=j/8,u=R*(.69+1.53*t),wave=R*.15*sin(t*7+ang)
   const x=a[0]+C*u-S*wave,z=a[2]+S*u+C*wave
   const floor=height(x,z),y=floor+(y0-floor)*(1-t)+R*(1.83*(1-t)**2-.12)*H
   const width=R*(.338-.287*t)*(1+.17*sin(4*t+ang))
   const verts=[]
   for(let m=0;m<11;m++){
    const A=tau*m/11,v=width*cos(A)
    verts.push(b.pt(x+S*v,y+width*1.32*sin(A),z-C*v,sin(A)>.46&&j>3?0x506032:paint,.74+.28*sin(A)))
   }
   if(prev)b.band(prev,verts);prev=verts
   if(!(j%2))lod(verts,j===0)
   if(j>5&&i%3===2&&woodGap(x,z)>4.2&&!animalLane(x,z))stone.push(['Ivy',x,y+width*.79,z,width*1.09,width*.72,width*1.11,0x577e39,ang])
  }
 }
}
// A curled lamina, split along its midrib. Keep the original plant seeds.
// Sample the actual ground at every corner instead of laying a flat disk
// over a slope. No extra mesh per leaf, including along the heartwood path.
export function beechLeaf96(b,x,z,w,l,color,a){
 const S=sin(a),C=cos(a),curl=sin(3*a+x),kink=.16*cos(a-z)
 const pt=(t,k,width,lift,shade)=>{
  const d=w*(k*width+kink*t*t),u=x+l*t*S+d*C,v=z+l*t*C-d*S
  return b.pt(u,height(u,v)+.0025+l*lift,v,color,shade)
 }
 const heel=pt(-1,0,0,.031,.57),tip=pt(1,0,0,.104+.072*curl,1.04)
 const row=(t,q,h)=>[
  pt(t-.076,-1,q,.127+h,.62),
  pt(t,0,0,.009,1.08),
  pt(t+.076,1,q,.127-h,.8)]
 const root=row(-.39,.74+.099*curl,.081*curl),end=row(.26,.57-.093*curl,-.054*curl)
 for(let i=0;i<2;i++)b.idx.push(heel,root[i],root[i+1],end[i],tip,end[i+1])
 b.band(root,end,false)
}
export function floorLife(scene,noise,soil,stem,stones,cover,leavesAbove,fieldView){
 const r=random(78602),litter=[batch(),batch()],pool=batch(),fronds=[],beds=[],paths=[],bedsides=[]
 const fern=makeFern()
 for(let i=0;i<11900;i++){
  const east=i%2===0,z=east?2840+r()*158:2575+r()*93
  const x=east?6452+(r()-.5)*82:5962+.615*(z-2594)+(r()-.5)*59
  const y=height(x,z),water=waterY(x,z),lane=east?abs(x-6450):woodGap(x,z)
  const trail=lane<1.97,habitat=animalLane(x,z)
  if(y<water+.046||y<170||y>211)continue
  const field=.55*sin(x*.87)+.48*cos(z*.65)+.39*sin(x*.49-z*.72)
  const size=(habitat?.226:trail?.138:.22+.75*r())*(1.+field*.36)
  if(!trail&&!habitat&&field>.09){
   if(i%4===0||!east&&i%11===1)fronds.push([x,y-.058,z,size*.92,size,size*.92,[0x77a748,0x578537,0x57832e,0x5b803f][i%7%4],r()*tau])
   else if(i%3===0)beds.push([x,y-.061,z,size*1.01,size*.67,size,i%5?0x577831:0x9dae4f,r()*tau])
   else if(i%2===0&&lane>3.12)bedsides.push([x,y-.078,z,size,size*.64,size*.85,0x4d7033,x])
   if(i%5===0)soil.paint(x,z,size,size,.29)
  }else if(i%3===0||habitat)paths.push([x,y-.047,z,size*.79,size*.54,size*.87,0x798d3b,x])
  if(i%3===2){
   const a=r()*tau,L=.06+r()*.18,W=L*(.22+r()*.24)
   const c=[0x8e682f,0x798a32,0x7a6036,0xb98c48,0x596329][i%5]
   beechLeaf96(litter[+east],x,z,W*.9,L*.84,c,a)
  }
 }
 // Sedge and tiny sword ferns stop at the shore. Their spacing describes
 // the lake edge from an ankle-high camera or when looking back upstream.
 for(let j=0;j<1080;j++){
  const x=5954+r()*22,z=2570+r()*23,y=height(x,z)
  if(y<175.94||y>176.83||hypot(x-5966,z-2587)<1.85)continue
  const h=.34+r()*.52
  if(j%3===1)fronds.push([x,y-.069,z,.64*h,h,.7*h,0x94b448,x])
  else beds.push([x,y-.05,z,h*.66,h,h*.56,j%3?0x647e3e:0x948834,j])
 }
 const leafMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const fallen=litter.map(b=>b.attach(scene,leafMat,'枯葉'))
 // The first combined draw spanned both valleys; being in either valley
 // caused every tiny frond in the other one to be submitted to the GPU.
 const parts=[],frondMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 function divide(rows,size,build,clip=false){
  const map=new Map()
  for(const a of rows){
   const key=Math.floor(a[0]/size)*512+Math.floor(a[2]/size)
   if(!map.has(key))map.set(key,[])
   map.get(key).push(a)
  }
  for(const group of map.values()){
   const o=build(group),s=o.boundingSphere
   if(clip)fieldView?.add(o)
   parts.push({o,s})
  }
 }
 divide(fronds,29,a=>scatter(scene,fern,a,frondMat,'螺葉蕨',false),true)
 divide(paths.concat(beds),49,a=>field(scene,a),true)
 divide(bedsides,61,a=>scatter(scene,sprays('Ivy'),a,leaves(),'山蘇',false))
 // Keep the same foliage at each crown. Only the local clusters need
 // detailed shadow casters, particularly during an overflight.
 const clusters=new Map(),crowns=[]
 for(const row of leavesAbove){
  const key=Math.floor(row[0]/84)*1024+Math.floor(row[2]/84)
  if(!clusters.has(key))clusters.set(key,[])
  clusters.get(key).push(row)
 }
 const observer={value:new T.Vector3()},tiers=new Map()
 for(const rows of clusters.values()){
  const mesh=scatter(scene,sprays('Hedge'),rows,leaves(),'林心湖・裂葉')
  const sparse=forestSprays(mesh,observer)
  tiers.set(mesh,[mesh.geometry,sparse]);mesh.computeBoundingSphere()
  crowns.push(mesh)
 }
 const bryophyte=plantation(scene,cover)
 const rock=new T.MeshLambertMaterial({vertexColors:true})
 finishSurface(rock,'rock')
 const apron=talus(scene,stones,rock)
 const woody=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 finishSurface(woody,'bark')
 const trees=stem.attach(scene,woody,'林心湖・盤根',true)
 for(const o of [trees,...crowns,...apron])o.layers.enable(7)
 const updateRoots=stemBeds(trees,stem,109)
 return (p,q,dist)=>{
  const west=hypot(p.x-5986,p.z-2612),east=hypot(p.x-6450,p.z-2920)
  const radius=q?147:99,enable=min(west,east)<radius&&p.y<267
  if(fallen[0])fallen[0].visible=enable&&west<radius
  if(fallen[1])fallen[1].visible=enable&&east<radius
  for(const {o,s} of parts)o.visible=enable&&(s.center.x-p.x)**2+(s.center.z-p.z)**2<(s.radius+(q?33:21))**2
  trees.visible=dist<1438;updateRoots(p)
  observer.value.copy(p)
  for(const crown of crowns){
   const {center:c,radius:r}=crown.boundingSphere
   const range=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2
   crown.geometry=tiers.get(crown)[Number(range>(r+161)**2)]
   crown.visible=range<(r+(q?611:480))**2
   crown.castShadow=q&&range<(r+94)**2
  }
  bryophyte(dist)
  for(const m of apron)m.visible=dist<405
 }
}
function makeFern(){
 const r=random(873933),b=batch()
 for(let j=0;j<9;j++){
  const a=j*2.4,s=sin(a),c=cos(a),h=.64+r()*.52,k=.68+r()*.53,col=j%3?0xe3ff9d:0x9ed477
  const root=(u,v=0,y=0)=>[c*k*u-v*s,h*(u*1.52-u*u*1.1)+y,s*k*u+c*v]
  let prev=root(0,0,-.1)
  for(let i=1;i<=11;i++){
   const t=i/11,next=root(t),w=.116*sin(t*2.94)+.016
   b.quad(prev,root(t-.084,-.009),next,root(t,.008),0xcdde7b)
   for(const s of [-1,1])b.quad(root(t-.077),root(t-.023,w*s*.6,.035),root(t+.103,s*w,.064),root(t+.017,s*w*.43,.04),col,.53+.65*t)
   prev=next
  }
 }
 return b.geometry()
}
import {openings} from './forest-light.mjs.js'
import {daylight as celestial} from '../almanac.mjs.js'
export function shafts(scene,dir,noise){
 const time={value:0},sunlight={value:1}
 const m=new T.ShaderMaterial({
  uniforms:{sunlight,clock:time,sun:{value:dir},cloud:{value:noise}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
  vertexShader:`varying float opening; varying vec3 q,local;uniform vec3 sun;void main(){
    local=position;vec3 f=vec3(position.x,0.,position.z)*(1.14-.28*position.y);
    q=instanceMatrix[3].xyz+f*instanceMatrix[0].x+sun*(.5+position.y)*instanceMatrix[1].y;
    // For canopy openings the origin is the top of the volume and the
    // cylinder projects down to the water along the current sun direction.
    opening=max(0.,instanceMatrix[2].z/instanceMatrix[0].x-1.);
    if(opening>.01)q=instanceMatrix[3].xyz+f*instanceMatrix[0].x-sun*(.5-position.y)*instanceMatrix[1].y/max(.11,sun.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
  }`,
  fragmentShader:`varying float opening;varying vec3 q,local;uniform float clock,sunlight;uniform sampler2D cloud;uniform vec3 sun;
    void main(){
      vec3 ray=q-cameraPosition;
      vec3 n=normalize(vec3(local.x,0.,local.z));
      float edge=smoothstep(.0,.74,abs(dot(n,normalize(ray))));
      float fleck=texture2D(cloud,local.xz*.014+vec2(.00048,.00063)*clock).r;
      float gap=texture2D(cloud,(q.xz-sun.xz*q.y/sun.y)*.004+clock*.00012).r;
      float fall=smoothstep(-.5,-.24,local.y)*(1.-smoothstep(.21,.5,local.y));
      float alpha=.067*fall*edge*smoothstep(.32,.71,fleck*.33+gap*.67);
      vec3 tint=vec3(1.,.868,.494);
      if(opening>.01){
       vec2 across=ray.xz-sun.xz*ray.y/max(.11,sun.y);
       float rim=abs(dot(n.xz,across/max(.001,length(across))));
       float mask=smoothstep(-.49,-.17,local.y)*(1.-smoothstep(.11,.5,local.y));
       float leaves=texture2D(cloud,(q.xz-sun.xz*(q.y-176.)/sun.y)*.0138+clock*.000235).r;
       float dust=.34+.76*smoothstep(.16,.73,.5*fleck+.28*leaves+.22*gap);
       float feather=pow(smoothstep(.03,.97,rim),1.81);
       alpha=.111*opening*mask*feather*dust*(.27+.86*smoothstep(.16,.68,leaves))*smoothstep(.21,.49,sun.y);
       alpha*=smoothstep(.37,4.,length(ray))*smoothstep(175.87,176.25,q.y);
       tint=vec3(1.,.825,.458);
      }
      if(q.x>6398.&&q.z>2881.){
       // Shade the real recess, where a long cylinder would otherwise
       // project a shaft across the stone and into the observer's face.
       float inset52=length((q.xz-vec2(6419.3,2913.))*vec2(.68,1.));
       float occluded52=(1.-smoothstep(3.2,7.1,inset52))*(1.-smoothstep(190.4,197.4,q.y));
       alpha*=smoothstep(.89,6.34,length(ray))*(1.-occluded52)*.87;
      }
      gl_FragColor=vec4(tint,alpha*sunlight*exp(-.0041*length(ray)));
    }`
 })
 const rays=[],r=random(1547)
 for(const [x,z,len] of [[6452,2912,62],[6434,2853,45],[5994,2631,52],[5964,2590,67],[5921,2525,73],[3630,4632,49],[6403,2917,45],[6226,2796,51],[6363,2886,47]]){
  for(let j=0;j<10;j++){
   const a=r()*tau,d=r()*29,w=1.3+r()**2*4,u=x+sin(a)*d,v=z+cos(a)*d
   rays.push([u,height(u,v)-4,v,w,len,w,0xffffff])
  }
 }
 // Keep the existing random sequence for the older groves.
 const entrance85=random(1547)
 for(const [x,z] of [[6464,2973],[6472,2957]])for(let j=0;j<10;j++){
  const a=entrance85()*tau,d=entrance85()*29,w=1.3+entrance85()**2*4,u=x+sin(a)*d,v=z+cos(a)*d
  rays.push([u,height(u,v)-4,v,w,x===6464?52:49,w,0xffffff])
 }
 for(const [x,z,h,w,d] of openings)rays.push([x,176+h,z,w,h+6,w*(1+d),0xffffff])
 // The eastern stream sits eight metres higher than the heart pool.
 // Openings are above the gap from the bank to the den. Their projection
 // crosses the path in the morning, then moves onto the outcrop.
 for(const [x,z,h,w,d] of [[6439.41,2919.14,17.2,1.53,.58],[6439.72,2917.89,17.7,.53,.35],[6450.75,2917.72,18.79,1.41,.48],[6453.15,2916.59,18.31,.53,.61],[6457.15,2918.78,16.46,1.39,.54]])rays.push([x,184+h,z,w,h+5,w*(1+d),0xffffff])
 const mesh=scatter(scene,new T.CylinderGeometry(1,1,1,19,1,true),rays,m,'葉隙光',false)
 mesh.frustumCulled=false;mesh.renderOrder=2
 return (p,t,q,sub)=>{
  time.value=t
  sunlight.value=celestial.heat*(1-celestial.rain*.91)
  mesh.visible=sunlight.value>.01&&q&&!sub&&p.y<246&&min(hypot(p.x-6210,p.z-2740),hypot(p.x-3630,p.z-4632)+337)<521
 }
}
