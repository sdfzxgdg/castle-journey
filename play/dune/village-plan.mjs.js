// One plan for windmill seats, old silos, terraces and the paths in
// between. Units are metres. Origin is the public castle landing.
import {bend,rill,streamY} from './mill-river.mjs.js'
export const X=5480,Z=1550
export const lowerMills=[[55,-13,1.84],[-96,0,2.55],[-67,-82,1.56],[128,-9,2.31],[193,-52,2.2]]
export const highMills=[[-266,-291,36],[-195,-272,49],[-108,-207,32],
 [-65,-146,27],[127,-96,36],[192,-143,31],[255,-238,35],[330,-287,36]]
// Neighbours share a windbreak wall. Their drying porches face the court.
export const compounds=[
 // X Z width depth angle storeys roof variant
 [-91,49,15,11,-.43,2,0],[-67,39,12,11,-.22,1,1],[-43,42,17,9,-.18,2,2],
 [-17,35,12,8,.29,1,3],[15,40,16,10,-.18,2,0],
 [-90,78,13,9,2.68,1,2],[-59,80,20,11,3.28,1,3],[-30,74,16,12,3.04,2,1],
 [5,82,14,11,3.13,1,2],[32,70,12,14,-1.83,2,1],
 [62,49,19,12,-1.27,1,3],[75,22,17,11,-1.9,2,0],
 [104,41,16,11,.24,1,1],[132,61,17,10,-.37,2,3],
 [-136,-42,18,12,-.14,1,1],[-91,-46,13,10,-.51,2,3],
 [-144,25,21,11,1.21,1,0],[-153,52,13,10,1.47,2,1],
 [-108,-127,14,10,1.05,2,3],[-132,-112,15,10,.83,1,0],
 [-141,-151,12,8,.605,1,1],[-117,-175,15,11,-.12,1,1],
 [148,-138,14,11,-.96,2,3],[118,-229,16,9,.11,1,0],
 [54,-138,11,7,.16,1,1],[115,-197,13,9,-1.31,1,2],
 [219,-87,16,10,-.94,1,1],[245,-69,15,12,.09,2,3]
]
// Traditional round granaries on the windward hills. Coupled to
// courtyards and farm roads instead of a spiral of identical cones.
export const bins=[
 [-113,64,7.3,9],[-128,61,5.3,6],[-14,89,5.8,7.1],[81,53,6.7,8.1],
 [-125,-15,7.1,9.8],[-152,-17,8.3,11.7],[-109,-59,5.4,8.2],
 [-146,-91,7.8,8],[-160,-102,6.8,10.1],[-175,-93,4.6,5.8],
 [-167,-143,8.68,9.4],[-176,-160,8.25,10],[-190,-151,5.9,11],
 [91,-161,6.1,10.1],[111,-179,6.3,8.4],[227,-59,6.6,8.4],
 [-211,-246,8.83,9],[-191,-224,6.24,13]
]
export const wheatLots=[[-43,0,27,18],[-65,-31,20,16],[2,-64,21,14],[54,-44,25,19],[75,-72,16,14],
 [38,20,23,14],[58,86,18,17],[58,111,26,15],[-60,-56,13,11],
 [27,-127,28,22],[14,-186,20,15],[-55,-193,25,17],[-30,-258,26,19],
 [-90,-278,18,15],[-30,-326,21,17],[52,-334,13,12],[70,-342,15,13]]
