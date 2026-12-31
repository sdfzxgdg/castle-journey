// Local flow around the pressure hull, the mounted vanes and the
// vertical rudder. A passing swimmer commits to a side of the pressure
// layer until it clears the stern. The free camera never steers a pod.
import {foilSweep} from '../src/armoured-fish-fins.mjs.js'
import {height} from '../atlas.mjs.js'
const {abs,min,max,sqrt,sin,cos}=Math
const open=[...foilSweep,[-2.15,.18,-.99,.94],[2.15,.18,-.99,.94]]
const fade=u=>u<=0?1:u>=1?0:1-u*u*(3-2*u)
// Local cross-section of the conservatory approach in soundings.mjs.
// The granite spans narrow the current first. It fans out over the
// central reef, then folds back between the two rows of glass ribs.
// A smooth, one-to-one cross section keeps shoal order at the banks.
export function insideCurrent(x,z){
 if(z<=-138)return x
 const reef=(1-fade((z+40)/12))*fade((z+20)/16)
 const width=7.6+fade((z+65)/8)*2.1+reef*14
 const narrow=1-fade((z+138)/17)
 return x/sqrt(1+narrow*(x/width)**2)
}
// Transport the body's heading along the bent current. Applying the
// displacement alone would make a lateral drift look like a skid.
export function followCurrent(a,j){
 const x=a[j+12],z=a[j+14]
 if(z<=-138)return
 const u=insideCurrent(x,z)
 a[j+12]=u
 if(abs(u-x)<.006)return
 const vx=a[j+8],vz=a[j+10],dr=sqrt(vx*vx+vz*vz)
 if(dr<.0001)return
 const r=.18/dr
 const fx=(insideCurrent(x+r*vx,z+r*vz)-u)/r
 const tx=vx*.19+fx*.81
 const inv=1/(dr*sqrt(tx*tx+vz*vz))
 const c=(vx*tx+vz*vz)*inv,s=(vz*tx-vx*vz)*inv
 for(let i=j;i<j+12;i+=4){
  const X=a[i],Z=a[i+2]
  a[i]=X*c+Z*s;a[i+2]=Z*c-X*s
 }
}
export function wakeRoom(count){
 const side=new Int8Array(count),trail=new Float32Array(count*5)
 let at=null,sa=0,ca=1,px=0,py=0,pz=0
 function track(p,yaw){
  if(!Number.isFinite(yaw)){if(at){side.fill(0);trail.fill(0)}at=null;return false}
  if(!at||abs(px-p.x)+abs(py-p.y)+abs(pz-p.z)>6){side.fill(0);trail.fill(0)}
  px=p.x;py=p.y;pz=p.z;at=p
  sa=sin(yaw);ca=cos(yaw)
  return true
 }
 // Depth of a small swimmer at world coordinates. For a bell, allow
 // more room below than above, as the oral arms trail beneath it.
 function level(i,x,y,z,span,up=span,down=span){
  if(!at)return y
  const dx=x-px,dz=z-pz,dy=y-py
  if(abs(dx)>15||abs(dz)>15||abs(dy)>10){
   side[i]=0;return y
  }
  const u=dx*ca-dz*sa,w=dz*ca+dx*sa
  if(abs(u)>12.42+span||w>8.53+span||w< -12.13-span){side[i]=0;return y}
  if(py+2.71+up+down>=-.23)side[i]=-1
  else if(!side[i]||abs(u)>11.17+span||w>6.72+span||w< -11.58-span)side[i]=dy>.27?1:-1
  const over=side[i]>0
  const spread=span+.13,lo=up+.12,hi=down+.12
  const d=sqrt(u*u+w*w)
  let shift=(over?max(0,1.3+hi-dy):max(0,dy+1.1+lo))*fade((d-1.33-spread)/5.51)
  for(const [l,h,f,r] of open){
   const a=l-u,b=f-w,dist2=a*a+b*b
   if(dist2>(r+spread+6.01)**2)continue
   const flow=fade((sqrt(dist2)-r-spread)/6.01)
   const lift=over?h+r+hi-dy:dy-h+r+lo
   shift=max(shift,lift*flow)
  }
  if(shift<.0001)return y
  const bottom=height(x,z)+down+.07
  if(!over&&bottom>py-1.2-lo&&py+2.62+up+down<-.1){
   side[i]=1
   return level(i,x,y,z,span,up,down)
  }
  return min(-up-.03,max(bottom,y+shift*(over?1:-1)))
 }
 // Swim into the change in depth. Slot indices here are the originals,
 // before the close and distant fish are compacted into separate draws.
 function turn(i,a,j,active){
  const b=i*5,x=a[j+12],z=a[j+14]
  const dx=x-trail[b],dz=z-trail[b+2],r=sqrt(dx*dx+dz*dz)
  let y=a[j+13],dy=y-trail[b+1]
  // Over the stern, let a school rejoin its own depth gradually.
  // Never delay the initial escape or pull a swimmer toward a vane.
  const direction=side[i]||trail[b+4]
  if(trail[b+4]&&dy*direction<0&&r<2.61){
   const close=.091+.43*r+.136*abs(dy)
   if(abs(dy)>close){
    dy=-direction*close
    a[j+13]=y=trail[b+1]+dy;active=true
   }
  }
  let bank=trail[b+3]
  if((active||trail[b+4])&&r<2.61&&abs(dy)<2.43){
   const want=max(-.88,min(.88,-Math.atan2(dy,max(.018,r))))
   bank+=max(-.37,min(.37,.71*(want-bank)))
  }else bank*=.56
  trail[b]=x;trail[b+1]=y;trail[b+2]=z;trail[b+3]=bank;trail[b+4]=active?direction:0
  if(abs(bank)<.013)return
  const c=cos(bank),s=sin(bank)
  const ratio=sqrt((a[j+4]**2+a[j+5]**2+a[j+6]**2)/max(1e-8,a[j+8]**2+a[j+9]**2+a[j+10]**2))
  for(let l=0;l<3;l++){
   const Y=a[j+4+l],Z=a[j+8+l]
   a[j+4+l]=Y*c+Z*s*ratio
   a[j+8+l]=Z*c-Y*s/ratio
  }
 }
 return {track,level,turn}
}
