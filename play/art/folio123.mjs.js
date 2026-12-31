import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'

// Two engravings, baked once on the first approach, with stable paper tooth.
function engrave(left){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=768
 const g=canvas.getContext('2d'),rnd=random(left?213:442)
 const ink='#543227',lake='#345e62',rust='#9f3e24',gilt='#bb7d35'
 const wash=g.createLinearGradient(0,0,512,0)
 for(const [k,c] of [[0,'#835135'],[.085,'#cf9d5e'],[.25,'#eec781'],[.65,'#ffe6ae'],[.96,'#eac988'],[1,'#b78347']])wash.addColorStop(left?1-k:k,c)
 g.fillStyle=wash;g.fillRect(0,0,512,768)
 g.lineCap='round';g.lineJoin='round'
 function path(a){g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1])}
 function line(c,w,...a){g.strokeStyle=c;g.lineWidth=w;path(a);g.stroke()}
 function poly(c,...a){g.fillStyle=c;path(a);g.closePath();g.fill()}
 function circle(x,y,r,c,fill,w=2){
  g.beginPath();g.arc(x,y,r,0,tau)
  if(fill){g.fillStyle=fill;g.fill()}
  if(c){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 }
 function star(x,y,r,c){
  const a=[]
  for(let i=0;i<16;i++){const u=tau*i/16,R=i%2?r*.23:i%4?r*.52:r;a.push(x+R*Math.cos(u),y+R*Math.sin(u))}
  poly(c,...a)
 }
 for(let i=0;i<110;i++)circle(rnd()*512,rnd()*768,1+rnd()**4*48,null,'#8f42120b')
 for(const d of [25,32,43]){g.strokeStyle=d===32?ink:gilt;g.lineWidth=d===32?3:1.4;g.strokeRect(d,d,512-d*2,768-d*2)}
 for(const x of [44,468])for(const y of [44,724])star(x,y,23,rust)
 for(const r of [28,33])circle(256,88,r,ink)
 star(256,88,40,rust)
 for(const s of [-1,1]){
  line(ink,3,256+s*52,88,256+s*161,88)
  for(let j=0;j<7;j++)star(256+s*(58+j*17),88,8-j*.58,gilt)
 }
 for(const r of [156,161,174])circle(256,332,r,r===161?rust:gilt)
 for(let i=0;i<72;i++){
  const a=tau*i/72,x=Math.cos(a),y=Math.sin(a),l=i%6?165:159
  line(ink,1.7,256+l*x,332+l*y,256+173*x,332+173*y)
 }
 if(left){
  circle(256,332,154,null,'#587273')
  g.save();g.clip()
  for(let j=0;j<90;j++)star(100+rnd()*312,150+rnd()*220,2+rnd()**3*11,'#fce5a2')
  for(let j=0;j<3;j++){
   const ridge=[]
   for(let x=70;x<=450;x+=6)ridge.push(x,329+32*j+Math.sin(x*.042+j*8)*24+rnd()*12)
   poly(['#d2aa76','#794c35','#273d41'][j],...ridge,450,434,70,434)
  }
  poly('#4c8384',100,406,412,406,412,510,100,510)
  for(let i=0;i<53;i++){
   const x=100+rnd()*302,y=405+rnd()*79
   line('#e7c077',1+rnd()*2,x,y,x+rnd()*38,y+1)
  }
  for(let i=0;i<8;i++)line('#ffe9a2',i===2?9:2,112+i*12,136,285+i*2,350)
  star(292,351,52,'#fff6c4');star(292,351,24,rust)
  for(let i=0;i<6;i++)line('#fff6bb',4,260+i*4,418+i*9,318-i*4,418+i*9)
  g.restore()
 }else{
  poly(ink,215,461,255,276,269,276,298,461)
  line(gilt,7,256,289,256,453)
  line(ink,12,193,458,320,458)
  line(lake,13,88,257,421,299);circle(259,279,17,ink,gilt,5)
  for(const s of [-1,1]){
   const x=256+s*104,y=282+s*13
   for(const a of [-50,50])line(ink,3,x,y,x+a,y+114)
   poly(lake,x-59,y+111,x+59,y+111,x+40,y+132,x-40,y+132)
   for(let i=0;i<6;i++){
    const w=32-i*3,b=y+109-i*14
    poly(i%2?ink:gilt,x-w,b,x-w+5,b-11,x+w-3,b-12,x+w,b)
   }
   if(s>0)circle(x,y+10,14,ink,rust)
  }
  star(256,212,37,rust)
 }
 for(let row=0;row<6;row++){
  let x=80,y=548+row*21
  while(x<395-(row%3)*24){
   const w=10+rnd()*26
   line(ink,2.4,x,y,x+5,y-7,x+6,y,x+9,y-3,x+w,y-5)
   x+=w+7
  }
 }
 circle(373,658,37,rust,'#ab452e',3);circle(373,658,30,'#efba70');star(373,658,25,'#ebbb74')
 for(let i=0;i<9400;i++){g.fillStyle=i%2?'#70472522':'#fffacd38';g.fillRect(512*rnd(),768*rnd(),1+rnd()*2,1)}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

function paper(parent,left){
 const g=new T.PlaneGeometry(.865,1.36,32,10),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i),r=left?1-u:u
  // Both pages extend down -X when closed, with the origin at the binding.
  const bow=Math.sin(Math.PI*r)*(.032+.004*Math.sin(v*7+r*3))
  p.setXYZ(i,-.035-.865*r,left?.019-bow:.151+bow,1.36*(v-.5))
 }
 g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0xfff7e3,roughness:.94,side:T.DoubleSide})
 const page=new T.Mesh(g,m);page.name=left?'湖塔左頁・星落':'湖塔右頁・衡器'
 page.receiveShadow=true;parent.add(page)
 return ()=>{m.map=engrave(left);m.needsUpdate=true}
}
export function bind123(root,wood,metal){
 const stand=new T.Group()
 stand.position.set(0,2.202,-.044);stand.rotation.x=-1.51;root.add(stand)
 const b=batch(),lid=batch(),trim=batch(),spine=batch()
 const gold=0xe6aa50,brass=0x956039,hide=0x812f22
 b.box(0,-.063,0,1.909,.082,1.466,0x402720)
 b.box(-.464,.006,0,.921,.065,1.435,hide)
 for(let i=0;i<10;i++){
  const dy=.043+i*.011
  b.box(-.465,dy,0,.862+.005*Math.sin(i*3),.0115,1.363+.007*Math.sin(i*7),i%3?0xeec989:0xb0793f)
 }
 spine.beam([0,.202,-.718],[0,.202,.718],.047,hide,14)
 for(const z of [-.626,-.42,0,.42,.626])spine.beam([0,.202,z-.021],[0,.202,z+.021],.052,gold,16)
 lid.box(-.466,.064,0,.919,.066,1.434,hide)
 lid.box(-.466,.028,0,.866,.013,1.364,0xe8c18b)
 for(let i=0;i<2;i++){
  const w=.82-i*.075,h=1.32-i*.075
  for(const s of [-1,1]){
   trim.box(-.466+s*w/2,.098,0,.009,.007,h,gold)
   trim.box(-.466,.098,s*h/2,w,.007,.009,gold)
   if(!i)for(const t of [-1,1])trim.ell(-.466+s*.35,.103,t*.579,.036,.012,.036,brass,10,5)
  }
 }
 for(let i=0;i<48;i++){
  const a=i*tau/48,pt=(u,r)=>[-.466+r*Math.cos(u),.104,r*Math.sin(u)]
  trim.beam(pt(a,.291),pt(a+tau/48,.291),.008,gold,5)
  if(i%3===0)trim.beam(pt(a,.08),pt(a,i%6?.163:.266),i%6?.008:.014,gold)
 }
 trim.ell(-.466,.115,0,.088,.029,.088,0x258984,16,8)
 b.attach(stand,wood,'湖塔舊書・石秤圖',true)
 spine.attach(stand,metal,'湖塔舊書・穿線銅背',true)
 const leaf=lid.attach(stand,wood,'湖塔舊書・流星入湖',true)
 trim.attach(leaf,metal,'湖塔舊書・燙金星盤',true)
 leaf.position.y=.202
 const a=paper(stand,false),d=paper(leaf,true)
 let prepared=false
 return {leaf,prepare(){if(!prepared&&typeof document!=='undefined'){a();d();prepared=true}}}
}
