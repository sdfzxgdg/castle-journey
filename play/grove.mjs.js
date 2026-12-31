import * as T from './vendor/three.module.min.js'
import {broadLeaf77} from './art/country77-leaves.mjs.js'
import {leader77,openLeaders77} from './art/country77-boughs.mjs.js'
import {specimen} from './art/specimens.mjs.js'
import {tips} from './art/sockets.mjs.js'
import {sprays,leaves,scatter} from './art/canopy.mjs.js'
import {finishSurface} from './art/weathering.mjs.js'
import {batch,naturalMaterial,tau,sin,cos,max,min} from './sculpt.mjs.js'
// The same trees and silhouettes remain across levels. Coarse crown at
// distance, branching sprays and tiered needles within the approach.
function crown(fir,near){
 const b=batch()
 if(fir){
  const layers=near?9:4,n=near?15:7
  for(let i=0;i<layers;i++){
   const f=i/layers,w=(1-f*.88)*(.9+.17*sin(i*4))
   const h=.14+f*.78,d=near?.262:.381,phi=i*2.14
   const t=i%2?0xeff9ef:0xeffffb
   let brim=[],top=[],inner=[]
   for(let j=0;j<n;j++){
    const a=j*tau/n+phi,rx=.84+.12*sin(7*a)+.13*cos(3.2*a+i)
    const u=cos(a)*w*rx,v=sin(a)*w*rx
    brim.push(b.pt(u,h+sin(2.7*j+i)*.038,v,t,.6+f*.72))
    top.push(b.pt(.12*u,min(1.08,h+d),.12*v,t,1+f*.54))
    inner.push(b.pt(.14*u,h+.022,.14*v,t,.35))
   }
   b.band(brim,top);b.band(inner,brim)
  }
 }else{
  b.ell(0,.69,0,.87,.33,.84,0xf4f9ea,near?10:6,near?5:3,0,.2)
  const count=near?15:4
  for(let j=0;j<count;j++){
   const a=j*2.399,h=.52+.41*((j*7%13)/13),w=(1.13-h)*1.35+.21
   const r=near?.36+.1*cos(a):.47,white=j%3?0xfffde3:0xe8fdfa
   b.ell(cos(a)*w,h,sin(a)*w,r,r*.41,r,white,near?7:5,near?4:3,a,.23)
  }
 }
 return b.geometry()
}
// Outside the old-growth forest, fit the middle silhouette to the same
// branch tips as the close sprays. Keep the distant crown and trunk fixed.
function roadsideCrown(key){
 const b=batch(),fir=key==='Fir2',n=fir?8:5
 for(let i=0;i<(fir?6:7);i++){
  const cap=!fir&&i===6,a=fir?i*2.4:i*tau/6
  const socket=tips[key].reduce((best,p)=>{
   const weight=([x,y,z])=>x*cos(a)+z*sin(a)-2.1*Math.abs(y-(.61+.083*cos(i*2.4)))
   return weight(p)>weight(best)?p:best
  })
  const x=fir||cap?0:socket[0]*.71,z=fir||cap?0:socket[2]*.71
  const h=fir?.205+i*.128:cap?.823:socket[1]
  const width=fir?1.04-.135*i:cap?.77:.50+.058*cos(3.9*i)
  const base=b.pt(x,h-(fir?.027:.159),z,0xc7e4d1,.46)
  const peak=b.pt(x+.043,h+(fir?.22:cap?.235:.213),z-.036,0xfff6cf,1.32)
  const lower=[],upper=[]
  for(let j=0;j<n;j++){
   const v=a+j*tau/n,spread=width*(.98+.127*sin(3*v+i*.71))
   const u=spread*cos(v),w=spread*sin(v),bend=.038*sin(5.1*j+i)
   lower.push(b.pt(x+u,h+bend-(fir?.028:.058),z+w,0xdaefcf,fir?.72+i*.057:.72))
   if(!fir)upper.push(b.pt(x+.79*u-.21*w,h+.096+bend,z+.79*w+.21*u,0xf8fbd9,1.04+.14*cos(v)))
  }
  if(!fir)b.band(lower,upper)
  const rim=fir?lower:upper
  for(let j=0;j<n;j++){
   const k=(j+1)%n
   b.idx.push(base,lower[j],lower[k],peak,rim[k],rim[j])
  }
 }
 return b.geometry()
}
import {detailedStands} from './stand52.mjs.js'
import {forestCanopy} from './forest-lod.mjs.js'
import {clearStands,addTree} from './timberline.mjs.js'
export function groves(scene,noise,soil,stamp){
 clearStands()
 const grouped=new Map(),groups=[],foliage=naturalMaterial(noise,'leaf')
 const trunkShader=new T.MeshLambertMaterial({vertexColors:true})
 finishSurface(trunkShader,'bark')
 const variants=['Oak0','Fir2']
 const mid=[crown(false,false),crown(true,false)]
 const roadside=new Map()
 const far=[new T.IcosahedronGeometry(1,0),new T.ConeGeometry(1,1,6)],stem=new T.CylinderGeometry(.44,1,1,5)
 function grow(x,y,z,w,h,fir,k,c,wild=false){
  addTree(x,z,fir)
  // Match the high forest mask from world.trees, including the old dense
  // core. Keep species separate so each dynamic row owns one trunk and crown.
  const dense=x>5570&&x<6740&&z>2120&&z<3100||((x-5920)/930)**2+((z-2600)/720)**2<1
  const key=dense?(fir?'fir':'oak'):Math.floor(x/441)*24+Math.floor(z/441)
  if(!grouped.has(key))grouped.set(key,[[],[],[],[]])
  const sets=grouped.get(key)
  const bank=fir?[0x1b4a43,0x33553a,0x27443e,0x3a5d4b]:[0x315735,0x627c31,0x728735,0x476a28,0x456926,0x729842]
  c=c??bank[Math.floor(k*bank.length)]
  sets[0].push([x,y+.238*h,z,h*.045,h*.696,h*.045,0x583d2d,k*tau])
  sets[fir?2:1].push([x,y,z,w,h,w*(.82+.31*k),c,tau*k])
  if(!wild)sets.authored=true
  if(wild&&!dense&&!fir&&h>7.94)openLeaders77(sets[3],x,y,z,w,h,k)
  soil.paint(x,z,w*1.72,w*1.76,.65);soil.paint(x+.43*h,z+.34*h,w*2.31,w*1.94,.42)
 }
 function finish(){
  const forest=forestCanopy(scene)
  const air=new T.MeshLambertMaterial({flatShading:true})
  const distantOak=far[0].clone().scale(1,.39,1).translate(0,.71,0)
  for(const [cell,rows] of grouped){
   const trunk=stamp(scene,stem,rows[0])
   const crowns=[]
   for(let i=0;i<2;i++){
    const plants=rows[i+1],forks=i?null:rows[3],split=!!forks?.length
    const set=split?plants.concat(forks):plants
    if(!set.length)continue
    const key=!i&&!rows.authored&&typeof cell==='number'&&(Math.imul(cell,0x4aeba57f)>>>30)===2?'Oak1':variants[i]
    const rural=typeof cell==='number'
    if(rural&&!roadside.has(key))roadside.set(key,roadsideCrown(key))
    const detail=scatter(scene,rural?roadside.get(key):mid[i],set,foliage,'中景葉冠',false)
    detail.receiveShadow=true
    const low=split?scatter(scene,distantOak,set,air,'遠景闊葉',false):stamp(scene,far[i],set.map(([x,y,z,w,h,d,c,a])=>[x,y+h*(i?.58:.71),z,w,h*(i?.9:.39),d,c,a]))
    const heartwood=([x,y,z,w,h,d,c,a,tilt,roll])=>[x,y,z,w,h,d,0x69482d,a,tilt,roll]
    const main=specimen(key)
    const body=scatter(scene,main,plants.map(heartwood),trunkShader,'側枝')
    const arms=split&&scatter(scene,leader77(main),forks.map(heartwood),trunkShader,'分枝木')
    const leaf=scatter(scene,sprays(key,1),set,split?broadLeaf77():leaves(i?'Fir':'Oak'),'零葉')
    crowns.push({i,low,detail,leaf,body,arms,key})
   }
   if(cell==='oak'||cell==='fir'){
    const c=crowns[0]
    forest.add(trunk,c,sprays(c.key,0),sprays(c.key,2))
   }else groups.push({trunk,crowns})
  }
  const stands=detailedStands()
  let quality=true
  function select(p,q,forestGround){
   quality=q
   stands.reset()
   const mist=p.x>5700&&p.x<6680&&p.z>2274&&p.z<3155&&p.y<233
   for(const {trunk,crowns} of groups){
    const a=trunk.boundingSphere
    const distance=Math.hypot(a.center.x-p.x,a.center.z-p.z)-a.radius
    const on=distance<(forestGround?198:q?3450:2160),cap=distance<(q?436:310)
    const close=on&&distance<(q?94:56)&&trunk.count<260
    const middle=mist&&on&&cap&&!close&&distance<(q?301:228)
    trunk.visible=on&&distance<(q?1310:750)&&(!close||!crowns[0]?.body)
    for(const {i,low,detail,body,arms,leaf,key} of crowns){
     low.visible=on&&!cap;detail.visible=on&&cap&&!close&&!middle
     if(body){body.visible=close;body.castShadow=close&&distance<65}
     // Avoid solid polygon crowns behind the lake. Use a sparse branch
     // silhouette with alpha-tested needles out to the second fog layer.
     leaf.visible=close||middle
     if(middle)leaf.geometry=sprays(key,2)
     else if(close)leaf.geometry=sprays(key,distance<48&&q&&detail.count<105?0:1)
     leaf.castShadow=distance<134&&detail.count<190
     detail.castShadow=distance<190&&detail.count<190
     if(body?.visible)stands.enable(body)
     if(arms){
      arms.visible=close
      arms.castShadow=close&&distance<65
      if(close)stands.enable(arms)
     }
     if(leaf.visible)stands.enable(leaf)
    }
   }
  }
  select.screen=(camera,sun)=>{
   stands.screen(camera,sun)
   forest.screen(camera,sun,quality)
  }
  return select
 }
 return {grow,finish}
}
