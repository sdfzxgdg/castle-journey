// The rock is cut by two families of joints. Bedding is discontinuous,
// thins out at the end of a spur and changes inclination around the cove.
// No random draw here advances the navigation/harbour layout stream.
import {random,cos,sin,tau,abs,min,max} from './sculpt.mjs.js'
const {exp,floor}=Math
function scrub(o,r,x,y,z,w,bloom,grow=0){
 const greens=[0x334c2b,0x647d2e,0x809438,0x98a446]
 const u=greens[floor(r()*4)],a=r()*tau
 o.plants.push(['Hedge',x,y-.21*w,z,w*1.34,w*.98,w,u,a])
 if(bloom)o.plants.push(['Blossom',x+w*.29,y+w*.05,z-w*.16,.86*w,.95*w,.86*w,0xff969e,a+.57])
 if(grow){
  const dx=cos(grow)*w,dz=sin(grow)*w
  const steps=2+floor(r()*5)
  let point=[x,y,z]
  for(let i=1;i<=steps;i++){
   const v=i/steps,size=w*(.74-.52*v),m=.48+.11*sin(a+i)
   const next=[x+dx*m+sin(a)*.17*w*v,y-w*i*.53,z+dz*m+cos(a)*.15*w*v]
   o.leaf.beam(point,next,w*.046,0x4c4d26,4,w*.034,false)
   o.plants.push([bloom&&i%3===0?'Blossom':'Ivy',...next,size,size*1.18,size,bloom&&i%3===0?0xfe818b:u,a+i])
   point=next
  }
 }
}
export function beds(o,x,z,w,d,h,rad,seed,small,green){
 const r=random((x*7689+z*37)|0),b=o.stone,N=rad.length,n=N*(small?2:3)
 const lim=min(w,d),dip=.032+r()*.076,xLean=cos(seed)*w*.114,zLean=sin(seed)*d*.103
 const leaves=random(19037+((x*5779+z*1327)|0))
 const phase=.23+.55*r()
 const shelf=phase<.48?.72:.647
 const surface=[0xe3c49b,0xe6d1b2,0xf0d8b0,0xdcc3a5,0xffe4b2]
 const tone=surface[floor(r()*5)]
 let last
 function row(v,scale,tint,c,ledge=0){
  const ring=[]
  for(let j=0;j<n;j++){
   const a=tau*j/n,k=j*N/n,l=floor(k),t=k-l
   const rib=(1-t)*rad[l]+t*rad[(l+1)%N]
   const g=abs(sin(5*a+v*.7+seed+.083*sin(11*a-v)))
   const joint=exp(-g*17),seam=exp(-abs(cos(12*a-v*.69-seed))*16)
   const q=.5+.5*sin(a*3+seed+v),facet=.041*sin(9*a+seed)+.021*sin(18*a+v*7)+.014*cos(28*a+seed)
   const furl=small?1.087-.23*v+.082*sin(a*3+seed)-.039*abs(cos(a*2)):1
   const size=scale*furl*(rib+facet+(.047*sin(a*6+seed)-.057*joint-.038*seam)+.027*sin(a*3+8*v)+.019*(r()-.5))
   const u=x+w*size*cos(a)+xLean*v,Z=z+d*size*sin(a)+zLean*v
   const slant=.45*sin(2*a+seed)+.25*sin(5*a-v)+.25*cos(7*a+v*3)
   const rise=min(1,max(0,v*5))*(dip*(u-x)-.046*(Z-z)+h*(.075*slant-.023*joint+.018*(r()-.5)))
   const step=small&&v>0?(.112*sin(3*a+seed)+.064*cos(4*a+seed)+.186*sin(a+seed))*v:0
   const Y=h*(v+step)+rise*(v>.89?.64:1)
   const light=(.86+.25*r())*(1-.45*joint-.18*seam)*tint
   ring.push(b.pt(u,Y,Z,c,light))
   if(!small&&ledge&&q>.18&&r()<(ledge===2?.38:.17)){
    const W=max(.63,min(7.7,lim*(.022+.059*r())))
    if(ledge===1||r()<.68)o.crags.push(['Chalk'+(11+j%2),u,Y-.6*W,Z,W*(1+r()*.77),W*(.53+.56*r()),W*.79,0xf4d5ad,-a+tau*.25,.057,-.07])
    if(green&&r()<(ledge===2?.92:.66))scrub(o,r,u,Y-.12*W,Z,W*(.62+r()*.78),r()<.29,r()<.52?a:0)
   }
   if(!small&&ledge&&green&&q>.21&&Y>11&&sin(4.3*a+seed+v)>.04&&leaves()<(ledge===1?.12:.185)){
    // Buckets of flowers colonise the full ledge before growing down it.
    // This seed is independent of stone geometry and the mooring layout.
    const width=max(.77,min(4.1,lim*(.067+.066*leaves())))
    const flowering=cos(4*a+seed)>.14||leaves()<.26
    scrub(o,leaves,u,Y+.06*width,Z,width,flowering,a||.001)
   }
   if(!small&&v>0&&v<.08&&j%6===0){
    const H=min(4.65,.093*lim)*(.53+r()*.55)
    o.crags.push(['Chalk'+(9+j%4),u,Y-.68*H,Z,H*1.38,H,H*.95,0xaf9681,a+.21])
   }
  }
  if(last)b.band(last,ring)
  last=ring
 }
 row(-8/h,1.07,.42,0x73665c)
 row(.004,.96,.58,0x8f8179)
 row(.064,.99,.67,0xb6a294)
 if(!small){
  row(.127,1.006,.99,tone)
  row(phase*.7,.968,.97,tone)
  row(phase*.7+.034,.932,.57,0xcda889)
  row(phase*.7+.057,1.016,.96,0xe2bf96,1)
 }else{
  row(.271,.97,.91,tone)
  row(.314,.89,.62,0xbea589)
  row(.348,.99,1.02,0xe6ceb0)
 }
 row(shelf,.964,1.04,tone)
 if(!small){
  row(shelf+.049,.942,.72,0xceaf95)
  row(shelf+.07,.986,1.08,0xf0d5a6,1)
 }
 row(.894,.917,.91,0xffe1b1)
 row(.978,.821,1.17,tone,2)
 row(1,.73,.85,green?0x7f8334:tone,2)
 row(1.009,.46,.87,green?0x61752d:0xd5b693)
 row(1.012,0,.99,green?0x969f46:tone)
}
export function shelter(o){
 const r=random(72418),b=o.stone,detail=random(79854),rim=random(70992)
 let last
 for(let i=0;i<=48;i++){
  const x=-109+i*4,side=Math.min(1,Math.abs((x+13)/96))
  const lip=10+13*max(0,1-(x/35)**2)+3.2*sin(x*.071)+2.3*sin(x*.186)+r()*1.17
  const roof=10.8+9.3*(1-side*side)+1.7*cos(.084*x)+.039*x
  const floor=o.y(x,28)
  const section=[[45,-3,.14],[30,Math.min(roof-3,floor+2),.20],[26,roof-3,.14],[lip+2,roof,.23],[lip,roof+1.8,.73],[lip+1,roof+3.2,1.07],[lip+5,roof+3.7,.47],[lip-.7,roof+5.1,.85],[lip-1,roof+8,1.18],[lip+5,roof+9.7,.68],[lip+4,roof+14,1.08],[lip+10,roof+18,1.12],[lip+19,roof+24,.62],[57,roof+30,.66]]
  const line=section.map(([z,y,l],k)=>b.pt(x,y,z,k<4?0x655965:k>10?0xbfb17c:0xe5bd8e,l*(.87+.23*r())))
  if(last)b.band(last,line,false)
  last=line
  o.lot(x,29,4.2,8,-1,roof)
  o.lot(x,(lip+39)/2,4.2,39-lip,roof,roof+8)
  o.lot(x,(lip+46)/2,4.2,36-lip,roof+8,roof+18)
  o.mark(x,24,6,18,.56)
  for(let j=0;j<3;j++){
   const off=j===0?2:7+j*4,rx=detail()*3+2,rz=1+detail()*4
   const ry=j===0?1.5+detail()*.84:2+detail()*4
   o.crags.push(['Chalk'+(9+(i+j)%4),x,roof+off+sin(i)*.46,lip+max(0,off-8)*.41,rx,ry,rz,j?0xffdfa4:0xc5a68c,.09*cos(x),.16*sin(x),.14*cos(x)])
  }
  if(cos(x*.103)>.23||sin(x*.22)>.64){
   scrub(o,rim,x,roof+7.25,lip-1,2.4+rim()*1.78,cos(x*.083)<.48,-1.54)
   if(rim()<.45)scrub(o,rim,x,roof+13.67,lip+2.84,2.79+rim()*2.44,true,-1.63)
  }
  if(detail()<.74)scrub(o,detail,x,roof+8.7,lip-.68,1.24+detail()*1.81,detail()<.41,-1.49)
  if(i%2===0)scrub(o,detail,x,roof+17.2,lip+7,3.8+detail()*2,false)
 }
}

