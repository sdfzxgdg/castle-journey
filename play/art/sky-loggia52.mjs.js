// Sights on the slow way up. Place the windows against the old closed
// backs of the vaults. No freestanding duplicate facades or floating bays.
import * as T from '../vendor/three.module.min.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {skyBase} from '../atlas.mjs.js'
import {daylight} from '../almanac.mjs.js'
import {ashlar} from './sky-ashlar.mjs.js'
import {garlands} from './terrace-greens.mjs.js'
import {corolla,inclineCourses,roadside} from './sky-courses52.mjs.js'
const {sin,cos,PI,abs,sqrt,floor,min,max,hypot,atan2}=Math
const limestone=[0xc9bda4,0xb7a580,0xbfaf89,0xd8caa2,0xada27f,0x93866a]
const foliage=[0x5f792e,0x628b35,0x38562d,0x315431,0x315339]
const copper=0x467164,lead=0x373e38,bronze=0x90673b,brass=0xc29952,ivory=0xe0d2b7
// Decorative spandrels on the four exposed spiral climbs. The survey
// places the actual pier at the midpoint of every fourth road segment.
// Keep this skin separate from the registered floor and solid batches.
function cornices(city,material){
 const stone=batch()
 for(const {id,path} of city.roads){
  if(!['dawn','dusk','sky','cedar'].includes(id))continue
  const lower=id==='dawn'||id==='dusk',foot=lower?52:137.8
  let prev
  for(let i=6;i<=94;i+=4){
   const [x,y,z]=path[i].map((a,k)=>(a+path[i+1][k])*.5)
   if(y-foot<17)continue
   const p=[x,y,z],angle=atan2(x,z)
   stone.beam([x,y-8.26,z],[x,y-6.81,z],.977,0x78674e,7,1.501)
   stone.box(x,y-6.61,z,3.179,.471,3.179,0xc9b485,angle)
   stone.box(x,y-4.098,z,2.121,4.623,2.331,0xa39070,angle)
   stone.box(x,y-1.892,z,6.996,.821,2.423,0x886e55,angle)
   for(const s of [-1,1]){
    const q=(d,h)=>[x+s*d*sin(angle),y+h,z+s*d*cos(angle)]
    stone.beam(q(.68,-5.91),q(3.027,-2.048),.522,0x9c8460,6,.749)
   }
   if(prev){
    const [X,Y,Z]=prev,D=hypot(x-X,z-Z),U=(x-X)/D,V=(z-Z)/D
    // The spring line climbs with the slab. Shadow the soffit and give
    // the radial capstones a sunlit lip along the face of the arch.
    const point=(i,side,top)=>{
     const a=i*PI/10,t=.5-.5*cos(a),w=side*(i===5?1.254:1.039)
     const h=top?-1.257:-6.423+3.357*sin(a)-(i===5?.281:0)
     return [X+U*t*D+V*w,Y+(y-Y)*t+h,Z+V*t*D-U*w]
    }
    for(let j=0;j<10;j++){
     for(const s of [-1,1])stone.quad(point(j,s,0),point(j,s,1),point(j+1,s,1),point(j+1,s,0),
      j===4||j===5?0xd7c090:j%2?0xa28c68:0xb59b75)
     stone.quad(point(j,-1,0),point(j,1,0),point(j+1,1,0),point(j+1,-1,0),0x756449)
    }
   }
   prev=p
  }
 }
 stone.attach(city.group,material,'長坡・柱頂斜托與連拱',true)
}
export function belvedere(island,city){
 const r=random(2941182),pick=l=>l[floor(r()*l.length)]
 const s=batch(),b=batch(),shine=batch(),flower=batch(),vines=[],blossoms=[]
 const plant=(q,pos,h,w,d)=>q.push([pos[0],pos[1]+skyBase,pos[2],w,h,d,pick(foliage),r()*tau])
 const {galleries,parapets}=city.anchors52
 for(const [x,y,z,a,w,h,paired,level] of galleries){
  if(level===2&&abs(z)<49||y<0&&z>300&&abs(x)<49)continue
  const C=cos(a),S=sin(a)
  const at=(u,v,d)=>[x+C*u+S*d,y+v,z-S*u+C*d]
  // Second vault backs in the middle course stand 3.232 m proud.
  const back=paired&&level===1?-3.53:-6.758
  const high=!paired||level!==1
  const bottom=h*(high?.273:.244),top=h*(high?.591:.377)
  const wall=0x494c43
  for(const side of [-1,1]){
   const U=side*w*.198
   const P=(u,v,d)=>at(U+u,v,back+d)
   // Copper glints sit between radial cut stones. Deep-set piers throw
   // real shadows across the lower lights. The sides remain in shade.
   const wide=min((top-bottom)*.314,5.4)
   const Y=bottom-.96
   const arch=(j,r,d)=>P(r*cos(PI*j/12),top+r*sin(PI*j/12),d)
   b.box(...P(0,(bottom+top)*.5,.028),2*wide,top-bottom,.27,wall,a)
   for(let j=0;j<12;j++){
    const k=j+.982
    b.quad(arch(j,wide,.185),arch(j+1,wide,.185),arch(j+1,wide*.024,.185),arch(j,wide*.024,.185),j%3?0x293932:0x39493e)
    s.quad(arch(j,wide,1.63),arch(k,wide,1.63),arch(k,wide+1.16,1.63),arch(j,wide+1.16,1.63),pick(limestone))
    s.quad(arch(j,wide,.084),arch(j+1,wide,.084),arch(j+1,wide,1.63),arch(j,wide,1.63),0x686454)
    s.quad(arch(j,wide+1.16,.084),arch(j+1,wide+1.16,.084),arch(j+1,wide+1.16,1.63),arch(j,wide+1.16,1.63),0x988767)
    if(j%2)b.beam(P(0,top,.298),arch(j,wide,.275),.168,copper,5)
   }
   s.box(...P(0,Y,1.43),wide*2+5.53,1.46,4.45,pick(limestone),a)
   s.box(...P(0,Y+.695,1.98),wide*2+6.42,.403,4.81,ivory,a)
   for(const k of [-1,1]){
    const u=k*(wide+.55)
    s.box(...P(u,(top+bottom)*.5,.714),1.31,top-bottom+.27,1.97,pick(limestone),a)
    for(const v of [bottom+.281,top-.163])s.box(...P(u,v,1.16),2.147,.761,2.84,pick(limestone),a)
    b.beam(P(u,bottom,1.93),P(u,top,1.93),.385,0x89765c,8)
    s.box(...P(u,Y-1.87,1.12),1.418,2.455,3.692,0x726653,a)
    b.beam(P(u,Y-5,.14),P(u,Y-.67,3.11),.4,copper,7,.726)
   }
   for(const u of [-.66,-.33,0,.33,.66]){
    b.beam(P(u*wide,bottom,.603),P(u*wide,top,.603),.13,0x725332,6,.148)
    if(r()<.253){
     const dy=min(3.1,(top-bottom)*.416)
     shine.box(...P(u*wide+.13*wide,bottom+dy*1.11,.23),wide*.156,dy,.073,0xdeb46d,a)
    }
   }
   for(const v of [top-.074,bottom+.33*(top-bottom),bottom+.662*(top-bottom)]){
    b.box(...P(0,v,.431),wide*2,.37,.324,copper,a)
   }
   // Aerial gardens collect on a ledge, then cascade down its outer face.
   const U0=wide*(r()*2-1),L=(.09+.119*r())*h
   for(let j=0;j<4;j++)plant(vines,P(U0+j*1.06-1.5,Y+1.28,3.822),1.22,1.91,2.15)
   let prev=P(U0,Y+1.06,2.04)
   for(let j=0;j<=7;j++){
    const t=j/7,o=1-t*.742,p=P(U0+1.766*sin(t*3.256),Y+1.29-L*t,4.618+.7*sin(t*3.82))
    b.beam(prev,p,.321*o,0x594332,5,.195*o)
    plant(vines,p,2.18*o,2.04*o,1.641*o);prev=p
   }
  }
  // The tall unpaired bays also have an oculus above the two lights.
  if(!paired&&h>51){
   const H=.694*h,R=.092*h
   const ray=(i,d,D)=>at(R*d*cos(i*tau/23),H+R*d*sin(i*tau/23),D)
   for(let i=0;i<23;i++){
    s.quad(ray(i,.841,-5),ray(i+.97,.841,-5),ray(i+.97,1.08,-5),ray(i,1.08,-5),pick(limestone))
    s.quad(ray(i,.841,-5),ray(i+1,.841,-5),ray(i+1,.841,-6.79),ray(i,.841,-6.79),0x796e58)
    s.quad(ray(i,1.08,-5),ray(i+1,1.08,-5),ray(i+1,1.08,-6.79),ray(i,1.08,-6.79),0x908566)
    b.quad(ray(i,.84,-6.658),ray(i+1,.84,-6.658),ray(i+1,.1,-6.658),ray(i,.1,-6.658),0x2c3836)
    if(i%3===1)b.beam(at(0,H,-6.41),ray(i,.856,-6.41),.164,brass,5)
   }
   shine.ell(...at(0,H,-6.227),R*.192,R*.192,R*.192,0xace5d6,9,5)
  }
 }
 // The original crossing detector leaves gaps for all of the side
 // roads. Use its exact rail segments as the planting boundary.
 const lips=batch(),lamps=batch()
 for(const {a,b:next,id,i,s:side} of parapets){
  if(id==='outer'&&abs(a[0])<28&&a[2]>354)continue
  const x=next[0]-a[0],y=next[1]-a[1],z=next[2]-a[2]
  const n=1/hypot(x,z),U=-side*z*n,V=side*x*n
  const at=(u,v,d)=>[a[0]+x*u+U*d,a[1]+y*u+v,a[2]+z*u+V*d]
  const near=id!=='outer',outer=id==='outer'
  if(i%3===0){
   const y=1.282
   const up=(base,h,m,q,t,k=7)=>lips.beam(at(0,base,0),at(0,base+h,0),m,t,k,q)
   up(y,.074,.306,.277,copper)
   if(near&&(i+(side===1?6:0))%15===0){
    // Stone footing stays on top of a rail pier. Glass is socketed into
    // three metal ribs so the lamp can be read in shade.
    up(1.352,.243,.221,.101,bronze)
    up(1.595,.092,.118,.229,brass)
    up(1.687,.046,.218,.201,lead)
    lamps.beam(at(0,1.732,0),at(0,2.11,0),.156,0xffdd98,9,.152)
    for(let k=0;k<3;k++){
     const f=k*tau/3,D=.167*cos(f),L=.171*sin(f)*n
     lips.beam(at(L,1.711,D),at(L,2.12,D),.019,lead,4)
    }
    up(2.11,.121,.248,.096,copper,9)
    up(2.23,.117,.096,.026,brass)
   }
  }
  // Patches come in irregular runs, anchored on the *outside* joint.
  const run=sin(i*.227+.83*side)+.5*sin(i*.747)+.55*cos(i*.136-3*side)
  if(run<.173||r()<(outer?.52:.241))continue
  const mid=.13+.697*r()
  const atHead=at(mid,.716,.21)
  const tail=1.43+r()*min(4.3,run*1.98)
  const len=.311+.166*r(),v=atan2(x,z)
  lips.box(...at(mid,.76,.315),.385,.298,.53,0x857b60,v)
  for(let j=0;j<4;j++){
   const u=mid+(j-1.5)*len*n
   plant(blossoms,at(u,1.022,.228),.331+r()*.117,.337+.19*r(),.367+r()*.224)
  }
  let last=atHead
  for(let k=1;k<=5;k++){
   const u=k/5,pt=at(mid+.22*n*sin(u*4.2),.964-u*tail,.513+.09*sin(u*5.9))
   lips.beam(last,pt,.036*(1.32-u),0x504331,4,.029*(1.05-u))
   const w=(1.27-u)*.44
   plant(blossoms,pt,w*1.426,w*1.36,w);last=pt
  }
  if(near&&r()<.71){
   const color=pick([0xf3bd9b,0xe4897d,0xecb245,0xffead6])
   for(let k=0;k<7;k++){
    const u=mid+n*(r()-.5)*.761
    const p=at(u,1.219+r()*.211,.05+r()*.193)
    corolla(flower,at(u,1.02,.197),p,color,.093,k*2.31)
   }
  }
 }
 roadside(city,s,lips,flower,vines,blossoms)
 inclineCourses(city)
 const court=city.group
 const metal=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const flowerMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const posts=lips.attach(court,metal,'長坡・燈座與青銅扶手',true)
 const doors=s.attach(court,ashlar('arch'),'環道・深券與透光花眼',true)
 cornices(city,doors.material)
 const frames=b.attach(court,metal,'環道・三聯窗與托臂',true)
 for(const part of [doors,frames,posts])part.userData.upperCity='solid'
 shine.attach(court,light,'環道・高壁燈火')
 lamps.attach(court,light,'長坡・暖燈')
 const roses=flower.attach(court,flowerMat,'長坡・榕壁薔薇')
 const green=garlands(island,vines,'Hedge','環道窗檯・花木',2671,true)
 const flow=garlands(island,blossoms,'Ivy','坡道兩邊・垂葉',972)
 return (d,p,lite)=>{
  green(d,p,lite);flow(d,p,lite)
  roses.visible=d<574&&p.y>skyBase-31&&p.y<skyBase+276
  light.color.setScalar(.762+.245*daylight.night+.133*daylight.dusk)
 }
}

