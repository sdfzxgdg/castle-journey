// The deep resident is a 24 m, non-circular solid. Build longitudinal
// sections of its actual mesh once, relative to the moving weight frame.
// Fine walk probes follow the current centre. Vehicles reserve its entire
// short stride so a parked castle is still safe after dismounting.
import * as T from '../vendor/three.module.min.js'
const {sin,cos,abs,min,max,floor,ceil}=Math
const cuts=[-.14,1.99,3.79,6.44,8.731,10.15,11.74]
const spacing=.431,depth=39,N=depth*2,W=N*(cuts.length-1)
const Xlow=new Float32Array(W),Xhigh=new Float32Array(W)
let centre=null
export function fitProfile(hero,lo,hi){
 const g=hero.group,a=g.rotation.y,travel=hero.rig.travel
 centre={x:g.position.x,y:g.position.y,z:g.position.z,c:cos(a),s:sin(a),lo,hi,shift:0}
 const m=new T.Matrix4(),v=new T.Vector3(),base=new T.Matrix4()
 Xlow.fill(Infinity);Xhigh.fill(-Infinity)
 // The sinuous upper lip and thin tasting leaves are soft. Their tips can
 // brush a visitor. All six grasping limbs and 46 walking feet are solid.
 const soft=new Set(hero.leaves.map(f=>f.mesh))
 const rigid=[],limbs=[]
 travel.traverseVisible(q=>{
  if(!q.isMesh||!q.geometry||soft.has(q))return
  const animated=['Upper','Lower','Tip','Socket','Wrist','Flexor'].includes(q.parent.name)
  ;(animated?limbs:rigid).push(q)
 })
 function sample(list,pad){
  g.updateWorldMatrix(true,true)
  base.makeScale(g.scale.x,g.scale.y,g.scale.z).multiply(m.copy(travel.matrixWorld).invert())
  for(const q of list){
   const p=q.geometry.attributes.position
   m.multiplyMatrices(base,q.matrixWorld)
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(m)
    const a=floor((v.z-pad)/spacing)+depth,b=floor((v.z+pad)/spacing)+depth
    for(let j=0;j<cuts.length-1;j++){
     if(v.y+pad<cuts[j]||v.y-pad>cuts[j+1])continue
     for(let k=a;k<=b;k++){
      const i=j*N+k
      Xlow[i]=min(Xlow[i],v.x-pad)
      Xhigh[i]=max(Xhigh[i],v.x+pad)
     }
    }
   }
  }
 }
 sample(rigid,.116)
 sample(limbs,.172)
 // Sample opposite footfalls in the planted rig. No draw-state changes
 // remain when placement and visual pose are handed back to the caller.
 const seed=hero.state
 for(const a of [.17,.54,.827]){
  hero.setPose(a,seed)
  sample(limbs,.172)
 }
 hero.setPose(seed.seconds,seed)
}
export function moveProfile(shift){centre.shift=shift}
export function keeperCollision(x,y,z,r,h){
 if(!centre)return false
 const {x:X,y:Y,z:Z,c,s,lo,hi,shift}=centre
 const dx=x-X,dz=z-Z
 if(abs(dx)>17+r||abs(dz)>20+r||y>Y+11.74||y+h<Y-.14)return false
 const sweep=r>4.12,u=dx*c-dz*s,w=dx*s+dz*c
 const from=w-(sweep?hi:shift),to=w-(sweep?lo:shift),R=max(.001,r)
 const start=max(0,floor((from-R)/spacing)+depth),end=min(N,ceil((to+R)/spacing)+depth)
 for(let b=0;b<cuts.length-1;b++){
  if(y+h<Y+cuts[b]||y>Y+cuts[b+1])continue
  for(let k=start;k<end;k++){
   const j=b*N+k
   const a=max(Xlow[j]-u,u-Xhigh[j],0)
   if(a>=R)continue
   const d=max(0,(k-depth)*spacing-to,from-(k+1-depth)*spacing)
   if(a*a+d*d<R*R)return true
  }
 }
 return false
}