// A cut through the side spur, separate from the broad manoeuvring
// fairway centred on x=84. Strata are continuous across the opening.
// The shelf used to fill the whole arch behind the lintel.
export function seaArch(o){
 const r=random(722952),b=o.stone,branch=o.trim
 o.ledges=[]
 let last
 for(let i=0;i<=88;i++){
  const x=-44+i*1.215
  const wave=.84*sin(x*.287)+.46*cos(x*.611)+.69*cos(x*.079)
  const back=-254+2.29*cos(x*.139)-.051*x
  const front=-227+3.73*cos(x*.127)+wave
  const end=max(0,(x-50.5)/12.68)
  const top=50.6-x*.135+3.6*cos(x*.069+.871)+.43*sin(.257*x)+.49*wave-34*end**1.36
  // A collapsed slab over a broader fault. The taper is asymmetric.
  // The arch is cut through the strata — it does not bend all the beds
  // up over the top of the hole. The second channel at x=84 stays open.
  const cut=min(-7.9+(x-5.9)*3.94,12.1+(x-10.9)*1.39,24.91+.071*x,
    27.43-.32*(x-31),23.3-.83*(x-41),21.52-4.01*(x-43.3))
  const minY=min(top-13.36,max(min(-8,o.y(x,-244)-1.71),cut+.62*wave+.47*sin(.92*x)))
  const H=top-minY,shift=wave*1.7
  const ring=[]
  // Open undercut and vertical scars underneath a long, interrupted
  // pale seam. Different erosion depths on the sun and shade faces.
  const heel=max(1.1,minY+min(H*.25,3.64))+.32*wave
  const seam=max(heel+5.64,min(top-4.75,top-8.17+1.47*cos(.087*x)))
  const chip=min(seam-3.76,max(heel+1.52,top-15.48+.67*sin(.27*x)+.84*cos(.093*x)))
  const lit=.77+.13*sin(x*.27)+r()*.18
  const profile=[
   [front-4.1,minY+.81,0x65535a,.42],[front-1.66,heel-.78,0x7f705b,.68],
   [front+1.83,heel,0xb49477,.92],[front+1.79,max(heel+.73,chip-.5),0xd1bc99,.90],
   [front-.09,max(heel+1.01,chip+.31),0xb39271,.58],
   [front+1.4,max(heel+1.26,chip+1.37),0xe4cda8,1.09],
   [front+shift*.47,seam-1.86,0xe3cda9,.94],[front-1.87,seam-.83,0xab967f,.77],
   [front+1.44,seam+.42,0xedd5af,1.09],[front-.32,top-2.51,0xf1dfbd,1.11],
   [front-4.61,top-.61,0xe6d2ad,1.12],[front-8.11,top,0x93934d,.81],
   [back+5.34,top-.72,0x787c43,1.08],[back-.64,top-3.42,0xf5e0bf,1.16],
   [back-1.42,seam-2.3,0xe1c8a8,.93],[back+1.73,seam-2.91,0x9f866f,.76],
   [back-.64,seam-4.3,0xdec7ac,1.06],[back-.91,heel,0xb08f73,.94],
   [back+3.1,minY+1.44,0x90726a,.48],[back+6.9,minY+.14,0x765c53,.56],
   [back+(front-back)*.435,minY-.32,0x83665b,.43],[front-(front-back)*.314,minY+.31,0x8d7369,.51]
  ]
  for(const [z,y,c,t] of profile)ring.push(b.pt(x,y+.142*sin(z*.443+x*.71),z,c,t*lit))
  if(last)b.band(last,ring)
  if(i===0||i===88){
   const root=b.pt(x,(minY+top)*.5,(front+back)*.5,0xb79876,.9)
   for(let k=0;k<ring.length;k++)b.idx.push(root,ring[k],ring[(k+1)%ring.length])
  }
  last=ring
  o.lot(x,(front+back)*.5,1.55,front-back+2.67,minY-.37,top-.74)
  if(i%4===0){
   const a=.18*sin(x*.081)
   o.crags.push(['Chalk'+(9+i%3),x,seam+1.91,front-.36,3.49+r()*.91,1.51+r()*.61,2.43,0xe7d6b5,a,.13,.047])
   if(cos(x*.079)>.03)scrub(o,r,x,seam+2.12,front+.08,1.66+r()*1.57,i%12===0,1.461)
  }
  // Stable spots on real upper ledges. Two gulls can launch out over
  // the sheltered bay without ever crossing the side arch's lintel.
  if(i===50||i===66){
   const z=front-4.61,h=top-.61+.142*sin(z*.443+x*.71)
   o.ledges.push({x,y:h,z})
  }
  if(i%7===1&&x<57){
   const size=2.63+r()*2
   scrub(o,r,x,top-.53,front-6.11,size,x<12,1.511)
   if(i%3)continue
   const y=top-1.19,z=front-9.69
   branch.beam([x,y,z],[x+1.31,y+3.74,z],.312,0x614e32,7,.147)
   for(let j=0;j<6;j++){
    const a=tau*j/6,X=x+1.75+3.74*sin(a),Z=z+3.14*cos(a)
    const H=y+4.91+r()*1.43
    branch.beam([x+1.31,y+3.73,z],[X,H,Z],.16,0x56452d,6,.073)
    o.plants.push(['Hedge',X,H-.39,Z,3.51,2.58,3.62,j%2?0x3d6034:0x486732,j])
   }
  }
 }
}
