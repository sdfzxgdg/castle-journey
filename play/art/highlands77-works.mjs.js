// Mates to the ten-sided flues and braced headframes in places.mjs.
// Nothing is placed across the main track or the stair landing.
const {sin,cos,PI}=Math
const iron=0x403831,steel=0x635954,cast=0x352f2b,wood=0x845131,rust=0x81503c,grease=0x211f1d
function flue({metal:b,H},x,z,h){
 const Y=H(x,z)
 const radius=y=>3.65-1.25*(y+5)/(h+5)
 function tier(y,d,bump,col){
  const p=(i,t,r)=>[x+cos(i*PI/5)*r,Y+t,z+sin(i*PI/5)*r]
  for(let j=0;j<10;j++){
   const lo=radius(y)+bump,hi=radius(y+d)+bump
   b.quad(p(j,y,lo),p(j,y+d,hi),p(j+1,y+d,hi),p(j+1,y,lo),col,.94+.056*sin(8*j))
   b.quad(p(j,y+d,hi),p(j,y+d,hi-bump-.026),p(j+1,y+d,hi-bump-.026),p(j+1,y+d,hi),col,1.17)
   if(y>0)b.quad(p(j,y,lo),p(j+1,y,lo),p(j+1,y,lo-bump-.026),p(j,y,lo-bump-.026),col,.6)
  }
 }
 tier(-.21,.98,.011,0x48433e)
 tier(.77,.194,.032,0x736658)
 tier(.964,1.956,.016,0x694437)
 tier(2.92,.129,.053,0x493831)
 tier(3.049,.26,.098,0x866d56)
 tier(3.309,.14,.044,0x725643)
 // Ash cleanout on the face towards the central apron.
 b.box(x,Y+1.242,z+3.305,1.803,1.724,.157,iron)
 b.box(x,Y+1.231,z+3.392,1.513,1.517,.082,grease)
 for(const s of [-1,1]){
  b.box(x+s*.36,Y+1.216,z+3.445,.679,1.334,.047,steel)
  for(const j of [-1,1])b.box(x+s*.474,Y+1.22+j*.42,z+3.493,.512,.089,.099,cast)
 }
 b.box(x,Y+1.22,z+3.488,.64,.089,.074,rust)
 // The old broad hoops stay in place. Stiffening collars between them
 // follow the taper, with lapped joints and hot-side rust staining.
 for(const k of [.222,.37,.517,.74]){
  const y=h*k
  tier(y,.234,.099,iron)
  tier(y+.235,.047,.117,0x8e7260)
  const Z=z+(radius(y)+.106)*cos(PI/10)
  b.box(x,Y+y+.11,Z,.57,.441,.123,cast)
  for(const s of [-1,1])b.beam([x+.17*s,Y+y+.11,Z+.045],[x+.17*s,Y+y+.11,Z+.107],.066,steel,6)
 }
 tier(h-.413,.35,.277,0x69473c)
}
function hoist({metal:b,H},x,z,h,w){
 const y=H(x,z),radius=w*.189,Y=y+h-radius-1.29
 const g=w*.376
 // Bearings, guide posts and cable are inside the original frame.
 for(const s of [-1,1]){
  const u=x+s*radius
  b.box(u,y+h*.896,z-1.036,.271,h*.131,.413,cast)
  for(const t of [-1,1]){
   const X=x+s*w*.466,Z=z+t*w*.466
   b.box(X,H(X,Z)+.273,Z,w*.111,1.037,w*.111,0x776655)
   b.box(X,H(X,Z)+.829,Z,w*.101,.148,w*.101,iron)
   b.box(u,y+h*.423,z+1.048*t,.121,h*.847,.174,steel)
  }
  b.box(x,y+h-1.219,z+s*.969,g*2,.457,.433,wood)
  b.box(x,Y,z+s*.98,.911,.857,.699,steel)
  b.beam([x,Y,z+s*.968],[x-s*g*.813,y+h-1.223,z+s*.968],.177,iron,5)
  b.beam([x,Y,z+s*.968],[x+s*g*.813,y+h-1.223,z+s*.968],.177,iron,5)
 }
 b.beam([x,Y,z-1.6],[x,Y,z+1.6],.372,grease,10)
 for(let i=0;i<24;i++){
  const point=(i,t,r)=>[x+r*cos(i*PI/12),Y+r*sin(i*PI/12),z+t]
  for(const t of [-.253,.253])b.beam(point(i,t,radius),point(i+1,t,radius),.143,rust,5,.143,false)
  if(i%2===0)b.beam(point(i,0,.23),point(i,0,radius),.129,steel,5,.091,false)
  if(i<12)b.beam(point(i,0,radius),point(i+1,0,radius),.058,grease,5,.058,false)
 }
 for(const s of [-1,1]){
  const u=x+s*radius,base=y+(s<0?h*.383:1.134)
  b.beam([u,Y,z],[u,base+2.72,z],.058,grease,6,.058,false)
  b.box(u,base+1.532,z,1.746,2.41,1.676,s<0?wood:steel)
  for(const dy of [.34,.87,2.672])b.box(u,base+dy,z,1.927,.135,1.782,iron)
  for(const t of [-1,1])b.box(u+.866*t,base+1.512,z,.114,2.543,1.764,iron)
  for(const t of [-1,1])for(const k of [.48,2.639])b.box(u,base+k,z+t*.921,.201,.238,.319,steel)
 }
 for(const t of [.251,.5,.749]){
  const q=w*(.5-.18*t),level=y+t*h
  for(const s of [-1,1]){
   b.box(x,level,z+s*q,2*q+.68,.398,.484,iron)
   b.box(x+s*q,level,z,.497,.374,2*q,iron)
  }
 }
}
export function foundry77(ctx){
 flue(ctx,-22,-41,40)
 flue(ctx,19,-41,50)
 hoist(ctx,-35.25,-49.1,48,14)
 hoist(ctx,0,-44,38,12)
}
// Coordinates match the original 22-run sluice in ore52-windlass.
// Keep the middle open. Clamp the guards over the existing edge beams.
export function drain77({metal:b,H,r,fall,chip}){
 const at=i=>[.54+1.263*sin(i*.086),-9.667-i*.492]
 for(let i=0;i<22;i++){
  const [x,z]=at(i),[u,v]=at(i+1)
  for(const s of [-1,1]){
   const p=(n,k,h)=>{
    const X=x+(u-x)*n+.215+s*(.215+k),Z=z+(v-z)*n
    return [X,H(X,Z)+h,Z]
   }
   const a=p(.51,.159,.005),d=.063+.077*r()
   b.quad(p(0,.02,-.017),p(0,d+.141,.011),p(1,d+.141,.011),p(1,.02,-.017),0x403932)
   chip(a[0],a[2],.262,.064+.045*r(),d,1.58+.09*r(),'slate',b)
   if(i%5===0||i===21){
    const [x0,y,z0]=p(0,0,.074)
    b.box(x0,y,z0,.133,.038,.128,iron)
    b.beam([x0,y+.018,z0],[x0,y+.039,z0],.037,steel,6)
   }
   if(i%2===1){
    const A=p(.4,.353,.002)
    fall(A[0],A[2],.988,.192,1.61,.063,14)
   }
  }
 }
}
