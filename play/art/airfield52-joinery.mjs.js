// Coordinates are in the workshop, z decreasing out onto the field.
// Keep the original leaves, trolley centres and all parcel boundaries.
const steel=0x434540,worn=0x948975,oak=0x765032
function head(b,x,y,z,r){
 // Six flats and a worn rim, with the unexposed back left open.
 const ring=[]
 for(let i=0;i<6;i++){
  const u=r*Math.cos(i*Math.PI/3),v=r*Math.sin(i*Math.PI/3)
  ring.push(b.pt(x+u,y+v,z,steel),b.pt(x+.81*u,y+.81*v,z-r*.49,worn))
 }
 for(let i=0;i<12;i+=2){
  const j=(i+2)%12
  b.idx.push(ring[i],ring[i+1],ring[j],ring[j],ring[i+1],ring[j+1])
  if(i>=2&&i<10)b.idx.push(ring[1],ring[i+3],ring[i+1])
 }
}
export function slider52(w,n,x,z,span){
 // Sawn brace with horizontal end cuts seated in both rails. The old
 // circular pole ended in air on the outer face of the kick plate.
 const d=span*.5-.35
 const q=(s,t,r)=>[x+d*s+t*.177,s>0?4.535:.36,z-r]
 const A=(s,t)=>q(s,t,.132),B=(s,t)=>q(s,t,.221)
 w.quad(B(-1,-1),B(1,-1),B(1,1),B(-1,1),0x976443)
 for(const s of [-1,1]){
  const a=s,b=-s
  w.quad(A(a,s),A(b,s),B(b,s),B(a,s),s>0?0x493323:0xb07f52)
 }
 // Roller channel immediately below each pair of factory wheels.
 w.box(x,7.563,z-.446,span-.012,.069,.207,steel)
 w.box(x,7.487,z-.263,span-.012,.09,.356,0x564032)
 for(const s of [-1,1]){
  const c=x+s*.356*span
  w.box(c,7.719,z-.227,.258,.42,.288,steel)
  // The vertical plank bears on the face boards, not the brace.
  const u=x+s*.233*span
  n.box(u,3.02,z-.159,.2,2.92,.051,oak)
  const h=x+s*(span*.5-.39)
  // Back each wrought strap into a timber cleat. Bolts pass through
  // the existing straps, and the lower handle foot reuses the first.
  for(let k=0;k<3;k++){
   const y=1.1+1.41*k
   n.box(x+s*span*.39,y,z-.163,span*.199,.121,.064,0x5e4030)
   head(n,x+s*span*.313,y,z-.312,.032)
   if(k)head(n,h,y,z-.312,.03)
  }
  n.box(h,1.667,z-.164,.137,.236,.061,steel)
  head(n,h,1.746,z-.193,.026)
  n.beam([h,1.103,z-.372],[h,1.632,z-.372],.031,steel,8)
  for(const [y,r] of [[1.103,.287],[1.632,.186]]){
   n.beam([h,y,z-r],[h,y,z-.386],.053,steel,7,.043)
   head(n,h,y,z-.385,.032)
  }
  n.beam([h,1.185,z-.372],[h,1.55,z-.372],.035,0x876346,8,.034,false)
  // Small folded shoe carries the bottom stile into the sliding guide.
  n.box(h,.206,z-.291,.208,.244,.042,0x50473e)
  head(n,h,.253,z-.31,.033)
 }
 n.box(x,.049,z-.196,span-.026,.078,.222,0x49382b)
 n.box(x,.055,z-.317,span-.018,.102,.028,steel)
}
// A wheel needs a continuous running surface. The former wood blocks
// projected through the head. Timber now seats under the rail instead.
export function trolley52(w,n,x){
 w.box(x,.009,90.7,.14,.034,42.68,0x473f36)
 w.box(x,.033,90.7,.103,.018,42.68,0x645f53)
 n.box(x,.042,90.7,.062,.003,42.667,worn)
 for(let j=0;j<23;j++){
  const z=70+j*1.82
  n.box(x,.011,z,.342,.03,.142,j%4?0x785337:0x69472d)
  for(const s of [-1,1]){
   const u=x+s*.096
   n.box(u,.031,z,.084,.013,.089,steel)
  }
 }
}
