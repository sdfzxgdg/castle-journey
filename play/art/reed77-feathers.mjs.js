// Plates 17 and 07. The same feather roots and vanes travel from the folded
// shoulder to the outstretched hand. No cut between perching and flight.
import * as T from '../vendor/three.module.min.js'
import {batch} from '../sculpt.mjs.js'
const {sin,cos,PI,min,max,pow}=Math
const clamp=x=>min(1,max(0,x))
export function featherForms(build,targets){
 const geo=build(0)
 geo.morphAttributes.position=[];geo.morphAttributes.normal=[]
 for(let k=1;k<=targets;k++){
  const shape=build(k)
  geo.morphAttributes.position.push(shape.attributes.position)
  geo.morphAttributes.normal.push(shape.attributes.normal)
 }
 // Three uses the union for frustum culling when the wrist is raised.
 geo.computeBoundingSphere()
 return geo
}
export function arcWing(wader){
 const span=wader?.921:.663
 return featherForms(mode=>{
  const b=batch()
  // Coordinates relative to the shoulder pivot. u runs down the arm and
  // v across the chord. The wrist has a softer, delayed beat.
  function point(u,v,lift,c,light){
   u=clamp(u);v=clamp(v)
   const bow=sin(PI*u)
   let x,y,z
   if(!mode){
    // Fan the folded vanes from a convex shoulder down to the low,
    // curved trailing edge. The two edges must not share a tangent,
    // otherwise a side view compresses the primaries to a single point.
    const hump=pow(bow,.64),round=sin(PI*v)
    const top=wader?.141+.076*hump-.195*u*u:.121+.041*hump-.177*pow(u,1.76)
    const hem=wader?-.042-.285*sin(1.514*u):-.035-.063*sin(2.236*u)-.019*u
    const front=wader?.138-.454*u:.134-.566*u
    const back=wader?.057-.397*pow(u,.68):.079-.538*pow(u,.809)
    x=.069+.048*hump-.016*u+.048*pow(round*(1-u),.62)+lift+.011*(1-u)
    y=top+(hem-top)*v
    z=front+(back-front)*v+.044*round*(1-u)
   }else{
    const a=span*(u*(1-.076*v)+.075*v*bow)
    const h=max(0,a-.49*span),wrist=mode===2?.73:mode===3?-.73:0
    x=.071+a+h*(cos(wrist)-1)
    y=.071+.052*u+.046*bow-.047*v*v+lift+h*sin(wrist)
    z=.171-.103*u*u-(.282+.162*bow-.074*u)*v-.105*u*u*u
   }
   return b.pt(x-.065,y-.064,z-.033,c,light)
  }
  let prev
  for(let j=0;j<=21;j++){
   const strip=[]
   for(let k=0;k<=6;k++){
    const tint=k>4||j>17?0x5a6170:k===4||j>15?0x9097a3:wader?0xc5c6c9:0xe1e0da
    strip.push(point(j*.961/21,.126*k,-.003*(j%2),tint,.836+.115*sin(PI*k/6)-.084*(j%2)))
   }
   if(prev)b.band(prev,strip,false)
   prev=strip
  }
  // Primaries beneath two rows of broad, overlapping coverts. A separate
  // central ridge catches side light, while each trailing rim stays dark.
  for(let layer=0;layer<3;layer++){
   const n=[15,12,10][layer],spanU=[.998,.873,.791][layer]
   const width=.721*spanU/n
   for(let i=0;i<n;i++){
    const mid=(i+.5)*spanU/n,root=[.236,.062,0][layer],end=[.996,.696,.412][layer]-.019*cos(i*4.6)
    const base=layer===0?mid>.54?(i%2?0x333947:0x3f4551):0x77808e:layer===1?(i%2?0x969eac:0xa3a8b3):(i%2?0xb6bac3:0xabb3bf)
    let row
    for(const t of [0,.38,.711,.847,.927,1]){
     const points=[],v=root+(end-root)*t
     const w=width*(t===1?.09:t>.89?.646:t>.82?.89:.883+.103*sin(t*PI))
     for(const f of [-1,-.41,0,.39,1]){
      const u=mid+f*w+(t-.5)*width*(.61+.172*layer)
      const bulge=1-f*f
      const lift=.004+.006*layer+.0033*bulge+.0024*t+.0014*f
      const eye=!wader&&!layer&&i>=11&&t>.83&&t<.99&&Math.abs(f)<.66
      points.push(point(u,v,lift,eye?0xf5f3ed:base,.739+.186*bulge+(f===0?.09:0)+t*.058+(t>.91?.145:0)))
     }
     if(row)b.band(row,points,false)
     row=points
    }
   }
  }
  return b.geometry()
 },3)
}
export const neckEnd=[[.461,.198],[.136,.279],[-.211,.479]]
export function reedNeck(){
 const paths=[
  [[.025,.121,.111],[.109,.183,.081],[.216,.228,.055],[.303,.191,.048],[.379,.144,.042],[.434,.154,.042],[...neckEnd[0],.052]],
  [[.005,.112,.108],[-.009,.191,.091],[.006,.272,.064],[.053,.323,.048],[.091,.284,.049],[.116,.253,.047],[...neckEnd[1],.052]],
  [[.024,.11,.097],[.057,.203,.092],[.066,.306,.059],[.026,.381,.048],[-.053,.424,.047],[-.151,.432,.042],[...neckEnd[2],.048]]
 ]
 return featherForms(mode=>{
  const b=batch(),knots=paths[mode]
  const curve=new T.CatmullRomCurve3(knots.map(([y,z])=>new T.Vector3(0,y,z)))
  const ring=new Map()
  function section(u){
   const g=curve.getTangent(u),p=curve.getPoint(u),j=min(5,Math.floor(6*u))
   const r=knots[j][2]+(knots[j+1][2]-knots[j][2])*(u*6-j),h=r*1.099
   return [p.z-g.y*h,p.y+g.z*h,p.z+g.y*h,p.y-g.z*h,r]
  }
  // The first ring is the actual end of the torso. The back and breast
  // approach the moving S curve on different arcs. This lets the breast
  // unfold while drinking without a collar intersecting the shoulder.
  const seam=[.012,.196,.012,-.152,.147],end=section(1/3)
  const [one,two]=[
   [[.087,.209,.192,-.127,.141],[.161,.169,.301,.003,.067]],
   [[.082,.208,.116,-.141,.132],[.194,.068,.246,-.079,.076]],
   [[.138,.216,.183,-.121,.131],[.241,.153,.254,.005,.072]]
  ][mode]
  function point(u,a,coat,lift=0,f=1){
   if(!ring.has(u)){
    const t=3*u,q=1-t
    const span=t>=1?section(u):seam.map((s,j)=>q**3*s+3*t*q*q*one[j]+3*t*t*q*two[j]+t**3*end[j])
    ring.set(u,span)
   }
   const [az,ay,bz,by,r]=ring.get(u)
   const v=.5+.5*sin(a)+lift/Math.hypot(bz-az,by-ay)
   return b.pt(cos(a)*r,ay+(by-ay)*v,az+(bz-az)*v,coat,f*(.93+.07*cos(a)))
  }
  let prior
  for(let k=0;k<=27;k++){
   const row=[]
   for(let j=0;j<24;j++){
    const a=j*PI/12
    row.push(point(k/27,a,sin(a)<-.53?0xc0beba:0xebe5d8,0,.948+.042*sin(j*2.113+k*.121)))
   }
   if(prior)b.band(prior,row)
   prior=row
  }
  // Paired narrow throat marks, broken up by longer pale breast feathers.
  for(const s of [-1,1])for(let i=0;i<7;i++){
   const u=.147+i*.096,a=PI/2+s*(.238+.068*cos(3.7*i))
   const tint=i%2?0x39404c:0x54565b
   let prev
   for(let j=0;j<=5;j++){
    const v=u+j*.016
    const w=.011+.077*sin(j*PI/5)
    const line=[-1,0,1].map(f=>point(v,a+w*f-.056*s*j/5,tint,.0034+(1-f*f)*.0017))
    if(prev)b.band(prev,line,false)
    prev=line
   }
  }
  for(let i=-6;i<=6;i++){
   let prev
   for(let j=0;j<=6;j++){
    const v=.135+j*.043+.019*sin(i*2.55)
    const a=PI*.5+i*.139*(.71+.56*j/6),w=.007+.146*sin(PI*(j+.06)/6.3)
    const lift=(1-j/6)*(.0075+.005*cos(i*2.14))
    const line=[-1,0,1].map(f=>point(v,a+w*f,i%3?0xe7deca:0xcec5b8,lift+.0035*(1-f*f),.856+.124*(1-f*f)))
    if(prev)b.band(prev,line,false)
    prev=line
   }
  }
  return b.geometry()
 },2)
}
