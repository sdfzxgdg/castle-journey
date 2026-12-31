// Street fronts between the hand-built harbour blocks. The lighthouse
// promontory, broad landing square and eastern orchard are intentionally open.
import {transverse,shops52} from './art/quarter52-shops.mjs.js'
const {cos,sin,max,min,abs,PI}=Math
export function terraces({plots,trees,roads,ground,rand,overlap}){
 const additional=[]
 function lot(x,z,w,d,n,angle,side=1,quay=false){
  const c=cos(angle),s=sin(angle),heights=[]
  for(const i of [-1,1])for(const j of [-1,1]){
   heights.push(ground(x+i*c*w/2-s*j*d/2,z+i*s*w/2+j*c*d/2))
  }
  const low=min(...heights),high=max(...heights)
  if(low<1.3||high-low>6.7||plots.some(p=>abs(p.x-x)<26&&abs(p.z-z)<22&&overlap(x,z,w,d,angle,p)))return
  const q={x,z,w,d,n,low,high,angle,side,r:rand(),f:rand(),t:rand(),quay,old:true}
  additional.push(q);plots.push(q)
 }
 for(let s of [-1,1]){
  // Gallery roofs meet the smaller service blocks on the uphill side.
  lot(s*56.3,-22.14,11.63,7.15,3,s*.038,1)
  lot(s*54.8,5.74,13.66,8.32,s===1?3:2,s*.07,1)
  lot(s*37.05,5.53,10.74,7.34,s===1?3:2,s*.07,1)
  lot(s*55.58,33.28,11.94,8.186,s===1?2:3,s*.057,1)
  lot(s*55.52,62.67,10.92,9.57,3,-s*.137,1)
  lot(s*55.87,90.37,10.17,8.36,s===1?2:3,s*.204,1)
  lot(s===1?23.43:-17.75,55.92,8.24,7.19,s===1?3:2,s*.084,1)
  lot(s===1?23.192:-20.67,86.77,9.27,8.61,s===1?2:3,s*.157,1)
  lot(s*19.49,-50.112,13.08,7.076,s===1?3:2,-s*.064,1)
  // Narrow terrace over the old sea wall, curving inland and eventually
  // facing across the tide rather than marching down the hill in a grid.
  const bluff=s<0?
   [[79,119,13,10,2,.187],[95,121,12,10,3,.052],[112,124,12.36,9.9,3,.271],[126,130,11.1,9,2,.498],[133,143,13.67,10.2,3,1.009],[132,158,10.3,10,2,1.421],[124,171,11.3,10.2,2,1.183],[147,150,12.57,10.18,2,.681]]:
   [[78,116,12,9,3,-.228],[94,117,12.8,9.76,2,-.154],[112,123,13.2,10,2,-.46],[123,134,11,8.16,2,-.922],[116,147,10.32,8.21,2,-1.269],[130,150,10.22,8.47,2,-1.073]]
  for(const [u,z,w,d,n,angle] of bluff)lot(u*s,z,w,d,n,angle,1,true)
  for(let i=0;i<29;i++){
   let a=i*.032,x=s*(65+38*sin(a)),z=126+28*(1-cos(a))
   if(ground(x,z)>2.7)roads.push([x,z,3.26])
  }
  // Rows of clipped Italian cypress break the blocks rather than hide them.
  for(const [u,z,h] of [[26,34,10],[26.65,57.7,12],[27,86,9],[25.62,-23.82,13],[14.1,-21.38,10],[51,-50,13],[68,22,9],[65,59.31,12],[82,104,13]]){
   const x=s*u
   if(!plots.some(p=>abs(x-p.x)<p.w*.5+.84&&abs(z-p.z)<p.d*.5+.84))trees.push([x,z,h,.91])
  }
 }
 // The row above the west pier faces the sun and has a softer waterfront.
 lot(-58.414,46.656,13.834,11.393,2,-.059,-1)
 // The bakery neighbour is an authored block, including its shopfront.
 for(const p of additional){
  for(let k=trees.length-1;k>=0;k--){
   const [x,z]=trees[k]
   if(abs(p.x-x)<.52*p.w+1.236&&abs(p.z-z)<.54*p.d+1.297)trees.splice(k,1)
  }
 }
}

