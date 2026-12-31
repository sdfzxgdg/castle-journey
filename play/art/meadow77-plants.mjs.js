// Metre-scale roadside plants. The blade bends at two widths before the tip.
// The disk, ray florets and spikelets are part of the mesh at any camera yaw.
import * as T from '../vendor/three.module.min.js'
import {batch,random,tau} from '../sculpt.mjs.js'
const {sin,cos,max,min}=Math

function leaf(b,a,x,y,z,w,h,reach,drop,col,tip){
 const c=cos(a),s=sin(a),bend=.12*sin(3*a),hinge=b.pt(x-s*w*.21,y,z+c*w*.21,col,.39)
 b.pt(x+s*w*.21,y,z-c*w*.21,col,.45)
 for(const k of [.4,.77]){
  const d=reach*k*k,r=w*(k<.5?.61:.326),Y=y+h*k-drop*k**3
  // The collar opens flat. At the last joint the tip turns to show its edge.
  const roll=k*k*(.88+.34*cos(a*7)),dx=sin(a+roll)*r,dz=cos(a+roll)*r
  const u=x+c*d+s*bend*h*k,v=z+s*d-c*bend*h*k
  b.pt(u-dx,Y+roll*r*.52,v+dz,col,.56+.64*k)
  b.pt(u+dx,Y-roll*r*.51,v-dz,col,.46+.52*k)
 }
 b.pt(x+c*reach+s*bend*h,y+h-drop,z+s*reach-c*bend*h,tip,1)
 const i=hinge
 b.idx.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4,i+4,i+3,i+5,i+4,i+5,i+6)
}
function tussock(wet){
 const b=batch(),r=random(wet?726:931)
 for(let i=0;i<(wet?8:6);i++){
  const a=i*2.4+.28*r(),q=i/(wet?8:6),u=(.745+.257*r())*(1-.16*q)
  const arch=wet?.16+.39*q:.23+.55*q
  leaf(b,a,.16*q*cos(a),-.056,.16*q*sin(a),wet?.074:.047,u,arch,
   (.05+(wet?.23:.42)*q)*u,wet?0x7da065:i%3?0x93ab59:0xb5ae55,wet?0xb9c775:i%2?0xd6c881:0xc1c469)
 }
 return b
}
function ribbon(b,p,q,w,c,d=.79){
 const i=b.pt(p[0]-w,p[1],p[2],c,d)
 b.pt(p[0]+w,p[1],p[2]+.64*w,c,d)
 b.pt(q[0]+w*.58,q[1],q[2]+.6*w,c,1)
 b.pt(q[0]-w*.58,q[1],q[2],c,1)
 b.idx.push(i,i+1,i+2,i,i+2,i+3)
}
function seed(reed){
 const b=batch(),c=reed?0x657636:0xaca34c
 for(let i=0;i<2;i++){
  const s=i?-1:1,x=.107*s,z=.062*s,h=i?.637:.803
  leaf(b,.3+2.2*i,x*.43,-.047,z,.044,.669,.438,.153,c,0xe5c777)
  const a=[.049*s,-.067,z],k=[x*.74,h*.53,z+.022],q=[x+.022,h,z]
  ribbon(b,a,k,.011,c,.54);ribbon(b,k,q,.008,c,.86)
  // Two stem segments meet each spikelet at its base. The old floating
  // fans shared a flat silhouette and detached from the straight rachis.
  const middle=[q[0]+.019*s,h+.067,z+.018*s],end=[q[0]+(reed?.033:.095)*s,h+(reed?.139:.087),z+.027*s]
  ribbon(b,q,middle,.008,0xd9ad50);ribbon(b,middle,end,.0062,0xe6c874)
  const gold=reed?0xaa783c:0xcb9c49,pale=reed?0xd8b786:0xf1d693
  for(let j=0;j<5;j++){
   const u=.23*j,l=u<.5?q:middle,r=u<.5?middle:end,t=(u<.5?u:u-.5)*2
   const X=l[0]+(r[0]-l[0])*t,Y=l[1]+(r[1]-l[1])*t,Z=l[2]+(r[2]-l[2])*t
   const R=(1-.482*u)*(reed?.054:.046)
   const a=j*2.39996+i*1.79,c=cos(a),v=sin(a)
   const m=b.pt(X,Y,Z,gold,.68)
   b.pt(X+R*(.49*c+.38*v),Y+R*.55,Z+R*(.49*v-.38*c),gold,.87)
   b.pt(X+R*.89*c,Y+R*.91,Z+R*.89*v,pale,.94)
   b.pt(X+R*(.49*c-.38*v),Y+R*.55,Z+R*(.49*v+.38*c),gold,.93)
   b.pt(X+R*(.34+1.06*c),Y+R*(1.64-.73*u),Z+R*1.06*v,pale)
   b.idx.push(m,m+1,m+2,m,m+2,m+3,m+1,m+4,m+2,m+2,m+4,m+3)
  }
 }
 return b
}
function daisy(){
 const b=batch()
 for(let i=0;i<2;i++){
  const h=i?.676:.921,x=i?-.169:.16,z=i?.121:-.075
  const mid=[.042*(i?-1:1),h*.59,z*.68]
  ribbon(b,[0,-.057,0],mid,.009,0x5e792d,.53)
  ribbon(b,mid,[x,h,z],.009,0x91a54f)
  leaf(b,3*i+.37,mid[0],mid[1]-.12,mid[2],.064,.19,.162,.124,0x759035,0xaebe68)
  for(let k=0;k<8;k++){
   const a=tau*k/8+.24*i,r=(i?.087:.108)+.01*sin(k*12.17+i)
   // Cup the petal across its midrib. A turning camera sees a curled
   // edge and a shaded throat rather than a collection of white flags.
   const tip=.005+.023*sin(3*a+.6*i)
   const point=(v,R,y,col,light)=>b.pt(x+cos(v)*R,h+y+sin(v+.4+i*2.08)*R*(i?.48:.286),z+sin(v)*R,col,light)
   const m=point(a,.013,.012,0xe5ab42,.89)
   point(a-.34,r*.68,.011,0xfff2c9,.93)
   point(a-.19,r,tip+.006,0xfff6d9,.97)
   point(a+.21,r*.96,tip,k%2?0xfff4c8:0xf4e5c7,.91)
   point(a+.35,r*.64,.013,0xf7edc8,.83)
   point(a,r*.63,-.004,0xfcdf9e,.96)
   b.idx.push(m,m+1,m+5,m+1,m+2,m+5,m+2,m+3,m+5,m+3,m+4,m+5,m+4,m,m+5)
  }
  const centre=b.pt(x,h+.035,z,0xf7b83c)
  for(let j=0;j<7;j++)b.pt(x+.041*cos(tau*j/7),h+.006+(i?.019:.012)*sin(tau*j/7+.4+i*2.08),z+.041*sin(tau*j/7),0xd89225)
  for(let j=0;j<7;j++)b.idx.push(centre,centre+1+(j+1)%7,centre+1+j)
 }
 return b
}
function bloom(plateau){
 const b=batch()
 const green=plateau?0x607f30:0x547c3c
 for(let i=0;i<5;i++)leaf(b,2.4*i,.018*i,-.054,0,.094,.58-.067*i,.176+.024*i,.098,green,0xa9bc72)
 const base=[.03,-.06,0],tip=[.125,.913,.079],mid=[.045,.46,.018]
 ribbon(b,base,mid,.013,green,.48);ribbon(b,mid,tip,.011,green)
 if(plateau){
  // Tight green bracts support a safflower's thistle-shaped head.
  for(let i=0;i<3;i++){
   const x=i===1?-.141:i===2?.196:.125,z=i===1?.1:i===2?-.12:.079,h=i===1?.691:i===2?.768:.925
   if(i)ribbon(b,mid,[x,h,z],.011,green)
   for(let j=0;j<6;j++){
    const a=tau*j/6,c=cos(a),s=sin(a)
    const k=b.pt(x,h-.096,z,green,.68)
    b.pt(x+.069*c-.038*s,h-.036,z+.069*s+.038*c,0x8f8126)
    b.pt(x+.069*c+.038*s,h-.036,z+.069*s-.038*c,0x7a7e21)
    b.pt(x+.073*c,h+.014,z+.073*s,0xdb4011)
    b.pt(x+.119*c,h+.078+.036*sin(17*a),z+.119*s,j%2?0xff9a1f:0xff5421)
    b.pt(x,h+.124,z,0xff991b)
    b.idx.push(k,k+1,k+2,k+1,k+2,k+3,k+1,k+2,k+4,k+1,k+4,k+5)
   }
  }
 }else{
  for(let j=0;j<15;j++){
   const t=j/14,a=j*2.39996,r=.049-.026*t,c=cos(a),s=sin(a)
   const x=.071+.057*t,y=.616+.302*t,z=.036+.045*t
   const i=b.pt(x,y-.026,z,0x7b759b)
   b.pt(x+c*r-s*r*.6,y+.005,z+s*r+c*r*.6,0x9684bb)
   b.pt(x+c*r+s*r*.6,y+.002,z+s*r-c*r*.6,0xb5a7d7)
   b.pt(x+c*r*.75,y+.047,z+s*r*.75,t>.67?0xe8d4ec:0xd2bcea)
   b.idx.push(i,i+1,i+2,i+1,i+3,i+2)
  }
 }
 return b
}
function slab(chip){
 const b=batch(),N=chip?5:8
 let last=[]
 for(let i=0;i<3;i+=chip?2:1){
  const row=[]
  for(let j=0;j<N;j++){
   const a=j*tau/N+.09*i,c=cos(a),s=sin(a)
   const r=(1+.194*sin(3*a+.41)+.105*cos(4*a-.4))*[.868,1,.728][i]
   const y=[-1.36,.483,.849][i]+.129*c+.09*sin(a*4+.46)
   row.push(b.pt(c*r,y,s*r,0xffffff,[.37,.611,.878][i]*(1+.09*s)))
  }
  if(i)b.band(last,row)
  last=row
 }
 const cap=b.pt(.087,1.01,.104,0xfffcdd)
 for(let j=0;j<N;j++)b.idx.push(cap,last[(j+1)%N],last[j])
 return b
}
export const specimens77={
 grass:()=>tussock(false),reed:()=>tussock(true),oat:()=>seed(false),rush:()=>seed(true),
 daisy,spike:()=>bloom(false),dye:()=>bloom(true),rock:()=>slab(false),chip:()=>slab(true)
}
export function specimen77(kind){
 const g=specimens77[kind]().geometry()
 const n=g.attributes.normal
 if(kind!=='rock'&&kind!=='chip'){
  const v=new T.Vector3()
  for(let j=0;j<n.count;j++){
   v.fromBufferAttribute(n,j)
   if(v.y<0)v.negate()
   v.y=.56+max(0,min(1,v.y))*.74
   v.normalize()
   n.setXYZ(j,v.x,v.y,v.z)
  }
 }
 return g
}
