// Physical approach points are independent from the centre of a map label.
// +X east, +Z south. A survey and a free pilot use the same clearings.
import {pins} from './routes.mjs.js'
export const margin={x:6064,z:2680,y:182,label:'林心湖外林'}
export const slip={x:8352,z:4158,y:1.82,label:'黃屋坡腳泊地'}
// Keep the chart pin over the submerged palace. A request for a landing
// ends between the lights on the deep channel, facing the gate. Direct
// manual landings and free point navigation still use the chosen location.
export const buoy={x:8040,z:4480,label:'雙燈放艇區'}
export const landing=i=>i===22?margin:i===6?slip:i===21?buoy:{x:pins[i][1],z:pins[i][2],label:pins[i][0]}
export const lakeBank={x:5966,z:2587,label:'林心湖水際',look:-2.41}
export const woodWay=[[6064,2680],[6041,2680],[6025,2678],[6013,2672],[6006,2664],[6001,2654],[6000,2646],[5996,2634],[5991,2620],[5986,2611],[5974,2605],[5968,2598],[5966,2587]]
export const sq=(x,z)=>x*x+z*z
export function woodGap(x,z){
 let best=1e7
 for(let i=1;i<woodWay.length;i++){
  const [a,b]=woodWay[i-1],[c,d]=woodWay[i],dx=c-a,dz=d-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/sq(dx,dz)))
  best=Math.min(best,sq(x-a-t*dx,z-b-t*dz))
 }
 return Math.sqrt(best)
}
export function keepTrail(x,z){
 if(x<5948||x>6097||z<2571||z>2714)return false
 return sq(x-margin.x,z-margin.z)<32*32||woodGap(x,z)<(z>2633?13:5.4)
}
// Trunk/branch envelopes apply to the two vehicles, never to a walker,
// a camera ray or a submerged fish. Flights above the crown stay free.
export function forestZone(x,z,mini=false){
 if(x<5710||x>6570||z<2350||z>2960)return 0
 if(!mini&&sq((x-5990)/48,(z-2651)/51)<1)return 22
 if(sq((x-5910)/(mini?146:182),(z-2520)/(mini?108:142))<1)return 22
 if(sq((x-6450)/(mini?74:97),(z-2892)/(mini?42:62))<1)return 7
 return 0
}
export function treeLimit(x,z,mini=false){
 const id=forestZone(x,z,mini)
 if(!id)return -Infinity
 return (id===22?219:224)+3.7*Math.sin(.035*x+.047*z)+2.8*Math.cos(.094*x-.024*z)
}
// Eroded spurs taper into the inlet. Soundings on the SAME 8 m grid
// as the lake and its riparian plants, in dm relative to the water.
// The undercut faces continue below the surface. No second water plane.
function lakeSpurs(data){
 const bank=(x,z,rows)=>{
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const k=1401*(j+z/8)+i+x/8
   data[k]=Math.max(data[k],1760+rows[j][i])
  }
 }
 bank(5880,2536,[
  [-182,-156,-161,-148,-158,-149,-167,-172,-182],
  [-116,-114, -96, -95, -83, -93,-119,-127,-141],
  [ -95, -84, -65, -32, -24, -45, -62, -97,-106],
  [ -56, -45, -14,   9,  21,   6, -21, -55, -83],
  [ -39,  -8,  15,  51,  67,  38,   9,  -9, -61],
  [ -24,   3,  34,  44,  61,  49,  23,   3, -26],
  [  -8,  13,  42,  36,  31,  26,  11,  -9, -20],
  [ -13,   7,  31,  25,  16,  11,  -4, -11, -16],
  [ -23,   1,  12,  14,  13,  10,   4,  -1,  -5]
 ])
 bank(5928,2504,[
  [-188,-142,-127, -98, -78, -64, -57, -49, -35,-27],
  [-171,-112, -81, -52, -37, -26, -23, -21,  -6, -7,-35,-40,-25],
  [-129, -64, -42, -26,  -1,  12,  18,  22,  24, 13, -5,-14, -9],
  [-112, -76, -37,  -5,  27,  47,  39,  51,  41, 24, 12,  7, 11],
  [-132, -49,   7,  24,  39,  53,  73,  58,  37, 17, 11, 15, 13],
  [-122, -53,  -9,   9,  14,  24,  37,  24,  11, 13,  5,  4,  7],
  [-135, -93, -57, -32, -13,  -8,  12,   1, -11, -6],
  [-127, -96, -84, -55, -45, -39, -14, -21, -18,-13]
 ])
}
export function shapeGrove(data){
 lakeSpurs(data)
 for(let j=320;j<=340;j++)for(let i=742;i<=764;i++){
  const x=8*i,z=8*j,k=1401*j+i,d=Math.hypot(x-margin.x,z-margin.z)
  if(d>36&&z<2584)continue
  const gap=woodGap(x,z),t=Math.max(0,Math.min(1,(z-2583)/96))
  const w=Math.max(0,Math.min(1,(36-d)/12,(z-2640)/8))
  const v=Math.max(0,Math.min(1,(16-gap)/9,(z-2584)/10))
  const h=data[k]*.1,y=h+(177.9+4.1*t-h)*v*v*(3-2*v)
  data[k]=Math.round(10*(y+(margin.y-y)*w*w*(3-2*w)))
 }
}
