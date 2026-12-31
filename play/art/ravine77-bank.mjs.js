// One survey for the three emergent stones. The surrounding creek, the
// wet-bank survey and all contact radii stay fixed.
export const creekLedges77=[[6443,2904,2.8,2.7],[6446,2903,2,1.2],[6458,2901,3.2,2.9]]

export function inStone77(x,z,size,yaw,near,far){
 for(const [u,v,R] of creekLedges77){
  const dx=u-x,dz=v-z,r=.94*R,d=dx*dx+dz*dz
  if(d>(r+size)**2)continue
  if(d<r*r)return true
  // Test the actual footprint of this clump in the plant's local frame.
  // A clear stem near the lip should survive, including its distant mesh.
  const c=Math.cos(yaw),s=Math.sin(yaw),U=dx*c-dz*s,V=dz*c+dx*s
  for(const g of [near,far]){
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    if((U-.61*size*p.getX(i))**2+(V-.59*size*p.getZ(i))**2<r*r)return true
   }
  }
 }
 return false
}
