// Layer the leeward face, the fractured toe and the scour separately.
// Profiles are cross sections in metres above the actual terrain surface.
// Left and right ends dive below grade so short drifts can overlap.
import {batch,random,tau} from '../sculpt.mjs.js'
import {height} from '../atlas.mjs.js'
const {PI,cos,sin,abs,max,min,ceil,hypot}=Math
const profiles={
 frost:[[-1,-.3,0x8f9faf],[-.72,.13,0x96acbe],[-.4,.58,0xb4c9d9],[-.27,.91,0xe0eaef],[-.16,1,0xf7f7f5],[.18,.71,0xe8f0f3],[.68,.19,0xd8e3e8],[1.16,-.31,0xaabaca]],
 slag:[[-1,-.39,0x534338],[-.76,.22,0x574539],[-.28,.88,0x463730],[.07,1,0x4a3b33],[.32,.84,0x58493e],[.5,.36,0x775a46],[.97,-.36,0x95674d]],
 clinker:[[-1,-.42,0x443f39],[-.74,.27,0x524b47],[-.26,.89,0x6a6260],[.04,1,0x676665],[.27,.82,0x8e8b85],[.58,.49,0xb0bbc1],[.98,-.42,0x98a6b2]],
 thaw:[[-1,-.45,0x736352],[-.63,.25,0x735f50],[-.3,.79,0x806d5b],[.07,1,0xb19878],[.4,.81,0x91806b],[.81,.16,0x605953],[1,-.32,0x786859]],
 track:[[-1,-.51,0x8f8579],[-.71,.32,0x8b8177],[-.487,.86,0x998d85],[-.26,-.17,0x574d48],[.21,-.12,0x625952],[.39,.79,0x817572],[.63,.41,0x938779],[1,-.43,0x8a7972]]
}
const slate=[0x514e49,0x706153,0x665d54,0x7e7367,0x9a876f,0x786e63]
const coke=[0x352f2a,0x52463e,0x3b393a,0x474346,0x736052,0x61574e]
const schist=[0x75695d,0x968775,0x645e59,0x948e83,0x786d63,0x554f46]
export function strata77(site){
 const surface=batch(),rock=batch(),metal=batch(),fines=batch(),r=random(2397+site.id*871)
 const H=(x,z)=>height(site.x+x,site.z+z)-site.y
 // A discontinuous crown and a wind-carved lip. All sections use the
 // same ordered samples on both banks, including over a terrain break.
 function ridge(kind,x,z,X,Z,w,h,side=1,bend=0){
  const L=hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L,phase=tau*r()
  const n=max(5,ceil(L/min(.51,max(.154,.48*w))))
  const frost=kind==='frost',rut=kind==='track'
  const buf=kind==='frost'?surface:rock
  let old
  for(let j=0;j<=n;j++){
   const t=j/n,q=t*L,env=sin(t*PI)**.61
   const warp=bend*sin(t*PI)+w*(.133*sin(1.43*q+phase)+.073*cos(4.19*q+phase))
   const amp=h*env*(.874+.126*cos(1.65*q+phase)+.081*sin(3.16*q+phase))
   const width=(.31+.71*env)*w*(.812+.139*cos(1.812*q+phase)+.144*cos(5.377*q+phase))
   const scallop=sin(q*5.34+phase)+.516*sin(q*12.713+phase*2)
   const row=[]
   for(const [a,b,color] of profiles[kind]){
    const d=warp+side*width*a*(.89+.18*r()),xx=x+q*u-d*v,zz=z+q*v+d*u
    const fracture=(frost?.074:rut?.396:.261)*h*(scallop+sin(a*8+q*9.38+phase)-.841)
    const dy=b<0?min(-.013,h*b):amp*b*(.71+.307*r())+fracture-.024*(1-env)**3
    row.push(buf.pt(xx,H(xx,zz)+dy,zz,color,.836+.112*r()+.079*cos(a*2+phase+q*2)))
   }
   if(old)buf.band(old,row,false)
   old=row
  }
 }
 // Glacial shale spalls along one family of cleavage planes. The upper
 // face is not parallel to the embedded base, and the sharp broken lip
 // shares no normals with the gravel underneath.
 function chip(x,z,w,h,d,az,kind='slate',buf=fines){
  const colors=kind==='coke'?coke:kind==='snow'?schist:slate
  const a=r()*tau,C=cos(az),S=sin(az),co=colors[Math.floor(r()*colors.length)]
  const lo=[],hi=[],n=w>.16?7:5,k=.55+r()*.32,slope=.15+.43*r()
  for(let j=0;j<n;j++){
   const t=a+tau*(j+.31*r())/n,R=.773+.34*r()
   const p=w*R*cos(t),q=d*R*sin(t)
   const pt=(u,v,y)=>{
    const X=x+u*C-v*S,Z=z+u*S+v*C
    return [X,H(X,Z)+y,Z]
   }
   lo.push(pt(p,q,-max(.01,.28*h)))
   hi.push(pt(k*p+.1*w,k*q-.09*d,h*(1-.45*slope+slope*.5*cos(t)+.1*r())))
  }
  for(let j=0;j<n;j++){
   const m=(j+1)%n
   buf.quad(lo[j],hi[j],hi[m],lo[m],co,.612+.266*r())
  }
  const c=kind==='snow'&&w>.2?0xcad4dc:co
  const top=hi.map(pt=>buf.pt(...pt,c,.878+.231*r()))
  for(let j=2;j<n;j++)buf.idx.push(top[0],top[j],top[j-1])
 }
 function fall(x,z,L,w,angle,m,count,kind='slate',clear=()=>true){
  const C=cos(angle),S=sin(angle)
  for(let i=0;i<count;i++){
   const U=(r()-.5)*L,V=w*(r()+r()-1),X=x+C*U-S*V,Z=z+S*U+C*V
   const k=m*(.12+.88*r()**3)*(1-.48*abs(V)/w)
   if(!clear(X,Z,k))continue
   chip(X,Z,k,k*(.33+.402*r()),k*(.39+.43*r()),angle+.92*(r()-.5),kind,k>.103?rock:fines)
  }
 }
 // Trailing grasses and stripped willow shoots only in the lee of rock.
 function broom(x,z,h,twig=false){
  const y=H(x,z)-.027,a=r()*tau,base=twig?0x534335:0x736048
  for(let i=0;i<(twig?7:14);i++){
   const k=i*2.399+a,d=.13*h*r(),c=cos(k),s=sin(k)
   const L=h*(.54+.53*r()),u=x+c*d,v=z+s*d
   const w=twig?.012:.014,K=.14+.21*r(),m=L*(.18+.56*r())
   const x1=u+c*m*.42+K*.14*L,z1=v+s*m*.39
   const x2=u+c*m+K*L,z2=v+s*m-.07*L
   const b=[u,y,v],p=[x1,y+L*.51,z1],q=[x2,y+L*(.78+.14*r()),z2]
   if(twig){
    fines.beam(b,p,w,base,4,.009,false)
    fines.beam(p,q,.009,0x855e41,4,.003,false)
    if(i%2)fines.beam(p,[x1-s*.16*L,y+.729*L,z1+c*.21*L],.006,0xa3784e,4,.002,false)
   }else{
    const A=fines.pt(u-w*s,y,v+w*c,base),B=fines.pt(u+w*s,y,v-w*c,base)
    const D=fines.pt(x1-w*.566*s,p[1],z1+w*.566*c,0xba985f),E=fines.pt(x1+w*.566*s,p[1],z1-w*.566*c,0xb4996d)
    const Q=fines.pt(...q,0xd2b886)
    fines.idx.push(A,B,D,D,B,E,D,E,Q)
   }
  }
 }
 return {H,surface,rock,metal,fines,r,ridge,chip,fall,broom}
}
