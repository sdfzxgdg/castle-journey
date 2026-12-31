// Collapse cones sit below mapped joints, rather than forming a trim
// around the beach. Each mass is keyed into the measured sandy floor.
// Height and radii are in metres, following the same axis as the parcels.
import {random,cos,sin,min,max,abs} from '../sculpt.mjs.js'
import {parasolPine,trailing,splitSlab} from './cove52-garden.mjs.js'

const fall=[
 // The buttress on the left of the workshop runs down at a shallow
 // angle into a low fan. The opposite one is narrow and nearly vertical.
 [64,4,9.7,8.3,13.9,.27],[58.4,.5,6.1,6.7,9.3,.23],[52.8,-.6,6.2,3.8,5.28,-.19],
 [45.1,1.3,4.7,3.2,2.8,-.48],[37.1,5.9,5.7,4.1,2.1,-.34],
 [71.4,-4.3,5.5,5.8,4.6,.66],[77.3,-8.3,6.7,3.8,2.8,.4],
 [-70.2,3.1,7.3,7.8,14.6,.29],[-75.8,-3.4,5.9,6.3,9.4,.51],[-83.3,-9.2,7.3,3.7,4.92,.69],
 [-63.2,5.6,6.6,4.5,5.63,.68],[-52.3,13.7,8.7,5.2,3.86,.32],[-44.1,15.9,4.6,3.5,1.81,-.13],
 // Detached slabs catch the last daylight below the two undercuts.
 [47,22,8.6,6.9,6.91,.11,1],[42.5,18.2,7.2,5.8,4.63,-.34,1],[38.1,13.8,4.5,3.6,2.28,-.1,1],
 [24.8,27.7,4.9,3.4,4.76,-1.12,1],[20.8,27.4,3.5,4.2,1.97,.63,1],
 [3.7,30.7,8.2,4.72,3.01,-.17,1],[-6.8,32.6,5.7,6.2,6.18,.18,1],
 [-12.9,28.6,4.5,3.5,2.74,.37,1],[-23.4,24.1,5.7,4.7,3.2,.52,1],
 [-42.7,24.5,5.1,6.9,7.2,-.5,1],[-38.2,21.8,4.6,4.1,3.5,-.06,1],
 // The two high-water clefts reach beyond the sand into blue water.
 [-107,-23,8.7,9.3,12.1,.47],[-116,-30,9.7,6.8,7.1,.45],[-126,-39.2,6.7,9.3,8.8,.47],
 [-120,-46,5.3,4.8,4.28,.32],[-115,-51,4.5,5.7,3.04,.13],[-123,-57.7,7.8,4.7,3.7,-.12],
 [-105,-58.1,4.9,3.7,1.97,-.62],[-94,-51.9,3.6,2.9,1.13,-.4],
 [123,-30.8,8.6,8.9,11.8,-1.12],[135,-40.8,11.1,8.1,6.9,-.64],
 [119.5,-37.1,6.5,4.8,5.74,-.81],[115.3,-42.3,6.5,4.27,4.91,-.88],
 [109.8,-50.7,3.6,4.5,2.68,-.88],[120.8,-54,5.2,4.8,4.4,-.9],[104,-55,2.8,2.5,1.49,.12],
 // Small tidal fingers interrupt the western waterline only. The takeoff
 // lane, berth and the straight run from the castle to deep water stay open.
 [-67.2,-36.1,5.3,3.6,1.97,-.61],[-64.3,-38.8,3.1,2.8,1.09,-.52],
 [-42.2,-31.8,3.7,2.9,1.21,.47],[-39.6,-32.3,2.7,2.2,.71,.26]
]
const flake=[[-1,-.11],[-.93,-.68],[-.39,-.89],[-.26,-.74],[.19,-1],[.81,-.78],[.98,-.47],
 [.97,.28],[.61,.74],[.24,.96],[-.47,.81],[-.89,.59]]
