// Northern margin of the same playable 8 m height field. The gulf between
// the two groups of headlands is the actual river outlet of the mill village.
// Contours run west -> east. Non-monotone portions are eroded coves, not
// overlay planes. Coordinates in metres. No new pin, clipped land or gate.
const {min,max,sin,cos,abs,sqrt,floor,round}=Math
const blend=(a,b,t)=>a+(b-a)*t
const ramp=(a,b,t)=>{const f=max(0,min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
const margin=[
 [2650,661],[2948,504],[3148,403],[3306,141],[3395,161],[3511,258],[3495,341],
 [3614,389],[3653,318],[3813,398],[3928,465],[4039,458],[3983,352],
 [4054,293],[3991,237],[4140,156],[4217,172],[4396,301],[4366,384],
 [4502,479],[4564,620],[4720,644],[4805,562],[4735,475],[4834,352],
 [4780,305],[4852,219],[5002,301],[5141,491],[5267,842],
 [5386,1025],[5511,886],[5672,576],[5822,440],[5804,323],[5890,303],
 [5952,363],[5928,408],[6066,550],[6203,693],[6344,637],[6291,544],
 [6281,433],[6371,481],[6454,359],[6411,288],[6558,178],[6713,123],
 [6766,185],[6885,259],[6811,362],[6976,436],[7078,367],[7152,493],
 [7282,584],[7451,538],[7511,471],[7436,391],[7396,257],[7554,294],
 [7675,365],[7785,580],[7816,719],[7973,743],[8153,638],[8110,533],
 [7959,443],[7960,311],[8094,205],[8192,281],[8314,298],[8521,435],
 [8430,481],[8514,536],[8771,557],[8854,682],[8864,783],[9082,754],
 [9204,617],[9508,513],[9750,574]
]
// Detached remnants on the drowned shelf. Radius and rake follow the same
// strike as the coast. These are solid down to the seabed and landable
// where the actual contact solver finds enough level ground.
const stacks=[
 [3090,266,73,37,-1.16],[3215,187,42,23,-.65],[3546,158,32,17,.84],
 [3856,314,80,32,.68],[3762,224,45,29,.62],[3986,142,56,21,-.7],
 [4475,286,98,47,.88],[4538,385,36,26,.61],[4676,444,46,21,-.86],
 [4942,168,41,18,.31],[5134,275,81,23,.91],
 [5779,194,105,43,1.08],[5884,214,27,20,1.23],[6076,319,137,51,.79],
 [6136,428,59,35,1.04],[6321,298,61,20,-.91],[6241,454,39,24,-1.08],
 [6995,193,113,37,.81],[7131,320,71,32,.65],[7202,396,35,21,.43],
 [7499,140,36,24,.27],[7817,368,96,42,1.24],[7895,472,51,21,.91],
 [7698,238,58,19,.79],[8296,199,74,32,.36],[8591,303,93,51,.82],
 [8637,390,61,22,.58],[8860,471,159,38,.41],[9066,532,80,26,.34],
 [9080,345,91,48,.44]
]
const ledges=stacks.map(([x,z,a,b,t])=>({x,z,a,b,s:sin(t),c:cos(t)}))
const lines=margin.slice(1).map(([x,z],i)=>{
 const [a,b]=margin[i],u=x-a,v=z-b
 return {a,b,u,v,l:min(x,a),r:max(x,a),w:1/(u*u+v*v)}
})
// Bins overlap the oblique contours by the full width of the shore
// profile. Only the sign of the distance matters further inland.
const bins=Array.from({length:45},(_,i)=>{
 const l=256*i-380,r=256*i+636
 return {rows:lines.filter(q=>q.l<r&&q.r>l),isles:ledges.filter(q=>q.x>l&&q.x<r)}
})
function shore(x,z){
 let d=400*400,land=false
 const {rows,isles}=bins[floor(x/256)]
 for(const e of rows){
  const j=x-e.a,k=z-e.b
  if(x>=e.l&&x<e.r&&j*e.v/e.u<k)land=!land
  const t=min(1,max(0,(j*e.u+k*e.v)*e.w)),a=j-t*e.u,b=k-t*e.v
  d=min(d,a*a+b*b)
 }
 if(land)return sqrt(d)
 d=-sqrt(d)
 for(const e of isles){
  const i=x-e.x,j=z-e.z
  if(abs(j)>e.a+270)continue
  const a=(i*e.c+j*e.s)/e.a,b=(j*e.c-i*e.s)/e.b
  d=max(d,(1-sqrt(a*a+b*b))*e.b)
 }
 return d
}
export function northWeight(x,z){
 if(z>1024||x<=2816||x>=9490)return 0
 const dry=ramp(3760,4470,x),ridge=ramp(7460,8140,x),throat=1-ramp(162,465,abs(x-5415))
 const end=blend(580,836,dry)+163*ridge-192*throat-99*(1-ramp(160,426,abs(x-7155)))
 return ramp(2816,3130,x)*ramp(9490,9050,x)*ramp(0,96,z)*ramp(end,end-189,z)
}
function strata(x,z,old){
 const a=x+z*.294,b=z-.247*x
 // Stream grooves from the inland pass follow a different angle from
 // the wind ripples and the uplifted rock bed. Keep the fjord wide.
 const reach=1-.79*(1-ramp(192,407,abs(x-5415)))
 const t=1.73*sin(.013*x+.004*z)+.34*cos(.023*a-.032*b)
 const tooth=sin(a*.087+b*.021+t)+.45*sin(a*.152+.093*b)+.31*cos(.223*x-.194*z)
 const corr=sin(b*.055+t)+.57*cos(.086*z-.043*x)+.33*sin(.185*z+.064*x)
 const dx=reach*(17.2*t+3.92*tooth+2.95*corr)
 const dz=reach*(17.6*sin(.021*x+.007*z+t)+5.16*corr+2.05*tooth)
 const r=shore(x+dx,z+dz),inland=ramp(114,302,r)
 // A shelf continues under the water; channels between stacks do not end
 // at a vertical wall. Smooth open-water soundings join the previous bed.
 const channel=abs(x-5416-27*cos(.01*z))
 const mouth=1-ramp(133,254,channel)
 if(r<0){
  const q=-r
  const y=-.18*q-10*ramp(7,37,q)-42*ramp(33,119,q)-64*ramp(100,254,q)
  const deep=max(-115,min(-30,old))
  const water=blend(y,deep,ramp(154,320,q))
  return min(water,blend(water,min(old,-51),mouth))
 }
 const west=1-ramp(5110,6020,x)
 const angle=.009*x-.013*z+.65*sin(.013*z+.004*x)
 const lee=ramp(-.66,.92,sin(angle)*.84+.48*cos(.021*b)+.4*cos(.009*a))
 const head=ramp(-.85,.74,.42*t+.37*corr+.63*cos(.019*b+.7))
 const strip=.78*sin(.025*a+1.84*sin(.021*z+.002*x))+.29*cos(.043*a+.02*b)+.123*tooth
 const crease=1-ramp(.06,.26,abs(strip))
 const cut=ramp(11,77,r)*crease*(.66+.34*cos(.027*z))
 // Broad windward talus and short, steeper faces with their own benches.
 const apron=r*(.127+.339*lee)
 const stone=r+.09*dx+2*corr-4.6*crease
 const k=ramp(1.8,11.7,r)
 const foot=k*ramp(4,20,stone)*(12+18*head+7.4*lee)
 const shoulder=k*ramp(24,54+15*(1-lee),stone)*(22+16*head+10*lee-4.4*west)
 const cap=ramp(49,129,stone+13*strip)*(34+24*lee+12*head)*(.52+.48*ramp(0,45,r))
 const scale=.54+.46*lee+.21*head
 const top=max(.086*r,apron+scale*(foot+shoulder+cap)+k*(.93*corr+1.55*tooth)+ramp(0,31,r)*(6.3*strip-3.6*crease)-11*cut)
 const y=min(292,top+ramp(74,199,r)*(62+13*t+6.5*tooth+8.5*strip))
 const bulk=max(48,old+12.1*strip+8.7*head-13.7*cut)
 const value=blend(y,bulk,inland)
 return blend(value,min(old,-54),mouth)
}
export function sculptRim(field){
 for(let j=1;j<=127;j++){
  for(let i=353;i<=1186;i++){
   const x=i*8,z=j*8,w=northWeight(x,z)
   if(w===0)continue
   const index=i+1401*j,old=field[index]*.1
   field[index]=round(10*blend(old,strata(x,z,old),w))
  }
 }
 // Talus relaxes cliffs over one lattice stride. Use the same result in the
 // chart, barring raycasts, distant grid, launch soundings and visible slopes.
 // Leave small tidal stacks taller than the average of their seabed.
 const W=1401
 for(let j=0;j<2;j++){
  const a=field.slice(0,W*130)
  for(let z=1;z<128;z++)for(let x=353;x<=1186;x++){
   const w=northWeight(x*8,z*8)
   if(!w)continue
   const i=z*W+x
   const y=(a[i-W-1]+2*a[i-W]+a[i-W+1]+2*a[i-1]+4*a[i]+2*a[i+1]+a[i+W-1]+2*a[i+W]+a[i+W+1])/16
   field[i]=round(blend(a[i],y,w*(a[i]<128&&a[i]>-95?.63:.96)))
  }
 }
 // Expose the inclined beds where an eroded flank would otherwise be a
 // smooth cone. Retain the sill and the two ends of each transition.
 const a=field.slice(0,W*130)
 for(let j=1;j<128;j++)for(let i=353;i<=1186;i++){
  const x=i*8,z=j*8,k=i+W*j,h=a[k]*.1
  if(h<6)continue
  const s=max(abs(a[k]-a[k-W]),abs(a[k]-a[k+W]),abs(a[k]-a[k+1]),abs(a[k]-a[k-1]))/80
  const f=northWeight(x,z)*ramp(6,31,h)*ramp(.12,.43,s)*ramp(2.11,1.07,s)
  if(!f)continue
  const layer=(h+.046*x-.114*z+6.1*sin(.013*x+.009*z)+2.4*cos(.017*z-.012*x))/29.6
  const d=layer-floor(layer)
  field[k]=round(a[k]+f*221*(ramp(.21,.79,d)-d))
 }
}
