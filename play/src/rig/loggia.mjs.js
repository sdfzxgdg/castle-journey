// Metres in the main room. +X looks over the starboard fan. dx/dy/dz
// locate the sill relative to cabin 4's *moving* pivot, before dressing.
export const landing52={x:3.54,z:-4.34,front:6.5,reveal:4.017,scale:.207,dx:.581,dy:.006,dz:.316}
export const scopePin=landing52.front+.059
export const planterPin=landing52.front+.138
export const cablePin=landing52.front-.079
// Core joinery is drawn at two levels of detail, from one cutting list.
export function galleryRails({box:B,oval:O,rod:R}){
 const {x,z,front:e}=landing52
 const walnut=0x754129,brass=0xe6ac54,iron=0x38312d,plank=(e-x+.125)/14
 B((x+e+.08)/2,-.08,z,e-x+.08,.077,3.47,0x3f2b22)
 const grain=[0x865137,0x804832,0x8b5537,0x824f36,0x844933]
 for(let i=0;i<14;i++)B(x-.045+plank*(i+.5),0,z,plank-.005,.11,3.45,grain[i%5])
 for(const s of [-1,1]){
  const a=s>0?3.693:3.53,b=e+.09,c=z+s*1.67
  B((a+b)/2,.94,c,b-a,.095,.105,walnut)
  B((a+b)/2,.123,c,b-a,.07,.051,iron,'iron')
  for(let i=0;i<12;i++){
   const u=3.68+(e-3.68)*i/11
   R([u,.06,c],[u,.95,c],i===5?.041:.025,iron)
  }
  const p=z+s*1.594
  R([3.65,2.49,p],[cablePin,.167,p],.029,iron)
  R([3.65,2.49,p],[3.79,2.3726,p],.052,brass)
  R([e-.068,.129,p],[e-.068,1.18,p],.039,0x563327,'oak')
  O(e-.069,1.225,p,.068,.076,.068,brass,'iron')
 }
 for(let i=-7;i<=7;i++){
  const c=z+i*.239
  R([e,.04,c],[e,.94,c],i%7?.023:.056,iron)
  if(i%7===0)O(e,1.005,c,.073,.099,.073,brass,'iron')
 }
 B(e,.932,z,.094,.085,3.44,walnut)
 B(e,.11,z,.097,.1,3.44,iron,'iron')
}

// Built directly into the same dwelling batch as its wall and roof. It
// inherits the real inertia, folding, float and reassembly transforms.
export function fitLoggia(parent,pivot,{box,anchor,tube,ell}){
 const {x,z,front:e,dx,dy,dz,scale,reveal:a}=landing52
 const g=anchor(parent,pivot.x+dx-x*scale,pivot.y+dy,pivot.z+dz-z*scale)
 g.scale.setScalar(scale)
 g.userData.joinery='outboard'
 const B=(X,y,Z,w,h,d,c)=>box(g,c,X,y,Z,w,h,d)
 const R=(a,b,r,c)=>tube(g,c,a,b,r,r,7)
 const O=(x,y,z,w,h,d,c)=>ell(g,c,x,y,z,w,h,d,7,4)
 const iron=0x443432,oak=0x673b2b,copper=0xac583a,gold=0xc49b56
 // Tapered brackets join the outboard corners to the masonry, with
 // the upper return edged by a projecting copper drip and eave.
 for(const s of [-1,1]){
  const q=z+1.58*s
  R([x-1.83,-1.77,q],[e-.33,-.15,q],.084,iron)
  R([x-1.86,-1.01,q],[e-.94,-.15,q],.067,oak)
  B((x-1.86+e)/2,-.13,q,e-x+1.94,.146,.203,iron)
  B(a-1,1.392,z+s*1.611,1.94,2.832,.122,oak)
  B(a-.12,1.39,z+s*1.223,.18,2.78,.883,0x984e36)
  for(let i=0;i<5;i++)B(a-.015,.345+i*.48,z+s*1.224,.036,.041,.859,oak)
  for(const f of [.81,1.629])B(a+.003,1.405,z+s*f,.12,2.84,.121,oak)
  R([a+.01,2.047,q],[a+.579,2.685,q],.061,oak)
  for(const h of [.2,1.38,2.43])O(a+.084,h,q,.03,.041,.041,gold)
 }
 B(a-.51,2.824,z,2.36,.123,3.82,oak)
 for(let i=-5;i<=5;i++)B(a-.534,2.922,z+i*.337,2.44,.104,.329,i%2?copper:0x91402f)
 B(a+.701,2.856,z,.107,.146,3.87,0x633020)
 R([a+.789,2.836,z-1.941],[a+.789,2.836,z+1.941],.048,gold)
 // Outside-only fittings. The close interior pass owns the doorway,
 // detailed ironwork, moving spyglass and plant baskets.
 const first=g.children.length
 B(a-.177,1.401,z,.082,2.795,1.788,0x2b2625)
 for(let i=-1;i<=1;i++)B(a-.105,1.529,z+i*.51,.052,1.982,.47,i===0?0xd68c45:0x8b562c)
 for(const h of [.46,1.835,2.48])B(a-.063,h,z,.043,.068,1.646,oak)
 galleryRails({box:B,rod:R,oval:O})
 R([scopePin,.89,z-.017],[scopePin,1.35,z-.017],.034,copper)
 R([e-.11,1.337,z-.017],[e+.378,1.337,z-.017],.072,gold)
 for(const s of [-1,1]){
  const q=z+s*1.002
  O(planterPin,.724,q,.186,.167,.186,copper)
  O(planterPin,.913,q,.227,.159,.224,0x516332)
 }
 for(let i=first;i<g.children.length;i++)g.children[i].userData.outerRail=true
}
 
