// Stable sites on the approach and both exposed spurs across the ford.
// Project once onto the same triangles as the walkable banks.
import {line} from '../ridge.mjs.js'
import {height,waterY,landscapeCollision} from '../atlas.mjs.js'
import {hoofLane} from './inlet-steps.mjs.js'
import {watchSpots,perch} from '../art/spring-bank.mjs.js'
import {smooth} from '../animal.mjs.js'
const {sin,cos,hypot,atan2,abs,max}=Math
const islands=[
 [5925.3,2571.7],[5927,2571],[5929.8,2572.6],[5931,2573.1],
 [5923,2576],[5926.7,2577.3],[5927.5,2575.4],[5933,2576.6],
 [5923.6,2581],[5926,2581.6],[5928.7,2580.4],
 [5957.8,2542.3],[5961.1,2544],[5963.1,2543.2],[5965,2546.5],
 [5968,2544.2],[5970,2548.1],[5972.6,2547.9],[5974.4,2550.2],
 [5976.2,2543],[5976.9,2544.4],[5979,2547.6],[5981.6,2547.3],
 [5983.2,2544.4],[5986.4,2545.8]
]
const shore=[
 [5946.6,2592.7],[5949,2592],[5951,2589.6],[5952.5,2590.5],
 [5962.9,2583.9],[5964,2584.7],[5968.7,2581.8],
 [5972.3,2580.5],[5973,2578.3],[5975.6,2577.7],[5978.4,2576],
 [5984,2571.4],[5986,2568.3],[5986.8,2569.9],[5989.3,2567.1]
]
export function sites108(){
 const places=[]
 function plant(x,z,index,size,zone){
  const y=height(x,z)
  if(y<max(waterY(x,z),zone==='trail'?0:176)+.26||
     abs(y-height(x+.19,z))>.093||abs(y-height(x,z+.19))>.093||
     landscapeCollision(x,y+.016,z,.42,1.2)||places.some(a=>hypot(a.x-x,a.z-z)<1))return false
  places.push({x,y,z,index,size,zone});return true
 }
 watchSpots.forEach(([x,z,size,h],i)=>places.push({x,z,size,index:[0,1,3,2,4][i],y:perch(x,z,h),zone:'perch'}))
 for(const [zone,points] of [['island',islands],['bank',shore]]){
  points.forEach(([u,v],i)=>{
   for(const [dx,dz] of [[0,0],[.78,.33],[-.55,.82],[.37,-.91],[-1.18,-.4]]){
    const x=u+dx,z=v+dz
    if(hoofLane(x,z,1.5)||line.near({x,z}).offset<1.85)continue
    if(plant(x,z,5+i,(zone==='island'?.85:.72)+.13*sin(i*4.3),zone))break
   }
  })
 }
 // The first sighting is beyond the den, not among the wolves.
 for(let k=96,index=0;k<line.end-10;k+=k<245?72:k<465?44:k<620?29:18,index++){
  const side=index%2?1:-1,count=k<245?1:k<465?2:k<620?3:4
  for(let j=0;j<count;j++){
   const u=k+1.62*j,base=line.at(u),ahead=line.at(u+.15)
   const normal=atan2(ahead.z-base.z,ahead.x-base.x)
   for(const d of [2.04+j*.27,3.14,4.28,-2.3,-3.71]){
    const x=base.x+d*side*sin(normal),z=base.z-d*side*cos(normal)
    if(line.near({x,z}).offset<1.72||hypot(x-6450,z-2915)<76)continue
    if(plant(x,z,index*5+j,.81+.14*sin(13*u),'trail'))break
   }
  }
 }
 return places
}
export function pathFolk(scene,kin,listen){
 let sites=null,number=0,lake=0
 function draw(t,p,foot,reply){
  number=lake=0
  const live=foot&&p.x>5850&&p.x<6490&&p.z>2470&&p.z<2980&&p.y<247
  if(!live){kin.hide();return}
  sites??=sites108()
  kin.begin()
  for(const a of sites){
   const dx=p.x-a.x,dz=p.z-a.z,dy=p.y-a.y
   const trail=a.zone==='trail',limit=trail?42:a.zone==='island'?67:53
   const d2=dx*dx+dz*dz+dy*dy
   if(d2>=limit*limit)continue
   const d=Math.sqrt(d2),alpha=1-smooth(2,limit,d)
   if(alpha<.018)continue
   if(trail)number++
   else lake++
   const i=a.index,age=!trail&&reply?3-reply:d<13?(13-d)*.22:-1
   kin.place(scene,a,atan2(dx,dz)+.16*sin(t*.85+i),listen(i,t,age),alpha,d)
  }
  kin.end()
 }
 return {draw,get visible(){return number},get lake(){return lake}}
}
