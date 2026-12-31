// The two paths leave the market above the quay, then follow the walls
// of the cellar and the upper side of the eastern row. Dimensions are in
// metres relative to the clock square. Do not regenerate the orchard seed.
const {abs,hypot,min,max,PI,cos,sin,floor,ceil}=Math
export const walks52=[
 [[0,91,2.98],[43.83,97.03,2.44],[45.46,98.36,2.52],[49.58,112.53,2.67],[50.4,114.46,2.81],
  [62.04,114.62,3.49],[86.35,108.17,3.25],[99.5,110.44,3.24],[109,114.2,3.16],[114.65,114.24,2.95],
  [116.63,115.56,3.14],[130.29,132.12,3.9],[151.3,161.6,3.68]],
 [[0,91,2.98],[-63.02,99.63,2.8],[-120.92,110.12,4.11],[-141.94,112.61,2.17],[-143.14,113.94,2.03],
  [-143.44,117.48,1.92],[-145.11,119.88,2.16],[-169.21,143.86,2.41],[-179.93,149.61,3.12],
  [-211.02,162.64,3.48],[-212.76,163.55,3.97]],
 [[37,123,5.56],[55,121,4.13],[62,116,4.4]],
 [[-37,123,4.57],[-57.5,119,4.82],[-64.55,114.11,3.31],[-69,106,3.92]],
 // Crossing out to the sheltered side of the peninsula
 [[145,152.6,3.44],[129.13,158.03,2.61],[110,152.3,2.81],[108.87,140.58,3.12],[120.77,125.13,2.31],[120.03,119.68,2.67]]
]
export function marketLanes52(stamp){
 for(const line of walks52)for(let k=1;k<line.length;k++){
  const [a,b,w]=line[k-1],[x,z,r]=line[k],dx=x-a,dz=z-b,n=ceil(hypot(dx,dz)*1.26)
  for(let j=0;j<=n;j++){
   const f=j/n,u=a+f*dx,v=b+f*dz,s=w+(r-w)*f
   // The blue channel represents signed lane centre weighting. Keep
   // it distinct from the red mortar so orchard soil remains visible.
   stamp(u,v,s*1.21,s*1.21,0,249)
   stamp(u,v,s,s,2,255)
  }
 }
}
const districts={
 // North copper roofs, lime masonry and smoke vents, west workhouses,
 // east pale stone loggias, and the occasional painted wharf-front.
 bell:[[0xf1dfbb,0xe4bf90,0xdbac78,0xe9c9a9,0xb45f47,0xe7b67c],[0x7d3c2c,0x934834,0x6b3830,0x913f2b,0x51575b]],
 west:[[0xaf6947,0xe7c58c,0xc9895f,0xd69e73,0xe9cc99,0xa65439],[0x9d4631,0xb15535,0x893d28,0xb76340,0x734031]],
 cape:[[0xf7e1bb,0xe8cf9e,0xe4b882,0xc97c59,0xffe0ac,0xecdabd],[0xac4a29,0x94382a,0xb35933,0xd17544,0x843f2f]],
 east:[[0xf0dcbb,0xefce91,0xe9c7a1,0xd79069,0xd3c7a5,0xe1bca1],[0x96482d,0xb35630,0x525866,0x79382e,0x8c3d2c]],
 uphill:[[0xd2a272,0xc7845b,0xe0ccad,0xf1ce94,0xca8f6c,0xe6be80],[0x9e4d2d,0xac593e,0x934938,0x633b32,0x9c4231]],
 trade:[[0xefca8e,0xf6ddb8,0xe1ae6c,0xb96348,0xe6c297,0xe2c99d],[0x9a3d29,0xb04a28,0x773729,0xb65734,0xbb693d]]
}
export function register52(plots,ground){
 for(const p of plots){
  const {x,z,t,f,r,old,quay,mews}=p
  const zone=old||abs(x)<74&&z>-115?'trade':z>73?'cape':
    z<-254||hypot(x,z+74)>370?'uphill':x<-73?'west':x>73?'east':'bell'
  const [walls,roofs]=districts[zone]
  // The little houses between the baked facades turn towards the carriage
  // lane, but their original footprint (and navigation) stays unchanged.
  if(old&&abs(x)<26&&z>0){
   const d=p.d;p.d=p.w;p.w=d;p.angle+=PI/2;p.side=Math.sign(x)
  }
  let form='ridge'
  if(old){
   if(quay){
    // The eastern row is backed by a steep bank. The low entrance
    // belongs on the road, not half a floor below the hill at the rear.
    p.side=x===94||x===78||x===112?-1:1
    if(x===112||x===130||x===-132)form='gable'
    if(x===94||x===-133||x===123)form='hip'
    if(x===116||x===-147)form='loft'
    if(x===94||x===130||x===-147)p.n=3
    if(x===-126||x===-124||x===112)p.n=2
   }else{
    if(abs(x)<26)form=z<60||x>0?'gable':'loft'
    else if(t<.32)form='gable'
    else form=f<.5?'loft':'hip'
   }
   const c=cos(p.angle),s=sin(p.angle),v=p.side*(p.d/2+.157)
   const low=ground(x-v*s,z+v*c)
   const mid=ground(x,z)
   // First-floor cornice clears all three entrance heads. Individual
   // thresholds still meet the grade, even at a steep corner.
   let high=low
   for(const i of [-.32,.32])high=max(high,ground(x-v*s+p.w*i*c,z+v*c+p.w*i*s))
   p.level=max(min(mid+.14,low+.31),high-.423)
  }else{
   const belt=zone==='uphill'||zone==='cape'
   if(belt&&p.n>=4&&f<.627)p.n--
   if(zone==='uphill'&&p.n>=3&&r<.395)p.n--
   if(!mews&&p.n>1&&p.w<16&&(zone==='west'?f<.22:zone==='cape'?t<.32:r>.847))form='gable'
   else if(zone==='east'&&t<.34&&p.n>=3)form='hip'
  }
  p.quarter={zone,form,wall:walls[floor(r*walls.length)],roof:roofs[floor(t*roofs.length)]}
 }
}

