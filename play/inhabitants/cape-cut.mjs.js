// The same coastRoad samples that carry a wheel also locate the rock
// cuts. Negative lateral distances point up the hill, away from the sea.
import * as T from '../vendor/three.module.min.js'
import {batch,shade,random,clamp01,sin,cos,hypot,min,max} from '../sculpt.mjs.js'
import {parcel,block} from '../atlas.mjs.js'
import {finishSurface} from '../art/weathering.mjs.js'

export function roadCut(group,road,ground){
 const r=random(55382),rock=batch(),joints=batch(),coping=batch(),growth=batch(),wires=batch()
 const shale=[0x6d695d,0x8f7b5a,0x79745f,0x968568,0x776954,0x5f625c]
 const slabs=[0x887e6c,0x746d60,0x91856f,0xa49576,0x777867,0xa9a07f]
 const f=(k,d)=>{
  const i=k|0,t=k-i,[x,,z]=road[i],[X,,Z]=road[i+1],a=X-x,b=Z-z,n=hypot(a,b)
  const u=x+a*t+b*d/n,v=z+b*t-a*d/n
  return [u,ground(u,v),v]
 }
 const raised=(p,y)=>[p[0],p[1]+y,p[2]]
 let length=0,checks=[]
 for(let i=62;i<=492;i++){
  const [x,,z]=road[i],[u,,v]=road[i+1]
  length+=hypot(x-u,z-v)
  const one=f(i,4.28),two=f(i,9.26)
  checks.push([i,length,max(0,two[1]-one[1])])
 }
 function point(row,h,grow,offset=0){
  const [i,s,rise]=row
  const seam=.29*sin(s*.317+2.1*h)+.128*cos(s*.81-4.4*h)+.083*cos(s*.559+7.4*h)
  const depth=4.23+h*5.53+seam+offset
  const base=f(i,depth)
  const edge=clamp01((rise-1.8)*.55)*clamp01(h*12)*clamp01(10*(1-h))
  const ledge=f(i,depth-(.44+.22*sin(s*.28+h*4.6)+.09*cos(s*1.4+h))*grow*edge)
  return [ledge[0],base[1]-.149+edge*(.12+.056*sin(s*2.37+h*5.2)),ledge[2]]
 }
 // Recess the lower beds, flare the fractured lip, then put the upper
 // return back into the hill. Staggered seams share a geological dip.
 const beds=[0,.138,.25,.432,.501,.669,.824,.925,1]
 for(let n=1;n<checks.length;n++){
  const a=checks[n-1],b=checks[n],u=b[1]
  if(max(a[2],b[2])<1.82)continue
  for(let j=1;j<beds.length;j++){
   const lo=beds[j-1],hi=beds[j],d=hi-lo
   const colour=shale[(j+Math.floor(u/48))%shale.length]
   const weight=.84+.096*sin(.8*j+u*1.36)+.078*cos(.13*u-j)
   const tint=shade(colour,weight)
   const k=.73+.24*cos(j*2.17+u*.32)+.19*sin(u*.78+j)
   const p=point(a,lo,.04),q=point(b,lo,.04)
   const x=point(a,hi-.13*d,k),z=point(b,hi-.13*d,k)
   rock.quad(p,q,z,x,tint)
   rock.quad(x,z,point(b,hi,.04),point(a,hi,.04),shade(colour,1.08))
   // A wet fault runs down a few surfaces. It stops at that bed.
   if(j!==1&&((n+7*j)%17===3||r()<.022)){
    const mid=p.map((v,i)=>v*.52+x[i]*.48)
    mid[0]+=.075*cos(n);mid[2]+=.064*sin(j)
    joints.beam(p,mid,.021,0x4f4838,4,.035)
    joints.beam(mid,x,.031,0x514a3a,4,.013)
   }
   const damp=sin(.15*u-.7*j)+.53*cos(.32*u+1.42*j)
   if(j>1&&damp>.78&&r()>.43&&a[2]>2.4){
    const L=.19+.21*r()+.09*damp
    growth.ell(x[0],x[1]+.052,x[2],L,.11+.067*r(),L*.86,0x5d7836,7,4,0,.14)
    for(let t=0;t<3;t++){
     const v=t*2.14+u*.24,len=.33+r()*.43,w=.064+.064*r(),dx=cos(v),dz=sin(v)
     const end=[x[0]+len*dx,x[1]-.22*r(),x[2]+len*dz]
     const a=[x[0]+len*.45*dx+dz*w,x[1]+.16,x[2]+len*.45*dz-dx*w]
     const b=[x[0]+len*.45*dx-dz*w,x[1]+.11,x[2]+len*.45*dz+dx*w]
     growth.quad(x,a,end,b,t===0?0x8eaa4d:0x42662f)
    }
   }
  }
 }
 // Mortared retaining wall at the foot of the steepest cuts.
 // Blocks follow the grade. Top slabs, weep holes and drainage stones
 // are independent of the strata, with their own physical footprint.
 let old=checks[0],i=0
 for(const row of checks){
  const [n,s,H]=row,[m,t,P]=old
  if(s-t<.81+.36*sin(i*.41))continue
  old=row;i++
  if(min(P,H)<2.41||n<78||n>489)continue
  const l=f(m,3.93),q=f(n,3.93),h0=.19+min(1.73,P*.175),h1=.19+min(1.73,H*.175)
  const finger=(k,h,base,top)=>{const p=f(k,3.807+.44*h);p[1]=base[1]-.19+(top+.19)*h;return p}
  const courses=3
  for(let j=0;j<courses;j++){
   const hi=(j+1)/courses,lo=j/courses
   const A=finger(m,lo,l,h0),B=finger(n,lo,q,h1),C=finger(n,hi,q,h1),D=finger(m,hi,l,h0)
   coping.quad(A,D,C,B,0x655f50)
   if(j===1&&i%6===1){
    const e=f((m+n)*.5,3.911),g=f((m+n)*.5,3.72)
    e[1]=g[1]=.5*(A[1]+D[1])
    joints.beam(e,g,.061,0x393b38,8,.052)
   }
   if(j===courses-1){
    const x=f(m,5.4),z=f(n,5.4);x[1]=D[1]-.09;z[1]=C[1]-.09
    coping.quad(D,x,z,C,0xada383)
    coping.quad(A,D,x,raised(x,-.55),0x76756a)
    coping.quad(C,B,raised(z,-.55),z,0x76756a)
   }
  }
  const A=f(m,4.52),B=f(n,4.52),u=B[0]-A[0],v=B[2]-A[2]
  parcel((A[0]+B[0])/2,(A[2]+B[2])/2,hypot(u,v)+.06,1.31,min(l[1],q[1])-.31,max(l[1]+h0,q[1]+h1),Math.atan2(v,u))
 }
 // Split fieldstones are keyed to the batter of the wall. Offset each
 // course separately instead of extending a vertical grid across the face.
 const facing=batch(),tile=(a,b,t)=>{
  const i=a[0]+(b[0]-a[0])*t,j=f(i,3.93)
  const h=.19+min(1.73,(a[2]+t*(b[2]-a[2]))*.175)
  const phase=a[1]+(b[1]-a[1])*t
  return (u,inset)=>{
   const p=f(i,3.807+.44*u-inset)
   const seam=.037*sin(phase*1.9+u*9.23)+.032*sin(.83*phase-u*.71)
   p[1]=j[1]-.19+(h+.19)*u+seam
   return p
  }
 }
 for(let course=0;course<4;course++){
  let a=checks[0],length=.54+.5*r()
  for(const b of checks){
   if(b[1]-a[1]<length)continue
   const old=a;a=b;length=.31+.82*r()
   if(min(old[2],b[2])<2.5||old[0]<78||b[0]>489)continue
   const lo=course*.25,hi=lo+.25,m=.034+.077*r()
   const tone=shade(slabs[Math.floor(r()*slabs.length)],.72+r()*.39)
   const rim=[],inside=[]
   for(const [k,j] of [[.03,.19],[.10,.06],[.78,.02],[.96,.12],[.992,.63],[.91,.94],[.27,.971],[.039,.88]]){
    const v=tile(old,b,k),e=tile(old,b,.5+(k-.5)*.82)
    rim.push(v(lo+(hi-lo)*j,.038))
    inside.push(e(lo+(hi-lo)*(.073+.854*j),.068+m+r()*.022))
   }
   const center=tile(old,b,.48)(lo+.13,.071+m+.027*r())
   for(let o=0;o<rim.length;o++){
    const j=(o+1)%rim.length
    facing.quad(rim[o],rim[j],inside[j],inside[o],tone,.76+o*.048)
    const t=facing.pt(...inside[o],tone)
    facing.pt(...inside[j],tone,.93);facing.pt(...center,tone,1.04)
    facing.idx.push(t,t+1,t+2)
   }
   if(course===3&&r()>.43){
    const count=2+Math.floor(r()*4)
    for(let n=0;n<count;n++){
     const k=.1+r()*.8,l=.42+r()*.75
     let s=tile(old,b,k)(1,.016)
     for(let n=0;n<6;n++){
      const w=.032+.046*r(),d=tile(old,b,k+.064*sin(n))(
       1-(n+1)*.079*l,.174+.082*sin(n*.79))
      growth.beam(s,d,.011,0x516436,4,.009)
      for(const o of [-1,1]){
       const v=tile(old,b,k+o*w*1.86)(1-(n+1)*.079*l-.052,.236)
       growth.quad(s,[d[0],d[1]+w,d[2]],v,d,o===1?0x486b33:0x689047)
      }
      s=d
     }
    }
   }
  }
 }
 // The cable is never drawn across the travelled lane. Stakes and
 // terminal equipment are placed on the windward shoulder.
 let prev=null
 for(const n of [102,166,223,273,313,350,385,416,445]){
  const base=f(n,3.13),top=raised(base,5.21+.38*sin(n*.15)),heads=[]
  wires.beam(raised(base,-.42),top,.092,0x67432d,8,.071)
  block(base[0],base[2],.09,base[1]-.39,top[1])
  wires.beam(base,raised(base,.75),.125,0x796e59,8,.115)
  const end=d=>{const v=f(n,d);v[1]=top[1]-.25;return v}
  wires.beam(end(2.71),end(3.91),.052,0x5b3b2c,5)
  for(const [l,d] of [2.83,3.73].entries()){
   const from=end(d),to=raised(from,.148)
   wires.beam(from,to,.045,0xe7dcb4,7,.062);heads.push(to)
   if(!prev)continue
   let last=prev[l]
   for(let j=1;j<=12;j++){
    const k=j/12,q=to.map((v,i)=>v*k+prev[l][i]*(1-k))
    q[1]-=k*(1-k)*2.72;wires.beam(last,q,.014,0x292c2b,4);last=q
   }
  }
  prev=heads
 }
 // Water runs down the inland shoulder all the way to the low quay.
 // Each iron grate and stone copes the measured slope at both ends.
 let lastDrain=510
 for(let i=510;i>34;i--){
  const A=f(lastDrain,2.49),B=f(i,2.49)
  if(hypot(A[0]-B[0],A[2]-B[2])<1.131)continue
  const mid=(lastDrain+i)*.5
  const e=(u,w,h)=>raised(f(u,w),h)
  const grate=i%23===0||i%37===11,lip=i%13===4?.063:.082
  const fill=grate?0x353731:i%5?0x858474:0x947f5f
  const v=lastDrain-.023
  joints.quad(e(v,2.36,.032),e(i,2.36,.038),e(i,2.78,.044),e(v,2.78,.049),fill)
  joints.quad(e(v,2.78,.049),e(i,2.78,.044),e(i,2.82,lip),e(v,2.82,lip+.008),0x545851)
  joints.quad(e(v,2.82,lip+.008),e(i,2.82,lip),e(i,2.94,lip+.024),e(v,2.94,lip+.021),0xa69979)
  if(grate)for(let k=0;k<9;k++){
   const a=i+(lastDrain-i)*(.07+k*.107)
   joints.beam(e(a,2.37,.059),e(a,2.78,.068),.026,0x746c5f,4)
  }
  if(i%4===1){
   const n=i+(lastDrain-i)*.43
   const x=f(n,2.827),y=f(n,2.948)
   joints.beam(raised(x,.069),raised(y,.071),.021,0x7d6a45,4)
  }
  if(i%7===2){
   const p=e(mid,3.082,.12)
   const a=e(i,3.04,.006),b=e(v,2.99,.016)
   growth.quad(a,b,p,e(mid,3.08,-.077),0x6f733d)
  }
  lastDrain=i
 }
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Do not stamp a second geometric fracture pattern on every stone.
 const shaleMat=m.clone()
 finishSurface(shaleMat,'rock')
 const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const face=rock.attach(group,shaleMat,'迴旋坡・風蝕岩層',true)
 const mason=facing.attach(group,m,'錯縫塊石')
 const foot=coping.attach(group,m,'坡腳石砌排水牆',true)
 const joins=joints.attach(group,m,'岩隙、排水孔與灰縫')
 const flora=growth.attach(group,leaf,'海風切面根叢')
 const posts=wires.attach(group,leaf,'沿岬電桿與垂纜',true)
 return d=>{
  face.visible=d<720;foot.visible=d<462;mason.visible=d<239
  joins.visible=d<173;flora.visible=d<183;posts.visible=d<605
  face.castShadow=d<170;foot.castShadow=d<170
 }
}

