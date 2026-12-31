// Local coastal silhouettes and wayfinding. Breakwaters and beacons share
// physical foundations. Tiny fittings ride the same merged geometry.
import {shoreWorks52} from './art/bluffs52-foreshore.mjs.js'
import {fishingPoint52} from './art/bluffs52-beds.mjs.js'
import {portLight52,workingSlip52} from './art/bluffs52-pilot.mjs.js'
import {headland} from './inhabitants/headland.mjs.js'
import * as T from './vendor/three.module.min.js'
import {height,block,parcel} from './atlas.mjs.js'
import {channel,buoy} from './east.mjs.js'
import {slip} from './landings.mjs.js'
import {coastRoad} from './cape.mjs.js'
import {batch,naturalMaterial,random,sin,cos,abs,max,min,hypot,tau,PI} from './sculpt.mjs.js'
const brick=0xb23e25,white=0xf6e5bd,ink=0x253c41,rope=0xbda577,iron=0x453f36,stone=0x777966,pine=0x2e5c46
export function saltRoad(scene,noise){
 const paint=naturalMaterial(noise,'town'),cliff=naturalMaterial(noise,'stone'),foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const lamp=new T.MeshBasicMaterial({vertexColors:true})
 const r=random(77531),pick=a=>a[Math.floor(a.length*r())]
 const berth=batch(),trim=batch(),float=batch(),lights=batch(),embank=batch(),plants=batch(),dune=batch()
 function cable(b,p,q,drop,size,c){
  const at=t=>p.map((v,k)=>v+(q[k]-v)*t-(k===1?4*drop*t*(1-t):0))
  for(let i=0;i<8;i++)b.beam(at(i*.125),at((i+1)*.125),size,c,4)
 }
 // The old road ends on the west side of the slip. The eastern side is a
 // tidal wall with small fishing boats. Leave a clear 28 m lane between.
 for(let [x,z,l] of [[8369.8,4204,64],[8334,4203,24]]){
  const side=x>8352?1:-1
  const land=height(x,z),top=2.2,base=min(-6,land-1)
  berth.box(x,(base+top)*.5,z,4.5,top-base,l,0x716e5e)
  parcel(x,z,4.5,l,base,top)
  for(let i=0;i<l;i+=2){
   const Z=z-l*.5+i+.98
   berth.box(x,top+.04,Z,4.76,.25,1.97,pick([0xb4a990,0xc9b698,0xaba391]))
   trim.box(x-2.25*side,1.15,Z,.28,.31,1.96,0x88816c)
   if(i%6===0){
    const a=x-side*1.75
    berth.beam([a,top,Z],[a,top+.76,Z],.19,iron,9,.24)
    berth.beam([a,top+.63,Z],[a,top+.75,Z],.31,iron,10)
    if(i>0)cable(trim,[a,top+.44,Z-6],[a,top+.44,Z],.41,.032,rope)
    trim.ell(x-side*2.55,1.1,Z,.36,.67,.67,0x272625,8,4)
   }
  }
 }
 function shed(x,z,w,d,h,roof,front){
  const y=height(x,z),low=min(y-2,height(x,z-d/2)-1,height(x,z+d/2)-1),ridge=y+h
  berth.box(x,(low+y)/2,z,w+.5,y-low+.5,d+.66,0x726f61)
  berth.box(x,y+h*.5,z,w,h,d,front)
  parcel(x,z,w,d,low,ridge+1.7)
  for(let k of [-1,1]){
   const A=[x+k*(w/2+.72),ridge,z-d/2-.74],B=[A[0],ridge,z+d/2+.74]
   const C=[x,ridge+1.67,B[2]],D=[x,ridge+1.67,A[2]]
   berth.quad(A,B,C,D,roof)
   berth.beam(A,B,.114,ink,5)
   for(let j=-1;j<=1;j++){
    const q=z+j*d*.28
    trim.box(x+k*(w/2+.04),y+h*.55,q,.15,h*.56,d*.21,white)
    trim.box(x+k*(w/2+.13),y+h*.55,q,.07,h*.48,d*.18,0x355459)
    trim.box(x+k*(w/2+.18),y+h*.55,q,.08,h*.52,.11,white)
   }
   const v=z+k*(d/2+.03)
   berth.quad([x-w/2,ridge,v],[x+w/2,ridge,v],[x,ridge+1.68,v],[x,ridge+1.68,v],front)
   berth.box(x,y+h*.39,v,w*.62,h*.77,.12,0x37453e)
   for(let j=-3;j<=3;j++)trim.box(x+j*w*.083,y+h*.4,v+k*.12,.038,h*.76,.045,0x898675)
  }
 }
 shed(8369,4152,6.7,13,4.75,0x566663,0xb97948)
 shed(8330,4148,8,10,5.75,brick,0xf3d8aa)
 // Pair of trawlers, tied outside the navigation envelope.
 function skiff(x,z,a,c){
  const p=(u,y,v)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)]
  const rib=(i,k,d)=>{const t=i/10;return [k*(1.43-.28*d)*sin(PI*(.112+t*.888))**.64,.91+.42*t**5-1.21*d,9*t-4.5]}
  const frame=(...q)=>p(...rib(...q))
  for(let i=0;i<10;i++)for(let k of [-1,1]){
   const f=frame(i,k,0),g=frame(i+1,k,0)
   float.quad(f,g,frame(i+1,k,1),frame(i,k,1),c)
   float.beam(f,g,.095,white,5)
   if(k===1)float.quad(f,g,frame(i+1,-1,0),frame(i,-1,0),0x70593e)
  }
  float.quad(frame(0,-1,0),frame(0,-1,1),frame(0,1,1),frame(0,1,0),c)
  float.box(...p(0,1.71,-.82),2,1.7,2.74,white,a)
  float.box(...p(0,2.07,-.77),2.06,.63,2.79,ink,a)
  float.box(...p(0,2.59,-.79),2.4,.17,3.05,c,a)
  float.beam(p(0,.85,1),p(0,5.36,1),.092,white)
  float.beam(p(0,5.1,1),p(0,1.22,4.47),.025,rope,4)
  float.quad(p(0,5.24,1),p(0,5.14,-.28),p(0,4.8,-.4),p(0,4.85,1),brick)
  // Match each pair of ribs in the same local frame as the deck. The
  // empty water either side of the stem is not part of the wheelhouse.
  // Include the ±.093 m heave of the shared moored-boat mesh.
  const section=(u,v,w,d,lo,hi)=>{
   const [X,,Z]=p(u,0,v)
   parcel(X,Z,w,d,lo-.093,hi+.093,-a)
  }
  for(let i=0;i<10;i++){
   const [u,y,v]=rib(i,1,0),[U,Y,V]=rib(i+1,1,0),low=rib(i,1,1)[1]
   // Use the rendered straight edge between successive ribs. Add slices
   // only where the bow narrows faster than a traveller's radius.
   const n=max(1,Math.ceil(Math.abs(U-u)/.22))
   for(let j=0;j<n;j++){
    const f=(j+.5)/n,w=u+(U-u)*f
    section(0,v+(V-v)*f,w*2+.087,(V-v)/n+.012,low+(Y-y)*j/n,y+(Y-y)*(j+1)/n+.082)
   }
  }
  section(0,-.82,2.06,2.79,.855,2.56)
  section(0,-.79,2.4,3.05,2.505,2.675)
  const mast=p(0,0,1)
  block(mast[0],mast[2],.092,.766,5.453)
 }
 skiff(8364.72,4209,.049,0x326785)
 skiff(8364.7,4225,3.18,0x953f24)
 skiff(8339.67,4202,-.08,0x157461)
 // The eastern edge now carries a surveyed shore lane. Keep its
 // previous random stream out of the breakwaters and the channel.
 for(let j=0;j<120;j++){
  const z=4185+j*.77,x=8372+max(0,z-4233)*.96+1.15*sin(.4*z),y=height(x,z)
  if(y< -7||y>4.5)continue
  r();r();r()
 }
 // Painted ramp curbs, a low stone wall and working lines above the quay.
 for(let k of [-1,1]){
  const x=slip.x+13.4*k
  for(let i=0;i<12;i++){
   const z=4165+i*1.37,y=height(x,z)
   berth.box(x,y+.014,z,.51,.21,1.37,i%3?0xb3a792:0xf4e0b5)
  }
 }
 const poles=[[8328,4171],[8334,4156],[8339,4141],[8345,4133],[8366,4133],[8373,4162],[8376,4195],[8380,4230]]
 let last=null
 for(const [x,z] of poles){
  const y=height(x,z),h=y+8.4
  if(hypot(x-slip.x,z-slip.z)<14)continue
  berth.beam([x,y-.5,z],[x,h,z],.17,0x654531,8,.13);block(x,z,.22,y-1,h)
  berth.box(x,h-.45,z,2.16,.13,.13,0x4e4940)
  for(let s of [-.8,0,.8]){
   if(last)cable(trim,[last[0]+s,last[1]-.24,last[2]],[x+s,h-.24,z],.94,.027,ink)
   trim.box(x+s,h-.32,z,.14,.34,.14,white)
  }
  last=[x,h,z]
 }


 // Staggered retaining courses below the road follow the same 1 m grid.
 for(let j=99;j<476;j+=2){
  const [x,,z]=coastRoad[j],[nx,,nz]=coastRoad[j+2]
  const a=Math.atan2(nx-x,nz-z),dx=-cos(a),dz=sin(a)
  const X=(x+nx)*.5+dx*3.13,Z=(z+nz)*.5+dz*3.13,y=height(X,Z),w=hypot(nx-x,nz-z)
  const lo=height(X+dx*3.18,Z+dz*3.18)
  if(lo<y-.64){
   for(let i=0;i<(y-lo+1)/.62;i++)embank.box(X+dx*(.12+i*.116),y-.32-i*.62,Z+dz*(.12+i*.116),.78,.642,w*1.06,pick([0x777161,0x958a76,0x887866,0x938677]),a)
  }
  if(j%4===1&&j<216)continue
  // Root clumps and windblown grass grow on the inside of the curve.
  for(let n=0;n<4;n++){
   const t=r(),u=2.78+.81*r(),X=x+(nx-x)*t-dx*u,Z=z+(nz-z)*t-dz*u,Y=height(X,Z)
   if(Y<1||hypot(X-8250,Z-4140)<17||hypot(X-8254,Z-4180)<16||hypot(X-slip.x,Z-slip.z)<24)continue
   const damp=.48+.32*sin(.064*j+1.2)+.25*cos(.29*j+t)
   if(damp<.109)continue
   const scale=(.23+.46*r())*(.62+.69*damp)
   const woody=r()<.224&&u>3.16
   for(let k=0;k<(woody?7:5);k++){
    const c=k*2.4+r(),h=scale*(.48+r()*.54),m=.033*h,s=sin(c),v=cos(c)
    const xx=X+v*.123,zz=Z+s*.123
    const stem=[xx,Y-.066,zz],knee=[xx+v*h*.25,Y+h*.56,zz+s*h*.25]
    const q=[xx+v*h*.51+.168*h,Y+h,zz+s*h*.51]
    const colour=pick([0x819344,0x79954b,0x59783d,0x748939,0x5d732e])
    if(woody){
     plants.beam(stem,knee,.012,0x745b32,4,.008)
     plants.beam(knee,q,.009,0x60702c,4,.003)
     for(let o=0;o<5;o++){
      const a=o*2.17+c,L=(.126+.177*r())*scale,w=L*.28
      const start=knee.map((x,i)=>x+(q[i]-x)*o*.226)
      const tip=[start[0]+L*cos(a),start[1]+L*(.42-.07*o),start[2]+L*sin(a)]
      const half=start.map((x,i)=>(tip[i]+x)/2)
      const bevel=d=>[half[0]+d*w*sin(a),half[1]+.027,half[2]-d*w*cos(a)]
      plants.quad(start,bevel(-1),tip,bevel(1),o===4?0x91a754:colour)
     }
    }else{
     const l=[knee[0]+s*m,knee[1],knee[2]-v*m],h=[knee[0]-s*m,knee[1],knee[2]+v*m]
     dune.quad([xx-m,Y-.04,zz],[xx+m,Y-.04,zz],l,h,colour)
     dune.quad(h,l,q,[q[0]-.008,q[1]-.002,q[2]-.008],colour)
     if(k===0&&r()>.73)dune.ell(...q,.038,.036,.036,r()>.4?0xffeabb:0xd79935,6,4)
    }
   }
  }
 }
 // Drop a tapered marker on each significant change of course. Red has
 // a square cage, green a pointed cap. Both remain readable without colour.
 const posts=batch()
 function marker(x,z,k,H,main=false,pier=false){
  const y=height(x,z),paint=k>0?brick:0x147458,base=pier?2.21:1.32
  const sz=main?2.25:pier?2.04:1.41
  if(pier){
   for(let n=0;n<17;n++){
    let a=n*2.399,w=2+r()*1.56,d=2.06+3.6*r(),u=x+d*cos(a),v=z+d*sin(a),b=height(u,v)
    const m=height(u,v)<-5?-1.1:-.74
    embank.ell(u,m,v,w,w*1.01,w*.96,0x645f52,8,5,a,.24)
    if(b<-2.7)embank.beam([u,b-2,v],[u,-1,v],w*.91,0x595950,7,w*.74)
    block(u,v,w*.84,min(-1.4,b-2),m+w)
   }
   posts.beam([x,y-2,z],[x,base,z],3.2,stone,12,2.5)
  }else{
   posts.beam([x,-.63,z],[x,.68,z],sz,paint,14,sz)
   posts.beam([x,.68,z],[x,base,z],sz,white,14,sz*.67)
   if(main){
    // The two channel marks have a narrow submerged shaft. Its mooring
    // sits on this bank's actual bed, not on the deep palace floor.
    const top=y+.74
    posts.beam([x,y-.58,z],[x,top,z],1.42,stone,10,.91)
    posts.beam([x,top-.15,z],[x,top+.21,z],.57,iron,10,.42)
    posts.beam([x,top,z],[x,-.29,z],.17,0x5e6564)
    for(let j=0;j<3;j++){
     const h=top+.62+j*.35
     posts.beam([x,h,z],[x,h+.13,z],.21,j===1?white:iron,9)
    }
    block(x,z,.17,top,-.29)
    block(x,z,1.29,y-.58,top+.12)
   }
  }
  posts.beam([x,base,z],[x,H,z],sz*.53,paint,12,sz*.37)
  posts.beam([x,H*.56,z],[x,H*.74,z],sz*.55,white,12,sz*.48)
  posts.beam([x,H,z],[x,H+.26,z],sz*.8,ink,10)
  lights.ell(x,H+.91,z,.72,.78,.72,k>0?0xffcf74:0xc4fff8,10,5)
  if(k>0)posts.box(x,H+1.83,z,sz*.94,.47,sz*.94,paint)
  else posts.beam([x,H+1.55,z],[x,H+2.99,z],sz*.68,paint,8,.045)
  if(main)for(let i=0;i<8;i++){
   const a=i*PI/4,u=x+sin(a)*1.36,v=z+cos(a)*1.36
   posts.beam([u,H-1.6,v],[u,H+.53,v],.07,white)
   posts.beam([u,H+.53,v],[x+sin(a+PI/4)*1.36,H+.53,z+cos(a+PI/4)*1.36],.075,white)
   lights.ell(x,H-1,z,1.13,.23,1.13,0xffefb4,10,4)
  }
  block(x,z,pier?2.88:sz,pier?y-3:-.97,H+2.6)
 }
 marker(8323,4241,-1,8.25,false,true)
 marker(8372,4248,1,10.4,false,true)
 for(let [p,k,d] of [[164,1,24],[208,-1,26],[282,1,23],[346,-1,25],[416,1,25],[461,-1,22]]){
  const q=channel.at(p),w=channel.at(p+1),l=hypot(w.x-q.x,w.z-q.z)
  marker(q.x+k*d*(w.z-q.z)/l,q.z-k*d*(w.x-q.x)/l,k,4.22)
 }
 for(let k of [-1,1])marker(buoy.x+k*19,buoy.z+8,k,11.5,true)
 const port={berth,trim,lights,at:height,lot:parcel,post:block,r:random(84124)}
 portLight52(port);workingSlip52(port);shoreWorks52(port,embank);fishingPoint52(embank,height,block)
 const village=headland(scene)
 const near=[berth.attach(scene,paint,'汐見泊地',true),embank.attach(scene,cliff,'潮線石垣',true),plants.attach(scene,foliage,'路肩植被',true),float.attach(scene,paint,'靠岸漁船',true)]
 const details=[trim.attach(scene,paint,'港邊索具'),dune.attach(scene,foliage,'海風芒花')]
 const marks=[posts.attach(scene,paint,'灣口與航標',true),lights.attach(scene,lamp,'雙燈')]
 return (p,t,q)=>{
  village(p,t)
  const far=hypot(p.x-8230,p.z-4320)
  const close=hypot(p.x-8310,p.z-4180)
  for(const o of near)o.visible=close<(q?1320:897)&&p.y> -6
  for(const o of details)o.visible=close<(q?372:249)&&p.y> -5
  for(const o of marks)o.visible=far<(q?1830:1210)
  near[3].position.y=.07*sin(1.55*t)+.023*cos(2.22*t)
  lamp.color.setScalar(1.24+.82*max(0,cos(t*3)))
 }
}
