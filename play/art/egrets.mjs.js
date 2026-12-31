// White egrets feeding on the low shoulder of the pasture. Both the
// body and paired toes use surveyed terrain, not the level of the fence.
import {height} from '../atlas.mjs.js'
import {birdFlight} from './flight.mjs.js'
const {PI,sin,cos,atan2,abs,hypot,min,max}=Math
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
// (x,z, lift, initial lateral impulse, drift) on the clear side of
// the cattle fence, shed roof and cottage. Distances are metres.
const roost=[
 [1463.31,6480.25],[1455.16,6478.37,0,0,-2.5],[1466.11,6477.77],[1457.28,6484.37],
 [1460.84,6471.21],[1448.39,6471.67,0,0,-2.5],[1451.43,6481.12],[1458.51,6476.66],
 [1443.38,6465.42],[1464.77,6469.41]
]
export function nesting(i){
 const [x,z,clearance=0,delta=0,drift=0]=roost[i],size=1.24+.155*sin(i*34.45),dx=delta+-18.28+2.99*sin(i*2.6),dz=7.53+2.9*cos(i*4.8)
 const yaw=atan2(-dx,-dz),a=sin(yaw),b=cos(yaw),toe=.057*size
 const contact=(q)=>height(x+q*toe*b-.026*size*a,z-q*toe*a-.026*size*b)
 const left=contact(-1),right=contact(1),ground=(left+right)/2
 return {i,x,z,size,y:ground+size*.544,dx,dz,w:drift-8.2+5.2*sin(i*.51),depth:53.13+3.16*cos(i*2.82),lift:clearance+32+4*sin(i*2.11),
  period:25.54+1.11*cos(1.83*i),delay:.079*i+.071*abs(sin(i*8.12)),yaw,stride:(right-left)/(2*.465*size)}
}
export function lap(q,age,t){
 const {i,x,z,size,y,dx,dz,w,depth,lift,period}=q
 const time=max(0,min(period,age)),edge=min(time,period-time)
 // Roll for 0.57 s at each end, constant angular velocity over the lake.
 const roll=.57,u=(edge<roll?edge*edge/(2*roll):edge-.5*roll)/(period-roll)
 const a=2*PI*(time<=period/2?u:1-u),f=sin(a),c=cos(a),rise=sin(a*.5)
 const fly=smooth(edge/.603),angle=t*(13.39+sin(4.5*i))+.724*i
 const glide=(.31+.65*cos(.82*time+1.56*i)**2)*smooth((edge-2.15)/2.31)
 const yaw=atan2(-dx*c+w*f,-depth*f-dz*c)
 const reach=hypot(dx*c-w*f,dz*c+depth*f)
 const loft=1-(1-rise)**2.55
 const climb=.55*atan2(.5*lift*(2.55*(1-rise)**1.55)*cos(.5*a),reach)
 const turn=-max(-.42,min(.42,5.71*(depth*dx+w*dz)/max(reach**3,1)))
 const down=smooth(edge/.41)*(1-smooth((edge-.41)/.31))
 return {x:x-dx*f+w*(1-c),z:z-dz*f-depth*(1-c),y:y+lift*loft+fly*(.071*sin(angle-.57)+.31*sin(time+i))-.047*size*down,
  yaw,bank:turn*fly,pitch:-climb*fly,flap:angle,fly,glide}
}
export function egrets(parent,X,Z){
 const flock=roost.map((_,i)=>{
  const site=nesting(i),rig=birdFlight(parent,true,true)
  rig.o.scale.setScalar(site.size)
  return {site,...rig}
 })
 let start=-1e5,lastAge=1e5
 return (a,t,p)=>{
  const wake=a<lastAge&&a<.85
  lastAge=a
  if(t<start)start=-1e5
  if(t-start>27.7&&(wake||flock.some(({site:q})=>(p.x-q.x)**2+(p.z-q.z)**2<3.9**2&&abs(p.y-q.y)<5.1)))start=t
  for(const {site:q,o,pose,head,legs,mate} of flock){
   const h=lap(q,t-start-q.delay,t)
   o.visible=(p.x-h.x)**2+(p.z-h.z)**2<253**2&&p.y<307
   if(!o.visible)continue
   o.position.set(h.x-X,h.y,h.z-Z)
   o.rotation.set(h.pitch,h.yaw,h.bank,'YXZ')
   pose(h.flap,h.fly,h.glide,-h.bank)
   const rest=1-h.fly
   legs.scale.y=1+rest*q.stride;mate.scale.y=1-rest*q.stride
   head.rotation.y+=rest*(.38*sin(t*1.7+q.i)+.111*sin(t*5.17+q.i*8))
   head.rotation.x+=rest*(.61*smooth(2.6*sin(t*1.82+q.i*4)-1.58))
  }
 }
}
