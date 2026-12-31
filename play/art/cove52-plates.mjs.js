// Broken coastal beds. Each outcrop is pinned to several sections of
// the underlying cliff, with its own dip and a solid cap for scrub.
// The joint on the next bed is deliberately offset. On an incoming
// flight the viewer should see recesses, buttresses and rubble fans.
import {random,max,min,mix,hypot,abs} from '../sculpt.mjs.js'
import {parasolPine,trailing} from './cove52-garden.mjs.js'
function sample(rows,s){
 let i=0,j=rows.length-1
 while(j-i>1){
  const m=(i+j)>>1
  if(rows[m].s<s)i=m
  else j=m
 }
 const one=rows[i],two=rows[j],u=(s-one.s)/(two.s-one.s)
 const twain=key=>mix(one[key],two[key],u)
 const [x,z,U,V,crown]=['x','z','U','V','crown'].map(twain)
 const points=one.points.map((p,k)=>p.map((v,n)=>mix(v,two.points[k][n],u)))
 const at=y=>{
  let n=1
  while(n<points.length-1&&points[n][1]<y)n++
  const p=points[n-1],q=points[n],k=max(0,min(1,(y-p[1])/(q[1]-p[1])))
  return (mix(p[0],q[0],k)-x)*U+(mix(p[2],q[2],k)-z)*V
 }
 return {x,z,U,V,crown,at,shelf:points[1][1]}
}
const limestone=[0xe5d0ad,0xc7b39e,0xf1dcbc,0xe2be9b,0xd7c9b2,0xcbb9a7,0xf1ddb8]
const apron=[0x8e755b,0x9c856b,0xae9579,0x766555]
const leaves=[0x405127,0x546926,0x596626,0x68762e]
function plate(o,rows,r,seed,span,base,h,reach,planted){
 const b=o.stone,lift=(r()-.5)*min(7.8,h*.72),joint=(r()-.5)*.31,drift=(r()-.5)*.31
 const slip=span*.084*Math.sin(seed*.59),pitch=.5+.5*Math.sin(seed*1.127)
 const chalk=limestone[Math.floor(r()*limestone.length)],iron=apron[Math.floor(r()*apron.length)]
 const cap=planted?0x796d44:chalk,glow=.88+.13*r()
 const n=span>19?6:4
 let last,root
 for(let k=0;k<=n;k++){
  const edge=k===0||k===n
  const t=(k+(edge?0:.36*(r()-.5)))/n-.5
  const row=sample(rows,seed+span*t)
  const {x,z,U,V,crown,at,shelf}=row
  // Keep the actual depth of the camp and the two shoulder passages.
  const porch=abs(x)<94&&z> -24
  // A fault throws the two ends of each inclined bed to different
  // heights. Thin out the stone at the ends and roll the lower corners
  // back into the wall, especially over the walk-in cave.
  const short=min(8.2,h)*t*t
  const bed=max(porch?shelf+.38:1.21,base+t*lift+short*(.37+pitch)+min(2.47,h*.22)*(r()-.5))
  const top=max(bed+.74,min(crown-1.43,base+h+t*lift-short*(1.47-pitch)+min(3.12,h*.21)*(r()-.5)))
  const center=.5*(top+bed)
  const q=min(at(bed),at(center),at(top))
  const split=reach*(edge?.12+.31*r():.76+.35*r())*(porch?.78:1.)
  const turn=(r()-.5)*.45
  const point=(y,d,slant=0)=>{
   const distance=d===null?at(y)+1.74:mix(at(y),q,.18)-d*split
   let X=x+distance*U-slant*V,Z=z+distance*V+slant*U
   // Outcrops taper into the vertical fissure behind the launch sand.
   if(abs(X)<28&&Z> -30){
    const out=max(0,min(1,(abs(X)-13)/15))
    const gap=Z-(15.15-8.24*out)
    Z+=.5*(Math.sqrt(gap*gap+1.54)-gap)
   }
   return [X,y,Z]
  }
  const g=(v,d,slant=0)=>point(mix(bed,top,v),d,slant)
  const s=span*joint*t+slip,c=span*t*.143,H=.21+.167*pitch
  const cut=[
   g(.01,null,s+c),g(.033,.067,s+c),g(H*.57,.32,s+.58*c+.83*turn),
   g(H+.57*turn*.23,.84,s*.51+.41*c+.51*turn),
   g(.64+drift,.89+turn,-s*.43+.36*c),g(.859+.21*turn,.97,-s*.76+.59*c),
   g(.986,.66,-s*.91+c),g(1,null,-s*.91+c)
  ]
  if(last){
   for(let j=0;j<cut.length-1;j++){
    const tone=j===0?.58:j===1?.76:j===2?.91:j===3?.96:j===4?.87:j===5?1.07:1.03
    const color=j===0?iron:j===6?cap:chalk
    b.quad(last[j],cut[j],cut[j+1],last[j+1],color,glow*tone*(.95+r()*.09))
   }
   const spanAt=(level,lo,hi)=>{
    const p=last[level],v=cut[level],u=v[0]-p[0],w=v[2]-p[2],l=hypot(u,w)
    o.lot((p[0]+v[0])*.5+.72*U,(p[2]+v[2])*.5+.72*V,l+.19,1.93,min(last[lo][1],cut[lo][1]),max(last[hi][1],cut[hi][1]),Math.atan2(w,u))
   }
   const exposed=p=>hypot(p[3][0]-p[5][0],p[3][2]-p[5][2])>2.36
   if(exposed(last)||exposed(cut)){spanAt(3,1,4);spanAt(5,4,6)}
   else spanAt(3,1,6)
  }
  if(edge){
   const side=cut.map((p,j)=>b.pt(...p,j>1?chalk:iron,j>5?.87:.66))
   for(let j=1;j<side.length-1;j++)b.idx.push(side[0],side[j],side[j+1])
  }
  // Each rooted patch starts at an existing lip. A separate seed keeps
  // every authored rock, body and clearance volume identical.
  if(!edge&&top>11&&split>1.72&&z> -196&&abs(x)>17){
   const sunward85=.5+.5*Math.sin(seed*.109+.048*top)
   const sprig85=random((seed*15227+k*1753+top*137)|0)
   const [cx,cy,cz]=cut[6]
   if(sprig85()<.28+.57*sunward85){
    const l85=min(4.72,span/n*1.09)*(.78+.42*sprig85())
    const tint85=sprig85()<.5?0x687d2e:0x899533
    o.plants.push(['Hedge',cx,cy-.178*l85,cz,l85*1.31,l85*.69,l85,tint85,seed])
    const hanging85=sprig85()>.61
    if(hanging85){
     const bloom85=sunward85>.61&&sprig85()<.46
     for(let t85=1;t85<=3;t85++){
      const size85=l85*(.85-.137*t85)
      const pos85=cut[5].map((v,i)=>mix(cut[6][i],v,Math.min(1,t85*.41)))
      const drop85=Math.min(t85*l85*.42,.21*h)
      o.plants.push([bloom85&&t85===2?'Blossom':'Ivy',pos85[0]-.63*U,cy-drop85,pos85[2]-.63*V,size85*1.31,size85*1.56,size85,bloom85&&t85===2?0xf06283:t85===1?0x697f28:0x406421,seed+t85])
     }
    }
   }
  }
  if(k===n/2)root=[...cut[6],U,V,split]
  last=cut
 }
 if(!planted)return
 const [x,y,z,U,V,w]=root
 const k=min(4.7,span*.35),angle=Math.atan2(-V,-U)
 for(let j=-1;j<=1;j++){
  const a=k*(.54+.37*r()),v=j*k*.69
  o.plants.push(['Hedge',x+U*.43-V*v,y-.34*a,z+V*.43+U*v,a*1.31,a*.82,a,leaves[Math.floor(4*r())],angle+j*.18])
 }
 if(w>2.19&&span>10.2&&r()<.43)parasolPine(o,r,x+.64*U,y-.37,z+.64*V,5.53+6.1*r(),angle+.8*(r()-.5),r()>.68)
 else trailing(o,r,x,y,z,U,V,.49*k+.33,r()<.38)
}

