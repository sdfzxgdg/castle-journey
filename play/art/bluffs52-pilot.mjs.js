// The inner port and the outer sea use different types of navigation light.
// The inner one faces the fishing sheds. An occluded, flared white square
// shaft picks up the same verdigris as the boat enamel at the top landing.
const {sin,cos,PI,hypot,min,max}=Math
const teal=0x305e61,bronze=0x574b3b,ocher=0xc6864a,ivory=0xf1e2bd,slate=0x4e5657,iron=0x313e43
export function portLight52({berth:b,trim:t,lights,at,lot,post}){
 const X=8436,Z=4127,Y=at(X,Z),P=(u,h,v)=>[X+u,Y+h,Z+v]
 const plinth=(h,d,w,c)=>b.box(X,Y+h,Z,w,d,w,c)
 const perimeter=(w,t=.23)=>[[-w+t,-w],[w-t,-w],[w,-w+t],[w,w-t],[w-t,w],[-w+t,w],[-w,w-t],[-w,-w+t]]
 const levels=[[-1.65,4.68,slate],[1.28,4.68,0x847765],[1.51,4.95,0xbdad92],
   [1.74,4.96,0x675441],[1.82,4.36,0xe2cfac],[4.48,4.28,ivory],[4.67,4.57,0x9c917d],
   [4.87,4.52,0xf5e5c8],[5.01,4.09,0xc4b594],[13.35,3.04,ivory],
   [14.13,2.97,teal],[15.82,2.81,0xf2e6c7],[15.89,3.05,bronze],[16.29,3.77,teal],
   [16.64,4.04,slate],[16.79,4.06,0xf4ded2]]
 let ring
 for(let j=0;j<levels.length;j++){
  const [h,w,c]=levels[j]
  const row=perimeter(w,.47).map(([u,v])=>P(u,h,v))
  if(ring){
   const [base,r]=levels[j-1]
   for(let k=0;k<8;k++){
    const l=(k+1)%8
    b.quad(ring[k],row[k],row[l],ring[l],c,.932+.061*cos(2.43*k+.11*j))
    if(j===9||j===11)b.beam(ring[k],row[k],.144,0xdac5a2,5,.126)
   }
   const n=Math.ceil((h-base)/1.63)
   for(let k=0;k<n;k++){
    const u=max(r+(w-r)*k/n,r+(w-r)*(k+1)/n)
    lot(X,Z,2*u,2*u,Y+base+(h-base)*k/n,Y+base+(h-base)*(k+1)/n)
   }
  }
  ring=row
 }
 plinth(16.78,.12,7.61,0x534640)
 // Deep teal shutters and drip sills are seated against the actual taper.
 for(let k=0;k<4;k++){
  const a=k*PI*.5
  const H=(u,y,l)=>P(u*cos(a)+l*sin(a),y,l*cos(a)-u*sin(a))
  for(const y of [2.96,7.6,11.48]){
   const w=y<4?4.38:4.116-(y-5.01)*.126
   const rect=(h1,h2,g,c)=>{
    const r=y<4?.031:.126
    const V=(u,h)=>H(u,y+h,w-(h*r)+g)
    b.quad(V(-.72,h1),V(.72,h1),V(.72,h2),V(-.72,h2),c)
   }
   rect(-1.07,1.03,.02,teal)
   rect(-.91,.87,.042,0x2b444b)
   b.beam(H(-.95,y-1.11,w+.181),H(.95,y-1.11,w+.181),.129,ivory,4)
   for(const l of [-1,0,1])t.beam(H(.63*l,y-.92,w+.194),H(.63*l,y+.9,w-.016),.051,ivory,4)
   t.beam(H(-.88,y,w+.097),H(.88,y,w+.097),.067,ivory,4)
  }
  for(let s=-3;s<=3;s++){
   t.beam(H(s,16.8,3.87),H(s,18.23,3.87),.064,teal,6)
   if(s&&s%3===0)b.beam(H(s*.75,14.73,2.91),H(s,16.53,3.93),.21,bronze,6,.14)
  }
  for(let v of [17.49,18.23])b.beam(H(-3.89,v,3.87),H(3.89,v,3.87),.077,teal)
 }
 for(const [h,tall,w,r,c] of [[16.81,.91,2.56,2.41,teal],[17.72,.31,2.61,2.61,bronze],[21.11,.24,2.66,2.84,bronze],
  [21.35,.21,3.18,3.26,teal],[21.56,1.41,3.23,1.22,0x3c7671],[22.97,.63,1.22,.37,0x427874],[23.6,2.2,.167,.093,bronze]])
  b.beam(P(0,h,0),P(0,h+tall,0),w,c,12,r)
 post(X,Z,2.56,Y+16.78,Y+21.29)
 post(X,Z,3.21,Y+21.29,Y+22.52)
 post(X,Z,1.34,Y+22.52,Y+23.65)
 post(X,Z,.171,Y+23.65,Y+25.8)
 lights.beam(P(0,18.02,0),P(0,21.11,0),2.285,0xf8b754,12)
 for(let i=0;i<12;i++){
  const a=PI*i/6
  const v=(r,h)=>P(r*sin(a),h,r*cos(a))
  b.beam(v(2.33,18.),v(2.33,21.24),.106,teal)
  b.beam(v(3.26,21.56),v(1.21,22.97),.069,teal)
 }
 b.ell(...P(0,23.57,0),.39,.47,.39,ocher,10,6)
}