const dry=[0xf0d4ad,0xd7c2a0,0xb99c7b,0xb9a886,0xefdbbd,0xe2ccaf]
const damp=[0x817666,0x927767,0xab9882,0x59514a,0x847963,0x6d645c]
const cold=[0x554f52,0x795e54,0x746c5e,0x756e5e,0x4e5256,0x867b69]
const foliage=[0x39432a,0x4e6825,0x818230,0x566533,0x7a893d]
function wedge(o,r,x,z,w,d,h,a,cave){
 const b=o.stone,C=cos(a),S=sin(a),y=o.y(x,z),wet=y<1.17
 const shift=(r()-.5)*.49,lean=.1+.36*r(),dip=(r()-.5)*.61
 const col=cave?cold:wet?damp:dry,k=Math.floor(col.length*r())
 const point=(u,t,v)=>[x+C*u*w-S*v*d,y+t*h,z+S*u*w+C*v*d]
 const cut=.21+.43*r(),shade=cave?.64:.99,top=.86+.18*r()
 const strip=[[],[],[],[],[]]
 for(const [u,v] of flake){
  const l=.84+.22*r(),m=.49+.32*r(),p=u*l,q=v*l
  const H=top+u*shift+v*lean+.107*(r()-.5)
  const [X,Y,Z]=point(u*1.12,-.39,v*1.12)
  strip[0].push([X,min(Y,o.y(X,Z)-.51,y-.48),Z])
  strip[1].push(point(p,H*(cut-.08),q))
  strip[2].push(point(p*.88+dip*.24,H*cut,q*.91+.07))
  strip[3].push(point(p*m+dip*.56,H*.93,v*.74+.09))
  strip[4].push(point(p*m*.88+dip*.66,H,q*.62+.16))
 }
 for(let i=0;i<flake.length;i++){
  const j=(i+1)%flake.length,glow=.82+.31*r()
  const face=col[r()>.76?(i+k)%col.length:k]
  for(let n=0;n<4;n++){
   const A=strip[n],B=strip[n+1],dark=n===0?.57:n===1?.81:n===2?.95:1.09
   b.quad(A[i],B[i],B[j],A[j],face,shade*glow*dark)
  }
 }
 const cap=strip[4],center=b.pt(...point(dip*.57,top+.033,.13),col[k],shade*1.1)
 const ids=cap.map(p=>b.pt(...p,col[k],shade*(.94+.19*r())))
 for(let i=0;i<ids.length;i++)b.idx.push(ids[(i+1)%ids.length],ids[i],center)
 // The lower fracture can stick past a bounding rectangle by a metre
 // on an oblique slab. Follow the actual buried outline at boot height.
 const contact=strip[0].map((p,i)=>{
  const q=strip[1][i],v=min(1,max(.16,(y+min(.26,.21*h)-p[1])/(q[1]-p[1])))
  return [p[0]+(q[0]-p[0])*v,p[2]+(q[2]-p[2])*v]
 })
 const inset=min(.49,d*.13,w*.14)
 for(let i=0;i<contact.length;i++){
  const [u,v]=contact[i],[t,l]=contact[(i+1)%contact.length]
  const X=t-u,Z=l-v,len=Math.hypot(X,Z)
  o.lot((t+u)*.5-Z*inset/len,(v+l)*.5+X*inset/len,len+.091,
   inset*2+.081,y-max(h,1.24),y+min(1.36,.53*h),Math.atan2(Z,X))
 }
 o.lot(x,z,w*1.39,d*1.36,y-max(h,1.24),y+h*.53,a)
 const [u,Y,v]=point(dip*.54,top,.12)
 o.lot(u,v,w*1.09,d*1.04,y+h*.51,Y,a)
 o.mark(x,z,w*1.44,d*1.54,.86)
 return [u,Y,v]
}
function scrub(o,r,x,z,h,w){
 const a=r()*5.78
 for(let j=0;j<4;j++){
  const k=w*(.39+.38*r()),i=a+j*2.36
  const u=x+.57*w*cos(i),v=z+.41*w*sin(i)
  o.plants.push(['Hedge',u,h+.31*k,v,1.45*k,k,k,foliage[Math.floor(5*r())],i])
  if(j<2&&r()>.36)o.plants.push(['Blossom',u,h+.71*k,v-.23*k,.79*k,k*.81,.59*k,j?0xe3b52d:0xd85480,i])
 }
}
function trailFan(o,r,x,z,w,d,h,a,cave){
 const C=cos(a),S=sin(a)
 const cols=cave?cold:o.y(x,z)<1.12?damp:dry
 for(let j=0;j<7;j++){
  const k=(r()-.5)*3.5,U=w*k,V=-d*(.59+.81*r())*max(.2,1-.22*abs(k))
  const u=x+U*C-V*S,v=z+V*C+U*S
  if(u>62&&u<99.5&&v< -10||u> -66&&u< -45&&v<.2||
      abs(u)<14.8&&v<15.6||u>14&&u<61&&v< -9)continue
  const Y=o.y(u,v)
  if(Y< -2||Y>9)continue
  const radius=.21+r()**2*min(w*.39,2.31)
  const high=radius*(.38+.89*r()),depth=radius*(.58+.38*r())
  splitSlab(o.stone,r,u,Y-.057,v,radius,high,depth,a+.66*(r()-.5),cols[j%6],Y-.71)
  if(high>.23)o.lot(u,v,1.54*radius,1.43*depth,Y-.43,Y+high*.76,a)
  if(high<.47)continue
  o.mark(u,v,radius*1.5,radius,.53)
  if(!cave&&Y>2&&r()<.21)scrub(o,r,u,v,Y-.13,high*.91)
 }
}
// Existing shoreline LOD handles the unchanged material batches.
export function collapse52(o){
 const r=random(530501)
 drift52(o,random(670422))
 for(const [x,z,w,d,h,a,cave] of fall){
  const [X,Y,Z]=wedge(o,r,x,z,w,d,h,a,cave)
  trailFan(o,r,x,z,w,d,h,a,cave)
  if(!cave&&Y>8&&h>5){
   scrub(o,r,X,Z,Y-.41,w*.45)
   if(h>9)trailing(o,r,X,Y-.41,Z-.51*d,0,1,1.39+.94*r(),r()>.44)
  }
 }
 // New low crown frames the foreground, leaving light on the repair
 // bench. The wind-cut crowns break the line of the wall at eye height.
 for(const [x,z,h,a,n] of [[50,-4.7,14.8,3.67],[-69,-7.3,15.9,-.71],[-95,-19.4,14,-.52,1],
    [101,-32,9.8,-2.42],[103.4,-29.3,15.3,-2.63,1],[81.6,-7.8,10.3,.63,1]]){
  const y=o.y(x,z)
  parasolPine(o,r,x,y,z,h,a,n,true)
  o.mark(x,z,.4*h,.33*h,.56)
 }
}

