// Pigment belongs on the paper, not separate blocks hovering over the glass.
// Front and reverse share a small atlas, attached to the rotating frame.
import * as T from '../vendor/three.module.min.js'
import {random} from '../sculpt.mjs.js'
const {PI,sin,cos}=Math
function print(g,side){
 const ink='#382425',ivory='#ffefca',sepia=side===0,r=random(731+side)
 const oval=(x,y,w,h,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fill()}
 const path=(c,w,...p)=>{
  g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 const wash=g.createLinearGradient(0,0,0,295)
 const colors=sepia?['#9b7254','#ffeab9','#765541']:side%2?['#4f879c','#ffe7ad','#266072']:['#a75e53','#ffd480','#485768']
 for(const [i,c] of colors.entries())wash.addColorStop([0,.55,1][i],c)
 g.fillStyle=wash;g.fillRect(0,0,512,296)
 g.lineCap='round';g.lineJoin='round'
 const sun=side%2?387:113
 oval(sun,85,39,39,ivory)
 for(let i=0;i<21;i++)oval(r()*512,r()*80+28,24+r()*57,2+r()*7,'#fff2c849')
 for(let i=0;i<2;i++){
  const p=[0,180]
  for(let x=0;x<=512;x+=8)p.push(x,125+i*30+22*sin(x*.016+side)+10*cos(x*.042+side+i)+r()*6)
  path(sepia?'#56392985':i?'#3d5c62':'#6c7985',0,...p,512,180)
 }
 for(let j=0;j<64;j++){
  const y=181+r()*113,x=r()*512
  path(Math.abs(x-sun)<54?ivory:'#fff1c958',r()*2+1,x,y,x+r()*45,y)
 }
 if(sepia){
  for(let i=0;i<3;i++){
   g.save();g.translate([104,256,409][i],[153,118,157][i]);g.rotate([-.117,0,.138][i])
   path(ink,0,-111,187,-95,87,-74,69,-22,48,22,48,74,69,95,87,111,187)
   path('#9e6446',0,-88,125,-73,77,-41,66,0,113,41,66,73,77,87,125,87,189,-88,189)
   path('#53312b',0,-45,77,-20,156,-72,105,-48,104,-72,81)
   path('#53312b',0,45,77,20,156,72,105,48,104,72,81)
   oval(0,63,60,22,i===1?ivory:'#c48d56',.18)
   oval(0,-9,66,73,ink)
   oval(0,-25,59,53,'#7f5037')
   oval(0,8,52,52,'#ebbd83')
   oval(0,9,47,48,'#ffdaa1')
   for(const s of [-1,1]){
    oval(57*s,1,14,30,'#493028')
    oval(61*s,-1,8,18,'#b68454')
    oval(23*s,-36,27,19,'#d8a96d',s*.2)
    oval(23*s,-36,22,15,ink,s*.2)
    oval(23*s,-37,18,11,'#645349',s*.2)
    path(ivory,3,23*s-10,-34,23*s-2,-42)
    path(ink,3,14*s,-7,28*s,-10,32*s,-8)
    if(i===2)path(ink,4,14*s,8,22*s,4,28*s,8)
    else oval(22*s,7,4.6,7,ink)
    oval(33*s,19,9,4,'#db916b')
    if(i===1)oval(12*s,24,15,7,ink,s*.25)
   }
   path(ink,3,-10,33,0,36,10,32)
   g.restore()
  }
 }else if(side===1){
  // Lacquered racing floatplane, with the piano-key stamp in the corner.
  const red='#cc3925',wine='#761f20'
  path(ink,0,44,133,137,129,209,101,279,101,291,120,438,115,457,69,480,68,475,151,401,155,359,183,165,188,105,164)
  path(red,0,49,134,144,130,285,122,441,119,460,72,477,72,472,145,401,150,343,175,147,172)
  path(wine,0,82,151,444,143,351,182,163,185)
  path(ivory,4,117,143,295,143,448,134)
  path('#91b8bc',0,222,106,240,106,245,119,199,122)
  for(const x of [163,313]){
   path(ink,5,x,155,x+12,203,x+39,158)
   oval(x+12,204,51,9,wine)
   oval(x+12,201,46,5,red)
  }
  for(const s of [-1,1])path(ink,5,221+s*61,124,208+s*47,80)
  path(ink,0,98,78,180,56,363,68,319,86,106,85)
  path(red,0,108,76,184,59,351,70,319,82,111,82)
  oval(190,67,51,19,wine);oval(187,63,48,15,red)
  oval(145,68,11,17,ink);oval(134,68,4,62,'#483335',.28);oval(132,68,10,8,'#ffd580')
  g.translate(366,231);g.rotate(-.09)
  for(let i=0;i<8;i++){g.fillStyle=ivory;g.fillRect(i*13,0,12,40)}
  for(const i of [1,2,4,5,6]){g.fillStyle=ink;g.fillRect(i*13-4,0,7,23)}
 }else{
  for(const x of [125,328]){
   const a=x===125?1:.56
   path('#462f32',0,x-74*a,212,x+70*a,212,x+53*a,226,x-45*a,226)
   path('#3a3935',3,x,212,x,212-137*a)
   path(ivory,0,x-6,212-129*a,x-64*a,203,x-6,206)
   path('#d56f40',0,x+6,212-106*a,x+6,205,x+54*a,205)
  }
  for(let i=0;i<3;i++){const x=216+i*37,y=46+(i%2)*25;path(ink,3,x-14,y-7,x,y,x+11,y-9)}
 }
}
function atlas(first){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=592
 const g=canvas.getContext('2d')
 if(!g)return null
 for(let i=0;i<2;i++){
  g.save();g.translate(0,i*296);g.beginPath();g.rect(0,0,512,296);g.clip()
  g.save();print(g,first+i);g.restore()
  const edge=g.createRadialGradient(256,145,68,256,145,305)
  edge.addColorStop(0,'#38181900');edge.addColorStop(1,'#2e100eb0')
  g.fillStyle=edge;g.fillRect(0,0,512,296);g.restore()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
// z points left when viewed from +x. The reverse of the photo is upside
// down in object space because the rotation is about the horizontal spindle.
export function prints(parent,name,first,planes){
 const p=[],uv=[],index=[]
 for(const [i,x,y,z,w,h,s,flip=1] of planes){
  const j=p.length/3
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   p.push(x,y+flip*b*h/2,z-s*a*w/2)
   uv.push(.5+.495*a,.75-.5*i+.245*b)
  }
  index.push(j,j+1,j+2,j,j+2,j+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:atlas(first),side:T.DoubleSide}))
 mesh.receiveShadow=true;mesh.name=name;parent.add(mesh)
 return mesh
}
