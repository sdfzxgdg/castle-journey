// The raising bucket remains in encounters. The windlass, wound rope,
// water level and drops here use the same measured hook and cue.
import * as T from '../vendor/three.module.min.js'
import {height,block,parcel} from '../atlas.mjs.js'
import {elapsed} from '../outings.mjs.js'
import {batch,tau,random} from '../sculpt.mjs.js'
import {step} from './basin.mjs.js'
const {max,sin,cos,floor}=Math
const X=4128,Z=1141,Y=142
const iron=0x433730,gold=0xb38848,timber=0x79442a,shade=0x482c20,bight=0xc5a474
const blocks=[0xc89b60,0xd7bc85,0x9d7545,0xd1b277,0xd6bb8b,0xdbb679,0x956544]
const pick=(r,arr)=>arr[floor(r()*arr.length)]
export function liftHeight(t){
 const a=elapsed(23,t)
 return 4.84*(step(0,4.9,a)-step(9,13.9,a))
}
export function wellPump({parent,stone,wood,detail,fabric,near}){
 const rnd=random(90147)
 const A=(x,y,z)=>[X+x,Y+y,Z+z]
 const polar=(a,r,h)=>A(sin(a)*r,h,cos(a)*r)
 // Splayed bottom course, rough inner lining and slightly inset capstones.
 // Every stone has a bevel; open joints look down into the lining.
 for(const [k,layer] of [[3.33,4.76,-1.07,.32,20],[3.36,4.38,.301,.919,19],[3.25,4.49,.905,1.192,23]].entries()){
  const [I,R,lo,hi,count]=layer
  for(let i=0;i<count;i++){
   const a=(i+k*.37)*tau/count,b=a+tau/count,tone=pick(rnd,blocks)
   const w=R+.18*rnd(),top=hi+.041*rnd()
   let prev
   for(let j=0;j<4;j++){
    const r=j===1||j===2?.036:.1
    const y=[lo,lo+.063,top-.062,top][j]
    const row=[]
    for(let f of [0,1]){
     const v=f?b-r*.19:a+r*.19
     row.push(stone.pt(...polar(v,I+r,y),tone,.64+j*.12))
    }
    for(let f of [1,0]){
     const v=f?b-r*.19:a+r*.19
     row.push(stone.pt(...polar(v,w-r,y),tone,.77+j*.086))
    }
    if(prev)stone.band(prev,row)
    if(j===3)stone.idx.push(row[0],row[1],row[2],row[2],row[3],row[0])
    prev=row
   }
  }
 }
 // Continuous, dark mortar and flashing under capstone joints.
 for(let i=0;i<36;i++){
  const a=i*tau/36,b=(i+1)*tau/36
  stone.quad(polar(a,4.16,-.42),polar(a,4.16,1.055),polar(b,4.16,1.055),polar(b,4.16,-.42),0x79583e)
  stone.quad(polar(a,3.52,-.42),polar(a,3.52,1.044),polar(b,3.52,1.044),polar(b,3.52,-.42),0x634838)
 }
 block(X,Z,4.53,Y-.25,Y+1.209)
 for(const d of [-1,1]){
  const z=4.912*d
  for(const side of [-1,1]){
   const x=side*2.45,a=A(x,-.57,z),b=A(side*.156,9.91,z)
   wood.beam(a,b,.32,timber,10,.203)
   for(let k=0;k<3;k++){
    const P=v=>A(x-(x-side*.156)*v,-.57+10.48*v,z)
    const u=[.118,.269,.694][k]
    detail.beam(P(u),P(u+.021),.344-.073*k,iron,11)
    detail.beam(P(u+.006),P(u+.011),.36-.073*k,gold,11)
   }
   const y=height(X+x,Z+z)
   stone.ell(X+x,y+.14,Z+z,.638,.498,.68,0xa68761,8,5,0,.055)
   block(X+x,Z+z,.584,y-.09,Y+1.662)
   block(X+x*.76,Z+z,.465,Y+1.54,Y+4.06)
   block(X+x*.42,Z+z,.54,Y+4.019,Y+6.85)
   wood.beam(A(side*.863,6.88,z),A(side*.437,8.926,z*.539),.143,0x68452a,7)
  }
  wood.box(...A(0,8.22,z),2.42,.331,.593,shade)
  wood.box(...A(0,9.37,z),1.89,.37,.631,timber)
  wood.box(...A(0,3.861,z),3.98,.241,.467,timber)
  for(let s of [-1,1]){
   detail.beam(A(0,8.87,z+.233*s),A(0,8.87,z+.394*s),.627,iron,16)
   detail.beam(A(0,8.87,z+.398*s),A(0,8.87,z+.436*s),.431,gold,14)
  }
  block(X,Z+z,1.032,Y+7.99,Y+9.65)
 }
 for(let i of [-1,1])wood.box(...A(.287*i,10.029,0),.391,.4,12.86,0x71452b)
 // Rain hood with tied corners. A clear view across the spindle.
 for(let side of [-1,1]){
  const P=(u,v)=>A(side*2.17*u,10.318-.913*u-.18*sin(tau*v*4),12.9*(v-.5))
  for(let k=0;k<8;k++){
   const l=k/8,h=(k+1)/8
   fabric.quad(P(0,l),P(0,h),P(1,h),P(1,l),k===1||k===6?0xe4a449:k%2?0x8f3529:0x9f3929)
   detail.beam(P(.01,l),P(1,l),.05,bight,5)
   if(k===0||k===7)wood.beam(A(side*.7,8.27,(k?1:-1)*4.912),P(1,(k+.5)/8),.112,shade,6,.067)
  }
  wood.beam(P(1,0),P(1,1),.131,0x734c34,8)
 }
 parcel(X,Z,4.34,12.9,Y+8.38,Y+10.39)
 const turning=batch()
 turning.beam([0,0,-6.17],[0,0,6.13],.244,timber,13)
 for(const d of [-1,1]){
  const z=1.22*d
  turning.beam([0,0,z],[0,0,z*1.14],.694,timber,20)
  turning.beam([0,0,z],[0,0,z*1.043],.713,iron,20)
 }
 for(let j=-12;j<=12;j++)turning.beam([0,0,j*.094-.047],[0,0,j*.094+.039],.521+.008*sin(j),bight,21)
 for(let k=0;k<18;k++){
  const C=(a,r)=>[r*cos(a),r*sin(a),5.68]
  const a=tau*k/18,b=tau*(k+1)/18
  turning.beam(C(a,1.517),C(b,1.517),.142,k%3?timber:gold,7)
  if(k%3===0)turning.beam(C(a,.23),C(a,1.54),.094,timber,6)
  turning.beam(C(a,1.648),C(b,1.648),.049,iron,5)
 }
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const axis=turning.attach(parent,material,'風井・汲繩捲輪',true)
 axis.position.set(...A(0,8.87,0))
 const line=batch()
 line.beam([0,0,0],[0,1,0],.065,0x926a3e,8)
 const rope=line.attach(parent,material,'風井・活動井繩',true)
 rope.position.set(X,Y+3.09,Z)
 // The fall line passes through a guide eye directly below the drum.
 detail.beam(A(.51,8.87,0),A(0,8.223,0),.064,0x926a3e,8)
 detail.beam(A(-.07,8.154,0),A(.07,8.28,0),.111,gold,10)
 const pool=batch()
 for(let j=0;j<48;j++){
  const a=tau*j/48,b=tau*(j+1)/48
  const q=(u,R)=>polar(u,R,.714)
  pool.quad(q(a,0),q(a,2.49),q(b,2.49),q(b,0),0x247b7e)
  pool.quad(q(a,2.49),q(a,3.68),q(b,3.68),q(b,2.49),0x255959)
 }
 pool.attach(parent,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'風井・清泉')
 const sheen=batch()
 for(let j=0;j<31;j++){
  const a=tau*j/31,b=tau*(j+.79)/31
  sheen.quad(polar(a,1,.0),polar(b,1,.0),polar(b,1.035,.0),polar(a,1.035,.0),0x84eadb)
 }
 const ripple=sheen.attach(near,material,'風井・漣漪')
 ripple.position.set(X,Y+.727,Z)
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0x74e3e0}),16)
 drops.name='風井・桶下滴水';drops.position.set(X,Y+.729,Z);drops.frustumCulled=false
 near.add(drops)
 const dummy=new T.Object3D()
 return t=>{
  const h=liftHeight(t),L=Y+3.09+h
  axis.rotation.z=h/.521
  rope.position.y=L;rope.scale.y=Y+8.222-L
  if(!near.visible)return
  const v=t*.687%1
  ripple.scale.setScalar(1.088+v*2.131)
  drops.visible=h>.59
  if(drops.visible){
   for(let j=0;j<drops.count;j++){
    const q=(j*.429+t*1.21)%1,r=.68+.061*q,a=j*2.4,u=max(.004,.033*sin(3.14159*q))
    dummy.position.set(cos(a)*r,(h-.458)*(1-q*q),sin(a)*r)
    dummy.scale.set(u,u*(1+2.69*q),u);dummy.updateMatrix()
    drops.setMatrixAt(j,dummy.matrix)
   }
   drops.instanceMatrix.needsUpdate=true
  }
 }
}
