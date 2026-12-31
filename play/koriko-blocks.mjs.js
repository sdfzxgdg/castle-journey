import {cargo,counter as stand} from './koriko-cargo.mjs.js'
// Mirror the actual solid portions of studio/quarter.py. The whole gallery is
// traversable in the long direction and through each individual arch.
export function oldMarket(wall,circle){
 // Use the same coordinates as the Blender wharf. The fallback boxes in
 // port.mjs were seeded independently and blocked apparently empty lanes.
 const {x:X,z:Z,y:Y,depth,half,h,box}=stand
 wall(X-.14,Z,1.909,3.363,Y-.21,Y+2.254)
 wall(X,Z,2*half,2*depth,Y+2.218,Y+h+.014)
 for(const s of [-1,1]){
  wall(X,Z+s*(depth+.713),1.405,1.402,Y-.157,Y+box+.077)
  wall(s*27.656,137,31.537,.206,2.01,2.738)
  for(let i=0;i<8;i++)wall(s*(12+4.473*i),137,.278,.278,1.334,2.912)
 }
 for(let x=-54;x<=54;x+=9)wall(x,137.626,.553,.553,1.57,2.251)
 for(const [x,z,crate,y] of cargo){
  if(crate)wall(x,z,1.497,1.361,y-.099,y+1.193)
  else circle(x,z,.508,1.134)
 }
 wall(20.641,-6.74,11.84,8.73,17.44,30.17)
 wall(19.244,22.813,13.964,.588,17.63,18.886)
 for(const x of [12.592,25.897])wall(x,22.813,.713,.748,17.67,19.623)
 wall(17.43,24.728,2.435,1.834,17.72,20.177)
 for(const x of [21.334,26.261])for(const z of [24.352,30.081])wall(x,z,.468,.488,17.6,21.201)
 for(const z of [26.028,28.761])wall(23.967,z,2.859,1.394,17.41,18.757)
 wall(23.847,27.196,5.831,6.839,20.799,21.515)
 wall(-22.39,-7.17,.824,23.429,17.49,22.861)
 wall(-19.752,-7.172,6.497,24.198,22.257,26.16)
 for(let k=0;k<5;k++)wall(-17.077,-18.621+5.721*k,.76,.834,17.51,22.638)
 for(const [x,z] of [[20.1,-16],[26.3,2.2],[-25,7.81],[-25,-16.96]])circle(x,z,.384,6.2)
 for(let j=0;j<3;j++)for(const s of [-1,1])for(const z of [-48,-23,31,58,89])circle((35.1+j*3.07+Math.sin(z*2.42+j)*.51)*s,z,.27,6.3)
}
