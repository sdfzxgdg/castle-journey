// Sections of the three original radial gates, local to soundGarden.
// The tips and the sloping arch itself are left in the parent module.
import {sin,cos,tau,PI,min,max} from '../sculpt.mjs.js'
import {height,block} from '../atlas.mjs.js'
const X=8040,Z=4690
export const floor77=(u,v)=>height(X+u,Z+v)
const registered=new WeakSet()
export function piers77(){
 const posts=[]
 for(let j=1;j<4;j++)for(const s of [-1,1]){
  const c=cos(.5*PI*j),d=sin(.5*PI*j)
  const foot=(u,w)=>[(46+w)*d+s*u*c,(46+w)*c-s*u*d]
  for(let k=0;k<3;k++){
   const [x,z]=foot(9.27+k*1.1,k)
   posts.push({x,z,j,k,base:-76,top:-39-k,bronze:false,core:j===2?k===0:k===2})
  }
  for(let i=0;i<5;i++){
   const [x,z]=foot(13+i*1.9,2.45)
   posts.push({x,z,j,k:i,base:-74,top:-38+7*cos(i*.78),bronze:true,core:false})
  }
 }
 return posts
}
// The colonnade from crossings protects the column centres, but the
// innermost edges of the north gate and the two lateral outer shafts
// extend past that older cylinder. These permanent tapered sections are
// registered once, before save validation and regardless of render LOD.
export function registerShafts77(garden,posts){
 if(!garden||registered.has(garden))return
 registered.add(garden)
 for(const {x,z,base,top,core} of posts){
  const under=floor77(x,z)-.41
  if(!core){
   // The old lamps start at a fixed altitude even on a sloping bottom.
   if(under+.41<base)block(X+x,Z+z,.989,under,base+.038)
   continue
  }
  const at=t=>base+(top-base)*t
  // Inscribe each section in the smaller upper ten-gon. Neither the
  // corners nor the taper generate a second, invisible collision sleeve.
  const slices=8
  for(let k=0;k<slices;k++){
   const lo=k?at(k/slices):under,hi=at((k+1)/slices)
   if(hi>lo)block(X+x,Z+z,(1.1-.49*(k+1)/slices)*cos(PI/10),lo,hi)
  }
 }
}
const limestone=0x778e82,dark=0x244b51,bronze=0x997141,brass=0xc69854,jade=0x3d7872
// A continuous turned profile with a chamfered sill embedded all around
// its circumference. The last ring overlaps the actual original tenon.
export function bases77(b,posts){
 for(const {x,z,j:axis,k,base,bronze:outer,top} of posts){
  const y=max(base+.087,floor77(x,z)+.527),rad=outer?1.12:1.1
  const shaft=v=>rad+(v-base)*((outer?.84:.61)-rad)/(top-base)
  const nib=outer?jade:limestone
  let prev
  const rows=[[1.002,null,dark,.47],[.997,-.41,dark,.694],[1,-.328,nib,.827],
    [.958,-.253,nib,1.117],[.953,-.15,jade,.857],[1,.024,bronze,.83],[1,.129,brass,1.06],
    [.991,.151,bronze,.971],[.979,.27,nib,1.027],[.912*shaft(y+.361)/rad,.361,nib,.77]]
  for(const [r,h,c,l] of rows){
   const rim=[]
   for(let i=0;i<16;i++){
    const a=tau*i/16,stretch=r*(1+.009*sin(5*a+k))
    const u=x+stretch*rad*cos(a),v=z+stretch*rad*sin(a)
    const F=floor77(u,v)
    const level=h===null?F-.49:max(F-.24,y+h)
    rim.push(b.pt(u,level,v,c,l*(.91+.079*sin(a*3+z)+.047*cos(x+a*4))))
   }
   if(prev)b.band(prev,rim)
   prev=rim
  }
  // Recessed bronze tracing follows the change in shaft diameter.
  if(outer)continue
  // Glass rods in the existing gate lean outward by .77 m. Each collar
  // uses the real taper so its brackets pass through the rod and seat
  // against the shaft even where the stone is narrower than the light.
  const dx=sin(axis*PI/2),dz=cos(axis*PI/2)
  const point=(r,y,s=0)=>[x+r*dx+s*dz,y,z+r*dz-s*dx]
  for(const d of [2.76,8.53,21.7]){
   const h=top-d
   b.beam([x,h-.163,z],[x,h+.112,z],shaft(h)+.089,bronze,12,shaft(h)+.11,false)
   b.beam([x,h+.112,z],[x,h+.174,z],shaft(h)+.114,brass,12,shaft(h)+.092,false)
   b.beam(point(.77,h-.173),point(.77,h+.118),.207,brass,8,.229,false)
   for(const sign of [-1,1])b.beam(point(.46,h-.91,sign*.32),point(.849,h-.11,sign*.085),.071,jade,5,.081,false)
  }
  for(const sign of [-1,1]){
   const Q=(h,r)=>point(shaft(h)*.765*r,h,sign*shaft(h)*.643*r)
   b.beam(Q(top-21.67,1.04),Q(top-8.38,1.039),.067,bronze,5,.046,false)
   b.beam(Q(top-8.38,1.039),Q(top-2.78,1.048),.047,brass,5,.071,false)
  }
  for(const turn of [y+1.12,top-5.241,top-.518]){
   for(const [h,R,col] of [[0,.088,dark],[.154,.063,bronze],[.245,.047,brass]]){
    const Y=turn+h
    b.beam([x,Y,z],[x,Y+R,z],shaft(Y)+.044,col,12,shaft(Y+R)+.036,false)
   }
  }
  const z0=top-5.018,z1=top-.402
  for(let j=0;j<7;j++){
   const t=j*tau/7+.21*k
   const Q=(level,a)=>[x+cos(a)*shaft(level),level,z+sin(a)*shaft(level)]
   for(let sign of [-1,1]){
    const foot=Q(z0,t),a=Q(z1-1.534,t+.119*sign),head=Q(z1,t+.31*sign)
    b.beam(foot,a,.054,j%2?bronze:jade,5,.042,false)
    b.beam(a,head,.047,brass,5,.081,false)
   }
  }
 }
}