export function clastic52(o,rows){
 const r=random(6520058),end=rows[rows.length-1].s
 let s=3.6
 // First the tall, tilted columns. Some divide into two fallen pieces,
 // and some disappear into a gap left open to the darker parent rock.
 while(s<end-8){
  const width=10.4+23.4*r()**1.4,seed=s+.51*width
  if(seed+width*.5>end-.9)break
  const {x,z,shelf,crown}=sample(rows,seed)
  const cove=abs(x)<104&&z> -27
  const base=cove?shelf+.67+10.29*r()**1.52:1.21+7.63*r()
  const lift=(crown-base)*(.27+.64*r())
  if(r()>.14){
   plate(o,rows,r,seed,width,base,lift,2.17+4.89*r(),r()<.65)
   if(lift>20&&r()>.48){
    plate(o,rows,r,seed+width*(r()-.5)*.34,width*(.37+.27*r()),base-.81,
     lift*(.3+.31*r()),5.54+2.88*r(),r()<.61)
   }
  }
  s+=width*(.72+.54*r())
 }
 // Upper masonry-like limestone beds are bounded on every side instead
 // of being pulled into a continuous shelf all the way round the bay.
 for(let k=0;k<2;k++){
  for(let u=17.1+8.1*r();u<end-16;u+=11.3+21.7*r()){
   const {shelf,crown}=sample(rows,u)
   const y=mix(shelf,crown,(k?.67:.18)+r()*.147)
   const h=max(3,min(crown-y-3,4.76+11.43*r()))
   const span=7.8+21.8*r()
   plate(o,rows,r,u,span,y,h,1.79+4.55*r(),r()<.39)
  }
 }
}
