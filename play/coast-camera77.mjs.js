// Collidable parcels are deliberately narrower than the limestone overhangs.
// Sweep the view against the rendered coast without widening a walking or sailing collider.
import {Vector3,Triangle} from './vendor/three.module.min.js'
const {min,max,exp}=Math
const group=12*3,block=group*24
function index(mesh,stride){
 const {index:{array:ix},attributes:{position:{array:xyz}}}=mesh.geometry
 const bounds=new Float32Array(Math.ceil(ix.length/stride)*6)
 for(let i=0,j=0;i<ix.length;i+=stride,j+=6){
  const end=min(i+stride,ix.length)
  let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
  for(let n=i;n<end;n++){
   const p=ix[n]*3,a=xyz[p],b=xyz[p+1],c=xyz[p+2]
   x=min(x,a);y=min(y,b);z=min(z,c);X=max(X,a);Y=max(Y,b);Z=max(Z,c)
  }
  bounds[j]=x;bounds[j+1]=X;bounds[j+2]=y;bounds[j+3]=Y;bounds[j+4]=z;bounds[j+5]=Z
 }
 return bounds
}
// Compressed consecutive index ranges keep the spatial test local. All vertices
// stay in the shared GPU source array and play never rebuilds or clones the mesh.
export function coastCamera(scene){
 const shores=[],crowns=[]
 scene.traverse(m=>{
  if(m.userData?.berthCrowns)crowns.push(...m.userData.berthCrowns)
  const town=!!m.userData?.townArm
  if(!m.userData?.shoreArm&&!town)return
  const base=m.parent.position,geo=m.geometry
  // A narrow approach ramp at closely spaced roof ridges. A coastal
  // cliff still gets its long, gentle ramp. Neither alters foot contact.
  shores.push({base,geo,P:index(m,block),Q:index(m,group),span:town?3.34:9.6,town})
 })
 const tri=new Triangle(),point=new Vector3(),closest=new Vector3(),axis=new Vector3()
 const origin=new Vector3(),last=new Vector3(Infinity,0,0)
 let held=Infinity
 // Sample a swept sphere against actual triangles. A point on the centre line
 // cannot pass between two samples (spacing <= 1.4 m). The outer shell gives
 // lateral motion an approach ramp instead of a single-frame hit on the rim.
 const pad=1.25
 function first(shore,start,wanted,limit){
  const {base,geo,P,Q,span}=shore,ix=geo.index.array,pos=geo.attributes.position.array
  origin.copy(start).sub(base)
  const x=origin.x,y=origin.y,z=origin.z
  const u=1/(axis.x||1e-12),v=1/(axis.y||1e-12),w=1/(axis.z||1e-12)
  const step=wanted/Math.ceil(wanted/1.4)
  let from,to
  function near(box,k){
   const A=(box[k]-x-span)*u,B=(box[k+1]-x+span)*u
   const C=(box[k+2]-y-span)*v,D=(box[k+3]-y+span)*v
   const E=(box[k+4]-z-span)*w,F=(box[k+5]-z+span)*w
   from=max(0,min(A,B),min(C,D),min(E,F))
   to=min(wanted,limit+pad,max(A,B),max(C,D),max(E,F))
   return from<=to
  }
  for(let i=0;i<P.length;i+=6){
   if(!near(P,i))continue
   const end=min(i*24+144,Q.length)
   for(let j=i*24;j<end;j+=6){
    if(!near(Q,j))continue
    const l=j/6*group,stop=min(l+group,ix.length)
    for(let k=l;k<stop;k+=3){
     tri.a.fromArray(pos,ix[k]*3);tri.b.fromArray(pos,ix[k+1]*3);tri.c.fromArray(pos,ix[k+2]*3)
     for(let d=Math.ceil(from/step)*step;d<=to+.00001&&d<limit+pad;d+=step){
      point.copy(origin).addScaledVector(axis,d)
      const r2=tri.closestPointToPoint(point,closest).distanceToSquared(point)
      if(!(r2<span*span))continue
      const excess=max(0,Math.sqrt(r2)-pad)
      const t=excess/(span-pad)
      const ramp=t*t*(3-2*t)
      const safe=d-pad+(wanted-d+pad)*ramp
      // Preserve standoff at the target end for a wall beside the ship.
      const floor=min(7,wanted,excess*6.16)
      limit=min(limit,max(.02,floor,safe))
     }
    }
   }
  }
  return limit
 }
 return function adjust(dt,target,eye){
  const wanted=eye.distanceTo(target)
  if(wanted<.01||!Number.isFinite(wanted))return
  if(last.distanceToSquared(target)>144)held=Infinity
  last.copy(target)
  axis.subVectors(eye,target).multiplyScalar(1/wanted)
  let safe=wanted
  for(const tree of crowns){
   const x=tree.x-target.x,y=tree.y-target.y,z=tree.z-target.z
   const t=x*axis.x+y*axis.y+z*axis.z
   if(t<=7||t>safe+tree.r+2)continue
   const d=Math.sqrt(max(0,x*x+y*y+z*z-t*t))
   if(d>=tree.r+1.42)continue
   const p=max(0,(d-tree.r)/1.42)
   const at=max(7,t-tree.r-.64)
   safe=min(safe,at+(wanted-at)*p*p*(3-2*p))
  }
  for(const shore of shores){
   const {base,span,geo:{boundingSphere:{center,radius}}}=shore
   const dx=base.x+center.x-target.x,dy=base.y+center.y-target.y,dz=base.z+center.z-target.z
   if(dy>radius+span+wanted*max(axis.y,0)||-dy>radius+span+wanted*max(-axis.y,0))continue
   if(dx*dx+dy*dy+dz*dz>(radius+wanted+span)**2)continue
   safe=first(shore,target,wanted,safe)
  }
  if(held<Infinity)held+=min(max(0,wanted-held)*(1-exp(-max(0,dt)*6)),max(0,dt)*24)
  held=safe<wanted-.001||held<wanted-.025?min(safe,held):Infinity
  if(held<wanted)eye.lerp(target,1-held/wanted)
 }
}
