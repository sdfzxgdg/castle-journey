// Work yards under the stockade. Coordinates are in metres from the
// survey point, Y absolute. Gate clearances are measured normal to the
// two separate roads. No part of the crossing is a replacement floor.
import {kilns} from './foundry.mjs.js'
import {oak,iron,ash,brass,tar} from './ore52-kit.mjs.js'
const {sin,cos,hypot,min,max,PI,ceil,atan2}=Math
const brown=0x895b3a,timber=0x70452d,roof=0x4c504e,tile=0x514139,skin=0xa76c49
const ink=[0x29282a,0x4a4140,0x383334,0x443b3a]
export const ramparts52=[[-42.732,65.62,-.57736],[74.357,-45.572,-1.02094]]
export function courtyard52(k,x,z,a=0,H=k.ground(x,z)){
 const c=cos(a),s=sin(a),P=(u,y,v)=>[x+u*c+v*s,H+y,z-u*s+v*c]
 const grade=(u,v)=>{const [i,,j]=P(u,0,v);return k.ground(i,j)-H}
 const board=(b,u,h,v,w,r,d,m)=>b.box(...P(u,h,v),w,r,d,m,a)
 const fill=(u,v,w,d,g,t)=>{const [i,,j]=P(u,0,v);k.box(i,j,w,d,H+g,H+t,a)}
 const brace=(u,h,v,U,Y,V,r,color=oak,end=r)=>k.wood.beam(P(u,h,v),P(U,Y,V),r,color,5,end,false)
 return {P,H,grade,board,fill,brace}
}
// A raised eave with a broken lower pitch and hip; long roof ridges run
// toward the piers instead of ending in the lid of the neighbouring shed.
function shedRoof(k,Q,w,d,y,pitch,tone,hip=.18){
 const {P,brace}=Q,{works,wood,trim}=k
 const half=w/2,front=d/2,n=max(5,ceil(w*.67))
 const edge=(u,h,s)=>P(u*half*(1-hip*(1-h)),y+pitch*(1-h)**1.37+.238*u**6,s*h*front)
 for(const s of [-1,1]){
  for(let j=0;j<n;j++){
   const u=-1+2*j/n,v=u+2/n
   for(let i=0;i<3;i++){
    const l=i/3,f=l+1/3
    works.quad(edge(u,l,s),edge(v,l,s),edge(v,f,s),edge(u,f,s),tone,.909+.091*cos(1.7*j))
    if(j%2===0)wood.beam(edge(u,l,s),edge(u,f,s),.069,tar,4,.082,false)
   }
   works.beam(edge(u,1,s),edge(v,1,s),.144,tar,5,.144,false)
   if(j%2)trim.beam(edge(u,1,s),P(u*half,y-.22+.24*u**6,s*(front-.793)),.098,brown,4)
  }
  for(let i=0;i<3;i++){
   const u=i/3,v=u+1/3
   works.quad(edge(s,u,-1),edge(s,v,-1),edge(s,v,1),edge(s,u,1),tone)
   for(let g of [-1,1])works.beam(edge(s,u,g),edge(s,v,g),.137,iron,6)
  }
  brace(s*half*.83,y-.31,-front*.88,s*half*.83,y-.31,front*.88,.164,tar)
 }
 for(let i=0;i<n;i++)works.beam(edge(2*i/n-1,0,1),edge(2*(i+1)/n-1,0,1),.217,iron,6)
}
function wings(k){
 const {ground,wood,stone,works,trim,lamp}=k
 const ends=[[[-63,57.4],[-22.8,75.6]],[[57.1,-61.6],[85.2,-31.3]]]
 for(const [i,[x,z,a]] of ramparts52.entries()){
  const H=max(104,ground(x,z)+15.71),Q=courtyard52(k,x,z,a,H)
  const {P,grade,board,fill,brace}=Q
  for(const s of [-1,1]){
   // Strut bases are stepped back from the road, with a shore-side
   // buttress where the old lintel stood alone in the marsh.
   const u=s*18.647,bottom=min(-16.7,grade(u,0)-.51)
   for(const p of [15.617,21.67])for(const side of [-1,1]){
    const v=2.83*side,t=p*s,g=grade(t,v)
    stone.beam(P(t,g-2.031,v),P(t,-9.34,v),1.284,0x5c5850,7,.804)
    if(p>18)brace(t,-9.83,v,t,1.276,v,.392,timber)
    for(let d=0;d<3;d++)works.beam(P(t,-9.47+d*2.637,v),P(t,-9.14+d*2.637,v),p>18?.427:.883,iron,7)
   }
   for(let side of [-1,1]){
    const v=side*3.136
    for(let j=0;j<5;j++){
     const t=u+(j-2)*1.268,low=grade(t,v)-1.457
     board(stone,t,(low-9.684)*.5,v,1.296,-9.684-low,1.071,0x655d53)
     board(wood,t,-5.133,v,1.202,9.398,.387,j%2?timber:brown)
    }
    for(let j=0;j<3;j++)board(wood,u,-9.229+3.649*j,v*1.048,7.377,.481,.418,tar)
    brace(u-3.22,-8.91,v*1.079,u+3.22,-1.453,v*1.079,.187)
    brace(u+3.22,-8.91,v*1.079,u-3.22,-1.453,v*1.079,.187)
    const r=side*4.26
    brace(u,-6.567,v,u,-3.42,r,.219)
    board(wood,u,-3.813,r,6.841,.39,1.714,oak)
    for(const q of [-2.8,0,2.8])brace(u+q,-3.678,r*1.136,u+q,-1.196,v,.117)
    board(wood,u,-2.591,r*1.169,6.453,.118,.161,tar)
    lamp(...P(u,-.881,r*1.18),1.467)
   }
   fill(u,0,7.173,7.05,bottom,.377)
   board(wood,u,.221,0,7.712,.631,8.017,tar)
   const [tx0,,tz0]=P(u,0,0),top=courtyard52(k,tx0,tz0,a,H)
   const y=i===1&&s>0?8.234:s<0?6.227:4.991
   // A view slit high above the threshold and a shuttered windward face.
   for(const v of [-1,1]){
    const r=v*3.463
    board(works,u,1.413,r,6.479,2.191,.244,0x965f3f)
    for(const du of [-3.07,-1.47,0,1.47,3.07])brace(u+du,.198,r,u+du,y,r,.18,tar)
    board(wood,u,y-1.51,r,6.441,1.551,.243,timber)
    board(wood,u,y-.792,r*1.096,7.892,.439,.291,tar)
    for(const h of [2.597,3.117])board(wood,u,h,r,6.987,.178,.217,oak)
    for(let l=0;l<3;l++)board(works,u+1.41,2.826+l*.384,r*1.012,2.628,.293,.157,0x60382a)
   }
   board(wood,u+s*3.135,y*.507,0,.394,y,6.71,timber)
   fill(u,0,6.747,7.113,0,y+2.207)
   shedRoof(k,top,9.866,10.013,y,2.117,s<0?roof:tile,.482)
   if(i===1&&s>0){
    brace(u,1.52,3.936,u,13.859,3.936,.118,tar)
    brace(u-.863,13.237,3.936,u+.862,13.237,3.936,.056,oak)
    for(let j=0;j<8;j++){
     const edge=(n,v)=>P(u+v*.704+.267*sin(n*.271),13.224-.559*n,3.933+.413*sin(n*1.063)-.179*n)
     works.quad(edge(j,-1),edge(j,1),edge(j+1,1),edge(j+1,-1),j===1||j===6?0xdaaf67:0x8f3224)
    }
   }
   const [sx,,sz]=P(s*21.486,0,0),[tx,tz]=ends[i][s<0?0:1]
   const L=hypot(tx-sx,tz-sz)
   if(L>.9){
    for(let j=0;j<=ceil(L/1.28);j++){
     const t=j/ceil(L/1.28),u=sx+t*(tx-sx),v=sz+t*(tz-sz),y=ground(u,v)
     stone.beam([u,y-2,v],[u,92.2,v],.97,0x6f6858,6)
     wood.beam([u,92.09,v],[u,98.613+.371*cos(j),v],.861,oak,6,.757)
    }
    k.box((sx+tx)/2,(sz+tz)/2,L,1.719,81,98.454,-atan2(tz-sz,tx-sx))
   }
  }
 }
}
function bin(k,Q,x,z,r,h,full=true){
 const {works,trim}=k,{P,grade}=Q
 const y=grade(x,z)
 works.beam(P(x,y-.13,z),P(x,y+h,z),r*.77,0x96744c,9,r)
 for(let j=0;j<4;j++){
  const q=.069+(h-.142)*j/3,w=r*(.831+.214*j/3)
  trim.beam(P(x,y+q,z),P(x,y+q+.076,z),w,j===0||j===3?iron:0x6e472c,9)
 }
 if(full)for(let j=0;j<6;j++){
  const a=j*2.39
  trim.ell(...P(x+cos(a)*r*.516,y+h,z+sin(a)*r*.516),.313*r,.162,.376*r,k.pick(ink),5,3,a,.269)
 }
}
function shelter(k,Q,w,d,h,open,tone){
 const {works,wood,stone,lamp}=k,{P,board,fill,brace,grade}=Q
 const n=ceil(w/4.45)
 for(let i=0;i<=n;i++){
  const u=w*(i/n-.5)
  for(const v of [-d/2,d/2]){
   const y=grade(u,v)
   stone.beam(P(u,y-.536,v),P(u,.394,v),.398,0x6e6154,6,.315)
   brace(u,.205,v,u,h-.116,v,.162,tar)
   if(i<n)brace(u,h-1.362,v,u+w/n*.33,h-.339,v,.103,brown)
   if(i)brace(u,h-1.362,v,u-w/n*.33,h-.339,v,.103,brown)
   fill(u,v,.369,.369,min(y,-.58),h)
  }
  if(i<n&&!open)board(wood,u+w/n*.5,1.512,-d/2,w/n,3.14,.14,brown)
 }
 for(const s of [-1,1]){
  board(wood,0,h-.454,d*s*.5,w+1.41,.353,.213,oak)
  brace(w*.5*s,h-.443,-d*.627,s*w*.5,h-.443,d*.627,.187)
 }
 if(!open)fill(0,-d/2,w,.317,-.3,3.13)
 fill(0,0,w+.859,d+1,h-.574,h+1.829)
 shedRoof(k,Q,w+2.41,d+1.984,h,1.676,tone)
 lamp(...P(w*.297,h-.916,d*.537))
}
function retorts(k){
 const {ground,wood,stone,works,box,post,pick,trim,lit}=k
 // A low, sealed charcoal burn and a cooling burn awaiting baskets.
 // Kilns are cut away at the flue and built into the ground in courses.
 for(const [x,z,R,a] of [[-29.37,-21.22,5.672,.269],[-22.741,-13.806,3.762,.625]]){
  const Q=courtyard52(k,x,z,a),{grade,P,board}=Q
  const n=31
  let prev
  for(const [j,[w,v]] of [[1.07,0],[1,.247],[.89,.447],[.817,.643],[.71,.786],[.48,.914],[.225,.943],[.05,.951]].entries()){
   const row=[]
   for(let i=0;i<n;i++){
    const b=2*PI*i/n,d=w*R*(1+.031*sin(b*5+j*.384)),u=d*cos(b),t=d*sin(b)
    row.push(stone.pt(...P(u,j?v*R*.884+.063*sin(b*4.34+j*.325):grade(u,t)-.683,t),
     [0x554438,0x775842,0x624637,0x74523d,0x926446,0x80523c,0x48342e,tar][j],.845+.237*sin(1.47*i+j*.073)))
   }
   if(prev)stone.band(prev,row)
   prev=row
  }
  post(x,z,R*.971,Q.H-1,Q.H+R*.842)
  for(let j=0;j<19;j++){
   const p=2*PI*j/19
   const E=(a,d)=>P(d*R*cos(a),d*R*.079,d*R*sin(a))
   stone.beam(E(p,1.067),E(p+.326,1.067),.39,0x5d5447,6,.316)
   if(j%3===1)wood.beam(E(p,1.144),P(.81*R*cos(p),R*.632,.81*R*sin(p)),.177,brown,6,.091)
  }
  for(let i=0;i<=10;i++){
   const node=j=>P(1.223*cos(PI*j/11),.827+1.363*sin(PI*j/11),R*.949)
   works.beam(node(i),node(i+1),.254,i%3?0x8d5841:0x653c2a,6)
  }
  board(works,0,.816,R*.993,2.124,1.729,.183,tar)
  for(let j=-3;j<=3;j++)board(trim,.266*j,.914,R*1.018,.156,1.611,.117,iron)
  board(lit,0,.492,R*1.036,1.764,.219,.049,0xff8043)
  // Stone throat and dark flue. Dry kindling against the cold oven.
  for(const s of [-1,1]){
   board(stone,s*1.225,.348,R*.951,.479,.83,.772,0x7e5f49)
   board(works,s*.698,1.994,R*.97,.36,.261,.483,0x603a2b)
  }
  works.beam(P(0,.808*R,0),P(0,.956*R,0),.834,0x554137,9,.637)
  works.beam(P(0,.954*R,0),P(0,.959*R,0),.483,tar,9)
  for(let j=-4;j<=4;j++){
   const m=j*.328
   for(let i=0;i<3;i++){
    const u=-R*1.126-.406*i,v=m+.06*sin(i)
    const y=grade(u,v)+.155
    wood.beam(P(u,y,v),P(-.759*R,.539*R+.109*i,v+.057*sin(j)),.143,i%2?0x8e6244:0x674732,6,.105)
   }
  }
  Q.fill(-R*1.144-.306,0,1.69,2.94,-.36,.47*R)
  Q.fill(0,.973*R,2.401,1.196,-.5,2.196)
 }
 // The existing three stacks are still the smoke sources. External
 // slaking sheds and feed walks connect them to the coaling yard.
 for(const [x,z,rise] of kilns){
  if(!rise)continue
  const {P,board,fill,brace}=courtyard52(k,x,z),level=7.347
  for(const s of [-1,1])for(const t of [-1,1]){
   const p=6.218*s,q=5.371*t
   const h=ground(x+p,z+q)-ground(x,z)
   brace(p,h-.329,q,p,level+.11,q,.24,tar)
   brace(p,level-2.693,q,p-1.211*s,level-.369,q,.17)
   fill(p,q,.483,.483,h-.32,level+.223)
  }
  for(const v of [-1,1]){
   board(wood,0,level-.15,v*5.873,13.54,.346,2.381,brown)
   board(wood,v*5.626,level-.151,0,2.492,.34,9.874,oak)
   for(let j=-3;j<=3;j++){
    brace(j*2.131,level,6.746*v,j*2.131,level+1.192,6.746*v,.064)
    brace(6.689*v,level,j*1.779,6.689*v,level+1.196,j*1.779,.073)
   }
   board(wood,0,level+1.126,6.746*v,13.887,.143,.168,tar)
   board(wood,6.689*v,level+1.141,0,.164,.154,13.636,tar)
   for(let j=-1;j<=1;j++)board(works,j*3.833,level+.093,6.241*v,3.429,.102,.457,iron)
  }
  fill(0,0,13.527,13.842,level-.336,level+1.266)
 }
 const room=courtyard52(k,-24.68,-35.064,-PI/2)
 shelter(k,room,11.753,7.539,5.236,false,tile)
 for(let j=-1;j<=1;j++)for(let s of [-1,1]){
  const u=j*3.271+1.1*s
  for(let l=0;l<8;l++){
   const z=-2.482+l*.557
   for(let h=0;h<7-l*.416;h++){
    if(l%2&&h%3===1)continue
    const y=.176+.389*h
    const a=room.P(u-1.133,y,z),b=room.P(u+1.094,y,z)
    wood.beam(a,b,.223,h%3===1?0x704a30:0x533521,6)
    if(l===7||h===6)trim.beam(b,room.P(u+1.123,y,z),.149,0xb18550,6)
   }
  }
 }
 room.fill(0,-.46,11.272,4.537,-.259,2.813)
 // Aisle of cut timber and open baskets below the ovens.
 const woodBay=courtyard52(k,-34.258,-4.849,-.263)
 for(let i=0;i<2;i++)for(let j=-2;j<=2;j++)bin(k,woodBay,j*1.461,i*1.754,.621,1.09,!!i)
 woodBay.fill(0,.862,7.233,3.139,-.13,1.212)
 k.pile(-39.506,-12.17,2.067,1.737,52,ink)
 k.pile(-35.731,-25.47,1.524,1.49,21,ink)
 // The drying shed faces the south gate road. Logs are sawn at the
 // outside bench and split crooked ends laid back under the eaves.
 const yard=courtyard52(k,-44.4,31.6,.976)
 shelter(k,yard,16.136,7.384,4.608,false,0x644632)
 for(let j=-2;j<=2;j++){
  const u=j*3.122
  const high=2+j+.634*Math.sin(j)
  for(let i=0;i<3;i++)for(let z=0;z<3;z++){
   const v=z*.637-2.849,p=.182+i*.408
   yard.brace(u-1.513,p,v,u+1.417,p+.029,v,.212,0x734733,.196)
  }
  if(j<0)bin(k,yard,u,2.983,.62,1.09)
  else for(let i=0;i<4+high;i++){
   const v=.196*(i%3)-.271,h=.226+i*.329
   yard.board(wood,u,h,v,2.673,.28,1.74,i%2?0xa37651:0x785039)
  }
 }
 yard.fill(0,-2.153,15.627,1.987,-.55,1.238)
 yard.fill(3.112,0,9.314,2.171,-.55,3.033)
 yard.fill(-4.679,2.986,4.346,1.23,-.55,1.1)
 const rack=courtyard52(k,-31.113,10.141,.236)
 for(let z of [-1,1]){
  for(let x of [-3,3])rack.brace(x,-.277,z,x,1.468,z,.173,tar)
  rack.brace(-3.193,.334,z,3.193,.334,z,.197)
 }
 for(let j=0;j<12;j++)rack.board(wood,.217*sin(j),.571+.186*j,0,6.63,.159,1.687,j%3?brown:0xae7648)
 for(let z of [-1,1])for(let x of [-1,1])bin(k,rack,5.16*x,1.263*z,.749,1.187)
 rack.fill(0,0,7.113,2.154,-.379,2.711)
 for(let x of [-1,1])rack.fill(5.16*x,0,1.495,3.954,-.378,1.343)
}
// Dry porch, lunch counter, dye rack and communal vats in the protected
// lee behind the hall. The laundress and loader work from these counters.
function homes(k){
 const {wood,works,trim,stone}=k
 const canteen=courtyard52(k,5.857,31.58,PI-.092)
 shelter(k,canteen,11.321,5.647,3.768,true,roof)
 const {P,board,fill,brace}=canteen
 for(let i=0;i<3;i++){
  const x=(i-1)*3.301
  for(const [z,h,d] of [[-.737,.917,1.089],[.471,.489,.389]]){
   board(wood,x,h,z,3.117,.129,d,i===1?timber:brown)
   for(let s of [-1,1])board(wood,x+1.161*s,h*.5,z,.175,h,d*.83,oak)
   fill(x,z,3.097,d,-.786,h+.074)
  }
  for(let j=-1;j<2;j++){
   const t=x+j*.637
   trim.beam(P(t,.979,-.556),P(t,1.091,-.556),.078,j===1?0x345657:0x99382e,9,.159)
   trim.beam(P(t,1.091,-.556),P(t,1.096,-.556),.141,0xbd9574,9)
  }
 }
 for(let i=-2;i<=2;i++){
  const u=i*1.916
  trim.quad(P(u-.916,3.298,2.772),P(u-.894,2.367,2.962),P(u+.896,2.417,2.936),P(u+.917,3.298,2.772),i===0?0xc69961:0x2f4f54)
 }
 brace(-5.871,3.297,2.79,5.871,3.297,2.79,.093,iron)
 // A water trough with the rim, stone legs, rack and drain sill tied
 // to the height of the terrace. The near side is for washing.
 const wash=courtyard52(k,-8.562,-30.21,.034)
 for(const s of [-1,1]){
  wash.board(stone,0,.423,s*.483,4.562,.836,.173,0x735f51)
  wash.board(wood,s*2.119,.417,0,.217,.832,.991,tar)
  wash.brace(3.128*s,-.171,-1.983,3.128*s,2.629,-1.983,.119)
  wash.fill(3.128*s,-1.983,.269,.269,-.282,2.632)
 }
 wash.fill(0,0,4.587,1.162,-.423,.841)
 wash.board(works,0,.76,0,4.111,.146,.836,0x346561)
 wash.brace(-3.264,2.386,-1.928,3.264,2.386,-1.928,.051,oak)
 for(let i=-2;i<=2;i++){
  const drape=(f,v)=>wash.P(i*1.083+(f-.5)*.941+.044*v*sin(7*f+i),2.39-v*(1.348+.139*sin(i)+.093*cos(8*f+i)), -1.93+.145*v+.057*cos(9*f+i*.42)+.085*sin(6*v+f))
  for(let j=0;j<7;j++)for(let [a,c] of [[0,.4],[.4,.81],[.81,.896],[.896,1]]){
   const tone=a===.81?0xc9b483:[0xcdad78,0x585575,0xb65a38,0xf6dc9e,0x46777b][i+2]
   trim.quad(drape(j/7,a),drape(j/7,c),drape((j+1)/7,c),drape((j+1)/7,a),tone)
  }
 }
 for(let j=0;j<5;j++)bin(k,wash,4.112+j*1.317,-2.25,.588,.796,false)
 wash.fill(6.763,-2.25,6.71,1.272,-.099,.801)
 // South gate garden strip, with retaining beams and late summer vines.
 const garden=courtyard52(k,16.639,57.986,.017)
 for(let i=-1;i<2;i++){
  const z=2.137*i
  for(const s of [-1,1])garden.board(wood,0,.067,z+.692*s,11.444,.349,.132,oak)
  for(let j=-7;j<8;j++){
   const x=.749*j,d=.399*sin(i+j*53)
   const y=garden.grade(x,z+d)
   for(let u=0;u<7;u++){
    const a=2.391*u+.581*j,p=garden.P(x,y-.036,z+d)
    const leaf=(f,n)=>garden.P(x+.518*f*cos(a)+.177*n*sin(a),y+.477*sin(f*1.86)+.064*n,z+d+.52*f*sin(a)-.161*n*cos(a))
    k.green.quad(p,leaf(.76,-1),leaf(1.16,0),leaf(.594,1),u%3?0x496339:0x789047)
   }
  }
 }
}
// A rope-ferry landing. The boat slip stays open under the loading
// frame, while a short chain of fenders sets the waterward boundary.
function booms(k){
 const {wood,works,trim,stone,post}=k
 for(const [x,z,a,w,count] of [[57,29,3.185,13.63,6],[24,84,.118,14.18,7],[103,-10.277,1.262,11.608,6]]){
  const Q=courtyard52(k,x,z,a,88.971),{P,grade,board,fill,brace}=Q
  for(let i=0;i<=count;i++){
   const u=w*(i/count-.5)
   for(let s of [-1,1]){
    const v=1.979*s,y=grade(u,v)
    brace(u,y-.531,v,u,.837,v,.173,tar)
    if(i===0||i===count){
     const [a,,c]=P(u,0,v)
     post(a,c,.178,y+88.34,90.014)
     for(let j=0;j<4;j++)trim.beam(P(u,.346+j*.081,v),P(u,.415+j*.081,v),.219,0xb58b53,7)
    }
    if(i)brace(u,-.193,v,u-w/count,-.193,v,.172,brown)
   }
   if(i)brace(u,-.238,-1.967,u-w/count,-1.143,1.963,.14)
  }
  for(let i=0;i<36;i++)board(wood,((i+.5)/36-.5)*w,0,0,w/36-.019,.181,4.341,i%3?brown:timber)
  fill(0,0,w,4.316,-1.83,.296)
  for(let i=-2;i<2;i++){
   bin(k,{...Q,grade:()=>.096},w*.37,i*.849+.394,.393,.742,true)
   board(works,-w*.274,.27,.29+i*.786,3.327,.312,.542,tar)
  }
  // Small quay cranes: the pair of feet and head tackle share one line.
  const xh=w*.22
  for(let i of [-1,1])brace(xh,.088,1.612*i,xh,4.486,0,.142)
  brace(xh,4.257,-1.51,xh,4.659,4.047,.149,brown)
  brace(xh,1.728,1.04,xh,4.55,3.161,.117,oak)
  trim.beam(P(xh,4.43,3.91),P(xh,.161,3.91),.026,iron,5)
  trim.beam(P(xh,.12,3.91),P(xh,.375,3.91),.127,iron,7)
  fill(xh,.834,.449,4.782,0,4.931)
 }
}
export function ironHamlet52(k){
 wings(k);retorts(k);homes(k);booms(k)
}

