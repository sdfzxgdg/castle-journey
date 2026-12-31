// Survey of the six central shop houses in studio/town.py after its east
// frontage offsets. The arcade beside the bakery remains completely open.
import {cut,workshop} from './port77-workshop.mjs.js'
const {sin,cos,PI,min,max,abs,hypot}=Math
const facades=[
 [1,-17.7762,43,12.8334,0x5e3830,3],[2,-18.3412,69,14.0824,0x244966,3],[13,-17,107,13,0x32605d,2],
 [17,22.7031,43,13.381,0x803f26,2],[18,23.0334,69,12.8804,0x435f46,2],[31,22.68,107,13,0x435f46,2]
]
const cream=0xf5d6a2,brass=0xc68c49,oak=0x97542e,iron=0x36443f,deep=0x392920
function openWindow(T,group,id,X,Z,Y,side,paint){
 const house=group.getObjectByName('Shutters/Plot '+('0'+id).slice(-2))
 if(!house)return false
 const g=house.geometry,{position:p,paint:a}=g.attributes,glass=[],back=[]
 for(let k=0;k<p.count;k++){
  const d=side*(p.getX(k)-X)
  if(d<-.002||d>.39||abs(p.getZ(k)-Z)>6.2||p.getY(k)>Y+3.24)continue
  const j=k*4,tag=a.array[j+3],tint=(a.array[j]<<16)+(a.array[j+1]<<8)+a.array[j+2]
  if(tag===6&&(tint===0x35454a||tint===0x3a6068))glass.push(k)
  else if(tag===4&&tint===paint)back.push(k)
 }
 // Four solid backing blocks and four panes, six split faces per box.
 if(glass.length!==96||back.length!==96)return false
 const local=new T.BufferGeometry(),points=p.clone()
 for(const [name,v] of Object.entries(g.attributes))local.setAttribute(name,name==='position'?points:v)
 for(const k of glass)points.setX(k,p.getX(k)-side*.202)
 for(const k of back)if(side*(p.getX(k)-X)>.14)points.setX(k,X+.079*side)
 local.setIndex(g.index);local.name=g.name;local.boundingSphere=g.boundingSphere.clone()
 house.geometry=local
 return true
}
function laneShops(T,group,mat,ground){
 const old=group.getObjectByName('Gardens/Rose walk')
 // The previous parcel shelf used a 3.052 m pitch even across the doorway.
 // Preserve all rose stems and flowers, including those beside the shop.
 if(!cut(T,old,(tag,c,i,p)=>p[3*i+2]>35&&(tag===13||tag===7&&c===0xefdfb9||tag===1&&c===0x48241c),n=>n===2736))return ()=>{}
 const rows=[]
 for(const [id,x,z,w,col,n] of facades){
  const side=x<0?1:-1,X=x+side*w*.5,Y=ground(x,z)
  if(!openWindow(T,group,id,X,z,Y,side,col))continue
  const kit=workshop(T),box=kit.part(4),wood=kit.part(1),metal=kit.part(3),ironwork=kit.part(11)
  const paper=kit.part(13),stone=kit.part(17)
  const pt=(u,y,d)=>[X+side*d,y,z-side*u]
  const plank=(q,u,y,d,W,H,D,c)=>q.box(...pt(u,y,d),D,H,W,c)
  const shade=id===2||id===31?0x557f80:id===18?0x86a578:id===13?0xc99343:0xa55735
  for(let j=0;j<4;j++){
   const U=(j-1.5)*3.25,door=j===2,base=min(Y+.713,ground(X,z-side*U)+.109)
   const top=Y+3.037,H=top-base,W=door?1.75:2.079,mid=(top+base)*.5
   // Deep vertical rebates, a glazing stop and a rain sill. A central
   // door keeps the original two handles and stays free of display stock.
   for(const k of [-1,0,1]){
    const a=U+k*(W-.11)*.5
    plank(wood,a,mid,.246,.069,H,.229,col)
    plank(box,a,mid,.181,.137,H*.931,.047,shade)
    if(k!==0){
     plank(box,a+k*.103,mid,.253,.144,H+.026,.35,col)
     plank(wood,a+k*.153,mid,.43,.044,H+.034,.049,shade)
     const foot=min(base-.028,ground(X+.495*side,z-side*(a+k*.104))-.084)
     plank(stone,a+k*.104,(foot+base+.396)*.5,.279,.269,base+.396-foot,.431,0xc5a07c)
     plank(stone,a+k*.104,base+.382,.284,.288,.057,.439,0xe9c490)
     plank(box,a+k*.117,top-.123,.314,.274,.246,.336,shade)
     plank(metal,a+k*.117,top-.149,.492,.193,.027,.023,brass)
    }
   }
   plank(wood,U,top-.084,.234,W-.024,.215,.306,col)
   plank(wood,U,base+.139*H,.241,W,.137,.317,oak)
   plank(box,U,base+.819*H,.247,W,.074,.312,col)
   plank(stone,U,top+.049,.276,W+.588,.122,.476,0xd4a476)
   plank(wood,U,top+.163,.204,W+.646,.122,.413,deep)
   plank(metal,U,top+.001,.468,W+.424,.028,.055,brass)
   for(let k=-1;k<=1;k+=2){
    // Stained fanlight. The lead bars meet at the putty edge.
    const y=base+.833*H
    for(let m=0;m<2;m++){
     const p=U+k*(m*.456+.062)
     ironwork.beam(pt(p,y,.188),pt(p+k*.192,top-.17,.188),.012,iron,4)
     ironwork.beam(pt(p+k*.192,top-.17,.188),pt(p+k*.367,y,.188),.012,iron,4)
    }
   }
   if(!door){
    const shelf=base+.205*H
    plank(wood,U,shelf-.042,.315,W+.146,.082,.316,0x8a492b)
    plank(metal,U,shelf-.014,.469,W+.165,.028,.034,brass)
    for(const s of [-1,1])wood.beam(pt(U+s*.721,shelf-.29,.108),pt(U+s*.721,shelf-.084,.424),.026,deep,4)
    // Each bay has a short run of goods set on its own ledge. Do not
    // overlap the centre stile or put an exterior shelf across the door.
    const stock=(id+j)%3
    for(let k=0;k<6;k++){
     const u=U+(k<3?-1:1)*(.189+.26*(k%3)),dy=.044*sin(k*3.47+id+j)
     if(stock===0){
      const height=.293+dy*1.36
      const color=[0x53433b,0x6b863d,0x8f492c,0x446774,0xdf9e50,0x965f37][k]
      plank(wood,u,shelf+height/2,.277,.183,height,.181,color)
      plank(paper,u,shelf+height*.61,.373,.147,.064,.022,0xe5c594)
      plank(paper,u,shelf+height+.008,.277,.188,.028,.186,0xb87c4e)
     }else{
      const radius=stock===1?.091:.098,color=stock===1?[0x4c785a,0x87502e,0x254d46][k%3]:k%2?0x709e9a:0xe3c695
      const jar=(a,b,r,R,c,q=box)=>q.beam(pt(u,shelf+a,.275),pt(u,shelf+b,.275),r,c,8,R,false)
      const h=stock===1?.317+dy:.204+dy,neck=stock===1?.038:.059
      jar(.002,h*.64,radius*.83,radius,color)
      jar(h*.64,h*.85,radius,neck,color)
      jar(h*.85,h,neck,neck,color)
      jar(.054,.104,radius*.976,radius*1.018,stock===1?0xf5d79f:0x264653,paper)
      wood.beam(pt(u,shelf+h-.026,.275),pt(u,shelf+h+.024,.275),neck+.011,stock===1?0xaf7b45:0x653e2c,8)
     }
    }
   }else{
    for(const k of [-1,1]){
     const ab=U+k*.11
     plank(metal,ab,base+1.122,.329,.089,.373,.039,brass)
     for(const f of [1.01,1.24])metal.beam(pt(ab,base+f,.327),pt(ab,base+f,.443),.023,brass,6)
    }
   }
   for(let level=1;level<n;level++){
    const h=Y+2.073+3.46*level
    for(const k of [-1,1]){
     // The original hinged panel has space above and below its midrail.
     const u=U+k*1.0365
     for(let l=0;l<12;l++){
      const y=h+(l<6?-1:1)*(.18+.142*(l%6))
      const a=pt(u-.162,y+.045,.242),b=pt(u+.162,y+.045,.242)
      const c=pt(u+.162,y-.052,.302),d=pt(u-.162,y-.052,.302)
      box.quad(a,b,c,d,col,.97+.14*cos(l))
      box.quad(d,c,pt(u+.162,y-.076,.302),pt(u-.162,y-.076,.302),shade,.71)
     }
     plank(box,U+k*.639,h,.236,.078,2.042,.104,cream)
    }
   }
  }
  // Cantilever brackets under the existing striped canopy.
  for(const a of [-1,1]){
   const u=a*(13*.815/2-.10)
   plank(ironwork,u,Y+2.878,.183,.123,.696,.122,iron)
   for(const y of [2.678,3.084])metal.beam(pt(u,Y+y,.22),pt(u,Y+y,.284),.043,brass,8)
   for(let j=0;j<7;j++){
    const r=t=>pt(u,Y+2.036+.657*sin(t*PI/2),.211+.976*(1-cos(t*PI/2)))
    ironwork.beam(r(j/7),r((j+1)/7),.023,iron,5,.023,false)
   }
  }
  const m=new T.Mesh(kit.build(),mat);m.name='Port / fitted window '+id
  m.receiveShadow=true;group.add(m)
  rows.push({m,X,Y,z})
 }
 return (x,y,z)=>{
  for(const q of rows){
   const d=hypot(x-q.X,y-q.Y-3,z-q.z)
   q.m.visible=d<99;q.m.castShadow=d<31
  }
 }
}
// Replace flat pennants with sewn panels using the same three existing
// ropes. The head of each flag is pinned. Moving only the small flag
// buffer avoids a 25,000 triangle re-upload of the pavement and arcades.
function flags(T,group,mat,ground){
 const cloth=group.getObjectByName('Arcades/Street furniture')
 const dyes=[0xf1e2b8,0xc0472a,0xebaa41,0xd54326,0x216377],tones=new Set([...dyes,0xcabe9b,0xa13c23,0xc58f37,0xb33820,0x1c5364])
 const original=[]
 const ok=cut(T,cloth,(kind,tone,i,p)=>{
  if(kind!==7||!tones.has(tone))return false
  if(dyes.includes(tone))original.push([tone,p[3*i],p[3*i+2]])
  return true
 },n=>n===108)
 if(!ok)return ()=>{}
 const kit=workshop(T),q=kit.part(7),anchors=[]
 for(const [i,z] of [42.94,69.194,107.618].entries()){
  const h=ground(0,z)+6.361-.097*i
  const peg=t=>[-12.55+28.97*t,h+.342*t-1.427*sin(t*PI),z+2.512*t]
  for(let j=0;j<20;j++){
   if(j%11===4)continue
   const f=.026+j*.048,a=peg(f),b=peg(f+.026)
   const tint=original.find(([,u,v])=>abs(u-a[0])<.02&&abs(v-a[2])<.02)?.[0]??dyes[(j+i)%5]
   const L=.746+.131*sin(i+j*5.167),start=q.idx.length
   let last
   for(let k=0;k<=4;k++){
    const t=k/4,r=[]
    for(let v=0;v<3;v++){
     const d=.5+(v-1)*.5*(1-.987*t)
     const index=q.pt(a[0]+(b[0]-a[0])*d+.096*t,a[1]+(b[1]-a[1])*d-t*L,a[2]+(b[2]-a[2])*d+.116*t,tint,.993-.122*v)
     r.push(index)
    }
    if(last)q.band(last,r,false)
    last=r
   }
   anchors.push({first:q.idx[start],f,L,j:i*20+j})
  }
 }
 const g=kit.build(),p=g.attributes.position,rest=p.array.slice()
 p.setUsage(T.DynamicDrawUsage)
 const m=new T.Mesh(g,mat);m.name='Port / sea breeze pennants'
 m.receiveShadow=true;group.add(m)
 let last=-1
 return (x,y,z,t,wind)=>{
  const d=hypot(x,y-11,z-72)
  m.visible=d<183&&cloth.visible
  if(!m.visible||t-last<(d<47?.024:.052)&&t>=last)return
  last=t
  for(const {first,f,L,j} of anchors){
   const w=.16+.36*wind,phase=2.96*t-21*f+j*.647
   for(let k=1;k<=4;k++){
    const h=k/4,a=.21+w*(.48+.34*sin(phase-1.16*h)+.19*sin(phase*2.29-3.9*h))
    const v=L*h,side=.12*w*h*sin(phase*.73)
    for(let u=0;u<3;u++){
     const index=first+3*k+u,offset=index*3
     p.setXYZ(index,rest[offset]+side,rest[offset+1]+v*(1-cos(a)),rest[offset+2]+v*sin(a)-.116*h+.034*h*cos(phase+u*2.2))
    }
   }
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
}
export function lane77(T,group,mat,ground){
 const draw=laneShops(T,group,mat,ground),flutter=flags(T,group,mat,ground),goods=stalls(T,group,mat,ground)
 return (x,y,z,t,wind)=>{draw(x,y,z);flutter(x,y,z,t,wind);goods(x,y,z)}
}

// The produce stalls share the street furniture's 4.219 m footprint.
// Return the front rail around each end and extend the lower boards
// as far as the actual cobbles under the downhill corners.
function stalls(T,group,mat,ground){
 const kit=workshop(T),q=kit.part(1),bolts=kit.part(3),strap=kit.part(11),leaf=kit.part(8),stone=kit.part(2)
 const cover=group.getObjectByName('Arcades/Street furniture')
 for(const [x,z] of [[-11,36],[11.35,53],[-11,82],[12,118],[-13,118]]){
  const base=ground(x,z),s=x<0?1:-1
  const P=(u,y,d)=>[x+s*d,base+y,z-s*u]
  for(const a of [-1,1]){
   const t=2.119*a
   for(let j=-5;j<=5;j++){
    const d=j*.279,h=min(-.023,ground(x+s*d,z-s*t)-base-.033)
    q.box(...P(t,(.967+h)*.5,d),.266,.967-h,.062,j%3===1?0x7e4828:0x9c5a31)
   }
   for(const y of [.1,.774])q.box(...P(2.173*a,y,-.013),3.183,.103,.077,0x673826)
   for(const d of [-1.335,.03,1.334]){
    strap.box(...P(2.216*a,.511,d),.067,.945,.021,iron)
    for(const y of [.104,.775])bolts.beam(P(2.217*a,y,d),P(2.247*a,y,d),.018,brass,6)
   }
   // Top and lower bearers join the four posts and canvas hem.
   q.box(...P(0,2.49,a*1.464),.144,.155,4.115,deep)
   for(const k of [-1,1])q.beam(P(a*2.027,1.911,k*1.47),P(a*1.396,2.51,k*1.47),.065,oak,5)
  }
  for(let j=-6;j<=6;j++){
   const u=j*.319,lo=min(-.021,ground(x+s*1.57,z-s*u)-base-.034)
   q.box(...P(u,(.984+lo)*.5,1.548),.063,.984-lo,.308,j%3?0x9e613a:0xae7443)
  }
  for(const y of [.097,.821])q.box(...P(0,y,1.589),.067,.102,4.286,0x673826)
  for(let j=0;j<4;j++){
   const a=(j-1.5)*1.028
   q.box(...P(a,1.164,1.669),.046,.088,.983,0xaa6837)
   for(const d of [-1,1]){
    q.box(...P(a+d*.469,1.139,.057),3.229,.137,.067,0xa56238)
    bolts.beam(P(a+d*.416,1.165,1.684),P(a+d*.416,1.165,1.714),.015,brass,5)
   }
   for(let k=0;k<3;k++){
    const u=a+.258*(k-1),d=1.183+.215*sin(k+j)
    leaf.quad(P(u,1.291,d),P(u+.059,1.407,d+.061),P(u+.15,1.486,d+.058),P(u+.097,1.374,d-.016),0x538236)
   }
  }
 }
 // Beds are lower than the original kerbstones. Only the recessed channel
 // and the edges against the cobbles are exposed. Preserve drain slots.
 for(const s of [-1,1])for(let j=0;j<208;j++){
  const a=22.564+j*.501,b=a+.501
  const p=(z,d,h)=>{
   const x=s*(5.916+.443*sin(z*.068)+d)
   return [x,ground(x,z)+h,z]
  }
  const course=(d,h,f,H,c)=>stone.quad(p(a,d,h),p(b,d,h),p(b,f,H),p(a,f,H),c)
  course(-.186,-.042,-.186,.032,0x665441)
  course(-.186,.032,.177,.032,0x876d52)
  course(.177,.032,.177,-.032,0x705642)
  if((a-32+.48)%11.42<1.063&&a>31.2&&a<114)continue
  const tone=j%5===0?0x817667:j%5===1?0x716555:0x776c5f
  course(-.197,.018,-.395,.009,0x645547)
  course(-.398,.009,-.641,.016,tone)
  course(-.642,.016,-.696,.004,0x514337)
 }
 const goods=new T.Mesh(kit.build(),mat)
 goods.name='Port / curb and greengrocers';goods.receiveShadow=true
 group.add(goods)
 return (x,y,z)=>{
  const d=hypot(x,y-8,z-73)
  goods.visible=d<135&&cover?.visible!==false;goods.castShadow=d<54
 }
}
