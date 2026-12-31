// Ranges are baked into the same 8 m lattice that the solver samples.
// Taper to the surveyed road on either side of the verge, never shift a dock.
import {pins,roads} from './routes.mjs.js'
const {abs,min,max,sin,cos,pow,hypot,exp,floor}=Math
const ease=(a,b,n)=>{n=min(1,max(0,(n-a)/(b-a)));return n*n*(3-2*n)}
const pulse=(x,z,w,d)=>exp(-((x/w)**2+(z/d)**2))
const ridges=(x,z)=>1-abs(.53*sin(x*.031+.012*z+sin(z*.033))+.27*cos(z*.053-x*.009)+.2*sin(z*.083+x*.063))
const wind=(x,z)=>.41*sin(x*.017+z*.027+1.2*sin(z*.012))+.28*sin(z*.01-x*.024)+.22*cos(z*.043+x*.033)+.09*sin(x*.118+z*.071)
export function uplift(field){
 const change=(id,R,fn,land=true)=>{
  const [,X,Z]=pins[id],edges=[]
  for(const path of roads)for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z
   if(hypot(x-X,z-Z)>R+max(50,hypot(dx,dz))+95||dx===0&&dz===0)continue
   edges.push([x-X,z-Z,dx,dz,1/(dx*dx+dz*dz)])
  }
  for(let j=max(0,floor((Z-R)/8));j<min(976,(Z+R)/8);j++)for(let k=max(0,floor((X-R)/8));k<min(1401,(X+R)/8);k++){
   const x=k*8-X,z=j*8-Z,l=j*1401+k,y=field[l]/10,r=hypot(x,z)
   if(r>=R||land&&y<2)continue
   let gap=90
   if(land)for(const [u,v,dx,dz,F] of edges){
    const t=max(0,min(1,((x-u)*dx+(z-v)*dz)*F))
    gap=min(gap,Math.sqrt((x-u-t*dx)**2+(z-v-t*dz)**2))
   }
   const f=ease(18,56,gap)*(1-ease(R*.73,R,r))
   if(f===0)continue
   const h=y+(fn(x,z,y,r)-y)*f
   field[l]=Math.round(10*(land?max(.8,h):h))
  }
 }
 for(const id of [2,10,20])change(id,id===20?395:550,(x,z,y,r)=>{
   const crest=ridges(x,z),outer=ease(75,210,r),shelter=id===20?.46:1
   const spine=135*pulse(x+(id===10?245:189),z+220,126,153)+102*pulse(x-208,z-(id===2?-78:148),98,165)
   return Math.min(Math.max(837,y),y+outer*shelter*(spine*(.54+.64*crest)+74*crest**3+55*wind(x,z)-14))
 })
 for(const id of [13,23,8])change(id,id===8?556:511,(x,z,y,r)=>{
   const bank=abs(x+.37*z+29*cos(.022*z)),dry=ease(71,158,r)
   const mesa=ease(54,102,bank)*(1-ease(103,216,bank))
   const dune=12*(1-abs(sin(x*.044+z*.019+wind(x*.6,z*.5))))**2
   return y+dry*((id===8?22:40)*mesa*(1+.47*sin(z*.022))+dune+wind(x,z)*19)
 })
 // Stream in the eastern part of the iron village, reed beds by the mill.
 change(18,218,(x,z,y,r)=>{
   const channel=x-46-6*sin(z*.036)*ease(15,80,abs(z))
   return y-(1-ease(4,17,abs(channel)))*(y-86.45)*ease(25,0,abs(x-46))*(1-ease(33,49,abs(z)))
 })
 // Narrow salt inlet to the west of the manor.
 change(14,170,(x,z,y,r)=>{
  const c=z-31-9*cos(x*.054),wash=(1-ease(8,30,abs(c)))*(1-ease(-78,-21,x))
  return y+(min(-1.4,y)-y)*wash
 },false)
 // East headland. A high spine extends from the old tower, with a
 // scalloped inlet on each side. Preserve the inland saddle and road.
 change(11,638,(x,z,y,r)=>{
   const edge=24+41*pulse(x-57,z*.023,45,49)+14*pulse(x-202,z*.03,41,34)
             +5.5*sin(.076*x)+4.7*cos(.182*x)+2.7*wind(x,z)
   const west=-.535*x+26,fan=246+z*.64+24*sin(z*.032)+16*wind(x,z)
   const reach=ease(0,55,fan-x)*ease(0,65,x+155+z*.56)*ease(west-7,west+49,z)
   if(!reach||z<12)return y
   const rough=12*wind(x,z)+3.6*sin(z*.205+x*.023)
   const shoulder=195-5.4*ease(12,37,z)-min(1,max(0,(z-26)/60))*8
   const cliff=ease(edge,edge+66+rough,z)
   const surf=-42+rough+8*cos(.035*z+.02*x)
   const face=min(y,shoulder+(surf-shoulder)*cliff+rough*cliff*(1-cliff))
   const weight=reach*ease(11,31,z)
   return y+(face-y)*weight
 },false)
 // A broken limestone reef around a deep blue opening. Navigation centre and
 // south-north dive corridor are deliberately below any ledge.
 change(21,303,(x,z,y,r)=>{
   const d=hypot(x,z*.89),a=Math.atan2(x,z)
   const ring=146+13*sin(a*5)+22*sin(a*3.0)
   const reef=(1-ease(10,59,abs(d-ring)))*ease(40,93,abs(x))*(.61+.22*cos(a*6)+.16*wind(x,z))
   return min(-4.8,y+min(83,(-y-4.9)*1.12)*reef)
 },false)
}