export function streetFront(q,api){
 const {face,strip,box,cone,turn,corners}=api
 const {x,z,w,d,n,r,t,f,wall,roof,a,b,y,top,up,hip,side,quay,old}=q
 const roofRise=top+up,aged=0x713d29,cream=0xf3d5a1
 const copper=r<.53?0x2d6461:0x556367,shutter=t>.57?0x285451:0x764233
 const form=q.quarter?.form,gable=form==='gable'
 const mansard=form==='loft'||!old&&f<.226&&!quay&&!gable&&form!=='hip'
 if(gable)transverse(q,api)
 else if(mansard){
  const mid=top+up*.73,A=a*.864,B=b*.734
  const base=corners(0,top,0,a,b),rise=corners(0,mid,0,A,B),crown=corners(0,mid+.093,0,A+.108,B+.085)
  strip(base,rise,roof,2,w,d,t,up*.741)
  strip(rise,crown,aged)
  const L=turn(-A*.815,roofRise,0),R=turn(A*.815,roofRise,0)
  face([crown[1],crown[0],L,R],roof,2,w,B,t)
  face([crown[3],crown[2],R,L],roof,2,w,B,t)
  face([crown[2],crown[1],R],roof,2,d,3,t)
  face([crown[0],crown[3],L],roof,2,d,3,t)
 }else{
  const e=corners(0,top,0,a,b),l=turn(-a+hip,roofRise,0),v=turn(a-hip,roofRise,0)
  face([e[1],e[0],l,v],roof,2,w,d/2,t)
  face([e[3],e[2],v,l],roof,2,w,d/2,t)
  face([e[2],e[1],v],hip?roof:wall,hip?2:0,d,up,t)
  face([e[0],e[3],l],hip?roof:wall,hip?2:0,d,up,t)
 }
 strip(corners(0,top-.248,0,a,b),corners(0,top,0,a,b),aged)
 if(!gable&&r>.08){
  const u=(t>.568?1:-1)*a*.574,v=-side*b*.41
  box(u,top+up*.29,v,.867,up*.76+1.039,.793,r>.65?0x884835:0xe4c69d)
  if(old||t<.417)box(u,roofRise+1.023,v,1.123,.233,.984,0xd89b62)
 }
 if(!gable&&!mansard&&f>.419)box(0,roofRise-.089,0,w-2*hip+.817,.239,.318,0xbc6743)
 if(!gable&&(quay||old||n>2&&t<.588)){
  const count=mansard?3:f>.57?2:1
  for(let i=0;i<count;i++){
   const u=(i-(count-1)*.5)*w*.249,v=side*b*(mansard?.884:.728),h=up*(mansard?.608:.478)
   box(u,top+.063,v,1.417,h,1.479,cream)
   box(u,top+h*.253,v+side*.765,.879,max(.711,h*.596),.047,0x283c42)
   const L=turn(u-.928,top+h,v+side*.926),R=turn(u+.928,top+h,v+side*.926),Q=turn(u,top+h+.63,v+side*.926)
   const back=turn(u,top+h+.63,v-side*.96)
   face([L,R,Q],cream);face([Q,L,turn(u-.928,top+h,v-side*.96),back],copper)
   face([Q,back,turn(u+.928,top+h,v-side*.96),R],copper)
  }
 }
 if(old&&q.quarter){
  shops52(q,api)
  return 1.262
 }
 if(old||r>.55){
  box(0,top-.68,0,w+.28,.216,d+.28,cream)
  box(0,y+3.34,0,w+.28,.193,d+.28,0xd4b991)
 }
 if(quay||n>=3&&t>.45){
  const red=t>.76?0x9e4931:t>.58?0x245451:0xc48c3d
  for(let j=-3;j<=3;j++){
   const u=w*.096*j,c=j%2?red:0xffe1a8
   face([turn(u-w*.048,y+3.21,side*(b-.381)),turn(u+w*.048,y+3.21,side*(b-.381)),
    turn(u+w*.048,y+2.674,side*(b+1.019)),turn(u-w*.048,y+2.674,side*(b+1.019))],c)
   if(old)box(u,y+2.45,side*(b+1.023),w*.096,.243,.034,c)
  }
 }
 if(quay||old||r>.446&&f>.801){
  const v=side*(d/2+.419)
  box(0,y+3.697,v,w*.832,.176,.823,cream)
  box(0,y+4.621,v+.322*side,w*.813,.091,.135,shutter)
  for(let i=0;i<7;i++)box((i-3)*w*.134,y+3.721,v+.317*side,.068,.943,.077,shutter)
  // Deep, dark shopfronts add human scale beneath the loggias.
  const bays=quay?4:3
  for(let j=0;j<bays;j++){
   const u=((j+.5)/bays-.5)*w*.812
   box(u,y+.071,d*side*.5,w*.708/bays,2.482,.117,j===1?0x6e412b:0x355354)
   if(old){
    box(u,y+.137,side*(d*.5+.089),.097,2.361,.091,shutter)
    box(u,y+1.99,side*(d*.5+.089),w*.715/bays,.101,.086,shutter)
   }
  }
 }
 // Tall, occasional round corner towers terminate long roof lines.
 if(!old&&!gable&&f>.964&&w>12&&n>2){
  const u=a*.731,v=side*b*.452,r0=min(w*.137,b*.394)
  cone(u,top-1.11,v,r0,up+1.72,cream,10,r0,1)
  cone(u,roofRise+.619,v,r0+.123,3.442,copper,10)
  cone(u,roofRise+3.861,v,.136,.913,0xdea245)
  return 4.784
 }
 return 1.261
}
