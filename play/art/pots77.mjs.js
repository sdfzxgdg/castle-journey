import * as T from '../vendor/three.module.min.js'
import {batch,shade,random,tau,sin,cos} from '../sculpt.mjs.js'
const {PI,max,min,pow}=Math
export function capePlanters77(room){
 const clay=batch(),foliage=batch(),flare=batch(),r=random(72165)
 for(const s of [-1,1]){
  garden(clay,foliage,r,6.327,.001,-.96+s*1.35,s)
 }
 lamp(clay,flare)
 const b=clay.attach(room,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75}),'手拉坯・玄關陶盆與風燈',true)
 const green=foliage.attach(room,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85}),'迎風的太陽菊',true)
 const light=flare.attach(room,new T.MeshBasicMaterial({vertexColors:true}),'門邊小燈')
 return (d,t,quality,w)=>{
  b.visible=d<86
  green.visible=d<(quality?71:53)
  light.visible=d<126
  light.material.color.set(0xffdfaa).multiplyScalar(1.24+w*2.49)
 }
}
// A flared rim, water saucer and curved profile carry real self-shadow.
function turn(b,x,y,z,pts,n=30){
 let previous
 for(const [R,H,col,light=1] of pts){
  const ring=[]
  for(let j=0;j<n;j++){
   const a=j*tau/n,u=R*(1+.005*sin(a*9+2*H))
   ring.push(b.pt(x+u*cos(a),y+H,z+u*sin(a),col,light*(1+.026*sin(7*a)+.02*cos(3*a+H))))
  }
  if(previous)b.band(previous,ring)
  previous=ring
 }
}
function lamp(b,g){
 const X=5.835,Z=-1.817
 b.box(5.413,2.05,Z,.117,.289,.172,0x492f1b)
 b.beam([5.45,2.078,Z],[X,2.078,Z],.029,0x523124,9)
 b.beam([5.451,1.957,Z],[5.72,2.069,Z],.014,0x58392e,7)
 b.beam([X,2.078,Z],[X,1.99,Z],.039,0x906644,10,.058)
 turn(b,X,0,Z,[[.062,2.023,0x7c4826],[.064,1.983,0xd5a051],[.176,1.902,0x596d5b],[.194,1.892,0x4b5844],[.193,1.870,0x825734],[.188,1.868,0xeecc71],[.18,1.883,0xe2c376],[.082,1.932,0xffe7cd]],22)
 g.ell(X,1.788,Z,.118,.134,.118,0xfff7dc,20,10)
 for(let k=0;k<5;k++){
  const a=tau*k/5
  const curve=(s)=>[X+cos(a)*(.059+.081*sin(PI*s)),1.638+.267*s,Z+sin(a)*(.059+.081*sin(PI*s))]
  for(let j=0;j<8;j++)b.beam(curve(j/8),curve((j+1)/8),.0052,0x643d2b,5,.0052,false)
 }
 b.beam([X,1.626,Z],[X,1.66,Z],.058,0xad6931,16,.079)
}
function garden(soil,b,r,x,y,z,s){
 const accent=s<0?0x2b7468:0x607360
 const R=.212
 turn(soil,x,y,z,[
 [.101,.002,0x622e1a],[.172,.003,0x843d28],[.194,.026,0xba5936],[.199,.042,0xd4824d],[.19,.05,0xca6c3f],[.18,.041,0xa5482c],[.166,.026,0x542b1f],
 [.125,.029,0x4e291b],[.139,.049,0xa0552b],[.143,.093,0xb66039],[.182,.268,0xc16b3b],[.187,.29,0xe0a26b],[.19,.319,0xefe0a0],[.2,.32,0x9e5031],
 [R,.332,0xd78253],[R+.008,.368,0xc06037],[R,.39,0xe8925d],[.196,.392,0xf49c66],[.19,.382,0xa24e2d],[.187,.342,0x593521]
 ])
 // Brushed slip, distinct glaze and soil inside the lip.
 turn(soil,x,y,z,[[.187,.288,accent],[.189,.294,accent],[.191,.306,accent],[.19,.311,0xecd998]])
 soil.beam([x,y+.337,z],[x,y+.362,z],.182,0x432818,26,.189)
 for(let i=0;i<23;i++){
  const a=r()*tau,d=.178*r()
  soil.ell(x+d*cos(a),y+.363,z+d*sin(a),.013,.007,.009,i%2?0x895031:0x68432a,6,3)
 }
 // Each leaf grows from the stem with a keel and drooping tip.
 const rosette=(x,y,z,a,L,wide,rise,sag,color)=>{
  const p=(u,k)=>{
   const f=pow(max(0,sin(.025+u*3.09)),.66)*wide*k*(.94+.16*cos(27*u))
   return [x+L*u*cos(a)-f*sin(a),y+rise*u-sag*u*u+.004*absK(k)*sin(PI*u)+.25*f,z+L*u*sin(a)+f*cos(a)]
  }
  for(let i=0;i<5;i++)for(let k=-1;k<=0;k++)b.quad(p(i/5,k),p(i/5,k+1),p((i+1)/5,k+1),p((i+1)/5,k),color,.69+.32*i/5+.12*(k+1))
 }
 const absK=Math.abs
 for(let i=0;i<21;i++){
  const a=i*2.39996,d=.043+.084*r()
  rosette(x+d*cos(a),y+.36,z+d*sin(a),a,.119+.173*r(),.042+.026*r(),.253+.199*r(),.19+.245*r(),[0x4b7c41,0x68892e,0x5c9549][i%3])
 }
 // Petals are two curved rows that fold slightly differently. The capitulum
 // faces the sky and the light arriving over the stairs, never the camera.
 for(let j=0;j<13;j++){
  const a=j*2.39996+s,A=.029+.089*sqrt1(j),B=.068+.193*sqrt1(j)
  const h=.628+.38*(1-sqrt1(j))+.148*r()
  const point=t=>[x+cos(a)*(A+t*t*(B-A))+.028*t,y+.348+(h-.348)*t,z+sin(a)*(A+t*(B-A))]
  for(let k=0;k<4;k++)b.beam(point(k/4),point((k+1)/4),.0069,0x496337,5,.006,false)
  for(let k=0;k<4;k++){
   const u=k*.139+.087
   rosette(...point(u),a+k*2.2,.084+r()*.092,.022+.019*r(),.141,.046+.081*r(),0x537f39)
  }
  const C=point(1),n=new T.Vector3(.39+cos(a)*.54,.45+r()*.33,sin(a)*.69).normalize()
  const plane=new T.Vector3(-n.y,n.x,0).normalize(),other=new T.Vector3().crossVectors(plane,n)
  const coord=(d,q,v)=>C.map((x,i)=>x+d*(cos(q)*plane.getComponent(i)+sin(q)*other.getComponent(i))+v*n.getComponent(i))
  const tint=j%4===2?0xffe3ac:j%3===0?0xe9564a:s<0?0xf27960:0xe04759
  const size=.046+r()*.034
  b.ell(...C,.017,.017,.017,0xeda243,8,5)
  for(let k=0;k<19;k++){
   const d=k<10?10:9,yaw=k*tau/d+.4*j,L=size*(.92+.111*r())*(d===10?1:.79)
   const t=(v,e)=>coord(.012+(L-.012)*v,yaw+e*.276*(1-.68*v*v),.001+v*(d===10?.009:.021)+.007*sin(v*PI)+e*.004*v)
   for(let a=0;a<3;a++){
    const q=a/3,v=q+1/3
    b.quad(t(q,-1),t(v,-1),t(v,1),t(q,1),tint,.73+a*.16+.043*cos(k))
   }
  }
  for(let k=0;k<9;k++)b.ell(...coord(.012,tau*k/9,.013),.004,.004,.004,0xffcf4a,5,3)
 }
 function sqrt1(j){return Math.sqrt((j+.1)/13)}
}
