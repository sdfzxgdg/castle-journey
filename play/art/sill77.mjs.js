// The timber box step is high enough for a short visitor to see over the
// south sill. The samplers, end-grain and capped tread use the same planes.
const stepPlan=[
 [.62,2.57,1.87,2.976,.153],
 [.907,2.281,2.18,2.976,.308]
]
export function sill77(x,z){
 for(let i=stepPlan.length-1;i>=0;i--){
  const [left,right,riser,front,h]=stepPlan[i]
  if(x>=left&&x<=right&&z>=riser&&z<=front)return 41.14+h
 }
 return null
}
// A diagonal sole can span two separate, usable treads. Certify the
// actual front and side ledges and a single step of kitchen floor, not
// the cabinet behind them. The normal rise and obstacle limits still apply.
const [lower,upper]=stepPlan
const ledge=Math.min(upper[0]-lower[0],lower[1]-upper[1],upper[2]-lower[2])
export function sillContact77(x,y,z){
 if(x<lower[0]-ledge||x>lower[1]+ledge||z<lower[2]-ledge||z>lower[3])return null
 const h=sill77(x,z)??41.14
 if(Math.abs(y-h)>.002)return null
 return {id:'sill-tread',rise:0,width:upper[1]-upper[0],depth:ledge}
}
export function stool77(b){
 // Cabinet doors and inset stops below the counter. The brass hooks face
 // away from the step, toward the return next to the curved faucet.
 for(let j=0;j<4;j++){
  const x=.622+j*.599
  b.box(x,.443,2.993,.588,.7,.039,0x3f6459)
  b.box(x,.443,2.974,.488,.62,.035,j%2?0x678b7c:0x658b79)
  for(const y of [.161,.726])b.box(x,y,2.956,.491,.043,.032,0x779783)
  const q=x+(j%2?-.19:.19)
  b.beam([q,.684,2.97],[q,.684,2.898],.018,0x916833,8,.029)
  b.ell(q,.684,2.897,.031,.032,.023,0xe1a352,12,5)
 }
 for(const [x0,x1,z0,z1,h] of stepPlan){
  const x=.5*(x1+x0),z=.5*(z1+z0),w=x1-x0,d=z1-z0
  b.box(x,h-.092,z,w-.052,.119,d-.036,0x6d4235)
  for(const s of [-1,1]){
   const a=x+s*(w/2-.09)
   b.box(a,h-.096,z,.115,.123,d-.047,0x955738)
   b.box(a,h-.102,z0+.02,.084,.055,.008,0x754128)
   b.ell(a,h-.084,z0+.014,.018,.017,.008,0xbb8850,8,5)
  }
  const n=h>.2?4:6
  for(let k=0;k<n;k++){
   const t=z0+d*(k+.5)/n,u=d/n
   b.box(x,h-.019,t,w,.038,u-.004,k%2?0xb87a4c:0xbd844f)
   b.box(x,h-.004,t-u*.5+.003,w-.012,.008,.004,0xe4b775)
   for(const s of [-1,1])b.ell(x+s*(w*.5-.117),h+.0004,t,.0075,.001,.0075,0x533529,8,3)
  }
  // Patterned hide at the step edge stays visible from above.
  for(const s of [-1,1])b.box(x+s*(w*.5-.225),h+.001,z,.038,.002,d-.018,0x846143)
 }
 // A row of blue tiles just under the window. The sea stays continuous.
 for(let i=0;i<12;i++){
  const x=.408+.201*i
  b.box(x,.888,2.981,.196,.052,.053,i%3===1?0x468880:0x90b8a4)
 }
 // Enamel pitcher, curved handle and four chipped bowls beside the sink.
 b.beam([2.444,.92,3.36],[2.444,1.155,3.36],.116,0xe6dec3,20,.084)
 b.beam([2.444,1.151,3.36],[2.444,1.166,3.36],.092,0x276563,20,.098)
 b.beam([2.444,1.1661,3.36],[2.444,1.168,3.36],.078,0x634e3b,20)
 for(let j=0;j<10;j++){
  const p=k=>[2.532+.1*Math.sin(k*.1*Math.PI),1.035+.079*Math.cos(k*.1*Math.PI),3.36]
  b.beam(p(j),p(j+1),.016,0x26615b,6,.016,false)
 }
 for(let j=0;j<4;j++){
  const y=.919+j*.038
  b.beam([.644,y,3.45],[.644,y+.066,3.45],.082,0xdad7c3,16,.133)
  b.beam([.644,y+.066,3.45],[.644,y+.077,3.45],.133,j%2?0x476d79:0xb05c36,16,.134)
  b.beam([.644,y+.077,3.45],[.644,y+.078,3.45],.114,0xe7e3c8,16)
 }
}
export function stairs77(b){
 // Follow the original 15 true treads. Nose strips, lime joints and two
 // fastened ends stay below the walking surface. No floating top decals.
 const rise=2.487/15
 for(let i=0;i<15;i++){
  const x=11.947-(i+.5)*.308,y=-(14-i)*rise,z=-.94
  const split=(i%2?.38:-.31)+.081*Math.sin(1.9*i)
  b.box(x+.167,y-.039,z,.022,.032,2.21,0xb28457)
  b.box(x+.174,y-.021,z,.012,.016,2.196,0xe9c698)
  b.box(x+.155,y-.097,z+split,.006,.083,.006,0x6b5741)
  b.box(x+.005,y+.0086,z+split,.31,.0019,.007,0x977757)
  for(const s of [-1,1]){
   const u=z+s*1.067
   b.box(x,y+.009,u,.297,.002,.061,0xb39565)
   if(i%3===0||i===14){
    const line=z+s*1.114
    b.box(x+.013,y-.017,line,.181,.162,.134,0xac895f)
    b.box(x,y+.059,line,.112,.051,.113,0x7f6950)
    b.box(x,y+.103,line,.101,.044,.101,0xe0cea0)
    for(const h of [.485,.81])b.beam([x,y+h,line],[x,y+h+.049,line],.049,0xc9a763,10)
    b.ell(x+.105,y-.012,line,.009,.027,.027,0x775236,8,5)
   }
  }
 }
 // Mail slot pressed into the raised red cap, fasteners and the hinged flag.
 b.box(12.271,-1.474,-2.31,.093,.237,.465,0xb93b2b)
 b.box(12.325,-1.435,-2.31,.026,.061,.381,0x572c1f)
 b.box(12.355,-1.41,-2.31,.106,.019,.394,0xe8824c)
 b.box(12.339,-1.515,-2.31,.024,.059,.181,0xf9e3b6)
 for(const s of [-1,1])b.ell(12.341,-1.553,-2.31+s*.186,.011,.01,.01,0xd1924d,6,4)
 b.box(12.244,-1.349,-2.065,.033,.317,.024,0xf4ddad)
 b.box(12.306,-1.216,-2.065,.144,.111,.031,0xe24e33)
}
