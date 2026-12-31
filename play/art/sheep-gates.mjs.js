// The lake path, sheep lane and the route back from the wildlife stop.
// One layout drives both the physical rails and the trampled approaches.
export const runs=[
 [1498,6514.73,1548,6497.73,16,[5,6,13,14],[4,10,15]],
 [1557,6499,1595,6491,12,[2,3,7,8],[3]],
 [1529,6540,1568,6530,13,[6,7,9],[8]],
 [1424,6550,1460,6543,11,[3,4]],
 [1505,6563,1520,6541,8,[2]],
 [1598,6519.7,1619,6513.7,7,[4]],
 [1527.15,6540.17,1506.14,6546.82,8,[3,4,5]],
 [1506.14,6546.82,1474.82,6552.42,11,[4,5]],
 [1494.25,6514.11,1471.7,6506.46,8,[2,3,4,7]]
]
const {sin,hypot,min,max}=Math
const openings=[]
for(const [x,z,u,v,n,breaks] of runs){
 const dx=u-x,dz=v-z,d=hypot(dx,dz),c=dx/d,s=dz/d
 for(const i of breaks){
  const center=(i-.5)/n
  openings.push([x+dx*center,z+dz*center,c,s,.5*d/n,.48*sin(4.4*center)])
 }
}
// Keep spring foliage and flowers at boot height where the ground is
// walked bare. Let the crowns regain their full height past the posts.
// This only affects undergrowth. Leave the seeded trees and physics alone.
export function gateGrowth(x,z,size){
 if(x<1417||x>1627||z<6484||z>6570)return size
 let room=5
 for(const [u,v,c,s,extent,bow] of openings){
  const a=x-u,b=z-v
  const along=max(0,Math.abs(a*c+b*s)-extent)
  const across=max(0,Math.abs(b*c-a*s-bow)-2.5)
  room=min(room,hypot(along,across))
 }
 const edge=min(1,room/(.51+size))
 return min(size,.225+size*edge*edge*(3-2*edge))
}
