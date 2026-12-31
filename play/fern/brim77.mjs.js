// The bound edge is sewn into the lining, lip and stitching. A shared
// material coordinate keeps them together when a raised cuff brushes it.
export function fitting77(T,body,portrait,frames){
 const {sin,cos,atan2,abs,min,max,exp}=Math,exp2=x=>exp(-x*x)
 const sat=t=>min(1,max(0,t)),ease=t=>(t=sat(t),t*t*(3-2*t))
 const worldToPattern=new T.Matrix4(),p=new T.Vector3(),r=p.clone(),q=p.clone()
 const sleeves=['R','L'].map(k=>['Shearling ','Lantern sleeve '].map(name=>{
  const o=body.getObjectByName(name+k),fur=name[0]==='S'
  const rows=fur?[5,9,13,17,20]:[9,13,16,19,22,24,27,30]
  return {o,rows,stride:fur?76:56}
 }))
 const amount=[0,0]
 for(const frame of frames){
  const {coords}=frame
  frame.pleat=new Float32Array(coords.length*2)
  frame.ease77=new Float32Array(coords.length*2)
  for(let i=0;i<coords.length;i+=2){
   const a=coords[i],v=coords[i+1],s=sin(a)<0?-1:1,t=atan2(abs(sin(a)),cos(a))
   const temple=exp2((t-2.07-.41*v)/.604)*exp2(v/.354)
   const collar=exp2((t-2.56)/.558)*exp2(v/.458)*ease((Math.PI-t)/.31)
   const fold=sin(21*v+3.9*t-1.73)*temple*ease(v/.09)
   const j=i*2
   frame.pleat[j]=s<0?0:1
   frame.pleat[j+1]=s*(14*temple+5.7*fold-4*collar)*ease((Math.PI-t)/.5)
   frame.pleat[j+2]=33*temple+7*collar+3.7*fold
   frame.pleat[j+3]=-36*temple-66*collar+3.7*fold
   // Allow the fabric below the grip point to gather towards the crown.
   // The same strip of cloth, trim and lining must move as one.
   const smooth=ease((Math.PI-t)/.62),back=ease((t-1.43)/.69)
   const top=ease((t-1.13+v*.14)/.83)*exp2(v/.704)
   const seat=(.42+.58*smooth)*exp2((t-2.426)/1.43)
   const w=top*seat,free=ease((t-1.51+v*.15)/.56)
   frame.ease77[j]=s<0?w:0
   frame.ease77[j+1]=w*free
   frame.ease77[j+2]=s*smooth*(.83+.17*back)
   frame.ease77[j+3]=ease((t-1.995+v*.13)/.294)
  }
 }
 function contact(pieces,s,rig){
  let top=-220
  for(const {o,rows,stride} of pieces){
   const {position,ids,mix4}=o.geometry.attributes
   for(const row of rows)for(let j=0;j<stride;j+=4){
    const i=row*stride+j
    p.fromBufferAttribute(position,i)
    r.setScalar(0)
    for(let k=0;k<4;k++){
     const w=mix4.getComponent(i,k)
     if(w)r.addScaledVector(q.copy(p).applyMatrix4(rig.palette[ids.getComponent(i,k)]),w)
    }
    r.applyMatrix4(worldToPattern)
    const x=r.x*s-138,z=r.z-69
    top=max(top,r.y-x*x/120-z*z/132)
   }
  }
  return ease((top+194)/152)
 }
 return (rig,cue)=>{
  const up=ease(((cue.raised77||0)-.18)/.428)*(1-ease(cue.drop/.114))*(1-ease(cue.grab||0))
  if(up){
   worldToPattern.copy(rig.keyed.Head).multiply(portrait.local).invert()
   for(let i=0;i<2;i++)amount[i]=contact(sleeves[i],i?1:-1,rig)*up
  }else amount[0]=amount[1]=0
  cue.brim77=up?{right:amount[0],left:amount[1]}:null
  return up?amount:null
 }
}
