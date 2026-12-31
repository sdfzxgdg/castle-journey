// A boot pressed into the thin crust. Keep the three draws of the existing
// track generator so the next print and all distant drifts stay in place.
const {cos,sin,PI}=Math
const outline=[[-1,0],[-.96,.033],[-.77,.047],[-.49,.046],[-.27,.037],[-.03,.042],[.21,.056],[.48,.058],[.76,.051],[.95,.033],[1,0]]
export function boot77(b,at,x,z,c,s,rng,lift){
 const width=.97+.08*rng(),length=.143+.011*rng(),tone=.73+.237*rng()
 const signed=c>.1?z*c-x*s:c<-.1?(z+10)*c-(x-9)*s:x-2.344
 const side=signed>0?1:-1
 const turn=.106*side+.054*sin(6.91*z+.781*x)
 const u=c*cos(turn)-s*sin(turn),v=s*cos(turn)+c*sin(turn)
 const place=(d,l,h,color,shade)=>{
  const X=x+d*u-l*v,Z=z+d*v+l*u
  return b.pt(X,at(X,Z)+h,Z,color,shade)
 }
 const shape=outline.concat(outline.slice(1,-1).reverse().map(([d,w])=>[d,-w]))
 let prior
 const floor=lift*.265
 for(const [r,h,col] of [[.79,floor,0x788d9d],[.995,lift*.664,0x8d9faf],[1.089,lift*1.284,0xb6c8d2],[1.286,-.009,0x98aab9]]){
  const ring=[]
  for(let i=0;i<shape.length;i++){
   const [a,w]=shape[i],grain=sin(2.81*x+4.711*z+i*4.13)
   const arch=side*w<0&&a>-.4&&a<.09?.79:1
   const spread=r>1?1+.069*grain:1+.012*grain
   const d=a*length*(1+(r-1)*.59)*spread,l=w*width*arch*r*spread
   const wall=r>1?.92+.38*sin(i*.85+x)+.22*grain:1
   ring.push(place(d,l,h*wall,col,(.757+.276*tone)*(.969+.055*grain+.061*cos(i*PI/10))))
  }
  if(prior)b.band(prior,ring)
  else{
   const middle=place(0,0,floor,0x738796,tone)
   for(let i=0;i<ring.length;i++)b.idx.push(middle,ring[i],ring[(i+1)%ring.length])
  }
  prior=ring
 }
 // Interrupted transverse ribs. The arch leaves almost no imprint.
 for(const a of [-.693,-.469,.141,.35,.561,.722]){
  for(const sign of [-1,1]){
   const d=a*length,l=(a<0?.027:.032)*width*sign
   const i=place(d,.003*sign,floor+.0009,0x617685,.87+.166*tone)
   place(d-.008,l,floor+.0014,0x718796,1)
   place(d-.003,l,floor+.0017,0x9badbc,1)
   place(d+.009,.004*sign,floor+.0011,0x8ba0af,.9)
   b.idx.push(i,i+1,i+2,i+2,i+3,i)
  }
 }
}
