// The mine and the west adit are cut into fractured metamorphic rock.
// The station's physical survey supplies the toe and clearance at each
// joint. The visible rake runs across joints and dies back into the hill.
import * as T from '../vendor/three.module.min.js'
import {charts47} from './weathering.mjs.js'
import {bedding52} from './ore52-bedding.mjs.js'
const {abs,sin,cos,sqrt,hypot,ceil,min,max,PI,atan2}=Math
const sat=x=>min(1,max(0,x))
const blend=(a,b,f)=>a+(b-a)*f
const ease=x=>sat(x)**2*(3-2*sat(x))
export function schist52(){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.name='局部積雪・冰蝕變質岩'
 m.customProgramCacheKey=()=>'mine-and-col52'
 m.onBeforeCompile=s=>{
  const {lime,soil}=charts47()
  s.uniforms.rock47={value:lime};s.uniforms.plate47={value:soil}
  s.vertexShader='varying vec3 st47;\n'+s.vertexShader.replace('#include <project_vertex>',
    'st47=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
  s.fragmentShader='varying vec3 st47; uniform sampler2D rock47,plate47;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   ${bedding52}
    // The stain at the actual foot, narrow cleavage and return is stored
    // on the geology, independent of the current time of day.
    vec3 oreTint52=clamp(sqrt(diffuseColor.rgb*4.327),vec3(.437),vec3(1.328));
    diffuseColor.rgb=oreColor52*mix(oreTint52,vec3(1.),.315+.431*oreCover52);
    vec3 oreX52=cross(dFdy(-vViewPosition),normal),oreY52=cross(normal,dFdx(-vViewPosition));
    vec2 oreA52=dFdx(oreFineUV52),oreB52=dFdy(oreFineUV52);
    vec3 oreT52=oreA52.x*oreX52+oreB52.x*oreY52;
    vec3 oreS52=oreA52.y*oreX52+oreB52.y*oreY52;
    float oreLen52=inversesqrt(max(1.e-18,max(dot(oreT52,oreT52),dot(oreS52,oreS52))));
    vec3 oreFacet52=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
    float oreChisel52=smoothstep(.035,.48,1.-dot(oreFacet52,normal));
    normal=mix(normal,oreFacet52,(.359+.483*oreChisel52)*(1.-.75*oreCover52));
    normal=normalize(normal+oreLen52*(oreT52*oreRelief52.x+oreS52*oreRelief52.y));
   }
  `)
 }
 return m
}
// Peeling fins are embedded into the parent facet. The back edge turns
// into the mass, while its fractured leading edge stands proud at one end.
// Reuse the supporting facet's indices to keep each spur rooted in it.
function breakFin52(b,at,L,R,k,outward,f,anchor){
 const A=L[k],B=R[k],C=R[k+1],D=L[k+1]
 const rise=min(D[1]-A[1],C[1]-B[1])
 if(rise<.59||max(A[1]-at(A[0],A[2]),B[1]-at(B[0],B[2]))<.29)return
 const thick=min(.379,rise*.213)*(.62+.37*cos(f))
 const tint=cos(1.719*f)>.23?0x8a7463:0x736f6b
 // Interpolate on the same pair of triangles as draw.band().
 const pt=(u,t,d,tone)=>{
  const m=max(0,u+t-1)
  const p=A.map((x,i)=>(1-u-t+m)*x+(u-m)*B[i]+(t-m)*D[i]+m*C[i])
  return b.pt(p[0]+d*outward[0],p[1]-.061*d,p[2]+d*outward[1],tint,tone)
 }
 const lean=.079*sin(f),chip=.75+.237*cos(.487*f)
 const rim=[[.021,.228],[.54+lean,.013],[.997,.237+lean],[.921,.799],[.438,.998],[.087,.682+lean]]
 for(const e of rim){
  e[0]=.5+(e[0]-.5)*chip+.151*(1-chip)*sin(f)
  e[1]=.5+(e[1]-.5)*(.868-.127*sin(f))
 }
 const a=rim.map(([u,t])=>pt(u,t,-.13,.405))
 const top=rim.map(([u,t],i)=>pt(.88*u+.06+.038*sin(f+i*1.01),.865*t+.06+.026*cos(f+.94*i),thick*(.878+.42*t+.351*sin(i*1.217+f)),.696+.428*t))
 b.band(a,top)
 const middle=pt(.492+lean,.574,thick*1.566,.847)
 for(let i=0;i<6;i++)b.idx.push(top[i],top[(i+1)%6],middle)
 // The seam triangle passes through the parent rock, sharing its anchor.
 b.idx.push(a[0],a[5],anchor)
}
// Samples are measured along the cut. A fault dips through several blocks,
// so the toe, lip and crest do not stack up above a shared vertical split.
function escarpment(draw,at,point,span,parts,phase,side){
 const out=[]
 for(let i=0;i<parts.length;i++){
  const m=parts[i],k=m.crown-m.pit>24?6:5
  const l=parts[i-1]||m,h=parts[i+1]||m
  for(let j=0;j<k+(i===parts.length-1?1:0);j++){
   const t=j===0||j===k?j/k:(j+.14*sin(2.375*j+4.129*i+phase))/k
   const u=blend(m.low,m.high,t),x=span*u
   const mix=(f)=>blend((t<.5?l:h)[f],m[f],.5+.5*ease(2*min(t,1-t)))
   const width=mix('dist'),toe=mix('foot')
   const front=at(...point(u,toe)),crest=mix('crown')
   const height=max(1.16,crest-front)
   const slip=x+phase,run=.61*sin(.277*slip)+.393*cos(.612*slip+.41)+.196*sin(1.753*slip)
   const vein=.5+.46*sin(.214*x+phase)
   const wear=.55+.45*cos(.561*slip+.59*sin(.28*slip))
   const cap=crest+min(1.075,.085*height)*run
   out.push({height,cap,x,u,width,toe,vein,wear,run,front})
  }
 }
 const rise=max(...out.map(p=>p.height))
 // Denser sampling around a fluting shoulder and its overhanging lip.
 // Level positions then shift with lateral pitch and folded structure.
 const steps=rise>31?[0,.061,.148,.229,.274,.384,.452,.551,.596,.683,.746,.847,.917,.962,1]:
                     [0,.147,.266,.323,.453,.56,.704,.841,.909,1]
 let prior,prevFace
 const ref=point(0,0),inn=point(0,1),outward=[ref[0]-inn[0],ref[1]-inn[1]]
 for(const p of out){
  const {x,u,width,toe,cap,front,height:H,run,wear,vein}=p
  const fade=ease(min(span-x,x)/min(2.87,.234*span))
  const row=[]
  const c=cos(.072*x+phase)
  const key=.238*run+.037*cos(2*x)+.357*wear
  const raw=side===20?0x917864:0x827f79
  const crest=cap-min(.12*H,4.27)*(1-fade)
  const face=[]
  const join=(a,b,c)=>{face.push(a);row.push(draw.pt(...a,b,max(.162,c)))}
  for(let j=0;j<steps.length;j++){
   const t=steps[j]
   const w=sin(PI*t),A=x+phase+(t-.23)*min(7.84,.223*H)*(.379+.621*c)
   const arc=.712*sin(.43*A+1.6*t)+.35*sin(1.173*A+.28*sin(.33*A))+.176*cos(1.449*A)
   const cleave=1-abs(sin(A*.367+2.731*t+.486*sin(.29*A)))
   const rib=cleave**4
   const v=t+.109*w*(.741*c+.413*run+.36*sin(.367*A+3.17*t))
   const travel=u+min(.346,.048*H)/span*fade*(.714*w*sin(.266*A+3.69*t)+.22*sin(1.779*A)*t)
   const g=ease(v*5.329)
   const bedding=.085*arc+.104*rib-.061*run+.054*sin(8.17*t+1.24*vein)
   const curve=.142*v+.257*v*v+.051*run*v
   const D=toe+width*(-.023+curve+g*bedding+.087*v*(1-fade))
   const [a,b]=point(travel,D)
   const Y=j?blend(front,crest,v)+w*min(.886,.071*H)*(.55*arc+.47*run+.38*cos(3.91*A)) : min(front,at(a,b))-1.59
   const stain=.782+.284*v+.111*arc+.13*key-.43*rib
   join([a,Y,b],vein+.454*arc>.893?0x756e66:raw,j?stain:.54)
  }
  const bed=(d,h,col,tone)=>{
   const [a,b]=point(u,d)
   join([a,h??at(a,b)-1.47,b],col,tone)
  }
  // A broken, weather-rounded rim; the lee slope runs back into the
  // original 8 m terrain triangles, never straight down a column end.
  const root=point(u,toe),rac=side===2&&root[0]>85&&abs(root[1]+12)<12?ease(1-abs(root[1]+12)/12):0
  // The old fir above the east drift occupies the brow. A narrow
  // ice-scoured chute returns the lip into rock below its root crown.
  const D=toe+width*(.58+.079*run+.053*wear-.167*rac)
  const shoulder=min(crest+.846,max(crest-.132*H,at(...point(u,D))))
  bed(D,blend(crest,shoulder,.473)+.376*run,0xa59f94,.93+.137*wear)
  const roll=toe+width*(.785+.104*run-.237*rac)
  const hinter=at(...point(u,roll))
  bed(roll,blend(shoulder,min(crest,hinter),.733+.221*rac)-.176-1.43*rac,0x7f7976,.925)
  bed(toe+width*(1.047+.086*run-.216*rac),null,0x716c67,.721)
  if(prior){
   draw.band(prior,row,false)
   for(let j=1;j<steps.length-1;j++){
    const f=.918*x+phase+1.497*j
    if(.56*cos(.612*f)+.425*sin(1.87*x+.269*j+phase)+.31*cos(.832*x+j*3.01)<(side===20?.543:.781))continue
    breakFin52(draw,at,prevFace,face,j,outward,f,prior[j])
   }
  }
  prevFace=face
  if(p===out[0]||p===out.at(-1)){
   // The two free ends slump inwards and disappear in the actual hill.
   const end=p===out[0]?-1:1
   const inside=sat(u-end*min(.399,2.39/span)),inner=[]
   for(let j=0;j<row.length;j++){
    const t=j/(row.length-1),[a,b]=point(inside,toe+width*(.11+1.07*t))
    inner.push(draw.pt(a,at(a,b)-.79,b,0x5e5d62,.79+.262*t))
   }
   if(end>0)draw.band(row,inner,false);else draw.band(inner,row,false)
  }
  prior=row
 }
}
// Keep the old surveyed footprints and the exact downstream sequence
// for the shed, the mine yard and the cable crew. No physics is added by
// the cosmetic chips and no point is looked up from a previous frame.
export function jointedCut52(draw,site,at,box,r,a,b,n,depth,extra,count){
 const dx=b[0]-a[0],dz=b[1]-a[1],span=hypot(dx,dz),yaw=-atan2(dz,dx)
 const nn=hypot(...n),sx=n[0]/nn,sz=n[1]/nn
 const point=(u,d)=>[a[0]+dx*u+sx*d,a[1]+dz*u+sz*d]
 const sections=ceil(span/6.3),phase=r()*PI*2,parts=[]
 let low=0
 for(let j=0;j<sections;j++){
  const high=j===sections-1?1:(j+1+.43*(r()-.5))/sections
  const W=span*(high-low),strike=(low+high)*.5
  const dist=depth*(.78+r()*.26),foot=.31*dist*r()
  r() // old vertical column tilt
  const pit=at(...point(strike,foot)),rim=at(...point(strike,dist))
  const crown=max(pit+extra*.47,rim)+extra*(.62+r()*.52)
  const [mx,mz]=point(strike,foot+dist*.29)
  box(mx,mz,W+.12,.61*dist,min(pit,rim)-1.47,crown,yaw)
  parts.push({low,high,dist,foot,pit,crown})
  for(let k=0;k<13+14*count;k++)r()
  low=high
 }
 escarpment(draw,at,point,span,parts,phase,site.id)
}


// West drift of the coal railway. A through tunnel under natural cover,
// with a splayed rock abutment on each side of the timber-lined bore.
// Coordinates here are relative to the mine datum, not mean sea level.
export function mineFlanks52(b,at,room,top){
 const z0=70.698
 let before,prev
 for(let i=0;i<=31;i++){
  const t=i/31,x=-54.68-t*38.174-.209*sin(2.18*i)
  const foot=ease(t/.168),slump=.57*sin(.49*i)+.428*cos(.163*i)-.275*sin(1.237*i)
  const crest=top+8.981+foot*(4.417+2.21*slump+2.31*sin(.14*i))+.262*cos(1.96*i)
  const row=[],bank=[]
  for(const side of [-1,1]){
   const returnCut=side>0?1.064:.779
   const lens=sin(.331*i+.98*side)+.463*sin(.773*i+.27*side)
   const spread=6.616+returnCut*(2.97+foot*(5.97+1.574*lens))
   const toe=z0+side*spread,dirt=at(x,toe),base=at(x,z0+side*6.578)
   const ledge=max(crest-1.443+1.292*lens,base+1.074)
   const lip=min(ledge-.273,max(crest-1.333+.91*lens,at(x,z0+side*9.442)+.381))
   const face=[]
   // Direction of the seams turns into the roof; neither side has a
   // level stack of flats. Edge noise is below the gauge of a sleeper.
   for(const [j,v] of [0,.091,.186,.311,.452,.574,.699,.792,.899,.966,1].entries()){
    const a=.34*i+3.376*v+.276*side
    const seam=(1-abs(sin(a+.63*cos(.39*i))))**3
    const wave=.658*sin(1.147*i-2.214*v)+.312*cos(.559*i+6.62*v)
    const shear=.704*wave+.473*lens+.183*sin(j*3.86+i)
    const u=x+sin(v*PI)*(.516*wave-.152*slump)
    const reach=(spread-6.544)*(1-.978*v*v)*(.978+.059*shear-.173*seam)
    const z=z0+side*(6.51+reach)
    const y=j?blend(dirt,lip,v)+sin(PI*v)*(1.317*shear-.862*seam):min(dirt,at(u,z))-1.247
    face.push(b.pt(u,y,z,lens>.437?0x887967:0x736e6b,.682+.331*v-.371*seam+.134*wave))
   }
   face.push(b.pt(x,ledge,z0+side*6.484,0x8d8a83,1.02))
   if(side>0)face.reverse()
   row.push(...face)
   bank.push({spread,dirt:min(base,dirt),ledge})
   if(side<0){
    for(let k=-4;k<=4;k++){
     const z=z0+1.28*k
     const h=max(top+8.669,crest-.032*k*k+.351*sin(.79*k+.443*i)+.137*cos(2.19*k+i),at(x,z)+.746)
     row.push(b.pt(x,h,z,0x9a9284,.857+.13*sin(.214*i+.745*k)))
    }
   }
  }
  if(before){
   b.band(before,row,false)
   const xc=(x+prev.x)*.5,dx=prev.x-x+.023
   for(let j=0;j<2;j++){
    const w=max(.1,(bank[j].spread+prev.bank[j].spread)*.5-6.515)
    const floor=min(bank[j].dirt,prev.bank[j].dirt)
    const roof=blend(bank[j].ledge,prev.bank[j].ledge,.5)
    // The outside of a wedge ends much lower than its inboard edge.
    for(let k=0;k<2;k++){
     const q=k?.825:.326
     room(xc,z0+(j?1:-1)*(6.515+w*q),dx,w*(k?.35:.653),floor-1.32,blend(floor,roof,k?.428:.936))
    }
   }
   room(xc,z0,dx,13.01,top+8.434,max(top+8.68,.5*(prev.crest+crest)))
  }else{
   // The exposed cut meets the actual elliptical iron hoop. Fill to
   // the springing only outside the opening. No arch-shaped flat decal.
   const ring=[]
   for(let j=0;j<=32;j++){
    const p=j<12?0:j>20?1:(j-11)/10
    const z=j<12?z0-6.431:j>20?z0+6.431:z0+6.431*(2*p-1)
    const y=j<12||j>20?blend(at(x,z)-.9,top+3.293,(j<12?j:32-j)/11):
       top+3.27+5.184*sqrt(max(0,1-(2*p-1)**2))
    ring.push(b.pt(x+.412+.043*sin(j*3.7),y,z,0x71685d,.724))
   }
   b.band(ring,row,false)
  }
  before=row;prev={x,bank,crest}
 }
 // Keep the rock return at the two sides of the new west bore. The last
 // nine crown vertices stop above the train instead of draping over it.
 const back=before.map((p,i)=>{
  const roof=i>=12&&i<=20,z=z0+(i-16)*(roof?1.34:1.218)
  return b.pt(-98.73,roof?top+8.41-.074*(i-16)**2:at(-98.73,z)-2.07,z,0x656160,.67)
 })
 b.band(before,back,false)
}


// On the very steep triangulated high wall, introduce small broken ribs
// in the dip direction. Their widths and the drainage below the joint
// follow the actual face, even when the grade turns at a lattice edge.
// Entries give local outcrop centre, spread along the strike, length
// up the slope, and degree of cross-cutting. Valleys are left open.
const jointZones={
 10:[[34,159,24,17,-.27],[-25,125,21,13,.16],[-61,93,14,22,.27],
     [-117,28,18,14,.07],[-119,-12,12,15,-.26],[148,112,15,13,-.09],
     [115,-32,16,14,.196],[-123,-147,17,16,-.19],[78,-182,15,11,.143]],
 20:[[30,-100,12,8,.241],[55,-85,11,9,-.158],[-18,-92,13,11,-.156],
     [4,-259,23,11,.13],[34,82,14,13,.179],
     [66,111,17,12,-.254],[105,-149,17,10,.217]],
 2:[[-24,-109,13,9,.165],[-68,-108,15,14,-.291],
    [94,-61,16,12,.172],[-123,37,15,14,-.164],[131,25,21,13,.317]]
}
export function faultRibs52(b,site,at){
 const list=jointZones[site.id]
 for(const [j,[x,z,w,d,drift]] of list.entries()){
  const dx=at(x+2,z)-at(x-2,z),dz=at(x,z+2)-at(x,z-2),L=hypot(dx,dz)
  if(L<5.32)continue
  const X=dx/L,Z=dz/L,phi=.349*x-.218*z
  const N=ceil(w*.672)
  let prior
  for(let i=0;i<=N;i++){
   const s=2*(i+.151*sin(4.931*i))/N-1
   const along=s*w,fracture=(1-abs(sin(phi+along*.434)))**3
   const flank=.83+.23*cos(along*.476-phi)+.13*sin(1.18*along)
   const offset=d*(.18*cos(phi+1.87*s)-.153*fracture-.081*sin(.67*along))
   const row=[]
   for(let k=0;k<=11;k++){
    const t=k/11
    const f=(t-.523)*1.977
    const a=along+d*drift*f+.341*sin(k*1.67+phi)
    const v=f*d*flank+offset+.133*cos(3.54*k+i)
    const u=x+v*X+a*Z,h=z+v*Z-a*X
    const y=at(u,h),base=at(u-.71*X,h-.71*Z)
    const fall=(y-base)/.71
    // An exposed plane, a spalled-out vertical cleft, then the lee
    // shelf. Each lens starts underground and rolls under at the ends.
    const lip=.5+.5*sin(.58*a+1.43*f)
    const furrow=(1-abs(sin(phi+a*.436+.81*f)))**3
    const tint=.749+.352*lip-.283*furrow
    const edge=i===0||i===N||k===0||k===11
    const occupy=ease((fall-1.27)/1.07)*ease((1-abs(s))/.239)*ease((1-abs(f))/.39)
    const depth=.172+.394*lip-.211*furrow+.129*f+.048*cos(phi+k*2.141)
    const dy=edge?-.927:blend(-.68,min(3.82,depth*fall),occupy)
    row.push(b.pt(u,y+dy,h,(j%3===1||phi<0)?0x707377:0x847971,tint))
   }
   if(prior)b.band(prior,row,false)
   prior=row
  }
 }
}
