import {cos,sin,PI,min,max,random,shade} from '../sculpt.mjs.js'
import {wharfs} from '../inlets.mjs.js'
import {shoreTrade52} from './wharf52-trades.mjs.js'
import {dockRow52} from './wharf52-row.mjs.js'
import {districtParts,iron,oak,steel,zinc,tar,ore,wax,ochre,hawser,sheave} from './dock52-craft.mjs.js'
const wet=0x53483a,brown=0x77553c,stone=0x8f806b
// The narrow rows either side of the running rails are tension anchors,
// able to disappear at distance without changing the actual walk plane.
export const grate52=[[-5.11,-3.41,1.34],[-5.11,5.86,2.42],[4.78,9.24,2.08],[-5.11,17.33,1.67],
 [-13.849,12.936,2.236],[-13.849,23.628,1.823],[-17.52,-14.81,2.12],[-39.19,27.43,1.47],[-52.93,22.1,1.46]]
function surface(o,b,n){
 const Y=o.y,r=random(178201)
 const pt=(x,z,h)=>[x,Y(x,z)+h,z]
 function patch(x,z,w,d,h,c){
  const p=(s,q)=>pt(x+s*w*.5,z+q*d*.5,h)
  n.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),c)
 }
 for(const [x,z,L] of grate52){
  const count=Math.ceil(L/.173)
  for(let i=0;i<count;i++){
   const a=z+L*((i+.5)/count-.5)
   patch(x,a,.541,L/count+.004,.012,0x332720)
   patch(x,a,.449,.053,.023,i%3?steel:0x71533c)
   for(const side of [-1,1]){
    patch(x+side*.251,a,.058,L/count,.029,iron)
    if(i%3===1)patch(x+side*.251,a,.044,.029,.033,zinc)
   }
  }
 }
 for(const [x,z,F] of [[-3.674,2.33,.564],[3.84,-8.47,.419],[-16.13,5.141,.512],[-23.256,21.431,.487],[-37.234,26.146,.627],[-65.381,30.87,.451]]){
  const p=(j,d,h)=>pt(x+d*cos(j*PI/12)*F,z+d*sin(j*PI/12)*F,h)
  for(let i=0;i<24;i++){
   n.quad(p(i,0,.016),p(i,.883,.016),p(i+1,.883,.016),p(i+1,0,.016),0x45403a)
   n.quad(p(i,.88,.026),p(i,1,.026),p(i+1,1,.026),p(i+1,.88,.026),i%3?0x83502e:iron)
   if(!(i%3))n.quad(p(i-.23,.902,.033),p(i+.23,.902,.033),p(i+.23,.974,.033),p(i-.23,.974,.033),zinc)
  }
  for(let i=-4;i<=4;i++){
   const width=1.551*F*Math.sqrt(1-i*i/21)
   patch(x,z+.16*i*F,width,.033,.025,steel)
  }
 }
 // A fan of planing shavings, irregular wet marks under the trestles.
 for(let i=0;i<85;i++){
  const a=r()*PI*2,d=r()**.73
  const x=-21.56+cos(a)*d*3,z=10.73+d*1.578*sin(a)
  if(Math.hypot(x+21.56,z-10.29)<.349)continue
  const L=r()*.139+.071,w=r()*.039+.021
  const point=(s,t)=>pt(x+s*L*cos(a)-w*sin(a)*t,z+s*L*sin(a)+w*cos(a)*t,.021+.031*sin(3.14*s))
  const color=i%3?0xb97f45:0xdca66b
  for(let k=0;k<2;k++)n.quad(point(.5*k,1),point(.5*k,0),point(.5*k+.5,0),point(.5*k+.5,1),color)
 }
}

