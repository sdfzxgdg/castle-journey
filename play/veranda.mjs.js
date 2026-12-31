// A Belle Époque island inn. The long sea-facing side, winter garden,
// restaurant and belvedere share a datum, even above the stone buttresses.
import {hotelGarden,balcony,terraceEdge,littoralTree,winterGallery} from './art/dock52-hotel.mjs.js'
import {teaRoom} from './inhabitants/coast-rooms.mjs.js'
import {innTerrace52} from './art/wharf52-terrace.mjs.js'
import {batch,shade,sin,cos,PI,tau,max,min} from './sculpt.mjs.js'
import {mahogany,iron,paper,brass,vermilion,linen,cedar,blue,ink,pine,buoy,ease} from './quays.mjs.js'
const claret=0x953825,marigold=0xe9b87e,peach=0xde9166,mint=0x3d7168,teal=0x236157,indigo=0x233f4c
function arcade(b,x,y,z,r,color,span=.295,depth=.3){
 const at=(j,R,d)=>[x+R*cos(j*PI/12),y+R*sin(j*PI/12),z+d]
 for(let j=0;j<12;j++){
  b.quad(at(j,r,0),at(j+1,r,0),at(j+1,r+span,0),at(j,r+span,0),color,j%2?.98:.88)
  b.quad(at(j,r,0),at(j+1,r,0),at(j+1,r,-depth),at(j,r,-depth),linen,.68)
 }
 b.box(x,y+r+span,z+.05,span*1.49,span*1.8,.33,paper)
}
function cap(b,x,y,z,w,d,c,pitch=4.56){
 const rim=y+pitch,X=w*.5+.86,Z=d*.5+.87
 const h=max(1,X-Z*.93)
 for(const s of [-1,1]){
  b.quad([x-X,y,z+s*Z],[x+X,y,z+s*Z],[x+h,rim,z],[x-h,rim,z],c,s>0?.94:1.13)
  b.quad([x+s*X,y,z+Z],[x+s*h,rim,z],[x+s*X,y,z-Z],[x+s*X,y,z-Z],shade(c,.82))
  b.box(x,y-.26,z+s*Z,X*2+.37,.55,.64,claret)
  b.box(x+s*X,y-.26,z,.53,.56,Z*2,claret)
  for(const v of [-1,1])b.beam([x+s*X,y,z+v*Z],[x+s*h,rim+.13,z],.155,0xd17c54,6)
 }
 b.beam([x-h-.21,rim,z],[x+h+.25,rim,z],.26,0xc86a45,7)
}
function building(o,x,z,w,d,n,paint,colour,portico=false){
 const {main:b,trim:t,near:f,mark,lot,r}=o
 const y=8.49,H=y+5.61+3.85*n,Z=z+d/2,C=Math.floor(w/4.5),W=(w-2.4)/C
 if(portico){
  const floor=8.4,soffit=13.51,side=(w-22)/2
  b.box(x,floor-5.67,z,w+1.3,11.24,d+1.3,0xa1886c)
  b.box(x,(H+soffit)*.5,z,w,H-soffit,d,paint)
  lot(x,z,w+.25,d+.52,soffit,H+4.6)
  for(const s of [-1,1]){
   const a=x+s*(11+side*.5)
   b.box(a,(floor+soffit)*.5,z,side,soffit-floor,d,paint)
   lot(a,z,side+.13,d+.52,y-10,soffit)
  }
  teaRoom(o)
 }else{
  b.box(x,y-5,z,w+1.3,11.38,d+1.3,0xa1886c)
  b.box(x,y+(H-y)/2,z,w,H-y,d,paint)
 }
 for(let k of [-1,1]){
  b.box(x+k*(w/2-.26),y+(H-y)/2,z,.91,H-y,d+.5,linen)
  for(let j=0;j<d/4-1;j++){
   const v=z-d/2+3+j*4.32
   for(let level=0;level<n+1;level++){
    let Y=y+3.09+level*3.89
    t.box(x+k*w*.5,Y,v,.35,2.5,1.45,indigo)
    t.box(x+k*w*.5,Y-1.29,v,.63,.17,1.7,paper)
   }
  }
 }
 for(let j=0;j<=n;j++){
  let Y=y+5.21+j*3.85
  b.box(x,Y,z,w+.83,.3,d+.68,linen)
  for(let i=0;i<C;i++){
   const u=x+(i+.5-C/2)*W,B=Y-2.6
   if(portico&&!j&&Math.abs(u-x)<11.07)continue
   if(j===0){
    const doorW=W*.64,glazing=Math.abs(u)<3.8&&portico
    t.box(u,y+2.29,Z+.071,doorW+.38,4.65,.21,paper)
    t.box(u,y+2.09,Z+.23,doorW,4.23,.16,glazing?mahogany:indigo)
    f.box(u,y+2.48,Z+.334,doorW*.85,2.44,.21,glazing?0xecaa51:0x45676e)
    f.box(u,B,Z+.49,.102,3.86,.15,paper)
    if(!portico){
     for(let k=0;k<7;k++){
      const a=u+(k-3.5)*W/7
      const c=k%2?paper:0xab3428
      t.quad([a,y+4.37,Z+.26],[a+W/7,y+4.37,Z+.26],[a+W/7,y+3.49,Z+2.28],[a,y+3.49,Z+2.28],c)
      t.box(a+W/14,y+3.3,Z+2.28,W/7,.4,.12,c)
     }
    }
   }else{
    balcony(o,u,B+.65,Z,i,j,C,x,W)
   }
   t.box(u,B+.4,z-d/2,1.57,2.49,.28,indigo)
  }
 }
 cap(t,x,H+.12,z,w,d,colour)
 for(let j=0;j<C;j+=2){
  if(portico&&Math.abs(j+.74-C/2)<1.66)continue
  const u=x+(j+.74-C/2)*W
  t.box(u,H+1.23,Z-1.45,2.71,2.33,2.87,linen)
  t.box(u,H+1.24,Z+.025,1.31,1.55,.29,indigo)
  cap(t,u,H+2.4,Z-1.56,2.04,2.53,teal,1.13)
 }
 if(!portico)lot(x,z,w+.25,d+.52,y-10,H+4.6)
 mark(x,z,w*.9,d*1.24)
}
export function veranda(o){
 const {main:b,trim:t,near:f,leaf:green,stone,lit,lot,solid,y,r,mark}=o
 const lawn=8.46
 hotelGarden(o)
 building(o,2,-61,51,20,3,0xf1c391,0xb64232,true)
 building(o,-38,-60,29,17,2,peach,0xb44931)
 building(o,40,-63,29,25,2,0xf4ce94,0xa2432f)
 // Summer loggia with open stone arches looking back down the channel.
 for(let i=0;i<=9;i++){
  let u=-23.2+i*5.6
  for(const z of [-45.6,-49]){
   t.beam([u,lawn-.62,z],[u,lawn+3.51,z],.385,linen,10,.304)
   t.box(u,lawn+3.51,z,1.04,.37,1,paper)
   t.box(u,lawn+.52,z,1.13,1.45,1.19,0xf1d3ac)
   solid(u,z,.49,lawn-.68,lawn+5.91)
  }
  if(i<9){
   arcade(t,u+2.8,lawn+3.51,-45.38,2.421,paper,.413,.64)
   t.box(u+2.8,lawn+6.19,-47.5,5.65,.49,6.16,linen)
  }
 }
 t.box(2,lawn+6.55,-47.6,52.4,.45,7.8,0xb45336)
 t.box(2,lawn+7.59,-44.1,51.71,.11,.11,iron)
 for(let i=0;i<114;i++)f.box(-23.56+i*.452,lawn+7.22,-44.1,.066,.86,.08,iron)
 const light=batch()
 for(let i=-4;i<=4;i++){
  const x=2+i*5.6
  light.ell(x,lawn+3.99,-46.21,.395,.602,.395,0xffc96b,9,6)
  t.beam([x,lawn+4.51,-46.21],[x,lawn+6.21,-46.21],.06,brass,5)
 }
 const lamps=o.part(light,'門廊燈',o.mat.lamp)
 const blinds=batch()
 for(let j=0;j<9;j++){
   let x=-20.4+5.6*j
   const c=j===4?0x8a2524:j%3===0?0xae5035:0xb34328
   // Draped festoons unfurl at the existing E event.
   const p=(u,v)=>[x+4.39*(u-.5),.32-v*(.426+.787*sin(u*PI)+.088*cos(u*16*PI)),.111*sin(u*16*PI)+v*.102]
   for(let i=0;i<18;i++){
    const a=i/18,d=(i+1)/18
    blinds.quad(p(a,0),p(d,0),p(d,1),p(a,1),c,i%2?.87:1.13)
    blinds.quad(p(a,.921),p(d,.921),p(d,1),p(a,1),brass)
   }
 }
 const bunting=o.part(blinds,'迎賓簾')
 o.motions.push((a,t)=>{
   lamps.visible=a<24
   bunting.visible=a<23;bunting.position.set(-.012,lawn+5.32,-45.44);bunting.scale.y=max(.002,ease(a/1.26)-ease((a-20)/2.6))
   bunting.rotation.x=.074*sin(1.37*t)
 })
 // Copper cupola, finial, summit lantern and separate pavilion.
 for(let [x,z,radius,H] of [[-25,-53,7.1,37],[53,-52,5.7,29]]){
  const patch=(a,d,h,j,k,c,steps=16)=>t.beam([x,a,z],[x,d,z],h,c,steps,j)
  const west=x<0,sides=west?14:10
  patch(1,H,radius,radius,0,west?0xcb925e:0xe9cda1,sides*2)
  for(let i=0;i<4;i++)patch(H-i*4.48,H-i*4.48+.36,radius+.37,radius+.4,0,linen)
  const P=(A,h,a=0,d=0)=>[x+sin(A)*(radius+d)+a*cos(A),h,z+cos(A)*(radius+d)-a*sin(A)]
  for(let i=0;i<sides;i++){
   const A=i*tau/sides
   const side=west?1.366:1.671
   for(let j=0;j<3;j++){
    const Y=H-j*4.48-2
    t.box(...P(A,Y),side+.185,2.87,.257,linen,A)
    t.box(...P(A,Y,.0,.166),side-.19,2.527,.167,(i+j*2)%7?ink:0xb18556,A)
    f.box(...P(A,Y,.0,.257),.063,2.483,.081,paper,A)
    f.box(...P(A,Y+.486,.0,.257),side-.16,.068,.081,linen,A)
    t.box(...P(A,Y-1.382,.0,.206),side+.33,.214,.564,paper,A)
    if(j===0)for(let k of [-1,1])f.beam(P(A,Y+1.43,k*side*.61,.199),P(A,Y+1.84,0,.199),.083,paper,5)
   }
   t.box(...P(A,H+1.075),.31,2.13,.28,paper,A)
   const next=A+tau/sides
   t.beam(P(A,H+.64,0,.273),P(next,H+.64,0,.273),.086,brass,6)
   if(i%2===0){
    const a=A+PI/sides
    t.beam(P(a,H-12.7),P(a,H-.34),.116,linen,5)
   }
  }
  patch(H+.03,H+1.59,radius-.28,radius-.54,0,0x253d44)
  if(west){
   for(let j=0;j<8;j++){
    const u=j*PI/16,v=u+PI/16
    patch(H+2+sin(u)*radius*1.19,H+2+sin(v)*radius*1.19,(radius+.85)*cos(u),max(.46,(radius+.85)*cos(v)),0,j<2?teal:mint,24)
    for(let k=0;k<12;k++){
     const a=k*PI/6,Q=u=>[x+(radius+.9)*cos(u)*sin(a),H+2+sin(u)*radius*1.19,z+(radius+.9)*cos(u)*cos(a)]
     f.beam(Q(u),Q(v),.081,0x83a085,5)
    }
   }
  }else{
   patch(H+1.77,H+2.36,radius+.99,radius+.93,0,claret,10)
   patch(H+2.27,H+7.44,radius+.93,1.16,0,0xb85a3b,10)
   patch(H+7.44,H+8.01,1.16,1.16,0,linen,10)
   patch(H+8.01,H+9.33,1.56,.15,0,teal,10)
   for(let k=0;k<10;k++){
    const a=k*PI/5
    t.beam(P(a,H+2.31,0,.977),P(a,H+7.44,0,1.16-radius),.087,0xd28558,5)
   }
  }
  if(west)winterGallery(o,x,z,radius,H)
  const top=west?H+2+radius*1.19:H+9.24
  patch(top-.2,top+3.74,.29,.1,0,brass,8)
  t.ell(x,top+1,z,.65,.74,.64,brass)
  solid(x,z,radius,1,top);mark(x,z,radius*1.46,radius*1.6)
 }
 for(let k=0;k<6;k++){
  let x=-42+k*16
  t.box(x,27,-62,1.7,8,2,0xa5523b)
  t.box(x,30.94,-62,2.11,1.01,2.24,paper)
 }
 // Seaward terraces, planting and a pair of curved stair rails.
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const x=s*(20+j*7.1),z=-23-3.2*cos(j*.61)
   littoralTree(o,x+.83*sin(s+j),z+.74*cos(j*.697+s),11.5+r()*6.3,2.52,j)
  }
  for(let j=0;j<13;j++){
   const x=s*(17+18*r()),z=-14+j*2.77
   if(Math.hypot(x,z)>21&&j%2===0)littoralTree(o,x,z,9+r()*5,1.89,j+2)
  }
  for(let i=0;i<5;i++){
   const x=s*(63+r()*29),z=-57+i*13
   if(y(x,z)>.08)pine(o,x,z,8.6+r()*7.8,6.4)
  }
  for(let k=0;k<12;k++){
   let x=s*(17.2+.7*k),z=-37+k*4.02,Y=y(x,z)
   terraceEdge(o,s,k,x,z)
   for(let j=0;j<7;j++){
    let u=x+1.2*(r()-.5),v=z+3*r()-1.51
    const h=Y+.62+r()*.72,c=j%3?0x426325:r()>.5?0x943545:0xea6a52
    o.plants.push([j%3?'Hedge':'Blossom',u,h-.48,v,1.14,1.21,1.02,c,j])
   }
   solid(x,z,1.1,Y-.48,Y+1.06);mark(x,z,3.9,5)
  }
  for(let j=0;j<6;j++){
   const x=s*(34+7.14*j),z=-3+4*sin(j*.85),g=y(x,z)
   if(g<.62)continue
   const top=g+3.41
   t.beam([x,g-.3,z],[x,top,z],.117,cedar,6)
   for(let i=0;i<12;i++){
    const p=a=>[x+2.88*cos(a*PI/6),top-.97,z+2.88*sin(a*PI/6)]
    t.quad(p(i),p(i+1),[x,top,z],[x,top,z],i%2?paper:vermilion)
   }
   t.beam([x,g+.76,z],[x,g+.91,z],1.32,linen,10)
   solid(x,z,1.08,g-.45,g+1.1);mark(x,z,3.49,3.43)
  }
  for(let j=0;j<37;j++){
   const x=s*(60+j*1.4),z=30+7*sin(j*.33)
   const B=y(x,z)
   if(B>-2.6&&B<7.3)stone.ell(x,B-.62,z,2.1+r()*2,1.7+r(),2.32,0x918370,7,4,r(),.23)
  }
  buoy(o,26*s,119,s>0?0xa53729:0x137969,1.18,s<0)
 }
 // Courtyard paving now shares the walk surface in dock52-ground.mjs.
 // Hold the following reef generation on the same per-island seed.
 for(let j=0;j<180;j++)r()
 innTerrace52(o)
}

