// Where upland tracks meet rock. Stones break along bedding planes,
// bushes take root in the sheltered crease below them. Shared meshes,
// metre-based anchor points and an unbroken strip for the travelled way.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
import {leaves} from './canopy.mjs.js'
import {height,waterY} from '../atlas.mjs.js'
import {bankAt,trackAt,trackWidth} from './country77-routes.mjs.js'
const {min,max,sin,cos,sqrt,hypot,abs,floor,atan2}=Math
const saturate=n=>min(1,max(0,n))
export function shelf77(){
 const b=batch(),r=random(402)
 // Low, offset benches. A dark recessed bedding joint below a paler,
 // broken top edge, with scree chipped off on the downhill side.
 function slab(x,y,z,L,H,D,tilt,seed){
  const sides=7,poly=[],spall=[]
  for(let i=0;i<sides;i++){
   const a=(i+.33)*tau/sides+.231*(r()-.5),pitch=.642+.556*r()
   poly.push([Math.sign(cos(a))*abs(cos(a))**.63*pitch,Math.sign(sin(a))*abs(sin(a))**.67*pitch])
   spall.push(.587+.678*r())
  }
  let last
  for(const [h,width,grey,light] of [[-.59,1.08,0x917567,.58],[.34,1.01,0xb1a294,.88],[.426,.93,0xbaaa8f,.86],[.472,.975,0x988c80,.788],[.764,.90,0xdbc8ae,1],[.92,.816,0xf9ebce,1.08]]){
   const line=poly.map(([u,v],i)=>b.pt(x+u*width*L+tilt*h,y+H*h*spall[i]+u*H*.206,z+v*D*width+tilt*u,grey,light*(.91+.12*sin(i+seed))))
   if(last)b.band(last,line)
   else for(let j=1;j<sides-1;j++)b.idx.push(line[0],line[j],line[j+1])
   last=line
  }
  const crown=b.pt(x+tilt,y+H*.953,z,0xffecd3,1.06)
  for(let i=0;i<sides;i++)b.idx.push(crown,last[(i+1)%sides],last[i])
 }
 slab(-.043,0,.109,.704,.744,.397,.044,1)
 slab(.438,-.038,-.174,.336,.621,.186,-.026,3)
 slab(-.341,-.014,-.266,.428,.466,.14,-.043,5)
 slab(-.618,.007,.13,.232,.476,.308,.068,8)
 return b.geometry()
}
export function brush77(){
 // Pair sprays along branching canes. Blend normals in the crown, keep
 // woody growth close to the centre and expose a ragged windward edge.
 const b=batch(),r=random(4549),uv=[]
 const post=(x,y,z,u,v,c,f)=>{
  const n=b.pt(x,y,z,c,f);uv.push(u,v);return n
 }
 for(let k=0;k<13;k++){
  const a=k*2.4,rim=sqrt((k+.1)/13),X=cos(a)*rim,Z=sin(a)*rim
  const H=1.034-.37*rim+.128*r()+.079*sin(a*2.7)
  for(let j=0;j<5;j++){
   // Root each spray along an arch, with opposing lateral shoots
   // and one upright leader. Outer growth turns over under its own weight.
   const angle=a+(j===4?0:j%2?.81:-.86)+.56*(r()-.5),dx=cos(angle),dz=sin(angle)
   const f=.097+.156*j,span=(.157+.113*r())*(j===4?.67:1)
   const spread=.052+.74*f*f+.116*f
   const x=X*spread+.14*f*f,z=Z*spread,y=(f-.041)*H-.086
   const len=(.223+.169*r())*(j===4?.883:1),tone=(.68+.51*f)*(.872+.27*r())
   const tip=H*(j===4?.47:.34),h=j===4?0xcddd80:j<2?0x879749:0xa8bf67
   const drop=tip*rim*(j===4?.12:.49),roll=span*.18*sin(k+j*2.4)
   const curl=.71*span,u=x+dx*len+.039,w=z+dz*len
   const base=post(x-dz*span,y,z+dx*span,0,0,h,tone*.45)
   post(x+dz*span,y,z-dx*span,1,0,h,tone*.47)
   post(x-dz*span+dx*len*.49,y+tip*.691,z+dx*span+dz*len*.49,0,.54,h,tone*.75)
   post(x+dz*span+dx*len*.49,y+tip*.65,z-dx*span+dz*len*.49,1,.54,h,tone*.82)
   post(u-dz*curl,y+tip-drop+roll,w+dx*curl,0,1,h,tone)
   post(u+dz*curl,y+tip-drop-roll,w-dx*curl,1,1,h,tone*1.07)
   for(let v=base;v<base+4;v+=2)b.idx.push(v,v+1,v+2,v+1,v+3,v+2)
  }
 }
 const g=b.geometry(),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.set(p.getX(i),.66+p.getY(i)*.37,p.getZ(i)).normalize()
  n.setXYZ(i,v.x,v.y,v.z)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g
}
export function shrubLeaf77(base){
 // Share the game's oak-leaf atlas without touching its common material.
 const paint=base.clone()
 paint.map=leaves('Oak').map;paint.alphaTest=.329
 paint.onBeforeCompile=base.onBeforeCompile;paint.customProgramCacheKey=()=> 'roads-thorn77'
 return paint
}
const moss=[0x9da477,0xbeb999,0xc2b893,0x98a083],sand=[0xf1ceaa,0xe0ad8a,0xe9bd8b,0xf0c895],slate=[0xaaaba8,0xb3b8bc,0xbbc1bd,0xa0aba3]
const leaf=[0x99bc89,0xf2e89a,0xbac686,0xfff1ab],pine=[0xc1d1ab,0x87bba7,0x97aeaf,0x99aa9a]
// Store parent locations once when placing accepted free-standing trees.
// The canopy masking around towns and the old growth forest is unchanged.
export function woodlots77(){
 const cells=new Map()
 function record(x,z,h,pine){
  const id=floor(x/24)*1024+floor(z/24)
  if(!cells.has(id))cells.set(id,[])
  cells.get(id).push([x,z,h,pine])
 }
 return {cells,record}
}