// Landward cranes already have their operating clearances. Keep the two
// launch lanes, freighter and both sides of every trestle accessible.
function breaker(o,b,n){
 const f=(x,target)=>{
  let d=18,e=79
  for(let j=0;j<12;j++){
   const v=(d+e)*.5
   if(o.y(x,v)<target)e=v;else d=v
  }
  return (d+e)*.5
 }
 for(const [l,r,salt] of [[-101.32,-83.3,1],[-66.63,-58.9,0],[-26.3,-17.7,1],[18.02,29.62,1],[57.3,70.1,0],[75.12,83.3,1]]){
  const count=Math.ceil((r-l)/2.66),sample=t=>{
   const x=l+(r-l)*t,z=f(x,1.16)-.31
   return [x,o.y(x,z)+.424,z]
  }
  const point=(p,h,v=0)=>[p[0],h,p[2]+v]
  for(let i=0;i<count;i++){
   const u=sample(i/count),v=sample((i+1)/count)
   const h=max(u[1],v[1]),x=(u[0]+v[0])*.5,z=(u[2]+v[2])*.5
   const L=Math.hypot(u[0]-v[0],u[2]-v[2]),a=Math.atan2(v[2]-u[2],v[0]-u[0])
   const box=(Y,W,H,D,col)=>b.box(x,Y,z,W,H,D,col,-a)
   box((h-3)*.5,L+.09,h+3,.884,stone)
   box(.062,L+.121,1.249,1.015,0x615943)
   box(h-.147,L+.122,.312,1.14,salt?0x918878:0x917660)
   b.beam(point(u,-3,.547),point(u,h+.11,.547),.216,wet,6,.192)
   b.beam(point(u,.28,.56),point(v,.31,.56),.204,wet,5)
   n.beam(point(u,h-.503,.45),point(v,h-.493,.45),.052,iron,5)
   for(let j=0;j<=1;j++){
    const q=point(u,h-.209-j*.553,.557)
    n.beam(q,[q[0],q[1]-.085,q[2]],.226,iron,7)
   }
   o.lot(x,z+.048,L+.113,1.273,-3,h+.154,a)
   if(i%4===1){
    b.box(x,h+.094,z,.833,.189,.481,steel,-a)
    b.beam([x,h+.19,z],[x,h+.68,z],.217,iron,8,.191)
    b.beam([x,h+.613,z],[x,h+.718,z],.31,ochre,8)
    o.solid(x,z,.341,h,h+.71)
   }
  }
 }
}

// Stone caissons and cross struts carry the heavy span at the bottom of
// the two timber piers. Their upper corners remain below walk support.
function frames(o,b,n){
 for(const pier of wharfs.filter(q=>q.id===17)){
  const x=pier.u,R=.5*pier.width-.28
  for(let d=1,i=0;d+8.4<pier.length;d+=8.4,i++){
   const z=pier.v+d,Y=pier.at(d)-.589
   if(o.y(x,z)>Y-.39)continue
   const base=min(-1.6,o.y(x-R,z)-.82,o.y(x+R,z)-.92)
   b.box(x,Y,z,2*R+1.04,.41,.581,steel)
   for(const s of [-1,1]){
    const u=x+R*s,p=[u,Y-.045,z]
    b.beam([u,base,z],p,.363,brown,7,.306)
    if(i%3===0)b.beam([u,base,z],[u,min(Y-.59,.343),z],.797,stone,8,.593)
    b.beam([u,min(Y-.44,-.823),z],[x-R*s,Y-.094,z+s*.213],.147,wet,4)
    if(s>0||x<0){
     const top=pier.at(d+8.4)-.413
     n.beam([u,Y,z],[u,top,z+8.4],.185,iron,5)
     for(let j=0;j<3;j++){
      const v=z+.116+j*2.694
      const H=pier.at(d+.116+j*2.694)
      n.beam([u+.124*s,H-.19,v],[u+.124*s,-1.47,v],.137,shade(oak,.78),6)
     }
    }
   }
  }
 }
}
// A shoreside hauling engine and a wheeled drum on the foreman's side.
// Keep every corner clear of the marked cross-track from flag to hall.
function capstan(o,b,n){
 const x=-21.27,z=34.49,Y=o.y(x,z)
 const H=Y+.586
 b.box(x,Y-.261,z,5.382,1.651,3.24,stone)
 b.box(x,H,z,5.45,.196,3.312,iron)
 for(const sign of [-1,1]){
  const u=x+1.112*sign
  for(const k of [-1,1])b.beam([u,H,z+k*.986],[u,H+1.241,z],.189,ore,5)
  b.beam([u,H+1.18,z],[u+.38*sign,H+1.18,z],.26,steel,10)
 }
 sheave(b,x,H+1.18,z,1.04,2.041,tar,ochre,14)
 for(let i=-7;i<=7;i++)n.beam([x+i*.106,H+1.18,z],[x+i*.106+.036,H+1.18,z],.838,i%3?0x9e7446:0xb69b65,13,.838,false)
 n.beam([x-.22,H+1.419,z+.789],[x-.456,H+.107,z+1.169],.046,wax,5)
 hawser(n,x-.951,H+.135,z+1.141,.39,wax,3)
 b.beam([x+1.84,H+.211,z],[x+1.84,H+.793,z],.671,steel,10)
 b.beam([x+1.84,H+.778,z],[x+1.84,H+.833,z],.716,iron,10)
 o.lot(x,z,5.454,3.319,Y-1.089,H+.182)
 o.lot(x,z,3.013,2.46,H,H+2.23)
 o.solid(x+1.84,z,.721,H,H+.864)
 o.mark(x,z,4.07,2.17,.633)
}
export function workingQuay52(o){
 const [b,n,done]=districtParts(o,'船塢・運材巷與駁岸',o.mat.trim)
 dockRow52(o,b,n)
 frames(o,b,n)
 breaker(o,b,n)
 headlands(o,b)
 capstan(o,b,n)
 shoreTrade52(o,b,n)
 surface(o,b,n)
 done()
}

