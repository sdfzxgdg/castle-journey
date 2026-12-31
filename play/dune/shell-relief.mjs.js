import * as T from '../vendor/three.module.min.js'
import {batch,random} from '../sculpt.mjs.js'
// Add weathered keels to the up-facing parts of the close shell only.
// The LOD generator uses the original plate grid as its sampling lattice.
export function shellRelief(hero){
 const seed=random(447),v=new T.Vector3(),n=new T.Vector3(),parts=[]
 for(const {mesh,k} of hero.plates){
  const b=batch(),{position:p,normal:N,color:c}=mesh.geometry.attributes
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);n.fromBufferAttribute(N,i)
   const w=Math.sin(32*v.x+6*Math.cos(v.z*8)+k)*Math.sin(25*v.z+v.y*16)
   const shade=.98+.119*w+.074*(seed()-.5)
   if(c)c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade)
   if(n.y<.42||seed()>.012)continue
   const d=.007+.027*seed()**2
   b.ell(v.x,v.y,v.z,d,d*.6,d*1.4,seed()>.36?0x4c635c:0x273932,6,4)
  }
  if(c)c.needsUpdate=true
  const g=b.geometry()
  if(g.attributes.position.count)mesh.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.68})))
  parts.push({mesh,y:mesh.position.y,r:mesh.rotation.x,k})
 }
 const eyes=new Set(hero.optics.map(e=>e.mesh.material))
 return (t,intensity)=>{
  for(const {mesh,y,r,k} of parts){
   const breath=Math.sin(1.04*t-.27*k),lift=intensity*Math.max(0,1-k*.18)
   mesh.position.y=y+.009*breath+.026*lift
   mesh.rotation.x=r+.006*breath-.014*lift
  }
  for(const m of eyes)if(m.emissive)m.emissive.setRGB(.004,.038+.12*intensity,.055+.2*intensity)
 }
}
