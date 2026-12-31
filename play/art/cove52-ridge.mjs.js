// A folded limestone rim surveyed along the beach. Each station records
// the inner wall, the sea face and the ridge height. The same cut supplies
// the collision bands, planted rock lips and the shadow of the undercut.
// A continuous section opens to the north, never across the flight strip.
import {random,sin,cos,abs,max,min,mix,hypot,clamp01} from '../sculpt.mjs.js'
import {shoulders77,chalk77} from './cove77-shoulders.mjs.js'
import {clastic52} from './cove52-plates.mjs.js'
import {collapse52} from './cove52-collapse.mjs.js'
import {cut52} from './cove52-karst.mjs.js'
import {parasolPine,trailing,splitSlab} from './cove52-garden.mjs.js'
const survey=[
 [-21,-227,-18,-288,45],[-55,-217,-61,-302,52],[-102,-205,-117,-311,56],
 [-134,-199,-166,-306,58],[-158,-184,-232,-300,72],[-170,-163,-288,-251,74],
 [-181,-132,-311,-184,86],[-172,-86,-327,-104,89],[-165,-65,-313,-27,86],
 [-141,-46,-262,74,79],[-124,-29,-195,112,71],[-96,-8,-127,121,71],
 [-72,4,-89,132,76],[-49,11,-58,141,81],[-18,17,-23,142,82],
 [13,17,13,141,81],[48,9,53,137,74],[76,4,97,129,72],
 [102,-7,147,119,66],[123,-25,217,92,73],[144,-49,266,75,85],
 [165,-73,315,-17,94],[173,-114,323,-102,91],[166,-158,308,-176,82],
 [169,-193,299,-223,85],[159,-217,285,-273,72],[147,-246,261,-307,59],
 [142,-273,219,-337,52],[163,-300,196,-342,42]
]
const fall=(a,b,t)=>{const s=clamp01((t-a)/(b-a));return s*s*(3-2*s)}
function station(i,t){
 const P=survey[max(0,i-1)],A=survey[i],B=survey[i+1],Q=survey[min(i+2,survey.length-1)]
 return A.map((a,k)=>mix(a,B[k],t)+.44*t*(1-t)*((1-t)*(a*2-P[k]-B[k])+t*(2*B[k]-Q[k]-a)))
}
function solidRun(o,a,b,width,base,height){
 const x=.5*(a[0]+b[0]),z=.5*(a[2]+b[2]),X=b[0]-a[0],Z=b[2]-a[2]
 o.lot(x,z,hypot(X,Z)+.56,width,base,height,Math.atan2(Z,X))
}

