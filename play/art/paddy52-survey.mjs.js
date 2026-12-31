// Control points for farm plots in metres. The main service strip, both
// sluices, the footbridge spans and the worker's western path stay fixed.
// No renderer or atlas import — terrain support can use the same sections.
const {abs,min,max,sin,cos}=Math
const W=[
 [ 8.5,-31,31.5,-31,56.1,-30.5,69.6,-28.7],
 [ 8.5, -9,30.3,-9.9,54.9,-13.3,75.9,-11.4],
 [ 8.5, 13,34.6,12.2,51.3, 8.1,76.2,10.4],
 [ 8.5, 35,33.9,31.7,54.7,33.1,72.2,28.2]
]
const E=[
 [8.5,-31,32.8,-28.6,53.2,-31.7,75.1,-32.3],
 [8.5, -9,35.4,-6.6,55.7,-7.4,74.5,-12.7],
 [8.5, 13,30.9,14.9,55.6,16.2,70.1,10.4],
 [8.5, 35,30.7,34.2,51.6,31.3,64.4,29.1]
]
const clamp=t=>max(0,min(1,t))
const smooth=t=>{const q=clamp(t);return q*q*(3-2*q)}
// The irrigation follows the turn-out on either side of the landing.
// The western field bends around its older shoulder a little sooner.
// Offsets are zero under the four existing timber bridges and weirs.
export function turnOut52(side,z){
 if(z<=-15.9||z>=12.34)return 0
 const west=side<0
 const s=smooth((z+(west?15.9:13.65))/(west?10.8:9.31))
 const e=smooth(((west?11.62:12.34)-z)/(west?7.83:7.46))
 return (west?3.83:3.46)*s*e
}
export function field52(x,z){
 const s=x<0?-1:1,a=x<0?W:E
 const u=(abs(x)-8.5)/23,v=(z+31)/22
 const i=min(2,max(0,u|0)),j=min(2,max(0,v|0)),p=u-i,q=v-j
 const A=a[j],B=a[j+1]
 const f=k=>(1-q)*(A[k]*(1-p)+A[k+2]*p)+q*(B[k]*(1-p)+B[k+2]*p)
 const X=f(i*2),Z=f(i*2+1)
 // A monotone shear dies away before the first old tree, keeping the
 // outer farm lots, natural levees and working paths unchanged.
 return [s*(X+turnOut52(s,Z)*smooth((30.6-X)/21.4)),Z]
}
// Old camphor windbreak trees predate the present flooded plots. Form
// dry islands at their measured roots, with the nearest rice rows fanning
// around their toes. Each displacement is radial and strictly monotone.
export const paddyRoots52=[[-51,-18,2.22,1.94],[-53,-27,2.04,2.31],[40,-23,2.53,1.86]]
export function plantAround52(u,v){
 if(v< -33||v> -12||(u> -43&&u<33))return [u,v]
 for(const [x,z,w,d] of paddyRoots52){
  const a=(u-x)/w,b=(v-z)/d,len=a*a+b*b
  if(len>=3.61)continue
  if(len<.000001)return [u+w,v]
  const q=Math.sqrt(1-.716/3.61+.716/len)
  return [x+(u-x)*q,z+(v-z)*q]
 }
 return [u,v]
}
export const gateZ52=-19.42,canal52=6.399,bridges52=[-23.04,14]
export const bridgeDistance=z=>min(abs(z-bridges52[0]),abs(z-bridges52[1]))
// Positive dr points away from the road. The shared lip reaches under
// the wooden bridge end. The earthen spillway stays open at the feeder.
export function ditch52(s,dr,z){
 const near=bridgeDistance(z),bridge=smooth((1.59-near)/.53)
 const sill=smooth((1.17-abs(z-gateZ52))/.74)
 const phase=s*3.12+dr*1.45
 const r=.117*sin(1.14*z+phase)+.056*cos(.51*z)+.028*sin(4.17*z+dr*2)
 const a=.817+r*(1-max(bridge,sill))
 const height=.216+.038*cos(z*2.18+phase)+.034*sin(.7*z+phase)
 const rail=height+(.156-height)*bridge
 const dy=dr>0?rail*(1-.982*smooth((.45-abs(z-gateZ52))/.153)):rail
 return {a,h:dy,bridge,sill}
}
// Use the same measured sections for the triangles and the walk surface.
// Coordinates inside a section are unsigned distances from the road centre.
// Generate only the banks actually requested in a terrain-only simulation.
const sections=new Map(),rows=196,start=-30.71,interval=59.82/rows
export function channelRows52(s,dr){
 const id=2*s+dr
 if(sections.has(id))return sections.get(id)
 const list=[]
 for(let j=0;j<=rows;j++){
  const z=start+j*interval,{h,a,bridge}=ditch52(s,dr,z)
  const channel=canal52+turnOut52(s,z)
  const q=sin(z*.722+dr*1.37)+.51*sin(1.91*z-s)
  const profile=[[-.206,-.02],[-.058,h*.43],[.043,h*.71],[.176,h*.92],[.354,h],
   [.63+.134*q,h*(.52+.14*sin(5.46*z))],[.959+.191*q+.104*sin(3.11*z),-.027]]
  const x=[],y=[]
  for(const [dx,dy] of profile){
   x.push(channel+dr*(a+dx))
   y.push(bridge>.01?min(.151,dy):dy)
  }
  list.push({z,h,a,channel,q,x,y})
 }
 sections.set(id,list)
 return list
}

function bankSurface52(s,dr,u,v){
 const i=(v-start)/interval
 if(i<0||i>rows)return 0
 const j=min(rows-1,Math.floor(i)),t=i-j,w=1-t
 const list=channelRows52(s,dr),a=list[j],b=list[j+1]
 // A band uses indices a[k], b[k], a[k+1]; the second triangle
 // shares the b[k] to a[k+1] diagonal. Intersect that exact facet.
 let x=w*a.x[0]+t*b.x[0],y=w*a.y[0]+t*b.y[0]
 if(dr*(u-x)<0)return 0
 for(let k=1;k<a.x.length;k++){
  const X=w*a.x[k]+t*b.x[k],Y=w*a.y[k]+t*b.y[k]
  if(dr*(u-X)<=0){
   const mid=w*a.x[k]+t*b.x[k-1],H=w*a.y[k]+t*b.y[k-1]
   if(dr*(u-mid)<0)return y+(H-y)*(u-x)/(mid-x)
   if(dr*(u-mid)>0)return H+(Y-H)*(u-mid)/(X-mid)
   return H
  }
  x=X;y=Y
 }
 return 0
}
export function walkPaddy52(x,z){
 const u=abs(x-3640),v=z-4710
 if(u<4.36||u>13.11||v< -30.67||v>29.2)return null
 const d=u-canal52-turnOut52(x-3640,v),span=abs(d),B=bridgeDistance(v)
 // The Blender bridge consists of nine planks, 12.1 cm thick, centred
 // at y=.131. A shallow approach shoulder tucks below each outer plank.
 if(span<1.603&&B<=1.119)return 114.1915
 if(span<.51||d< -2.04||d>2.875)return null
 if(d>0&&abs(v-gateZ52)<.42)return 114.172
 const shoulder=bankSurface52(x<3640?-1:1,d<0?-1:1,u,v)
 const field=d>0?.161*min(smooth((d-1.314)/.524),smooth((2.875-d)/.49)):0
 const landing=.19*min(smooth((1.934-span)/.36),smooth((1.43-B)/.32))
 return 114+max(field,shoulder,landing)
}
