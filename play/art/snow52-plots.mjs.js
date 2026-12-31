// Positions are the original two settlement frontages. Width is along
// the street. Local +d looks downhill into the street on *both* sides.
import {mine,pass} from '../ore-topology.mjs.js'
import {parcel} from '../atlas.mjs.js'
const {min,max}=Math
// Keep the door clear between two pairs of trussed porch posts.
export const porchBays52=[-2,-1,-.59,.59,1,2]
// Centroid along eave, half width and ventilator rise above the ridge.
// Both roof construction and the collision cap use this section.
export const monitorBays52=[[-.417,4.283,.913],[-2.42,2.634,1.287],[1.46,3.677,.913]]
export function snowPlots52(site,ground){
 const coal=site.id===2
 const rows=[]
 for(const sign of coal?[-1,1]:[1,-1]){
  for(let i=0;i<(coal?3:1);i++){
   const x=sign*(coal?46:42),z=coal?18*i-30:sign>0?-8:9
   const w=coal||sign>0?16:17,d=coal?11:sign>0?13:14
   const eave=coal?7.2:sign>0?7.571:7.983
   const high=coal?11.38:sign>0?12.861:13.317
   const variant=coal?(i+(sign>0?0:1))%3:sign>0?3:4
   const floor=[],half=w*.5,face=d*.5
   for(const s of [-1,1])for(const a of [-1,1])floor.push(ground(x+s*face,z+a*half))
   floor.push(ground(x,z))
   rows.push({site,coal,sign,i,x,z,w,d,half,face,eave,high,variant,y:max(...floor)+.35,foot:min(...floor)-1.34})
  }
 }
 return rows
}
export function anchorSnow52(id,ground,at,ao,rnd){
 const site=id===2?mine:pass
 // Keep the downstream site stream unchanged when replacing the old
 // house() calls. Four bays, two levels, no rear pane at the front door.
 for(const {x,z,sign,w,d,face,half,y,foot,eave,high,coal,variant} of snowPlots52(site,ground)){
  for(let k=0;k<(coal?14:15);k++)rnd()
  at(x,z,-sign*Math.PI/2,()=>ao(0,0,w*.98,d*1.02))
  const A=site.x+x,B=site.z+z
  parcel(A,B,d+.29,w+.29,foot,y+eave+.312)
  for(const [k,t] of [[1,.36],[.66,.71],[.33,1]]){
   parcel(A,B,(d+1.423)*k,w+1.648,y+eave-.224,y+eave+(high-eave)*t+.613)
  }
  const u=(sign>0?.311:-.307)*w
  parcel(A+.233*d*sign,B+sign*u,1.229,1.238,y+eave-.39,y+high+1.509)
  if(coal){
   const [mid,riseWidth,rise]=monitorBays52[variant]
   parcel(A,B+sign*mid,2.86,2*(riseWidth+.374),y+high-1.569,y+high+.944*rise+.117)
  }else{
   parcel(A-sign*(face+1.475),B,3.141,w+.65,y+3.212,y+4.316)
   for(const j of porchBays52){
    const v=sign*j*(half-.456)/2
    parcel(A-sign*(face+2.547),B+v,.317,.327,foot,y+3.536)
   }
   parcel(A-sign*(face-.326),B,3.863,5.737,y+5.86,y+high+.791)
   for(const k of [-1,1])parcel(A-sign*(face+.735),B+sign*k*5.516,1.43,3.51,foot,y+1.63)
  }
 }
}