// Only for the outer, 24 m residency band. Every patch is regenerated
// from its own cell, independent of draw order, time and quality.
export function margin77(i,j,sites,tended,woodlots,rows){
 const X=(i+.5)*24,Z=(j+.5)*24
 const r=random((Math.imul(i+437,29748117)^Math.imul(j+713,3897757))>>>0)
 const dry=saturate((X-3550)/540)*saturate((2010-Z)/460)*saturate((8780-X)/810)
 const seed=woodlots?.get(i*1024+j)
 const chest=height(X,Z)
 if(chest<1.8||chest>413||chest-waterY(X,Z)<.6)return
 function place(x,z,sz,shade,shrub,conifer,flag){
  if(bankAt(sites,x,z)<r()||tended(x,z))return
  const y=height(x,z),close=y-waterY(x,z)
  if(close<.64||y>414||shrub&&(y>358||dry>.67))return
  const gap=trackAt(sites,x,z)-trackWidth(x,z)
  if(gap<sz*1.29+.542)return
  const gx=height(x+.5,z)-height(x-.5,z),gz=height(x,z+.5)-height(x,z-.5)
  const slope=hypot(gx,gz)
  if(slope>1.22||shrub&&slope>.57)return
  if(shrub){
   const tint=(conifer?pine:leaf)[shade],L=(.69+.51*r())*sz
   const H=min(1.31,(.74+.394*r())*sz)
   const a=tau*r(),dark=(flag?.84:.94)*(.842+.218*r()),D=L*(.669+.404*r())
   rows.push([13,x,y,z,L,H,D,a,tint,dark,57+r()*19,gx,gz])
   // Branch and billowy leaf rows share an origin and a colour family.
   // Work the canes in real geometry only within a few steps.
   rows.push([7,x,y,z,L*.67,H*.94,D*.69,a,tint,dark,18+13*r()])
  }else{
   if(slope<.125&&dry<.28&&y<283)return
   const tint=(dry>.42?sand:y>263?slate:moss)[shade],L=sz*(1.03+.41*r())
   const H=min(.153,.059+.078*sz),D=L*(.249+.372*r())
   const ang=atan2(gx,gz)+.51*(r()-.5)
   // Reject boulders bridging a sharp change in grade. The central pad
   // stays embedded, and the sloping crest never covers the trail.
   const u=cos(ang)*L*.79,v=-sin(ang)*L*.79,w=sin(ang)*D*.55,q=cos(ang)*D*.55
   if(max(abs(height(x+u,z+v)-y-gx*u-gz*v),abs(height(x-u,z-v)-y+gx*u+gz*v),
      abs(height(x+w,z+q)-y-gx*w-gz*q),abs(height(x-w,z-q)-y+gx*w+gz*q))>H*.593)return
   rows.push([12,x,y,z,L,H,D,ang,tint,.765+.257*r(),47+24*r(),gx,gz])
  }
 }
 if(seed&&dry<.61)for(const [x,z,h,fir] of seed){
  // A dense side and a thinner sunny side. Sparse openings are retained.
  const angle=tau*r(),reach=h*(.131+.135*r()),c=floor(4*r())
  const count=4+floor(12*r())
  for(let k=0;k<count;k++){
   const a=angle+(r()-.5)*(k%5?2.98:5.94),w=h*.054+sqrt(r())*reach
   place(x+w*cos(a),z+w*sin(a),(.561+.834*r())*(1.-.211*w/reach),c,r()>.147,fir,true)
  }
 }
 const n=dry>.3?8:5
 for(let m=0;m<n;m++){
  const x=X+(r()-.5)*24,z=Z+(r()-.5)*24
  const shrub=dry<.47&&chest<342&&r()>.61
  const size=shrub?.314+.427*r():.394+1.18*r()
  const a=tau*r(),c=floor(4*r()),q=shrub?4+floor(5*r()):2+floor(4*r())
  if(shrub&&sin(.123*x+.08*z)+cos(.069*x-.089*z)<-.41)continue
  for(let k=0;k<q;k++){
   const s=k*2.4+a,rad=k?sqrt(k)*size*(.412+r()*.89):0
   place(x+cos(s)*rad,z+sin(s)*rad,size*(k?.393+.658*r():1),c,shrub,chest>167,false)
  }
 }
}

