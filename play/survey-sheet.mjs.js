// Topography shared by the folio and the local instrument. Keep all labels,
// bearings and player marks separate so the paper can be cached unchanged.
import {data,height,skyX,skyZ,skyBands as tiers} from './atlas.mjs.js'
import {bodies} from './art/basins.mjs.js'
import {roads} from './routes.mjs.js'
import {stands} from './timberline.mjs.js'
const {round,max,min,abs,PI,floor}=Math
const width=1401,rows=976
let sheet
export function geography(){
 if(sheet?.field===data)return sheet
 const wet=new Uint8Array(data.length)
 for(const lake of bodies){
  const p=lake.P
  for(let i=0;i<p.length;i+=3)if(lake.depth[i*2/3]>0)wet[round(p[i+2]/8)*width+round(p[i]/8)]=1
 }
 // Sample the slope of the small, higher definition coastal cape as well.
 const relief=data.slice()
 for(let j=505;j<540;j++)for(let i=1015;i<1050;i++)relief[j*width+i]=round(height(i*8,j*8)*10)
 return sheet={wet,relief,field:data}
}
export function engrave(pen){
 const {relief,wet}=geography(),land=k=>k>=0&&k<wet.length&&!wet[k]&&relief[k]>4
 pen.save()
 // Only mark the portions of actual overland corridors that are still dry.
 pen.beginPath()
 for(const path of roads.slice(0,-1)){
  let ink=false
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-a,v-b)/8)
   for(let j=0;j<=n;j++){
    const x=(a+(u-a)*j/n)/8,z=(b+(v-b)*j/n)/8,m=round(x)+round(z)*width
    if(!land(m)||Math.max(abs(relief[m]-relief[m+1]),abs(relief[m]-relief[m+width]))>55){ink=false;continue}
    if(!ink)pen.moveTo(x,z);else pen.lineTo(x,z)
    ink=true
   }
  }
 }
 pen.strokeStyle='#fcf2d9ae';pen.lineWidth=3.7;pen.lineCap='round';pen.stroke()
 pen.strokeStyle='#926d4ea6';pen.lineWidth=1.23;pen.stroke()
 pen.restore()
 // A single pen symbol represents a stand of trees; use only actual stands.
 pen.save();pen.lineJoin='round';pen.lineCap='round'
 for(const {x,z,pine,count} of stands()){
  const i=round(x/8)+width*round(z/8)
  if(!land(i)||!land(i+2)||!land(i+width*2)||!land(i-2)||!land(i-width*2))continue
  pen.globalAlpha=min(.72,.38+.013*count);pen.fillStyle=pine?'#4a6b55':'#709064'
  pen.strokeStyle='#385b4b';pen.lineWidth=1.05
  const X=x/8,Z=z/8
  const h=7+min(6,count*.25)
  pen.beginPath();pen.moveTo(X,Z-1);pen.lineTo(X,Z+2);pen.stroke()
  pen.beginPath()
  if(pine){pen.moveTo(X-h*.31,Z-.65);pen.lineTo(X,Z-h);pen.lineTo(X+.33*h,Z-.65);pen.closePath()}
  else pen.ellipse(X,Z-h*.49,h*.37,h*.48,.2,0,2*PI)
  pen.fill();pen.stroke()
 }
 pen.restore()
 // Outer landing, parapets and seven levels of the high island.
 pen.save();pen.translate(skyX/8,skyZ/8)
 for(const [i,[metres]] of tiers.entries()){
  const r=metres/8
  pen.beginPath();pen.arc(0,0,r,0,2*PI)
  pen.fillStyle=i?'#e6dbae35':'#e6e3c4b8';pen.fill()
  pen.setLineDash(i===0?[6,5]:[]);pen.strokeStyle=i===0?'#446764':'#637656b3'
  pen.lineWidth=i===0?1.65:1.05;pen.stroke()
  if(i===2||i===4||i===6){
   const n=i===2?48:i===4?36:18
   pen.beginPath()
   for(let j=0;j<n;j++){
    pen.moveTo(r,0);pen.lineTo(r-5,1.7);pen.rotate(PI*2/n)
   }
   pen.strokeStyle='#567263a9';pen.lineWidth=1;pen.stroke()
  }
 }
 pen.beginPath();pen.arc(0,0,13,0,PI*2);pen.fillStyle='#758c69';pen.fill();pen.stroke()
 pen.restore()
 // Tick marks on the compass and brass alternating scale align with the km grid.
 pen.save();pen.translate(1315,110);pen.strokeStyle='#3b5755';pen.lineWidth=1.15
 for(const r of [29,36]){pen.beginPath();pen.arc(0,0,r,0,PI*2);pen.stroke()}
 for(let k=0;k<32;k++){
  pen.beginPath();pen.moveTo(36,0);pen.lineTo(k%4?32:27,0);pen.stroke();pen.rotate(PI/16)
 }
 for(let i=0;i<8;i++){
  const r=i===0?48:i%2?24:39,b=i%2?4.1:6.95
  pen.beginPath();pen.moveTo(-b,0);pen.lineTo(0,-r);pen.lineTo(b,0);pen.closePath()
  pen.fillStyle='#fff2d4';pen.fill();pen.stroke()
  pen.beginPath();pen.moveTo(0,0);pen.lineTo(0,-r);pen.lineTo(-b,0);pen.closePath()
  pen.fillStyle=i===0?'#9f4e2c':'#315056';pen.fill();pen.rotate(PI/4)
 }
 pen.beginPath();pen.arc(0,0,4,0,2*PI);pen.fillStyle='#faedcc';pen.fill();pen.stroke()
 pen.textAlign='center';pen.fillStyle='#243e47';pen.font='bold 24px Georgia';pen.fillText('N',0,-55);pen.restore()
 pen.save();pen.translate(44,911);pen.font='22px Georgia';pen.fillStyle='#264451'
 for(let x=0;x<4;x++){pen.fillStyle=x%2?'#f6e8c9':'#314e54';pen.fillRect(x*31.25,0,31.25,5)}
 pen.strokeStyle=pen.fillStyle='#264451';pen.strokeRect(0,0,125,5)
 for(const x of [0,62,125])pen.fillRect(x,-3,1.5,10)
 pen.fillText('1 km',36,31);pen.restore()
}
