// Patchy, mown ground between the outer houses. The masonry and trees
// already write their shoulder, street and canopy coverage into cityMap.
// Follow that survey, with a clear way left around the actual doors.
import {height,waterY,landscapeCollision} from '../atlas.mjs.js'
import {bankAt,rightOfWay,trackAt} from './country77-routes.mjs.js'
import {random,tau} from '../sculpt.mjs.js'
const {sin,cos,abs,max,min,hypot,floor,sqrt}=Math
const lime=[0xbbb891,0xb6c590,0xbed0a1,0xdecf96],ivy=[0x79a582,0xa7ae78,0xbadc99,0xc1bc76]
const tint=[0xffdfbe,0xfffdf0,0xffebc2,0xffeedb]
export function nearGarden77(x,z){
 const u=abs(x-5140),v=z-4510
 return u<582&&v> -563&&v<304 && max(u,abs(v+25))>132
}
export function gardenRows77(i,j,band,survey){
 const rows=[]
 if(!survey||band===2)return rows
 const X=i*16,Z=j*16
 if(!nearGarden77(X+8,Z+8))return rows
 const {data,width}=survey,far=band===1,p=rightOfWay(X+8,Z+8)
 const r=random((Math.imul(i,694717)^Math.imul(j+901,188911)^Math.imul(143+band,911921))>>>0)
 const roots=far?49:123
 for(let m=0;m<roots;m++){
  const u=X+16*r(),v=Z+16*r(),group=r(),season=floor(4*r())
  const thicket=sin(.52*u-.24*v+.113*sin(.651*u))+.7*sin(.266*u+.472*v)
  const fringe=sin(.126*u+.15*v)+.616*sin(.623*u-.452*v)
  const n=far?2:3+floor(3*r()),spread=.375+.83*r()
  for(let k=0;k<n;k++){
   const a=k*2.39996+group*tau,d=k?spread*sqrt(r()):0
   const x=u+d*cos(a),z=v+d*sin(a)
   const t=x-5140,w=z-4510,radius=hypot((t+12)*.943,(w+98)*1.16)
   if(radius>539 || max(abs(t),abs(w+25))<147 || bankAt(p,x,z)>.1)continue
   // Retain the coastal gardens and baker's plot along the central quay.
   if(t> -226&&t<229&&w> -119||w>112||trackAt(p,x,z)<2.33)continue
   const index=4*(floor(z-3898)*width+floor(x-4500))
   const shadow=data[index+1]/255,street=data[index+2],shade=data[index+3]/255
   if(street>27||!Number.isFinite(shade))continue
   const nearTree=shade>.58
   const val=.39+.31*shade+.17*thicket+.18*fringe
   if(r()>val||!nearTree&&data[index]>182)continue
   const y=height(x,z),gx=height(x+.5,z)-height(x-.5,z),gz=height(x,z+.5)-height(x,z-.5)
   if(y<2.7||y<waterY(x,z)+.73||hypot(gx,gz)>.448)continue
   const color=(nearTree?ivy:lime)[season],factor=(.89+.217*r())*(1-.23*shadow)
   const rot=a+.423*r()
   const bloom=nearTree&&thicket>.147&&fringe<.65&&k===0&&group>.54
   const width0=(.188+(.36+.2*shade)*r())*(far?1.79:1.)
   if(landscapeCollision(x,y+.04,z,bloom?.266:.132,.361))continue
   const h0=(.098+.073*val+.079*r())*(nearTree?1:.66)
   if(far){
    rows.push([10,x,y,z,width0,h0,.78*width0,rot,color,factor,22+14*r(),gx,gz])
   }else{
    rows.push([11,x,y,z,width0*.7,h0,.61*width0,rot,color,factor,9+11*r(),gx,gz])
    if(bloom){
     const h=(.255+.189*r())*(1-.25*shadow)
     rows.push([fringe>0?5:6,x,y,z,h*.77,h,h*.73,rot,tint[season],factor,13+7*r()])
    }else if(nearTree&&group<.524&&thicket>-.47){
     const h=(.33+.191*r())*(1-.29*shadow)
     rows.push([7,x,y,z,h*.79,h,h*.766,rot,color,factor,13+5*r()])
    }
   }
  }
 }
 return rows
}
