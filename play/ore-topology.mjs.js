// All mountain stations, stair risers and walking edges share metre
// coordinates. This module stays independent of the terrain sampler.
import {oreTrack,oreLength,oreStops} from './ore-line96.mjs.js'
const {floor,ceil,abs,min,max,PI,sin,cos,hypot,atan2}=Math
export const mine={id:2,x:3190,y:355,z:2420,columns:[14.97,18.57,22.17],start:37.108,
 stride:.476,n:53,rise:.159,track:72,bank:67.62,stops:[22.17,-59.04]}
mine.end=mine.start+mine.n*mine.stride
mine.rail=mine.y+mine.n*mine.rise*3
mine.turn=[mine.end+1.498,mine.start-1.498]
export const pass={id:10,x:3820,y:540,z:3130,top:[6.54,540,-33.44],low:[-15.36,513.774,-167.52],
 bank:-4.196,platform:513.774,trestle:510.75,bar:-187.75}
// Absolute distance to the two surveyed bearings out of the pass.
export const snowLane=(x,z)=>z>=0?abs(9*x-7*z)/Math.sqrt(130):abs(4*x-z)/Math.sqrt(17)
export const minePath=[[4,33],[14.97,33],[14.97,mine.turn[0]],[18.57,mine.turn[0]],
 [18.57,mine.turn[1]],[22.17,mine.turn[1]],[22.17,mine.bank]]
export const passPath=[[9,-10],[2.344,-20],[2.344,-33.44]]
export const shoulder=[[2.344,-33.44],[-5.43,-39.72],[-4.736,-52.61],[-12.23,-63.07],[-18.67,-76.52],
 [-14.65,-91.57],[-24.4,-108.38],[-18.19,-122.29],[-25.017,-140.21],[-21.336,-154.97],[-19.556,-167.52]]
export const snowLook=[[-19.556,-167.52],[-24.94,-167.99],[-24.94,pass.bar],[9.14,pass.bar]]
export const ironLook=[[22.17,mine.bank],[-59.04,mine.bank],[-68.06,mine.bank]]
export function railAt(line,u){
 if(line.id===2)return oreTrack(max(0,u)*oreLength)
 const v=min(1,max(0,u))
 const [x0,y0,z0]=pass.top,[x1,y1,z1]=pass.low
 const h=v*v*v
 return {x:pass.x+x0+(x1-x0)*v,z:pass.z+z0+(z1-z0)*v,
  y:y0+(y1-y0)*h+1.82*sin(PI*v)**2,a:atan2(x1-x0,z1-z0)}
}
export function platform(line,i){
 const q=railAt(line,line.id===2?oreStops[i]/oreLength:i)
 if(line.id===2){q.z-=4.38;q.rail128=true}
 else q.x+=pass.bank
 return q
}
export function stairY(x,z){
 const u=mine
 if(z>=65.381&&z<=69.873&&x>=-70.225&&x<=31.59)return u.rail
 if(z>u.end){
  if(x>=13.553&&x<=19.992&&z<=u.end+3.003)return u.y+u.n*u.rise
  if(abs(x-u.columns[2])<=1.42&&z<=65.396)return u.rail
 }else if(z<u.start){
  if(x>=17.149&&x<=23.591&&z>=u.start-3.003)return u.y+2*u.n*u.rise
 }else{
  for(let j=0;j<3;j++)if(abs(x-u.columns[j])<=1.422){
   const k=(j===1?u.end-z:z-u.start)/u.stride
   return u.y+u.rise*(j*u.n+min(u.n,1+floor(k)))
  }
 }
 return null
}
export const lowBridgeY=z=>pass.trestle+(pass.platform-pass.trestle)*min(1,max(0,(z+185.97)/15.82))
// The waterwheel has its own west/east footbridge. Its southern walk
// and northern cart rails occupy separate halves of the same deck.
export const west={id:20,x:2820,z:2640,y:355,x0:1.73,x1:-23.67,x2:-84.5,z0:-22.61,z1:-37.35,r:1.52,
 y0:354.556,y1:360.278,y2:358.111,y3:345.633,apron:3.1}
export const westPath=[[5,-23],[west.x0,west.z0],[west.x1,west.z0],[west.x1,west.z1],[-89.41,west.z1]]
export function westSlope(x,z){
 const {x0,x1,x2,z0,z1,r,y0,y1,y2,y3}=west
 // Three surveyed triangles at the yard end of the landing. The toe
 // stands 8 mm proud; across both boots the descent is continuous.
 if(x>x0&&x<=west.apron&&abs(z-z0)<=r){
  const t=z+24
  const toe=354.308+max(-.7*t+.01125,.075*t+.01125,.0875*t)
  return y0+(toe-y0)*(x-x0)/(west.apron-x0)
 }
 if(x>=x1-r&&x<=x0&&abs(z-z0)<=r)
  return y0+(y1-y0)*min(1,(x0-x)/(x0-x1-r))
 if(x>=x1-r&&x<=x1+r&&z<=z0-r&&z>z1+r)
  return y1+(y2-y1)*(z0-r-z)/(z0-z1-2*r)
 if(x>=x2&&x<=x1+r&&abs(z-z1)<=r)
  return y2+(y3-y2)*max(0,(x1-r-x)/(x1-r-x2))
 if(x>=-94.29&&x<=x2&&z>=-41.78&&z<=-32.86)return y3
 return null
}
export const cut={id:13,x:7140,z:1130,y:260,angle:Math.atan2(240,130),a:-78.32,b:-42.4233}
export const dryLane=(x,z)=>x<=0?abs(.476283*x-.879293*z):abs(.731055*x-.682318*z)
export const cutPath=[[0,32],[-18.57,29.331],[-31.432,16.27],[-42.191,-13.291],
 [-60.352,-30.376],[cut.a,cut.b],[-98.9,-53.502],[-116.6,-59.772]]
