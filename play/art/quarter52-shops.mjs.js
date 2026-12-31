// The bay merchant houses share their bearings and footprints with the
// travel map. There is one threshold per opening, not a building-wide plinth.
const {abs,min,max,cos,sin,round,floor,hypot,PI}=Math
const linen=0xebd5af,stone=0xd4b597,dark=0x372c28,iron=0x344347
const joinery=[0x3c6059,0x6f482f,0x844535,0x365566,0x545641]
const chalk=0xf0dabb
function plinth(api,u,v,width,depth,low,high,col){
 const {strip,corners,face}=api
 const a=corners(u,low,v,width*.5,depth*.5),b=corners(u,high,v,width*.5,depth*.5)
 strip(a,b,col,4,width*1.4,depth*1.4,u,(high-low)*3)
 face(b,col)
}
// An end-gable roof is turned towards the road. The end wall, two slopes,
// barge boards, the ridge and the vent cap all have a common pitch.
export function transverse(q,api){
 const {top,a,b,w,d,up,side,roof,wall,t,old,r}=q
 const {turn,face,box}=api
 const A=top+up
 for(const dir of [-1,1]){
  const x=a*dir
  face([turn(x,top,-b),turn(x,top,b),turn(0,A,b),turn(0,A,-b)],roof,2,2*b,hypot(a,up),t)
  const v=b*dir
  face([turn(-a,top,v-.086*dir),turn(a,top,v-.086*dir),turn(0,A,v-.086*dir)],wall)
  if(!old&&dir!==side)continue
  const board=z=>[turn(-a,top+z,v),turn(0,A+z,v),turn(a,top+z,v)]
  const B=board(-.219),C=board(.069)
  for(let i=0;i<2;i++)face([B[i],B[i+1],C[i+1],C[i]],r>.62?linen:0x6d4132)
  const pane=(u,y,W,H,Z,col)=>face([turn(u-W,y-H,v+dir*Z),turn(u+W,y-H,v+dir*Z),turn(u+W,y+H,v+dir*Z),turn(u-W,y+H,v+dir*Z)],col)
  const k=top+.392*up
  for(const j of old&&w>9?[-1,1]:[0]){
   const u=j*.954,z=old?.642:.493
   pane(u,k,.591,z+.083,-.042,chalk)
   pane(u,k,.484,z,-.035,0x293944)
   pane(u,k,.04,z,-.021,linen)
   if(old){
    pane(u,k+.128,.49,.045,-.017,linen)
    box(u,k-z-.143,v+dir*.043,1.289,.118,.284,stone)
   }
  }
 }
 box(0,A-.106,0,.299,.246,d+.886,0xab613c)
 const u=(t>.53?-1:1)*a*.52,v=-side*b*.462
 const h=top+up*.401,H=A+.412
 plinth(api,u,v,.751,.69,h,H,0xb68668)
 box(u,H-.086,v,.933,.196,.931,stone)
 if(old)box(u,H+.09,v,.451,.644,.46,0x83412e)
}
// Deep reveals are built in three pieces to keep the arch's keystone,
// the transom and the moving shadows of the sun blind separate.
function opening(front,u,h,wide,y,tint,type,face,seed,yaw){
 const U=wide*.5,B=U+.159
 const p=(a,b,d)=>front(u+a,b,d)
 const panel=(l,r,a,b,d,col)=>face([p(l,a,d),p(r,a,d),p(r,b,d),p(l,b,d)],col)
 const glass=seed>.44?0x395151:0x2e4349
 const pane=(l,r,a,b,d)=>face([p(l,a,d),p(r,a,d),p(r,b,d),p(l,b,d)],glass,7+seed*8,r-l,b-a,yaw)
 panel(-B,B,h-.35,y+.126,.144,0x403125)
 panel(-U,U,h-.199,y,.171,tint)
 for(const s of [-1,1]){
  panel(s*U,s*B,h-.33,y,.224,stone)
  face([p(s*U,h-.29,.173),p(s*U,y,.173),p(s*U,y,.224),p(s*U,h-.29,.224)],0x735341)
 }
 if(type==='arch'){
  const foot=y-U
  pane(-U,U,foot,y+.036,.193)
  const arch=(a,r=U,d=.214)=>p(cos(a)*r,foot+sin(a)*r,d)
  for(let j=0;j<9;j++){
   const a=PI*j/9,b=PI*(j+1)/9,r=j===4?B+.134:B
   face([arch(a),arch(b),arch(b,r),arch(a,r)],j===4?chalk:j%3?linen:stone)
   if(j%2===1)face([p(-.038,foot,.208),p(.038,foot,.208),arch(a+.024,U,.208),arch(a-.024,U,.208)],stone)
  }
  panel(-U,U,foot-.071,foot+.041,.208,0x663e2e)
  panel(-.047,.047,h+.014,foot,.208,dark)
  for(let j=-2;j<=2;j++)panel(j*U*.318-.012,j*U*.318+.012,h+.061,foot-.068,.205,dark)
 }else{
  const base=type==='door'?h+.63:h+.403
  pane(-U+.071,U-.071,base,y-.119,.182)
  panel(-.047,.047,h+.052,y,.191,tint)
  panel(-U,U,y-.496,y-.414,.205,linen)
  if(type==='door'){
   panel(-.094,.094,h+.883,h+1.16,.208,0xb8954d)
   panel(-U+.048,U-.048,h+.18,h+.236,.209,0x472e23)
  }else{
   for(const j of [-1,1])panel(j*U*.517-.042,j*U*.517+.042,base,y-.113,.207,tint)
   panel(-U,U,base-.121,base+.04,.216,0x7d5334)
  }
 }
 panel(-B-.071,B+.071,y+.009,y+.166,.261,linen)
 panel(-B,B,h-.212,h+.103,.216,0x867260)
 face([p(-B,h+.103,.216),p(B,h+.103,.216),p(B,h+.103,.277),p(-B,h+.103,.277)],0xc5ad90)
}
function sunBlind(front,y,w,r,face,solid){
 const count=solid?6:13,tone=r>.74?0xb96530:r>.566?0x397167:r>.22?0x964a3f:0x364e60
 const width=w/count,x=-w*.5
 const pt=(i,v,h)=>front(x+i*width,y+h,v)
 for(let i=0;i<count;i++){
  const color=solid?(i===0||i===count-1?0x69624c:tone):i%2?0xf6e3bd:tone
  const a=pt(i,.186,.123),b=pt(i+1,.186,.123),c=pt(i+1,.932,-.073),d=pt(i,.932,-.073)
  const e=pt(i,1.694,-.479),f=pt(i+1,1.694,-.479)
  face([a,b,c,d],color)
  face([d,c,f,e],color)
  face([e,f,pt(i+1,1.69,-.674),pt(i+.5,1.691,-.757),pt(i,1.69,-.674)],color)
 }
 for(const i of [0,count]){
  const arm=(u,h,k)=>front(x+i*width+u,y+h,k)
  face([arm(-.04,-1.015,.161),arm(.04,-1.015,.161),arm(.04,-.503,1.687),arm(-.04,-.503,1.687)],iron)
  face([arm(0,-1.035,.178),arm(0,-.951,.178),arm(0,-.421,1.685),arm(0,-.501,1.685)],iron)
 }
}

