// Canopy gaps shared by the atmospheric shafts and the surface beneath.
// The sun moves relative to these openings, including in accelerated time.
// x, z and height above 176 m, radius and density.
export const openings=[
 [5948.3,2578.1,16.6,2.08,.79],[5949.72,2577.1,16.4,.45,.61],
 [5948.19,2575.4,16.5,.79,.35],[5946.62,2579.3,17.14,.91,.50],
 [5960.43,2582.54,17.7,2.64,.58],[5963.27,2581.64,17.7,.66,.61],
 [5971.6,2580.83,17.4,1.68,.75],[5973.45,2580.49,17.4,.54,.73],
 [5957.04,2556.47,18.4,3.45,.68],[5959.76,2555.53,18.4,1.39,.65],
 [5945.22,2569.56,19.,1.6,.62],[5940.87,2572.44,19.,2.19,.56],
 [5967.18,2587.04,17.4,.92,.25]
]
const f=n=>n.toFixed(3)
// Only the largest gaps contribute to the near-water pattern. Distances
// are evaluated against the physical surface, never in screen coordinates.
export const flecks=([0,4,6,8,11,12].map(i=>{
 const [x,z,y,r,d]=openings[i]
 return `{ vec2 patch52=p.xz-vec2(${f(x)},${f(z)})+slope52*${f(y)};
   beams52+=${f(d)}*(1.-smoothstep(${f(.21*r*r)},${f(3.39*r*r)},dot(patch52,patch52))); }`
}).join('\n'))