export function coveRim52(o){
 const rock=o.stone,r=random(51379),spray=random(750533),trees=random(260591)
 outerStacks(o,random(800511))
 collapse52(o)
 const canopy=random(295364),verges=new Set(),sectionLog=[]
 let prior=null,s=0
 for(let i=0;i<survey.length-1;i++){
  const [ax,az,bx,bz]=survey[i],[cx,cz,dx,dz]=survey[i+1]
  const count=Math.ceil(max(hypot(ax-cx,az-cz),hypot(bx-dx,bz-dz))/(i>10&&i<19?2.08:3.69))
  for(let j=i?1:0;j<=count;j++){
   const [x,z,ex,ez,H]=station(i,j/count)
   if(prior)s+=hypot(x-prior.x,z-prior.z)
   const L=hypot(ex-x,ez-z),U=(ex-x)/L,V=(ez-z)/L
   const cove=fall(-50,5,z)*fall(102,53,abs(x-3))
   const reef=fall(-14,-71,z)
   const notch=max(0,1-10*abs(sin(.079*s+.61*cos(.071*s))))
   const fracture=1.23*abs(sin(.076*s-.66))+.9*cos(.239*s)+.45*sin(s)+.43*r()
   const push=(3.2*sin(.089*s)+1.8*sin(.154*s+.47)+1.1*cos(.237*s))*(1-.68*cove)
   const fault=sin(.031*s-.47)*2.7+sin(.129*s)*.89+fracture*.42
   const step=.45*sin(.118*s)+.27*cos(.26*s)
   const launch=fall(40,11,abs(x))*fall(0,12,z)
   const cut=cut52(x,z,H,s,L,push+.75*fracture+2.67*notch,fault,step,cove,launch)
   const {nose:base,cave,crown,shelf,ledge,upper,mid,high,brink,shoulder,crux,doline,
    a,b,c,apron,dip,tint,seam,pocket,shear,split}=cut
   const shade=.91+.061*cut.rock+.07*split-.147*notch+.113*(r()-.5)
   // Keep a solid back to the alcove before the surveyed sand rises.
   let toe=base+20.3*cave+mix(-.8,2.63,apron)-6.13*launch+1.6*shear-.61*doline
   if(cave>.12)for(let d=base+2;d<toe+5.29;d+=.43){
    if(o.y(x+d*U,z+d*V)>7.15){toe=max(base+2.28,d-5.29);break}
   }
   const recess=fall(1.52,14.8,toe-base)
   const shadow=mix(1,.32,recess)
   const ring=[]
   function point(d,h,color,k,noise=.3){
    const A=d+(r()-.5)*noise,B=h+(r()-.5)*noise*.78
    const slip=min(.58,noise)*sin(.18*h+.7*shear+1.36*notch+.14*d)
    const xyz=[x+U*A-V*slip,B,z+V*A+U*slip]
    // Round the exposed end of the outer survey into its low shelf.
    // Apply the same turn to the outer contact anchors. The inner side
    // of the arch and the indicated landing and water lanes stay put.
    if(i===0&&xyz[2]<-253){
     const f=fall(-56,-17,xyz[0])*fall(-253,-289,xyz[2])
     const k=fall(8,34,B)
     xyz[0]-=f*(11.4+5.8*k+.8*sin(.38*B))
     xyz[2]+=f*(3.46+1.22*k+.36*cos(.27*B))
    }
    ring.push(rock.pt(...xyz,color,k*shade*(.94+.12*r())))
    return xyz
   }
   // The wet base is dark. Above it the buried foot grades into cooler,
   // fractured rock below the arch instead of a sunlit horizontal ledge.
   const heel=.49+1.21*doline+1.55*shoulder+.59*crux+.39*seam
   const rearY=max(6.53,shelf-3.59-2.37*recess+dip)
   const low=min(rearY-3.62,3.68+.79*split+.58*pocket)
   const rise=rearY-low
   const flank=recess>.62?0x566474:recess>.12?0x847467:tint<.6?0xb8987b:0xb7ab90
   const joint=recess>.48?0x435366:0x856952
   const warm=tint>.51?0xf1cb98:0xe6ddc6
   const face=tint>.74?0xf1d5ae:tint>.38?0xecdabc:0xd4c7b4
   point(toe-4.9,-24,0x645956,.42)
   point(toe-2.7-.61*heel,-1.2+.3*step,0x807267,.54)
   point(toe-1.63-.56*heel,.49+.26*step,0x8c7563,.66)
   point(toe-.61*heel,1.02+.26*step,0x635951,.69)
   point(toe+.43*heel,1.52+.17*step,0x907e6c,.76)
   const foot=point(toe-.51*heel,low,flank,.94*shadow)
   point(toe-heel*.78,low+.103*rise,flank,(.95+.14*shear)*shadow,.44)
   point(toe-.21*heel+dip,low+.249*rise,flank,(.84+.12*split)*shadow,.51)
   point(toe+.79*seam,low+.39*rise,joint,.71*shadow,.38)
   point(toe+1.12+.63*doline,low+.64*rise,flank,.78*shadow,.61)
   const rear=point(toe+.8+2.43*recess,rearY,flank,.73*shadow,.66)
   const soffit=point(mix(base,toe,.66)+dip,mix(rearY,shelf,.43)+.49*split,joint,.77*shadow,.66)
   const neck=point(base+apron*(2.82+.62*a),shelf-1.09+.28*pocket,recess>.5?0x776963:0x9a8268,.71-.17*recess,.58)
   const lip=point(base-apron*(.34+.78*a),shelf+.13,0xd2b592,.84-.17*recess+.12*shear,.48)
   point(base-apron*(.62+.86*a),shelf+.94+.42*seam,warm,.98+.06*pocket,.49)
   const lowCut=point(base-.51+.48*split,shelf+2.01+.39*seam,face,1.03,.64)
   // A continuous bedrock under the separated joint faces. Keep a
   // change of slope but never an extruded ribbon circling the cove.
   point(mix(base,mid,.4)+.47*seam,mix(shelf,ledge,.46),face,.87+.16*tint,.73)
   point(mix(base,mid,.78)-.71*a,mix(shelf,ledge,.82),face,.92+.11*pocket,.91)
   const bench=point(mid,ledge+dip,face,.91+.11*shear,.76)
   point(mix(mid,high,.23)+.41*seam,mix(ledge,upper,.24),face,.91+.12*split,.72)
   point(mix(mid,high,.49)+.55*a,mix(ledge,upper,.46),face,.93+.13*shear,.91)
   point(mix(mid,high,.77)-.33*b,mix(ledge,upper,.73),face,.88+.16*tint,.81)
   const cap=point(high,upper+.41*seam,face,.91+.13*split,.78)
   point(mix(high,brink,.37)+.61*b,mix(upper,crown,.29),face,.94+.11*pocket,.89)
   point(mix(high,brink,.68)-.44*c,mix(upper,crown,.54),face,.92+.11*seam,.91)
   point(brink+.77,mix(upper,crown,.69),face,.98+.08*seam,.87)
   point(brink+1.54+1.59*seam,mix(upper,crown,.81),warm,.96,.65)
   point(brink+3.99,mix(upper,crown,.88),0xb4a671,.84,.79)
   const brow=point(brink+5.4,mix(upper,crown,.93),0x819144,.89,.69)
   sectionLog.push({s,x,z,U,V,points:[foot,lip,lowCut,bench,cap,brow],crown})
   const summit=point(L*.382,crown+.67*fault,0x748238,.98)
   point(L*.549,crown+1.3*step,0x829244,.94)
   point(L*.729,crown-4+step,0x687631,.91)
   point(L*.863,crown-8.9,0xb8a67d,.92)
   point(L*.925+push,crown-13.1,0xf8e2c0,1.03)
   point(L*.947+push,upper-1.8,0xd0b590,.91)
   point(L*.93+push,upper-2.7,0xa9957a,.83)
   point(L*.963+push,upper-4.45,0xe8d2a9,.97)
   point(L*.976+push,ledge-2.12,0xf2dcb8,.94)
   point(L*.967+push,ledge-4,0xa68563,.79)
   point(L*.985+push,shelf+1.23,0xe2c5a4,.96)
   point(L*.994+push,shelf-.64,0xd8bc9e,.91)
   point(L+push,4+.18*fault,0xc0aa94,.83)
   point(L+push-1,1.1+.23*step,0x918573,.68)
   point(L+push,-5,0x8d7764,.61)
   const outer=point(L+push+6,-33,0x5d6461,.41)
   if(prior){
    rock.band(prior.ring,ring)
    solidRun(o,prior.foot,foot,2.94,-17,max(shelf,prior.shelf)+2)
    solidRun(o,prior.lip,lip,3.68,min(shelf,prior.shelf)-1.54,min(crown,prior.crown)-6)
    solidRun(o,prior.outer,outer,4.08,-26,min(crown,prior.crown)-14)
    // The dipping beds may pass *in front* of the line of the lip.
    // Cover the outcrop at the height it actually reaches, never below.
    for(const [p,q] of [[prior.bench,bench],[prior.cap,cap],[prior.brow,brow]]){
     const out=(lip[0]-q[0])*U+(lip[2]-q[2])*V
     if(out>1.34)solidRun(o,p,q,2.1,min(q[1],p[1])-2.23,max(q[1],p[1])+2.83)
    }
    if(cave>.06){
     // A climbing pilot at the back of the hollow meets the sloping
     // ceiling before the higher lip of the cave. Follow both slopes.
     const section=[neck,soffit,rear]
     for(let k=0;k<2;k++){
      const a=section[k],b=section[k+1],c=prior.section[k],d=prior.section[k+1]
      const q=[0,1,2].map(n=>(a[n]+b[n])*.5),p=[0,1,2].map(n=>(c[n]+d[n])*.5)
      const depth=max(hypot(a[0]-b[0],a[2]-b[2]),hypot(c[0]-d[0],c[2]-d[2]))
      solidRun(o,p,q,depth+.72,min(p[1],q[1])-.59,shelf+1.3)
     }
    }
    // Reserve the roof volume behind the visible mouth. Aerial landings
    // are still free on the beach in front of the visible projection.
    if(j%2===0||j===count){
     const u=base+2.33,v=L+push-.32,t=(u+v)*.5
     const span=hypot(foot[0]-prior.foot[0],foot[2]-prior.foot[2])
     o.lot(x+t*U,z+t*V,max(5.5,span*2+1.63),v-u,shelf-.41,crown-.94,Math.atan2(-U,V))
    }
   }
   if(!prior||i===survey.length-2&&j===count){
    const center=rock.pt(x+U*L*.48,.44*crown,z+V*L*.48,0xc8b99b,.89)
    for(let q=0;q<ring.length;q++)rock.idx.push(center,ring[q],ring[(q+1)%ring.length])
   }
   prior={x,z,ring,foot,lip,bench,cap,brow,outer,shelf,crown,section:[neck,soffit,rear]}
   // Growth follows the moist ends of the fissures. Leave bare faces
   // between umbrellas and long falling curtains at the cave mouth.
   const cell=Math.floor(s/11)
   const rim=abs(x)>29&&z> -28&&abs(x)<114
   if(reef<.7&&abs(x)>19&&a>.31&&!verges.has(cell)&&(rim||canopy()<.13)){
    verges.add(cell)
    const k=rim?1.54+1.54*canopy():.96+1.79*canopy()
    trailing(o,canopy,...lip,U,V,k,canopy()<.67)
   }
   if(trees()<.45){
    const [a,h,b]=trees()<.63?brow:summit,w=3.5+4.8*trees()
    const col=trees()<.5?0x4a632c:0x687829
    o.plants.push(['Hedge',a,h-.18*w,b,w*1.57,w*.63,w,col,s])
    if(trees()<.32)parasolPine(o,trees,a+U*1.09,h-.51,b+V*1.09,7+trees()*13,trees()*2-.6,trees()<.37)
    if(trees()<.22)o.plants.push(['Blossom',a,h+1,b,w*.81,w*.49,w*.93,0xd84d80,s-.43])
   }
   if(reef>.27){
    const q=.24+spray()**2*5.72,d=base-1.7-q*.65
    const u=x+d*U,v=z+d*V,e=o.y(u,v)
    if(e<6){
     const h=max(-2.11,min(2.6,e)),k=q*(.53+spray()*.54)
     splitSlab(rock,spray,u,h,v,q*1.39,k,q*1.27,s*.035,0xcdbaa7,e-.43)
     if(q>.61)o.solid(u,v,q*.89,-9,h+.83*k)
    }
   }
  }
 }
 clastic52(o,sectionLog)
 shoulders77(o)
 chalk77(o)
}

