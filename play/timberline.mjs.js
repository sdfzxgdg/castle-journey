// Register the already accepted trees, once per world. Survey cells are
// 192 metres wide. One symbol is placed on an actual tree in each dense cell.
const nx=59,n=nx*41
const totals=new Uint16Array(n),conifers=new Uint16Array(n),east=new Float32Array(n),south=new Float32Array(n)
export function clearStands(){totals.fill(0);conifers.fill(0)}
export function addTree(x,z,fir){
 const i=(x/192|0)+nx*(z/192|0)
 if(!totals[i]){east[i]=x;south[i]=z}
 totals[i]++
 if(fir)conifers[i]++
}
export function* stands(){
 for(let i=0;i<n;i++)if(totals[i]>=15)yield {x:east[i],z:south[i],count:totals[i],pine:conifers[i]*2>totals[i]}
}
