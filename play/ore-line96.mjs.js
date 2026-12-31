// Horizontal ore railway. Metres relative to the mine survey, +Z south.
// The fixed station tangents include the tail wagon and the buffer stops.
// Each cubic ends tangent to the next. The long S follows the valley floor
// between the exposed western cut and the high shoulder on the east.
const {hypot,atan2}=Math
const segments=[
 [[22.17,72],[20.17,72],[18,72],[16,72]],
 [[16,72],[5.8,72],[-2,80],[-2,91]],
 [[-2,91],[-2,111],[7,116],[7,134]],
 [[7,134],[7,165],[-25,205],[-55,205]],
 [[-55,205],[-72,205],[-85,194],[-85,178]],
 [[-85,178],[-85,151],[-49,150],[-38,130]],
 [[-38,130],[-31.4,118],[-30,107],[-30,92]],
 [[-30,92],[-30,81],[-39,72],[-50,72]],
 [[-50,72],[-53,72],[-56,72],[-59.04,72]]
]
function point(i,t){
 const [a,b,c,d]=segments[i],s=1-t
 const f=k=>s*s*s*a[k]+3*s*t*(s*b[k]+t*c[k])+t*t*t*d[k]
 const g=k=>s*s*(b[k]-a[k])+2*s*t*(c[k]-b[k])+t*t*(d[k]-c[k])
 return {x:f(0),z:f(1),a:atan2(g(0),g(1))}
}
const steps=96,distance=[0]
let prev=point(0,0),length=0
for(let i=0;i<segments.length;i++)for(let j=1;j<=steps;j++){
 const p=point(i,j/steps)
 length+=hypot(p.x-prev.x,p.z-prev.z)
 distance.push(length)
 prev=p
}
export const oreLength=length
export function orePoint(m){
 if(m<=0)return {x:22.17-m,z:72,a:-Math.PI/2}
 if(m>=length)return {x:-59.04-(m-length),z:72,a:-Math.PI/2}
 let a=0,b=distance.length-1
 while(a+1<b){
  const mid=(a+b)>>1
  if(distance[mid]<=m)a=mid
  else b=mid
 }
 const i=Math.floor(a/steps)
 const p=point(i,(a%steps+(m-distance[a])/(distance[b]-distance[a]))/steps)
 // Unwrap the northwest quadrant for both cab and exterior cameras.
 if(p.a>Math.PI/2)p.a-=2*Math.PI
 return p
}

// Beyond the west adit we share the original gauge and train. Coordinates
// of the new survey are absolute. Retain the original east-west chainage
// and both stop tangents, including the entire trailing hopper.
const extension=[
 [[3130.96,2492],[3117,2492],[3101,2492],[3090,2492]],
 [[3090,2492],[3080,2492],[3072,2500],[3072,2510]],
 [[3072,2510],[3072,2529],[3076,2545],[3067,2564]],
 [[3067,2564],[3058,2583],[3030,2630],[2998,2630]],
 [[2998,2630],[2993,2630],[2989,2630],[2984,2630]],
 [[2984,2630],[2947,2630],[2926,2633],[2874,2633]],
 [[2874,2633],[2866,2633],[2859,2633],[2851,2633]]
]
const chain=[0],top=380.281
let sum=0,last=extension[0][0]
function extensionPoint(i,t){
 const [a,b,c,d]=extension[i],s=1-t
 const f=k=>s*s*s*a[k]+3*s*t*(s*b[k]+t*c[k])+t*t*t*d[k]
 return [f(0),f(1)]
}
for(let i=0;i<extension.length;i++)for(let j=1;j<=steps;j++){
 const p=extensionPoint(i,j/steps)
 sum+=hypot(p[0]-last[0],p[1]-last[1]);chain.push(sum);last=p
}
const summit=chain[5*steps]
export const oreStops=[0,oreLength,oreLength+summit,oreLength+sum]
// Constant grade with parabolic run-ins. The last car and both stair
// treads are level while passengers board. A rack serves the western grade.
function climb(d,length,ramp,h){
 const u=Math.max(0,Math.min(length,d))
 return h*(u<ramp?u*u/(2*ramp):u>length-ramp?length-ramp-(length-u)**2/(2*ramp):u-ramp*.5)/(length-ramp)
}
function altitude(d){
 return top+climb(d-37,summit-48,25,391-top)+climb(d-summit-10,sum-summit-21,17,-29)
}
export function oreTrack(m){
 if(m<=oreLength){
  const p=orePoint(m)
  return {x:3190+p.x,y:top,z:2420+p.z,a:p.a,pitch:0}
 }
 const d=m-oreLength
 if(d>=sum)return {x:2851-(d-sum),z:2633,y:362,a:-Math.PI/2,pitch:0}
 let l=0,r=chain.length-1
 while(l+1<r){
  const k=(l+r)>>1
  if(chain[k]<=d)l=k;else r=k
 }
 const i=Math.floor(l/steps),t=(l%steps+(d-chain[l])/(chain[r]-chain[l]))/steps
 const [x,z]=extensionPoint(i,t),[x0,z0]=extensionPoint(i,t-.0001),[x1,z1]=extensionPoint(i,t+.0001)
 return {x,z,y:altitude(d),a:atan2(x1-x0,z1-z0),pitch:-atan2(altitude(d+.2)-altitude(d-.2),.4)}
}
// The old shaft ended in solid rock. Cut only the grid triangles touching
// the new throat. The same modified array feeds terrain, feet and piers.
// Two weathered shoulders flanking the western cut. Heights are the
// shared 8 m survey (metres), outside tracks, footings and walks. The
// north notch reveals the rooftops. The lee ridge breaks into two spurs.
const shoulders130=[
 [2856,2680,[[370,373,368,365,367,363,360],
             [374,384,379,374,382,372,369],
             [371,385,394,389,399,381,371],
             [368,381,397,391,406,384,362],
             [363,376,402,393,390,370,356],
             [355,364,377,396,373,358,355]]],
 [2888,2600,[[415,414,411,421,442,470,457,437,421],
             [394,397,396,406,413,409,404,398,397],
             [375,378,380,383,381,382,384,383,385]]]
]
export function openOreCut(field){
 for(const [x,z,rows] of shoulders130)
  rows.forEach((row,j)=>row.forEach((y,i)=>{field[(z/8+j)*1401+x/8+i]=10*y}))
 for(let m=oreLength+13;m<oreStops[2];m+=.75){
  const p=oreTrack(m)
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
   const i=Math.round(p.x/8)+dx,j=Math.round(p.z/8)+dz,k=i+j*1401
   const range=hypot(i*8-p.x,j*8-p.z)
   if(range<14.8)field[k]=Math.min(field[k],Math.floor((p.y-3.6)*10))
  }
 }
}