// Wind sorts shell splinters and wild oat into the lee of the outcrops.
// Individual tips remain in the existing near batch. Even at the edge of
// the fan they are only a few centimetres proud of the sampled triangles.
function drift52(o,r){
 const b=o.near
 const tips=[0x8e8d3c,0xb89b4f,0xa2a147,0xaa8f32,0x718333]
 for(const [X,Z,width,depth,pitch] of [[37,-.2,11,3,-.37],[26,5.7,11,2.8,-.41],[44,-3,6.9,1.72,-.19],
  [55,-6.7,3.4,1.2,.36],[-71.4,-14.2,9.7,3.2,.73],[-44,10,13,3,.12],
  [-90,-20,8.7,3.1,.41],[111,-42,5,1.4,-.44],[37.2,9.3,10,5,-.41]]){
  o.mark(X,Z,width*.64,depth*1.61,.41)
  for(let k=0;k<13;k++){
   const u=(r()-.5)*width*1.53,v=(r()-.5)*depth*1.61
   const x=X+u,z=Z+v+u*pitch,y=o.y(x,z)
   const H=(.23+.61*r())*(1-.47*abs(u/width))
   if(k%4===1)scrub(o,r,x,z,y-.29,H*1.64)
   for(let j=0;j<11;j++){
    const a=2.4*j,dx=cos(a),dz=sin(a),q=H*(.52+r()*.54),w=.056*q
    const X=x+.24*dx*q,Z=z+.24*dz*q,Y=o.y(X,Z)
    const base=b.pt(X-dz*w,Y-.053,Z+dx*w,0x766028,.61)
    b.pt(X+dz*w,Y-.043,Z-dx*w,0x665028,.76)
    b.pt(X+q*(.24*dx-.06),Y+.66*q,Z+dz*q*.32,tips[j%5])
    b.pt(X+q*(.34*dx-.21),Y+q*(.71+.41*r()),Z+dz*q*.57,j%2?0xe6c76c:0xa89342)
    b.idx.push(base,base+1,base+2,base+1,base+3,base+2)
   }
  }
 }
 for(const [X,Z,width,depth,arc] of [[25,-8,10,1.8,-.68],[37,-6,17,1.8,-.22],
  [53,-32,4.3,.84,.54],[40,-36,4.2,1,-.25],[34,-21,3,1,-1.15],[-18,-15,11,2,.54],
  [-55,-25,10,1.1,.64],[15,-27,9,.57,.019],[51,-14,6,1.1,1.1]]){
  for(let j=0;j<33;j++){
   const u=(r()-.5)*width,x=X+u,z=Z+(r()-.5)*depth+u*arc+.31*sin(.81*u)
   const y=o.y(x,z),q=.036+.23*r()**3,a=r()*3
   const dx=q*cos(a),dz=q*sin(a)*.59,C=j%5?damp[j%6]:dry[j%6]
   const k=b.pt(x-dx,y-.015,z-dz,C,.31)
   b.pt(x-dz*.51,y-.011,z+dx*.51,C,.48)
   b.pt(x+dx,y-.012,z+dz,C,.69)
   b.pt(x+dz*.46,y-.013,z-dx*.46,C,.38)
   b.pt(x+.1*dx,y+.25*q,z,C,1.31)
   b.idx.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4)
  }
 }
}