export function workingSlip52({berth:b,trim:t,at,post,lot,r}){
 // A repair bench, hose spool and stacked slatted salt baskets run along
 // the uphill wall, leaving both the landing disc and road approaches clear.
 const rope=0xb99053,wood=0xac6e35,dark=0x704225,net=0x315955
 for(const [x,z,h] of [[8330.07,4154.47,3],[8328.56,4154.52,2],[8329.16,4155.56,1],[8332.27,4154.54,1],[8367.63,4160.41,2],[8369.44,4160.58,1]]){
  const y=at(x,z)
  lot(x,z,1.416,.926,y-.51,y+h*.49)
  b.box(x,y-.17,z,1.43,.45,.92,0x554d40)
  for(let i=0;i<h;i++){
   const Y=y+i*.494
   b.box(x,Y+.067,z,1.318,.107,.816,dark)
   for(const s of [-1,1]){
    for(let k=0;k<3;k++){
     t.box(x,Y+.148+.146*k,z+.428*s,1.36,.103,.042,k===2?rope:wood)
     t.box(x+.691*s,Y+.148+.146*k,z,.053,.103,.896,k===2?wood:dark)
    }
    for(const q of [-1,1])b.box(x+.62*q,Y+.246,z+.402*s,.104,.497,.086,dark)
   }
  }
  for(let k=0;k<5;k++)t.ell(x+(r()-.5)*.86,y+h*.49-.127,z+(r()-.5)*.42,.223,.183,.186,k===2?0xdb562e:net,6,4)
 }
 const X=8331.56,Z=4155.23,Y=at(X,Z)+.511
 lot(X,Z,1.22,.942,Y-.83,Y+.68)
 for(let k of [-1,1]){
  const x=X+k*.513
  for(const s of [-1,1])b.beam([x,Y-.691,Z+s*.32],[x,Y,Z],.062,teal,6)
  b.beam([x,Y,Z],[x+.056*k,Y,Z],.544,teal,14)
 }
 for(let i=0;i<12;i++){
  const x=X-.51+i*.083
  t.beam([x,Y,Z],[x+.079,Y,Z],.415+.019*r(),i%2?dark:rope,14,.398)
 }
 b.beam([X-.71,Y,Z],[X+.71,Y,Z],.096,iron)
 // Rain gutter facing the sea. Its narrow bars stay flush with the slope.
 for(let n=0;n<10;n++){
  const x=8334.53+n*.84,z=4150.96+.183*sin(n*.64)
  if(at(x,z)<1.61)continue
  const P=(u,v,h=.013)=>[x+u,at(x+u,z+v)+h,z+v]
  t.quad(P(-.4,-.146),P(-.4,.146),P(.4,.146),P(.4,-.146),iron)
  for(let j=0;j<9;j++){
   const dx=j*.09-.35
   t.beam(P(dx,.13,.029),P(dx,-.13,.029),.021,slate,4)
  }
 }
 for(const [x,z] of [[8336.11,4152.13],[8372.58,4161.56],[8336.04,4179.12]]){
  const y=at(x,z),h=3.48+.46*r()
  if(hypot(x-8352,z-4158)<15)continue
  b.beam([x,y-.31,z],[x,y+h,z],.066,0x3d5156,8,.059)
  b.beam([x,y-.14,z],[x,y+.36,z],.137,0x334041,8,.084)
  post(x,z,.096,y-.28,y+h+.43)
  b.beam([x,y+h-.24,z],[x+.51,y+h+.31,z],.068,0x3f4c44)
  t.beam([x+.51,y+h-.14,z],[x+.51,y+h+.35,z],.117,0xffd782,8,.163)
  b.beam([x+.51,y+h+.311,z],[x+.51,y+h+.474,z],.247,teal,8,.068)
 }
}
