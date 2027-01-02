// The outer city is built in metres. Streets, contact and roofs share one plan.
import {wardOpenings77} from './art/ward77-openings.mjs.js'
import {shelterGarden} from './art/seaside-courts.mjs.js'
import {seaSteps} from './art/port-vaults.mjs.js'
import {reservedBank,upperWalk} from './art/harbour-edge.mjs.js'
import {seafront} from './art/corbel-quay.mjs.js'
import {ward,streetFoot,atelierWindow,cellar} from './art/terrace-ward.mjs.js'
import {portCanopy} from './koriko-green.mjs.js'
import {daylight} from './almanac.mjs.js'
import {porchUniform} from './koriko-evening.mjs.js'
import {terraces,streetFront} from './koriko-terraces.mjs.js'
import {fruitTrees52,gardens52} from './art/quarter52-plots.mjs.js'
import {terraceGarden92} from './art/terrace-garden92.mjs.js'
import {register52,marketLanes52} from './art/quarter52-wards.mjs.js'
import {glassRoom52,doorGlass52} from './art/quarter52-panes.mjs.js'
import {fronts52,ferry52} from './art/quarter52-ferry.mjs.js'
import {height,parcel,block} from './atlas.mjs.js'
const X=5140,Z=4510,ground=(x,z)=>height(X+x,Z+z)
const {sin,cos,abs,floor,ceil,hypot,min,max,atan2,PI}=Math
const pow01=(a,b)=>Math.pow(max(0,a),b)
const clamp=x=>min(1,max(0,x))
const district=(x,z)=>hypot((x+24+64*sin(z*.013))/506,(z+110-54*sin(x*.012))/342)
const harbor=(x,z)=>x> -201&&x<= -168&&z>154||abs(x)<168&&z>122||abs(x)<71&&z>-51&&z<124
const bend=(x,v)=>v+min(1,abs(x)/123+max(0,-v-74)/185)*(22*sin(x*.015+v*.003)+13*sin(.024*x+.008*v)-x*.045)
const boulevard=(k,z)=>k+min(1,abs(k)/150+max(0,-z-126)/130)*(22*sin(.013*z+.008*k)+.043*z)
export const sights=[[-202,-108,'bell'],[187,-169,'dome'],[-279,61,'cape'],[99,-323,'spire']]
export function streetPlan(){
 let seed=486931
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const plots=[],trees=[],roads=[]
 const within=(x,z)=>district(x,z)<1.04&&ground(x,z)>2.6&&!harbor(x,z)
 const occupied=(x,z,d)=>sights.some(([a,b])=>hypot(x-a,z-b)<d)
 const mark=(x,z,r)=>{if(within(x,z))roads.push([x,z,r])}
 const alleys=[-527,-454,-396,-328,-274,-218,-156,-108,-70,0,71,124,177,231,295,354,407,471,532]
 const row=[-475,-420,-373,-320,-267,-218,-169,-123,-78,-30,21,73,124,169,212,259]
 for(let i=0;i<row.length;i++){
  let v=row[i],major=i%4===1
  for(let x=-562;x<=535;x+=2)mark(x,bend(x,v),major?6.8:4.7)
  for(let k=0;k<alleys.length-1;k++)for(const side of [-1,1]){
   let left=alleys[k],right=alleys[k+1],offset=side*(major?14:12.2)
   let a=boulevard(left,v+offset)+5.65,b=boulevard(right,v+offset)-5.65
   let count=max(1,Math.round((b-a)/(11+rand()*6))),step=(b-a)/count
   if(step<8)continue
   for(let j=0;j<count;j++){
    const x=a+(j+.5)*step,z=bend(x,v)+offset+rand()*.8
    if(!within(x,z)||occupied(x,z,30)||abs(x)<79&&z>-58||abs(x)<145&&z>=99)continue
    const u=bend(x+4,v)-bend(x-4,v),angle=atan2(u,8)
    const outer=clamp((district(x,z)-.6)*2.56)
    if(rand()<.051+outer*outer*.61||hypot(x-168,z+36)<42||hypot(x+157,z+253)<50){
     for(let m=0;m<4;m++){
      let p=x+rand()*10-5,q=z+rand()*9-4
      if(ground(p,q)>2.2)trees.push([p,q,6+rand()*10,rand()])
     }
     continue
    }
    let w=min(20,step-.77)*(1-.21*outer),d=(8.75+rand()*3.16)
    const c=cos(angle),s=sin(angle),points=[]
    for(let a of [-1,1])for(let b of [-1,1])points.push(ground(x+c*a*w/2-s*b*d/2,z+s*a*w/2+c*b*d/2))
    const low=min(...points),high=max(...points)
    if(low<1.6||high-low>7.6)continue
    let n=2+floor(rand()*2.48+(major?.78:0)-outer*.88)
    if(plots.some(p=>abs(p.x-x)<19&&abs(p.z-z)<17&&overlap(x,z,w,d,angle,p)))continue
    plots.push({x,z,w,d,angle,low,high,n,side,r:rand(),t:rand(),f:rand()})
   }
  }
 }
 for(let k of alleys)for(let z=-491;z<=247;z+=2)mark(boulevard(k,z),z,k===0?8.5:5.3)
 for(let i=0;i<1550;i++){
  let x=rand()*1120-575,z=rand()*793-503,r=district(x,z)
  if(r<.945||r>1.185||ground(x,z)<2.9||harbor(x,z)||occupied(x,z,36))continue
  trees.push([x,z,7+rand()*11,rand()])
 }
 // Market lane lindens and tall cypresses on the terraces.
 for(let s of [-1,1]){
  for(let i=0;i<15;i++){
   const z=-38+i*10
   if(i%4!==1)trees.push([s*71.8,z,7+rand()*6,.84])
   if(i%3!==0&&i<14)trees.push([s*29.3,z,6+rand()*3,.1+rand()*.41])
  }
  for(let i=0;i<5;i++)trees.push([s*(28+i*9),-56+rand()*4,8+rand()*4,.58])
 }
 for(let j=0;j<495;j++){
  let x=rand()*977-493,z=rand()*634-460
  if(within(x,z)&&!occupied(x,z,24))trees.push([x,z,6+rand()*7,rand()])
 }
 const plants=trees.filter(([x,z])=>!(abs(x)<21&&z> -67)&&!plots.some(p=>abs(p.x-x)<13&&abs(p.z-z)<12&&abs(p.x-x)<p.w/2+2&&abs(p.z-z)<p.d/2+2))
 terraces({plots,trees:plants,roads,ground,rand,overlap})
 const orchard=ward({plots,trees:plants,roads,ground,rand,overlap,sights,within})
 for(let i=plants.length-1;i>=0;i--)if(reservedBank(plants[i][0],plants[i][1],.69))plants.splice(i,1)
 register52(plots,ground)
 plants.push(...fruitTrees52)
 return {plots,trees:plants,roads,orchard}
}
function overlap(x,z,w,d,a,p){
 const u=x-p.x,v=z-p.z
 for(const angle of [a,a+PI/2,p.angle,p.angle+PI/2]){
  const r=abs(w*cos(a-angle))+abs(d*sin(a-angle))+abs(p.w*cos(p.angle-angle))+abs(p.d*sin(p.angle-angle))
  if(2*abs(u*cos(angle)+v*sin(angle))>r+1.15)return false
 }
 return true
}
function paved(T,plan){
 const w=1280,h=1024,bytes=new Uint8Array(w*h*4)
 function stamp(x,z,rx,rz,k,strength){
  x+=640;z+=612
  for(let i=max(0,floor(x-rx));i<=min(w-1,ceil(x+rx));i++)for(let j=max(0,floor(z-rz));j<=min(h-1,ceil(z+rz));j++){
   const d=((i+.5-x)/rx)**2+((j+.5-z)/rz)**2
   if(d>=1)continue
   const off=(j*w+i)*4+k
   bytes[off]=max(bytes[off],strength*clamp((1-d)*(k?1.08:2.7)))
  }
 }
 function shadow(x,z,w,d,h,a=0){
  const c=cos(a),s=sin(a)
  for(let i=0;i<=h;i+=1.5){
   const u=x+i*.83+640,v=z-i*.5+612,r=ceil(hypot(w,d)/2+1.4)
   for(let j=floor(v)-r;j<v+r;j++)for(let k=floor(u)-r;k<u+r;k++){
    const dx=k+.5-u,dz=j+.5-v,dist=min(w*.5-abs(c*dx+s*dz),d*.5-abs(c*dz-s*dx))
    if(dist<-1)continue
    const off=(j*1280+k)*4+1
    bytes[off]=max(bytes[off],(188-i*.58)*clamp(.56+dist*.6))
   }
  }
 }
 for(const p of plan.plots)shadow(p.x,p.z,p.w,p.d,p.n*3.42+1,p.angle)
 for(const [x,z] of sights)shadow(x,z,24,19,21,.17)
 for(const [x,z,r] of plan.roads){
  stamp(x,z,r,r,0,244);stamp(x,z,r,r,2,255)
 }
 marketLanes52(stamp)
 for(const [x,z] of sights)stamp(x,z,27,27,0,231)
 for(const {x,z,w,d,n} of plan.plots){
  stamp(x,z,w*.84,d*.98,0,198);stamp(x+.69*n,z-1.33*n,w*.93,d*1.24,1,186)
  stamp(x,z,w*.79,d*.9,1,255)
 }
 for(const [x,z,h] of plan.trees){
  stamp(x+1,z-1,h*.54,h*.45,1,225)
  stamp(x,z,.85*h,.935*h,3,247)
 }
 const t=new T.DataTexture(bytes,w,h);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
function plaster(T){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.userData.time={value:new T.Vector2(0,0)}
 mat.onBeforeCompile=s=>{
  s.uniforms.sky52=mat.userData.time
  const vary='varying vec4 panel;varying vec3 cityPos;\n'
  s.vertexShader='attribute vec4 windowBay;'+vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  panel=windowBay;cityPos=position;`)
  s.fragmentShader='uniform vec2 sky52;\n'+vary+glassRoom52+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 cell=fract(panel.xy)-.5;float key=panel.w;
   float ran=fract(sin(dot(floor(panel.xy),vec2(17.31,11.191))+key)*151.9);
   float keep=1.-smoothstep(.19,.64,max(fwidth(panel.x),fwidth(panel.y)));
   float nearMix=1.-smoothstep(70.,198.,length(vViewPosition));
   float grit=fract(91.763*sin(dot(floor(cityPos*11.),vec3(12.14,21.4,8.56))));
   vec2 wash=vec2(sin(.717*cityPos.x+.234*cityPos.y),cos(cityPos.z*.374-cityPos.y*.481));
   diffuseColor.rgb*=.916+.087*grit+.036*wash.x+.026*wash.y;
   ${doorGlass52}${cellar}if(panel.z>.5&&panel.z<1.5){
    vec2 q=abs(cell);
    ${atelierWindow}
   }else if(panel.z>2.5){
    float n=sin(cityPos.x*7.62+sin(cityPos.z*12.9))*cos(cityPos.y*8.56);
    float clump=sin(2.51*cityPos.x+1.86*cityPos.y)+cos(3.7*cityPos.z-cityPos.y);
    float bough=.873+.099*clump+nearMix*(.19*n+.25*grit);
    diffuseColor.rgb*=vec3(.932,1.,.857)*bough;
   }else if(panel.z>1.5){
    vec2 uv=panel.xy*vec2(3.89,3.18);
    uv.x+=.5*mod(floor(uv.y),2.);
    float ridge=.5-.5*cos(uv.x*6.283);
    float tile=fract(221.4*sin(dot(floor(uv),vec2(14.71,19.89))+key));
    float rows=smoothstep(.73,.998,fract(uv.y));
    float nearTile=1.-smoothstep(.295,1.119,max(fwidth(uv.x),fwidth(uv.y)));
    diffuseColor.rgb*=.881+.158*ran+nearTile*(.17*ridge-.312*rows+.17*(tile-.5));
    diffuseColor.rgb*=vec3(1.-.187*sky52.y,1.-.157*sky52.y,1.-.069*sky52.y);
   }
   float haze=1.-exp(-.00039*max(0.,length(vViewPosition)-7.));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.673,.738),haze*.55);
  `)
 }
 return mat
}
export function buildCity(T,scene,lazy=false,stages){
 const plan=streetPlan()
 if(!lazy||!stages){
  const job=construct(T,scene,plan)
  let part
  do{part=job.next()}while(!part.done)
  return part.value
 }
 const map=paved(T,plan)
 const build=stages(()=>construct(T,scene,plan,map))
 let built
 return {map,update(p,quality){
  if(!built){
   const distance=hypot(p.x-X,p.z-Z)
   if(distance>(quality?3120:2490))return
   built=build(distance<940)
   if(!built)return
  }
  built.update(p,quality)
 }}
}
function* construct(T,scene,plan,atlas){
 const group=new T.Group(),mat=plaster(T)
 group.position.set(X,0,Z);group.visible=false;scene.add(group)
 const buckets=new Map(),color=new T.Color()
 let bucket,turn
 function start(x,z,a=0){
  const k=floor(x/164)*20+floor(z/164)
  if(!buckets.has(k))buckets.set(k,{p:[],c:[],uv:[],ix:[]})
  bucket=buckets.get(k)
  const c=cos(a),s=sin(a)
  turn=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
 }
 function face(points,col,type=0,w=1,h=1,key=0,b=0){
  const o=bucket.p.length/3; color.setHex(col)
  for(let i=0;i<points.length;i++){
   bucket.p.push(...points[i]);bucket.c.push(color.r,color.g,color.b)
   bucket.uv.push(i===1||i===2?w:0,i<2?b:h,type,key)
  }
  for(let i=2;i<points.length;i++)bucket.ix.push(o,o+i-1,o+i)
 }
 function corners(x,y,z,w,d){
  return [turn(x-w,y,z-d),turn(x+w,y,z-d),turn(x+w,y,z+d),turn(x-w,y,z+d)]
 }
 function strip(a,b,col,type=0,n=1,depth=1,key=0,courses=1,lower=0){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   face([a[j],a[i],b[i],b[j]],col,type,i%2?depth:n,courses,key,lower)
  }
 }
 function box(x,y,z,w,h,d,col,kind=0){
  const a=corners(x,y,z,w/2,d/2),b=corners(x,y+h,z,w/2,d/2)
  strip(a,b,col,kind,Math.round(w/3),Math.round(d/3),x+y,h/3.35)
  face(b.slice().reverse(),col)
 }
 function cone(x,y,z,r,h,col,N=8,R=.081,kind=0){
  const ring=(b,k)=>Array.from({length:N},(_,i)=>turn(x+k*cos(i*2*PI/N),b,z+k*sin(i*2*PI/N)))
  strip(ring(y,r),ring(y+h,R),col,kind,1,1,y,h/3.4)
 }
 let batch=0
 for(const plot of plan.plots){
  if(++batch%14===0)yield
  const {x,z,w,d,n,low,angle,r,t,f,side,old,quay,mews,level,quarter}=plot
  start(x,z,angle)
  const {wall,roof,form}=quarter
  const y=level??ground(x,z),base=low-1.26,top=y+n*3.38+.72
  const up=form==='gable'?min(5.91,w*(.348+.118*t)):d*(.265+.134*r)
  const a=w/2+.29,b=d/2+.32
  strip(corners(0,base,0,w/2,d/2),corners(0,top,0,w/2,d/2),wall,1,Math.round(w/3.19),Math.round(d/3.22),r*17,n,(base-y)/3.38)
  const api={turn,strip,corners,face,box,ground,cone}
  streetFoot({x,z,w,d,n,y,base,top,r,t,f,old,quay,side:old?side:-side,mews},api)
  const hip=form==='hip'?min(d*.445,w*.397):f<.42?min(d*.375,w*.31):0
  const cap=streetFront({x,z,w,d,n,y,wall,roof,top,up,a,b,r,f,t,side:old?side:-side,quay,old,hip,angle,quarter},api)
  parcel(X+x,Z+z,w+.187,d+.201,base,top+up+cap,angle)
 }
 for(const rec of fronts52){
  start(rec[1],rec[2])
  ferry52(rec,{turn,strip,corners,face,box,cone})
 }
 // Civic silhouettes. Open squares protect the main views from the water.
 for(let [x,z,k] of sights){
  const y=ground(x,z),copper=0x377474,stone=0xffdd9d
  start(x,z,.17)
  box(0,y-7,0,25,20,19,0xd7985c,1)
  box(0,y+12.8,0,26,1.25,20,stone)
  box(0,y+14,0,25,1.45,19,0x584747)
  if(k==='dome'){
   cone(0,y+15,0,9,7,stone,20,9,1)
   for(let j=0;j<7;j++)cone(0,y+22+10*sin(j*.22),0,9.6*cos(j*.22),10*(sin((j+1)*.22)-sin(j*.22)),copper,20,9.6*cos((j+1)*.22))
   cone(0,y+31,0,1.31,7,0xab7c39)
  }else{
   for(let s of (k==='bell'?[-1,1]:[0])){
    const h=k==='spire'?32:23,dx=s*8
    box(dx,y+14,4,7.5,h-9,7.5,stone,1)
    box(dx,y+h+5,4,8.4,1,8.4,0x75473a)
    cone(dx,y+h+6,4,5.6,k==='cape'?10:19,k==='bell'?copper:0x455b68,8)
   }
  }
  parcel(X+x,Z+z,25,19,y-7,y+16,.17)
  for(const dx of k==='bell'?[-8,8]:[0])block(x+X+dx,Z+z+3,k==='dome'?10:5,y+14,y+(k==='spire'?58:k==='dome'?38:k==='cape'?39:48))
 }
 yield
 const vaults=seaSteps(T,group,{face,start,ground})
 const yard=(x,z)=>max(ground(x,z),upperWalk(X+x,Z+z,height)??-Infinity)
 yield
 const slopes=shelterGarden(T,group,plan,yard)
 yield
 const south=gardens52(group,ground,(x,z,a)=>{start(x,z,a);return {turn,face}})
 yield
 const belfry=terraceGarden92(plan,ground,group,start,face)
 const steps=(x,y,z,quality)=>{south(x,y,z,quality);belfry(x,y,z,quality)}
 yield
 const waterWalk=seafront(T,group,{face,start},mat.userData.time)
 yield
 const garden=portCanopy(T,group,plan.trees,yard)
 const crowns=group.userData.berthCrowns=[]
 for(const [x,z,h,k] of plan.trees){
  const y=yard(x,z)
  // Use the same wind-pruned crown profile at each LOD. The collider
  // stays at trunk width so people can still walk under its branches.
  if(x*x+z*z<96*96){
   const w=h*(k>.733?.118:k>.346?.32:.302)
   for(const a of k>.733?[.36,.56,.76,.91]:[.61,.8])crowns.push({x:x+X,y:y+h*a,z:z+Z,r:w+.65})
  }
  block(x+X,z+Z,.238,y-.48,y+h*.69)
 }
 const chunks=[]
 for(const {p,c,uv,ix} of buckets.values()){
  if(++batch%3===0)yield
  const g=new T.BufferGeometry()
  for(const [name,list,stride] of [['position',p,3],['color',c,3],['windowBay',uv,4]])g.setAttribute(name,new T.Float32BufferAttribute(list,stride))
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name='Hillside / port';m.receiveShadow=true;group.add(m);chunks.push(m)
 }
 yield
 const openings=wardOpenings77(T,group,plan.plots,ground)
 group.userData.hillside=plan.plots.length
 return {map:atlas||paved(T,plan),update(p,quality){
  const x=p.x-X,z=p.z-Z
  const {x:lit,y:home}=porchUniform.value
  mat.userData.time.value.set(lit*(.311+.689*home),daylight.rain)
  group.visible=hypot(x,p.y,z)<(quality?2680:2040)
  if(!group.visible)return
  openings(x,p.y,z,quality)
  steps(x,p.y,z,quality);garden.draw(x,p.y,z,quality);waterWalk(x,p.y,z,quality);vaults(x,p.y,z,quality);slopes(x,p.y,z,quality)
  for(let m of chunks){
   const {center:c,radius:r}=m.geometry.boundingSphere
   const d=hypot(x-c.x,z-c.z,p.y-c.y)-r
   m.castShadow=d<54;m.visible=d<(quality?2100:1420)
  }
 }}
}
