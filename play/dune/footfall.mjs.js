import * as T from '../vendor/three.module.min.js'
import {height} from '../atlas.mjs.js'
import {batch,sin,cos,max,min,hypot,tau} from '../sculpt.mjs.js'
const {floor,sqrt}=Math
const scale=[4.79,4.72,11.98]
const local=pt=>pt.map((x,i)=>x/scale[i])
// Use complete swept links on the two low-detail sides. Thinning the
// centreline keeps the shell closed; dropping individual triangles did not.
export function jointSleeves(m,F,tier){
 const W=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3()
 function link(out,a,b,h,w,tint,N){
  const c=new T.Color(tint)
  A.fromArray(a);B.fromArray(b);W.subVectors(B,A).normalize()
  U.set(0,0,1);if(Math.abs(W.z)>.93)U.set(1,0,0)
  U.cross(W).normalize();V.crossVectors(W,U).normalize()
  const start=out.p.length/3
  for(let j=0;j<2;j++)for(let i=0;i<N;i++){
   const t=tau*i/N,bright=.72+.29*cos(t)
   const q=j?B:A,R=j?w:h
   for(const k of ['x','y','z'])out.p.push(q[k]+R*(U[k]*cos(t)+V[k]*sin(t)))
   out.q.push(c.r*bright,c.g*bright,c.b*bright)
   if(j){
    const l=start+i,r=start+(i+1)%N
    out.i.push(l,r,r+N,l,r+N,l+N)
   }
  }
  for(let i=2;i<N;i++)out.i.push(start,start+i,start+i-1,start+N,start+N+i-1,start+N+i)
 }
 for(const leg of m.state.legs){
  if(!tier&&leg.row%2)continue
  const out=F[Number(leg.side>0)],a=local(leg.hip),b=local(leg.knee),c=local(leg.ankle),d=local(leg.foot)
  const K=1+.12*sin(leg.row*.245),N=tier===2?7:tier?5:4
  d[1]=.001;c[1]=.023
  link(out,a,b,.022*K,.026*K,0x40534a,N)
  link(out,b,c,.021,.013,0x634b39,N)
  link(out,c,d,.015,.003,0xdeb67e,N)
 }
 for(const q of m.state.mouth){
  const out=F[Number(q.side>0)],a=q.joints.map(local)
  for(let i=0;i<3;i++)link(out,a[i],a[i+1],.019-i*.004,.016-i*.004,i===2?0xc59965:0x74604b,tier?6:4)
 }
}
// Anchor stance in world space. The phase depends on distance travelled,
// so the wave stops with the animal; no running in place at the waterline.
export function anchor(foot,row,k,j,body,path){
 const {x,len,stop}=body,{side:s,row:i}=foot
 const stride=len*.117,phase=(stop-x)/stride+.0365*i+(s>0?.493:0)
 const cycle=floor(phase),t=phase-cycle,duty=.632,u=max(0,(t-duty)/(1-duty))
 const swing=u*u*u*(10-15*u+6*u*u),lift=16*(u*(1-u))**2
 const focus=x+stride*(t-.5*duty-swing)
 const {z,yaw}=path(row,k,j,focus)
 const along=foot.foot[2]/11.98*len,across=foot.foot[0]/4.79*len*(.487+.034*sin(row.phases[j]))
 const X=focus+sin(yaw)*along+cos(yaw)*across,Z=z+cos(yaw)*along-sin(yaw)*across
 const settle=body.slope??min(1,max(0,(x-stop)/(stride*.395)))
 return [X,height(X,Z)+lift*len*.014*settle,Z,t]
}
function section(profile,n,tint){
 const b=batch()
 for(let j=0;j<profile.length-1;j++){
  const p=(i,d)=>{const [y,w,f=.87]=profile[d];return [cos(tau*i/n)*w,y,sin(tau*i/n)*w*f]}
  for(let i=0;i<n;i++)b.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),tint[j],.78+.19*cos(i*tau/n))
 }
 return b.geometry()
}
// Per row: one armoured femur, one articulated shin and one claw. All legs
// share four draws, including six tactile mouthparts driven by the head.
export function footsteps(root,m,path){
 const mat=new T.MeshStandardMaterial({roughness:.67,metalness:.07,side:T.DoubleSide,vertexColors:true})
 const group=(g,n)=>{
  const mesh=new T.InstancedMesh(g,mat,4608)
  mesh.name=n;mesh.count=0;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh);return mesh
 }
 const high=group(section([[0,.38],[.35,.87],[.66,1],[.83,.84],[.975,.61],[1.07,0]],9,[0x1e3034,0x405350,0x627064,0x956f43,0x252e34]),'甲足・關節護瓣')
 const shin=group(section([[-.04,.69],[.28,.73],[.75,.436],[1.02,.435],[1.12,0]],7,[0x624331,0x6b5643,0x938360,0x4a3f39]),'甲足・支承節')
 const tip=group(section([[0,.92],[.58,.65],[1,0]],7,[0xa58861,0xe1c694]),'甲足・著地趾')
 const fingers=group(section([[-.05,.862],[.04,1],[.19,.74],[.69,.59],[1.01,.4],[1.086,0]],9,[0x4d3331,0x8c694a,0x776555,0xab9864,0x825536]),'觸鬚')
 const parts=[high,shin,tip,fingers],O=new T.Object3D(),Y=new T.Vector3(0,1,0)
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),D=new T.Vector3()
 const U=new T.Vector3(),V=new T.Vector3(),W=new T.Vector3()
 function put(m,a,b,w){
  W.subVectors(b,a);const L=W.length()
  O.position.copy(a);O.scale.set(w,L,w);O.quaternion.setFromUnitVectors(Y,W.normalize())
  O.updateMatrix();m.setMatrixAt(m.count++,O.matrix)
 }
 const legs=m.state.legs.map(l=>({...l,hip:local(l.hip)})),mouth=m.state.mouth.map(q=>({...q,joints:q.joints.map(local)}))
 return {
  clear(){for(const m of parts)m.count=0},
  add(row,k,j,q,matrix,time,calm){
   const {len:L,yaw}=q,dx=sin(yaw),dz=cos(yaw)
   for(const l of legs){
    const [x,y,z]=anchor(l,row,k,j,q,path)
    A.fromArray(l.hip).applyMatrix4(matrix)
    D.set(x,y,z);C.set(x-dx*L*.009,y+L*.0103,z-dz*L*.009)
    // Bend in the anatomical pole plane. Protract at the hip over an
    // abrupt crest before the planted toe is allowed to leave the sand.
    U.subVectors(C,A);const d=U.length();U.normalize()
    V.set(l.side*dz-.2*dx,.43,-l.side*dx-.2*dz).addScaledVector(U,-V.dot(U)).normalize()
    const reach=max(lenNormal(l.row)*L,d*.508),along=d*.503
    B.copy(A).addScaledVector(U,along).addScaledVector(V,sqrt(max(0,reach*reach-along*along)))
    const w=L*(.0131+.0028*sin(.48+l.row*.12))
    put(high,A,B,w);put(shin,B,C,w*.64);put(tip,C,D,w*.388)
   }
   for(const finger of mouth){
    A.fromArray(finger.joints[0]).applyMatrix4(matrix)
    const s=finger.side,a=time*1.274+k*1.62+finger.row+s*.66
    const u=L*(.125-.008*finger.row+.006*cos(a)),v=L*(.025+.023*finger.row+.009*sin(a))*s
    D.set(A.x+u*dx+v*dz,0,A.z+u*dz-v*dx)
    D.y=height(D.x,D.z)+L*(.013+.008*sin(a)+.033*calm)
    B.copy(A).lerp(D,.67);B.y=max(D.y+L*.046,A.y+L*(.02+.013*cos(a)))
    C.copy(B).lerp(D,.64);C.x+=dx*L*.021;C.z+=dz*L*.021
    put(fingers,A,B,L*.0137);put(fingers,B,C,L*.009);put(fingers,C,D,L*.006)
   }
  },
  finish(){for(const m of parts){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true}}
 }
}
function lenNormal(i){return .052-.007*i/22}

