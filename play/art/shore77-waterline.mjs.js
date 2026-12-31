// Contact bands on the existing wet abutments. The old fill and supports
// stay in place: these stones key 4 cm back into the face of each pier.
import {random,shade} from '../sculpt.mjs.js'
const {sin,cos,min,max,abs,hypot,floor}=Math
export function waterline77(b,x,z,a,h){
 const C=cos(a),S=sin(a),r=random(3897+floor(h*63)),base=h+2.085
 if(h>282)return
 function course(lo,hi,w,d){
  const rows=Math.ceil((hi-lo)/.582)
  for(let m=0;m<rows;m++){
   const y=lo+m*(hi-lo)/rows,H=(hi-lo)/rows
   const submerged=y<277.33,washed=y<278.01
   for(let f=0;f<4;f++){
    const W=f%2?d:w,D=f%2?w:d,Q=f<2?-1:1
    const P=(u,v,t)=>{
     const l=f%2?Q*(D+t):u,n=f%2?u:Q*(D+t)
     return [x+C*l+S*n,y+v,z-S*l+C*n]
    }
    let u=-W
    while(u<W-.01){
     const e=u+(.99+r()*.675)*((u===-W&&m%2)?.64:1),v=e+.46>W?W:e
     const depth=.027+.031*r(),l=u+.009,R=v-.009
     const stain=submerged?0x4a5748:washed?0x6a7255:m%4===2?0x988d78:0x857c6a
     const stone=shade(stain,.86+.255*r())
     const A=P(l,.012,depth),B=P(R,.012,depth),L=P(l+.038,H-.037,depth),T=P(R-.043,H-.037,depth)
     b.quad(A,B,T,L,stone)
     b.quad(L,T,P(R,H,-.034),P(l,H,-.034),stone,1.18)
     b.quad(A,L,P(l,H,-.034),P(l,.012,-.034),stone,.601)
     b.quad(B,T,P(R,H,-.034),P(R,.012,-.034),stone,.731)
     u=v
    }
   }
  }
 }
 if(base>275.13)course(max(275.056,h-3.04),base,3.24,3.335)
 if(base<281.44)course(max(base,275.056),281.483,2.135,2.665)
}
// Fine edge growth follows the wet contour on real 8 m terrain. Each
// basal joint sits in the bank and rises by at most one blade length.
export function waterPlants77(b,at,tide,deny){
 const r=random(tide?911471:591342),sedge=tide?[0x778249,0xa69b50,0x745831,0x8c8541]:[0x628047,0x4f734e,0x647c43,0x809256]
 const band=tide?[[-97,-44,-6,40,1890]]:[[-114,-68,-56,25,2011],[-207,-48,-111,-46,1150],[-199,-24,50,131,879]]
 for(const [left,right,from,to,count] of band)for(let i=0;i<count;i++){
  const u=left+r()*(right-left),v=from+r()*(to-from),y=at(u,v)
  if(tide?(y<-.119||y>.531):(y<276.69||y>278.817))continue
  if(tide){
   if(abs(u-v+84)<6.19||(u> -68&&v>22.1&&v<35.2)||(u> -58&&v<22.1)||(u< -84&&v<.4)||deny(u,v))continue
  }else{
   const pitch=hypot(at(u+.41,v)-at(u-.41,v),at(u,v+.41)-at(u,v-.41))
   if(pitch>1.01||deny(u,v))continue
  }
  const h=tide?.171+r()*.471:.324+r()*.398
  for(let j=0;j<7;j++){
   const a=r()*6.283,C=cos(a),S=sin(a)
   const x=u+C*r()*.24,z=v+S*r()*.24,Y=at(x,z),k=h*(.51+.43*r()),w=.034+r()*.037
   const col=sedge[j%4]
   const pt=(d,m,t,f)=>b.pt(x+C*d*k-S*w*t,Y+m,z+S*d*k+C*w*t,col,f)
   const A=pt(0,-.072,-.44,.395),B=pt(0,-.072,.44,.495),D=pt(.24,k*.638,-.78,.87),E=pt(.24,k*.614,.804,1.16),F=pt(.528,k*.877,.097,1.186)
   b.idx.push(A,B,D,B,D,E,D,E,F)
  }
 }
}
// Follow the two small flooded arms below the arcade. Dark, low sheets
// break along the contour; the planted side rises out of the survey bed.
export function ledge77(rock,leaves,at,aprons){
 const r=random(134104)
 for(let z=-56;z<=19;z+=1.146){
  let prev=at(-131,z)
  for(let i=-130;i<=-66;i++){
   const next=at(i,z),q=prev
   prev=next
   if((q-277.121)*(next-277.121)>0||abs(next-q)<.21)continue
   const x=i-1+(277.121-q)/(next-q)
   const gx=at(x+.364,z)-at(x-.364,z),gz=at(x,z+.364)-at(x,z-.364),len=hypot(gx,gz)
   if(len<.415||aprons.some(([a,b])=>hypot(a-x,b-z)<4.53))continue
   const C=gx/len,S=gz/len
   const xy=(s,t)=>[x+s*C+t*S,z+s*S-t*C]
   const point=(s,t,h)=>{const [u,v]=xy(s,t);return [u,at(u,v)+h,v]}
   for(let k=0;k<2;k++){
    const u=k?.382+.254*r():-.086,v=.354*r()-.168
    const w=.214+.127*r(),d=.386+.312*r(),X=[],Y=[],color=k?0x6b7460:0x435451
    const dims=[[-.92,-.68],[-.81,.71],[.25,1],[.88,.52],[1,-.54],[.14,-1]]
    for(const [a,b] of dims){
     X.push(rock.pt(...point(u+a*w,v+b*d,-.084),color,.649))
     Y.push(rock.pt(...point(u+a*w*.724,v+b*d*.879,.031+r()*.034),color,.845+.24*r()))
    }
    rock.band(X,Y)
    const top=rock.pt(...point(u+.054,v+.04,.097),color,.996)
    for(let j=0;j<Y.length;j++)rock.idx.push(top,Y[j],Y[(j+1)%Y.length])
   }
   if(r()>.46)continue
   const b=leaves,u=.387+r()*.11,v=.37*(r()-.5)
   const base=point(u,v,-.034)
   for(let j=0;j<4;j++){
    const d=.342+r()*.381,t=(j-1.5)*.281
    const P=(f,w=0,h=0)=>{
     const s=-d*f,fwd=t*f+w
     return [base[0]+C*s+S*fwd,base[1]+.321*sin(2.91*f)-.178*f+h,base[2]+S*s-C*fwd]
    }
    let A=P(0,.009),B=P(0,-.009)
    for(let k=1;k<=5;k++){
     const f=k*.2,L=P(f,.011),R=P(f,-.011)
     b.quad(A,B,R,L,0x657542)
     for(const s of [-1,1]){
      const w=s*(.126-.079*f),col=(j+k)%2?0x567537:0x76914d
      b.quad(P(f-.166),P(f-.045,w,-.006),P(f+.041,w*.93,-.044),P(f-.041),col)
     }
     A=L;B=R
    }
   }
  }
 }
}
