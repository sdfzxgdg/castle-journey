// The ridge behind the cottage and the natural stone bench on its
// seaward side. World coordinates from the original house and hill mesh.
import {random,batch} from '../sculpt.mjs.js'
import {openBearing52} from './bluffs52-relief.mjs.js'
import {slate52} from './bluffs52-beds.mjs.js'
const {min,max,sin,cos,atan2,abs,PI,hypot}=Math
const X=8254,Z=4180
const way=(road,x,z,t)=>{
 for(const [u,,v] of road)if(abs(x-u)<t&&abs(z-v)<t&&hypot(x-u,z-v)<t)return true
 return false
}
export function neckWood52(plants,at,block,road){
 // A tall windbreak on the reverse slope gives the gable a dark edge
 // to read against. Protect the original inland pad and the stair.
 const r=random(683534)
 for(const [i,j,radius,n,H] of [[-31,-40,9,10,10],[-54,-44,13,11,8],[22,-34,8,7,7],[-47,8,9,6,6.2],[3,-68,10,6,8.3],[-22,-81,18,9,10]]){
  for(let k=0;k<n;k++){
   const a=k*2.399+2*r(),R=radius*Math.sqrt(r())
   const u=i+cos(a)*R,v=j+sin(a)*R,x=X+u,z=Z+v,y=at(x,z)
   if(y<4.23||hypot(u+4,v+40)<18.6||hypot(u,v)<15.3||openBearing52(u,v))continue
   const w=2.25+1.91*r()
   if(way(road,x,z,w+2.26))continue
   const ash=at(x+.49,z)-at(x-.49,z),chalk=at(x,z+.49)-at(x,z-.49)
   if(hypot(ash,chalk)>1.796)continue
   const h=H*(.83+.36*r())
   plants.push([k%3?'Oak1':'Oak0',x,y-.186,z,w*1.11,h,w, [0x214736,0x31563a,0x38613c,0x304f2f,0x3d6848][k%5],z*1.72,-.08,.166])
   block(x,z,w*.126,y-1.76,y+h*.58)
  }
 }
}
// Keep the existing iron handrail, white yard fence and kitchen window.
// Cover the shallow garden berm with small locally quarried stones. Only
// the slope on the other side is faced. No upper walk plane is invented.
function gardenBench(b,plants,at,block,r){
 const section=t=>{
  const u=26.9*t-14.4,v=7.571+4.627*sin(PI*t)+.335*sin(PI*3*t)
  const x=X+u,z=Z+v,l=sin(PI*t),dx=1.06*(t-.5)*l,dz=3.71*l,Y=at(x,z)
  const top=Y+.171*l,H=at(x+dx,z+dz)-.29
  return {x,z,H,top,dx,dz,l}
 }
 function point(s,k,d=0){
  const {x,z,dx,dz,H,top}=s
  const a=(1-k)*.976+d
  return [x+dx*a,top*k+H*(1-k),z+dz*a]
 }
 for(let j=0;j<25;j++){
  const A=section(j/25),B=section((j+1)/25)
  const h=max(A.top-A.H,B.top-B.H),steps=Math.ceil(h/.411)
  for(let i=0;i<steps;i++){
   const c=i===steps-1?0xb19e81:i%3?0x746650:0x968264
   const p=i/steps,q=(i+1)/steps
   const k=.014+r()*.031
   const a=point(A,p,k),b1=point(B,p,k),a1=point(A,q,k),b2=point(B,q,k)
   b.quad(a,b1,b2,a1,c,.751+.244*q+.117*r())
   b.quad(a1,b2,point(B,q,-.041),point(A,q,-.041),0x9a9074)
   b.quad(a,b1,point(B,p,-.033),point(A,p,-.033),0x473d32)
  }
  if(h>1.14){
   const p=point(A,.36,.014)
   block(p[0],p[2],.522,p[1]-.47,p[1]+.48)
  }
  if(j%3&&j>2&&j<23){
   const x=A.x-.341*r(),z=A.z+.73*r()
   plants.push(['Hedge',x,at(x,z)-.079,z,.763,.673,.883,j%2?0x47753b:0x85a64b,.084*j])
  }
 }
}
// Staggered limestone noses and undercut intertidal terraces, kept
// below the sightline to the house. A few of the outer blocks emerge
// from the wash while bare sand remains in the protected notches.
function waveBeds(b,at,block,r,road){
 for(const [u,v,w,d,h,a] of [
  [-77,13,8.44,3.6,2.63,1.062],[-69,31,7.87,3.27,2.28,1.17],
  [-56,41,12.79,4.736,1.573,.716],[-47,51,8.531,4.28,2.49,.253],
  [-23,66,11.86,3.64,2.46,-.03],[-26,75,13.71,3.42,1.91,-.163],
  [-7,86,10.42,2.37,1.18,.381],[14,75,9.03,3.1,2.03,.213],
  [34,68,9.1,3.31,2.24,.61],[57,49,8.583,3.42,2.03,.932]
 ]){
  const x=X+u,z=Z+v
  for(let j=0;j<8;j++){
   const f=j?.137+r()*.297:1
   const k=j*.89+.14*cos(a)
   const along=j?cos(k)*w*(.77+r()*.762):0
   const across=j?sin(k)*d*(.771+r()*1.14):0
   const A=x+along*cos(a)+across*sin(a),B=z-along*sin(a)+across*cos(a)
   const y=at(A,B)
   if(y< -2.76||way(road,A,B,w*f+3.74)||A>8320)continue
   const tone=y<.41?0x65665b:j%4?0x897763:0x9c8167
   slate52(b,at,A,B,w*f,d*f,h*f,a+.096*sin(k),tone,r,!j)
   if(h*f>.935){
    for(const dx of [-.57,0,.57]){
     const p=A+dx*w*f*cos(a),q=B-dx*w*f*sin(a)
     block(p,q,f*d*.64,min(y,at(p,q))-.614,y+h*f*(dx<0?.718:.892))
    }
   }
  }
 }
}
// Clusters of tilted strata follow the hill contour, never the tangent
// of the road. Stamp the leading face on a set of shared cross sections
// and bury the rear edge in the same one-metre terrain as the walker.
function folded(b,at,r,road){
 for(const [u,v,range,reach] of [[-28,8,8.1,3.2],[-18,21,7.6,5.4],[-12,30,6.35,5.24],[.11,33,5.83,4.1],[10,26,8.41,4.23],[16,33,7.38,4.96],[27,23,9.13,4.89],[30,29,8.2,4.2],[37,11,6.3,3.42],[51,6,8.1,4.7],[56,13,5.3,3.4],[-51,-5,8.17,4.5]]){
  const a=atan2(u,v),C=cos(a),S=sin(a),X0=X+u,Z0=Z+v
  let earlier=null
  const tint=[0x695846,0x887359,0x544736,0x6c5745,0xb09a74,0x977f64,0x736c4a]
  for(let j=0;j<=16;j++){
   const t=j/16,along=range*(2*t-1),d=sin(t*PI),k=.824+.183*cos(17*t+u)
   const U=X0+C*along,V=Z0-S*along
   const height=1.091*min(1,d*3.19)*(.84+.491*r())
   if(way(road,U,V,reach+5.69)){earlier=null;continue}
   const section=[[-1,-.72],[-.74,.39],[-.522,.569],[-.431,.147],[-.266,.837],[.293,.96],[.671,.439],[1,-.83]].map(([edge,rise])=>{
    const z=reach*(edge+.157*cos(t*5.36)+.093*r())*k
    const x=U+S*z,w=V+C*z,y=at(x,w)
    const art=height*rise*(openBearing52(x-X,w-Z)?.47:1)
    return [x,y+min(1,d*5)*art-.178*(1-d),w]
   })
   if(earlier){
    const tone=.91+.23*r()
    for(let m=0;m<tint.length;m++)b.quad(earlier[m],section[m],section[m+1],earlier[m+1],tint[m],tone)
   }
   earlier=section
  }
 }
}
export function seaWindow52(group,material,at,block,plants,road){
 const b=batch(),r=random(6853)
 gardenBench(b,plants,at,block,r)
 waveBeds(b,at,block,r,road)
 folded(b,at,r,road)
 const shore=b.attach(group,material,'汐見岬・海棚與黃屋石垣',true)
 return (d,q)=>{
  shore.visible=d<(q?648:438)
  shore.castShadow=d<219
 }
}
