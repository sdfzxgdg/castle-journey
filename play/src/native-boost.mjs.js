// Native held thrust only, independent of inspection-clock acceleration.
export const boostCap=speed=>2*speed;
export const footTravelSpeed=sprint=>sprint?boostCap(2.60):1.58;
export function criticalPath(dx,dz,dy,maxStep,check){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz,dy)/maxStep));
 for(let j=1;j<=n;j++)if(!check(j/n))return false;
 return true;
}
