// Exposed ribs run ENE along the shelf and dive under the turf. Each
// spar has an uphill dip slope, a chipped brow and a stepped lee face.
// Heights follow the triangles of the atlas. Register only the standing
// portions, a row of short rotated parcels under the same cross sections.
import {random} from '../sculpt.mjs.js'
const {cos,sin,hypot,max,min,abs,PI,ceil}=Math
const ribs=[
 // crown endpoints, horizontal width, maximum cut
 [-179,-80,-122,-51,21,12.8],[-119,-52,-76,-32,13,8.2],
 [-171,-58,-134,-42,14,7.5],[-132,-42,-83,-19,21.3,10.14],[-80,-19,-55,-8,8.8,3.77],
 [-166,-37,-119,-18,16.4,6.4],[-115,-16,-82,-4,11,5.2],
 [-164,-21,-132,-6,12,5.77],[-127,-3,-102,7,9.8,4.1],
 [-105,8,-86,15,6.6,2.81],[-83,16,-71,20,4.2,1.58],
 [-101,-59,-71,-45,6.4,4.2],[-67,-43,-53,-37,5.74,2.28],
 [89,39,110,46,10.43,4.26],[114,43,148,56,12.45,5.52],
 [154,43,175,51,11.67,4.25],[177,52,199,61,8.62,3.29]
].map(([x,z,u,v,w,h])=>{
 const l=hypot(x-u,z-v)
 return {x,z,c:(u-x)/l,s:(v-z)/l,l,w,h}
})
export function exposed52(u,v,buffer=.08){
 if(u>-49&&(v<32||u<78))return false
 for(const {x,z,c,s,l,w} of ribs){
  const a=u-x,b=v-z,t=a*c+b*s
  if(t< -buffer||t>l+buffer)continue
  if(abs(b*c-a*s)<w*.57+buffer)return true
 }
 return false
}
export function scarp52(o,b){
 const r=random(221634)
 for(const {x,z,c,s,l,w,h} of ribs){
  const N=ceil(l/2.49),yaw=Math.atan2(s,c)
  const base=r()*2*PI,rock=[0x766e5b,0x867a69,0x827965,0x797666][Math.floor(4*r())]
  const face=0x494944,cap=0x677042
  let last,prior
  for(let i=0;i<=N;i++){
   const t=(i===0||i===N?i:i+.43*(r()-.5))/N
   const a=l*t,d=.039*w*sin(t*8+base)+.21*sin(23.81*t)
   const U=x+c*a-s*d,V=z+s*a+c*d,H=o.y(U,V)
   const joint=(i+Math.floor(base*2))%5===1&&i>0&&i<N
   const p=max(.01,sin(t*PI))**.528*(joint?.618:1)
   const lift=h*p*(.885+.143*sin(14.1*t+base)+.193*(r()-.51))
   const breadth=w*(.578+.36*p+.086*r())
   const toe=[U-s*breadth*.435,V+c*breadth*.435],root=o.y(...toe)
   const g=min(H,root),top=H+lift
   // Crest is always beneath the turf at the two ends, even over a
   // sloping fold. Bedding seams are dark at the recess, pale at the lip.
   const q=i===0||i===N?-.54:1
   const section=[
    [-.62,-.47,face,.53],[-.415,.241,cap,.69],[-.332,.511,rock,.87],
    [-.356,.557,face,.704],[-.276,.681,rock,1.077],[-.197,.902,rock,.821],
    [-.114,.984,joint?face:cap,.994],[.019,1,rock,1.09],[.078,.923,rock,.938],
    [.106,.772,rock,.783],[.067,.732,face,.748],[.17,.694,rock,1.12],
    [.213,.48,rock,.761],[.189,.437,face,.612],[.329,.39,rock,1.121],
    [.358,.245,rock,.78],[.462,.109,face,.84],[.59,-.45,face,.571]
   ]
   const line=[]
   for(let j=0;j<section.length;j++){
    const [offset,level,col,key]=section[j],k=offset*breadth+.27*sin(j*.83+5.717*t+base)
    const u=U-s*k,v=V+c*k,y=o.y(u,v)
    const lo=level<0||q<0,y0=offset>-0.13?g:y
    const Y=lo?y-.63:min(y+lift*1.67,y0+level*(top-y0)+.027*lift*sin(i*4.29+j*.832))
    line.push(b.pt(u,Y,v,col,key*(.873+.181*r())*(joint?.784:1)))
   }
   if(last){
    b.band(last,line,false)
    if(max(prior.lift,lift)>.82){
     const k=(prior.breadth+breadth)*.5,offset=-.035*k,mid=(U+prior.U)*.5-s*offset,n=(V+prior.V)*.5+c*offset
     o.lot(mid,n,a-prior.a+.056,k*.761,min(prior.g,g)-.7,max(top,prior.top)-.12,yaw)
     if(i%3===1)o.mark(mid-.22*s*k,n+.22*c*k,k*.76,k*.61,.68)
    }
   }
   prior={a,U,V,top,lift,breadth,g}
   last=line
  }
 }
}
