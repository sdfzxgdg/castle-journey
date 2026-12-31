// One opposed pinch for both hands, in the same millimetres as the knuckles.
// The thumb closes over the felt. The cuff stays on the wrist side of the fold.
import * as T from '../vendor/three.module.min.js'
const {sin,cos,abs,max,min,PI}=Math
const V=(...args)=>new T.Vector3(...args)
function smooth(x){x=max(0,min(1,x));return x*x*(3-2*x)}
export const corner77=d=>1.32+.089*d+.145*sin(PI*d)
export const grasp77=t=>smooth((t-1.584)/.293)*smooth((3.371-t)/.31)
export const seal77=t=>smooth((t-1.782)/.113)*smooth((3.152-t)/.119)
export function liftGrip77(s,d,t){
 const travel=101*(1-grasp77(t))
 const c=smooth((d-.51)/.47),a=smooth((.61-d)/.58)
 const X=V(s*(-.159-.087*a-.28*c),.986-.359*a-.242*c,.08+.685*a-.535*c).normalize()
 const Y=V(s*(-.322-.194*a+.712*c),-.17-.301*a,1)
 Y.addScaledVector(X,-X.dot(Y)).normalize()
 const Z=V().crossVectors(Y,X).multiplyScalar(s)
 // Curl the hand back toward the forearm as the rim rolls forward.
 const nod=.271+.252*d,curl=X.clone()
 X.multiplyScalar(cos(nod)).addScaledVector(Y,sin(nod))
 Y.multiplyScalar(cos(nod)).addScaledVector(curl,-sin(nod))
 const wrist=new T.Matrix4().makeBasis(Z.clone().multiplyScalar(-s),Y,X.clone().negate())
 return {travel,offset:V(-s*.0179,-.049-.001*travel,.014),orientation:new T.Quaternion().setFromRotationMatrix(wrist)}
}
export function pinch77(target,inv,s,k,state,cue){
 const grip=state[k]
 if(!grip)return
 const basis=inv.clone().multiply(grip.wrist)
 const d=cue.drop
 const {elements:m}=basis
 const D=cue.end-s*.078
 const scale=receiver=>receiver.multiplyScalar(.001)
 const X=scale(V(-m[8],-m[9],-m[10])),Y=scale(V(m[4],m[5],m[6])),Z=scale(V(-s*m[0],-s*m[1],-s*m[2]))
 const B=new T.Vector3().setFromMatrixPosition(basis)
 const pressure=smooth((D-1.483)/.15)*smooth((3.46-D)/.16)*smooth((grip.w-.78)/.21)
 const weight=pressure*smooth(cue.interrupt??1)
 const width=292-102*d+84*sin(PI*d)
 const depth=841-313*d
 target.turn=(p,j,a,v,layer,u,r)=>{
  const dx=s*(target.angle-a)
  const arc=sin(dx)
  if(!weight||cos(dx)<.58||v>.34)return
  const t=arc*width,x=-14+t
  const bend=max(0,v-.011)*depth
  const f=weight*smooth((119-abs(t))/52)*smooth((137-bend)/80)
  if(f<=0)return
  let dy=.011*depth-v*depth,dz=0
  if(layer===1){dy=10.54*sin(2*PI*r);dz=-8.44*cos(2*PI*r)}
  else if(layer===2)dz=-4.8-.97*r
  else if(layer===3)dz=5.3+2.1*r
  else if(layer===4)dz=-1.4
  else if(layer===6)dz=cos(128*PI*u)>-.2?-1.75:2.2
  const z=17.9+.076*t+dz+.11*bend+.0083*bend*bend
  const y=-49-grip.travel+dy
  p[j]+=f*(B.x+X.x*x+Y.x*y+Z.x*z-p[j])
  p[j+1]+=f*(B.y+X.y*x+Y.y*y+Z.y*z-p[j+1])
  p[j+2]+=f*(B.z+X.z*x+Y.z*y+Z.z*z-p[j+2])
 }
}
