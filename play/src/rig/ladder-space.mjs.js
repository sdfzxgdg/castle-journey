// Convert the mixed-space V55 ladder reading to one local frame, without
// moving the visible hull, changing its pose, or mutating any source vectors.
// Contract: hall waypoints 0..2 and landing (last) are body local;
// geometric tread points are returned by localToWorld and need inversion.
export function makeLadderRoute(state, body) {
  if (!state?.stairSafe || state.ladderPath?.length!==(state.permit?.foldedToe?15:14)) return null;
  body.updateWorldMatrix(true,false);
  const inv=body.matrixWorld.clone().invert();
  const nodes=state.ladderPath.map((p,i)=>i<3||i===state.ladderPath.length-1?p.clone():p.clone().applyMatrix4(inv));
  for(let i=1;i<nodes.length;i++){
    if(!nodes[i].toArray().every(Number.isFinite)||nodes[i].z<=nodes[i-1].z)throw new Error('Non-forward or invalid staircase');
  }
  const ease=k=>k*k*(3-2*k);
  const local=u=>{
    const x=Math.max(0,Math.min(nodes.length-1,u)),i=Math.min(nodes.length-2,Math.floor(x));
    const a=nodes[i],b=nodes[i+1],k=x-i,v=a.clone().lerp(b,k);
    const wait=i<2?0:Math.min(.73,(i===2?.107:.087)/Math.max(.001,b.z-a.z));
    v.y=a.y+(b.y-a.y)*ease(Math.max(0,Math.min(1,(k-wait)/(1-wait))));
    return v;
  };
  return {nodes,local,world:u=>body.localToWorld(local(u))};
}