// Fragments of the two offshore shoulders. Inclined, flat-topped plates
// use the same dip as the lintel and are rooted below the surveyed bed.
function outerStacks(o,r){
 const b=o.stone
 for(const [x,z,w,d,h,azimuth] of [[54.7,-256,7.9,10.1,26,1.2],[156,-252,14,17,21,.1],
  [146,-273,7,10,8,.72],[125,-318,12.3,8.8,5.1,-.5],[-114,-352,42,22,21,-.14],
  [-79,-353,21,13,9.5,.31],[-148,-341,21,15,13,.1],[202,-335,37,32,46,.65],
  [165,-360,19,25,24,-.3]]){
  const C=cos(azimuth),S=sin(azimuth)
  const outline=[[-1,-.17],[-.88,-.46],[-.71,-.82],[-.31,-.79],[-.13,-.66],[.02,-.94],
    [.48,-.97],[.73,-.59],[.95,-.47],[.87,-.21],[1,.14],[.81,.59],[.63,.62],
    [.48,.81],[.06,.87],[-.14,.94],[-.27,.87],[-.48,.57],[-.76,.67],[-.96,.29]]
  let prev=null
  const deep=min(-8,o.y(x,z)-2)
  for(const [l,f,c,k] of [[deep,1.12,0x695a47,.45],[-1,1.07,0x87776c,.61],[.46,.98,0x998878,.63],
     [1.19,.94,0x856552,.83],[h*.36,1.01,0xd9bb9d,.94],[h*.47,.91,0x95775b,.76],
     [h*.52,.952,0xe7cead,.96],[h*.72,.88,0xe3d8b7,1.04],[h*.89,.74,0xf2debf,1.05],
     [h,.59,h>15?0xbab077:0xe0d1ba,.91],[h*1.003,.38,h>15?0x808944:0xe6d4bb,.86]]){
   const ring=[],u=max(0,l/h)
   for(const [a,q] of outline){
    const U=a*w*(f+.081*(r()-.5))+.166*u*w,V=q*d*(f+.063*(r()-.5))
    const y=l+h*u*(q*.046-a*.121+.063*sin(a*7+q)+.037*(r()-.5))
    ring.push(b.pt(x+C*U-S*V,y,z+S*U+C*V,c,k*(.84+.24*r())))
   }
   if(prev)b.band(prev,ring)
   prev=ring
  }
  const center=b.pt(x+C*.166*w,h,z+S*.166*w,h>15?0x85914b:0xd3bd9f)
  for(let j=0;j<prev.length;j++)b.idx.push(prev[j],center,prev[(j+1)%prev.length])
  o.lot(x,z,w*1.61,d*1.52,deep,h*.91,azimuth)
  if(h>15){
   for(let i=0;i<5;i++){
    const u=(r()-.5)*w*.61,v=(r()-.5)*d*.6,k=(.14+.072*r())*min(w,d)
    o.plants.push(['Hedge',x+u,h-.36*k,z+v,k*1.85,k*.86,k,0x596838,u])
   }
  }
 }
}