// Taken at the *glass*, not the brass sill or roof tile. Two narrow outer
// lights, paired centre panes, and a continuous sight line below the transom.
export const pilotSash={yaw:.053,list:-.032,z:2.17,low:1.02,high:2.54,middle:1.78,
 post:1.42,jamb:2.53,transom:2.481,scale:.293,face:.457,axis:.446,cut:.486}
export function frontWindow(a,glow,{box,ell,tube,trim,blue,bone,wood,light,brass}){
 const k=pilotSash,H=(y)=>k.axis+(y-k.middle)*k.scale,U=x=>x*k.scale,f=k.face
 const h=H(k.high)-H(k.low),p=U(k.post),w=U(k.jamb)
 const B=(x,y,z,d,h,t,c)=>box(a,c,x,y,z,d,h,t)
 const band=H(k.transom)
 for(const s of [-1,1]){
  // Keep the old cream reveals and blue glass, spaced to the real helm.
  for(const [center,width] of [[p/2,p],[.5*(p+w),w-p]]){
   B(s*center,k.axis,f-.041,width+.017,h+.044,.049,trim)
   B(s*center,k.axis,f-.016,width-.031,h,.021,glow&&s<0&&width===p?light:blue)
  }
  for(const x of [p,w]){
   B(s*x,k.axis,f+.003,.041,h+.054,.043,wood)
   B(s*x,k.axis,f+.021,.029,h+.012,.014,bone)
  }
  B(s*(p+w)/2,k.axis,f+.013,.014,h,.012,bone)
  B(s*(p+w)/2,H(1.851),f+.015,w-p,.017,.012,bone)
  B(s*p*.5,H(1.055),f+.018,p,.025,.021,bone)
 }
 // A flush external glazing join. It casts no timber post across the helmsman's sight.
 B(0,k.axis,f+.012,.015,h,.014,bone)
 B(0,band,f+.011,w*2,.012,.017,bone)
 // This projecting drip, its inclined stays and both brass finials are
 // visible from inside as well as from orbit. No stand-in outdoor scene.
 B(0,H(k.low)-.019,f+.058,w*2+.11,.041,.215,wood)
 B(0,H(k.low)-.008,f+.163,w*2+.132,.041,.019,trim)
 B(0,H(k.high)+.042,f+.064,w*2+.176,.064,.228,wood)
 B(0,H(k.high)+.041,f+.178,w*2+.193,.057,.021,0x693622)
 for(const s of [-1,1]){
  const x=s*(w-.032),y=H(k.low)
  tube(a,trim,[x,y-.017,f+.157],[x,H(k.high)+.029,f+.171],.014,.014,9)
  for(const y0 of [y+.04,H(k.high)-.058])ell(a,brass,x,y0,f+.161,.023,.028,.023,9,5)
  tube(a,wood,[x,y-.139,f-.032],[x,y-.053,f+.158],.023,.017,8)
  tube(a,brass,[x,H(k.high)-.111,f+.161],[x-s*.15,H(k.high)+.019,f+.174],.01,.01,7)
 }
}