export const forge={id:18,x:5530,z:3630,span:[28.812,61.312],axis:-16.684}
// Perpendicular clearance from the measured approaches of road 11.
export function forgeLane(x,z){
 return x<0?abs(.837994*x+.545733*z):abs(.522562*x+.852601*z)
}
export const forgePath=[[18,2],[22.11,5.771]]
export const quayPath=[[22.11,5.771],[21.223,1.038],[22.824,-7.54],[26.16,-15.746],[62.65,-15.746],[66.437,-11.171]]
export function plankY(x){
 const t=min(1,max(0,(x-forge.span[0])/(forge.span[1]-forge.span[0])))
 return 89.078+.152*t+.408*sin(PI*t)
}
// #18 pedestrian lane. Taper the two bridge shoes into the shore, not
// the cart track. The east sill ends at the surveyed 8 m terrain edge
// x=5592. Its last board follows the crossfall there, plus 9 mm of tread.
export const millShoes={west:27.812,east:62,north:forge.axis-.353,south:forge.axis+2.303}
export function millTread(x,z){
 if(x<forge.span[0])return 89.009+.069*(x-millShoes.west)/(forge.span[0]-millShoes.west)
 if(x>forge.span[1])return 89.23+(.14675-.0625*(z-forge.axis))*(x-forge.span[1])/(millShoes.east-forge.span[1])
 return plankY(x)
}
// Inclusive deck edges and landing tread are shared by mesh and walking.
export const ridgeDecks=[
 {x0:2969,x1:2994,z0:2620.6,z1:2627.82,y:391,station:2},
 {x0:2847,x1:2859,z0:2625.95,z1:2630.82,y:362,station:3}
]
export const rackStair={top:2847,z:2628.62,width:2.8,n:44,step:.45,rise:7/44}
// Three treads give the shortest traveller a clear view over the rail.
// Use the same plank boundaries for the visible deck and foot support.
export function photoStep(d,x){
 if(d.station!==2)return 0
 const width=(d.x1-d.x0)/ceil((d.x1-d.x0)/.388)
 return max(0,min(3,10-floor((x-d.x0)/width)))*.155
}
export function ridgeView(p){
 if(!p)return
 for(const d of ridgeDecks){
  if(p.x>=d.x0&&p.x<=d.x1&&p.z>=d.z0&&p.z<=d.z1&&abs(p.y-d.y)<1)return d.station
 }
 if(p.x>=2824&&p.x<rackStair.top&&abs(p.z-rackStair.z)<1.65&&p.y>354&&p.y<363)return 4
}
export function shelf(x,z,y){
 if(x>2826&&x<2995&&z>2620&&z<2631){
  for(const d of ridgeDecks)
   if(x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1&&y>=d.y-1.8&&y<=d.y+3.55)return d.y+photoStep(d,x)
  const s=rackStair
  if(x<s.top&&x>=s.top-s.step*s.n&&abs(z-s.z)<=s.width/2){
   const tread=362-s.rise*min(s.n,ceil((s.top-x)/s.step))
   if(y>=tread-.72&&y<=tread+2.5)return tread
  }
 }
 if(x>2725&&x<=west.x+west.apron&&z>2598&&z<2619){
  const f=westSlope(x-west.x,z-west.z)
  if(f!=null&&y>=f-1.283&&y<=f+2.439)return f
 }
 if(x>=forge.x+millShoes.west&&x<=forge.x+millShoes.east&&abs(z-forge.z-forge.axis)<2.432&&y>=87.66&&y<92.01){
  const u=x-forge.x,v=z-forge.z
  if(u>=forge.span[0]&&u<=forge.span[1]||v>=millShoes.north&&v<=millShoes.south)return millTread(u,v)
 }
 if(x>3119&&x<3222&&z>2454&&z<2490){
  const h=stairY(x-mine.x,z-mine.z)
  if(h!=null&&y>=h-1.879&&y<=h+3.625)return h
 }
 if(x>3793&&x<3833&&z>2940&&z<2966){
  const u=x-pass.x,w=z-pass.z
  if(w<=-167.421&&w>=-170.15&&u>=-26.532&&u<=-17.23)return pass.platform
  if(w<=-170.15&&w>=-185.97&&abs(u+24.94)<=1.594)return lowBridgeY(w)
  if(w<=-185.97&&w>=-189.53&&u>=-26.532&&u<10.76&&y>pass.trestle-1.94)return pass.trestle
 }
 return null
}
