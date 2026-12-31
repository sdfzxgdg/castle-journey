import {titleOf,reference} from './references136.mjs.js'
import {skyX,skyZ,skyBands as tiers} from './atlas.mjs.js'
import {geography} from './survey-sheet.mjs.js'
import {pins} from './routes.mjs.js'
import {buoy} from './landings.mjs.js'
import {handChart,house} from './hand-chart.mjs.js'
import {wells} from './dune/basin.mjs.js'
import {places,wind} from './dune/passage.mjs.js'
import {visits} from './outings.mjs.js'
const {cos,sin,atan2,abs,hypot,min,max,PI,round}=Math
// Work, geographical rationale. A loose association stays labelled as an extension.
export const films=[
 "湖畔花田與移動的家",
 "試飛草場與風向袋",
 "礦坑鐵道與山城",
 "田埂、大樟樹與公車站",
 "坡街、麵包店與鐘樓",
 "白崖背後的水上機泊地",
 "丘頂住宅與環坡公路",
 "湖冠鹿棲息的苔林",
 "谷地風車和農田",
 "雲海外環與月泉庭園",
 "礦城運輸山口",
 "山坡升旗、向海上船隻祈願平安",
 "島群背風泊地",
 "乾谷風道與風向飄帶",
 "隨潮水顯露的濕地宅邸",
 "湖岸石塔、舊書與十三顆石頭",
 "山形紅花田與農作",
 "船殼修造與貨物吊裝",
 "冶鐵與水輪聚落",
 "海上旅館和庭園碼頭",
 "礦坑運貨索道",
 "海底生物與水中居所",
 "湖冠鹿的湖畔",
 "孢霧林下的淨林與落沙"
].map((text,i)=>[titleOf(i)||'自由探索',text])
function relief(){
 const {relief:data,wet}=geography()
 const o=document.createElement('canvas');o.width=1401;o.height=976
 const ctx=o.getContext('2d'),im=ctx.createImageData(o.width,o.height)
 for(let i=0;i<data.length;i++){
  const v=data[i]*.1,x=i%1401,z=i/1401|0
  const h=max(.54,min(1.3,1+((data[i-1]||0)-(data[i+1]||0)+(data[i-1401]||0)-(data[i+1401]||0))*.0018))
  let c=v<0?(v< -35?[28,79,103]:[49,135,146]):v>365?[188,186,166]:x>323&&x<646&&z<205?[193,158,105]:v>190?[81,110,86]:[109,144,95]
  if(wet[i])c=[62,138,148]
  for(let k=0;k<3;k++)im.data[i*4+k]=c[k]*h
  im.data[i*4+3]=255
 }
 ctx.putImageData(im,0,0);return o
}
const mesh=[[-30,20,0],[0,-35,0],[30,20,0],[0,8,0],[0,-8,14]]
const faces=[[0,1,4,'#fff5b2'],[1,2,4,'#ffbd43'],[2,3,4,'#be6724'],[3,0,4,'#de862e']]
function polygon(c,pts,color,w=1,stroke='#19323b'){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath()
 c.lineWidth=w;c.strokeStyle=stroke;c.stroke();c.fillStyle=color;c.fill()
}
// Project a faceted arrow into HUD space, in the orientation of the camera.
function pointer(ctx,a,up){
 const p=mesh.map(([x,y,h])=>{
  const X=x*cos(a)-y*sin(a),Z=x*sin(a)+y*cos(a),d=212/(212-Z*.54-h*.8)
  return [48+X*d,50+(Z*.78-h*.62)*d,Z*.54+h*.8]
 })
 ctx.clearRect(0,0,96,98)
 polygon(ctx,p.slice(0,4),'#1c3645',6)
 for(const f of faces.map(([a,b,c,k])=>({pts:[p[a],p[b],p[c]],k,z:p[a][2]+p[b][2]+p[c][2]})).sort((a,b)=>a.z-b.z))
  polygon(ctx,f.pts,f.k,.7,'#fdd591')
 if(up){ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#102e38';ctx.strokeText(up,48,89);ctx.fillStyle='#fff7cb';ctx.fillText(up,48,89)}
}
// The well, its passage and the grove belong to pin 23. Before the
// emergence, the coast stays unmarked on every approach, including flybys.
const duneSites=places.map(([x,z,r,n])=>[x,z,r,n,x>=3800&&x<4200?23:8,true])
function visibleSite(x,y){
 return (x>=3800||wind.released)&&(x<3820||x>=4100||y<=241)
}
// Identify the same place on the map, in the HUD, in photos and on a save.
// This function never awards a visit or changes the player's course.
export function areaName(p,ground){
 const {x,y,z}=p
 if(y>700){
  const r=hypot(x-skyX,z-skyZ)
  if(r>830&&r<2200)return '西海高空'
 }
 if(x>2450&&x<5200&&z>460&&z<1850&&y>=0&&y<370){
  let best=1,site=''
  for(const [cx,cz,r,label] of places){
   if(cx>5200||!visibleSite(cx,y))continue
   const m=((x-cx)**2+(z-cz)**2)/(r*r)
   if(m<best){best=m;site=label}
  }
  if(site)return site
  if(wind.released&&x>=3040&&x<=3780&&abs(z-1120)<305)return '沙海'
 }
 if(y>=-1.25&&hypot(x-buoy.x,z-buoy.z)<94)return buoy.label
 let best=780**2,label=''
 for(let i=0;i<pins.length;i++){
  const pin=pins[i],d=(pin[1]-x)**2+(pin[2]-z)**2
  if(d<=best&&(i!==9||y>=640)&&(i!==21||y<2)){best=d;label=pin[0]}
 }
 return label||(ground(x,z)<0?'外海':'山野')
}
export function compass(touchdown=()=>{}){
 const map=document.getElementById('radar'),arrow=document.getElementById('direction'),label=document.getElementById('arrival')
 const c=map.getContext('2d'),a=arrow.getContext('2d')
 c.scale(2,2);a.scale(2,2)
 let base,last='',at=0,seen=new Map(),room='',path=[]
 const ink=handChart()
 const sites=pins.map(([name,x,z],i)=>[x,z,i===9?188:145,name,i])
 const minor=[...duneSites]
 for(const v of visits)minor.push([v.x,v.z,14,v.label,v.id])
 minor.push([2980,5590,28,'林間隧道',24],[6985,5677,36,'水上機泊位',5],[5483,6384,27,'礁棚沉船',12],[8260,4179,14,'丘頂黃屋',6])
 const marks=sites.concat(minor)
 const reset=()=>{seen.clear();last='';path=[];room='';label.hidden=true}
 // The arrival banner and the checkpoint use the very same bounds, even
 // when the map is hidden or the player is looking out from the wheelhouse.
 function station(p,foot){
  let nearest,score=2
  for(const m of marks){
   const [x,z,r,n,i,dune]=m
   if(dune&&(!visibleSite(x,p.y)||p.y>=370)||i===23&&p.y>390||i===9&&p.y<640||i===21&&p.y>-5||n==='礁棚沉船'&&p.y>0||i===24&&!foot)continue
   const d=hypot(x-p.x,z-p.z)/r
   if(d<1&&d<score){nearest=m;score=d}
  }
  return nearest
 }
 function render(p,yaw,g,foot,key='',unlocked=true,home=null,plan=null,bends=null){
  base??=relief()
  let nearest
  if(room!==key){path=[];room=key;last=''}
  if(key){
   nearest=[p.x,p.z,1,p.name,key==='sky'?9:24]
   if(!path.length||hypot(path.at(-1).x-p.x,path.at(-1).z-p.z)>1)path.push({...p})
   if(path.length>800)path.splice(1,1)
  }else nearest=station(p,foot)
  const now=performance.now()
  if(nearest){
   const [,,,n,id]=nearest,film=id===24&&!key?'':reference(id)
   if(id<24)touchdown(id)
   if(last!==n&&now-(seen.get(n)??-20000)>12500){
    seen.set(n,now);at=now;label.textContent='抵達　'+n
    if(film){
     const sub=document.createElement('small')
     sub.textContent=film;label.append(sub)
    }
    label.hidden=false
   }
   last=n
  }else last=''
  if(now-at>3450)label.hidden=true
  const k=key?(plan?.zoom(p)??1.84):foot?.89:p.y>540?.061:p.y>225?.095:.18
  const guide=bends?.[0]||g
  const dx=guide?guide.x-p.x:0,dz=guide?guide.z-p.z:0,d=hypot(dx,dz)
  const up=guide?.y>p.y+48?'爬升':guide?.y<p.y-59?'下降':''
  arrow.hidden=!g||d<(foot?1.1:4)&&!up
  if(!arrow.hidden)pointer(a,d<4?0:yaw-atan2(dx,dz),up)
  if(map.hidden)return
  c.save();c.translate(78,78);c.clearRect(-78,-78,156,156)
  c.fillStyle='#133341';c.fillRect(-80,-80,160,160)
  const dot=(x,z,r,t,stroke='#16323a')=>{c.beginPath();c.arc(x,z,r,0,PI*2);c.fillStyle=t;c.fill();c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke()}
  const line=(x,z,u,v,t,w)=>{c.strokeStyle=t;c.lineWidth=w;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()}
  if(!key){
   c.drawImage(base,(p.x/8)-78/(8*k),(p.z/8)-78/(8*k),156/(8*k),156/(8*k),-78,-78,156,156)
   if(p.y>650)for(const [R] of tiers)dot((skyX-p.x)*k,(skyZ-p.z)*k,R*k,'#788e79','#dac68e')
   if(p.x>3750&&p.x<4240&&p.z>1020&&p.z<1320&&p.y<233){
    c.fillStyle='#174452b8';c.fillRect((3824-p.x)*k,(1088-p.z)*k,272*k,176*k)
    for(const [x,z,r] of wells)dot((x-p.x)*k,(z-p.z)*k,r*k,'#e2cd8f')
   }
   if(foot)ink(c,p,k)
   for(const [x,z,r,n,i,dune] of marks){
    if(dune&&!visibleSite(x,p.y)||!unlocked&&i>1||i===24||i===21&&p.y>12||i===9&&p.y<600)continue
    if(hypot(x-p.x,z-p.z)*k<68)dot((x-p.x)*k,(z-p.z)*k,r>=140?4.3:2.7,'#fff0bd')
   }
  }else{
   if(plan)plan(c,p,k)
   c.beginPath()
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    // A return on a different level must not draw a bridge over a shaft.
    if(max(abs(b.x-p.x),abs(b.z-p.z))*k>92||abs(b.y-p.y)>4.4||hypot(b.x-a.x,b.z-a.z)>8)continue
    c.moveTo((a.x-p.x)*k,(a.z-p.z)*k);c.lineTo((b.x-p.x)*k,(b.z-p.z)*k)
   }
   c.strokeStyle='#173841bc';c.lineWidth=3.9;c.stroke()
   c.strokeStyle='#c4f1e8';c.lineWidth=1.84;c.stroke()
   const first=path[0]
   if(hypot(first.x-p.x,first.z-p.z)*k<76&&abs(p.y-first.y)<5.31)
    dot((first.x-p.x)*k,(first.z-p.z)*k,5,'#ffca61')
  }
  if(bends?.length){
   // Clip the actual route to the circular map. An outlying point must
   // never produce a straight chord across the headland.
   let x=0,z=0
   c.beginPath();c.moveTo(0,0)
   for(const q of bends){
    const a=(q.x-p.x)*k,b=(q.z-p.z)*k
    if(hypot(a,b)>62){
     const u=a-x,v=b-z,A=u*u+v*v,B=x*u+z*v
     const t=(-B+Math.sqrt(max(0,B*B+A*(62*62-x*x-z*z))))/max(A,.00001)
     x+=u*t;z+=v*t;c.lineTo(x,z);break
    }
    x=a;z=b;c.lineTo(x,z)
   }
   c.lineJoin='round';c.strokeStyle='#2d2018bc';c.lineWidth=4.6;c.stroke()
   c.strokeStyle='#ffe5a0';c.lineWidth=2.2;c.stroke()
   dot(x,z,4.4,'#ffb432');dot(x,z,1.8,'#fffad4')
  }else if(g&&d>1){
   const l=min(k,61/d)
   c.setLineDash([4,3]);line(0,0,dx*l,dz*l,'#ffe6a1',2);c.setLineDash([])
   dot(dx*l,dz*l,5.6,'#ffb432');dot(dx*l,dz*l,2,'#fffad4')
  }
  if(foot&&home&&!key)house(c,p,home,k)
  c.rotate(PI-yaw);polygon(c,[[0,-13],[8,9],[0,6],[-8,9]],'#fafffd',3)
  c.restore()
  c.textAlign='center';c.font='bold 12px sans-serif';c.fillStyle='#102931';c.fillRect(68,0,20,18);c.fillStyle='#fff6cb';c.fillText('N',78,14)
 }
 return {render,reset,station}
}
