// Details stay in a handful of shared batches. Only the hoist and the
// hull move independently. All plan distances are metres from the stop.
import {batch,shade,cos,sin,PI,tau} from '../sculpt.mjs.js'
export const iron=0x2f393b,ore=0x793e2b,steel=0x4c6668,zinc=0x98a8a2,
 ochre=0xc38637,wax=0xd6b77b,tar=0x3c2c25,oak=0x935533,pale=0xe7dfbd
export function districtParts(o,title,finish=o.mat.trim){
 const skin=batch(),close=batch()
 function done(){
  const mesh=skin.attach(o.frame,finish,title,true)
  const fine=close.attach(o.frame,finish,title+'・細工',true)
  o.plans.push((d2,q)=>{
   if(mesh){mesh.visible=d2<(q?620:403)**2;mesh.castShadow=d2<273**2}
   if(fine){fine.visible=d2<(q?190:124)**2;fine.castShadow=d2<102**2}
  })
 }
 return [skin,close,done]
}
// A waxed cord laid into a squat pile, ending in a short loose tail.
export function hawser(b,x,y,z,r=.64,tone=0xc79159,n=4){
 let a
 for(let i=0;i<=n*12+2;i++){
  const f=i/12,k=f*PI*2,R=r*(.72+.074*f)
  const p=[x+R*cos(k),y+.058+f*.057,z+R*sin(k)*.88]
  if(a)b.beam(a,p,.046,tone,4,.046,false)
  a=p
 }
}
// Spool axis runs across the track. The flanges are separate, so a
// winch or pulley can be read even with the camera against the plinth.
export function sheave(b,x,y,z,r,w,fill=iron,flange=steel,n=12){
 const bnd=(a,b1,R,t)=>b.beam([x+a,y,z],[x+b1,y,z],R,t,n)
 bnd(-.5*w,.5*w,r*.78,fill)
 bnd(-.62*w,.62*w,r*.24,iron)
 for(const k of [-1,1])bnd(k*w*.425,k*w*.53,r,flange)
}
// Strapped cargo. At landing height the deck grate and corner cleats
// anchor the slings. No bracing floats through the sides of the case.
export function bundle(b,x,y,z,w,h,d,col=oak){
 b.box(x,y+h*.5,z,w,h,d,col)
 for(const k of [-1,1]){
  const X=x+k*.327*w
  b.box(X,y+h*.5,z,.104,h+.037,d+.046,iron)
  for(const s of [-1,1]){
   const Z=z+k*(d*.5+.026)
   b.box(x+s*(.5*w-.117),y+h*.5,Z,.163,h,.071,shade(col,1.48))
   b.box(x,y+h*(s>0?.935:.065),Z,w-.052,.117,.094,shade(col,1.28))
  }
 }
}
// Reuse the existing steps of the wharf. Open across the middle, with
// tied piles and rubbing strakes under the first planks, not a new floor.
export function abutment(o,wharf,b,n,color=0x825137){
 const {u:x,v:z,width:w,dir,at}=wharf
 for(const k of [-1,1]){
  const U=x+k*(w/2+.22),Y=at(0)
  const R=t=>[U,at(t)-.36,z+t*dir]
  for(let j=0;j<6;j++){
   const a=j*2.4,c=a+2.4
   b.beam(R(a),R(c),.243,0x594134,5)
   b.beam([U,Math.min(o.y(U,z+a*dir)-.55,at(a)-.97),z+a*dir],R(a),.217,color,7,.199)
   if(j>0)n.beam([U,at(a)-1.37,z+a*dir],R(c),.11,color,5)
  }
  for(const t of [0,6.8,13.5]){
   const Z=z+dir*t,B=at(t),L=B+(t===0?1.13:.74)
   b.beam([U,Math.min(o.y(U,Z)-.62,B-2),Z],[U,L,Z],.313,color,8,.249)
   b.beam([U,L-.17,Z],[U,L-.092,Z],.272,iron,9)
   n.beam([U,L-.358,Z],[U,L-.217,Z],.273,wax,9)
   o.solid(U,Z,.284,B-1,L)
  }
  // Sloping stone slips retain the embankment without covering the landings.
  const p=(u,v,h=.067)=>[U+k*u,o.y(U+k*u,z-dir*v)+h,z-dir*v]
  for(let j=0;j<6;j++){
   const D=j*.84
   const a=p(-.42,D),c=p(-.42,D+.77),d=p(.59,D+.77),e=p(.59,D)
   b.quad(a,c,d,e,0xa39682,.77+.19*cos(j*2.64))
   for(const [lo,hi] of [[e,d],[a,c]])b.quad(lo,hi,[hi[0],hi[1]-.33,hi[2]],[lo[0],lo[1]-.33,lo[2]],0x816e5a)
  }
  o.mark(U,z,1.17,6.6,.53)
 }
}

