// Positions in the unscaled model frame. The camera stays on a continuous
// head path, even while the feet step between actual (nonlinear) tread nodes.
const ease=(a,b,t)=>{const q=Math.max(0,Math.min(1,(t-a)/(b-a)));return q*q*(3-2*q)};
export const hallStation=1.00;
export function eyeLocal(t){
 return 2.061+1.112-.434*ease(1.00,1.505,t)-1.154*ease(3.36,5.536121412857716,t)
}
export function track(route,T,body){
 const last=route.nodes.length-1,ulist=Array.from({length:last*64+1},(_,i)=>i/64);
 const dist=[0];let prior=route.local(0);
 for(let i=1;i<ulist.length;i++){const v=route.local(ulist[i]);dist.push(dist.at(-1)+v.distanceTo(prior));prior=v}
 const out=route.nodes[0].z-hallStation,length=out+dist.at(-1);
 function local(s){
  if(s<out){const a=route.local(0);a.z=hallStation+Math.max(0,s);return a}
  if(s>=length)return route.local(last);
  let a=0,b=dist.length-1;const d=s-out;
  while(b-a>1){const j=(a+b)>>1;if(dist[j]<=d)a=j;else b=j}
  const w=(d-dist[a])/(dist[b]-dist[a]);return route.local((a+w)/64);
 }
 const world=s=>body.localToWorld(local(s));
 return {length,local,world,out,dist}
}

// Conservative widths for a low passage, then sideways step-to foot patches.
// Only a clearance gauge: not a rendered body or a solver for limb joints.
export function envelopes(a,nodes){
 const k=a.z,top=eyeLocal(k)+.155,box=[],lower=a.y+(k<3.45?.032:.482);
 const push=(part,x0,x1,y0,y1,z0,z1)=>box.push({part,x0,x1,y0,y1,z0,z1});
 push('upper',-.30,.30,lower,top,k-.30,k+.30);
 if(k<3.414)return box;
 let i=2;while(i<nodes.length-2&&k>nodes[i+1].z)i++;
 const from=nodes[i],to=nodes[i+1];
 const t=(k-from.z)/(to.z-from.z);
 for(const side of [-1,1]){
  const b=side===(i%2?1:-1)?ease(0,.56,t):ease(.44,1,t);
  const u=ease(.18,.69,b),v=ease(.70,1,b);
  // Heel goes beyond the real slide axle on tread 0, still over its wood.
  const z0=from.z+(i===3?.029:0),z1=to.z+(i===2?.029:0);
  const center=side*.147,z=z0+(z1-z0)*u;
  const ground0=from.y+(i===2?.024:.003);
  const floor=ground0+(to.y+.003-ground0)*v+.061*ease(0,.18,b)*(1-v);
  push('sole'+side,center-.119,center+.119,floor,floor+.074,z-.046,z+.046);
  push('leg'+side,center-.07,center+.07,floor+.065,Math.max(floor+.088,lower+.018),z-.043,z+.043);
 }
 return box
}
