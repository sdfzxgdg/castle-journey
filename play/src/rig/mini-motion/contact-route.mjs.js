/*
 * Point-to-socket runtime guard. Uses cast queries on the same convex shells as
 * the falling-piece bake. Movement of the vehicle is never returned from this
 * module: on contact the parcel waits, chooses an alternate path, or reseats.
 */
export function contactRoute(T,R,stages,proxies){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),M=new T.Matrix4(),unit=new T.Vector3(1,1,1);
 const point=V(),tmp=V(),one=V(),zero=V(),scratch=new T.Box3(),swept=new T.Box3();
 const inventory=stages.map((stage,i)=>{
   const hull=proxies[i].map(a=>{
     const raw=Float32Array.from(a),box=new T.Box3();
     for(let k=0;k<raw.length;k+=3)box.expandByPoint(point.fromArray(raw,k));
     return {shape:new R.ConvexPolyhedron(raw),box,placed:new T.Box3()};
   });
   return {stage,hull,extent:new T.Box3(),index:i,position:stage.p,rotation:stage.q,stock:stage.center};
 });
 function place(a){
   const m=M.compose(a.position,a.rotation,unit);
   a.extent.makeEmpty();for(const h of a.hull)a.extent.union(h.placed.copy(h.box).applyMatrix4(m));
 }
 function reset(){for(const a of inventory)place(a)}
 function baseline(a,h,b,k){
   const roomA=a.stock,roomB=b.stock;
   scratch.copy(h.box).translate(roomA);
   if(!scratch.intersectsBox(swept.copy(k.box).translate(roomB)))return 0;
   return Math.min(0,h.shape.contactShape(roomA,new T.Quaternion(),k.shape,roomB,new T.Quaternion(),0)?.distance??0);
 }
 function sweepPart(a,dst,q,nearSeat){
   // Only intended stock overlaps at mechanical sockets are allowed.
   // Part parcels not near their own sockets have no seam allowance.
   const from=a.position,fromQ=a.rotation,tr=V().subVectors(dst,from),predict=Math.min(.031,tr.length()*.04+.004),maxDepth=.013;
   let worst=0;
   const mid=Q().slerpQuaternions(fromQ,q,.5);
   for(const h of a.hull){
    const size=h.box.getSize(tmp).length()*.5;
    const angle=Math.min(Math.PI,fromQ.angleTo(q));
    const sweptBox=new T.Box3().copy(h.placed).union(new T.Box3().copy(h.box).applyMatrix4(M.compose(dst,q,unit))).expandByScalar(.003+size*Math.sin(angle*.25));
    for(const b of inventory){
     if(b===a||!b.extent.intersectsBox(sweptBox))continue;
     for(const k of b.hull){
      if(!sweptBox.intersectsBox(k.placed))continue;
      const original=(nearSeat&&b.latching)?baseline(a,h,b,k):0;
      const initial=Math.min(original,h.shape.contactShape(from,fromQ,k.shape,b.position,b.rotation,0)?.distance??0);
      const end=h.shape.contactShape(dst,q,k.shape,b.position,b.rotation,predict)?.distance??predict;
      if(end<initial-maxDepth)worst=Math.max(worst,initial-end);
      const median=h.shape.contactShape(one.copy(from).lerp(dst,.5),mid,k.shape,b.position,b.rotation,0)?.distance??0;
      if(median<initial-maxDepth)worst=Math.max(worst,initial-median);
      // Linear cast handles a narrow part crossing a complete wall between samples.
      // Existing contact never counts as a new wall hit if depth decreases.
      if(initial>=-.001&&tr.lengthSq()>.0036&&original>=-.001){
       const hit=h.shape.castShape(from,fromQ,tr,k.shape,b.position,b.rotation,zero,0,1,true);
       if(hit&&hit.time_of_impact>1e-4&&hit.time_of_impact<.99)worst=Math.max(worst,.03);
      }
     }
    }
   }
   return worst;
 }
 function advance(id,wanted,ori,amount,nearSeat=false){
   const a=inventory[id];
   const step=V().subVectors(wanted,a.position);
   if(step.length()>amount)step.setLength(amount);
   const q=Q().copy(a.rotation).rotateTowards(ori,Math.max(.012,amount*.8));
   const to=V().copy(a.position).add(step);
   // Deterministic lateral and vertical detours. Never change chassis or input
   // to make a parcel's transport possible.
   const side=V().set(-step.z,0,step.x).normalize().multiplyScalar(amount*.72);
   const tries=[to,to.clone().addScaledVector(side,1),to.clone().addScaledVector(side,-1),to.clone().add(new T.Vector3(0,amount*.72,0)),a.position.clone()];
   let hit=0;
   for(const p of tries){
    hit=sweepPart(a,p,q,nearSeat);
    if(hit>0)continue;
    a.position.copy(p);a.rotation.copy(q);a.latching=nearSeat&&a.position.distanceTo(wanted)<.14;place(a);
    return {moved:true,remaining:a.position.distanceTo(wanted),latched:a.latching};
   }
   return {moved:false,remaining:a.position.distanceTo(wanted),hit,latched:false};
 }
 return {reset,advance};
}
