// Marsh landing. Broken whitewash and slate caps lead through the
// wicket. Behind the house the high road passes the laundry, tied roses
// and a working bed. Leave the tidal landing, turn basin and steps alone.
import {random,shade} from '../sculpt.mjs.js'
import {segments52,wicket52,lane52} from './west52-lines.mjs.js'
import {flag52} from './west52-strand.mjs.js'
const {min,max,cos,sin,PI,hypot,atan2,ceil}=Math
const cream=0xe6d7b1,white=0xf1e9d4,weather=0x8f907b,teal=0x315963,tar=0x2d3d39,pine=0x805736,oak=0x583c2a
const eastBank=[[-19.1,9.19],[-17.4,13.31],[-18.65,17.14],[-24.44,20.07],[-26.9,23.2]]
const orchardSide=[[-6.43,22.6],[-8.38,25.93],[-13.82,28.71],[-19.71,31.27],[-22.41,34.77],[-22.26,40],[-25.61,48]]
const service=[[-110.4,-41.39],[-102.17,-42.33],[-98.1,-42.3]]
function fence(api,b,path,h,r,picket=false){
 const {at,wall}=api
 for(const [x,z,c,s,L] of segments52(path)){
  const yaw=-atan2(s,c)
  const P=(t,y=0,k=0)=>[x+t*c-s*k,at(x+t*c-s*k,z+t*s+c*k)+y,z+t*s+c*k]
  const n=ceil(L/3.147)
  for(let j=0;j<=n;j++){
   const u=j*L/n,A=P(u,.456*h)
   if(j||x===path[0][0]&&z===path[0][1]){
    b.box(...A,.19,h*1.239,.212,shade(cream,.86+r()*.137),yaw)
    b.box(...P(u,1.048*h),.237,.068,.241,teal,yaw)
   }
   if(!j)continue
   const t=(j-1)*L/n,d=u-t,M=P(t,.456*h)
   const stick=(y,c)=>b.beam(P(t,y),P(u,y),.077,c,4,.077,false)
   stick(.376*h,weather);stick(.891*h,cream)
   wall((A[0]+M[0])*.5,(A[2]+M[2])*.5,d,.176,min(A[1],M[1])-.445*h,max(A[1],M[1])+.608*h,yaw)
   if(picket){
    const teeth=ceil(d/.389)
    for(let i=0;i<teeth;i++){
     // A closed picket, cut on both faces, nailed across the two rails.
     // Its shoulder follows their grade while its foot meets uneven turf.
     const f=(i+.5)/teeth,a=t+d*f,Y=h*(.913+.074*r()),colour=shade(i%3?cream:weather,.876+.174*r())
     const foot=P(a,0,.101),cut=M[1]+(A[1]-M[1])*f-.456*h+Y
     const w=.098+.008*sin(a*4.73),tip=.129+.02*cos(a*2.05)
     function end(k){
      const row=[]
      for(const [dx,y] of [[-w,foot[1]-.037],[w,foot[1]-.037],[w,cut],[.013,cut+tip],[-w,cut]])
       row.push([foot[0]+c*dx-s*k,y,foot[2]+s*dx+c*k])
      const ix=row.map((p,j)=>b.pt(...p,colour,j<2?.576:j===3?1.108:.96))
      if(k<0)ix.reverse()
      b.idx.push(ix[0],ix[1],ix[2],ix[0],ix[2],ix[4],ix[2],ix[3],ix[4])
      return row
     }
     const rear=end(-.041),front=end(.041)
     for(let j=0;j<5;j++){
      const n=(j+1)%5
      b.quad(rear[j],rear[n],front[n],front[j],colour,j===2||j===3?1.127:.71)
     }
    }
   }
  }
 }
}
function marker(api,b,x,z,yaw,dock){
 const y=api.at(x,z),c=cos(yaw),s=sin(yaw),P=(a,h,v=0)=>[x+a*c+v*s,y+h,z-a*s+v*c]
 const box=(a,h,v,w,H,d,col)=>b.box(...P(a,h,v),w,H,d,col,yaw)
 box(0,1.031,0,.327,2.561,.337,dock?white:teal)
 box(0,.29,0,.457,.713,.424,weather)
 box(0,2.214,0,.513,.137,.56,teal)
 box(0,2.508,0,.371,.472,.401,0xffd091)
 for(let u of [-1,1])for(let v of [-1,1])box(.195*u,2.506,.217*v,.043,.469,.04,tar)
 box(0,2.764,0,.606,.127,.614,teal)
 b.beam(P(0,2.827),P(0,3.139),.314,teal,6,.049)
 api.wall(x,z,.389,.42,y-.22,y+2.967,yaw)
 if(!dock)return
 // A tethered cork life buoy marks the boat side from the ladder.
 box(.211,1.263,.148,1.416,.142,.165,tar)
 box(.152,1.826,.181,.645,.094,.117,teal)
 const Q=(a,r=.461,t=.34)=>P(.224+r*cos(a),1.266+r*sin(a),t)
 // Continuous torus with separate painted bands. Adjacent bands share
 // the cut plane so there are no cracks between individual cylinders.
 function rim(i,col){
  const row=[]
  for(let j=0;j<8;j++){
   const p=j*PI/4
   row.push(b.pt(...Q(i*PI/20,.461+.109*cos(p),.34+.109*sin(p)),col,.89+.094*cos(p)))
  }
  return row
 }
 for(let k=0;k<4;k++){
  const start=10*k-1
  for(const [u,v,col] of [[start,start+2,white],[start+2,start+10,0xb9442d]]){
   let prev=rim(u,col)
   for(let j=u+1;j<=v;j++){
    const next=rim(j,col);b.band(prev,next);prev=next
   }
  }
  // Grab line bows clear between the four canvas bands.
  const line=t=>Q((k+t)*PI/2,.572+.039*sin(PI*t),.356)
  for(let j=0;j<8;j++)b.beam(line(j/8),line((j+1)/8),.013,cream,5,.013,false)
 }
 for(const sign of [-1,1]){
  const x=.224+sign*.101
  b.beam(P(x,1.828,.193),Q(PI/2-sign*.221),.023,oak,6)
 }
}
function yards(api,b,r){
 const {wall,at}=api
 // The covered tool bench takes the drop along the upper side of the
 // return lane. Only the bench and footings, never the eaves, meet boots.
 const x=-80,z=-44,H=at(x,z)+.21
 const post=(u,v,h)=>{
  const k=at(u,v)-.28
  b.box(u,(h+k)*.5,v,.168,h-k,.172,teal)
  api.post(u,v,.114,k,h+.11)
 }
 for(const a of [-4.831,-1.67,1.67,4.831])for(const j of [-1,1])post(x+a,z+1.96*j,H+2.663)
 for(let k of [-1,1]){
  const Q=(s,a=0)=>[x+5.311*s,H+3.68-a*1.057,z+k*2.421*a]
  b.quad(Q(-1),Q(1),Q(1,1),Q(-1,1),0x465958)
  b.beam(Q(-1,1),Q(1,1),.117,cream,5)
  for(let i=0;i<=23;i++)b.beam(Q(-1+2*i/23),Q(-1+2*i/23,1),.031,0x6d7c76,4,.031,false)
 }
 wall(x,z,10.57,4.85,H+2.456,H+3.77)
 b.beam([x-5.4,H+3.698,z],[x+5.4,H+3.698,z],.117,tar,6)
 for(let k of [-1,1]){
  const u=x+k*3.14
  b.box(u,H+.654,z,3.073,.18,1.231,pine)
  wall(u,z,3.107,1.263,H-.448,H+.76)
  for(const i of [-1,1])for(const j of [-1,1])post(u+i*1.317,z+j*.521,H+.646)
  for(let j=0;j<5;j++){
   const v=u-1.187+.572*j
   b.beam([v,H+.733,z],[v,H+1.027,z],.119,j%2?0xad603d:0x84613f,6,.193)
   b.beam([v,H+1.027,z],[v,H+1.068,z],.207,0x995535,6,.207)
   b.beam([v,H+1.064,z],[v,H+1.085,z],.174,0x493a2b,6)
   for(let i=0;i<6;i++){
    const U=v+.213*sin(i*2.4),V=z+.211*cos(i*2.4)
    b.quad([v-.061,H+1.058,z],[v+.061,H+1.061,z],[U+.083,H+1.261,V],[U-.026,H+1.31,V],i%2?0x465d37:0x628145)
   }
  }
 }
 // Clothes and sailcloth are made by the rooted wind layer below.
 for(let a of [-97.13,-88.7]){
  const Y=at(a,-47.61)
  for(let k of [-1,1])post(a,-47.61+.782*k,Y+2.646)
  b.beam([a,Y+2.616,-48.617],[a,Y+2.616,-46.594],.084,oak,5)
 }
 // Slatted kitchen plots on the manor side of the high road.
 for(let m=0;m<4;m++){
  const u=-73.86+m*6.83,v=-43.47+.28*sin(m)
  const G=(k,q,h=.046)=>[u+k,at(u+k,v+q)+h,v+q]
  for(let j=0;j<11;j++){
   const a=j*.51,d=a+.514
   for(const k of [-1,1]){
    b.quad(G(a,0),G(d,0),G(d,k*1.788),G(a,k*1.788),0x6c4e32)
    b.beam(G(a,k*1.78,.136),G(d,k*1.78,.136),.119,oak,4,.119,false)
    for(let i=0;i<2;i++){
     const h=.317+.337*r()
     for(let side of [-1,1])b.quad(G(a,k*(.431+.884*i)),G(d,k*(.431+.884*i)),
      G(d+.071,k*(.431+.884*i)+.33*side,h),G(a+.23,k*(.431+.884*i)+.312*side,h*.956),m%2?0x4f743b:0x7b8e47)
    }
   }
  }
 }
}
export function drying52(at,b){
 // The lower edge hangs free in the same gusts as the surrounding reeds.
 // The existing bendWest calculation will be replaced by pinned weights.
 const weights=[]
 for(let row=0;row<2;row++){
  const z=-47.61+(row?1:-1)*.646
  const A=at(-97.13,-47.61)+2.584,B=at(-88.7,-47.61)+2.584
  function point(t,v=0,f=.83){return [-97.13+t*8.43,A+(B-A)*t-.943*t*(1-t)-v,z+.191*v*v+.094*sin(t*66)*f*v]}
  for(let i=1;i<=22;i++)b.beam(point((i-1)/22),point(i/22),.017,oak,3,.017,false)
  const pieces=row?[[.081,.179,1.16,0xffefcf],[.244,.496,1.443,0xd2d9b9],[.54,.628,.912,0x52768a],[.718,.931,1.421,cream]]:
    [[.081,.452,1.4,0xd5dedb],[.524,.754,1.148,0x668e9c],[.81,.931,.738,0x994637]]
  for(const [u,w,L,c] of pieces){
   let last
   for(let j=0;j<=8;j++){
    const t=u+(w-u)*j/8,next=[]
    for(let k=0;k<=3;k++){
     const v=k/3,y=L*v*(1+.052*sin(j*2.73))
     const i=b.pt(...point(t,y),c,.812+.107*cos(j*1.86)+v*.135)
     next.push(i);weights.push([i,.738*v*v])
    }
    if(last)b.band(last,next,false)
    last=next
   }
  }
 }
 return weights
}
export function garden52(api,paving){
 const r=random(28714),{at,wall}=api
 const b=api.layer(api.materials.timber,'蘆岸・白籬和園圃',-48,5,-7,351,true)
 fence(api,b,eastBank,1.164,r,true);fence(api,b,orchardSide,1.079,r,true)
 fence(api,b,service,.929,r)
 fence(api,b,[[-44.51,-33.31],[-54.1,-32.87],[-65,-32.78],[-76.2,-33.04]],.861,r)
 fence(api,b,[[-114.44,-35.08],[-116.38,-25.82],[-117.46,-18.51],[-114.21,-13.11]],1.21,r,true)
 marker(api,b,-6.43,22.6,2.639,true)
 marker(api,b,-26.9,23.2,1.948,false)
 marker(api,b,-22.41,34.77,2.381,false)
 // Worn paving ties the timber landings into soil at the turn. Only
 // centimetre-scale relief is visual. The ground remains authoritative.
 const stone=[0x948371,0x85796c,0xa69a82,0x958475,0x897e75]
 const cuts=random(94431)
 for(const [x,z,c,s,L] of [...segments52(wicket52),...segments52(lane52)]){
  for(let j=.316;j<L;j+=.696){
   const u=x+c*j,v=z+s*j
   if(hypot(u,v)<5.08||v< -27&&u< -17.5)continue
   const apron=v>20&&u< -19.37
   for(let k of [-1,0,1]){
    if(!apron&&r()>.367)continue
    const q=k*.853+.061*sin(j*3.676)
    const w=.253+cuts()*.061,d=.296+cuts()*.084,col=stone[Math.floor(cuts()*stone.length)]
    flag52(paving,at,u-s*q,v+c*q,w,d,-atan2(s,c)+(r()-.5)*.184,col,r,.021+.009*cuts(),true)
   }
  }
 }
 yards(api,b,r)
 b.finish()
}