export const inField=(x,z,r=0)=>wheatLots.some(([a,b,w,d])=>abs(x-a)<w*.5+r&&abs(z-b)<d*.5+r)
const {abs,hypot,sin,cos,min,max,round,floor}=Math
const fade=v=>(v=min(1,max(0,v)),v*v*(3-2*v))
export const pilgrim=d=>bend(d)+rill(d)+7+2*sin(.057*d)+fade((d-65)/38)*3.5+fade((d-307)/44)*(8.65+7.1*fade((d-381)/23)*fade((460-d)/25))
export function inFlight(x,z,r=0){
 const d=min(99,max(35,-z))
 return hypot(x-26,z+d)<r+11.3
}
export function reserved(x,z,r=0){
 return hypot(x,z)<r+24||hypot(x+39,z+28)<r+9||
  x>-43-r&&x<-32+r&&z<-27+r&&z>-65-r||
  x>=11-r&&x<46+r&&z>=-32-r&&z<=9+r||
  z<-48&&abs(x-bend(-z))<r+rill(-z)+1||
  z<-39&&z>=-535&&abs(x-pilgrim(-z))<r+4||inFlight(x,z,r)
}
export function onPlot(x,z,r=0){
 return lowerMills.some(([u,v,s])=>hypot(x-u,z-v)<7.09*s+r)||
 highMills.some(([u,v])=>hypot(x-u,z-v)<13.8+r)||
 bins.some(([u,v,s])=>hypot(x-u,z-v)<s+1.8+r)||
 compounds.some(([u,v,w,d,a])=>abs((x-u)*cos(a)-(z-v)*sin(a))<w/2+1.91+r&&abs((x-u)*sin(a)+(z-v)*cos(a))<d/2+2.84+r)
}
// Flatten the entire footing before putting a shaft or wall on a slope.
// Blend into the existing shoulder, protecting the actual river cross-section.
export function millSeats(field){
 const index=(x,z)=>round((X+x)/8)+1401*round((Z+z)/8)
 function seat(x,z,w,d,angle,stiff){
  const y=field[index(x,z)]*.1,limit=hypot(w,d)+24
  const c=cos(angle),s=sin(angle)
  for(let j=floor((Z+z-limit)/8);8*j<Z+z+limit;j++)for(let i=floor((X+x-limit)/8);8*i<X+x+limit;i++){
   const u=i*8-X,v=j*8-Z,a=u-x,b=v-z
   const m=max(abs(a*c-b*s)-w,abs(a*s+b*c)-d)
   if(m>=14||hypot(u,v)<25||v<-42&&abs(u-bend(-v))<rill(-v)+12||u>=8&&u<51&&v>=-38&&v<=9)continue
   const t=stiff*fade((14-m)/12),k=i+j*1401
   field[k]=round(field[k]*(1-t)+y*10*t)
  }
 }
 for(const [x,z,w,d,a] of compounds)seat(x,z,w*.5,d*.5,a,.89)
 for(const [x,z,r] of bins)seat(x,z,r*.88,r*.88,0,.89)
 for(const [x,z] of highMills)seat(x,z,12.3,12.3,.1,1)
 for(const [x,z,k] of lowerMills)seat(x,z,k*6.5,k*6.5,.1,1)
 // Project the remaining shared corner vertices together. Two buildings
 // either side of a narrow lane can share a triangle. Updating one pad
 // in isolation would raise the opposite porch by several metres.
 const pads=[]
 const pin=(x,z,w,d,a,circle)=>{
  const keys=[],C=cos(a),S=sin(a),r=hypot(w,d)+12
  for(let j=floor((Z+z-r)/8);8*j<Z+z+r;j++)for(let i=floor((X+x-r)/8);8*i<X+x+r;i++){
   const u=i*8-X,v=j*8-Z,l=u-x,t=v-z
   if(hypot(u,v)<25||v<-42&&abs(u-bend(-v))<rill(-v)+7||u>=8&&u<51&&v>=-38&&v<=9)continue
   const q=circle?hypot(l,t)-w:max(abs(C*l-S*t)-w,abs(S*l+C*t)-d)
   if(q<8.9)keys.push([i+j*1401,min(1,(8.9-q)*.49)])
  }
  if(keys.length>1)pads.push(keys)
 }
 for(const [x,z,w,d,a] of compounds)pin(x,z,w/2,d/2,a,false)
 for(const [x,z,r] of bins)pin(x,z,r,r,0,true)
 for(const [x,z] of highMills)pin(x,z,11.6,11.6,0,true)
 for(const [x,z,k] of lowerMills)pin(x,z,k*6.44,k*6.44,0,true)
 for(let i=0;i<9;i++)for(const keys of pads){
  let total=0,n=0
  for(const [k,w]of keys){total+=w*field[k];n+=w}
  for(const [k,w]of keys)field[k]+=round(w*.817*(total/n-field[k]))
 }
}

// Cut a dry towpath on the outside of the alluvial bend. A plain
// band of colour over the bank would leave an 80% crossfall underfoot.
// Solve a 3.4 m walking lane on the same two grid triangles as height().
// Never move a vertex at the water's edge, or under the mill buildings.
export function cutTowpath(field){
 const influence=new Map(),lane=[]
 function vertex(i,j){
  const n=i+1401*j
  let q=influence.get(n)
  if(q)return q
  const x=i*8-X,d=Z-j*8,y=.1*field[n],rise=streamY(Z-d)
  const off=x-bend(d),tip=off-rill(d)
  const strength=fade((tip+1)*.163)*fade((d-68)*.037)*fade((551-d)*.05)
  const weight=onPlot(x,-d,6)||y<rise+.8?0:strength
  q={n,x,d,y,orig:y,base:rise+.94,weight}
  influence.set(n,q);return q
 }
 function sample(x,d){
  const a=(X+x)/8,b=(Z-d)/8,i=floor(a),j=floor(b),u=a-i,v=b-j
  return u+v<=1?[[vertex(i,j),1-u-v],[vertex(i+1,j),u],[vertex(i,j+1),v]]:
    [[vertex(i+1,j+1),u+v-1],[vertex(i+1,j),1-v],[vertex(i,j+1),1-u]]
 }
 const crown=d=>streamY(Z-d)+3.37+2.11*fade((d-302)/55)+.72*sin(d*.044)-1.84*fade((d-457)/84)
 // Over two adjoining triangles a curved lane must accommodate a
 // carriage. Fit the same mean grade on each side at the same station.
 for(let d=74;d<=539;d+=2){
  const a=pilgrim(d),s=(pilgrim(d+1)-pilgrim(d-1))*.5,dx=1/hypot(1,s)
  const h=(crown(d-16)+2*crown(d-8)+2*crown(d)+2*crown(d+8)+crown(d+16))*.125
  for(const t of [-2.37,2.37,0]){
   const weights=sample(a+t*dx,d-t*s*dx)
   const sum=weights.reduce((n,[q,u])=>n+u*u*q.weight,0)
   if(sum>.012)lane.push({weights,h,inv:1/(sum+.059)})
  }
 }
 for(let n=0;n<17;n++){
  for(let i=0;i<lane.length;i++){
   const {weights,h,inv}=lane[n%2?lane.length-1-i:i]
   let e=h
   for(const [q,w]of weights)e-=q.y*w
   for(const [q,w]of weights)if(q.weight>0)
    q.y=max(q.base,q.orig-6.9,min(q.orig+5.9,q.y+.427*e*w*q.weight*inv))
  }
 }
 for(const {n,y,weight}of influence.values())if(weight>0)field[n]=round(y*10)
}