// The shipyard was levelled between two spurs. The town retaining bank
// has an engineered batter. Beyond the eastern slip, unquarried slates
// break down into detached ribs. Resolve both against the real tide line.
export function rim52(Y,s,z){
 let lo=92,hi=161
 for(let k=0;k<12;k++){
  const m=(lo+hi)*.5
  if(Y(s*m,z)<0)lo=m;else hi=m
 }
 return (hi+lo)*.5
}
function headlands(o,b){
 const r=random(172913),Y=o.y
 const lean=(x,z,u,w,rise,lo,hi)=>{
  const a=Math.atan2(w-z,u-x),len=Math.hypot(w-z,u-x)
  o.lot((x+u)*.5,(w+z)*.5,len+.085,rise,lo,hi,a)
 }
 // Each toe is keyed below the local seabed. Make the copings go
 // back into the slope rather than leaving an open face from above.
 const works=z=>{
  const edge=rim52(Y,-1,z),h=6.7+.36*sin(.139*z)+min(0,(z-67)*.384,(109-z)*.496)
  const foot=1.4+.76*cos(z*.089)
  const toe=-edge+foot,top=-edge-2.61
  const inside=-edge-h*1.51-1.4
  const profile=(y,f=0)=>[toe+min(1,max(0,y/h))*(top-toe)+f,y,z]
  return {toe,h,profile,back:[inside,h*.862,z],end:[top,h,z]}
 }
 const wall=(A,B,c,f=1)=>b.quad(A[0],A[1],B[1],B[0],c,f)
 for(let i=0;i<23;i++){
  const z=60.84+i*2.39,Z=z+2.39,a=works(z),d=works(Z)
  const profile=(q,z)=>{
   const P=q.profile,H=q.h
   return [P(min(-2.37,Y(q.toe,z)-.86)),P(.54,.25),P(.71,.11),P(H*.431),P(H*.44,-.073),P(H*.51,-.086),P(H-.54),P(H-.47,.144),P(H,.062),q.back]
  }
  const A=profile(a,z),B=profile(d,Z)
  for(let j=0;j<A.length-1;j++){
   const c=[0x463e31,0x817564,0x695c51,0x433c33,0x91806e,0x91816c,0x47433b,0xaf9c80,0x8e836d][j]
   wall([A[j],A[j+1]],[B[j],B[j+1]],c,.79+r()*.29)
  }
  if(!i||i===22){
   const cap=i?B:A
   for(let j=0;j<cap.length-2;j++)b.idx.push(b.pt(...cap[j],stone),b.pt(...cap[j+1],stone),b.pt(...cap.at(-1),stone))
  }
  // Mortared stone keys and iron rainwater outlets catch the afternoon
  // light at the turn into the basin. Keep the actual slip free of both.
  if(i%3===1){
   const L=works(z+.792),S=[.159,1.396,3.435,a.h+.077]
   let first=A[0],last=profile(L,z+.792)[0]
   for(const y of S){
    const face=a.profile(y,.656),far=L.profile(y,.656)
    wall([first,face],[last,far],0x706453,.88+r()*.14)
    for(const [p,q] of [[first,face],[last,far]])wall([p,q],[[p[0]-.976,p[1],p[2]],[q[0]-.976,q[1],q[2]]],0x615646)
    first=face;last=far
   }
   const E=p=>[p[0]-1.392,p[1],p[2]]
   wall([first,E(first)],[last,E(last)],stone)
   const h=1.94+.361*sin(7.81*i)
   const tail=L.profile(h,-1.48),mouth=L.profile(h,.86)
   b.beam(tail,mouth,.231,iron,7,.228)
   b.beam(mouth,[mouth[0]+.059,h,mouth[2]],.186,0x292727,7)
  }
  lean(a.toe-1.256,z,d.toe-1.256,Z,3.2,-3.76,max(a.h,d.h)*.61)
  lean(a.end[0]-.49,z,d.end[0]-.49,Z,3.83,min(a.h,d.h)*.55-1,max(a.h,d.h)+.07)
 }
 // The exposure steps down along a dipping bedding plane. Several
 // longitudinal seams weather out at distinct heights; not a row of
 // independent round boulders. Lower rock is iron stained and tide wet.
 function cliff(z,edge,fade){
  const crumple=sin(.386*z+.468)+.32*cos(1.56*z)
  const land=edge+10.56+crumple*1.85,landY=Y(land,z)
  const H=(max(1.4,landY)+.378+.51*crumple)*fade
  const toe=edge-(2.84+crumple+1.54*r())*fade
  const P=(x,h,d=0)=>[x,h,z+d]
  const bed=(t,s=0)=>P(toe+(land-toe)*t+s,H*t+sin(z*.33-4.29*t)*.33,.31*cos(3.12*t+z))
  const root=land+1.62
  return [P(toe,min(-2.3,Y(toe,z)-.88)),P(toe-.573*fade,.217),bed(.081,-.348),bed(.214,-1.28),bed(.232,-.787),bed(.296,-1.8),bed(.49,-2.66),bed(.52,-1.66),bed(.607,-2.68),bed(.844,-3.73),bed(.897,-2.73),bed(.949,-1.97),P(land,H),P(root,Y(root,z)-.763)]
 }
 let previous
 for(let i=0;i<=43;i++){
  const z=35.28+i*1.634,f=min(1,i*.374,(43-i)*.288)
  const current=cliff(z,rim52(Y,1,z),f)
  if(i===0||i===43){
   for(let j=0;j<current.length-2;j++)b.idx.push(b.pt(...current[j],stone),b.pt(...current[j+1],stone),b.pt(...current.at(-1),stone))
  }
  if(previous){
   const lum=.91+.179*r()+.057*cos(.631*z)
   for(let j=0;j<current.length-1;j++){
    const c=[0x423b35,0x594c41,0x8f7962,0xb09a70,0x654f42,0x826954,0xa6957c,0x4b413a,0x917963,0xab9071,0x796c52,0x747245,0x595532][j]
    wall([current[j],current[j+1]],[previous[j],previous[j+1]],c,lum*(.926+.14*r()))
   }
   if(f>.21){
    for(const [k,w,u,v] of [[1,5.81,0,5],[6,4.38,5,8],[9,3.82,8,12]]){
     const a=previous[k],d=current[k],top=max(previous[v][1],current[v][1]),low=min(current[u][1],previous[u][1])
     if(top<=low)continue
     if(k===1){
      // The toe runs into an acute buttress. A single rotated parcel
      // would leave the outer tip of the bend open at water level.
      o.lot((a[0]+d[0])*.5+w*.5-.136,(a[2]+d[2])*.5,w,Math.abs(d[2]-a[2])+.06,low-.64,top+.17)
     }else lean(a[0]+w*.32,a[2],d[0]+w*.32,d[2],w,low-.64,top+.17)
    }
   }
  }
  previous=current
 }
 // Detached slabs follow the parent rock grain, grading down into
 // wave wash. Build broad irregular faces with buried lower corners.
 for(const s of [-1,1]){
  for(let j=0;j<27;j++){
   const z=s<0?65+r()*61:44+r()*60
   const edge=rim52(Y,s,z)
   const shore=s*(edge-(s<0?1.52:3.56)-r()*(1.13+2.34*(1+sin(.213*z))))
   const wx=1.1+1.82*r(),wz=wx*(.636+.786*r()),H=.396+r()*(1.71+cos(z*.21))
   const shape=[[-.79,-.64],[-.13,-1.05],[.77,-.47],[.97,.24],[.262,1.07],[-.826,.696]]
   const crown=b.pt(shore+.17*wx,H*1.11,z-.03*wz,0x97826b),light=.764+.36*r()
   let last
   for(let k=0;k<3;k++){
    const row=shape.map(([u,v])=>{
     const x=shore+wx*(u*[1,.94,.702][k]+.073*k)
     const w=z+wz*(v*[1,.91,.645][k]+.051*k)
     const y=[min(-2.39,Y(x,w)-.414),.113,H*(.853+.309*v+.123*u)][k]
     return b.pt(x,y,w,[0x3f362f,0x655549,0x918169][k],light*(.894+.21*r()))
    })
    if(last)b.band(last,row)
    last=row
   }
   for(let k=0;k<last.length;k++)b.idx.push(last[k],crown,last[(k+1)%last.length])
   o.lot(shore,z,wx*1.852,wz*1.83,min(-1.94,Y(shore,z)),H*1.17)
  }
  for(let j=0;j<9;j++){
   const z=s<0?63+j*7.25+2.1*r():41+j*7.31+3.4*r(),x=s*(rim52(Y,s,z)+12.71+r()*2.91)
   const hue=[0x527242,0x385e32,0x637531,0x8c9239][j%4],k=1.52+2.03*r()
   o.plants.push(['Ivy',x,Y(x,z)-.224,z,k*1.072,k*.987,k*1.37,hue,z,-.071,-s*.22])
   o.mark(x,z,k*1.41,k,.78)
  }
 }
}