// Stepped shops use their own surveyed elevation, including the rear doors.
// Return high enough to keep the underside of awnings above people's heads.
export function shopSurvey(q,ground){
 const {x,z,w,d,angle,y,top,side}=q,c=cos(angle),s=sin(angle)
 const lots=[]
 for(const sign of [side,-side]){
  const isShop=sign===side,k=isShop?w>12?4:3:1
  for(let i=0;i<k;i++){
   const u=(i+.5-k*.5)*w*.81/k,v=sign*(d/2+.239)
   const X=x+u*c-v*s,Z=z+u*s+v*c,h=ground(X,Z)
   const head=max(h+2.131,min(h+2.813,y+2.964))
   if(head+.293>top)continue
   const size=isShop?min(2.02,.81*w/k-.404):1.47
   lots.push({u,h,head,size,sign,X,Z,door:i===floor(k/2)})
  }
 }
 return lots
}
export function shops52(q,api){
 const {w,d,y,top,r,t,f,n,quay,x,z,side,quarter}=q
 const {box,turn,face,ground}=api
 const paint=joinery[floor(r*joinery.length)],v=side*d*.5
 const front=(u,h,o)=>turn(u,h,v+side*o),back=(u,h,o)=>turn(u,h,-v-side*o)
 const survey=shopSurvey(q,ground)
 let eave=y+3.181
 for(const j of survey){
  const main=j.sign===side
  const shape=main&&!j.door&&f<.59?'shop':j.door&&t<.61?'door':'arch'
  if(main)eave=max(eave,j.head+.357)
  if(!main&&j.head>y+3.266){
   // A rear entry opens one complete storey up from the low-front
   // door on the hill. Its surround hides the intersecting window.
   const W=j.size*.5+.55
   face([back(-W,j.h-.38,.124),back(W,j.h-.38,.124),back(W,j.head+.261,.124),back(-W,j.head+.261,.124)],0xc49171)
  }
  opening(main?front:back,j.u,j.h,j.size,j.head,paint,shape,face,r,q.angle)
 }
 // Stone base, painted pilasters and one folding blind, not a uniform
 // balcony across every building. The window bays share the wall shader's
 // rhythm and their rail is kept on the uphill side of the projection.
 const bays=round(w/3.19)
 for(const sign of [-1,1]){
  const U=sign*(w*.5-.211)
  const [a,,b]=front(U,0,.217),low=ground(a,b)-.34
  for(let i=0;i<6;i++){
   const u=U+sign*(i%2?.056:0),w=i%2?.304:.423
   const h=low+(eave-low)*i/6,H=low+(eave-low)*(i+1)/6-.025
   face([front(u-w/2,h,.15),front(u+w/2,h,.15),front(u+w/2,H,.15),front(u-w/2,H,.15)],i%3?stone:linen)
  }
 }
 box(0,eave+.071,v,w+.13,.192,.531,linen)
 if(t>.35||abs(x)<25)sunBlind(front,eave,w*(t>.35?.81:.644),f,face,x<0&&z>0)
 if(quay||f>.29){
  const start=r<.588?0:bays-2
  const span=min(2,bays),width=span*w/bays-.419
  const center=w*((start+span/2)/bays-.5),sill=max(eave+.287,y+3.773)
  box(center,sill,v+side*.349,width+.38,.129,.964,stone)
  const rail=(u,h,o)=>front(center+u,sill+h,o)
  const metal=(left,right,low,high)=>face([rail(left,low,.722),rail(right,low,.722),rail(right,high,.722),rail(left,high,.722)],iron)
  metal(-width*.5,width*.5,.257,.321);metal(-width*.5,width*.5,.931,.999)
  const posts=round(width/.248)
  for(let j=0;j<=posts;j++){
   const u=width*(j/posts-.5)
   metal(u-.024,u+.024,.119,.984)
  }
  for(const s of [-1,1]){
   const u=width*.5*s
   box(center+u,sill+.062,v+.352*side,.092,.101,.88,iron)
   box(center+u,sill+.933,v+.352*side,.075,.082,.88,iron)
   box(center+u,sill+.058,v+.719*side,.087,.961,.088,iron)
   const u0=u*.88
   face([rail(u0,-.53,.035),rail(u0,-.19,.021),rail(u0,.051,.78),rail(u0,.015,.708)],paint)
  }
  if(quay&&n>=3){
   const span=width*.38
   box(center,sill+.144,v+.375*side,span,.274,.542,0x994e31)
   for(let i=-2;i<=2;i++)box(center+span*.14*i,sill+.41,v+.368*side,span*.173,.217+.183*cos(2.4*i+r),.421,i%2?0x5d7130:0x768637)
  }
 }
 // Roof drip course and alternating upper-level casing.
 box(0,top-.591,0,w+.228,.163,d+.211,linen)
 if(n>2&&quarter.form!=='gable'){
  const y0=y+7.431
  for(let j=0;j<bays;j++){
   const u=w*((j+.5)/bays-.5)
   box(u,y0-.041,v+side*.091,w/bays*.575,.131,.366,stone)
  }
 }
}

