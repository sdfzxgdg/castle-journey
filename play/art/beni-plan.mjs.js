// One survey for irrigation, the plank deck, paths and every row of plants.
// All distances are local metres from the survey landing on the plateau.
const {cos,sin,abs,min,max,floor}=Math
export const X=2980,Z=5660,H=95
export function soft(a,b,x){const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const verge=z=>3.54+2.21*soft(-29,-20,z)+13.4*soft(24.763,7.863,abs(z))+.69*sin(.208*z)
export const channel=(s,z)=>s*(verge(z)+.393*sin(z*.432+s*.72)+.51*cos(.17*z+s*.84))
export const furrow=(s,z)=>s*(33.51+2.364*sin(z*.22+s)+1.36*cos(.281*z)-soft(-18,-28,z)*9.33)
export const crossings=[-17.84,0,16.51,26.1],half=1.382
export function overWater(s,z){
 for(const v of crossings)if(abs(z-v)<half)return v
 return null
}
// Crest and bridge never count as elevated piloting surfaces. The deck
// extends beyond both lips, so a walking shoe has a continuous support.
// Plank ends settle into the packed approach. The two sloping abutments
// are the same geometry the walker samples on either side of a crossing.
export function toe(m){
 return .159*soft(2.47,1.56,m)
}
export function onFlume(x,z,ground){
 const u=x-X,v=z-Z
 if(abs(u)<1.41||abs(u)>24||v< -26.46||v>31.81)return null
 const s=u<0?-1:1,m=abs(u-channel(s,v))
 const base=m>=1.071?.066*soft(1.194,1.071,m):m>=.706?.113-.047*(m-.706)/.365:.026
 if(m<2.47){
  for(const b of crossings){
   const edge=abs(v-b)
   if(edge>=half+.424)continue
   // A board edge over channel water still leaves a shallow toe ledge
   // at the last sleeper. Outside the water, taper the earthwork.
   const rise=toe(m)*soft(half+.424,half,edge)
   return ground(x,z)+max(base,rise)
  }
 }
 if(base>0)return ground(x,z)+base
 return null
}
// A row goes through left bank, right bank and a slight camber. End
// points are staggered; none of the distant plots are axis-aligned grids.
export const plots=[
 // long western plots below the farmhouse
 [[-95,2,-72,2],[-91,0,-66,1],[-87,-2,-61,1],[-86,-1,-56,1],[-83,-1,-48,1]],
 [[-103,28,-69,25],[-109,44,-62,37],[-116,54,-57,52],[-101,63,-55,61],[-82,69,-52,66]],
 [[-129,18,-102,10],[-125,24,-100,17],[-124,30,-107,25],[-124,38,-111,34]],
 [[-46,30,-11,32],[-50,42,-19,40],[-45,50,-25,51],[-40,56,-23,54]],
 [[-55,59,-14,58],[-57,63,-13,65],[-55,70,-14,75],[-44,74,-15,78]],
 [[-149,43,-120,44],[-152,56,-121,51],[-158,70,-110,66],[-150,76,-114,74]],
 [[-108,75,-73,76],[-114,86,-75,85],[-115,97,-76,93],[-112,103,-82,96]],
 // Outflow below the woods
 [[-78,-46,-45,-35],[-67,-40,-46,-32],[-61,-39,-48,-26]],
 [[-52,-85,-33,-93],[-51,-71,-31,-76],[-50,-57,-29,-61],[-43,-48,-32,-46]],
 [[32,-101,64,-95],[29,-91,57,-88],[27,-81,50,-80],[26,-76,48,-75]],
 [[33,-65,68,-65],[33,-53,65,-58],[32,-44,60,-46],[30,-40,55,-41]],
 [[39,-33,63,-34],[40,-26,64,-28],[39,-16,62,-17],[37,-9,59,-10]],
 [[64,-22,72,-21],[64,-7,79,-1],[61,5,78,7],[60,15,76,18],[58,18,66,19]],
 [[11,32,38,27],[13,43,45,38],[14,53,41,53],[14,58,36,57]],
 [[-6,45,7,47],[-8,54,10,55],[-7,66,11,67],[-2,71,10,73]],
 [[40,61,69,55],[38,66,67,65],[34,79,63,78],[30,82,53,84]],
 [[15,65,33,62],[18,77,30,78],[19,91,25,90]]
]
// The central banks are fitted to the channel, leaving a clear 3.4 m
// crossing and the drying shed's hard shoulder.
for(const s of [-1,1])for(const [start,end] of [[-26,-1.94],[1.94,27.6]]){
 const strip=[]
 for(let i=0;i<=21;i++){
  const z=start+(end-start)*i/21
  strip.push([channel(s,z)+s*1.456,z,furrow(s,z),z])
 }
 plots.push(strip)
}
export const core=plots.length-4
export function plot(q,t,f){
 const k=min(q.length-1.000001,max(0,t)*(q.length-1)),j=k|0,n=k-j
 const v=i=>q[j][i]+(q[j+1][i]-q[j][i])*n
 const u=sin(f*3.14159265)
 return [v(0)*(1-f)+v(2)*f+.71*u*sin(t*4.6+v(3)*.018),v(1)*(1-f)+v(3)*f+u*(.48*sin(t*5.68+v(0)*.091)-.15)]
}
export const farmsteads=[
 // x,z; width, depth, ridge rise, angle of facade, roof, secondary level
 [44.92,8.88,16.4,10.83,3.81,-1.64,0x526364,0],
 [-58.41,-17.61,20.22,11.54,5.86,.268,0x4c4c45,1],
 [-79.02,12.89,10.63,8.84,3.79,1.41,0x884634,0],
 [49.66,43.98,12.82,9.37,4.837,-1.926,0x80603c,0],
 [65.12,29.222,9.34,6.813,2.74,-2.21,0x70382c,0],
 [-32.34,-32.94,8.23,5.63,2.52,1.1,0x545757,0]
]
export const paths=[
 [2.96,[[-159,92],[-133,75],[-118,63],[-94,72],[-57,73],[-31,63],[-13,51],[4,35],[.9,25],[0,10],[0,-18],[.24,-29],[0,-36]]],
 [2.17,[[-28,-20],[-37,-13],[-43,-6],[-66,-4],[-72,3],[-70,22],[-57,26],[-42,27],[-21,26.1],[1,26.1],[23,26],[36,23],[38,7],[36,-16],[35,-31],[50,-40],[73,-54],[92,-72]]],
 [2.24,[[-109,1],[-89,1],[-69,.2],[-56,-.8],[-38,0],[-19,0],[4,0],[21,.1],[29,-1],[37,.8]]],
 [1.48,[[-61,-10],[-60,-6],[-55,-4],[-53,5],[-48,20],[-50,39],[-53,55],[-70,72]]],
 [1.93,[[37,21],[47,26],[60,21],[67,25],[73,45],[82,47],[93,31],[102,0],[112,-33],[138,-49]]],
 [1.4,[[32,16],[37,30],[43,36],[50,35],[58,32],[63,28]]],
 [1.45,[[5,26],[7,15],[16,15],[23,16.51],[35,16.51]]],
 [1.315,[[24.54,.2],[24.9,-3],[24.19,-8],[23.357,-13.92],[21,-16],[9,-18],[.39,-17.67],[-17,-17.84],[-30,-17.1]]]
]
export function between(row,t){
 const k=max(0,min(row.length-1.000001,t*(row.length-1))),j=floor(k),f=k-j
 return row[j].map((b,i)=>{
  const a=row[max(0,j-1)][i],c=row[j+1][i],d=row[min(row.length-1,j+2)][i]
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
 })
}
export function flatFarm(x,z){
 return abs(x-X)<158&&abs(z-Z)<106
}

