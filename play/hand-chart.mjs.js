// Extra ink for the 175 m on-foot view. Cache by 64 m cells with 40 m
// overscan. The same static footprints drive both the drawing and collision.
import {chartObjects,height,deck,skyX,skyZ} from './atlas.mjs.js'
import {geography} from './survey-sheet.mjs.js'
const {round,ceil,max,min,hypot,PI}=Math
const half=128,unit=64
export function contours(cx,cz,pen){
 const {wet,relief:d}=geography(),w=1401
 // Same diagonal as the walking mesh. Elevation is in tenths of a metre.
 const triangle=(x,z,h,f,l,inc)=>{
  if(h<0||f<0||l<0)return
  const low=min(h,f,l),peak=max(h,f,l)
  for(let a=ceil((low+.5)/100)*100-.5;a<peak;a+=100){
   const A=(a-h)/(f-h),B=(a-h)/(l-h),C=(a-f)/(l-f)
   if(A>0&&A<1)pen.moveTo(x+A*inc,z)
   else pen.moveTo(x+inc*(1-C),z+C*inc)
   if(B>0&&B<1)pen.lineTo(x,z+B*inc)
   else pen.lineTo(x+inc*(1-C),z+C*inc)
  }
 }
 pen.beginPath()
 for(let z=max(0,cz-half);z<min(7800,cz+half);z+=8)
 for(let x=max(0,cx-half);x<min(11200,cx+half);x+=8){
  const i=x/8+z/8*w
  if(wet[i]||wet[i+w]||wet[i+1]||wet[i+w+1])continue
  triangle(x,z,d[i],d[i+1],d[i+w],8)
  triangle(x+8,z+8,d[i+w+1],d[i+w],d[i+1],-8)
 }
 pen.strokeStyle='#e1d7a953';pen.lineWidth=.88;pen.stroke()
}
// In the white bay a single ceiling strip runs 120 m, from the sand
// to the summit. Its centre can touch the summit while a walker below
// the lip has metres of headroom. Ink the union at walking height in
// one-metre cells (0.89 logical pixels), retaining the contours below.
// The short boxes of the workshop, jetty and tents keep their own edges.
const cliffBox=o=>o.r===undefined&&o.t-o.b>=10&&Math.abs(o.x-6900)<354&&Math.abs(o.z-5656)<271
function cliffInk(pen,cx,cz,items){
 const n=half*2,west=cx-half,north=cz-half,mask=new Uint8Array(n*n)
 for(const o of items){
  if(!cliffBox(o))continue
  const c=Math.abs(o.c),s=Math.abs(o.s),dx=c*o.w+s*o.d+.3,dz=s*o.w+c*o.d+.3
  const i0=max(0,ceil(o.x-dx-west-.5)),i1=min(n,ceil(o.x+dx-west-.5))
  const j0=max(0,ceil(o.z-dz-north-.5)),j1=min(n,ceil(o.z+dz-north-.5))
  for(let j=j0;j<j1;j++){
   const z=north+j+.5,b=z-o.z
   for(let i=i0;i<i1;i++){
    if(mask[j*n+i])continue
    const x=west+i+.5,a=x-o.x
    const u=max(0,Math.abs(a*o.c+b*o.s)-o.w),v=max(0,Math.abs(b*o.c-a*o.s)-o.d)
    if(u*u+v*v>=.3*.3)continue
    const y=max(0,height(x,z))
    if(y+1.74>o.b&&y<o.t)mask[j*n+i]=1
   }
  }
 }
 pen.beginPath()
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  if(!mask[j*n+i])continue
  const start=i
  while(i+1<n&&mask[j*n+i+1])i++
  pen.rect(west+start,north+j,i-start+1,1)
 }
 pen.fillStyle='#80644cb0';pen.fill()
}
export function handChart(){
 let tile,cx,cz,loft
 function update(x,z,high){
  if(!tile){
   tile=document.createElement('canvas')
   tile.width=tile.height=4*half
  }
  cx=x;cz=z;loft=high
  const pen=tile.getContext('2d')
  pen.setTransform(2,0,0,2,2*(half-cx),2*(half-cz))
  pen.clearRect(cx-half,cz-half,half*2,half*2)
  if(!high)contours(cx,cz,pen)
  const items=chartObjects(cx,cz,half,high)
  const inlet=!high&&Math.abs(cx-6900)<half+354&&Math.abs(cz-5656)<half+271
  if(inlet)cliffInk(pen,cx,cz,items)
  for(const boxes of [false,true]){
   pen.beginPath()
   for(const o of items){
    if(boxes!==(o.r===undefined)||inlet&&boxes&&cliffBox(o))continue
    if(!boxes){
     const r=min(11,o.r+.3)
     pen.moveTo(o.x+r,o.z);pen.arc(o.x,o.z,r,0,PI*2)
    }else{
     const u=o.c*o.w,v=o.s*o.w,a=o.s*o.d,b=o.c*o.d
     pen.moveTo(o.x-u+a,o.z-v-b);pen.lineTo(o.x+u+a,o.z+v-b)
     pen.lineTo(o.x+u-a,o.z+v+b);pen.lineTo(o.x-u-a,o.z-v+b);pen.closePath()
    }
   }
   pen.fillStyle=boxes?'#c6a07adb':'#274f41b5';pen.strokeStyle=boxes?'#483c31bd':'#24463992'
   pen.lineWidth=boxes?1.1:.77;pen.fill();pen.stroke()
  }
 }
 return (c,p,k)=>{
  const high=p.y>720&&deck(hypot(p.x-skyX,p.z-skyZ))!=null
  const x=round(p.x/unit)*unit,z=round(p.z/unit)*unit
  if(cx!==x||cz!==z||loft!==high)update(x,z,high)
  c.drawImage(tile,(cx-p.x-half)*k,(cz-p.z-half)*k,half*k*2,half*k*2)
 }
}
// The home mark follows the real castle, even when the active route leads
// elsewhere. C still guides to the actual moving end of the stairs.
export function house(c,p,home,k){
 const x=home.x-p.x,z=home.z-p.z,d=hypot(x,z)
 if(d*k<12)return
 const scale=min(k,65/d),u=x*scale,v=z*scale
 c.save();c.translate(u,v)
 if(d*k>65){
  c.rotate(Math.atan2(x,-z))
  c.fillStyle='#ffebc8'
  c.beginPath();c.moveTo(-3,-7);c.lineTo(0,-11);c.lineTo(3,-7);c.fill()
  c.rotate(-Math.atan2(x,-z))
 }
 c.lineWidth=1.5;c.fillStyle='#fff2cf';c.strokeStyle='#3d312c';c.lineJoin='round'
 c.beginPath();c.moveTo(-7,0);c.lineTo(0,-6);c.lineTo(7,0);c.lineTo(5,0);c.lineTo(5,6);c.lineTo(-5,6);c.lineTo(-5,0);c.closePath();c.fill();c.stroke()
 c.fillStyle='#753c28';c.fillRect(-1.5,1,3,5)
 c.restore()
}
